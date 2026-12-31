import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Crosshair,
  Heart,
  Search,
  Settings2,
  Truck,
} from 'lucide-react';
import {
  AdminTabId,
  FilterCategoryId,
  PageId,
  Product,
  SiteContent,
} from '../types/boutique';
import { CATEGORY_LABELS, formatNaira } from '../data/products';
import { ProductCard } from '../components/ProductCard';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

const FILTER_TABS: Array<{ id: FilterCategoryId; label: string }> = [
  { id: 'all', label: 'All Pieces' },
  { id: 'mens-shoes', label: "Men's Shoes" },
  { id: 'mens-clothing', label: "Men's Clothing" },
  { id: 'womens-clothing', label: "Women's Clothing" },
  { id: 'bags', label: 'Bags & Handbags' },
  { id: 'new-arrivals', label: 'New Arrivals' },
];

interface ShopPageProps {
  products: Product[];
  siteContent: SiteContent;
  activeCategory: FilterCategoryId;
  savedIds: string[];
  savedOnly: boolean;
  onChangeSavedOnly: (savedOnly: boolean) => void;
  onToggleSave: (productId: string) => void;
  onChangeCategory: (category: FilterCategoryId) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onOpenAdmin: (tab?: AdminTabId) => void;
  onEnableCursor: () => void;
  onNavigate: (page: PageId) => void;
}

export const ShopPage: React.FC<ShopPageProps> = ({
  products,
  siteContent,
  activeCategory,
  savedIds,
  savedOnly,
  onChangeSavedOnly,
  onToggleSave,
  onChangeCategory,
  onSelectProduct,
  onQuickAdd,
  onOpenAdmin,
  onEnableCursor,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matches = products.filter((product) => {
      if (inStockOnly && !product.inStock) return false;
      if (savedOnly && !savedIds.includes(product.id)) return false;
      if (activeCategory === 'new-arrivals' && !product.isNewArrival) return false;
      if (
        activeCategory !== 'all' &&
        activeCategory !== 'new-arrivals' &&
        product.category !== activeCategory
      ) {
        return false;
      }

      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        CATEGORY_LABELS[product.category].toLowerCase().includes(q) ||
        product.colorName.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q)
      );
    });

    const sorted = [...matches];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.priceNgn - b.priceNgn);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.priceNgn - a.priceNgn);
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival));
    } else {
      sorted.sort((a, b) => {
        const scoreA = (a.isFeatured ? 4 : 0) + (a.imageUrl ? 2 : 0) + (a.isNewArrival ? 1 : 0);
        const scoreB = (b.isFeatured ? 4 : 0) + (b.imageUrl ? 2 : 0) + (b.isNewArrival ? 1 : 0);
        return scoreB - scoreA;
      });
    }

    return sorted;
  }, [products, activeCategory, searchQuery, sortBy, inStockOnly, savedOnly, savedIds]);

  return (
    <section
      id="shop"
      className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14"
    >
      {/* Header row */}
      <div
        data-admin-section="sections"
        data-admin-focus="shop-heading"
        data-admin-label="Complete Collection Heading"
        data-admin-hint="Click to edit catalogue title & kicker"
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5DCCB] dark:border-[#2C2822]"
      >
        <div>
          <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#8A6A2E] dark:text-[#DFCCA2] font-medium">
            {siteContent.shopKicker}
          </p>
          <h1 className="mt-1.5 font-serif text-[34px] sm:text-[44px] font-medium leading-[1.08] text-[#141311] dark:text-[#F5EFE4]">
            {siteContent.shopHeading}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onEnableCursor}
            className="inline-flex items-center gap-2 rounded-xl text-[12.5px] font-medium text-[#141311] dark:text-[#F5EFE4] hover:bg-[#141311] hover:text-[#FAF7F2] dark:hover:bg-[#C6A667] dark:hover:text-[#141311] border border-[#141311] dark:border-[#C6A667]/70 px-3.5 py-2 bg-[#FAF7F2] dark:bg-[#1E1B17] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Crosshair className="w-3.5 h-3.5 text-[#8A6A2E] dark:text-[#DFCCA2]" />
            Admin Cursor
          </button>
          <button
            type="button"
            onClick={() => onOpenAdmin('products')}
            className="inline-flex items-center gap-2 rounded-xl text-[12.5px] font-medium text-[#686054] dark:text-[#C8BFAF] hover:text-[#141311] dark:hover:text-[#FAF7F2] border border-[#D9CFC0] dark:border-[#34302A] hover:border-[#141311] dark:hover:border-[#C6A667] px-3.5 py-2 bg-[#FAF7F2] dark:bg-[#1E1B17] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Settings2 className="w-3.5 h-3.5 text-[#8A6A2E] dark:text-[#DFCCA2]" />
            Manage Catalogue
          </button>
        </div>
      </div>

      {/* Category tabs + Search & Sort */}
      <div className="mt-6 pb-5 border-b border-[#E5DCCB] dark:border-[#2C2822] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          role="tablist"
          aria-label="Shop categories"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => onChangeCategory(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#141311] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311]'
                    : 'bg-[#F3EDE2] dark:bg-[#1E1B17] text-[#3F3A32] dark:text-[#CFC6B6] border border-[#E5DCCB] dark:border-[#34302A] hover:border-[#141311] dark:hover:border-[#C6A667]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8A7F6E] dark:text-[#9E9587] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search shoes, senator, bag..."
              aria-label="Search boutique products"
              className="w-full sm:w-52 rounded-xl pl-9 pr-3 py-2 text-[13px] bg-[#FAF7F2] dark:bg-[#1E1B17] border border-[#D9CFC0] dark:border-[#34302A] text-[#141311] dark:text-[#F5EFE4] placeholder:text-[#8A7F6E] dark:placeholder:text-[#8A8173] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort products"
            className="rounded-xl px-3.5 py-2 text-[13px] bg-[#FAF7F2] dark:bg-[#1E1B17] border border-[#D9CFC0] dark:border-[#34302A] text-[#141311] dark:text-[#F5EFE4] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667] cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: New Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Result count + Saved & In Stock toggles */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-[#686054] dark:text-[#A99F8F]">
        <p className="tabular-nums">
          Showing {filteredProducts.length}{' '}
          {filteredProducts.length === 1 ? 'piece' : 'pieces'}
          {savedOnly && ' in Saved'}
          {activeCategory !== 'all' &&
            ` in ${FILTER_TABS.find((t) => t.id === activeCategory)?.label}`}
        </p>

        <div className="flex flex-wrap items-center gap-3.5 sm:gap-4">
          <button
            type="button"
            onClick={() => onChangeSavedOnly(!savedOnly)}
            aria-pressed={savedOnly}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[12px] font-medium transition-colors cursor-pointer tabular-nums ${
              savedOnly
                ? 'bg-[#141311] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311] border-[#141311] dark:border-[#C6A667]'
                : 'bg-[#FAF7F2] dark:bg-[#1E1B17] text-[#3F3A32] dark:text-[#CFC6B6] border-[#D9CFC0] dark:border-[#34302A] hover:border-[#141311] dark:hover:border-[#C6A667]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${savedOnly ? 'fill-current' : 'text-[#8A6A2E] dark:text-[#DFCCA2]'}`} />
            <span>Saved ({savedIds.length})</span>
          </button>

          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-[#8A6A2E] dark:accent-[#C6A667] rounded"
            />
            <span>In stock only</span>
          </label>

          {(searchQuery || activeCategory !== 'all' || inStockOnly || savedOnly) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onChangeCategory('all');
                setInStockOnly(false);
                onChangeSavedOnly(false);
              }}
              className="text-[#8A6A2E] dark:text-[#DFCCA2] hover:text-[#141311] dark:hover:text-[#FAF7F2] font-medium cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* 4x4 Boutique Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 gap-y-7 sm:gap-y-8">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isSaved={savedIds.includes(product.id)}
              onToggleSave={onToggleSave}
              onView={onSelectProduct}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      ) : (
        <div className="mt-10 py-14 text-center rounded-2xl border border-[#E5DCCB] dark:border-[#2E2A23] bg-[#F3EDE2]/60 dark:bg-[#191714]">
          <p className="font-serif text-2xl text-[#141311] dark:text-[#F5EFE4]">
            {savedOnly ? 'No saved pieces yet' : 'No matching pieces found'}
          </p>
          <p className="mt-2 text-[14px] text-[#686054] dark:text-[#A99F8F]">
            {savedOnly
              ? 'Tap the heart icon on any piece across the boutique to shortlist it here.'
              : 'Try another search term or explore all departments.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              onChangeCategory('all');
              setInStockOnly(false);
              onChangeSavedOnly(false);
            }}
            className="mt-5 rounded-xl bg-[#141311] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311] px-6 py-2.5 text-[12.5px] font-semibold cursor-pointer"
          >
            Reset View
          </button>
        </div>
      )}

      {/* Quiet Shipping & Pickup Note */}
      <div className="mt-12 rounded-2xl bg-[#F3EDE2] dark:bg-[#191714] border border-[#E5DCCB] dark:border-[#2E2A23] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Truck className="w-5 h-5 text-[#8A6A2E] dark:text-[#DFCCA2] shrink-0 mt-0.5" />
          <div>
            <p className="text-[13.5px] font-semibold text-[#141311] dark:text-[#F5EFE4]">
              Nationwide Nigeria Delivery &amp; Same-Day Lekki Pickup
            </p>
            <p className="mt-0.5 text-[12.5px] text-[#686054] dark:text-[#A99F8F]">
              Complimentary Lagos delivery on orders above{' '}
              <span className="tabular-nums font-medium text-[#24211D] dark:text-[#EAE2D3]">
                {formatNaira(siteContent.freeLagosThresholdNgn)}
              </span>
              . Pickup available free at 14 Admiralty Way, Lekki Phase 1.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('contact')}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-xl border border-[#141311]/30 dark:border-[#C6A667]/50 px-4 py-2 text-[12px] font-semibold text-[#141311] dark:text-[#DFCCA2] hover:border-[#141311] dark:hover:border-[#C6A667] transition-colors whitespace-nowrap cursor-pointer"
        >
          View Delivery Rates
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </section>
  );
};
