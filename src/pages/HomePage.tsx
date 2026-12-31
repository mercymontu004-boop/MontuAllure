import React, { useMemo, useRef } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {
  CategoryId,
  FilterCategoryId,
  PageId,
  Product,
  SiteContent,
} from '../types/boutique';
import {
  CATEGORY_LABELS,
  buildSingleProductWhatsAppMessage,
  buildWhatsAppUrl,
  formatNaira,
} from '../data/products';
import { Hero } from '../components/Hero';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual } from '../components/ProductVisual';

interface HomePageProps {
  products: Product[];
  siteContent: SiteContent;
  savedIds: string[];
  onToggleSave: (productId: string) => void;
  onNavigate: (page: PageId, category?: FilterCategoryId) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

const DEPARTMENT_META: Array<{ id: CategoryId; subtitle: string }> = [
  { id: 'mens-shoes', subtitle: 'Calfskin loafers & monkstraps' },
  { id: 'mens-clothing', subtitle: 'Senator sets, safari & agbada' },
  { id: 'womens-clothing', subtitle: 'Silk gowns & occasion dresses' },
  { id: 'bags', subtitle: 'Structured leather & totes' },
];

export const HomePage: React.FC<HomePageProps> = ({
  products,
  siteContent,
  savedIds,
  onToggleSave,
  onNavigate,
  onSelectProduct,
  onQuickAdd,
}) => {
  const arrivalsSliderRef = useRef<HTMLDivElement | null>(null);

  const newArrivalPieces = useMemo(() => {
    const arrivals = products.filter((p) => p.isNewArrival);
    return arrivals.length > 0 ? arrivals : products.slice(0, 6);
  }, [products]);

  const featuredPieces = useMemo(() => {
    const flagged = products.filter((p) => p.isFeatured);
    return (flagged.length >= 4 ? flagged : products).slice(0, 4);
  }, [products]);

  const spotlightPiece = useMemo(() => {
    return (
      products.find((p) => p.id === siteContent.spotlightProductId) ||
      products.find((p) => p.imageUrl && !featuredPieces.some((f) => f.id === p.id)) ||
      null
    );
  }, [products, featuredPieces, siteContent.spotlightProductId]);

  const departmentCards = useMemo(() => {
    return DEPARTMENT_META.map((dept) => {
      const matching = products.filter((p) => p.category === dept.id);
      const lead = matching.find((p) => p.imageUrl) || matching[0] || null;
      return {
        ...dept,
        title: CATEGORY_LABELS[dept.id],
        count: matching.length,
        lead,
      };
    });
  }, [products]);

  const scrollArrivalsSlider = (direction: 'prev' | 'next') => {
    const el = arrivalsSliderRef.current;
    if (!el) return;
    const distance = Math.max(260, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: direction === 'next' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  return (
    <>
      {/* 1. Campaign Hero */}
      <Hero
        siteContent={siteContent}
        onExplore={() => onNavigate('shop', 'all')}
      />

      {/* 2. Shop by Department (4 gateways into Shop page) */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-12 sm:pt-16">
        <div className="flex items-end justify-between gap-4 pb-5 border-b border-[#E5DCCB] dark:border-[#2E2A23]">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#8A6A2E] dark:text-[#DFCCA2] font-medium">
              {siteContent.shopKicker}
            </p>
            <h2 className="mt-1 font-serif text-[26px] sm:text-[34px] font-medium leading-[1.12] text-[#141311] dark:text-[#F5EFE4]">
              Curated Departments
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('shop', 'all')}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#141311] dark:text-[#EAE2D3] hover:text-[#8A6A2E] dark:hover:text-[#DFCCA2] border-b border-[#141311]/40 dark:border-[#DFCCA2]/40 hover:border-[#8A6A2E] pb-0.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            View Full Shop
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {departmentCards.map((dept) => {
            const isApparel =
              dept.id === 'mens-clothing' || dept.id === 'womens-clothing';
            return (
              <button
                key={dept.id}
                type="button"
                onClick={() => onNavigate('shop', dept.id)}
                className="group text-left rounded-2xl overflow-hidden bg-[#F3EDE2] dark:bg-[#191714] border border-[#E5DCCB] dark:border-[#2E2A23] hover:border-[#C6A667] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6A2E]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#EBE3D6] dark:bg-[#211E1A]">
                  {dept.lead ? (
                    <ProductVisual
                      product={dept.lead}
                      showArchiveLabel={false}
                      imageClassName={`${isApparel ? 'object-top' : 'object-center'} group-hover:scale-[1.04]`}
                    />
                  ) : null}
                </div>
                <div className="p-3.5 sm:p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif text-[17px] sm:text-[19px] font-medium text-[#141311] dark:text-[#F5EFE4] truncate">
                      {dept.title}
                    </h3>
                    <span className="text-[11px] tabular-nums text-[#8A6A2E] dark:text-[#DFCCA2] font-medium shrink-0">
                      {dept.count}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-[#686054] dark:text-[#A99F8F] truncate">
                    {dept.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. New Arrivals Horizontal Slide Preview */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
        <div
          data-admin-section="sections"
          data-admin-focus="featured-heading"
          data-admin-label="Signature Edit Heading"
          data-admin-hint="Click to edit featured section title & kicker"
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E5DCCB] dark:border-[#2E2A23]"
        >
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#8A6A2E] dark:text-[#DFCCA2] font-medium">
              {siteContent.featuredKicker}
            </p>
            <h2 className="mt-1 font-serif text-[26px] sm:text-[34px] font-medium leading-[1.12] text-[#141311] dark:text-[#F5EFE4]">
              {siteContent.featuredHeading}
            </h2>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollArrivalsSlider('prev')}
                aria-label="Scroll new arrivals left"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#D9CFC0] dark:border-[#34302A] bg-[#FAF7F2] dark:bg-[#191714] text-[#141311] dark:text-[#F5EFE4] hover:border-[#141311] dark:hover:border-[#C6A667] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollArrivalsSlider('next')}
                aria-label="Scroll new arrivals right"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#D9CFC0] dark:border-[#34302A] bg-[#FAF7F2] dark:bg-[#191714] text-[#141311] dark:text-[#F5EFE4] hover:border-[#141311] dark:hover:border-[#C6A667] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('new-arrivals')}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#141311] dark:text-[#EAE2D3] hover:text-[#8A6A2E] dark:hover:text-[#DFCCA2] border-b border-[#141311]/40 dark:border-[#DFCCA2]/40 hover:border-[#8A6A2E] pb-0.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              See New Arrivals
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div
          ref={arrivalsSliderRef}
          aria-label="New arrivals horizontal showcase"
          className="mt-6 flex gap-3.5 sm:gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {newArrivalPieces.map((product) => (
            <div
              key={product.id}
              className="w-[62%] sm:w-[41%] md:w-[30%] lg:w-[23.5%] shrink-0 snap-start"
            >
              <ProductCard
                product={product}
                isSaved={savedIds.includes(product.id)}
                onToggleSave={onToggleSave}
                onView={onSelectProduct}
                onQuickAdd={onQuickAdd}
              />
            </div>
          ))}
        </div>

        {/* 4. Compact Editorial Spotlight */}
        {spotlightPiece && (
          <div
            data-admin-section="sections"
            data-admin-focus="spotlight"
            data-admin-label={`Seasonal Spotlight · ${spotlightPiece.name}`}
            data-admin-hint="Click to swap the spotlighted piece or inspect it"
            className="mt-14 grid grid-cols-1 lg:grid-cols-12 items-stretch rounded-2xl overflow-hidden bg-[#F3EDE2] dark:bg-[#191714] border border-[#E5DCCB] dark:border-[#2E2A23]"
          >
            <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:min-h-[310px] lg:max-h-[350px] overflow-hidden bg-[#EBE3D6] dark:bg-[#211E1A]">
              <ProductVisual product={spotlightPiece} />
            </div>

            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#8A6A2E] dark:text-[#DFCCA2] font-medium">
                Seasonal Spotlight · {CATEGORY_LABELS[spotlightPiece.category]}
              </p>
              <h3 className="mt-2 font-serif text-[26px] sm:text-[32px] font-medium leading-[1.15] text-[#141311] dark:text-[#F5EFE4]">
                {spotlightPiece.name}
              </h3>
              <p className="mt-2 text-[18px] font-semibold text-[#141311] dark:text-[#FAF7F2] tabular-nums">
                {formatNaira(spotlightPiece.priceNgn)}
              </p>
              <p className="mt-3 text-[14px] leading-[1.65] text-[#3F3A32] dark:text-[#CFC6B6] max-w-xl">
                {spotlightPiece.description}
              </p>
              <p className="mt-2 text-[12px] text-[#686054] dark:text-[#A99F8F]">
                {spotlightPiece.craftsmanshipNote}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectProduct(spotlightPiece)}
                  className="rounded-xl bg-[#141311] dark:bg-[#C6A667] hover:bg-[#2A2621] dark:hover:bg-[#D4B67B] text-[#FAF7F2] dark:text-[#141311] px-5 py-3 text-[12.5px] font-semibold tracking-[0.05em] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Select Size &amp; Buy
                </button>
                <a
                  href={buildWhatsAppUrl(
                    buildSingleProductWhatsAppMessage(
                      spotlightPiece,
                      spotlightPiece.sizes[0] || 'One Size',
                      siteContent.brandName
                    ),
                    siteContent.whatsappIntl
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#141311] dark:border-[#C6A667]/70 text-[#141311] dark:text-[#F5EFE4] hover:bg-[#FAF7F2] dark:hover:bg-[#24201B] px-4 py-3 text-[12.5px] font-semibold tracking-[0.04em] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-[#8A6A2E] dark:text-[#DFCCA2]" />
                  Order on WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 5. Concise Client Assurance Strip */}
      <section className="bg-[#F6F2EA] dark:bg-[#161411] border-t border-[#E5DCCB] dark:border-[#2C2822] py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-2xl bg-[#FAF7F2] dark:bg-[#1B1915] border border-[#E5DCCB] dark:border-[#2E2A23] p-5 flex items-start gap-3.5">
              <Truck className="w-5 h-5 text-[#8A6A2E] dark:text-[#DFCCA2] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-serif text-[19px] font-medium text-[#141311] dark:text-[#F5EFE4]">
                  48-Hour Lagos Dispatch
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-[#686054] dark:text-[#A99F8F]">
                  Complimentary Lagos delivery on orders of{' '}
                  <span className="tabular-nums font-medium text-[#24211D] dark:text-[#EAE2D3]">
                    {formatNaira(siteContent.freeLagosThresholdNgn)}
                  </span>{' '}
                  or more. Nationwide shipping in 2–5 days.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FAF7F2] dark:bg-[#1B1915] border border-[#E5DCCB] dark:border-[#2E2A23] p-5 flex items-start gap-3.5">
              <ShieldCheck className="w-5 h-5 text-[#8A6A2E] dark:text-[#DFCCA2] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-serif text-[19px] font-medium text-[#141311] dark:text-[#F5EFE4]">
                  Atelier Quality Checked
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-[#686054] dark:text-[#A99F8F]">
                  Every calfskin shoe, tailored senator piece, and structured handbag is inspected in Lekki before dispatch.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FAF7F2] dark:bg-[#1B1915] border border-[#E5DCCB] dark:border-[#2E2A23] p-5 flex items-start gap-3.5">
              <MessageCircle className="w-5 h-5 text-[#8A6A2E] dark:text-[#DFCCA2] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-serif text-[19px] font-medium text-[#141311] dark:text-[#F5EFE4]">
                  Personal Concierge
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-[#686054] dark:text-[#A99F8F]">
                  Need sizing advice or a private Lekki fitting? Reach our stylists directly on WhatsApp or visit Contact.
                </p>
                <div className="mt-2.5 flex items-center gap-4 text-[12px] font-medium">
                  <button
                    type="button"
                    onClick={() => onNavigate('about')}
                    className="text-[#8A6A2E] dark:text-[#DFCCA2] hover:underline cursor-pointer"
                  >
                    Our Story
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('contact')}
                    className="text-[#8A6A2E] dark:text-[#DFCCA2] hover:underline cursor-pointer"
                  >
                    Boutique &amp; Rates
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
