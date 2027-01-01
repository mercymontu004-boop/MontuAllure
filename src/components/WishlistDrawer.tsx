import React, { useEffect, useMemo } from 'react';
import { Heart, MessageCircle, ShoppingBag, Trash2, X } from 'lucide-react';
import { Product, SiteContent } from '../types/boutique';
import { buildWhatsAppUrl, CATEGORY_LABELS, formatNaira } from '../data/products';
import { ProductVisual } from './ProductVisual';

interface WishlistDrawerProps {
  isOpen: boolean;
  wishlistIds: string[];
  products: Product[];
  siteContent: SiteContent;
  onClose: () => void;
  onRemove: (productId: string) => void;
  onViewProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  isOpen,
  wishlistIds,
  products,
  siteContent,
  onClose,
  onRemove,
  onViewProduct,
  onQuickAdd,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const savedProducts = useMemo(
    () =>
      wishlistIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [wishlistIds, products]
  );

  const shareMessage = useMemo(() => {
    const lines = savedProducts.map(
      (p) => `• ${p.name} (${p.sku}) — ${formatNaira(p.priceNgn)}`
    );
    return [
      `Hello ${siteContent.brandName}, I saved these pieces from your boutique and would like size & availability guidance:`,
      '',
      ...lines,
      '',
      'Thank you!',
    ].join('\n');
  }, [savedProducts, siteContent.brandName]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Saved pieces wishlist"
      className="fixed inset-0 z-[65] flex justify-end bg-[#141311]/60 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full flex flex-col bg-[#FAF7F2] dark:bg-[#161411] text-[#24211D] dark:text-[#EAE2D3] border-l border-[#E5DCCB] dark:border-[#2C2822] shadow-2xl"
      >
        <div className="px-6 py-4 border-b border-[#E5DCCB] dark:border-[#2C2822] flex items-center justify-between bg-[#F3EDE2] dark:bg-[#1C1915]">
          <div className="flex items-center gap-2.5">
            <Heart className="w-4 h-4 text-[#8A6A2E] dark:text-[#DFCCA2]" />
            <div>
              <h2 className="font-serif text-[23px] font-medium leading-none text-[#1C1A17] dark:text-[#F5EFE4]">
                Saved Selection
              </h2>
              <p className="mt-1 text-[11.5px] text-[#686054] dark:text-[#A99F8F] tabular-nums">
                {savedProducts.length} {savedProducts.length === 1 ? 'piece' : 'pieces'} bookmarked
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved list"
            className="w-9 h-9 inline-flex items-center justify-center border border-[#D9CFC0] dark:border-[#34302A] text-[#3F3A32] dark:text-[#CFC6B6] hover:border-[#1C1A17] dark:hover:border-[#C6A667] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {savedProducts.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
            <Heart className="w-8 h-8 text-[#C6A667] mb-3" />
            <p className="font-serif text-[24px] text-[#1C1A17] dark:text-[#F5EFE4]">
              Your selection is empty
            </p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#686054] dark:text-[#A99F8F]">
              Tap the heart icon on any piece to save it here while browsing or share your picks on WhatsApp.
            </p>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#ECE4D6] dark:divide-[#2C2822]">
              {savedProducts.map((product) => (
                <div key={product.id} className="py-4 first:pt-1 flex gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onViewProduct(product);
                    }}
                    className="w-20 h-24 shrink-0 overflow-hidden bg-[#F1EBE0] dark:bg-[#211E1A] border border-[#E5DCCB] dark:border-[#2C2822] cursor-pointer"
                  >
                    <ProductVisual product={product} />
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[10.5px] uppercase tracking-[0.12em] text-[#686054] dark:text-[#A99F8F]">
                          {CATEGORY_LABELS[product.category]}
                        </p>
                        <button
                          type="button"
                          onClick={() => onRemove(product.id)}
                          aria-label={`Remove ${product.name} from saved list`}
                          className="text-[#8A7F6E] hover:text-[#9A2D24] dark:hover:text-[#F4A29A] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onViewProduct(product);
                        }}
                        className="mt-0.5 text-left font-serif text-[18px] font-medium leading-tight text-[#1C1A17] dark:text-[#F5EFE4] hover:text-[#8A6A2E] dark:hover:text-[#DFCCA2] cursor-pointer"
                      >
                        {product.name}
                      </button>
                      <p className="mt-1 text-[13.5px] font-semibold tabular-nums text-[#1C1A17] dark:text-[#DFCCA2]">
                        {formatNaira(product.priceNgn)}
                      </p>
                    </div>

                    <div className="mt-2.5 flex items-center gap-2">
                      {product.inStock && (
                        <button
                          type="button"
                          onClick={() => onQuickAdd(product)}
                          className="inline-flex items-center gap-1.5 bg-[#1C1A17] hover:bg-[#2E2A24] text-[#FAF7F2] px-3 py-1.5 text-[11px] font-semibold tracking-[0.04em] cursor-pointer"
                        >
                          <ShoppingBag className="w-3 h-3 text-[#DFCCA2]" />
                          Add to Bag
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onViewProduct(product);
                        }}
                        className="text-[11px] font-medium text-[#8A6A2E] dark:text-[#DFCCA2] hover:underline cursor-pointer"
                      >
                        Choose Size
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 border-t border-[#E5DCCB] dark:border-[#2C2822] bg-[#F3EDE2] dark:bg-[#1C1915] space-y-2.5">
              <a
                href={buildWhatsAppUrl(shareMessage, siteContent.whatsappIntl)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#1C1A17] hover:bg-[#2E2A24] text-[#FAF7F2] border border-[#C6A667]/60 px-5 py-3.5 text-[12.5px] font-semibold tracking-[0.04em] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#DFCCA2]" />
                Send Saved List on WhatsApp
              </a>
              <p className="text-[11px] text-center text-[#686054] dark:text-[#A99F8F]">
                Saved privately on this device · No account required
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};
