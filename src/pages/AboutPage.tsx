import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  MessageCircle,
} from 'lucide-react';
import { FilterCategoryId, PageId, SiteContent } from '../types/boutique';
import { buildWhatsAppUrl } from '../data/products';

interface AboutPageProps {
  siteContent: SiteContent;
  onNavigate: (page: PageId, category?: FilterCategoryId) => void;
}

const CRAFTSMANSHIP_PILLARS = [
  {
    title: 'Full-Grain Leathers & Brushed Hardware',
    description:
      'From Blake-stitched calfskin loafers to structured pebbled handbags, we select supple hides and champagne-brass clasps built to age gracefully.',
  },
  {
    title: 'Climate-Ready Tailoring & Silk Weaves',
    description:
      'Our two-piece senator sets, Belgian-style linen safari suits, and satin-backed silk gowns balance architectural drape with breathable comfort.',
  },
  {
    title: 'Studio Inspection Before Dispatch',
    description:
      'Every seam, zip, buckle, and size tag is verified at our Lekki Phase 1 studio before your order leaves for Lagos or nationwide delivery.',
  },
];

const ORDERING_STEPS = [
  {
    step: '01',
    title: 'Curate Your Selection',
    text: 'Browse our departments or seasonal arrivals, compare craftsmanship notes, and pick your exact EU, UK, or standard size.',
  },
  {
    step: '02',
    title: 'Confirm via Bag or WhatsApp',
    text: 'Prepare an itemized receipt in your Shopping Bag or speak directly with our concierge for fit advice and instant stock confirmation.',
  },
  {
    step: '03',
    title: 'Swift Dispatch or Lekki Pickup',
    text: 'Enjoy 24–48 hour Lagos courier delivery, 2–5 day nationwide shipping, or same-day collection at Admiralty Way.',
  },
];

export const AboutPage: React.FC<AboutPageProps> = ({
  siteContent,
  onNavigate,
}) => {
  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-14">
      {/* 1. House Story + Proof Metrics */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div
          data-admin-section="about"
          data-admin-focus="about-story"
          data-admin-label="About Us Narrative"
          data-admin-hint="Click to edit boutique heading and story paragraphs"
          className="lg:col-span-6"
        >
          <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#8A6A2E] dark:text-[#DFCCA2] font-medium">
            {siteContent.aboutKicker}
          </p>
          <h1 className="mt-2 font-serif text-[34px] sm:text-[44px] font-medium leading-[1.1] text-[#141311] dark:text-[#F5EFE4] text-balance">
            {siteContent.aboutHeading}
          </h1>
          <p className="mt-5 text-[15px] leading-[1.75] text-[#3F3A32] dark:text-[#CFC6B6] max-w-xl">
            {siteContent.aboutParagraph1}
          </p>
          <p className="mt-4 text-[15px] leading-[1.75] text-[#3F3A32] dark:text-[#CFC6B6] max-w-xl">
            {siteContent.aboutParagraph2}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('shop', 'all')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#141311] dark:bg-[#C6A667] hover:bg-[#2A2621] dark:hover:bg-[#D4B67B] text-[#FAF7F2] dark:text-[#141311] px-5 py-3 text-[12.5px] font-semibold tracking-[0.05em] transition-colors cursor-pointer"
            >
              Explore Collection
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={buildWhatsAppUrl(
                `Hello ${siteContent.brandName}, I would like personal styling assistance.`,
                siteContent.whatsappIntl
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#141311]/30 dark:border-[#C6A667]/50 text-[#141311] dark:text-[#F5EFE4] hover:border-[#141311] dark:hover:border-[#C6A667] px-5 py-3 text-[12.5px] font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#8A6A2E] dark:text-[#DFCCA2]" />
              Chat with Stylist
            </a>
          </div>
        </div>

        {/* 4 Key Proof Figures */}
        <div
          data-admin-section="about"
          data-admin-focus="about-metrics"
          data-admin-label="About Proof Figures"
          data-admin-hint="Click to edit the 4 boutique highlight metrics"
          className="lg:col-span-6 grid grid-cols-2 rounded-2xl overflow-hidden border border-[#E5DCCB] dark:border-[#2E2A23] bg-[#F6F2EA]/70 dark:bg-[#161411]"
        >
          {siteContent.aboutMetrics.slice(0, 4).map((metric, idx) => (
            <div
              key={idx}
              className={`p-5 sm:p-7 ${
                idx % 2 === 0 ? 'border-r border-[#E5DCCB] dark:border-[#2E2A23]' : ''
              } ${idx < 2 ? 'border-b border-[#E5DCCB] dark:border-[#2E2A23]' : ''}`}
            >
              <p className="font-serif text-[30px] sm:text-[38px] font-medium text-[#141311] dark:text-[#DFCCA2] leading-none tabular-nums">
                {metric.value}
              </p>
              <p className="mt-2.5 text-[13.5px] font-semibold text-[#24211D] dark:text-[#F5EFE4]">
                {metric.label}
              </p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#686054] dark:text-[#A99F8F]">
                {metric.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Materials & Craftsmanship Standards */}
      <section className="pt-10 border-t border-[#E5DCCB] dark:border-[#2E2A23]">
        <div className="max-w-2xl">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#8A6A2E] dark:text-[#DFCCA2] font-medium">
            Craftsmanship Standards
          </p>
          <h2 className="mt-1.5 font-serif text-[28px] sm:text-[34px] font-medium text-[#141311] dark:text-[#F5EFE4]">
            What Defines Every Piece
          </h2>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
          {CRAFTSMANSHIP_PILLARS.map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-2xl bg-[#F3EDE2] dark:bg-[#191714] border border-[#E5DCCB] dark:border-[#2E2A23] p-6"
            >
              <Award className="w-5 h-5 text-[#8A6A2E] dark:text-[#DFCCA2]" />
              <h3 className="mt-3 font-serif text-[20px] font-medium text-[#141311] dark:text-[#F5EFE4] leading-snug">
                {pillar.title}
              </h3>
              <p className="mt-2 text-[13.5px] leading-[1.68] text-[#3F3A32] dark:text-[#CFC6B6]">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. How Boutique Ordering Works */}
      <section className="rounded-2xl bg-[#141311] dark:bg-[#191714] border border-[#2C2822] text-[#FAF7F2] p-6 sm:p-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#2C2822]">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#DFCCA2] font-medium">
              Personal Service
            </p>
            <h2 className="mt-1.5 font-serif text-[28px] sm:text-[34px] font-medium">
              How Ordering Works
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="self-start md:self-auto inline-flex items-center gap-2 rounded-xl border border-[#DFCCA2]/45 px-4 py-2.5 text-[12.5px] font-medium text-[#DFCCA2] hover:bg-[#24201B] transition-colors cursor-pointer"
          >
            Visit Lekki Showroom &amp; Contact
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-6">
          {ORDERING_STEPS.map((item) => (
            <div key={item.step} className="space-y-2">
              <div className="flex items-center gap-2 text-[#DFCCA2]">
                <span className="font-serif text-[24px] font-medium tabular-nums">
                  {item.step}
                </span>
                <CheckCircle2 className="w-4 h-4 opacity-80" />
              </div>
              <h3 className="font-serif text-[20px] font-medium text-[#FAF7F2]">
                {item.title}
              </h3>
              <p className="text-[13.5px] leading-[1.68] text-[#C8BFAF]">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
