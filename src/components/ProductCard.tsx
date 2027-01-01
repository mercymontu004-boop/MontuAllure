import React from 'react';
import { Heart, Plus } from 'lucide-react';
import { Product } from '../types/boutique';
import { CATEGORY_LABELS, formatNaira } from '../data/products';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  isSaved: boolean;
  onToggleSave: (productId: string) => void;
  onView: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isSaved,
  onToggleSave,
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
      className="group flex flex-col h-full bg-[#FFFFFF] dark:bg-[#1A1713] border border-[#E5DCCB] dark:border-[#332B20] hover:border-[#8A6A2E] dark:hover:border-[#CFAF70] transition-all duration-200 hover:shadow-md"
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
        className="relative w-full aspect-[3/4] overflow-hidden bg-[#F5EFE4] dark:bg-[#211E1A] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A667]"
      >
        <ProductVisual
          product={product}
          imageClassName="group-hover:scale-[1.03]"
        />

        {/* Subtle single text label on top-left: champagne gold accent for New Arrival */}
        {!product.inStock ? (
          <span className="absolute top-3 left-3 bg-[#1C1A17]/92 text-[#FAF7F2] px-2.5 py-1 text-[10.5px] tracking-[0.12em] uppercase">
            Sold Out
          </span>
        ) : product.isNewArrival ? (
          <span className="absolute top-3 left-3 bg-[#FBF4E4]/95 dark:bg-[#1C1A17]/95 text-[#7A5B20] dark:text-[#DFCCA2] border border-[#C6A667]/60 px-2.5 py-1 text-[10.5px] tracking-[0.12em] uppercase font-semibold">
            New Arrival
          </span>
        ) : null}

        {/* Minimal wishlist heart toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(product.id);
          }}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
          className={`absolute top-3 right-3 w-8 h-8 inline-flex items-center justify-center border transition-colors cursor-pointer ${
            isSaved
              ? 'bg-[#C6A667] border-[#C6A667] text-[#1C1A17]'
              : 'bg-[#FAF7F2]/90 dark:bg-[#1C1A17]/85 border-[#D9CFC0] dark:border-[#3A352D] text-[#1C1A17] dark:text-[#DFCCA2] hover:border-[#C6A667]'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {/* Charcoal shopping button with warm ivory text */}
        {product.inStock && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickAdd(product);
            }}
            className="absolute bottom-3 left-3 right-3 bg-[#1C1A17] hover:bg-[#312C25] dark:bg-[#CFAF70] dark:hover:bg-[#DFC186] text-[#FAF7F2] dark:text-[#0E0C0A] py-2.5 px-4 text-[12px] font-semibold tracking-[0.06em] inline-flex items-center justify-center gap-1.5 opacity-100 md:opacity-0 md:translate-y-1.5 md:group-hover:opacity-100 md:group-hover:translate-y-0 transition-all duration-200 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#DFCCA2] dark:text-[#0E0C0A]" />
            Quick Add · {product.sizes[0]}
          </button>
        )}
      </div>

      {/* Identical field order across every card for horizontal baseline alignment */}
      <div className="p-4 flex flex-col flex-1 justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.12em] text-[#686054] dark:text-[#A99F8F]">
            {CATEGORY_LABELS[product.category]}
          </p>

          <button
            type="button"
            onClick={() => onView(product)}
            className="mt-1 text-left font-serif text-[20px] font-medium leading-[1.25] text-[#1C1A17] dark:text-[#F5EFE4] hover:text-[#8A6A2E] dark:hover:text-[#DFCCA2] transition-colors cursor-pointer"
          >
            {product.name}
          </button>

          <p className="mt-1 text-[12px] text-[#686054] dark:text-[#A99F8F] truncate">
            {product.sizes.join(' · ')}
          </p>
        </div>

        <div className="mt-3 pt-3 border-t border-[#ECE4D6] dark:border-[#2C2822] flex items-center justify-between gap-2">
          <span className="text-[15px] font-semibold text-[#1C1A17] dark:text-[#FAF7F2] tabular-nums">
            {formatNaira(product.priceNgn)}
          </span>
          <button
            type="button"
            onClick={() => onView(product)}
            className="text-[12px] font-semibold text-[#8A6A2E] dark:text-[#DFCCA2] hover:text-[#1C1A17] dark:hover:text-[#FAF7F2] transition-colors whitespace-nowrap cursor-pointer"
          >
            View Details
          </button>
        </div>
      </div>
    </article>
  );
};
