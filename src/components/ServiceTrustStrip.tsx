import React from 'react';
import { MessageCircle, PackageCheck, ShieldCheck, Truck } from 'lucide-react';

interface ServiceTrustStripProps {
  onOpenPolicy: () => void;
}

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Quality Inspected',
    detail: 'Checked by hand before dispatch',
  },
  {
    icon: Truck,
    title: '24–48 hr PH Dispatch',
    detail: 'Nationwide delivery in 2–5 days',
  },
  {
    icon: PackageCheck,
    title: 'Signature Packaging',
    detail: 'Dust bags & gift-ready presentation',
  },
  {
    icon: MessageCircle,
    title: 'WhatsApp Stylist',
    detail: 'Direct fit & order confirmation',
  },
];

export const ServiceTrustStrip: React.FC<ServiceTrustStripProps> = ({
  onOpenPolicy,
}) => {
  return (
    <section
      aria-label="Boutique service promises"
      className="bg-[#FFFFFF] dark:bg-[#0F0D0B] border-b border-[#DFD5C3] dark:border-[#2A231B] transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-8">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <Icon className="w-[18px] h-[18px] text-[#8A6A2E] dark:text-[#DFCCA2] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[12.5px] font-semibold text-[#1C1A17] dark:text-[#F5EFE4] leading-snug">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[#686054] dark:text-[#A99F8F] leading-snug">
                    {item.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-4 pt-3 border-t border-[#F0E8DA] dark:border-[#24201B] flex justify-end">
          <button
            type="button"
            onClick={onOpenPolicy}
            className="text-[11.5px] font-medium text-[#8A6A2E] dark:text-[#DFCCA2] hover:underline cursor-pointer"
          >
            View delivery &amp; 48-hour size exchange policy →
          </button>
        </div>
      </div>
    </section>
  );
};
