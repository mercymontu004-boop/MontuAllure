import React, { useEffect } from 'react';
import {
  ArrowUpRight,
  Heart,
  Info,
  LayoutGrid,
  MessageCircle,
  Sparkles,
  X,
} from 'lucide-react';
import { BrandMonogram } from './BrandMonogram';
import { PWAInstallButton } from './PWAInstallButton';

interface SideQuickMenuProps {
  isOpen: boolean;
  newArrivalsCount: number;
  wishlistCount: number;
  onClose: () => void;
  onOpenCategories: () => void;
  onOpenArrivals: () => void;
  onOpenSaved: () => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
}

export const SideQuickMenu: React.FC<SideQuickMenuProps> = ({
  isOpen,
  newArrivalsCount,
  wishlistCount,
  onClose,
  onOpenCategories,
  onOpenArrivals,
  onOpenSaved,
  onOpenAbout,
  onOpenContact,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const items = [
    {
      id: 'categories',
      title: 'Categories',
      subtitle: 'Shoes, tailoring & bags',
      meta: '4 departments',
      icon: LayoutGrid,
      onClick: onOpenCategories,
      ariaLabel: 'Open boutique categories menu',
    },
    {
      id: 'arrivals',
      title: 'Arrivals',
      subtitle: 'Latest seasonal releases',
      meta: `${newArrivalsCount} new`,
      icon: Sparkles,
      onClick: onOpenArrivals,
      ariaLabel: 'Jump to new arrivals section',
    },
    {
      id: 'saved',
      title: 'Saved',
      subtitle: 'Your private wishlist',
      meta: wishlistCount > 0 ? `${wishlistCount} saved` : 'Empty',
      icon: Heart,
      onClick: onOpenSaved,
      ariaLabel: `Open saved pieces (${wishlistCount})`,
    },
    {
      id: 'about',
      title: 'About',
      subtitle: 'Our craft & heritage',
      meta: 'Port Harcourt',
      icon: Info,
      onClick: onOpenAbout,
      ariaLabel: 'Jump to about MONTU ALLURE section',
    },
    {
      id: 'contact',
      title: 'Contact',
      subtitle: 'Concierge & WhatsApp',
      meta: 'Direct line',
      icon: MessageCircle,
      onClick: onOpenContact,
      ariaLabel: 'Jump to contact and WhatsApp concierge',
    },
  ];

  const handleSelect = (action: () => void) => {
    onClose();
    action();
  };

  return (
    <div data-admin-ignore="true">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-[45] bg-[#141311]/45 dark:bg-black/60 backdrop-blur-[2px]"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Boutique quick directory"
        className="fixed inset-y-0 left-0 z-[46] w-[82vw] max-w-[300px] bg-[#FFFDF9] dark:bg-[#13110E] border-r border-[#DFD5C3] dark:border-[#332B20] shadow-2xl flex flex-col"
      >
        <div className="bg-[#F3EDE2] dark:bg-[#0B0A08] px-5 py-4 border-b border-[#DFD5C3] dark:border-[#2E271F] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <BrandMonogram className="w-8 h-8" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#8A6A2E] dark:text-[#E8CFA0] font-semibold">
                Explore the House
              </p>
              <h2 className="font-serif text-[22px] font-medium leading-tight text-[#1C1A17] dark:text-[#FAF7F2]">
                Directory
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close side menu"
            className="w-8 h-8 inline-flex items-center justify-center border border-[#D4C7B2] dark:border-[#3A3228] text-[#1C1A17] dark:text-[#E8CFA0] hover:border-[#8A6A2E] dark:hover:border-[#CFAF70] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#E5DCCB] dark:divide-[#2C2822]">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.onClick)}
                aria-label={item.ariaLabel}
                className="group w-full text-left px-5 py-4 bg-[#FFFDF9] dark:bg-[#191714] hover:bg-[#FBF4E4] dark:hover:bg-[#241F17] flex items-center gap-3.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#C6A667]"
              >
                <span className="w-9 h-9 inline-flex items-center justify-center border border-[#E5DCCB] dark:border-[#34302A] group-hover:border-[#C6A667] text-[#8A6A2E] dark:text-[#DFCCA2] transition-colors shrink-0">
                  <Icon className="w-4 h-4" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-serif text-[20px] font-medium leading-tight text-[#1C1A17] dark:text-[#F5EFE4] group-hover:text-[#7A5B20] dark:group-hover:text-[#DFCCA2] transition-colors">
                      {item.title}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#A99F8F] group-hover:text-[#8A6A2E] dark:group-hover:text-[#DFCCA2] shrink-0" />
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-[#686054] dark:text-[#A99F8F] leading-snug">
                    {item.subtitle}
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.12em] font-semibold text-[#8A6A2E] dark:text-[#DFCCA2] tabular-nums">
                    {item.meta}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="px-5 py-3.5 bg-[#F3EDE2] dark:bg-[#1C1915] border-t border-[#E5DCCB] dark:border-[#2C2822] text-[11px] text-[#686054] dark:text-[#A99F8F] space-y-2.5 shrink-0">
          <PWAInstallButton variant="drawer" />
          <p>Each item opens its own dedicated page—also available from the bottom icons.</p>
        </div>
      </aside>
    </div>
  );
};
