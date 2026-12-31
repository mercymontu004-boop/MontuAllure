import React, { useEffect, useState } from 'react';
import { BookOpen, Compass, MessageCircle, Store } from 'lucide-react';
import { FilterCategoryId } from '../types/boutique';

export type BottomSectionId = 'shop' | 'new-arrivals' | 'about' | 'contact';

interface BottomNavProps {
  hidden?: boolean;
  onSelectCategoryAndScroll: (category: FilterCategoryId) => void;
}

const NAV_ITEMS: Array<{
  id: BottomSectionId;
  label: string;
  icon: React.FC<{ className?: string }>;
  category?: FilterCategoryId;
}> = [
  { id: 'shop', label: 'Shop', icon: Store, category: 'all' },
  { id: 'new-arrivals', label: 'New Arrivals', icon: Compass },
  { id: 'about', label: 'About', icon: BookOpen },
  { id: 'contact', label: 'Contact', icon: MessageCircle },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  hidden = false,
  onSelectCategoryAndScroll,
}) => {
  const [activeSection, setActiveSection] = useState<BottomSectionId>('new-arrivals');

  useEffect(() => {
    const ids: BottomSectionId[] = ['new-arrivals', 'shop', 'about', 'contact'];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          const id = visible[0].target.id as BottomSectionId;
          setActiveSection(id);
        }
      },
      {
        rootMargin: '-25% 0px -45% 0px',
        threshold: [0.05, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  if (hidden) return null;

  const handlePress = (item: (typeof NAV_ITEMS)[number]) => {
    setActiveSection(item.id);
    if (item.category) {
      onSelectCategoryAndScroll(item.category);
      return;
    }
    const el = document.getElementById(item.id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav
      aria-label="Primary bottom navigation"
      data-admin-ignore="true"
      className="fixed bottom-0 inset-x-0 z-40 h-[60px] bg-[#FAF7F2]/95 dark:bg-[#11100E]/95 backdrop-blur-md border-t border-[#E5DCCB] dark:border-[#2C2822] grid grid-cols-4 items-center md:inset-x-auto md:bottom-5 md:left-1/2 md:-translate-x-1/2 md:w-auto md:h-auto md:flex md:items-center md:gap-1 md:px-2 md:py-1.5 md:border md:border-[#D8CEBC] dark:md:border-[#34302A] md:bg-[#FAF7F2]/95 dark:md:bg-[#161411]/95 md:shadow-[0_12px_36px_rgba(20,19,17,0.12)] dark:md:shadow-[0_12px_36px_rgba(0,0,0,0.45)] transition-colors"
    >
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeSection === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handlePress(item)}
            aria-current={isActive ? 'page' : undefined}
            className={`relative flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 min-h-[44px] md:min-h-[40px] px-1 md:px-4 py-1.5 md:py-2 text-[10.5px] md:text-[12.5px] font-medium tracking-[0.04em] whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#8A6A2E] dark:focus-visible:outline-[#DFCCA2] ${
              isActive
                ? 'text-[#8A6A2E] dark:text-[#DFCCA2] md:bg-[#141311] md:text-[#FAF7F2] dark:md:bg-[#C6A667] dark:md:text-[#141311]'
                : 'text-[#4B443B] dark:text-[#CFC6B6] hover:text-[#141311] dark:hover:text-[#FAF7F2] md:hover:bg-[#F3EDE2] dark:md:hover:bg-[#221F1A]'
            }`}
          >
            {isActive && (
              <span
                aria-hidden="true"
                className="md:hidden absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2px] bg-[#8A6A2E] dark:bg-[#DFCCA2]"
              />
            )}
            <Icon className="w-[18px] h-[18px] md:w-4 md:h-4 shrink-0" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
