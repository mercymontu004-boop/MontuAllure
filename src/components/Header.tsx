import React, { useRef } from 'react';
import { Crosshair, Heart, Lock, Menu, Moon, ShoppingBag, Sun } from 'lucide-react';
import { SiteContent } from '../types/boutique';
import { BrandMonogram } from './BrandMonogram';

interface HeaderProps {
  siteContent: SiteContent;
  bagCount: number;
  wishlistCount: number;
  theme: 'light' | 'dark';
  isOwnerUnlocked: boolean;
  adminCursorActive: boolean;
  onToggleTheme: () => void;
  onToggleAdminCursor: () => void;
  onLockOwnerMode: () => void;
  onUnlockOwnerGesture: () => void;
  onOpenWishlist: () => void;
  onOpenCart: () => void;
  onOpenSideMenu: () => void;
  onGoHome?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  siteContent,
  bagCount,
  wishlistCount,
  theme,
  isOwnerUnlocked,
  adminCursorActive,
  onToggleTheme,
  onToggleAdminCursor,
  onLockOwnerMode,
  onUnlockOwnerGesture,
  onOpenWishlist,
  onOpenCart,
  onOpenSideMenu,
  onGoHome,
}) => {
  const tapCountRef = useRef(0);
  const tapResetRef = useRef<number | null>(null);

  const handleBrandClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (onGoHome) {
      onGoHome();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Discreet 5-tap mobile gesture on the brand wordmark to toggle private Owner Mode
    tapCountRef.current += 1;
    if (tapResetRef.current) window.clearTimeout(tapResetRef.current);
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      onUnlockOwnerGesture();
      return;
    }
    tapResetRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 1800);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FFFDF9]/95 dark:bg-[#0B0A08]/97 backdrop-blur-md border-b border-[#DFD5C3] dark:border-[#2E271F] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-8 h-14 sm:h-[68px] md:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Three-line Menu button + Brand wordmark */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={onOpenSideMenu}
            data-admin-ignore="true"
            aria-label="Open boutique menu"
            title="Menu"
            className="relative inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 border border-[#D8CCB7] dark:border-[#3A3228] text-[#1C1A17] dark:text-[#E8CFA0] hover:border-[#8A6A2E] dark:hover:border-[#CFAF70] hover:bg-[#F3EDE2] dark:hover:bg-[#1B1814] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A667]"
          >
            <Menu className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
          </button>
          <a
            href="#top"
            data-admin-section="contact"
            data-admin-focus="brand"
            data-admin-label="Brand Wordmark"
            data-admin-hint="Click to edit boutique name, tagline & WhatsApp contact"
            onClick={handleBrandClick}
            className="inline-flex items-center gap-1.5 sm:gap-2.5 min-w-0 font-serif text-[13.5px] sm:text-[21px] md:text-[25px] font-semibold tracking-[0.04em] sm:tracking-[0.11em] text-[#1C1A17] dark:text-[#E8CFA0] hover:text-[#7A5B20] dark:hover:text-[#F4E3BC] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A667]"
          >
            <BrandMonogram className="w-[22px] h-[22px] sm:w-[29px] sm:h-[29px]" />
            <span className="truncate">{siteContent.brandName}</span>
          </a>
        </div>

        {/* Right: Private Owner Controls + Saved + Theme + Bag */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0" data-admin-ignore="true">
          {isOwnerUnlocked && (
            <>
              <button
                type="button"
                onClick={onToggleAdminCursor}
                aria-pressed={adminCursorActive}
                aria-label={
                  adminCursorActive ? 'Exit Admin Cursor mode' : 'Turn on Admin Cursor mode'
                }
                title={
                  adminCursorActive
                    ? 'Exit Admin Cursor (Esc)'
                    : 'Owner Admin Cursor (Ctrl+Shift+A)'
                }
                className={`inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 border transition-colors cursor-pointer shrink-0 ${
                  adminCursorActive
                    ? 'bg-[#1C1A17] dark:bg-[#CFAF70] border-[#1C1A17] dark:border-[#CFAF70] text-[#FAF7F2] dark:text-[#0E0C0A]'
                    : 'border-[#D8CCB7] dark:border-[#3A3228] text-[#8A6A2E] dark:text-[#E8CFA0] hover:border-[#1C1A17] dark:hover:border-[#CFAF70]'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button
                type="button"
                onClick={onLockOwnerMode}
                aria-label="Hide owner controls"
                title="Hide owner controls"
                className="hidden sm:inline-flex items-center justify-center w-9 h-9 border border-[#D8CCB7] dark:border-[#3A3228] text-[#5A5247] dark:text-[#C8BFAF] hover:border-[#1C1A17] dark:hover:border-[#CFAF70] hover:text-[#1C1A17] dark:hover:text-[#E8CFA0] transition-colors cursor-pointer shrink-0"
              >
                <Lock className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Open saved pieces (${wishlistCount})`}
            title="Saved selection"
            className="relative inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 border border-[#D8CCB7] dark:border-[#3A3228] text-[#1C1A17] dark:text-[#EFE8DA] hover:border-[#8A6A2E] dark:hover:border-[#CFAF70] hover:bg-[#F3EDE2] dark:hover:bg-[#1B1814] transition-colors cursor-pointer shrink-0"
          >
            <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            {wishlistCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-[16px] px-0.5 bg-[#1C1A17] dark:bg-[#CFAF70] text-[#FAF7F2] dark:text-[#0E0C0A] text-[9px] font-bold flex items-center justify-center tabular-nums leading-none">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 border border-[#D8CCB7] dark:border-[#CFAF70]/60 bg-[#FAF7F2] dark:bg-[#1B1712] text-[#7A5B20] dark:text-[#E8CFA0] hover:border-[#1C1A17] dark:hover:border-[#E8CFA0] transition-colors cursor-pointer shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            ) : (
              <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative inline-flex items-center justify-center gap-1 sm:gap-2 bg-[#1C1A17] hover:bg-[#2F2B25] dark:bg-[#CFAF70] dark:hover:bg-[#DFC186] text-[#FAF7F2] dark:text-[#0E0C0A] h-8 sm:h-9 px-2 sm:px-3.5 text-[11px] sm:text-[12px] font-semibold tracking-[0.04em] sm:tracking-[0.08em] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A667]"
            aria-label={`Open shopping bag with ${bagCount} items`}
          >
            <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#DFCCA2] dark:text-[#0E0C0A] shrink-0" />
            <span className="hidden sm:inline tabular-nums">Bag ({bagCount})</span>
            <span className="sm:hidden tabular-nums">{bagCount}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
