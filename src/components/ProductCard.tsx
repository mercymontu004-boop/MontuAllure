import React from 'react';
import { Heart, Plus } from 'lucide-react';
import { Product } from '../types/boutique';
import { CATEGORY_LABELS, formatNaira } from '../data/products';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  isSaved?: boolean;
  onToggleSave?: (productId: string) => void;
  onView: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isSaved = false,
  onToggleSave,
  onView,
  onQuickAdd,
}) => {
  const isApparel =
    product.category === 'mens-clothing' || product.category === 'womens-clothing';

  return (
    <article
      data-admin-section="products"
      data-admin-focus="product"
      data-admin-product-id={product.id}
      data-admin-label={`${product.name} · ${formatNaira(product.priceNgn)}`}
      data-admin-hint={`${CATEGORY_LABELS[product.category]} · ${product.inStock ? 'In Stock' : 'Sold Out'} · Click to quick-edit`}
      className="group flex flex-col h-full"
    >
      {/* Compact soft-cornered square frame */}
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
        className="relative w-full aspect-square rounded-2xl overflow-hidden bg-[#F1EBE0] dark:bg-[#1E1B17] border border-[#E5DCCB]/85 dark:border-[#2E2A23] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6A2E] dark:focus-visible:outline-[#DFCCA2] transition-shadow duration-200 group-hover:shadow-[0_10px_28px_rgba(20,19,17,0.08)] dark:group-hover:shadow-[0_10px_28px_rgba(0,0,0,0.35)]"
      >
        <ProductVisual
          product={product}
          showArchiveLabel={false}
          imageClassName={`${isApparel ? 'object-top' : 'object-center'} group-hover:scale-[1.03]`}
        />

        {/* Subtle single text label on top-left only if sold out or new arrival */}
        {!product.inStock ? (
          <span className="absolute top-2.5 left-2.5 rounded-md bg-[#141311]/90 text-[#FAF7F2] px-2 py-0.5 text-[10px] tracking-[0.1em] uppercase">
            Sold Out
          </span>
        ) : product.isNewArrival ? (
          <span className="absolute top-2.5 left-2.5 rounded-md bg-[#FAF7F2]/92 dark:bg-[#141311]/92 text-[#141311] dark:text-[#DFCCA2] px-2 py-0.5 text-[10px] tracking-[0.1em] uppercase font-medium">
            New Arrival
          </span>
        ) : null}

        {/* Wishlist save button */}
        {onToggleSave && (
          <button
            type="button"
            data-admin-ignore="true"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(product.id);
            }}
            aria-label={isSaved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
            aria-pressed={isSaved}
            className={`absolute top-2.5 right-2.5 inline-flex items-center justify-center w-8 h-8 rounded-full border backdrop-blur-sm transition-colors cursor-pointer ${
              isSaved
                ? 'bg-[#141311]/90 dark:bg-[#C6A667] border-[#C6A667] text-[#DFCCA2] dark:text-[#141311]'
                : 'bg-[#FAF7F2]/88 dark:bg-[#141311]/85 border-[#D9CFC0]/80 dark:border-[#34302A] text-[#3F3A32] dark:text-[#CFC6B6] hover:border-[#141311] dark:hover:border-[#C6A667]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        )}

        {/* Quick-add affordance: compact corner + on mobile, hover bar on desktop */}
        {product.inStock && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onQuickAdd(product);
              }}
              aria-label={`Quick add ${product.name} (${product.sizes[0]}) to bag`}
              className="md:hidden absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-[#141311]/92 dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311] inline-flex items-center justify-center shadow-md cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#DFCCA2] dark:text-[#141311]" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onQuickAdd(product);
              }}
              className="hidden md:inline-flex absolute bottom-2.5 left-2.5 right-2.5 rounded-xl bg-[#141311]/92 dark:bg-[#C6A667] hover:bg-[#141311] dark:hover:bg-[#D4B67B] text-[#FAF7F2] dark:text-[#141311] py-2 px-3 text-[11px] font-semibold tracking-[0.04em] items-center justify-center gap-1 opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 cursor-pointer whitespace-nowrap truncate"
            >
              <Plus className="w-3.5 h-3.5 text-[#DFCCA2] dark:text-[#141311] shrink-0" />
              <span className="truncate">Add · {product.sizes[0]}</span>
            </button>
          </>
        )}
      </div>

      {/* Compact aligned metadata */}
      <div className="pt-2.5 sm:pt-3 flex flex-col flex-1 justify-between">
        <div>
          <p className="text-[10.5px] uppercase tracking-[0.11em] text-[#686054] dark:text-[#A99F8F] truncate">
            {CATEGORY_LABELS[product.category]}
          </p>

          <button
            type="button"
            onClick={() => onView(product)}
            className="mt-0.5 w-full text-left font-serif text-[16px] sm:text-[18px] font-medium leading-[1.25] text-[#141311] dark:text-[#F5EFE4] hover:text-[#8A6A2E] dark:hover:text-[#DFCCA2] transition-colors cursor-pointer line-clamp-1"
            title={product.name}
          >
            {product.name}
          </button>

          <p className="mt-0.5 text-[11px] text-[#686054] dark:text-[#A99F8F] truncate">
            {product.sizes.join(' · ')}
          </p>
        </div>

        <div className="mt-2 pt-2 border-t border-[#E5DCCB]/80 dark:border-[#2C2822] flex items-center justify-between gap-2">
          <span className="text-[14px] font-semibold text-[#141311] dark:text-[#FAF7F2] tabular-nums">
            {formatNaira(product.priceNgn)}
          </span>
          <button
            type="button"
            onClick={() => onView(product)}
            className="text-[11.5px] font-medium text-[#8A6A2E] dark:text-[#DFCCA2] hover:text-[#141311] dark:hover:text-[#FAF7F2] transition-colors whitespace-nowrap cursor-pointer"
          >
            Details
          </button>
        </div>
      </div>
    </article>
  );
};
