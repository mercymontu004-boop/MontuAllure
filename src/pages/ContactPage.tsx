import React, { useState } from 'react';
import {
  AtSign,
  Clock,
  CreditCard,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { FilterCategoryId, PageId, SiteContent } from '../types/boutique';
import { buildWhatsAppUrl, formatNaira } from '../data/products';

interface ContactPageProps {
  siteContent: SiteContent;
  onNavigate: (page: PageId, category?: FilterCategoryId) => void;
}

const INQUIRY_TOPICS = [
  'Size & Fit Guidance',
  'Custom Senator / Agbada Order',
  'Private Lekki Showroom Visit',
  'Order Status & Delivery',
  'Corporate / Bulk Gifting',
];

export const ContactPage: React.FC<ContactPageProps> = ({
  siteContent,
  onNavigate,
}) => {
  const [topic, setTopic] = useState(INQUIRY_TOPICS[0]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [preparedUrl, setPreparedUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim() || 'Guest';
    const cleanPhone = phone.trim() ? `\nPhone: ${phone.trim()}` : '';
    const cleanMsg =
      message.trim() ||
      `I would like assistance regarding ${topic.toLowerCase()}.`;

    const url = buildWhatsAppUrl(
      `Hello ${siteContent.brandName},\n\nTopic: ${topic}\nName: ${cleanName}${cleanPhone}\n\n${cleanMsg}`,
      siteContent.whatsappIntl
    );
    setPreparedUrl(url);
  };

  const telHref = `tel:+${siteContent.whatsappIntl.replace(/\D/g, '')}`;
  const mapsHref =
    siteContent.googleMapsUrl?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteContent.address)}`;

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-12">
      {/* Page Heading */}
      <div
        data-admin-section="contact"
        data-admin-focus="contact"
        data-admin-label="Contact Page & Showroom Details"
        data-admin-hint="Click to edit WhatsApp, email, address & hours"
        className="pb-6 border-b border-[#E5DCCB] dark:border-[#2E2A23] flex flex-col md:flex-row md:items-end justify-between gap-4"
      >
        <div className="max-w-2xl">
          <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#8A6A2E] dark:text-[#DFCCA2] font-medium">
            Atelier Concierge &amp; Showroom
          </p>
          <h1 className="mt-2 font-serif text-[34px] sm:text-[44px] font-medium leading-[1.08] text-[#141311] dark:text-[#F5EFE4]">
            Visit or Reach {siteContent.brandName}
          </h1>
          <p className="mt-3 text-[14.5px] leading-[1.7] text-[#3F3A32] dark:text-[#CFC6B6]">
            Whether you need exact measurements, custom tailoring turnaround times, or same-day
            pickup in Lekki Phase 1, our client concierge responds promptly on WhatsApp, phone,
            and email.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('shop', 'all')}
          className="self-start md:self-auto rounded-xl border border-[#141311]/30 dark:border-[#C6A667]/50 px-5 py-2.5 text-[12.5px] font-semibold text-[#141311] dark:text-[#DFCCA2] hover:border-[#141311] dark:hover:border-[#C6A667] transition-colors cursor-pointer whitespace-nowrap"
        >
          Back to Shop
        </button>
      </div>

      {/* Contact Cards + Interactive Concierge Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Direct Boutique Details */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl bg-[#F3EDE2] dark:bg-[#191714] border border-[#E5DCCB] dark:border-[#2E2A23] p-6 space-y-5">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#8A6A2E] dark:text-[#DFCCA2] font-semibold">
                Direct Channels
              </p>
              <h2 className="mt-1 font-serif text-[24px] font-medium text-[#141311] dark:text-[#F5EFE4]">
                Lagos Flagship &amp; Desk
              </h2>
            </div>

            <div className="space-y-4 text-[13.5px]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#8A6A2E] dark:text-[#DFCCA2] shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-[#141311] dark:text-[#F5EFE4]">
                    Boutique Address
                  </p>
                  <p className="mt-0.5 text-[#3F3A32] dark:text-[#CFC6B6]">
                    {siteContent.address}
                  </p>
                  <p className="mt-1 text-[12px] text-[#686054] dark:text-[#A99F8F]">
                    Walk-in fittings &amp; same-day pickup available
                  </p>
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#8A6A2E] dark:text-[#DFCCA2] hover:underline"
                  >
                    <span>Get Directions on Google Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-[#E5DCCB] dark:border-[#2E2A23]">
                <Phone className="w-4 h-4 text-[#8A6A2E] dark:text-[#DFCCA2] shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-[#141311] dark:text-[#F5EFE4]">
                    WhatsApp &amp; Telephone
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-3">
                    <a
                      href={buildWhatsAppUrl(
                        `Hello ${siteContent.brandName}, I would like to speak with your concierge.`,
                        siteContent.whatsappIntl
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[#8A6A2E] dark:text-[#DFCCA2] hover:underline tabular-nums"
                    >
                      WhatsApp {siteContent.whatsappDisplay}
                    </a>
                    <span className="text-[#CFC3AD] dark:text-[#3A352D]" aria-hidden="true">
                      /
                    </span>
                    <a
                      href={telHref}
                      className="text-[#3F3A32] dark:text-[#CFC6B6] hover:underline tabular-nums"
                    >
                      Call Directly
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-[#E5DCCB] dark:border-[#2E2A23]">
                <Mail className="w-4 h-4 text-[#8A6A2E] dark:text-[#DFCCA2] shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-[#141311] dark:text-[#F5EFE4]">
                    Concierge Email
                  </p>
                  <a
                    href={`mailto:${siteContent.email}`}
                    className="mt-0.5 inline-block text-[#3F3A32] dark:text-[#CFC6B6] hover:text-[#8A6A2E] dark:hover:text-[#DFCCA2] transition-colors"
                  >
                    {siteContent.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-[#E5DCCB] dark:border-[#2E2A23]">
                <Clock className="w-4 h-4 text-[#8A6A2E] dark:text-[#DFCCA2] shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-[#141311] dark:text-[#F5EFE4]">
                    Opening Hours
                  </p>
                  <p className="mt-0.5 text-[#3F3A32] dark:text-[#CFC6B6]">
                    {siteContent.openingHours}
                  </p>
                </div>
              </div>

              {(siteContent.instagramHandle || siteContent.tiktokHandle) && (
                <div className="flex items-start gap-3 pt-3 border-t border-[#E5DCCB] dark:border-[#2E2A23]">
                  <AtSign className="w-4 h-4 text-[#8A6A2E] dark:text-[#DFCCA2] shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-[#141311] dark:text-[#F5EFE4]">
                      Social Atelier
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-3">
                      {siteContent.instagramHandle && (
                        <a
                          href={`https://instagram.com/${siteContent.instagramHandle.replace(/^@/, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-[#8A6A2E] dark:text-[#DFCCA2] hover:underline"
                        >
                          Instagram {siteContent.instagramHandle}
                        </a>
                      )}
                      {siteContent.instagramHandle && siteContent.tiktokHandle && (
                        <span className="text-[#CFC3AD] dark:text-[#3A352D]" aria-hidden="true">
                          /
                        </span>
                      )}
                      {siteContent.tiktokHandle && (
                        <a
                          href={`https://tiktok.com/@${siteContent.tiktokHandle.replace(/^@/, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-[#8A6A2E] dark:text-[#DFCCA2] hover:underline"
                        >
                          TikTok {siteContent.tiktokHandle}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Concierge Inquiry Builder */}
        <div className="lg:col-span-7 rounded-2xl bg-[#FAF7F2] dark:bg-[#161411] border border-[#E5DCCB] dark:border-[#2E2A23] p-6 sm:p-8">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#8A6A2E] dark:text-[#DFCCA2] font-semibold">
            Direct Styling &amp; Order Desk
          </p>
          <h2 className="mt-1 font-serif text-[26px] font-medium text-[#141311] dark:text-[#F5EFE4]">
            Send a Concierge Message
          </h2>
          <p className="mt-1.5 text-[13.5px] text-[#686054] dark:text-[#A99F8F]">
            Choose a topic and enter your note—we will prepare a formatted WhatsApp message or
            you can email us directly.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <span className="block text-[11.5px] uppercase tracking-[0.1em] text-[#686054] dark:text-[#A99F8F] font-medium mb-2">
                Inquiry Topic
              </span>
              <div className="flex flex-wrap gap-2">
                {INQUIRY_TOPICS.map((item) => {
                  const selected = topic === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        setTopic(item);
                        setPreparedUrl('');
                      }}
                      className={`px-3 py-1.5 rounded-xl text-[12px] font-medium border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#141311] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311] border-[#141311] dark:border-[#C6A667]'
                          : 'bg-[#F3EDE2] dark:bg-[#1E1B17] text-[#3F3A32] dark:text-[#CFC6B6] border-[#E5DCCB] dark:border-[#34302A] hover:border-[#141311] dark:hover:border-[#C6A667]'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-[12px] text-[#686054] dark:text-[#A99F8F] mb-1.5"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  placeholder="e.g. Tunde Adebayo"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setPreparedUrl('');
                  }}
                  className="w-full rounded-xl px-3.5 py-2.5 text-[13.5px] bg-[#F3EDE2]/60 dark:bg-[#1E1B17] border border-[#D9CFC0] dark:border-[#34302A] text-[#141311] dark:text-[#F5EFE4] placeholder:text-[#8A7F6E] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-phone"
                  className="block text-[12px] text-[#686054] dark:text-[#A99F8F] mb-1.5"
                >
                  Phone / WhatsApp (Optional)
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  placeholder="e.g. 0803 123 4567"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setPreparedUrl('');
                  }}
                  className="w-full rounded-xl px-3.5 py-2.5 text-[13.5px] bg-[#F3EDE2]/60 dark:bg-[#1E1B17] border border-[#D9CFC0] dark:border-[#34302A] text-[#141311] dark:text-[#F5EFE4] placeholder:text-[#8A7F6E] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-[12px] text-[#686054] dark:text-[#A99F8F] mb-1.5"
              >
                Your Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                placeholder="Share the product name, your size, preferred appointment day, or delivery state..."
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setPreparedUrl('');
                }}
                className="w-full rounded-xl px-3.5 py-2.5 text-[13.5px] bg-[#F3EDE2]/60 dark:bg-[#1E1B17] border border-[#D9CFC0] dark:border-[#34302A] text-[#141311] dark:text-[#F5EFE4] placeholder:text-[#8A7F6E] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#141311] dark:bg-[#C6A667] hover:bg-[#2A2621] dark:hover:bg-[#D4B67B] text-[#FAF7F2] dark:text-[#141311] px-6 py-3 text-[12.5px] font-semibold tracking-[0.05em] transition-colors cursor-pointer"
              >
                Prepare WhatsApp Message
              </button>

              {preparedUrl && (
                <a
                  href={preparedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#8A6A2E] dark:border-[#DFCCA2] text-[#8A6A2E] dark:text-[#DFCCA2] hover:bg-[#8A6A2E] hover:text-[#FAF7F2] dark:hover:bg-[#C6A667] dark:hover:text-[#141311] px-5 py-3 text-[12.5px] font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Open WhatsApp Now
                </a>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Nationwide Delivery Zones & Rates */}
      <section
        data-admin-section="delivery"
        data-admin-focus="generic"
        data-admin-label="Delivery Zones & Shipping Rates"
        data-admin-hint="Edit delivery fees and free Lagos threshold in Admin Console"
        className="rounded-2xl bg-[#F3EDE2] dark:bg-[#191714] border border-[#E5DCCB] dark:border-[#2E2A23] overflow-hidden"
      >
        <div className="px-6 py-5 border-b border-[#E5DCCB] dark:border-[#2E2A23] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Truck className="w-5 h-5 text-[#8A6A2E] dark:text-[#DFCCA2]" />
            <div>
              <h2 className="font-serif text-[22px] sm:text-[26px] font-medium text-[#141311] dark:text-[#F5EFE4] leading-tight">
                Nationwide Delivery Zones &amp; Fees
              </h2>
            </div>
          </div>
          <p className="text-[12.5px] text-[#445C3E] dark:text-[#9FC993] font-medium tabular-nums">
            Free Lagos shipping on orders {formatNaira(siteContent.freeLagosThresholdNgn)}+
          </p>
        </div>

        <div className="divide-y divide-[#E5DCCB] dark:divide-[#2E2A23]">
          {siteContent.deliveryZones.map((zone) => (
            <div
              key={zone.id}
              className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[13.5px]"
            >
              <div>
                <p className="font-medium text-[#141311] dark:text-[#F5EFE4]">
                  {zone.label}
                </p>
                <p className="text-[12px] text-[#686054] dark:text-[#A99F8F]">
                  Estimated timeline: {zone.estimate}
                </p>
              </div>
              <div className="sm:text-right">
                <span className="font-semibold text-[#141311] dark:text-[#FAF7F2] tabular-nums">
                  {zone.feeNgn === 0 ? 'FREE' : formatNaira(zone.feeNgn)}
                </span>
                {zone.freeThresholdNgn !== undefined && (
                  <p className="text-[11.5px] text-[#686054] dark:text-[#A99F8F] tabular-nums">
                    Free from {formatNaira(siteContent.freeLagosThresholdNgn)}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Payment Methods & Return / Exchange Terms */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-[#FAF7F2] dark:bg-[#161411] border border-[#E5DCCB] dark:border-[#2E2A23] p-6 space-y-2.5">
          <div className="flex items-center gap-2.5">
            <CreditCard className="w-4 h-4 text-[#8A6A2E] dark:text-[#DFCCA2] shrink-0" />
            <h2 className="font-serif text-[21px] font-medium text-[#141311] dark:text-[#F5EFE4]">
              Payment Methods
            </h2>
          </div>
          <p className="text-[13.5px] leading-[1.7] text-[#3F3A32] dark:text-[#CFC6B6]">
            {siteContent.paymentMethodsNote ||
              'Instant NGN Bank Transfer, POS on Lekki Pickup, or Verified Pay-on-Delivery within Lagos.'}
          </p>
        </div>

        <div className="rounded-2xl bg-[#FAF7F2] dark:bg-[#161411] border border-[#E5DCCB] dark:border-[#2E2A23] p-6 space-y-2.5">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#8A6A2E] dark:text-[#DFCCA2] shrink-0" />
            <h2 className="font-serif text-[21px] font-medium text-[#141311] dark:text-[#F5EFE4]">
              Returns &amp; Size Exchanges
            </h2>
          </div>
          <p className="text-[13.5px] leading-[1.7] text-[#3F3A32] dark:text-[#CFC6B6]">
            {siteContent.returnPolicySummary ||
              'Unworn pieces with original tags and packaging qualify for a 48-hour size exchange or boutique credit. Custom-tailored Senator & Agbada orders include complimentary fitting adjustments in Lekki.'}
          </p>
        </div>
      </section>
    </div>
  );
};
