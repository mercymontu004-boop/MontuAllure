import React, { useState } from 'react';
import { Heart, Menu, Moon, ShoppingBag, Sun, X } from 'lucide-react';
import { FilterCategoryId, PageId, SiteContent } from '../types/boutique';
import { buildWhatsAppUrl } from '../data/products';

interface HeaderProps {
  siteContent: SiteContent;
  bagCount: number;
  savedCount: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenCart: () => void;
  onOpenSaved: () => void;
  onOpenAdmin: () => void;
  onNavigate: (page: PageId, category?: FilterCategoryId) => void;
}

export const Header: React.FC<HeaderProps> = ({
  siteContent,
  bagCount,
  savedCount,
  theme,
  onToggleTheme,
  onOpenCart,
  onOpenSaved,
  onOpenAdmin,
  onNavigate,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleDepartmentJump = (category: FilterCategoryId) => {
    setMobileMenuOpen(false);
    onNavigate('shop', category);
  };

  return (
    <header
      className="relative md:sticky md:top-0 z-40 w-full bg-[#FAF7F2]/95 dark:bg-[#11100E]/95 backdrop-blur-md border-b border-[#E5DCCB] dark:border-[#2C2822] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 md:h-[70px] flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Brand Wordmark + Mobile Department Drawer Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            data-admin-ignore="true"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 -ml-2 rounded-xl text-[#141311] dark:text-[#F5EFE4] hover:text-[#8A6A2E] dark:hover:text-[#DFCCA2] transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close departments menu' : 'Open departments menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            data-admin-section="contact"
            data-admin-focus="brand"
            data-admin-label="Brand Wordmark"
            data-admin-hint="Click to edit boutique name, tagline & WhatsApp contact"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('home');
            }}
            className="font-serif text-[20px] sm:text-[26px] font-semibold tracking-[0.12em] text-[#141311] dark:text-[#F5EFE4] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8A6A2E] dark:focus-visible:outline-[#DFCCA2]"
          >
            {siteContent.brandName}
          </button>
        </div>

        {/* Zone 2: Quiet Utility Controls (Admin, Saved, Theme Toggle) & Bag CTA */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0" data-admin-ignore="true">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenAdmin();
            }}
            className="hidden md:inline-flex items-center px-3 py-1.5 text-[12.5px] font-medium tracking-[0.06em] text-[#686054] dark:text-[#CFC6B6] hover:text-[#8A6A2E] dark:hover:text-[#DFCCA2] border-b border-transparent hover:border-[#8A6A2E] dark:hover:border-[#DFCCA2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Admin
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenSaved();
            }}
            aria-label={`View saved favorites (${savedCount})`}
            title={`Saved (${savedCount})`}
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#DDD3C1] dark:border-[#34302A] text-[#24211D] dark:text-[#DFCCA2] hover:border-[#141311] dark:hover:border-[#DFCCA2] transition-colors cursor-pointer shrink-0"
          >
            <Heart className={`w-4 h-4 ${savedCount > 0 ? 'fill-[#C6A667] text-[#8A6A2E] dark:text-[#DFCCA2]' : ''}`} />
            {savedCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#8A6A2E] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311] text-[10px] font-semibold tabular-nums flex items-center justify-center leading-none">
                {savedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#DDD3C1] dark:border-[#34302A] text-[#24211D] dark:text-[#DFCCA2] hover:border-[#141311] dark:hover:border-[#DFCCA2] transition-colors cursor-pointer shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 rounded-xl bg-[#141311] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311] hover:bg-[#2A2621] dark:hover:bg-[#D4B67B] px-3.5 sm:px-4 py-2 text-[12px] font-semibold tracking-[0.06em] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6A2E]"
            aria-label={`Open shopping bag with ${bagCount} items`}
          >
            <ShoppingBag className="w-4 h-4 text-[#DFCCA2] dark:text-[#141311]" />
            <span className="tabular-nums">Bag ({bagCount})</span>
          </button>
        </div>
      </div>

      {/* Mobile department drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E5DCCB] dark:border-[#2C2822] bg-[#FAF7F2] dark:bg-[#161411] px-5 py-4">
          <p className="text-[10.5px] uppercase tracking-[0.16em] text-[#8A6A2E] dark:text-[#DFCCA2] font-semibold mb-2">
            Shop by Department
          </p>
          <div className="flex flex-col space-y-0.5">
            <button
              type="button"
              onClick={() => handleDepartmentJump('mens-shoes')}
              className="text-left py-2.5 text-[14px] text-[#3F3A32] dark:text-[#CFC6B6] border-b border-[#EDE6DA] dark:border-[#2C2822]"
            >
              Men&apos;s Shoes
            </button>
            <button
              type="button"
              onClick={() => handleDepartmentJump('mens-clothing')}
              className="text-left py-2.5 text-[14px] text-[#3F3A32] dark:text-[#CFC6B6] border-b border-[#EDE6DA] dark:border-[#2C2822]"
            >
              Men&apos;s Clothing
            </button>
            <button
              type="button"
              onClick={() => handleDepartmentJump('womens-clothing')}
              className="text-left py-2.5 text-[14px] text-[#3F3A32] dark:text-[#CFC6B6] border-b border-[#EDE6DA] dark:border-[#2C2822]"
            >
              Women&apos;s Clothing
            </button>
            <button
              type="button"
              onClick={() => handleDepartmentJump('bags')}
              className="text-left py-2.5 text-[14px] text-[#3F3A32] dark:text-[#CFC6B6] border-b border-[#EDE6DA] dark:border-[#2C2822]"
            >
              Bags &amp; Handbags
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="text-left py-2.5 text-[14px] font-medium text-[#8A6A2E] dark:text-[#DFCCA2] border-b border-[#EDE6DA] dark:border-[#2C2822]"
            >
              Boutique Admin Console
            </button>
            <a
              href={buildWhatsAppUrl(
                `Hello ${siteContent.brandName}, I would like to make an enquiry.`,
                siteContent.whatsappIntl
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="pt-3 text-[13px] text-[#4B443B] dark:text-[#C8BFAF]"
            >
              WhatsApp Concierge:{' '}
              <span className="font-semibold text-[#141311] dark:text-[#FAF7F2] tabular-nums">
                {siteContent.whatsappDisplay}
              </span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
