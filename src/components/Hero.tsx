import React, { useEffect, useState } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { SiteContent } from '../types/boutique';
import { buildWhatsAppUrl } from '../data/products';

interface HeroProps {
  siteContent: SiteContent;
  onExplore: () => void;
}

export const Hero: React.FC<HeroProps> = ({ siteContent, onExplore }) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [siteContent.heroImageUrl]);

  return (
    <section
      id="top"
      data-admin-section="sections"
      data-admin-focus="hero"
      data-admin-label="Campaign Hero Banner"
      data-admin-hint="Click to edit headline, kicker, subtitle, CTA & photo"
      className="relative w-full min-h-[540px] sm:min-h-[620px] lg:min-h-[680px] flex items-end bg-[#141311] overflow-hidden"
    >
      {/* Background campaign photography */}
      {siteContent.heroImageUrl && !imgFailed ? (
        <img
          src={siteContent.heroImageUrl}
          alt={`${siteContent.brandName} boutique campaign showcasing tailored evening wear`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-[center_22%]"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, #27221B 0%, #141311 65%, #302618 100%)',
          }}
        />
      )}

      {/* Measured contrast scrim for crisp WCAG AA legibility */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to top, rgba(18, 16, 13, 0.86) 0%, rgba(18, 16, 13, 0.48) 42%, rgba(18, 16, 13, 0.12) 100%)',
        }}
      />
      <div
        className="hidden md:block absolute inset-0"
        style={{
          background:
            'linear-gradient(to right, rgba(18, 16, 13, 0.65) 0%, rgba(18, 16, 13, 0.25) 45%, rgba(18, 16, 13, 0.02) 75%)',
        }}
      />

      {/* Editorial hero copy */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 pb-12 sm:pb-16 lg:pb-20 pt-32">
        <div className="max-w-2xl">
          <p className="text-[12px] sm:text-[13px] tracking-[0.2em] uppercase text-[#DFCCA2] mb-3 font-medium">
            {siteContent.heroKicker}
          </p>

          <h1
            className="font-serif font-medium text-[#FAF7F2] leading-[1.05] tracking-[-0.01em] text-balance"
            style={{ fontSize: 'clamp(2.5rem, 5.2vw, 4.5rem)' }}
          >
            {siteContent.heroHeadline}
          </h1>

          <p className="mt-5 text-[15px] sm:text-[16px] leading-[1.65] text-[#E9E2D4] max-w-xl font-normal">
            {siteContent.heroSubtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={onExplore}
              className="inline-flex items-center gap-2.5 rounded-xl bg-[#C6A667] hover:bg-[#D4B67B] text-[#141311] px-7 py-3.5 text-[13px] font-semibold tracking-[0.06em] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF7F2]"
            >
              {siteContent.heroPrimaryCta}
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href={buildWhatsAppUrl(
                `Hello ${siteContent.brandName}, I would like to explore your latest collection and place an order.`,
                siteContent.whatsappIntl
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[#FAF7F2] hover:text-[#DFCCA2] border-b border-[#FAF7F2]/50 hover:border-[#DFCCA2] pb-1 text-[13px] font-medium tracking-[0.04em] transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4 text-[#DFCCA2]" />
              Order via WhatsApp ({siteContent.whatsappDisplay})
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
