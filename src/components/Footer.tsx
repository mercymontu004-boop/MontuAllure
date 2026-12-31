import React, { useState } from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { FilterCategoryId, SiteContent } from '../types/boutique';
import { buildWhatsAppUrl } from '../data/products';

interface FooterProps {
  siteContent: SiteContent;
  onSelectCategory: (category: FilterCategoryId) => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  siteContent,
  onSelectCategory,
  onOpenAdmin,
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

  return (
    <footer
      id="contact"
      data-admin-section="contact"
      data-admin-focus="contact"
      data-admin-label="Contact & Footer Concierge"
      data-admin-hint="Click to edit WhatsApp, email, address, hours & brand bio"
      className="bg-[#141311] dark:bg-[#0D0C0A] dark:border-t dark:border-[#2C2822] text-[#EDE6D8]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 sm:pt-20 pb-24 sm:pb-28">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-10">
          {/* Brand & Contact Column */}
          <div className="lg:col-span-4 space-y-5">
            <div>
              <p className="font-serif text-[28px] font-medium tracking-[0.12em] text-[#FAF7F2]">
                {siteContent.brandName}
              </p>
              <p className="mt-1 font-serif italic text-[16px] text-[#DFCCA2]">
                {siteContent.tagline}
              </p>
            </div>

            <p className="text-[13.5px] leading-[1.7] text-[#C8BFAF] max-w-sm">
              {siteContent.footerAbout}
            </p>

            <div className="space-y-3 pt-2 text-[13.5px] text-[#DED6C6]">
              <a
                href={buildWhatsAppUrl(
                  `Hello ${siteContent.brandName}, I would like to place an order.`,
                  siteContent.whatsappIntl
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 hover:text-[#DFCCA2] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#C6A667] shrink-0" />
                <span className="tabular-nums">
                  WhatsApp / Call: {siteContent.whatsappDisplay}
                </span>
              </a>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#C6A667] shrink-0 mt-0.5" />
                <span>{siteContent.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#C6A667] shrink-0" />
                <span>{siteContent.email}</span>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#C6A667] shrink-0 mt-0.5" />
                <span>{siteContent.openingHours}</span>
              </div>
            </div>
          </div>

          {/* Categories Column */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-sans text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#DFCCA2]">
              Shop Collections
            </h3>
            <ul className="space-y-2.5 text-[14px] text-[#CFC6B6]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('mens-shoes')}
                  className="hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  Men&apos;s Shoes
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('mens-clothing')}
                  className="hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  Men&apos;s Clothing
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('womens-clothing')}
                  className="hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  Women&apos;s Clothing
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('bags')}
                  className="hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  Bags &amp; Handbags
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('new-arrivals')}
                  className="hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  New Arrivals
                </button>
              </li>
              <li className="pt-2 border-t border-[#2A2621]">
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="text-[#DFCCA2] hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  Admin Console &amp; Page Audit
                </button>
              </li>
            </ul>
          </div>

          {/* Direct WhatsApp Inquiry Form */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="font-sans text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#DFCCA2]">
              Speak with Our Concierge
            </h3>
            <p className="text-[13.5px] text-[#C8BFAF] leading-relaxed">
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
                className="w-full px-4 py-3 text-[13.5px] bg-[#1E1C18] border border-[#34302A] text-[#FAF7F2] placeholder:text-[#8F8677] focus:outline-none focus:border-[#C6A667]"
              />
              <textarea
                rows={3}
                placeholder="Tell us the piece, size, or delivery location you need..."
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setSubmittedUrl('');
                }}
                className="w-full px-4 py-3 text-[13.5px] bg-[#1E1C18] border border-[#34302A] text-[#FAF7F2] placeholder:text-[#8F8677] focus:outline-none focus:border-[#C6A667]"
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 bg-[#C6A667] hover:bg-[#D4B67B] text-[#141311] px-6 py-3 text-[12.5px] font-semibold tracking-[0.06em] transition-colors cursor-pointer"
                >
                  Prepare WhatsApp Message
                </button>
                {submittedUrl && (
                  <a
                    href={submittedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-[#C6A667] text-[#DFCCA2] hover:bg-[#C6A667] hover:text-[#141311] px-5 py-3 text-[12.5px] font-semibold transition-colors"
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
        <div className="mt-14 pt-6 border-t border-[#28241F] flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#9E9587]">
          <p>© {new Date().getFullYear()} {siteContent.brandName}. All rights reserved.</p>
          <p>Prices shown in Nigerian Naira (₦) · Nationwide delivery across Nigeria</p>
        </div>
      </div>
    </footer>
  );
};
