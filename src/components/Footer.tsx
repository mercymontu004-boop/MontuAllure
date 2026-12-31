import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { FilterCategoryId, PageId, SiteContent } from '../types/boutique';
import { buildWhatsAppUrl } from '../data/products';

interface FooterProps {
  siteContent: SiteContent;
  onNavigate: (page: PageId, category?: FilterCategoryId) => void;
  onOpenAdmin: () => void;
  onEnableCursor?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  siteContent,
  onNavigate,
  onOpenAdmin,
  onEnableCursor,
}) => {
  return (
    <footer
      data-admin-section="contact"
      data-admin-focus="contact"
      data-admin-label="Boutique Footer & Contact Summary"
      data-admin-hint="Click to edit WhatsApp, email, address, hours & brand bio"
      className="bg-[#141311] dark:bg-[#0D0C0A] border-t border-[#28241F] text-[#EDE6D8]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-12 sm:pt-14 pb-24 sm:pb-28">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Brand summary */}
          <div className="md:col-span-5 space-y-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="text-left font-serif text-[24px] font-medium tracking-[0.12em] text-[#FAF7F2] hover:text-[#DFCCA2] transition-colors cursor-pointer"
            >
              {siteContent.brandName}
            </button>
            <p className="font-serif italic text-[15px] text-[#DFCCA2]">
              {siteContent.tagline}
            </p>
            <p className="text-[13px] leading-[1.65] text-[#C8BFAF] max-w-sm">
              {siteContent.footerAbout}
            </p>
          </div>

          {/* Pages & Departments */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-[#DFCCA2]">
              Boutique Pages
            </h3>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-[13px] text-[#CFC6B6]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('new-arrivals')}
                  className="hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  New Arrivals
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shop', 'all')}
                  className="hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  Shop All
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  About House
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="text-[#DFCCA2] hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  Admin
                </button>
              </li>
              {onEnableCursor && (
                <li>
                  <button
                    type="button"
                    onClick={onEnableCursor}
                    className="text-[#9E9587] hover:text-[#DFCCA2] transition-colors cursor-pointer"
                  >
                    Visual Edit
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Direct Contact Summary (links to Contact page for full concierge) */}
          <div className="md:col-span-4 space-y-2.5 text-[13px] text-[#DED6C6]">
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-[#DFCCA2]">
              Lagos Atelier &amp; Concierge
            </h3>
            <a
              href={buildWhatsAppUrl(
                `Hello ${siteContent.brandName}, I would like to place an order.`,
                siteContent.whatsappIntl
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 hover:text-[#DFCCA2] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#C6A667] shrink-0" />
              <span className="tabular-nums">WhatsApp: {siteContent.whatsappDisplay}</span>
            </a>
            <a
              href={`mailto:${siteContent.email}`}
              className="flex items-center gap-2.5 hover:text-[#DFCCA2] transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#C6A667] shrink-0" />
              <span>{siteContent.email}</span>
            </a>
            <div className="flex items-start gap-2.5 text-[#C8BFAF]">
              <MapPin className="w-3.5 h-3.5 text-[#C6A667] shrink-0 mt-0.5" />
              <span>{siteContent.address}</span>
            </div>
            {(siteContent.instagramHandle || siteContent.tiktokHandle) && (
              <div className="pt-1 flex flex-wrap items-center gap-3 text-[12px] text-[#DFCCA2]">
                {siteContent.instagramHandle && (
                  <a
                    href={`https://instagram.com/${siteContent.instagramHandle.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    Instagram {siteContent.instagramHandle}
                  </a>
                )}
                {siteContent.instagramHandle && siteContent.tiktokHandle && (
                  <span aria-hidden="true" className="text-[#5C5447]">·</span>
                )}
                {siteContent.tiktokHandle && (
                  <a
                    href={`https://tiktok.com/@${siteContent.tiktokHandle.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    TikTok {siteContent.tiktokHandle}
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 pt-5 border-t border-[#28241F] flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-[#9E9587]">
          <p>© {new Date().getFullYear()} {siteContent.brandName}. All rights reserved.</p>
          <p>Prices in Nigerian Naira (₦) · Nationwide delivery across Nigeria</p>
        </div>
      </div>
    </footer>
  );
};
