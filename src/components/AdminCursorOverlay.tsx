import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Crosshair,
  ExternalLink,
  Eye,
  LayoutDashboard,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import {
  AboutMetric,
  AdminTabId,
  CategoryId,
  Product,
  SiteContent,
} from '../types/boutique';
import { CATEGORY_LABELS, formatNaira } from '../data/products';

interface AdminCursorOverlayProps {
  active: boolean;
  theme: 'light' | 'dark';
  products: Product[];
  siteContent: SiteContent;
  canUndo: boolean;
  onSaveProducts: (next: Product[]) => void;
  onSaveSiteContent: (next: SiteContent) => void;
  onUndo: () => void;
  onToggleTheme: () => void;
  onExit: () => void;
  onOpenConsole: (tab?: AdminTabId, productId?: string) => void;
}

type AdminFocusKey =
  | 'brand'
  | 'hero'
  | 'featured-heading'
  | 'product'
  | 'spotlight'
  | 'shop-heading'
  | 'about-story'
  | 'about-metrics'
  | 'contact'
  | 'generic';

interface InspectedTarget {
  rect: DOMRect;
  section: AdminTabId;
  focus: AdminFocusKey;
  productId?: string;
  label: string;
  hint: string;
  fontInfo: string;
  colorHex: string;
  index: number;
  element: HTMLElement;
}

interface OutlineBox {
  rect: DOMRect;
  index: number;
  label: string;
  isPinned: boolean;
}

const VALID_TABS: AdminTabId[] = [
  'audit',
  'products',
  'sections',
  'about',
  'delivery',
  'contact',
  'orders',
];

const VALID_FOCUS: AdminFocusKey[] = [
  'brand',
  'hero',
  'featured-heading',
  'product',
  'spotlight',
  'shop-heading',
  'about-story',
  'about-metrics',
  'contact',
];

function resolveTargetElement(node: EventTarget | null): HTMLElement | null {
  if (!(node instanceof Element)) return null;
  if (node.closest('[data-admin-ignore="true"]')) return null;

  const productEl = node.closest<HTMLElement>('[data-admin-product-id]');
  if (productEl) return productEl;

  const sectionEl = node.closest<HTMLElement>('[data-admin-section]');
  if (sectionEl) return sectionEl;

  return null;
}

function getAllInspectableNodes(): HTMLElement[] {
  const raw = Array.from(
    document.querySelectorAll<HTMLElement>('[data-admin-section], [data-admin-product-id]')
  );
  return raw.filter((el) => {
    if (el.closest('[data-admin-ignore="true"]')) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });
}

function rgbToHex(rgb: string): string {
  const match = rgb.match(/\d+/g);
  if (!match || match.length < 3) return '#C6A667';
  const r = Number(match[0]).toString(16).padStart(2, '0');
  const g = Number(match[1]).toString(16).padStart(2, '0');
  const b = Number(match[2]).toString(16).padStart(2, '0');
  return `#${r}${g}${b}`.toUpperCase();
}

function readTypographyMeta(el: HTMLElement): { fontInfo: string; colorHex: string } {
  const sample =
    el.querySelector<HTMLElement>('h1, h2, h3, p, span, a') || el;
  const computed = window.getComputedStyle(sample);
  const rawFamily = computed.fontFamily.split(',')[0]?.replace(/['"]/g, '').trim() || 'Sans';
  const size = Math.round(parseFloat(computed.fontSize) || 14);
  const colorHex = rgbToHex(computed.color);
  return { fontInfo: `${rawFamily} · ${size}px`, colorHex };
}

function buildTargetInfo(el: HTMLElement, allNodes?: HTMLElement[]): InspectedTarget {
  const rawTab = el.getAttribute('data-admin-section') || 'audit';
  const section: AdminTabId = VALID_TABS.includes(rawTab as AdminTabId)
    ? (rawTab as AdminTabId)
    : 'audit';

  const productId = el.getAttribute('data-admin-product-id') || undefined;
  const rawFocus = el.getAttribute('data-admin-focus') || '';
  let focus: AdminFocusKey = 'generic';
  if (VALID_FOCUS.includes(rawFocus as AdminFocusKey)) {
    focus = rawFocus as AdminFocusKey;
  } else if (productId) {
    focus = 'product';
  } else if (section === 'about') {
    focus = 'about-story';
  } else if (section === 'contact') {
    focus = 'contact';
  }

  const list = allNodes || getAllInspectableNodes();
  const index = list.indexOf(el);
  const { fontInfo, colorHex } = readTypographyMeta(el);

  return {
    rect: el.getBoundingClientRect(),
    section,
    focus,
    productId,
    label: el.getAttribute('data-admin-label') || 'Editable Section',
    hint: el.getAttribute('data-admin-hint') || 'Click to quick-edit',
    fontInfo,
    colorHex,
    index: index >= 0 ? index : 0,
    element: el,
  };
}

function compressImageToDataUrl(
  file: File,
  maxDimension: number,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file could not be decoded as an image.'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function isEditableInputFocused(): boolean {
  const active = document.activeElement;
  if (!active) return false;
  const tag = active.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || (active as HTMLElement).isContentEditable;
}

const INPUT_CLASS =
  'w-full px-3 py-2 text-[13px] bg-[#FFFFFF] dark:bg-[#11100E] border border-[#D9CFC0] dark:border-[#34302A] text-[#141311] dark:text-[#F5EFE4] placeholder:text-[#8A7F6E] dark:placeholder:text-[#7E7669] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667] transition-colors';

const LABEL_CLASS =
  'block text-[11px] uppercase tracking-[0.12em] font-semibold text-[#686054] dark:text-[#BCAE95] mb-1.5';

export const AdminCursorOverlay: React.FC<AdminCursorOverlayProps> = ({
  active,
  theme,
  products,
  siteContent,
  canUndo,
  onSaveProducts,
  onSaveSiteContent,
  onUndo,
  onToggleTheme,
  onExit,
  onOpenConsole,
}) => {
  const [hovered, setHovered] = useState<InspectedTarget | null>(null);
  const [pinned, setPinned] = useState<InspectedTarget | null>(null);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null);
  const [targetCount, setTargetCount] = useState<number>(0);
  const [showOutlines, setShowOutlines] = useState<boolean>(false);
  const [outlines, setOutlines] = useState<OutlineBox[]>([]);
  const [statusNote, setStatusNote] = useState<string>('');
  const [uploadError, setUploadError] = useState<string>('');
  const [isCompressing, setIsCompressing] = useState<boolean>(false);

  // Draft state inside Quick-Edit Panel so multi-character typing doesn't spam undo history
  const [productDraft, setProductDraft] = useState<Product | null>(null);
  const [sizesInput, setSizesInput] = useState<string>('');
  const [siteDraft, setSiteDraft] = useState<SiteContent>(siteContent);

  const hoveredElRef = useRef<HTMLElement | null>(null);
  const pinnedElRef = useRef<HTMLElement | null>(null);
  const statusTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const flashStatus = useCallback((message: string) => {
    setStatusNote(message);
    if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
    statusTimerRef.current = window.setTimeout(() => {
      setStatusNote('');
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
    };
  }, []);

  // Refresh drafts whenever the pinned element or source data changes
  useEffect(() => {
    setUploadError('');
    if (!pinned) {
      setProductDraft(null);
      return;
    }
    setSiteDraft(siteContent);
    if (pinned.focus === 'product' && pinned.productId) {
      const found = products.find((p) => p.id === pinned.productId) || null;
      setProductDraft(found ? { ...found, sizes: [...found.sizes] } : null);
      setSizesInput(found ? found.sizes.join(', ') : '');
    } else {
      setProductDraft(null);
    }
  }, [pinned, products, siteContent]);

  const measureAllOutlines = useCallback(() => {
    const nodes = getAllInspectableNodes();
    setTargetCount(nodes.length);
    if (!showOutlines) {
      setOutlines([]);
      return;
    }
    const pinnedEl = pinnedElRef.current;
    setOutlines(
      nodes.map((el, index) => ({
        rect: el.getBoundingClientRect(),
        index: index + 1,
        label: el.getAttribute('data-admin-label') || 'Editable Area',
        isPinned: pinnedEl === el,
      }))
    );
  }, [showOutlines]);

  const pinElement = useCallback(
    (el: HTMLElement, scrollIntoView = false) => {
      const nodes = getAllInspectableNodes();
      pinnedElRef.current = el;
      const info = buildTargetInfo(el, nodes);
      setPinned(info);
      setTargetCount(nodes.length);

      if (scrollIntoView) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.setTimeout(() => {
          if (document.body.contains(el)) {
            const refreshedNodes = getAllInspectableNodes();
            setPinned(buildTargetInfo(el, refreshedNodes));
            if (showOutlines) measureAllOutlines();
          }
        }, 320);
      }
    },
    [measureAllOutlines, showOutlines]
  );

  const stepTarget = useCallback(
    (delta: number) => {
      const nodes = getAllInspectableNodes();
      if (nodes.length === 0) return;

      const currentIdx = pinnedElRef.current ? nodes.indexOf(pinnedElRef.current) : -1;
      const nextIdx =
        currentIdx === -1
          ? delta > 0
            ? 0
            : nodes.length - 1
          : (currentIdx + delta + nodes.length) % nodes.length;

      pinElement(nodes[nextIdx], true);
    },
    [pinElement]
  );

  const closePanel = useCallback(() => {
    pinnedElRef.current = null;
    setPinned(null);
    setUploadError('');
  }, []);

  // Re-measure outlines when toggled, pinned changes, or content changes
  useEffect(() => {
    if (!active) return;
    const id = window.requestAnimationFrame(measureAllOutlines);
    return () => window.cancelAnimationFrame(id);
  }, [active, showOutlines, pinned, products, siteContent, measureAllOutlines]);

  // Core pointer, click, scroll, resize & keyboard lifecycle
  useEffect(() => {
    if (!active) {
      setHovered(null);
      setPinned(null);
      setPointerPos(null);
      setOutlines([]);
      setShowOutlines(false);
      hoveredElRef.current = null;
      pinnedElRef.current = null;
      document.body.style.cursor = '';
      return;
    }

    document.body.style.cursor = 'crosshair';
    const initialNodes = getAllInspectableNodes();
    setTargetCount(initialNodes.length);

    let rafId = 0;

    const refreshRects = () => {
      rafId = 0;
      const nodes = getAllInspectableNodes();
      setTargetCount(nodes.length);

      if (hoveredElRef.current && document.body.contains(hoveredElRef.current)) {
        setHovered(buildTargetInfo(hoveredElRef.current, nodes));
      } else {
        setHovered(null);
      }

      if (pinnedElRef.current && document.body.contains(pinnedElRef.current)) {
        setPinned(buildTargetInfo(pinnedElRef.current, nodes));
      }

      if (showOutlines) {
        const pinnedEl = pinnedElRef.current;
        setOutlines(
          nodes.map((el, index) => ({
            rect: el.getBoundingClientRect(),
            index: index + 1,
            label: el.getAttribute('data-admin-label') || 'Editable Area',
            isPinned: pinnedEl === el,
          }))
        );
      }
    };

    const scheduleRefresh = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(refreshRects);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      setPointerPos({ x: e.clientX, y: e.clientY });
      const targetEl = resolveTargetElement(e.target);
      if (!targetEl) {
        hoveredElRef.current = null;
        setHovered(null);
        return;
      }
      hoveredElRef.current = targetEl;
      setHovered(buildTargetInfo(targetEl));
    };

    const handleClickCapture = (e: MouseEvent) => {
      const targetEl = resolveTargetElement(e.target);
      if (!targetEl) return;

      e.preventDefault();
      e.stopPropagation();

      const info = buildTargetInfo(targetEl);
      if (e.shiftKey) {
        onOpenConsole(info.section, info.productId);
        return;
      }

      pinElement(targetEl, false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (pinnedElRef.current) {
          closePanel();
        } else {
          onExit();
        }
        return;
      }

      if (isEditableInputFocused()) return;

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        stepTarget(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        stepTarget(-1);
      }
    };

    document.addEventListener('pointermove', handlePointerMove, true);
    document.addEventListener('click', handleClickCapture, true);
    window.addEventListener('scroll', scheduleRefresh, { passive: true, capture: true });
    window.addEventListener('resize', scheduleRefresh, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.body.style.cursor = '';
      document.removeEventListener('pointermove', handlePointerMove, true);
      document.removeEventListener('click', handleClickCapture, true);
      window.removeEventListener('scroll', scheduleRefresh, true);
      window.removeEventListener('resize', scheduleRefresh);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [active, closePanel, onExit, onOpenConsole, pinElement, showOutlines, stepTarget]);

  const handleSaveProductDraft = () => {
    if (!productDraft) return;
    const parsedSizes = sizesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const updated: Product = {
      ...productDraft,
      name: productDraft.name.trim() || 'Untitled Piece',
      priceNgn: Math.max(0, Math.round(Number(productDraft.priceNgn) || 0)),
      sizes: parsedSizes.length > 0 ? parsedSizes : ['One Size'],
      sku: productDraft.sku.trim() || 'MA-000',
      colorName: productDraft.colorName.trim() || 'Signature Finish',
    };

    onSaveProducts(products.map((p) => (p.id === updated.id ? updated : p)));
    flashStatus(`Saved "${updated.name}"`);
  };

  const handleDuplicateProduct = () => {
    if (!productDraft) return;
    const newId = `ma-${Date.now()}`;
    const copy: Product = {
      ...productDraft,
      id: newId,
      name: `${productDraft.name} (Copy)`,
      sku: `${productDraft.sku}-C`,
      isFeatured: false,
    };
    onSaveProducts([copy, ...products]);
    flashStatus(`Duplicated "${productDraft.name}"`);
  };

  const handleSaveSiteDraft = (label: string) => {
    onSaveSiteContent({
      ...siteDraft,
      brandName: siteDraft.brandName.trim() || 'MONTU ALLURE',
    });
    flashStatus(`Saved ${label}`);
  };

  const handleProductPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !productDraft) return;
    setUploadError('');
    setIsCompressing(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, 760, 0.82);
      setProductDraft({ ...productDraft, imageUrl: dataUrl });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setIsCompressing(false);
      e.target.value = '';
    }
  };

  const handleHeroPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setIsCompressing(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, 1400, 0.82);
      setSiteDraft({ ...siteDraft, heroImageUrl: dataUrl });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Hero photo upload failed.');
    } finally {
      setIsCompressing(false);
      e.target.value = '';
    }
  };

  const handleMetricChange = (index: number, field: keyof AboutMetric, value: string) => {
    const current = siteDraft.aboutMetrics.slice(0, 4);
    while (current.length < 4) {
      current.push({ value: '', label: '', description: '' });
    }
    const updated = current.map((metric, idx) =>
      idx === index ? { ...metric, [field]: value } : metric
    );
    setSiteDraft({ ...siteDraft, aboutMetrics: updated });
  };

  const handleTriggerUndo = () => {
    if (!canUndo) return;
    onUndo();
    flashStatus('Undid last quick edit');
  };

  const activeSpotlightProduct = useMemo(() => {
    return products.find((p) => p.id === siteDraft.spotlightProductId) || null;
  }, [products, siteDraft.spotlightProductId]);

  const switchPanelToProduct = (productId: string) => {
    const matchingCard = Array.from(
      document.querySelectorAll<HTMLElement>('[data-admin-product-id]')
    ).find((el) => el.getAttribute('data-admin-product-id') === productId);

    if (matchingCard) {
      pinElement(matchingCard, true);
      return;
    }

    // Fallback: open full product editor in console if card is currently filtered out
    onOpenConsole('products', productId);
  };

  if (!active) return null;

  const isDark = theme === 'dark';
  const bracketColor = isDark ? 'border-[#F5EFE4]' : 'border-[#141311]';

  // Cursor tooltip clamped cleanly inside viewport
  const tooltipWidth = 264;
  const clampedX =
    pointerPos !== null
      ? Math.min(Math.max(12, pointerPos.x + 18), window.innerWidth - tooltipWidth - 12)
      : 16;
  const clampedY =
    pointerPos !== null
      ? pointerPos.y + 92 > window.innerHeight
        ? Math.max(12, pointerPos.y - 84)
        : pointerPos.y + 18
      : 16;

  const showHoverFrame =
    hovered && (!pinned || hovered.element !== pinned.element);

  return (
    <>
      {/* Optional X-Ray Outlines over all editable areas */}
      {showOutlines &&
        outlines.map((box) => (
          <div
            key={`${box.index}-${box.label}`}
            aria-hidden="true"
            data-admin-ignore="true"
            className="fixed z-[53] pointer-events-none"
            style={{
              top: 0,
              left: 0,
              width: Math.max(0, box.rect.width),
              height: Math.max(0, box.rect.height),
              transform: `translate3d(${box.rect.left}px, ${box.rect.top}px, 0)`,
              border: box.isPinned
                ? '2px solid #C6A667'
                : '1px dashed rgba(198, 166, 103, 0.75)',
              backgroundColor: box.isPinned
                ? 'rgba(198, 166, 103, 0.08)'
                : 'rgba(198, 166, 103, 0.025)',
            }}
          >
            <span className="absolute top-0 left-0 bg-[#141311]/90 text-[#DFCCA2] px-1.5 py-0.5 text-[9.5px] font-semibold tabular-nums leading-none">
              {String(box.index).padStart(2, '0')}
            </span>
          </div>
        ))}

      {/* Hover Precision Highlight Frame */}
      {showHoverFrame && hovered && (
        <div
          aria-hidden="true"
          data-admin-ignore="true"
          className="fixed z-[54] pointer-events-none transition-[transform,width,height] duration-75 ease-out"
          style={{
            top: 0,
            left: 0,
            width: Math.max(0, hovered.rect.width),
            height: Math.max(0, hovered.rect.height),
            transform: `translate3d(${hovered.rect.left}px, ${hovered.rect.top}px, 0)`,
            border: '1.5px solid #C6A667',
            backgroundColor: 'rgba(198, 166, 103, 0.07)',
          }}
        >
          <span className={`absolute -top-[2px] -left-[2px] w-2.5 h-2.5 border-t-2 border-l-2 ${bracketColor}`} />
          <span className={`absolute -top-[2px] -right-[2px] w-2.5 h-2.5 border-t-2 border-r-2 ${bracketColor}`} />
          <span className={`absolute -bottom-[2px] -left-[2px] w-2.5 h-2.5 border-b-2 border-l-2 ${bracketColor}`} />
          <span className={`absolute -bottom-[2px] -right-[2px] w-2.5 h-2.5 border-b-2 border-r-2 ${bracketColor}`} />

          <div
            className="absolute left-0 flex items-center gap-1.5 bg-[#141311] text-[#FAF7F2] px-2.5 py-1 text-[10.5px] font-medium tracking-[0.04em] shadow-md whitespace-nowrap max-w-[90vw] truncate"
            style={{ top: hovered.rect.top > 32 ? -26 : 6 }}
          >
            <span className="text-[#DFCCA2]">{hovered.label}</span>
            <span aria-hidden="true" className="text-[#6F6658]">·</span>
            <span className="text-[#C8BFAF] tabular-nums">
              {Math.round(hovered.rect.width)}×{Math.round(hovered.rect.height)}px
            </span>
          </div>
        </div>
      )}

      {/* Pinned / Selected Element Ring */}
      {pinned && (
        <div
          aria-hidden="true"
          data-admin-ignore="true"
          className="fixed z-[55] pointer-events-none transition-[transform,width,height] duration-100 ease-out"
          style={{
            top: 0,
            left: 0,
            width: Math.max(0, pinned.rect.width),
            height: Math.max(0, pinned.rect.height),
            transform: `translate3d(${pinned.rect.left}px, ${pinned.rect.top}px, 0)`,
            border: '2px solid #C6A667',
            boxShadow: isDark
              ? '0 0 0 1px rgba(245, 239, 228, 0.35), inset 0 0 0 1px rgba(198, 166, 103, 0.35)'
              : '0 0 0 1px rgba(20, 19, 17, 0.4), inset 0 0 0 1px rgba(198, 166, 103, 0.35)',
            backgroundColor: 'rgba(198, 166, 103, 0.08)',
          }}
        >
          <span className={`absolute -top-[3px] -left-[3px] w-3.5 h-3.5 border-t-[3px] border-l-[3px] ${bracketColor}`} />
          <span className={`absolute -top-[3px] -right-[3px] w-3.5 h-3.5 border-t-[3px] border-r-[3px] ${bracketColor}`} />
          <span className={`absolute -bottom-[3px] -left-[3px] w-3.5 h-3.5 border-b-[3px] border-l-[3px] ${bracketColor}`} />
          <span className={`absolute -bottom-[3px] -right-[3px] w-3.5 h-3.5 border-b-[3px] border-r-[3px] ${bracketColor}`} />

          <div
            className="absolute left-0 flex items-center gap-2 bg-[#C6A667] text-[#141311] px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.04em] shadow-md whitespace-nowrap max-w-[90vw] truncate"
            style={{ top: pinned.rect.top > 34 ? -28 : 6 }}
          >
            <span>Selected</span>
            <span aria-hidden="true" className="opacity-50">·</span>
            <span className="truncate">{pinned.label}</span>
          </div>
        </div>
      )}

      {/* Desktop Precision Cursor Follower Tooltip */}
      {pointerPos && hovered && (
        <div
          aria-hidden="true"
          data-admin-ignore="true"
          className="hidden md:block fixed top-0 left-0 z-[56] pointer-events-none w-[264px] bg-[#FAF7F2]/96 dark:bg-[#141311]/96 text-[#141311] dark:text-[#FAF7F2] border border-[#C6A667] px-3 py-2.5 shadow-xl"
          style={{
            transform: `translate3d(${clampedX}px, ${clampedY}px, 0)`,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold text-[#8A6A2E] dark:text-[#DFCCA2] truncate">
              {hovered.label}
            </p>
            <span className="text-[10px] tabular-nums text-[#686054] dark:text-[#BCAE95] shrink-0">
              {String(hovered.index + 1).padStart(2, '0')}/{String(targetCount).padStart(2, '0')}
            </span>
          </div>

          <div className="mt-1 flex items-center gap-2 text-[10px] text-[#3F3A32] dark:text-[#CFC6B6]">
            <span className="tabular-nums">
              {Math.round(hovered.rect.width)}×{Math.round(hovered.rect.height)}px
            </span>
            <span aria-hidden="true" className="opacity-40">·</span>
            <span className="truncate">{hovered.fontInfo}</span>
            <span
              className="w-2.5 h-2.5 border border-black/20 dark:border-white/25 shrink-0 ml-auto"
              style={{ backgroundColor: hovered.colorHex }}
            />
          </div>

          <p className="mt-1.5 pt-1.5 border-t border-[#E5DCCB] dark:border-[#2C2822] text-[10px] text-[#686054] dark:text-[#A99F8F] leading-snug">
            Click to quick-edit · Shift+Click for Console
          </p>
        </div>
      )}

      {/* Live Quick-Edit Panel (desktop right drawer, mobile bottom sheet) */}
      {pinned && (
        <aside
          data-admin-ignore="true"
          role="dialog"
          aria-label={`Quick-edit ${pinned.label}`}
          className="fixed z-[65] inset-x-0 bottom-[62px] max-h-[62vh] md:inset-x-auto md:bottom-[76px] md:right-5 md:top-5 md:max-h-none md:w-[376px] flex flex-col bg-[#FAF7F2] dark:bg-[#161411] text-[#24211D] dark:text-[#EAE2D3] border border-[#D9CFC0] dark:border-[#34302A] shadow-2xl"
        >
          {/* Panel Header */}
          <div className="px-4 py-3.5 border-b border-[#E5DCCB] dark:border-[#2C2822] flex items-start justify-between gap-3 shrink-0 bg-[#F3EDE2] dark:bg-[#1C1915]">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.16em] font-semibold text-[#8A6A2E] dark:text-[#DFCCA2]">
                Quick-Edit · {String(pinned.index + 1).padStart(2, '0')} of {targetCount}
              </p>
              <h3 className="mt-0.5 font-serif text-[20px] font-medium leading-tight text-[#141311] dark:text-[#F5EFE4] truncate">
                {pinned.label}
              </h3>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => stepTarget(-1)}
                aria-label="Previous editable area"
                title="Previous (←)"
                className="w-7 h-7 inline-flex items-center justify-center border border-[#D9CFC0] dark:border-[#34302A] text-[#3F3A32] dark:text-[#CFC6B6] hover:border-[#141311] dark:hover:border-[#C6A667] cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => stepTarget(1)}
                aria-label="Next editable area"
                title="Next (→)"
                className="w-7 h-7 inline-flex items-center justify-center border border-[#D9CFC0] dark:border-[#34302A] text-[#3F3A32] dark:text-[#CFC6B6] hover:border-[#141311] dark:hover:border-[#C6A667] cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={closePanel}
                aria-label="Close quick-edit panel"
                className="w-7 h-7 inline-flex items-center justify-center border border-[#D9CFC0] dark:border-[#34302A] text-[#3F3A32] dark:text-[#CFC6B6] hover:border-[#141311] dark:hover:border-[#C6A667] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Panel Body */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {uploadError && (
              <p className="text-[12px] text-[#9A2D24] dark:text-[#F4A29A] bg-[#FCEEEA] dark:bg-[#2F1A18] border border-[#E5B8B1] dark:border-[#5D2C28] px-3 py-2">
                {uploadError}
              </p>
            )}

            {/* PRODUCT EDITOR */}
            {pinned.focus === 'product' && productDraft && (
              <>
                <div className="flex items-center gap-3 pb-3 border-b border-[#E5DCCB] dark:border-[#2C2822]">
                  {productDraft.imageUrl ? (
                    <img
                      src={productDraft.imageUrl}
                      alt={productDraft.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-20 object-cover border border-[#D9CFC0] dark:border-[#34302A] shrink-0 bg-[#EBE3D6] dark:bg-[#211E1A]"
                    />
                  ) : (
                    <div
                      className="w-16 h-20 border border-[#D9CFC0] dark:border-[#34302A] shrink-0 flex items-center justify-center text-[10px] text-[#FAF7F2] font-medium text-center px-1"
                      style={{ backgroundColor: productDraft.colorHex || '#141311' }}
                    >
                      Atelier SVG
                    </div>
                  )}

                  <div className="flex-1 min-w-0 space-y-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleProductPhotoUpload}
                      className="hidden"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        disabled={isCompressing}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11.5px] font-semibold bg-[#141311] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311] hover:opacity-90 cursor-pointer disabled:opacity-50"
                      >
                        <Upload className="w-3 h-3" />
                        {isCompressing ? 'Resizing...' : 'Upload Photo'}
                      </button>
                      {productDraft.imageUrl && (
                        <button
                          type="button"
                          onClick={() => setProductDraft({ ...productDraft, imageUrl: '' })}
                          className="inline-flex items-center gap-1 px-2 py-1.5 text-[11.5px] border border-[#D9CFC0] dark:border-[#34302A] text-[#686054] dark:text-[#CFC6B6] hover:border-[#9A2D24] hover:text-[#9A2D24] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          Remove
                        </button>
                      )}
                    </div>
                    <input
                      type="url"
                      value={productDraft.imageUrl || ''}
                      onChange={(e) => setProductDraft({ ...productDraft, imageUrl: e.target.value })}
                      placeholder="Or paste photo URL..."
                      className="w-full px-2.5 py-1.5 text-[11.5px] bg-[#FFFFFF] dark:bg-[#11100E] border border-[#D9CFC0] dark:border-[#34302A] text-[#141311] dark:text-[#F5EFE4] focus:outline-none focus:border-[#C6A667]"
                    />
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>Product Name</label>
                  <input
                    type="text"
                    value={productDraft.name}
                    onChange={(e) => setProductDraft({ ...productDraft, name: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={LABEL_CLASS}>Price (₦)</label>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={productDraft.priceNgn}
                      onChange={(e) =>
                        setProductDraft({
                          ...productDraft,
                          priceNgn: Number(e.target.value) || 0,
                        })
                      }
                      className={`${INPUT_CLASS} tabular-nums font-semibold`}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>SKU</label>
                    <input
                      type="text"
                      value={productDraft.sku}
                      onChange={(e) => setProductDraft({ ...productDraft, sku: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={LABEL_CLASS}>Category</label>
                    <select
                      value={productDraft.category}
                      onChange={(e) =>
                        setProductDraft({
                          ...productDraft,
                          category: e.target.value as CategoryId,
                        })
                      }
                      className={INPUT_CLASS}
                    >
                      {(Object.keys(CATEGORY_LABELS) as CategoryId[]).map((cat) => (
                        <option key={cat} value={cat}>
                          {CATEGORY_LABELS[cat]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Colour Name</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        aria-label="Pick product colour swatch"
                        value={productDraft.colorHex || '#141311'}
                        onChange={(e) =>
                          setProductDraft({ ...productDraft, colorHex: e.target.value })
                        }
                        className="w-8 h-[34px] border border-[#D9CFC0] dark:border-[#34302A] bg-transparent cursor-pointer shrink-0"
                      />
                      <input
                        type="text"
                        value={productDraft.colorName}
                        onChange={(e) =>
                          setProductDraft({ ...productDraft, colorName: e.target.value })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>Sizes (comma-separated)</label>
                  <input
                    type="text"
                    value={sizesInput}
                    onChange={(e) => setSizesInput(e.target.value)}
                    placeholder="e.g. 41, 42, 43, 44"
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <label className="flex items-center gap-1.5 text-[12px] text-[#24211D] dark:text-[#EAE2D3] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productDraft.inStock}
                      onChange={(e) =>
                        setProductDraft({ ...productDraft, inStock: e.target.checked })
                      }
                      className="accent-[#8A6A2E] dark:accent-[#C6A667]"
                    />
                    In Stock
                  </label>
                  <label className="flex items-center gap-1.5 text-[12px] text-[#24211D] dark:text-[#EAE2D3] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productDraft.isFeatured}
                      onChange={(e) =>
                        setProductDraft({ ...productDraft, isFeatured: e.target.checked })
                      }
                      className="accent-[#8A6A2E] dark:accent-[#C6A667]"
                    />
                    Featured
                  </label>
                  <label className="flex items-center gap-1.5 text-[12px] text-[#24211D] dark:text-[#EAE2D3] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productDraft.isNewArrival}
                      onChange={(e) =>
                        setProductDraft({ ...productDraft, isNewArrival: e.target.checked })
                      }
                      className="accent-[#8A6A2E] dark:accent-[#C6A667]"
                    />
                    New
                  </label>
                </div>

                <div>
                  <label className={LABEL_CLASS}>Description</label>
                  <textarea
                    rows={3}
                    value={productDraft.description}
                    onChange={(e) =>
                      setProductDraft({ ...productDraft, description: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className={LABEL_CLASS}>Craftsmanship Note</label>
                  <input
                    type="text"
                    value={productDraft.craftsmanshipNote}
                    onChange={(e) =>
                      setProductDraft({
                        ...productDraft,
                        craftsmanshipNote: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleDuplicateProduct}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11.5px] font-medium border border-[#D9CFC0] dark:border-[#34302A] text-[#3F3A32] dark:text-[#CFC6B6] hover:border-[#141311] dark:hover:border-[#C6A667] cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    Duplicate Piece
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenConsole('products', productDraft.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11.5px] font-medium border border-[#D9CFC0] dark:border-[#34302A] text-[#3F3A32] dark:text-[#CFC6B6] hover:border-[#141311] dark:hover:border-[#C6A667] cursor-pointer"
                  >
                    <ExternalLink className="w-3 h-3" />
                    Full Editor
                  </button>
                </div>
              </>
            )}

            {/* HERO EDITOR */}
            {pinned.focus === 'hero' && (
              <>
                <div className="space-y-2 pb-3 border-b border-[#E5DCCB] dark:border-[#2C2822]">
                  {siteDraft.heroImageUrl && (
                    <img
                      src={siteDraft.heroImageUrl}
                      alt="Hero banner preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-32 object-cover border border-[#D9CFC0] dark:border-[#34302A]"
                    />
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleHeroPhotoUpload}
                    className="hidden"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isCompressing}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11.5px] font-semibold bg-[#141311] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311] cursor-pointer disabled:opacity-50"
                    >
                      <Upload className="w-3 h-3" />
                      {isCompressing ? 'Resizing...' : 'Replace Banner Photo'}
                    </button>
                  </div>
                  <input
                    type="url"
                    value={siteDraft.heroImageUrl}
                    onChange={(e) => setSiteDraft({ ...siteDraft, heroImageUrl: e.target.value })}
                    placeholder="Or paste image URL..."
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className={LABEL_CLASS}>Hero Kicker</label>
                  <input
                    type="text"
                    value={siteDraft.heroKicker}
                    onChange={(e) => setSiteDraft({ ...siteDraft, heroKicker: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className={LABEL_CLASS}>Headline</label>
                  <textarea
                    rows={2}
                    value={siteDraft.heroHeadline}
                    onChange={(e) => setSiteDraft({ ...siteDraft, heroHeadline: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className={LABEL_CLASS}>Subtitle</label>
                  <textarea
                    rows={3}
                    value={siteDraft.heroSubtitle}
                    onChange={(e) => setSiteDraft({ ...siteDraft, heroSubtitle: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className={LABEL_CLASS}>Primary Button Label</label>
                  <input
                    type="text"
                    value={siteDraft.heroPrimaryCta}
                    onChange={(e) =>
                      setSiteDraft({ ...siteDraft, heroPrimaryCta: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </>
            )}

            {/* SIGNATURE EDIT HEADING */}
            {pinned.focus === 'featured-heading' && (
              <>
                <div>
                  <label className={LABEL_CLASS}>Section Kicker</label>
                  <input
                    type="text"
                    value={siteDraft.featuredKicker}
                    onChange={(e) =>
                      setSiteDraft({ ...siteDraft, featuredKicker: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Section Heading</label>
                  <input
                    type="text"
                    value={siteDraft.featuredHeading}
                    onChange={(e) =>
                      setSiteDraft({ ...siteDraft, featuredHeading: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </>
            )}

            {/* SPOTLIGHT SELECTOR */}
            {pinned.focus === 'spotlight' && (
              <>
                <div>
                  <label className={LABEL_CLASS}>Featured Spotlight Piece</label>
                  <select
                    value={siteDraft.spotlightProductId}
                    onChange={(e) =>
                      setSiteDraft({ ...siteDraft, spotlightProductId: e.target.value })
                    }
                    className={INPUT_CLASS}
                  >
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} — {formatNaira(product.priceNgn)}
                      </option>
                    ))}
                  </select>
                </div>

                {activeSpotlightProduct && (
                  <div className="p-3 bg-[#F3EDE2] dark:bg-[#1C1915] border border-[#E5DCCB] dark:border-[#2C2822] space-y-2">
                    <p className="text-[12.5px] font-semibold text-[#141311] dark:text-[#F5EFE4]">
                      {activeSpotlightProduct.name}
                    </p>
                    <p className="text-[12px] text-[#686054] dark:text-[#BCAE95] tabular-nums">
                      {CATEGORY_LABELS[activeSpotlightProduct.category]} ·{' '}
                      {formatNaira(activeSpotlightProduct.priceNgn)}
                    </p>
                    <button
                      type="button"
                      onClick={() => switchPanelToProduct(activeSpotlightProduct.id)}
                      className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#8A6A2E] dark:text-[#DFCCA2] hover:underline cursor-pointer"
                    >
                      Edit this piece’s price &amp; details
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </>
            )}

            {/* SHOP HEADING */}
            {pinned.focus === 'shop-heading' && (
              <>
                <div>
                  <label className={LABEL_CLASS}>Catalogue Kicker</label>
                  <input
                    type="text"
                    value={siteDraft.shopKicker}
                    onChange={(e) => setSiteDraft({ ...siteDraft, shopKicker: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Catalogue Heading</label>
                  <input
                    type="text"
                    value={siteDraft.shopHeading}
                    onChange={(e) => setSiteDraft({ ...siteDraft, shopHeading: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
              </>
            )}

            {/* ABOUT STORY */}
            {pinned.focus === 'about-story' && (
              <>
                <div>
                  <label className={LABEL_CLASS}>About Kicker</label>
                  <input
                    type="text"
                    value={siteDraft.aboutKicker}
                    onChange={(e) => setSiteDraft({ ...siteDraft, aboutKicker: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>About Heading</label>
                  <input
                    type="text"
                    value={siteDraft.aboutHeading}
                    onChange={(e) => setSiteDraft({ ...siteDraft, aboutHeading: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Story Paragraph 1</label>
                  <textarea
                    rows={3}
                    value={siteDraft.aboutParagraph1}
                    onChange={(e) =>
                      setSiteDraft({ ...siteDraft, aboutParagraph1: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Story Paragraph 2</label>
                  <textarea
                    rows={3}
                    value={siteDraft.aboutParagraph2}
                    onChange={(e) =>
                      setSiteDraft({ ...siteDraft, aboutParagraph2: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </>
            )}

            {/* ABOUT PROOF METRICS */}
            {pinned.focus === 'about-metrics' && (
              <div className="space-y-4">
                {siteDraft.aboutMetrics.slice(0, 4).map((metric, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-[#F3EDE2] dark:bg-[#1C1915] border border-[#E5DCCB] dark:border-[#2C2822] space-y-2"
                  >
                    <p className="text-[10.5px] uppercase tracking-[0.14em] font-semibold text-[#8A6A2E] dark:text-[#DFCCA2]">
                      Figure {idx + 1}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={metric.value}
                        onChange={(e) => handleMetricChange(idx, 'value', e.target.value)}
                        placeholder="Value (e.g. 24 hrs)"
                        className={INPUT_CLASS}
                      />
                      <input
                        type="text"
                        value={metric.label}
                        onChange={(e) => handleMetricChange(idx, 'label', e.target.value)}
                        placeholder="Label"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <input
                      type="text"
                      value={metric.description}
                      onChange={(e) => handleMetricChange(idx, 'description', e.target.value)}
                      placeholder="Short explanation"
                      className={INPUT_CLASS}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* BRAND & CONTACT */}
            {(pinned.focus === 'brand' || pinned.focus === 'contact') && (
              <>
                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className={LABEL_CLASS}>Brand Name</label>
                    <input
                      type="text"
                      value={siteDraft.brandName}
                      onChange={(e) => setSiteDraft({ ...siteDraft, brandName: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Tagline</label>
                    <input
                      type="text"
                      value={siteDraft.tagline}
                      onChange={(e) => setSiteDraft({ ...siteDraft, tagline: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={LABEL_CLASS}>WhatsApp Display</label>
                    <input
                      type="text"
                      value={siteDraft.whatsappDisplay}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, whatsappDisplay: e.target.value })
                      }
                      className={`${INPUT_CLASS} tabular-nums`}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>WhatsApp Digits</label>
                    <input
                      type="text"
                      value={siteDraft.whatsappIntl}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, whatsappIntl: e.target.value })
                      }
                      placeholder="2349029165250"
                      className={`${INPUT_CLASS} tabular-nums`}
                    />
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>Boutique Email</label>
                  <input
                    type="email"
                    value={siteDraft.email}
                    onChange={(e) => setSiteDraft({ ...siteDraft, email: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className={LABEL_CLASS}>Showroom Address</label>
                  <input
                    type="text"
                    value={siteDraft.address}
                    onChange={(e) => setSiteDraft({ ...siteDraft, address: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className={LABEL_CLASS}>Opening Hours</label>
                  <input
                    type="text"
                    value={siteDraft.openingHours}
                    onChange={(e) =>
                      setSiteDraft({ ...siteDraft, openingHours: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className={LABEL_CLASS}>Footer Bio</label>
                  <textarea
                    rows={3}
                    value={siteDraft.footerAbout}
                    onChange={(e) =>
                      setSiteDraft({ ...siteDraft, footerAbout: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </>
            )}

            {/* Element Styling Summary Footer inside Body */}
            <div className="pt-3 border-t border-[#E5DCCB] dark:border-[#2C2822] flex items-center justify-between text-[11px] text-[#686054] dark:text-[#A99F8F]">
              <span className="tabular-nums">
                {Math.round(pinned.rect.width)}×{Math.round(pinned.rect.height)}px ·{' '}
                {pinned.fontInfo}
              </span>
              <button
                type="button"
                onClick={() => onOpenConsole(pinned.section, pinned.productId)}
                className="inline-flex items-center gap-1 text-[#8A6A2E] dark:text-[#DFCCA2] hover:underline cursor-pointer shrink-0"
              >
                Full Console
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Panel Action Footer */}
          <div className="px-4 py-3 border-t border-[#E5DCCB] dark:border-[#2C2822] bg-[#F3EDE2] dark:bg-[#1C1915] flex items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSiteDraft(siteContent);
                if (pinned.focus === 'product' && pinned.productId) {
                  const found = products.find((p) => p.id === pinned.productId) || null;
                  setProductDraft(found ? { ...found, sizes: [...found.sizes] } : null);
                  setSizesInput(found ? found.sizes.join(', ') : '');
                }
                flashStatus('Reverted unsaved changes');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium border border-[#D9CFC0] dark:border-[#34302A] text-[#3F3A32] dark:text-[#CFC6B6] hover:border-[#141311] dark:hover:border-[#C6A667] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={() => {
                if (pinned.focus === 'product') {
                  handleSaveProductDraft();
                } else {
                  handleSaveSiteDraft(pinned.label);
                }
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#141311] dark:bg-[#C6A667] hover:bg-[#2A2621] dark:hover:bg-[#D4B67B] text-[#FAF7F2] dark:text-[#141311] px-4 py-2 text-[12px] font-semibold tracking-[0.04em] cursor-pointer transition-colors whitespace-nowrap"
            >
              <Check className="w-3.5 h-3.5" />
              Apply Changes
            </button>
          </div>
        </aside>
      )}

      {/* Compact Floating Admin Cursor Control Dock */}
      <div
        data-admin-ignore="true"
        role="region"
        aria-label="Admin cursor controls"
        className="fixed bottom-3 left-1/2 -translate-x-1/2 z-[60] max-w-[96vw] bg-[#FAF7F2]/96 dark:bg-[#141311]/96 text-[#141311] dark:text-[#FAF7F2] border border-[#C6A667] shadow-2xl px-2.5 sm:px-4 py-2 flex items-center gap-1.5 sm:gap-2.5 overflow-x-auto"
      >
        <div className="flex items-center gap-1.5 shrink-0 pr-1.5 border-r border-[#E5DCCB] dark:border-[#2E2A23]">
          <Crosshair className="w-3.5 h-3.5 text-[#8A6A2E] dark:text-[#DFCCA2]" />
          <span className="text-[11.5px] font-semibold tracking-[0.04em] whitespace-nowrap">
            Admin Cursor
          </span>
          <span className="hidden lg:inline text-[11px] text-[#686054] dark:text-[#BCAE95] tabular-nums whitespace-nowrap">
            {targetCount} areas
          </span>
        </div>

        {statusNote ? (
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-[#8A6A2E] dark:text-[#DFCCA2] px-1.5 whitespace-nowrap shrink-0">
            <Check className="w-3 h-3" />
            {statusNote}
          </span>
        ) : (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => stepTarget(-1)}
              aria-label="Select previous editable area"
              title="Previous area (←)"
              className="w-7 h-7 inline-flex items-center justify-center border border-[#D9CFC0] dark:border-[#34302A] hover:border-[#141311] dark:hover:border-[#DFCCA2] text-[#3F3A32] dark:text-[#EDE6D8] cursor-pointer transition-colors shrink-0"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => stepTarget(1)}
              aria-label="Select next editable area"
              title="Next area (→)"
              className="w-7 h-7 inline-flex items-center justify-center border border-[#D9CFC0] dark:border-[#34302A] hover:border-[#141311] dark:hover:border-[#DFCCA2] text-[#3F3A32] dark:text-[#EDE6D8] cursor-pointer transition-colors shrink-0"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowOutlines((prev) => !prev)}
          aria-pressed={showOutlines}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap cursor-pointer transition-colors border shrink-0 ${
            showOutlines
              ? 'bg-[#141311] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311] border-[#141311] dark:border-[#C6A667]'
              : 'border-[#D9CFC0] dark:border-[#34302A] text-[#3F3A32] dark:text-[#EDE6D8] hover:border-[#141311] dark:hover:border-[#DFCCA2]'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Outlines</span>
        </button>

        <button
          type="button"
          onClick={handleTriggerUndo}
          disabled={!canUndo}
          title="Undo last quick edit"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium border border-[#D9CFC0] dark:border-[#34302A] text-[#3F3A32] dark:text-[#EDE6D8] hover:border-[#141311] dark:hover:border-[#DFCCA2] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer transition-colors shrink-0"
        >
          <Undo2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Undo</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Light mode' : 'Dark mode'}
          className="inline-flex items-center justify-center w-7 h-7 border border-[#D9CFC0] dark:border-[#34302A] hover:border-[#141311] dark:hover:border-[#DFCCA2] text-[#8A6A2E] dark:text-[#DFCCA2] cursor-pointer transition-colors shrink-0"
        >
          {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>

        <button
          type="button"
          onClick={() => onOpenConsole('audit')}
          className="inline-flex items-center gap-1 bg-[#141311] dark:bg-[#C6A667] hover:bg-[#2A2621] dark:hover:bg-[#D4B67B] text-[#FAF7F2] dark:text-[#141311] px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors shrink-0"
        >
          <LayoutDashboard className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Console</span>
        </button>

        <button
          type="button"
          onClick={onExit}
          aria-label="Exit Admin Cursor mode"
          className="inline-flex items-center gap-1 border border-[#D9CFC0] dark:border-[#34302A] hover:border-[#141311] dark:hover:border-[#DFCCA2] text-[#3F3A32] dark:text-[#EDE6D8] px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap cursor-pointer transition-colors shrink-0"
        >
          <X className="w-3.5 h-3.5" />
          Exit
        </button>
      </div>
    </>
  );
};
