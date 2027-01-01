import React, { useEffect, useState } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { SiteContent } from '../types/boutique';
import { buildWhatsAppUrl } from '../data/products';
import { BrandMonogram } from './BrandMonogram';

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
          className="montu-kenburns absolute inset-0 w-full h-full object-cover object-[center_22%]"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, #27221B 0%, #141311 65%, #302618 100%)',
          }}
        />
      )}

      {/* Theme-aware campaign scrim: bright sunlit ivory veil in Light Mode, moody obsidian in Dark Mode */}
      <div
        className="block dark:hidden absolute inset-0"
        style={{
          background:
            'linear-gradient(to top, rgba(250, 247, 242, 0.94) 0%, rgba(250, 247, 242, 0.62) 38%, rgba(250, 247, 242, 0.08) 72%, rgba(250, 247, 242, 0.0) 100%)',
        }}
      />
      <div
        className="hidden md:block dark:hidden absolute inset-0"
        style={{
          background:
            'linear-gradient(to right, rgba(250, 247, 242, 0.88) 0%, rgba(250, 247, 242, 0.45) 42%, rgba(250, 247, 242, 0.0) 76%)',
        }}
      />
      <div
        className="hidden dark:block absolute inset-0"
        style={{
          background:
            'linear-gradient(to top, rgba(14, 12, 10, 0.94) 0%, rgba(14, 12, 10, 0.56) 44%, rgba(14, 12, 10, 0.14) 100%)',
        }}
      />
      <div
        className="hidden dark:md:block absolute inset-0"
        style={{
          background:
            'linear-gradient(to right, rgba(14, 12, 10, 0.78) 0%, rgba(14, 12, 10, 0.32) 45%, rgba(14, 12, 10, 0.04) 75%)',
        }}
      />

      {/* Editorial hero copy */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 pb-12 sm:pb-16 lg:pb-20 pt-28 sm:pt-32">
        <div className="max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-3">
            <BrandMonogram className="w-11 h-11 sm:w-12 sm:h-12" />
            <span className="h-px w-8 bg-[#8A6A2E]/60 dark:bg-[#E8CFA0]/60" aria-hidden="true" />
            <p className="text-[11.5px] sm:text-[13px] tracking-[0.2em] uppercase text-[#7A5B20] dark:text-[#E8CFA0] font-semibold">
              {siteContent.heroKicker}
            </p>
          </div>

          <h1
            className="font-serif font-medium text-[#141311] dark:text-[#FAF7F2] leading-[1.05] tracking-[-0.01em] text-balance"
            style={{ fontSize: 'clamp(2.5rem, 5.2vw, 4.5rem)' }}
          >
            {siteContent.heroHeadline}
          </h1>

          {siteContent.tagline && (
            <p className="mt-3 font-serif italic text-[20px] sm:text-[24px] tracking-[0.02em] text-[#7A5B20] dark:text-[#E8CFA0]">
              {siteContent.tagline}
            </p>
          )}

          <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.65] text-[#2F2A24] dark:text-[#E2D9C8] max-w-xl font-normal">
            {siteContent.heroSubtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={onExplore}
              className="inline-flex items-center gap-2.5 bg-[#1C1A17] hover:bg-[#312C25] dark:bg-[#CFAF70] dark:hover:bg-[#DFC186] text-[#FAF7F2] dark:text-[#0E0C0A] px-7 py-3.5 text-[13px] font-semibold tracking-[0.06em] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A667]"
            >
              {siteContent.heroPrimaryCta}
              <ArrowRight className="w-4 h-4 text-[#DFCCA2] dark:text-[#0E0C0A]" />
            </button>

            <a
              href={buildWhatsAppUrl(
                `Hello ${siteContent.brandName}, I would like to explore your latest collection and place an order.`,
                siteContent.whatsappIntl
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[#1C1A17] dark:text-[#FAF7F2] hover:text-[#7A5B20] dark:hover:text-[#E8CFA0] border-b border-[#1C1A17]/50 dark:border-[#FAF7F2]/50 hover:border-[#8A6A2E] dark:hover:border-[#CFAF70] pb-1 text-[13px] font-semibold tracking-[0.04em] transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4 text-[#8A6A2E] dark:text-[#E8CFA0]" />
              Order via WhatsApp ({siteContent.whatsappDisplay})
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
