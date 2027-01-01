import React from 'react';
import {
  Compass,
  Heart,
  Info,
  LayoutGrid,
  MessageCircle,
  Sparkles,
} from 'lucide-react';

export type NavSectionId =
  | 'discover'
  | 'categories'
  | 'new-arrivals'
  | 'saved'
  | 'about'
  | 'contact';

export type AppViewId = Exclude<NavSectionId, 'saved'>;

interface BottomNavProps {
  activeView: AppViewId;
  wishlistCount: number;
  onSelectView: (view: AppViewId) => void;
  onOpenWishlist: () => void;
}

const NAV_ITEMS: Array<{
  id: NavSectionId;
  label: string;
  ariaLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'discover',
    label: 'Discover',
    ariaLabel: 'Open Discover homepage',
    icon: Compass,
  },
  {
    id: 'categories',
    label: 'Categories',
    ariaLabel: 'Open boutique categories page',
    icon: LayoutGrid,
  },
  {
    id: 'new-arrivals',
    label: 'Arrivals',
    ariaLabel: 'Open new arrivals page',
    icon: Sparkles,
  },
  {
    id: 'saved',
    label: 'Saved',
    ariaLabel: 'Open saved pieces wishlist',
    icon: Heart,
  },
  {
    id: 'about',
    label: 'About',
    ariaLabel: 'Open about MONTU ALLURE page',
    icon: Info,
  },
  {
    id: 'contact',
    label: 'Contact',
    ariaLabel: 'Open contact and WhatsApp concierge page',
    icon: MessageCircle,
  },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeView,
  wishlistCount,
  onSelectView,
  onOpenWishlist,
}) => {
  const handleItemClick = (id: NavSectionId) => {
    if (id === 'saved') {
      onOpenWishlist();
      return;
    }
    onSelectView(id);
  };

  return (
    <nav
      aria-label="Primary navigation"
      data-admin-ignore="true"
      className="fixed bottom-0 inset-x-0 z-40 bg-[#FFFDF9]/96 dark:bg-[#0B0A08]/97 backdrop-blur-md border-t border-[#DFD5C3] dark:border-[#2E271F] pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_24px_rgba(28,26,23,0.06)] dark:shadow-[0_-4px_24px_rgba(0,0,0,0.45)] transition-colors duration-200"
    >
      <div className="max-w-2xl mx-auto grid grid-cols-6 h-[62px]">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.id !== 'saved' && activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleItemClick(item.id)}
              aria-label={item.ariaLabel}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 px-0.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#C6A667] ${
                isActive
                  ? 'text-[#7A5B20] dark:text-[#E8CFA0]'
                  : 'text-[#686054] dark:text-[#9E9484] hover:text-[#1C1A17] dark:hover:text-[#FAF7F2]'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-2 sm:inset-x-5 h-[2px] bg-[#1C1A17] dark:bg-[#CFAF70]"
                />
              )}
              <span className="relative inline-flex">
                <Icon className="w-[18px] h-[18px] shrink-0" />
                {item.id === 'saved' && wishlistCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[14px] h-[14px] px-0.5 bg-[#1C1A17] dark:bg-[#CFAF70] text-[#FAF7F2] dark:text-[#0E0C0A] text-[9px] font-bold flex items-center justify-center tabular-nums leading-none">
                    {wishlistCount}
                  </span>
                )}
              </span>
              <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.02em] sm:tracking-[0.04em] leading-none">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
