import React from 'react';
import { Product } from '../types/boutique';
import { formatNaira } from '../data/products';
import { ProductVisual } from './ProductVisual';

interface RecentlyViewedStripProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

export const RecentlyViewedStrip: React.FC<RecentlyViewedStripProps> = ({
  products,
  onSelectProduct,
}) => {
  if (products.length === 0) return null;

  return (
    <section
      aria-label="Recently viewed pieces"
      className="max-w-7xl mx-auto px-5 sm:px-8 py-12 border-t border-[#E5DCCB] dark:border-[#2C2822]"
    >
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#8A6A2E] dark:text-[#DFCCA2] font-semibold mb-5">
        Recently Viewed
      </p>
      <div className="flex items-stretch gap-4 overflow-x-auto pb-2">
        {products.slice(0, 6).map((product) => (
          <button
            key={product.id}
            type="button"
            onClick={() => onSelectProduct(product)}
            className="w-[155px] sm:w-[175px] shrink-0 text-left bg-[#FFFDF9] dark:bg-[#191714] border border-[#E8E0D1] dark:border-[#2E2A23] hover:border-[#C6A667] transition-colors cursor-pointer group"
          >
            <div className="aspect-[3/4] overflow-hidden bg-[#F1EBE0] dark:bg-[#211E1A]">
              <ProductVisual
                product={product}
                imageClassName="group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-3">
              <p className="font-serif text-[15px] font-medium leading-tight text-[#1C1A17] dark:text-[#F5EFE4] truncate">
                {product.name}
              </p>
              <p className="mt-1 text-[12px] font-semibold tabular-nums text-[#8A6A2E] dark:text-[#DFCCA2]">
                {formatNaira(product.priceNgn)}
              </p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};
