import React, { useState } from 'react';
import { Menu, Moon, ShoppingBag, Sun, X } from 'lucide-react';
import { FilterCategoryId, SiteContent } from '../types/boutique';
import { buildWhatsAppUrl } from '../data/products';

interface HeaderProps {
  siteContent: SiteContent;
  bagCount: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenCart: () => void;
  onOpenAdmin: () => void;
  onSelectCategoryAndScroll: (category: FilterCategoryId) => void;
}

export const Header: React.FC<HeaderProps> = ({
  siteContent,
  bagCount,
  theme,
  onToggleTheme,
  onOpenCart,
  onOpenAdmin,
  onSelectCategoryAndScroll,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (sectionId: string, category?: FilterCategoryId) => {
    setMobileMenuOpen(false);
    if (category) {
      onSelectCategoryAndScroll(category);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className="sticky top-0 z-40 w-full bg-[#FAF7F2]/95 dark:bg-[#11100E]/95 backdrop-blur-md border-b border-[#E5DCCB] dark:border-[#2C2822] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 md:h-[72px] flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            data-admin-ignore="true"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 -ml-2 text-[#141311] dark:text-[#F5EFE4] hover:text-[#8A6A2E] dark:hover:text-[#DFCCA2] transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <a
            href="#top"
            data-admin-section="contact"
            data-admin-focus="brand"
            data-admin-label="Brand Wordmark"
            data-admin-hint="Click to edit boutique name, tagline & WhatsApp contact"
            onClick={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-serif text-[20px] sm:text-[26px] font-semibold tracking-[0.12em] text-[#141311] dark:text-[#F5EFE4] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8A6A2E] dark:focus-visible:outline-[#DFCCA2]"
          >
            {siteContent.brandName}
          </a>
        </div>

        {/* Zone 2: 5 clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          data-admin-ignore="true"
          className="hidden md:flex items-center gap-7 text-[13px] font-medium tracking-[0.06em] text-[#3F3A32] dark:text-[#CFC6B6]"
        >
          <button
            type="button"
            onClick={() => handleNavClick('shop', 'all')}
            className="hover:text-[#141311] dark:hover:text-[#FAF7F2] border-b border-transparent hover:border-[#C6A667] py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Shop
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('new-arrivals')}
            className="hover:text-[#141311] dark:hover:text-[#FAF7F2] border-b border-transparent hover:border-[#C6A667] py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            New Arrivals
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('about')}
            className="hover:text-[#141311] dark:hover:text-[#FAF7F2] border-b border-transparent hover:border-[#C6A667] py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('contact')}
            className="hover:text-[#141311] dark:hover:text-[#FAF7F2] border-b border-transparent hover:border-[#C6A667] py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Contact
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenAdmin();
            }}
            className="hover:text-[#8A6A2E] dark:hover:text-[#DFCCA2] border-b border-transparent hover:border-[#8A6A2E] dark:hover:border-[#DFCCA2] py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Admin
          </button>
        </nav>

        {/* Zone 3: Theme Toggle + Bag Primary Action */}
        <div className="flex items-center gap-2 shrink-0" data-admin-ignore="true">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="inline-flex items-center justify-center w-9 h-9 border border-[#DDD3C1] dark:border-[#34302A] text-[#24211D] dark:text-[#DFCCA2] hover:border-[#141311] dark:hover:border-[#DFCCA2] transition-colors cursor-pointer shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 bg-[#141311] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311] hover:bg-[#2A2621] dark:hover:bg-[#D4B67B] px-3.5 sm:px-4 py-2.5 text-[12px] font-semibold tracking-[0.08em] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6A2E]"
            aria-label={`Open shopping bag with ${bagCount} items`}
          >
            <ShoppingBag className="w-4 h-4 text-[#DFCCA2] dark:text-[#141311]" />
            <span className="tabular-nums">Bag ({bagCount})</span>
          </button>
        </div>
      </div>

      {/* Mobile navigation sheet */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E5DCCB] dark:border-[#2C2822] bg-[#FAF7F2] dark:bg-[#161411] px-5 py-5">
          <div className="flex flex-col space-y-1">
            <button
              type="button"
              onClick={() => handleNavClick('shop', 'all')}
              className="text-left py-2.5 text-[15px] font-medium text-[#141311] dark:text-[#F5EFE4] border-b border-[#EDE6DA] dark:border-[#2C2822]"
            >
              All Collections
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('shop', 'mens-shoes')}
              className="text-left py-2.5 text-[14px] text-[#4B443B] dark:text-[#C8BFAF] border-b border-[#EDE6DA] dark:border-[#2C2822]"
            >
              Men&apos;s Shoes
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('shop', 'mens-clothing')}
              className="text-left py-2.5 text-[14px] text-[#4B443B] dark:text-[#C8BFAF] border-b border-[#EDE6DA] dark:border-[#2C2822]"
            >
              Men&apos;s Clothing
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('shop', 'womens-clothing')}
              className="text-left py-2.5 text-[14px] text-[#4B443B] dark:text-[#C8BFAF] border-b border-[#EDE6DA] dark:border-[#2C2822]"
            >
              Women&apos;s Clothing
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('shop', 'bags')}
              className="text-left py-2.5 text-[14px] text-[#4B443B] dark:text-[#C8BFAF] border-b border-[#EDE6DA] dark:border-[#2C2822]"
            >
              Bags &amp; Handbags
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('new-arrivals')}
              className="text-left py-2.5 text-[15px] font-medium text-[#141311] dark:text-[#F5EFE4] border-b border-[#EDE6DA] dark:border-[#2C2822]"
            >
              New Arrivals
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('about')}
              className="text-left py-2.5 text-[15px] font-medium text-[#141311] dark:text-[#F5EFE4] border-b border-[#EDE6DA] dark:border-[#2C2822]"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className="text-left py-2.5 text-[15px] font-medium text-[#141311] dark:text-[#F5EFE4] border-b border-[#EDE6DA] dark:border-[#2C2822]"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="text-left py-2.5 text-[15px] font-medium text-[#8A6A2E] dark:text-[#DFCCA2] border-b border-[#EDE6DA] dark:border-[#2C2822]"
            >
              Admin Console &amp; Cursor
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
              WhatsApp Order Line:{' '}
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
