import React from 'react';
import { BookOpen, Compass, Home, MessageCircle, Store } from 'lucide-react';
import { PageId } from '../types/boutique';

interface BottomNavProps {
  activePage: PageId;
  hidden?: boolean;
  onNavigate: (page: PageId) => void;
}

const NAV_ITEMS: Array<{
  id: PageId;
  label: string;
  mobileLabel: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'home', label: 'Home', mobileLabel: 'Home', icon: Home },
  { id: 'new-arrivals', label: 'New Arrivals', mobileLabel: 'Arrivals', icon: Compass },
  { id: 'shop', label: 'Shop', mobileLabel: 'Shop', icon: Store },
  { id: 'about', label: 'About', mobileLabel: 'About', icon: BookOpen },
  { id: 'contact', label: 'Contact', mobileLabel: 'Contact', icon: MessageCircle },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activePage,
  hidden = false,
  onNavigate,
}) => {
  if (hidden) return null;

  return (
    <nav
      aria-label="Primary bottom navigation"
      data-admin-ignore="true"
      className="fixed bottom-0 inset-x-0 z-40 h-[60px] bg-[#FAF7F2]/95 dark:bg-[#11100E]/95 backdrop-blur-md border-t border-[#E5DCCB] dark:border-[#2C2822] grid grid-cols-5 items-center px-1 md:inset-x-auto md:bottom-5 md:left-1/2 md:-translate-x-1/2 md:w-auto md:h-auto md:flex md:items-center md:gap-1 md:px-2 md:py-1.5 md:rounded-2xl md:border md:border-[#D8CEBC] dark:md:border-[#34302A] md:bg-[#FAF7F2]/95 dark:md:bg-[#161411]/95 md:shadow-[0_12px_36px_rgba(20,19,17,0.12)] dark:md:shadow-[0_12px_36px_rgba(0,0,0,0.45)] transition-colors"
    >
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activePage === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`relative flex flex-col md:flex-row items-center justify-center gap-0.5 md:gap-2 rounded-xl min-h-[44px] md:min-h-[40px] px-1 md:px-4 py-1.5 md:py-2 text-[10px] md:text-[12.5px] font-medium tracking-[0.03em] whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#8A6A2E] dark:focus-visible:outline-[#DFCCA2] ${
              isActive
                ? 'text-[#8A6A2E] dark:text-[#DFCCA2] md:bg-[#141311] md:text-[#FAF7F2] dark:md:bg-[#C6A667] dark:md:text-[#141311]'
                : 'text-[#4B443B] dark:text-[#CFC6B6] hover:text-[#141311] dark:hover:text-[#FAF7F2] md:hover:bg-[#F3EDE2] dark:md:hover:bg-[#221F1A]'
            }`}
          >
            {isActive && (
              <span
                aria-hidden="true"
                className="md:hidden absolute top-0 left-1/2 -translate-x-1/2 w-7 h-[2px] rounded-full bg-[#8A6A2E] dark:bg-[#DFCCA2]"
              />
            )}
            <Icon className="w-[18px] h-[18px] md:w-4 md:h-4 shrink-0" />
            <span className="sm:hidden">{item.mobileLabel}</span>
            <span className="hidden sm:inline">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
