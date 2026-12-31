import React, { useState } from 'react';
import { AtelierSilhouette, Product } from '../types/boutique';
import { CATEGORY_LABELS } from '../data/products';

interface ProductVisualProps {
  product: Product;
  className?: string;
  imageClassName?: string;
  showArchiveLabel?: boolean;
}

function SilhouetteArtwork({
  silhouette,
  strokeColor,
}: {
  silhouette: AtelierSilhouette;
  strokeColor: string;
}) {
  const common = {
    fill: 'none',
    stroke: strokeColor,
    strokeWidth: 1.35,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (silhouette) {
    case 'loafer':
    case 'monkstrap':
      return (
        <svg viewBox="0 0 180 180" className="w-24 h-24 sm:w-28 sm:h-28 opacity-85" aria-hidden="true">
          <path d="M22 108 L46 78 C58 84 70 86 84 82 L106 66 L146 84 C156 89 162 96 162 106 L162 114 L22 114 Z" {...common} />
          <path d="M22 114 L162 114 L160 124 L106 124 L102 119 L52 119 L48 124 L22 124 Z" {...common} />
          <path d="M88 86 L124 88" {...common} />
          {silhouette === 'monkstrap' ? (
            <>
              <rect x="86" y="76" width="12" height="9" rx="1.5" {...common} />
              <rect x="108" y="80" width="11" height="8" rx="1.5" {...common} />
            </>
          ) : (
            <path d="M98 76 C106 72 116 74 122 80" {...common} />
          )}
          <line x1="28" y1="138" x2="152" y2="138" stroke={strokeColor} strokeOpacity="0.28" strokeWidth="1" />
        </svg>
      );

    case 'senator':
    case 'agbada':
    case 'blazer':
      return (
        <svg viewBox="0 0 180 180" className="w-24 h-24 sm:w-28 sm:h-28 opacity-85" aria-hidden="true">
          <path d="M68 30 L90 38 L112 30 L138 46 L152 108 L132 112 L124 72 L124 148 L56 148 L56 72 L48 112 L28 108 L42 46 Z" {...common} />
          <line x1="90" y1="38" x2="90" y2="96" {...common} />
          {silhouette === 'agbada' && (
            <>
              <path d="M68 30 L68 136 M112 30 L112 136" stroke={strokeColor} strokeWidth="1" strokeDasharray="3 4" />
              <path d="M74 68 L90 82 L106 68" {...common} />
            </>
          )}
          {silhouette === 'blazer' && (
            <>
              <path d="M74 34 L90 74 L106 34" {...common} />
              <rect x="65" y="102" width="16" height="14" {...common} />
              <rect x="99" y="102" width="16" height="14" {...common} />
            </>
          )}
          {silhouette === 'senator' && (
            <path d="M84 40 L84 88 M96 40 L96 88 M104 68 L118 68" {...common} />
          )}
        </svg>
      );

    case 'gown':
    case 'blouse':
      return (
        <svg viewBox="0 0 180 180" className="w-24 h-24 sm:w-28 sm:h-28 opacity-85" aria-hidden="true">
          {silhouette === 'blouse' ? (
            <>
              <path d="M64 38 L90 54 L116 38 L146 62 L134 114 L118 110 L116 78 L116 138 L64 138 L64 78 L62 110 L46 114 L34 62 Z" {...common} />
              <path d="M64 98 C78 110 102 110 116 98" {...common} />
              <line x1="90" y1="54" x2="72" y2="108" {...common} />
            </>
          ) : (
            <>
              <path d="M72 26 L90 34 L108 26 L124 44 L108 74 L138 154 L42 154 L72 74 L56 44 Z" {...common} />
              <path d="M72 74 L108 74" {...common} />
              <path d="M90 74 L90 154" stroke={strokeColor} strokeOpacity="0.35" strokeWidth="1" />
              <path d="M74 112 C84 106 96 106 106 112" stroke={strokeColor} strokeOpacity="0.45" strokeWidth="1" />
            </>
          )}
        </svg>
      );

    case 'tote':
    case 'handbag':
    case 'clutch':
    default:
      return (
        <svg viewBox="0 0 180 180" className="w-24 h-24 sm:w-28 sm:h-28 opacity-85" aria-hidden="true">
          {silhouette === 'clutch' ? (
            <>
              <rect x="34" y="68" width="112" height="72" rx="3" {...common} />
              <path d="M34 74 L90 106 L146 74" {...common} />
              <rect x="82" y="99" width="16" height="10" rx="1.5" {...common} />
              <path d="M58 68 C68 38 112 38 122 68" stroke={strokeColor} strokeWidth="1.2" strokeDasharray="3 3" fill="none" />
            </>
          ) : silhouette === 'tote' ? (
            <>
              <path d="M40 66 L140 66 L132 142 L48 142 Z" {...common} />
              <path d="M66 66 C66 36 114 36 114 66" {...common} />
              <line x1="60" y1="90" x2="120" y2="90" stroke={strokeColor} strokeOpacity="0.4" strokeWidth="1" />
            </>
          ) : (
            <>
              <path d="M44 72 L136 72 L144 140 L36 140 Z" {...common} />
              <path d="M44 72 L44 96 L136 96 L136 72" {...common} />
              <path d="M68 72 C68 42 112 42 112 72" {...common} />
              <rect x="83" y="90" width="14" height="11" rx="1.5" {...common} />
            </>
          )}
        </svg>
      );
  }
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  product,
  className = '',
  imageClassName = '',
  showArchiveLabel = true,
}) => {
  const [imageError, setImageError] = useState(false);

  const hasValidPhoto = Boolean(product.imageUrl && !imageError);

  if (hasValidPhoto) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#F1EBE0] ${className}`}>
        <img
          src={product.imageUrl}
          alt={product.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImageError(true)}
          className={`w-full h-full object-cover object-center transition-transform duration-500 ease-out ${imageClassName}`}
        />
      </div>
    );
  }

  // Refined Atelier Edition visual card for catalogue items without an uploaded photo yet
  const isDarkSwatch =
    product.colorHex.toLowerCase() === '#151412' ||
    product.colorHex.toLowerCase() === '#181614' ||
    product.colorHex.toLowerCase() === '#171614' ||
    product.colorHex.toLowerCase() === '#2c2a27' ||
    product.colorHex.toLowerCase() === '#3d2b22' ||
    product.colorHex.toLowerCase() === '#1e1c1a';

  const bgTone = isDarkSwatch ? '#1B1917' : '#EFE8DA';
  const strokeColor = isDarkSwatch ? '#D5BC87' : '#7D602B';
  const textTone = isDarkSwatch ? 'text-[#EDE6D8]' : 'text-[#2C2720]';
  const subTextTone = isDarkSwatch ? 'text-[#BCAE95]' : 'text-[#6C6253]';

  return (
    <div
      className={`relative w-full h-full flex flex-col justify-between p-4 sm:p-5 overflow-hidden ${className}`}
      style={{
        background: isDarkSwatch
          ? 'linear-gradient(155deg, #211E1A 0%, #141311 100%)'
          : 'linear-gradient(155deg, #F5EFE4 0%, #E7DDD0 100%)',
      }}
    >
      <div
        className="absolute inset-2.5 rounded-xl pointer-events-none"
        style={{
          border: `1px solid ${isDarkSwatch ? 'rgba(213, 188, 135, 0.22)' : 'rgba(138, 106, 46, 0.2)'}`,
        }}
      />

      {showArchiveLabel && (
        <div className="relative z-10 flex items-center justify-between text-[10px] tracking-[0.12em] uppercase">
          <span className={`${subTextTone} truncate`}>{CATEGORY_LABELS[product.category]}</span>
          <span className={`${subTextTone} tabular-nums shrink-0`}>{product.sku}</span>
        </div>
      )}

      <div
        className="relative z-10 flex flex-col items-center justify-center my-auto transition-transform duration-500 ease-out"
        style={{ backgroundColor: 'transparent' }}
      >
        <SilhouetteArtwork silhouette={product.silhouette} strokeColor={strokeColor} />
        {showArchiveLabel && (
          <p className={`mt-1 font-serif text-base tracking-wide text-center ${textTone}`}>
            {product.colorName}
          </p>
        )}
      </div>

      {showArchiveLabel && (
        <div className="relative z-10 flex items-center justify-between text-[11px]">
          <span className={`flex items-center gap-1.5 ${subTextTone} truncate`}>
            <span
              className="inline-block w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
              style={{ backgroundColor: product.colorHex }}
              aria-hidden="true"
            />
            Atelier
          </span>
          <span className={`${subTextTone} shrink-0`} style={{ borderColor: bgTone }}>
            Ready
          </span>
        </div>
      )}
    </div>
  );
};
