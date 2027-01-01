import React from 'react';
import { Star } from 'lucide-react';
import { SiteContent } from '../types/boutique';

interface ReviewsSectionProps {
  siteContent: SiteContent;
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({ siteContent }) => {
  const reviews = siteContent.reviews || [];
  if (reviews.length === 0) return null;

  return (
    <section
      id="reviews"
      aria-label="Client impressions"
      className="bg-[#EFE8DA] dark:bg-[#14120F] border-t border-[#DFD5C3] dark:border-[#2E271F] py-16 sm:py-20 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-xl mb-10">
          <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#8A6A2E] dark:text-[#DFCCA2] font-semibold">
            Client Notes
          </p>
          <h2 className="mt-2 font-serif text-[30px] sm:text-[38px] font-medium leading-[1.12] text-[#1C1A17] dark:text-[#F5EFE4]">
            Worn Across Nigeria.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((review) => (
            <figure
              key={review.id}
              className="flex flex-col justify-between p-6 sm:p-7 bg-[#FFFFFF] dark:bg-[#1A1713] border border-[#DFD5C3] dark:border-[#332B20]"
            >
              <div>
                <div
                  className="flex items-center gap-0.5 text-[#C6A667] mb-4"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {Array.from({ length: Math.min(5, Math.max(1, review.rating || 5)) }).map(
                    (_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    )
                  )}
                </div>
                <blockquote className="text-[14px] leading-[1.7] text-[#3F3A32] dark:text-[#CFC6B6]">
                  “{review.quote}”
                </blockquote>
              </div>

              <figcaption className="mt-5 pt-4 border-t border-[#ECE4D6] dark:border-[#2C2822]">
                <p className="text-[13px] font-semibold text-[#1C1A17] dark:text-[#F5EFE4]">
                  {review.author}
                </p>
                <p className="mt-0.5 text-[11.5px] text-[#686054] dark:text-[#A99F8F]">
                  {review.city} · {review.pieceBought}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};
