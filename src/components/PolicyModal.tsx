import React, { useEffect } from 'react';
import { PackageCheck, RefreshCw, ShieldCheck, Truck, X } from 'lucide-react';
import { SiteContent } from '../types/boutique';
import { formatNaira } from '../data/products';

interface PolicyModalProps {
  isOpen: boolean;
  siteContent: SiteContent;
  onClose: () => void;
}

export const PolicyModal: React.FC<PolicyModalProps> = ({
  isOpen,
  siteContent,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Delivery, Exchange and Authenticity Policy"
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 bg-[#141311]/70 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88vh] flex flex-col bg-[#FAF7F2] dark:bg-[#161411] text-[#24211D] dark:text-[#EAE2D3] border border-[#D9CFC0] dark:border-[#34302A] shadow-2xl"
      >
        <div className="px-6 py-4 border-b border-[#E5DCCB] dark:border-[#2C2822] flex items-center justify-between gap-4 bg-[#F3EDE2] dark:bg-[#1C1915]">
          <div>
            <p className="text-[10.5px] uppercase tracking-[0.16em] text-[#8A6A2E] dark:text-[#DFCCA2] font-semibold">
              Boutique Standards
            </p>
            <h2 className="font-serif text-[24px] font-medium leading-tight text-[#1C1A17] dark:text-[#F5EFE4]">
              Delivery, Exchanges &amp; Care
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close policy dialog"
            className="w-9 h-9 inline-flex items-center justify-center border border-[#D9CFC0] dark:border-[#34302A] text-[#3F3A32] dark:text-[#CFC6B6] hover:border-[#1C1A17] dark:hover:border-[#C6A667] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <div className="p-4 bg-[#FBF4E4] dark:bg-[#221D15] border border-[#C6A667]/55 flex gap-3">
            <RefreshCw className="w-4 h-4 text-[#8A6A2E] dark:text-[#DFCCA2] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-[13px] font-semibold text-[#1C1A17] dark:text-[#F5EFE4]">
                48-Hour Size Exchange Policy
              </h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#4A4133] dark:text-[#D9CEB8]">
                {siteContent.exchangePolicySummary}
              </p>
              <p className="mt-1.5 text-[11.5px] text-[#686054] dark:text-[#B5AB9A]">
                Custom/made-to-measure garments and clearance items are final sale unless a manufacturing defect is reported upon delivery.
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <Truck className="w-4 h-4 text-[#8A6A2E] dark:text-[#DFCCA2]" />
              <h3 className="text-[13px] font-semibold text-[#1C1A17] dark:text-[#F5EFE4]">
                Nigerian Delivery Rates &amp; Timelines
              </h3>
            </div>
            <div className="divide-y divide-[#ECE4D6] dark:divide-[#2C2822] border border-[#E5DCCB] dark:border-[#2C2822] bg-[#FFFDF9] dark:bg-[#191714]">
              {siteContent.deliveryZones.map((zone) => (
                <div
                  key={zone.id}
                  className="px-4 py-2.5 flex items-center justify-between gap-4 text-[12.5px]"
                >
                  <div>
                    <p className="font-medium text-[#1C1A17] dark:text-[#F5EFE4]">{zone.label}</p>
                    <p className="text-[11px] text-[#686054] dark:text-[#A99F8F]">{zone.estimate}</p>
                  </div>
                  <span className="font-semibold tabular-nums text-[#1C1A17] dark:text-[#DFCCA2] shrink-0">
                    {zone.feeNgn === 0 ? 'Free' : formatNaira(zone.feeNgn)}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[11.5px] text-[#686054] dark:text-[#A99F8F]">
              Complimentary Port Harcourt delivery applies automatically on orders of{' '}
              <span className="tabular-nums font-medium">
                {formatNaira(siteContent.freeLagosThresholdNgn)}
              </span>{' '}
              or more.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="p-4 border border-[#E5DCCB] dark:border-[#2C2822] bg-[#FFFDF9] dark:bg-[#191714]">
              <PackageCheck className="w-4 h-4 text-[#8A6A2E] dark:text-[#DFCCA2]" />
              <p className="mt-2 text-[12.5px] font-semibold text-[#1C1A17] dark:text-[#F5EFE4]">
                Inspected &amp; Gift-Ready
              </p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-[#686054] dark:text-[#A99F8F]">
                Every pair, garment, and handbag is checked for stitching, hardware, and finish before boxing.
              </p>
            </div>
            <div className="p-4 border border-[#E5DCCB] dark:border-[#2C2822] bg-[#FFFDF9] dark:bg-[#191714]">
              <ShieldCheck className="w-4 h-4 text-[#8A6A2E] dark:text-[#DFCCA2]" />
              <p className="mt-2 text-[12.5px] font-semibold text-[#1C1A17] dark:text-[#F5EFE4]">
                Verified Direct Ordering
              </p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-[#686054] dark:text-[#A99F8F]">
                Confirm payment details strictly via our official WhatsApp line ({siteContent.whatsappDisplay}) or {siteContent.email}.
                {siteContent.cacNumber ? ` CAC Reg: ${siteContent.cacNumber}.` : ''}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
