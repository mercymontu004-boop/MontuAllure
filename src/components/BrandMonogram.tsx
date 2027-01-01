import React, { useId } from 'react';

interface BrandMonogramProps {
  className?: string;
  /** Optional tone override; defaults to theme-aware charcoal/gold crest */
  tone?: 'auto' | 'gold' | 'light' | 'dark';
}

/**
 * Custom couture MA monogram emblem for MONTU ALLURE.
 * Emerald-cut chamfered crest with double hairline bevel, tiny four-point
 * crown star, corner diamond accents, and intertwined serif M & A paths.
 */
export const BrandMonogram: React.FC<BrandMonogramProps> = ({
  className = 'w-8 h-8',
  tone = 'auto',
}) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `ma-gold-${uid}`;

  // Tone classes for Light/Dark parity
  const frameClass =
    tone === 'gold'
      ? 'text-[#DFCCA2]'
      : tone === 'light'
      ? 'text-[#FAF7F2]'
      : tone === 'dark'
      ? 'text-[#1C1A17]'
      : 'text-[#8A6A2E] dark:text-[#E8CFA0]';

  const letterClass =
    tone === 'gold'
      ? 'text-[#F5E7C4]'
      : tone === 'light'
      ? 'text-[#FAF7F2]'
      : tone === 'dark'
      ? 'text-[#1C1A17]'
      : 'text-[#1C1A17] dark:text-[#F4E3BC]';

  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={gradId} x1="8" y1="6" x2="72" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F4E3BC" />
          <stop offset="48%" stopColor="#C9A55C" />
          <stop offset="100%" stopColor="#8A6A2E" />
        </linearGradient>
      </defs>

      {/* Outer emerald-cut octagon crest */}
      <polygon
        points="23,4 57,4 76,23 76,57 57,76 23,76 4,57 4,23"
        stroke={tone === 'gold' ? `url(#${gradId})` : 'currentColor'}
        strokeWidth="2.1"
        className={frameClass}
      />

      {/* Inner delicate chamfered bevel */}
      <polygon
        points="25.5,9.5 54.5,9.5 70.5,25.5 70.5,54.5 54.5,70.5 25.5,70.5 9.5,54.5 9.5,25.5"
        stroke={tone === 'gold' ? `url(#${gradId})` : 'currentColor'}
        strokeWidth="0.9"
        strokeOpacity="0.65"
        className={frameClass}
      />

      {/* Four subtle compass diamond accents on the crest points */}
      <path d="M40 1.2 L42.4 4 L40 6.8 L37.6 4 Z" fill="currentColor" className={frameClass} />
      <path d="M40 73.2 L42.4 76 L40 78.8 L37.6 76 Z" fill="currentColor" className={frameClass} />
      <path d="M1.2 40 L4 37.6 L6.8 40 L4 42.4 Z" fill="currentColor" className={frameClass} />
      <path d="M73.2 40 L76 37.6 L78.8 40 L76 42.4 Z" fill="currentColor" className={frameClass} />

      {/* Small couture 4-point star crowning the apex */}
      <path
        d="M40 13.5 L41.2 17.8 L45.5 19 L41.2 20.2 L40 24.5 L38.8 20.2 L34.5 19 L38.8 17.8 Z"
        fill={tone === 'gold' ? `url(#${gradId})` : 'currentColor'}
        className={frameClass}
      />

      {/* Sculptural intertwined serif M & A */}
      <g className={letterClass}>
        {/* M — left vertical stem with subtle serif feet */}
        <path
          d="M17.5 56.5 H23.5 M20.5 56.5 V31.5 M17.5 31.5 H23.2"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        {/* M — left diagonal descending to central jewel vertex */}
        <path
          d="M21.2 31.8 L34.2 52.8"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {/* M — right diagonal rising from vertex to inner peak */}
        <path
          d="M34.2 52.8 L45.6 32.6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeOpacity="0.9"
        />

        {/* Intertwined A — sweeping high-contrast legs */}
        <path
          d="M31.5 56.5 L45.8 27.5 L60.2 56.5"
          stroke={tone === 'gold' ? `url(#${gradId})` : 'currentColor'}
          strokeWidth="2.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* A — delicate right serif foot */}
        <path
          d="M56.8 56.5 H63"
          stroke={tone === 'gold' ? `url(#${gradId})` : 'currentColor'}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        {/* A — extended hairline crossbar threading cleanly across the monogram */}
        <path
          d="M34.8 46.8 H55.6"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          className={frameClass}
        />
        {/* Tiny center diamond flourish at the base */}
        <path
          d="M40 61.5 L42.5 64 L40 66.5 L37.5 64 Z"
          fill="currentColor"
          className={frameClass}
        />
      </g>
    </svg>
  );
};
