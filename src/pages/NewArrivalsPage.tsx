import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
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
  buildWhatsAppUrl,
  formatNaira,
} from '../data/products';
import { ProductCard } from '../components/ProductCard';

interface NewArrivalsPageProps {
  products: Product[];
  siteContent: SiteContent;
  savedIds: string[];
  onToggleSave: (productId: string) => void;
  onNavigate: (page: PageId, category?: FilterCategoryId) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

const DROP_FILTERS: Array<{ id: 'all' | CategoryId; label: string }> = [
  { id: 'all', label: 'All New Drops' },
  { id: 'mens-shoes', label: "Men's Shoes" },
  { id: 'mens-clothing', label: "Men's Clothing" },
  { id: 'womens-clothing', label: "Women's Clothing" },
  { id: 'bags', label: 'Bags & Handbags' },
];

export const NewArrivalsPage: React.FC<NewArrivalsPageProps> = ({
  products,
  siteContent,
  savedIds,
  onToggleSave,
  onNavigate,
  onSelectProduct,
  onQuickAdd,
}) => {
  const [selectedDept, setSelectedDept] = useState<'all' | CategoryId>('all');
  const sliderRef = useRef<HTMLDivElement | null>(null);

  const allNewArrivals = useMemo(() => {
    const flagged = products.filter((p) => p.isNewArrival);
    return flagged.length > 0 ? flagged : products;
  }, [products]);

  const filteredArrivals = useMemo(() => {
    if (selectedDept === 'all') return allNewArrivals;
    return allNewArrivals.filter((p) => p.category === selectedDept);
  }, [allNewArrivals, selectedDept]);

  const scrollSlides = (direction: 'prev' | 'next') => {
    const el = sliderRef.current;
    if (!el) return;
    const distance = Math.max(260, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: direction === 'next' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-12">
      {/* Page Header */}
      <div
        data-admin-section="sections"
        data-admin-focus="featured-heading"
        data-admin-label="New Arrivals Page Header"
        data-admin-hint="Click to edit New Arrivals kicker & title"
        className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#E5DCCB] dark:border-[#2E2A23]"
      >
        <div className="max-w-2xl">
          <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#8A6A2E] dark:text-[#DFCCA2] font-medium">
            {siteContent.featuredKicker} · {allNewArrivals.length} Fresh Pieces
          </p>
          <h1 className="mt-2 font-serif text-[34px] sm:text-[46px] font-medium leading-[1.08] text-[#141311] dark:text-[#F5EFE4] text-balance">
            {siteContent.featuredHeading}
          </h1>
          <p className="mt-3 text-[14.5px] leading-[1.7] text-[#3F3A32] dark:text-[#CFC6B6]">
            Explore our latest seasonal arrivals across handcrafted calfskin footwear, breathable
            tailoring, luminous silk occasion wear, and structured leather bags.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('shop', 'all')}
          className="self-start md:self-auto inline-flex items-center gap-2 rounded-xl bg-[#141311] dark:bg-[#C6A667] hover:bg-[#2A2621] dark:hover:bg-[#D4B67B] text-[#FAF7F2] dark:text-[#141311] px-5 py-3 text-[12.5px] font-semibold tracking-[0.05em] transition-colors cursor-pointer whitespace-nowrap"
        >
          Browse Complete Shop
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Department Sub-filter + Slide Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
          role="tablist"
          aria-label="Filter new arrivals by department"
        >
          {DROP_FILTERS.map((tab) => {
            const isActive = selectedDept === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => setSelectedDept(tab.id)}
                className={`px-4 py-2 rounded-xl text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#141311] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311]'
                    : 'bg-[#F3EDE2] dark:bg-[#191714] text-[#3F3A32] dark:text-[#CFC6B6] border border-[#E5DCCB] dark:border-[#34302A] hover:border-[#141311] dark:hover:border-[#C6A667]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <span className="text-[12px] text-[#686054] dark:text-[#A99F8F] tabular-nums mr-1">
            {filteredArrivals.length} {filteredArrivals.length === 1 ? 'piece' : 'pieces'}
          </span>
          <button
            type="button"
            onClick={() => scrollSlides('prev')}
            aria-label="Previous new arrival slides"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#D9CFC0] dark:border-[#34302A] bg-[#FAF7F2] dark:bg-[#191714] text-[#141311] dark:text-[#F5EFE4] hover:border-[#141311] dark:hover:border-[#C6A667] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollSlides('next')}
            aria-label="Next new arrival slides"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#D9CFC0] dark:border-[#34302A] bg-[#FAF7F2] dark:bg-[#191714] text-[#141311] dark:text-[#F5EFE4] hover:border-[#141311] dark:hover:border-[#C6A667] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Lookbook Slides */}
      {filteredArrivals.length > 0 ? (
        <div
          ref={sliderRef}
          aria-label="New arrivals lookbook slides"
          className="flex gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {filteredArrivals.map((product) => (
            <div
              key={product.id}
              className="w-[64%] sm:w-[42%] md:w-[30%] lg:w-[23.5%] shrink-0 snap-start"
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
      ) : (
        <div className="py-12 text-center rounded-2xl border border-[#E5DCCB] dark:border-[#2E2A23] bg-[#F3EDE2]/60 dark:bg-[#191714]">
          <p className="font-serif text-xl text-[#141311] dark:text-[#F5EFE4]">
            No new arrivals in this department right now
          </p>
          <button
            type="button"
            onClick={() => setSelectedDept('all')}
            className="mt-4 rounded-xl bg-[#141311] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311] px-5 py-2 text-[12px] font-semibold cursor-pointer"
          >
            Show All New Drops
          </button>
        </div>
      )}

      {/* Editorial Craftsmanship & Sizing Notes for This Drop */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-2xl bg-[#F3EDE2] dark:bg-[#191714] border border-[#E5DCCB] dark:border-[#2E2A23] p-6 sm:p-8">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#8A6A2E] dark:text-[#DFCCA2] font-medium">
            Season Notes · Small-Batch Releases
          </p>
          <h2 className="mt-2 font-serif text-[24px] sm:text-[28px] font-medium text-[#141311] dark:text-[#F5EFE4]">
            Crafted in Limited Runs for Discerning Taste
          </h2>
          <p className="mt-3 text-[14px] leading-[1.7] text-[#3F3A32] dark:text-[#CFC6B6]">
            New arrivals at {siteContent.brandName} are released in measured quantities so stitching,
            hardware plating, and fabric drape meet our atelier standard. If your preferred size is
            running low, reserve directly with our Lagos concierge before dispatch closes.
          </p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {filteredArrivals.slice(0, 2).map((piece) => (
              <div
                key={piece.id}
                className="rounded-xl bg-[#FAF7F2] dark:bg-[#141311] border border-[#E5DCCB] dark:border-[#2E2A23] p-4 flex flex-col justify-between"
              >
                <div>
                  <p className="text-[10.5px] uppercase tracking-[0.12em] text-[#686054] dark:text-[#A99F8F]">
                    {CATEGORY_LABELS[piece.category]}
                  </p>
                  <p className="mt-1 font-serif text-[18px] font-medium text-[#141311] dark:text-[#F5EFE4]">
                    {piece.name}
                  </p>
                  <p className="mt-1 text-[12px] text-[#686054] dark:text-[#A99F8F]">
                    {piece.craftsmanshipNote}
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-[#E5DCCB] dark:border-[#2C2822] flex items-center justify-between">
                  <span className="text-[13.5px] font-semibold tabular-nums text-[#141311] dark:text-[#FAF7F2]">
                    {formatNaira(piece.priceNgn)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(piece)}
                    className="text-[12px] font-medium text-[#8A6A2E] dark:text-[#DFCCA2] hover:underline cursor-pointer"
                  >
                    Select Size
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-[#141311] dark:bg-[#1B1915] border border-[#2C2822] text-[#FAF7F2] p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#DFCCA2] font-medium">
              Priority Reservations
            </p>
            <h3 className="mt-2 font-serif text-[26px] font-medium leading-[1.15]">
              Need Personal Styling or Same-Day Lekki Pickup?
            </h3>
            <p className="mt-3 text-[13.5px] leading-[1.7] text-[#CFC6B6]">
              Message our stylists directly for live photos, exact garment measurements, or to
              reserve a piece from the latest drop for same-day pickup at 14 Admiralty Way.
            </p>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row lg:flex-col gap-3">
            <a
              href={buildWhatsAppUrl(
                `Hello ${siteContent.brandName}, I would like to reserve a piece from your New Arrivals collection.`,
                siteContent.whatsappIntl
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C6A667] hover:bg-[#D4B67B] text-[#141311] px-5 py-3 text-[12.5px] font-semibold tracking-[0.05em] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Message Concierge ({siteContent.whatsappDisplay})
            </a>
            <button
              type="button"
              onClick={() => onNavigate('shop', 'new-arrivals')}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DFCCA2]/45 text-[#FAF7F2] hover:bg-[#24201B] px-5 py-3 text-[12.5px] font-medium transition-colors cursor-pointer"
            >
              View in Full 4×4 Grid
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
