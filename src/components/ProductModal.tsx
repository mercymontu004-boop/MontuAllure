import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Heart,
  MessageCircle,
  Ruler,
  ShoppingBag,
  Truck,
  X,
  ZoomIn,
} from 'lucide-react';
import { CategoryId, Product, SiteContent } from '../types/boutique';
import {
  CATEGORY_LABELS,
  OCCASION_LABELS,
  buildSingleProductWhatsAppMessage,
  buildWhatsAppUrl,
  formatNaira,
} from '../data/products';
import { ProductVisual } from './ProductVisual';

interface ProductModalProps {
  product: Product | null;
  allProducts: Product[];
  siteContent: SiteContent;
  isSaved: boolean;
  onToggleSave: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onOpenSizeGuide: (category: CategoryId) => void;
  onOpenPolicy: () => void;
  onClose: () => void;
  onAddToCart: (product: Product, size: string) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  allProducts,
  siteContent,
  isSaved,
  onToggleSave,
  onSelectProduct,
  onOpenSizeGuide,
  onOpenPolicy,
  onClose,
  onAddToCart,
}) => {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [justAdded, setJustAdded] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] || 'One Size');
      setJustAdded(false);
      setActivePhotoIndex(0);
      setZoomOpen(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (zoomOpen) setZoomOpen(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [product, onClose, zoomOpen]);

  const gallery = useMemo(() => {
    if (!product) return [];
    const list: string[] = [];
    if (product.imageUrl) list.push(product.imageUrl);
    if (Array.isArray(product.galleryUrls)) {
      for (const u of product.galleryUrls) {
        if (u && !list.includes(u)) list.push(u);
      }
    }
    return list;
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCategory = allProducts.filter(
      (p) => p.id !== product.id && p.category === product.category
    );
    const otherDept = allProducts.filter(
      (p) => p.id !== product.id && p.category !== product.category
    );
    return [...sameCategory, ...otherDept].slice(0, 3);
  }, [product, allProducts]);

  if (!product) return null;

  const activeImgUrl = gallery[activePhotoIndex] || product.imageUrl;

  const handleAdd = () => {
    onAddToCart(product, selectedSize || product.sizes[0] || 'One Size');
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  const whatsappUrl = buildWhatsAppUrl(
    buildSingleProductWhatsAppMessage(
      product,
      selectedSize || product.sizes[0] || 'One Size',
      siteContent.brandName
    ),
    siteContent.whatsappIntl
  );

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-0 sm:p-6 bg-[#141311]/72 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      {/* Main Modal Surface */}
      <div
        className="relative w-full h-full sm:h-auto sm:max-h-[92vh] sm:max-w-4xl bg-[#FAF7F2] dark:bg-[#161411] text-[#24211D] dark:text-[#EAE2D3] overflow-y-auto grid grid-cols-1 md:grid-cols-12 shadow-2xl border border-[#E5DCCB] dark:border-[#2C2822]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top-right controls */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleSave(product.id)}
            aria-pressed={isSaved}
            aria-label={isSaved ? 'Remove from saved' : 'Save this piece'}
            className={`w-10 h-10 inline-flex items-center justify-center border transition-colors cursor-pointer ${
              isSaved
                ? 'bg-[#C6A667] border-[#C6A667] text-[#1C1A17]'
                : 'bg-[#FAF7F2]/92 dark:bg-[#1C1A17]/92 border-[#E5DCCB] dark:border-[#3A352D] text-[#1C1A17] dark:text-[#DFCCA2] hover:border-[#C6A667]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="w-10 h-10 inline-flex items-center justify-center bg-[#FAF7F2]/92 dark:bg-[#1C1A17]/92 hover:bg-[#1C1A17] dark:hover:bg-[#C6A667] text-[#1C1A17] dark:text-[#FAF7F2] hover:text-[#FAF7F2] dark:hover:text-[#1C1A17] border border-[#E5DCCB] dark:border-[#3A352D] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Left: Editorial photo / gallery column */}
        <div className="md:col-span-6 bg-[#F1EBE0] dark:bg-[#211E1A] flex flex-col">
          <div className="relative aspect-[3/4] md:aspect-auto md:flex-1 md:min-h-[460px] overflow-hidden group">
            {activeImgUrl ? (
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Zoom product photograph"
                className="w-full h-full block cursor-zoom-in"
              >
                <img
                  src={activeImgUrl}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-[#1C1A17]/80 text-[#FAF7F2] px-2.5 py-1.5 text-[11px] font-medium">
                  <ZoomIn className="w-3.5 h-3.5 text-[#DFCCA2]" />
                  Zoom
                </span>
              </button>
            ) : (
              <ProductVisual product={product} />
            )}

            {product.isNewArrival && (
              <span className="absolute top-4 left-4 bg-[#FBF4E4]/95 dark:bg-[#1C1A17]/95 text-[#7A5B20] dark:text-[#DFCCA2] border border-[#C6A667]/60 px-2.5 py-1 text-[10.5px] uppercase tracking-[0.12em] font-semibold">
                New Arrival
              </span>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="p-3 bg-[#FAF7F2] dark:bg-[#161411] border-t border-[#E5DCCB] dark:border-[#2C2822] flex items-center gap-2 overflow-x-auto">
              {gallery.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  aria-label={`View photo ${idx + 1}`}
                  className={`w-14 h-16 shrink-0 overflow-hidden border transition-colors cursor-pointer ${
                    idx === activePhotoIndex
                      ? 'border-[#C6A667] ring-1 ring-[#C6A667]'
                      : 'border-[#E5DCCB] dark:border-[#2C2822] opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={url}
                    alt={`${product.name} view ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product specification & purchase actions */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#8A6A2E] dark:text-[#DFCCA2] font-semibold pr-20">
              {CATEGORY_LABELS[product.category]} · {product.sku}
            </p>

            <h2
              id="product-modal-title"
              className="mt-2 font-serif text-[28px] sm:text-[32px] font-medium leading-[1.15] text-[#1C1A17] dark:text-[#F5EFE4] pr-16"
            >
              {product.name}
            </h2>

            <p className="mt-3 text-[22px] font-semibold text-[#1C1A17] dark:text-[#FAF7F2] tabular-nums">
              {formatNaira(product.priceNgn)}
            </p>

            {product.dispatchNote && (
              <div className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#5A5247] dark:text-[#CFC6B6]">
                <Truck className="w-3.5 h-3.5 text-[#8A6A2E] dark:text-[#DFCCA2]" />
                {product.dispatchNote}
              </div>
            )}

            <p className="mt-4 text-[14px] leading-[1.7] text-[#3F3A32] dark:text-[#CFC6B6]">
              {product.description}
            </p>

            <div className="mt-4 pt-4 border-t border-[#E5DCCB] dark:border-[#2C2822] text-[12.5px] text-[#686054] dark:text-[#A99F8F] space-y-2">
              <div className="flex items-center gap-2">
                <span
                  className="inline-block w-3.5 h-3.5 rounded-full border border-black/15 dark:border-white/25"
                  style={{ backgroundColor: product.colorHex }}
                />
                <span>
                  Colour:{' '}
                  <strong className="font-medium text-[#24211D] dark:text-[#EAE2D3]">
                    {product.colorName}
                  </strong>
                </span>
              </div>
              <p>{product.craftsmanshipNote}</p>
              {product.occasions && product.occasions.length > 0 && (
                <p className="text-[11.5px]">
                  Ideal for:{' '}
                  <span className="text-[#24211D] dark:text-[#EAE2D3] font-medium">
                    {product.occasions.map((o) => OCCASION_LABELS[o]).join(' · ')}
                  </span>
                </p>
              )}
            </div>

            {/* Size selector + Size Guide */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2.5 gap-2">
                <span className="text-[12px] uppercase tracking-[0.12em] font-semibold text-[#1C1A17] dark:text-[#F5EFE4]">
                  Select Size
                </span>
                <div className="flex items-center gap-3">
                  {product.category !== 'bags' && (
                    <button
                      type="button"
                      onClick={() => onOpenSizeGuide(product.category)}
                      className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#8A6A2E] dark:text-[#DFCCA2] hover:underline cursor-pointer"
                    >
                      <Ruler className="w-3 h-3" />
                      Size Guide
                    </button>
                  )}
                  <span className="text-[12px] text-[#686054] dark:text-[#A99F8F]">
                    {product.inStock ? 'In Stock' : 'Sold Out'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const isActive = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-3.5 py-2 text-[12.5px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-[#1C1A17] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#1C1A17] border-[#1C1A17] dark:border-[#C6A667]'
                          : 'bg-[#FFFDF9] dark:bg-[#1E1B17] text-[#24211D] dark:text-[#EAE2D3] border-[#D8CEBC] dark:border-[#34302A] hover:border-[#1C1A17] dark:hover:border-[#C6A667]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Primary actions */}
          <div className="mt-7 pt-5 border-t border-[#E5DCCB] dark:border-[#2E2A23] space-y-2.5">
            <button
              type="button"
              disabled={!product.inStock}
              onClick={handleAdd}
              className={`w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-[13px] font-semibold tracking-[0.06em] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                justAdded
                  ? 'bg-[#8A6A2E] text-[#FAF7F2]'
                  : 'bg-[#1C1A17] hover:bg-[#2E2A24] text-[#FAF7F2] border border-[#C6A667]/50'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  Added to Bag
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4 text-[#DFCCA2]" />
                  {product.inStock ? 'Add to Bag' : 'Currently Sold Out'}
                </>
              )}
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-[13px] font-semibold tracking-[0.04em] border border-[#1C1A17] dark:border-[#C6A667]/70 text-[#1C1A17] dark:text-[#F5EFE4] hover:bg-[#F3EDE2] dark:hover:bg-[#24201B] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#8A6A2E] dark:text-[#DFCCA2]" />
              Order This Piece on WhatsApp
            </a>

            <div className="flex items-center justify-between gap-2 text-[11px] bg-[#FBF4E4] dark:bg-[#221D15] border border-[#C6A667]/55 px-3 py-2 text-[#6B5120] dark:text-[#DFCCA2]">
              <span>
                Free PH delivery over{' '}
                <strong className="tabular-nums">
                  {formatNaira(siteContent.freeLagosThresholdNgn)}
                </strong>
              </span>
              <button
                type="button"
                onClick={onOpenPolicy}
                className="font-semibold underline hover:opacity-80 cursor-pointer shrink-0"
              >
                48h Exchange Policy
              </button>
            </div>
          </div>
        </div>

        {/* Bottom strip: You May Also Like */}
        {relatedProducts.length > 0 && (
          <div className="md:col-span-12 px-6 sm:px-8 py-5 border-t border-[#E5DCCB] dark:border-[#2C2822] bg-[#F3EDE2]/70 dark:bg-[#141210]">
            <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#8A6A2E] dark:text-[#DFCCA2] mb-3">
              You May Also Like
            </p>
            <div className="grid grid-cols-3 gap-3">
              {relatedProducts.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectProduct(rel)}
                  className="text-left group flex flex-col sm:flex-row sm:items-center gap-2.5 bg-[#FFFDF9] dark:bg-[#191714] border border-[#E5DCCB] dark:border-[#2C2822] hover:border-[#C6A667] p-2 transition-colors cursor-pointer"
                >
                  <div className="w-full sm:w-14 aspect-[3/4] shrink-0 overflow-hidden bg-[#EBE3D6] dark:bg-[#211E1A]">
                    <ProductVisual product={rel} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-serif text-[14px] sm:text-[15px] font-medium leading-tight text-[#1C1A17] dark:text-[#F5EFE4] truncate">
                      {rel.name}
                    </p>
                    <p className="mt-0.5 text-[11.5px] font-semibold tabular-nums text-[#8A6A2E] dark:text-[#DFCCA2]">
                      {formatNaira(rel.priceNgn)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Tap-to-zoom full lightbox */}
      {zoomOpen && activeImgUrl && (
        <div
          className="fixed inset-0 z-[80] bg-black/92 flex items-center justify-center p-4 cursor-zoom-out"
          onClick={(e) => {
            e.stopPropagation();
            setZoomOpen(false);
          }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setZoomOpen(false);
            }}
            aria-label="Close zoom view"
            className="absolute top-5 right-5 w-10 h-10 inline-flex items-center justify-center bg-[#1C1A17] text-[#FAF7F2] border border-[#C6A667]/60 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={activeImgUrl}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[90vh] object-contain"
          />
        </div>
      )}
    </div>
  );
};
