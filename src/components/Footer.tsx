import React, { useState } from 'react';
import { Clock, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { FilterCategoryId, SiteContent } from '../types/boutique';
import { buildWhatsAppUrl } from '../data/products';
import { BrandMonogram } from './BrandMonogram';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  siteContent: SiteContent;
  isOwnerUnlocked: boolean;
  variant?: 'full' | 'compact';
  onSelectCategory: (category: FilterCategoryId) => void;
  onOpenPolicy: () => void;
  onOpenSizeGuide: () => void;
  onOpenOwnerAccess: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  siteContent,
  isOwnerUnlocked,
  variant = 'full',
  onSelectCategory,
  onOpenPolicy,
  onOpenSizeGuide,
  onOpenOwnerAccess,
}) => {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [submittedUrl, setSubmittedUrl] = useState<string>('');

  const handleInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim() || 'Guest';
    const cleanMsg =
      message.trim() || 'Hello, I would like to ask about availability and delivery.';
    const url = buildWhatsAppUrl(
      `Hello ${siteContent.brandName}, my name is ${cleanName}.\n\n${cleanMsg}`,
      siteContent.whatsappIntl
    );
    setSubmittedUrl(url);
  };

  if (variant === 'compact') {
    return (
      <footer
        data-admin-ignore="true"
        className="bg-[#EFE8DA] dark:bg-[#090807] border-t border-[#DFD5C3] dark:border-[#2A231B] text-[#5A5247] dark:text-[#BCAE95] transition-colors duration-200"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-6 pb-24 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px]">
          <div className="flex items-center gap-2.5 text-center sm:text-left">
            <BrandMonogram className="w-5 h-5" />
            <p>
              © {new Date().getFullYear()} {siteContent.brandName} · Port Harcourt, Nigeria
              {siteContent.cacNumber ? ` · CAC: ${siteContent.cacNumber}` : ''}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={onOpenSizeGuide}
              className="hover:text-[#1C1A17] dark:hover:text-[#E8CFA0] transition-colors cursor-pointer"
            >
              Size Guide
            </button>
            <button
              type="button"
              onClick={onOpenPolicy}
              className="hover:text-[#1C1A17] dark:hover:text-[#E8CFA0] transition-colors cursor-pointer"
            >
              Delivery &amp; Exchange
            </button>
            <PWAInstallButton variant="footer" />
            <button
              type="button"
              onClick={onOpenOwnerAccess}
              className="text-[#8A7F6E] dark:text-[#6F6658] hover:text-[#1C1A17] dark:hover:text-[#E8CFA0] transition-colors cursor-pointer"
              aria-label="Owner access"
            >
              {isOwnerUnlocked ? 'Owner Console' : 'Owner'}
            </button>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer
      id="contact"
      data-admin-section="contact"
      data-admin-focus="contact"
      data-admin-label="Contact & Footer Concierge"
      data-admin-hint="Click to edit WhatsApp, email, address, hours & brand bio"
      className="bg-[#EFE8DA] dark:bg-[#090807] border-t border-[#DFD5C3] dark:border-[#2A231B] text-[#24211D] dark:text-[#EDE6D8] transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 sm:pt-20 pb-28 sm:pb-28">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-10">
          {/* Brand & Contact Column */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3.5">
              <BrandMonogram className="w-11 h-11" />
              <div>
                <p className="font-serif text-[26px] font-medium tracking-[0.12em] leading-none text-[#1C1A17] dark:text-[#E8CFA0]">
                  {siteContent.brandName}
                </p>
                <p className="mt-1.5 font-serif italic text-[15.5px] text-[#7A5B20] dark:text-[#DFCCA2]">
                  {siteContent.tagline}
                </p>
              </div>
            </div>

            <p className="text-[13.5px] leading-[1.7] text-[#4A433A] dark:text-[#C8BFAF] max-w-sm">
              {siteContent.footerAbout}
            </p>

            <div className="space-y-3 pt-2 text-[13.5px] text-[#2E2922] dark:text-[#DED6C6]">
              <a
                href={buildWhatsAppUrl(
                  `Hello ${siteContent.brandName}, I would like to place an order.`,
                  siteContent.whatsappIntl
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 hover:text-[#7A5B20] dark:hover:text-[#E8CFA0] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#8A6A2E] dark:text-[#CFAF70] shrink-0" />
                <span className="tabular-nums">
                  WhatsApp / Call: {siteContent.whatsappDisplay}
                </span>
              </a>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#8A6A2E] dark:text-[#CFAF70] shrink-0 mt-0.5" />
                <span>{siteContent.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#8A6A2E] dark:text-[#CFAF70] shrink-0" />
                <span>{siteContent.email}</span>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#8A6A2E] dark:text-[#CFAF70] shrink-0 mt-0.5" />
                <span>{siteContent.openingHours}</span>
              </div>
              {siteContent.instagramHandle && (
                <div className="flex items-center gap-3">
                  <Instagram className="w-4 h-4 text-[#8A6A2E] dark:text-[#CFAF70] shrink-0" />
                  <span>{siteContent.instagramHandle}</span>
                </div>
              )}
              {siteContent.cacNumber && (
                <p className="text-[12px] text-[#5A5247] dark:text-[#BCAE95] pt-1">
                  Registered Business · CAC: {siteContent.cacNumber}
                </p>
              )}
            </div>
          </div>

          {/* Categories Column */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-sans text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#7A5B20] dark:text-[#E8CFA0]">
              Collections
            </h3>
            <ul className="space-y-2.5 text-[14px] text-[#3F3A32] dark:text-[#CFC6B6]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('mens-shoes')}
                  className="hover:text-[#1C1A17] dark:hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  Men&apos;s Shoes
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('mens-clothing')}
                  className="hover:text-[#1C1A17] dark:hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  Men&apos;s Clothing
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('womens-clothing')}
                  className="hover:text-[#1C1A17] dark:hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  Women&apos;s Clothing
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('bags')}
                  className="hover:text-[#1C1A17] dark:hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  Bags &amp; Handbags
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('new-arrivals')}
                  className="hover:text-[#1C1A17] dark:hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  New Arrivals
                </button>
              </li>
              <li className="pt-2 border-t border-[#D8CCB7] dark:border-[#2A2621] space-y-2.5">
                <button
                  type="button"
                  onClick={onOpenSizeGuide}
                  className="block hover:text-[#1C1A17] dark:hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  Size &amp; Fit Guide
                </button>
                <button
                  type="button"
                  onClick={onOpenPolicy}
                  className="block text-[#7A5B20] dark:text-[#E8CFA0] hover:text-[#1C1A17] dark:hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  Delivery &amp; Exchange Policy
                </button>
              </li>
            </ul>
          </div>

          {/* Direct WhatsApp Inquiry Form */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="font-sans text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#7A5B20] dark:text-[#E8CFA0]">
              Speak with Our Concierge
            </h3>
            <p className="text-[13.5px] text-[#4A433A] dark:text-[#C8BFAF] leading-relaxed">
              Have a question about sizing, custom senator orders, bulk gifts, or nationwide
              delivery? Send us a quick message directly on WhatsApp.
            </p>

            <form onSubmit={handleInquiry} className="space-y-3">
              <input
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSubmittedUrl('');
                }}
                className="w-full px-4 py-3 text-[13.5px] bg-[#FFFFFF] dark:bg-[#171410] border border-[#D4C7B2] dark:border-[#342D24] text-[#1C1A17] dark:text-[#FAF7F2] placeholder:text-[#8A7F6E] focus:outline-none focus:border-[#8A6A2E] dark:focus:border-[#CFAF70]"
              />
              <textarea
                rows={3}
                placeholder="Tell us the piece, size, or delivery location you need..."
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setSubmittedUrl('');
                }}
                className="w-full px-4 py-3 text-[13.5px] bg-[#FFFFFF] dark:bg-[#171410] border border-[#D4C7B2] dark:border-[#342D24] text-[#1C1A17] dark:text-[#FAF7F2] placeholder:text-[#8A7F6E] focus:outline-none focus:border-[#8A6A2E] dark:focus:border-[#CFAF70]"
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 bg-[#1C1A17] hover:bg-[#312C25] dark:bg-[#CFAF70] dark:hover:bg-[#DFC186] text-[#FAF7F2] dark:text-[#0E0C0A] px-6 py-3 text-[12.5px] font-semibold tracking-[0.06em] transition-colors cursor-pointer"
                >
                  Prepare WhatsApp Message
                </button>
                {submittedUrl && (
                  <a
                    href={submittedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-[#1C1A17] dark:border-[#CFAF70] text-[#1C1A17] dark:text-[#E8CFA0] hover:bg-[#1C1A17] hover:text-[#FAF7F2] dark:hover:bg-[#CFAF70] dark:hover:text-[#0E0C0A] px-5 py-3 text-[12.5px] font-semibold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Open WhatsApp Now
                  </a>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-14 pt-6 border-t border-[#D8CCB7] dark:border-[#28241F] flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#5A5247] dark:text-[#9E9587]">
          <p>© {new Date().getFullYear()} {siteContent.brandName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <p>Prices in Nigerian Naira (₦) · Nationwide delivery</p>
            <PWAInstallButton variant="footer" />
            <button
              type="button"
              onClick={onOpenOwnerAccess}
              className="text-[#8A7F6E] dark:text-[#6F6658] hover:text-[#1C1A17] dark:hover:text-[#E8CFA0] transition-colors cursor-pointer"
              aria-label="Owner access"
            >
              {isOwnerUnlocked ? 'Owner Console' : 'Owner'}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
