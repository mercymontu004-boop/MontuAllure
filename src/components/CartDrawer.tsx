import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  CartItem,
  ConfirmedOrder,
  CustomerDetails,
  Product,
  SiteContent,
} from '../types/boutique';
import {
  buildWhatsAppUrl,
  calculateDeliveryFee,
  formatNaira,
  generateOrderRef,
} from '../data/products';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  siteContent: SiteContent;
  onUpdateQuantity: (productId: string, size: string, delta: number) => void;
  onChangeSize: (productId: string, oldSize: string, newSize: string) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onClearCart: () => void;
  onOrderCreated: (order: ConfirmedOrder) => void;
  onBrowseCollection?: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  products,
  siteContent,
  onUpdateQuantity,
  onChangeSize,
  onRemoveItem,
  onClearCart,
  onOrderCreated,
  onBrowseCollection,
}) => {
  const zones = siteContent.deliveryZones;
  const [customer, setCustomer] = useState<CustomerDetails>({
    fullName: '',
    phone: '',
    address: '',
    note: '',
    zoneId: zones[0]?.id || 'lagos-island',
  });
  const [formError, setFormError] = useState<string>('');
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);
  const [copied, setCopied] = useState(false);
  const [draftOrderRef, setDraftOrderRef] = useState<string>(() => generateOrderRef());

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  const detailedItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          ...item,
          product,
          lineTotalNgn: product.priceNgn * item.quantity,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [cart, products]);

  const selectedZone = zones.find((z) => z.id === customer.zoneId) || zones[0];

  const subtotalNgn = detailedItems.reduce((sum, entry) => sum + entry.lineTotalNgn, 0);
  const deliveryFeeNgn =
    detailedItems.length > 0 && selectedZone
      ? calculateDeliveryFee(selectedZone, subtotalNgn, siteContent.freeLagosThresholdNgn)
      : 0;
  const totalNgn = subtotalNgn + deliveryFeeNgn;

  const hasLagosFreeEligibility =
    selectedZone?.freeThresholdNgn !== undefined && siteContent.freeLagosThresholdNgn > 0;
  const amountToFreeLagos =
    hasLagosFreeEligibility && subtotalNgn < siteContent.freeLagosThresholdNgn
      ? siteContent.freeLagosThresholdNgn - subtotalNgn
      : 0;

  const buildOrderMessage = (orderRef: string) => {
    const lines = [
      `Hello ${siteContent.brandName}, I would like to place an order.`,
      ``,
      `Order Reference: ${orderRef}`,
      `Customer Name: ${customer.fullName.trim()}`,
      `Phone: ${customer.phone.trim()}`,
      `Delivery Option: ${selectedZone?.label || 'Standard'}`,
      selectedZone?.id !== 'pickup'
        ? `Address: ${customer.address.trim()}`
        : `Address: Boutique Pickup`,
      customer.note.trim() ? `Note: ${customer.note.trim()}` : null,
      ``,
      `Ordered Pieces:`,
      ...detailedItems.map(
        (entry, index) =>
          `${index + 1}. ${entry.product.name} (${entry.size}) × ${entry.quantity} — ${formatNaira(entry.lineTotalNgn)}`
      ),
      ``,
      `Subtotal: ${formatNaira(subtotalNgn)}`,
      `Delivery: ${deliveryFeeNgn === 0 ? 'FREE' : formatNaira(deliveryFeeNgn)}`,
      `Total: ${formatNaira(totalNgn)}`,
      ``,
      `Please confirm availability and payment details. Thank you.`,
    ].filter((line): line is string => line !== null);

    return lines.join('\n');
  };

  const validateCustomerForm = (): boolean => {
    if (detailedItems.length === 0) return false;

    if (!customer.fullName.trim()) {
      setFormError('Please enter your full name.');
      return false;
    }
    if (!customer.phone.trim() || customer.phone.trim().length < 7) {
      setFormError('Please enter a valid Nigerian phone number.');
      return false;
    }
    if (selectedZone?.id !== 'pickup' && !customer.address.trim()) {
      setFormError('Please provide your delivery street address.');
      return false;
    }

    setFormError('');
    return true;
  };

  const commitOrderSnapshot = () => {
    const orderRef = draftOrderRef;
    const message = buildOrderMessage(orderRef);
    const snapshot: ConfirmedOrder = {
      orderRef,
      createdAt: new Date().toLocaleString('en-NG', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      status: 'pending',
      items: detailedItems.map((entry) => ({
        name: entry.product.name,
        size: entry.size,
        quantity: entry.quantity,
        unitPriceNgn: entry.product.priceNgn,
        lineTotalNgn: entry.lineTotalNgn,
      })),
      subtotalNgn,
      deliveryFeeNgn,
      totalNgn,
      zoneLabel: selectedZone?.label || 'Standard',
      customer: { ...customer },
      whatsappMessage: message,
    };

    onOrderCreated(snapshot);
    setConfirmedOrder(snapshot);
    onClearCart();
    setDraftOrderRef(generateOrderRef());
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateCustomerForm()) return;
    commitOrderSnapshot();
  };

  const isCheckoutReady =
    detailedItems.length > 0 &&
    customer.fullName.trim().length > 0 &&
    customer.phone.trim().length >= 7 &&
    (selectedZone?.id === 'pickup' || customer.address.trim().length > 0);

  const liveWhatsAppUrl = isCheckoutReady
    ? buildWhatsAppUrl(buildOrderMessage(draftOrderRef), siteContent.whatsappIntl)
    : '#';

  const handleCopySummary = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#141311]/65 backdrop-blur-[2px]"
        onClick={() => {
          setConfirmedOrder(null);
          onClose();
        }}
      />

      {/* Drawer panel */}
      <div className="relative z-10 w-full max-w-[460px] h-full bg-[#FAF7F2] dark:bg-[#161411] border-l border-[#E5DCCB] dark:border-[#2E2A23] shadow-2xl flex flex-col">
        {/* Drawer header */}
        <div className="px-6 py-5 border-b border-[#E5DCCB] dark:border-[#2E2A23] flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-serif text-[26px] font-medium text-[#141311] dark:text-[#F5EFE4] leading-none">
              {confirmedOrder ? 'Order Ready' : 'Shopping Bag'}
            </h2>
            <p className="mt-1 text-[12px] text-[#686054] dark:text-[#A99F8F]">
              {confirmedOrder
                ? `Reference ${confirmedOrder.orderRef} · Send via WhatsApp to confirm`
                : `${detailedItems.reduce((s, i) => s + i.quantity, 0)} item${
                    detailedItems.reduce((s, i) => s + i.quantity, 0) === 1 ? '' : 's'
                  } selected`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              onClose();
            }}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#141311] dark:text-[#F5EFE4] hover:bg-[#F3EDE2] dark:hover:bg-[#24201B] transition-colors cursor-pointer"
            aria-label="Close shopping bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Confirmed Order Receipt View */}
        {confirmedOrder ? (
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
            <div className="rounded-2xl bg-[#F3EDE2] dark:bg-[#1F1C18] p-5 border border-[#E5DCCB] dark:border-[#34302A]">
              <div className="flex items-center gap-2 text-[#445C3E] dark:text-[#9FC993] text-[13px] font-semibold">
                <Check className="w-4 h-4" />
                Order #{confirmedOrder.orderRef} Prepared
              </div>
              <p className="mt-2 text-[13px] leading-[1.6] text-[#3F3A32] dark:text-[#CFC6B6]">
                Your itemized order summary is ready and saved to the boutique log. Tap below to
                send it directly to {siteContent.brandName} on WhatsApp (
                <span className="font-medium tabular-nums">{siteContent.whatsappDisplay}</span>) to
                confirm stock and payment.
              </p>
            </div>

            <div className="space-y-3 border-b border-[#E5DCCB] dark:border-[#2E2A23] pb-5">
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#686054] dark:text-[#A99F8F] font-medium">
                Summary
              </p>
              {confirmedOrder.items.map((item, idx) => (
                <div
                  key={`${item.name}-${item.size}-${idx}`}
                  className="flex justify-between gap-4 text-[13.5px]"
                >
                  <span className="text-[#24211D] dark:text-[#EAE2D3]">
                    {item.name} ({item.size}) × {item.quantity}
                  </span>
                  <span className="font-medium text-[#141311] dark:text-[#FAF7F2] tabular-nums shrink-0">
                    {formatNaira(item.lineTotalNgn)}
                  </span>
                </div>
              ))}
              <div className="pt-3 border-t border-[#E5DCCB] dark:border-[#2E2A23] space-y-1.5 text-[13px]">
                <div className="flex justify-between text-[#686054] dark:text-[#A99F8F]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatNaira(confirmedOrder.subtotalNgn)}</span>
                </div>
                <div className="flex justify-between text-[#686054] dark:text-[#A99F8F]">
                  <span>Delivery ({confirmedOrder.zoneLabel.split('(')[0].trim()})</span>
                  <span className="tabular-nums">
                    {confirmedOrder.deliveryFeeNgn === 0
                      ? 'FREE'
                      : formatNaira(confirmedOrder.deliveryFeeNgn)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 text-[16px] font-semibold text-[#141311] dark:text-[#FAF7F2]">
                  <span>Total</span>
                  <span className="tabular-nums">{formatNaira(confirmedOrder.totalNgn)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <a
                href={buildWhatsAppUrl(confirmedOrder.whatsappMessage, siteContent.whatsappIntl)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#141311] dark:bg-[#C6A667] hover:bg-[#2A2621] dark:hover:bg-[#D4B67B] text-[#FAF7F2] dark:text-[#141311] px-6 py-4 text-[13px] font-semibold tracking-[0.06em] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#DFCCA2] dark:text-[#141311]" />
                Open WhatsApp ({siteContent.whatsappDisplay})
              </a>

              <button
                type="button"
                onClick={() => handleCopySummary(confirmedOrder.whatsappMessage)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#D9CFC0] dark:border-[#3A352D] hover:border-[#141311] dark:hover:border-[#DFCCA2] text-[#24211D] dark:text-[#EAE2D3] px-5 py-3 text-[13px] font-medium transition-colors cursor-pointer"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-[#445C3E] dark:text-[#9FC993]" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                {copied ? 'Order Summary Copied' : 'Copy Order Summary'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  setCustomer({
                    fullName: '',
                    phone: '',
                    address: '',
                    note: '',
                    zoneId: zones[0]?.id || 'lagos-island',
                  });
                  onClose();
                }}
                className="w-full py-2.5 text-[13px] text-[#686054] dark:text-[#A99F8F] hover:text-[#141311] dark:hover:text-[#FAF7F2] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : detailedItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
            <ShoppingBag className="w-10 h-10 text-[#C6A667] stroke-[1.3]" />
            <h3 className="mt-4 font-serif text-2xl text-[#141311] dark:text-[#F5EFE4]">
              Your bag is empty
            </h3>
            <p className="mt-2 text-[14px] text-[#686054] dark:text-[#A99F8F] max-w-xs leading-relaxed">
              Explore our curated men&apos;s shoes, tailored clothing, women&apos;s pieces, and fine handbags.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBrowseCollection?.();
              }}
              className="mt-6 rounded-xl bg-[#141311] dark:bg-[#C6A667] hover:bg-[#2A2621] dark:hover:bg-[#D4B67B] text-[#FAF7F2] dark:text-[#141311] px-6 py-3 text-[12.5px] font-semibold tracking-[0.08em] cursor-pointer transition-colors"
            >
              Browse Collection
            </button>
          </div>
        ) : (
          <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col min-h-0">
            {/* Scrollable bag items & checkout fields */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Free Lagos delivery progress note */}
              {hasLagosFreeEligibility && (
                <div className="rounded-xl text-[12.5px] bg-[#F3EDE2] dark:bg-[#1F1C18] px-4 py-3 text-[#3F3A32] dark:text-[#CFC6B6] border border-[#E5DCCB] dark:border-[#34302A]">
                  {amountToFreeLagos === 0 ? (
                    <span className="font-medium text-[#445C3E] dark:text-[#9FC993]">
                      Complimentary Lagos delivery unlocked on this order.
                    </span>
                  ) : (
                    <span>
                      Add{' '}
                      <span className="font-semibold text-[#141311] dark:text-[#FAF7F2] tabular-nums">
                        {formatNaira(amountToFreeLagos)}
                      </span>{' '}
                      more for free Lagos delivery.
                    </span>
                  )}
                </div>
              )}

              {/* Itemized list */}
              <div className="divide-y divide-[#E5DCCB] dark:divide-[#2E2A23]">
                {detailedItems.map((entry) => (
                  <div
                    key={`${entry.productId}-${entry.size}`}
                    className="py-4 first:pt-0 flex gap-4"
                  >
                    <div className="w-[74px] h-[74px] rounded-xl shrink-0 overflow-hidden bg-[#F1EBE0] dark:bg-[#1E1B17]">
                      <ProductVisual product={entry.product} showArchiveLabel={false} />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-[14px] font-semibold text-[#141311] dark:text-[#F5EFE4] leading-snug truncate">
                            {entry.product.name}
                          </h3>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px] text-[#686054] dark:text-[#A99F8F]">
                            {entry.product.sizes.length > 1 ? (
                              <select
                                value={entry.size}
                                onChange={(e) =>
                                  onChangeSize(entry.productId, entry.size, e.target.value)
                                }
                                aria-label={`Change size for ${entry.product.name}`}
                                className="rounded-lg bg-[#F3EDE2] dark:bg-[#211E1A] border border-[#D9CFC0] dark:border-[#34302A] px-2 py-0.5 text-[11.5px] font-medium text-[#141311] dark:text-[#F5EFE4] focus:outline-none focus:border-[#8A6A2E] dark:focus:border-[#C6A667] cursor-pointer"
                              >
                                {entry.product.sizes.map((sizeOpt) => (
                                  <option key={sizeOpt} value={sizeOpt}>
                                    Size {sizeOpt}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <span>Size {entry.size}</span>
                            )}
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{entry.product.colorName}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(entry.productId, entry.size)}
                          className="p-1 text-[#686054] dark:text-[#A99F8F] hover:text-[#8C3B30] dark:hover:text-[#E89B90] transition-colors cursor-pointer shrink-0"
                          aria-label={`Remove ${entry.product.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-xl overflow-hidden border border-[#D9CFC0] dark:border-[#3A352D]">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(entry.productId, entry.size, -1)}
                            className="w-8 h-8 inline-flex items-center justify-center text-[#141311] dark:text-[#F5EFE4] hover:bg-[#F3EDE2] dark:hover:bg-[#24201B] cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-[13px] font-medium tabular-nums dark:text-[#FAF7F2]">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(entry.productId, entry.size, 1)}
                            className="w-8 h-8 inline-flex items-center justify-center text-[#141311] dark:text-[#F5EFE4] hover:bg-[#F3EDE2] dark:hover:bg-[#24201B] cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="text-[14px] font-semibold text-[#141311] dark:text-[#FAF7F2] tabular-nums">
                          {formatNaira(entry.lineTotalNgn)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Delivery & Customer Details */}
              <div className="pt-5 border-t border-[#E5DCCB] dark:border-[#2E2A23] space-y-4">
                <p className="text-[12px] tracking-[0.1em] uppercase font-semibold text-[#141311] dark:text-[#DFCCA2]">
                  Delivery Details
                </p>

                <div>
                  <label
                    htmlFor="checkout-zone"
                    className="block text-[12px] text-[#686054] dark:text-[#A99F8F] mb-1.5"
                  >
                    Delivery Location
                  </label>
                  <select
                    id="checkout-zone"
                    value={customer.zoneId}
                    onChange={(e) => setCustomer((prev) => ({ ...prev, zoneId: e.target.value }))}
                    className="w-full rounded-xl px-3.5 py-2.5 text-[13.5px] bg-[#FAF7F2] dark:bg-[#1F1C18] border border-[#D9CFC0] dark:border-[#3A352D] text-[#141311] dark:text-[#F5EFE4] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
                  >
                    {zones.map((zone) => (
                      <option key={zone.id} value={zone.id}>
                        {zone.label} — {zone.feeNgn === 0 ? 'Free' : formatNaira(zone.feeNgn)} ({zone.estimate})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block text-[12px] text-[#686054] dark:text-[#A99F8F] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    placeholder="e.g. Chinedu Okafor"
                    value={customer.fullName}
                    onChange={(e) => setCustomer((prev) => ({ ...prev, fullName: e.target.value }))}
                    className="w-full rounded-xl px-3.5 py-2.5 text-[13.5px] bg-[#FAF7F2] dark:bg-[#1F1C18] border border-[#D9CFC0] dark:border-[#3A352D] text-[#141311] dark:text-[#F5EFE4] placeholder:text-[#9A9184] dark:placeholder:text-[#7D7466] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-[12px] text-[#686054] dark:text-[#A99F8F] mb-1.5"
                  >
                    Phone / WhatsApp Number
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    placeholder="e.g. 0803 123 4567"
                    value={customer.phone}
                    onChange={(e) => setCustomer((prev) => ({ ...prev, phone: e.target.value }))}
                    className="w-full rounded-xl px-3.5 py-2.5 text-[13.5px] bg-[#FAF7F2] dark:bg-[#1F1C18] border border-[#D9CFC0] dark:border-[#3A352D] text-[#141311] dark:text-[#F5EFE4] placeholder:text-[#9A9184] dark:placeholder:text-[#7D7466] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
                  />
                </div>

                {selectedZone?.id !== 'pickup' && (
                  <div>
                    <label
                      htmlFor="checkout-address"
                      className="block text-[12px] text-[#686054] dark:text-[#A99F8F] mb-1.5"
                    >
                      Delivery Street Address
                    </label>
                    <input
                      id="checkout-address"
                      type="text"
                      placeholder="Street, area, landmark, and state"
                      value={customer.address}
                      onChange={(e) =>
                        setCustomer((prev) => ({ ...prev, address: e.target.value }))
                      }
                      className="w-full rounded-xl px-3.5 py-2.5 text-[13.5px] bg-[#FAF7F2] dark:bg-[#1F1C18] border border-[#D9CFC0] dark:border-[#3A352D] text-[#141311] dark:text-[#F5EFE4] placeholder:text-[#9A9184] dark:placeholder:text-[#7D7466] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="checkout-note"
                    className="block text-[12px] text-[#686054] dark:text-[#A99F8F] mb-1.5"
                  >
                    Order Note (Optional)
                  </label>
                  <input
                    id="checkout-note"
                    type="text"
                    placeholder="Gift wrap, preferred delivery window, etc."
                    value={customer.note}
                    onChange={(e) => setCustomer((prev) => ({ ...prev, note: e.target.value }))}
                    className="w-full rounded-xl px-3.5 py-2.5 text-[13.5px] bg-[#FAF7F2] dark:bg-[#1F1C18] border border-[#D9CFC0] dark:border-[#3A352D] text-[#141311] dark:text-[#F5EFE4] placeholder:text-[#9A9184] dark:placeholder:text-[#7D7466] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
                  />
                </div>

                {formError && (
                  <p className="text-[12.5px] text-[#8C3B30] dark:text-[#E89B90] font-medium" role="alert">
                    {formError}
                  </p>
                )}
              </div>
            </div>

            {/* Pinned Totals & Submit Footer */}
            <div className="px-6 py-5 border-t border-[#E5DCCB] dark:border-[#2E2A23] bg-[#F6F2EA] dark:bg-[#1A1814] shrink-0 space-y-3">
              <div className="space-y-1.5 text-[13px]">
                <div className="flex justify-between text-[#686054] dark:text-[#A99F8F]">
                  <span>Subtotal</span>
                  <span className="tabular-nums font-medium text-[#24211D] dark:text-[#EAE2D3]">
                    {formatNaira(subtotalNgn)}
                  </span>
                </div>
                <div className="flex justify-between text-[#686054] dark:text-[#A99F8F]">
                  <span>Estimated Delivery</span>
                  <span className="tabular-nums font-medium text-[#24211D] dark:text-[#EAE2D3]">
                    {deliveryFeeNgn === 0 ? 'FREE' : formatNaira(deliveryFeeNgn)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E2D8C7] dark:border-[#2E2A23] text-[16px] font-semibold text-[#141311] dark:text-[#FAF7F2]">
                  <span>Total</span>
                  <span className="tabular-nums">{formatNaira(totalNgn)}</span>
                </div>
              </div>

              <a
                href={liveWhatsAppUrl}
                target={isCheckoutReady ? '_blank' : undefined}
                rel={isCheckoutReady ? 'noopener noreferrer' : undefined}
                onClick={(e) => {
                  if (!validateCustomerForm()) {
                    e.preventDefault();
                    return;
                  }
                  commitOrderSnapshot();
                }}
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#141311] dark:bg-[#C6A667] hover:bg-[#2A2621] dark:hover:bg-[#D4B67B] text-[#FAF7F2] dark:text-[#141311] px-6 py-3.5 text-[13px] font-semibold tracking-[0.06em] transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-[#DFCCA2] dark:text-[#141311]" />
                Send Order on WhatsApp
              </a>
              <div className="space-y-1 text-[11px] text-center text-[#686054] dark:text-[#A99F8F]">
                <p>
                  {siteContent.paymentMethodsNote ||
                    'Instant NGN Bank Transfer, POS on Lekki Pickup, or Lagos Pay-on-Delivery.'}
                </p>
                <p>
                  48-hour size exchange · Concierge{' '}
                  <span className="tabular-nums font-medium">{siteContent.whatsappDisplay}</span>
                </p>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
