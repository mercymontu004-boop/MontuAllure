import React, { useEffect, useState } from 'react';
import { Ruler, X } from 'lucide-react';
import { CategoryId } from '../types/boutique';

interface SizeGuideModalProps {
  isOpen: boolean;
  initialCategory?: CategoryId;
  onClose: () => void;
}

type GuideTab = 'mens-shoes' | 'mens-clothing' | 'womens-clothing';

const SHOE_ROWS = [
  { eu: 'EU 40', uk: '6.5', us: '7.5', cm: 25.0 },
  { eu: 'EU 41', uk: '7.5', us: '8.5', cm: 25.7 },
  { eu: 'EU 42', uk: '8', us: '9', cm: 26.4 },
  { eu: 'EU 43', uk: '9', us: '10', cm: 27.1 },
  { eu: 'EU 44', uk: '10', us: '11', cm: 27.8 },
  { eu: 'EU 45', uk: '10.5', us: '11.5', cm: 28.5 },
];

const MENS_CLOTH_ROWS = [
  { size: 'S', chestCm: 94, waistCm: 80, shoulderCm: 44 },
  { size: 'M', chestCm: 100, waistCm: 85, shoulderCm: 46 },
  { size: 'L', chestCm: 106, waistCm: 91, shoulderCm: 48 },
  { size: 'XL', chestCm: 112, waistCm: 97, shoulderCm: 50 },
  { size: 'XXL', chestCm: 118, waistCm: 104, shoulderCm: 52 },
];

const WOMENS_CLOTH_ROWS = [
  { uk: 'UK 8', us: '4', eu: '36', bustCm: 84, waistCm: 66, hipCm: 92 },
  { uk: 'UK 10', us: '6', eu: '38', bustCm: 88, waistCm: 70, hipCm: 96 },
  { uk: 'UK 12', us: '8', eu: '40', bustCm: 93, waistCm: 75, hipCm: 101 },
  { uk: 'UK 14', us: '10', eu: '42', bustCm: 98, waistCm: 80, hipCm: 106 },
  { uk: 'UK 16', us: '12', eu: '44', bustCm: 104, waistCm: 86, hipCm: 112 },
];

function formatMeasure(cm: number, unit: 'cm' | 'in'): string {
  if (unit === 'cm') return `${cm} cm`;
  return `${(cm / 2.54).toFixed(1)}"`;
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({
  isOpen,
  initialCategory,
  onClose,
}) => {
  const [tab, setTab] = useState<GuideTab>('womens-clothing');
  const [unit, setUnit] = useState<'cm' | 'in'>('in');

  useEffect(() => {
    if (!isOpen) return;
    if (initialCategory === 'mens-shoes') setTab('mens-shoes');
    else if (initialCategory === 'mens-clothing') setTab('mens-clothing');
    else setTab('womens-clothing');
  }, [isOpen, initialCategory]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Size and Fit Guide"
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 bg-[#141311]/70 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88vh] flex flex-col bg-[#FAF7F2] dark:bg-[#161411] text-[#24211D] dark:text-[#EAE2D3] border border-[#D9CFC0] dark:border-[#34302A] shadow-2xl"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5DCCB] dark:border-[#2C2822] flex items-center justify-between gap-4 bg-[#F3EDE2] dark:bg-[#1C1915]">
          <div className="flex items-center gap-2.5">
            <Ruler className="w-4 h-4 text-[#8A6A2E] dark:text-[#DFCCA2]" />
            <div>
              <p className="text-[10.5px] uppercase tracking-[0.16em] text-[#8A6A2E] dark:text-[#DFCCA2] font-semibold">
                Tailoring Reference
              </p>
              <h2 className="font-serif text-[24px] font-medium leading-tight text-[#1C1A17] dark:text-[#F5EFE4]">
                Size &amp; Fit Guide
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="w-9 h-9 inline-flex items-center justify-center border border-[#D9CFC0] dark:border-[#34302A] text-[#3F3A32] dark:text-[#CFC6B6] hover:border-[#1C1A17] dark:hover:border-[#C6A667] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs + Unit switch */}
        <div className="px-6 py-3 border-b border-[#E5DCCB] dark:border-[#2C2822] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(
              [
                { id: 'womens-clothing', label: "Women's" },
                { id: 'mens-clothing', label: "Men's Clothing" },
                { id: 'mens-shoes', label: "Men's Shoes" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3 py-1.5 text-[12px] font-medium whitespace-nowrap cursor-pointer border transition-colors ${
                  tab === item.id
                    ? 'bg-[#1C1A17] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#1C1A17] border-[#1C1A17] dark:border-[#C6A667]'
                    : 'border-[#D9CFC0] dark:border-[#34302A] text-[#3F3A32] dark:text-[#CFC6B6] hover:border-[#1C1A17]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center border border-[#D9CFC0] dark:border-[#34302A]">
            {(['in', 'cm'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={`px-2.5 py-1 text-[11px] font-semibold uppercase cursor-pointer transition-colors ${
                  unit === u
                    ? 'bg-[#1C1A17] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#1C1A17]'
                    : 'text-[#686054] dark:text-[#B5AB9A]'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        {/* Table Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          <div className="overflow-x-auto border border-[#E5DCCB] dark:border-[#2C2822] bg-[#FFFDF9] dark:bg-[#191714]">
            {tab === 'mens-shoes' && (
              <table className="w-full text-left text-[13px] tabular-nums">
                <thead className="bg-[#F3EDE2] dark:bg-[#211E19] text-[11px] uppercase tracking-[0.12em] text-[#686054] dark:text-[#B5AB9A]">
                  <tr>
                    <th className="px-4 py-2.5">EU</th>
                    <th className="px-4 py-2.5">UK</th>
                    <th className="px-4 py-2.5">US</th>
                    <th className="px-4 py-2.5">Foot Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE4D6] dark:divide-[#2C2822]">
                  {SHOE_ROWS.map((row) => (
                    <tr key={row.eu}>
                      <td className="px-4 py-2.5 font-semibold text-[#1C1A17] dark:text-[#F5EFE4]">{row.eu}</td>
                      <td className="px-4 py-2.5">{row.uk}</td>
                      <td className="px-4 py-2.5">{row.us}</td>
                      <td className="px-4 py-2.5">{formatMeasure(row.cm, unit)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {tab === 'mens-clothing' && (
              <table className="w-full text-left text-[13px] tabular-nums">
                <thead className="bg-[#F3EDE2] dark:bg-[#211E19] text-[11px] uppercase tracking-[0.12em] text-[#686054] dark:text-[#B5AB9A]">
                  <tr>
                    <th className="px-4 py-2.5">Size</th>
                    <th className="px-4 py-2.5">Chest</th>
                    <th className="px-4 py-2.5">Waist</th>
                    <th className="px-4 py-2.5">Shoulder</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE4D6] dark:divide-[#2C2822]">
                  {MENS_CLOTH_ROWS.map((row) => (
                    <tr key={row.size}>
                      <td className="px-4 py-2.5 font-semibold text-[#1C1A17] dark:text-[#F5EFE4]">{row.size}</td>
                      <td className="px-4 py-2.5">{formatMeasure(row.chestCm, unit)}</td>
                      <td className="px-4 py-2.5">{formatMeasure(row.waistCm, unit)}</td>
                      <td className="px-4 py-2.5">{formatMeasure(row.shoulderCm, unit)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {tab === 'womens-clothing' && (
              <table className="w-full text-left text-[13px] tabular-nums">
                <thead className="bg-[#F3EDE2] dark:bg-[#211E19] text-[11px] uppercase tracking-[0.12em] text-[#686054] dark:text-[#B5AB9A]">
                  <tr>
                    <th className="px-3.5 py-2.5">UK</th>
                    <th className="px-3.5 py-2.5">US</th>
                    <th className="px-3.5 py-2.5">EU</th>
                    <th className="px-3.5 py-2.5">Bust</th>
                    <th className="px-3.5 py-2.5">Waist</th>
                    <th className="px-3.5 py-2.5">Hip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE4D6] dark:divide-[#2C2822]">
                  {WOMENS_CLOTH_ROWS.map((row) => (
                    <tr key={row.uk}>
                      <td className="px-3.5 py-2.5 font-semibold text-[#1C1A17] dark:text-[#F5EFE4]">{row.uk}</td>
                      <td className="px-3.5 py-2.5">{row.us}</td>
                      <td className="px-3.5 py-2.5">{row.eu}</td>
                      <td className="px-3.5 py-2.5">{formatMeasure(row.bustCm, unit)}</td>
                      <td className="px-3.5 py-2.5">{formatMeasure(row.waistCm, unit)}</td>
                      <td className="px-3.5 py-2.5">{formatMeasure(row.hipCm, unit)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <p className="text-[12.5px] leading-relaxed text-[#5A5247] dark:text-[#B5AB9A]">
            Between sizes or commissioning a senator / agbada? Share your chest, waist, or foot length directly with our concierge on WhatsApp and we will confirm the best fit before dispatch.
          </p>
        </div>
      </div>
    </div>
  );
};
