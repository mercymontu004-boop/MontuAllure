import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { Product } from '../types/boutique';
import { CATEGORY_LABELS, formatNaira } from '../data/products';
import { ProductVisual } from './ProductVisual';

interface CampaignMarqueeProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

export const CampaignMarquee: React.FC<CampaignMarqueeProps> = ({
  products,
  onSelectProduct,
}) => {
  const [paused, setPaused] = useState(false);

  // Showcase photographed boutique samples first; fall back cleanly if photos are cleared
  const showcaseItems = useMemo(() => {
    const photographed = products.filter((p) => Boolean(p.imageUrl));
    const source = photographed.length >= 3 ? photographed : products.slice(0, 6);
    // Repeat lightly so even 3-5 photos fill ultra-wide screens before seamlessly looping
    if (source.length === 0) return [];
    const baseLoop =
      source.length < 5 ? [...source, ...source] : source;
    return baseLoop;
  }, [products]);

  if (showcaseItems.length === 0) return null;

  return (
    <section
      aria-label="Featured sample campaign showcase"
      className="bg-[#EFE8DA] dark:bg-[#14120F] border-b border-[#DFD5C3] dark:border-[#2E271F] py-10 sm:py-12 overflow-hidden transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#8A6A2E] dark:text-[#DFCCA2] font-semibold">
            Campaign Showcase
          </p>
          <p className="mt-1 text-[13px] text-[#5A5247] dark:text-[#B5AB9A]">
            Tap any moving piece to view sizes, details, and order
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPaused((prev) => !prev)}
          aria-pressed={paused}
          aria-label={paused ? 'Resume showcase motion' : 'Pause showcase motion'}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11.5px] font-medium border border-[#D9CFC0] dark:border-[#34302A] bg-[#FAF7F2] dark:bg-[#1E1B17] text-[#24211D] dark:text-[#EAE2D3] hover:border-[#141311] dark:hover:border-[#C6A667] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          {paused ? (
            <>
              <Play className="w-3.5 h-3.5 text-[#8A6A2E] dark:text-[#DFCCA2]" />
              Play
            </>
          ) : (
            <>
              <Pause className="w-3.5 h-3.5 text-[#8A6A2E] dark:text-[#DFCCA2]" />
              Pause
            </>
          )}
        </button>
      </div>

      {/* Edge-to-edge moving sample track with soft editorial fade edges */}
      <div className="montu-marquee-wrap relative w-full overflow-hidden">
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute inset-y-0 left-0 w-16 z-10 bg-gradient-to-r from-[#EFE8DA] dark:from-[#14120F] to-transparent"
        />
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-16 z-10 bg-gradient-to-l from-[#EFE8DA] dark:from-[#14120F] to-transparent"
        />

        <div className={`montu-marquee-track ${paused ? 'is-paused' : ''}`}>
          {[0, 1].map((loopCopy) => (
            <div
              key={loopCopy}
              aria-hidden={loopCopy === 1 ? 'true' : undefined}
              data-admin-ignore={loopCopy === 1 ? 'true' : undefined}
              className="flex items-stretch gap-4 sm:gap-5 pr-4 sm:pr-5"
            >
              {showcaseItems.map((product, idx) => (
                <button
                  key={`${loopCopy}-${product.id}-${idx}`}
                  type="button"
                  tabIndex={loopCopy === 1 ? -1 : 0}
                  data-admin-section="products"
                  data-admin-focus="product"
                  data-admin-product-id={product.id}
                  data-admin-label={`${product.name} · ${formatNaira(product.priceNgn)}`}
                  data-admin-hint={`${CATEGORY_LABELS[product.category]} · Click to quick-edit`}
                  onClick={() => onSelectProduct(product)}
                  aria-label={`View sample: ${product.name}, ${formatNaira(product.priceNgn)}`}
                  className="group relative w-[225px] sm:w-[265px] lg:w-[290px] aspect-[3/4] shrink-0 overflow-hidden bg-[#141311] border border-[#E5DCCB] dark:border-[#2C2822] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A667]"
                >
                  <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105">
                    <ProductVisual product={product} />
                  </div>

                  {/* Subtle dark contrast gradient for crisp overlaid typography */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(16, 14, 11, 0.88) 0%, rgba(16, 14, 11, 0.25) 45%, rgba(16, 14, 11, 0.0) 100%)',
                    }}
                  />

                  <div className="absolute top-3 right-3 w-8 h-8 inline-flex items-center justify-center bg-[#141311]/70 text-[#DFCCA2] border border-[#C6A667]/50 transition-colors group-hover:bg-[#C6A667] group-hover:text-[#141311]">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                    <p className="text-[10.5px] uppercase tracking-[0.16em] text-[#DFCCA2] font-medium">
                      {CATEGORY_LABELS[product.category]}
                    </p>
                    <p className="mt-1 font-serif text-[20px] sm:text-[22px] font-medium leading-[1.15] text-[#FAF7F2] truncate">
                      {product.name}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-[13.5px] font-semibold text-[#FAF7F2] tabular-nums">
                        {formatNaira(product.priceNgn)}
                      </span>
                      <span className="text-[11px] text-[#DFCCA2] font-medium group-hover:underline whitespace-nowrap">
                        View Sample
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
