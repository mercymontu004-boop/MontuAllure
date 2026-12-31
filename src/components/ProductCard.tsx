import React from 'react';
import { Plus } from 'lucide-react';
import { Product } from '../types/boutique';
import { CATEGORY_LABELS, formatNaira } from '../data/products';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  onView: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onView,
  onQuickAdd,
}) => {
  return (
    <article
      data-admin-section="products"
      data-admin-focus="product"
      data-admin-product-id={product.id}
      data-admin-label={`${product.name} · ${formatNaira(product.priceNgn)}`}
      data-admin-hint={`${CATEGORY_LABELS[product.category]} · ${product.inStock ? 'In Stock' : 'Sold Out'} · Click to quick-edit`}
      className="group flex flex-col h-full"
    >
      {/* Uniform 3:4 boutique frame */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onView(product)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onView(product);
          }
        }}
        className="relative w-full aspect-[3/4] overflow-hidden bg-[#F1EBE0] dark:bg-[#1E1B17] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6A2E] dark:focus-visible:outline-[#DFCCA2]"
      >
        <ProductVisual
          product={product}
          imageClassName="group-hover:scale-[1.03]"
        />

        {/* Subtle single text label on top-left only if sold out or new arrival */}
        {!product.inStock ? (
          <span className="absolute top-3 left-3 bg-[#141311]/90 text-[#FAF7F2] px-2.5 py-1 text-[10.5px] tracking-[0.12em] uppercase">
            Sold Out
          </span>
        ) : product.isNewArrival ? (
          <span className="absolute top-3 left-3 bg-[#FAF7F2]/92 dark:bg-[#141311]/92 text-[#141311] dark:text-[#DFCCA2] px-2.5 py-1 text-[10.5px] tracking-[0.12em] uppercase font-medium">
            New Arrival
          </span>
        ) : null}

        {/* Desktop quick-add hover affordance */}
        {product.inStock && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickAdd(product);
            }}
            className="absolute bottom-3 left-3 right-3 bg-[#141311]/92 dark:bg-[#C6A667] hover:bg-[#141311] dark:hover:bg-[#D4B67B] text-[#FAF7F2] dark:text-[#141311] py-2.5 px-4 text-[12px] font-semibold tracking-[0.06em] inline-flex items-center justify-center gap-1.5 opacity-100 md:opacity-0 md:translate-y-1.5 md:group-hover:opacity-100 md:group-hover:translate-y-0 transition-all duration-200 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#DFCCA2] dark:text-[#141311]" />
            Quick Add · {product.sizes[0]}
          </button>
        )}
      </div>

      {/* Identical field order across every card for horizontal baseline alignment */}
      <div className="pt-4 flex flex-col flex-1 justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.12em] text-[#686054] dark:text-[#A99F8F]">
            {CATEGORY_LABELS[product.category]}
          </p>

          <button
            type="button"
            onClick={() => onView(product)}
            className="mt-1 text-left font-serif text-[20px] font-medium leading-[1.25] text-[#141311] dark:text-[#F5EFE4] hover:text-[#8A6A2E] dark:hover:text-[#DFCCA2] transition-colors cursor-pointer"
          >
            {product.name}
          </button>

          <p className="mt-1 text-[12px] text-[#686054] dark:text-[#A99F8F] truncate">
            {product.sizes.join(' · ')}
          </p>
        </div>

        <div className="mt-3 pt-3 border-t border-[#E5DCCB] dark:border-[#2C2822] flex items-center justify-between gap-2">
          <span className="text-[15px] font-semibold text-[#141311] dark:text-[#FAF7F2] tabular-nums">
            {formatNaira(product.priceNgn)}
          </span>
          <button
            type="button"
            onClick={() => onView(product)}
            className="text-[12px] font-medium text-[#8A6A2E] dark:text-[#DFCCA2] hover:text-[#141311] dark:hover:text-[#FAF7F2] transition-colors whitespace-nowrap cursor-pointer"
          >
            View Details
          </button>
        </div>
      </div>
    </article>
  );
};
