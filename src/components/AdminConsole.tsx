import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ClipboardList,
  Cloud,
  CloudOff,
  Copy,
  Crosshair,
  Download,
  ExternalLink,
  FileText,
  ImagePlus,
  LayoutDashboard,
  MapPin,
  MessageCircle,
  Moon,
  Package,
  Percent,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sun,
  Trash2,
  Truck,
  Upload,
  X,
} from 'lucide-react';
import {
  AdminTabId,
  AtelierSilhouette,
  CategoryId,
  ConfirmedOrder,
  DeliveryZone,
  OrderStatus,
  Product,
  SiteContent,
} from '../types/boutique';
import {
  CATEGORY_LABELS,
  ORDER_STATUS_LABELS,
  buildWhatsAppUrl,
  formatNaira,
} from '../data/products';
import { ProductVisual } from './ProductVisual';

interface AdminConsoleProps {
  isOpen: boolean;
  initialTab: AdminTabId;
  initialProductId?: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onClose: () => void;
  onEnableCursor: (scrollToId?: string) => void;
  products: Product[];
  onSaveProducts: (nextProducts: Product[]) => void;
  onResetProducts: () => void;
  siteContent: SiteContent;
  onSaveSiteContent: (next: SiteContent) => void;
  onResetSiteContent: () => void;
  orders: ConfirmedOrder[];
  onUpdateOrderStatus: (orderRef: string, status: OrderStatus) => void;
  onDeleteOrder: (orderRef: string) => void;
  onClearOrders: () => void;
  cloudUserEmail: string | null;
  cloudIsAdmin: boolean;
  cloudSyncing: boolean;
  cloudHasData: boolean;
  cloudError: string;
  onConnectCloud: () => void;
  onDisconnectCloud: () => void;
  onPushBoutiqueToCloud: () => void;
}

const SILHOUETTE_BY_CATEGORY: Record<CategoryId, AtelierSilhouette[]> = {
  'mens-shoes': ['loafer', 'monkstrap'],
  'mens-clothing': ['senator', 'agbada', 'blazer'],
  'womens-clothing': ['gown', 'blouse'],
  bags: ['handbag', 'clutch', 'tote'],
};

const NAV_ITEMS: Array<{ id: AdminTabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'audit', label: 'Page Audit', icon: LayoutDashboard },
  { id: 'products', label: 'Products & Prices', icon: Package },
  { id: 'sections', label: 'Hero & Sections', icon: FileText },
  { id: 'about', label: 'About & Metrics', icon: CheckCircle2 },
  { id: 'delivery', label: 'Delivery Zones', icon: Truck },
  { id: 'contact', label: 'Contact & Brand', icon: Phone },
  { id: 'orders', label: 'Orders Log', icon: ClipboardList },
];

function createBlankProduct(category: CategoryId = 'womens-clothing'): Product {
  return {
    id: `ma-custom-${Date.now()}`,
    name: 'New Boutique Piece',
    category,
    priceNgn: 85000,
    description: 'Refine this description with fabric details, tailoring fit, and styling notes.',
    craftsmanshipNote: 'Premium finish · Carefully inspected before dispatch',
    sizes:
      category === 'mens-shoes'
        ? ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44']
        : category === 'bags'
          ? ['One Size']
          : category === 'mens-clothing'
            ? ['M', 'L', 'XL', 'XXL']
            : ['UK 8', 'UK 10', 'UK 12', 'UK 14'],
    colorName: 'Champagne Gold',
    colorHex: '#C6A667',
    silhouette: SILHOUETTE_BY_CATEGORY[category][0],
    isNewArrival: true,
    isFeatured: false,
    inStock: true,
    sku: `MA-NEW-${Math.floor(100 + Math.random() * 900)}`,
  };
}

function compressImageToDataUrl(file: File, maxSide: number, cb: (url: string) => void) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        cb(canvas.toDataURL('image/jpeg', 0.82));
      }
    };
    img.src = String(reader.result);
  };
  reader.readAsDataURL(file);
}

export const AdminConsole: React.FC<AdminConsoleProps> = ({
  isOpen,
  initialTab,
  initialProductId,
  theme,
  onToggleTheme,
  onClose,
  onEnableCursor,
  products,
  onSaveProducts,
  onResetProducts,
  siteContent,
  onSaveSiteContent,
  onResetSiteContent,
  orders,
  onUpdateOrderStatus,
  onDeleteOrder,
  onClearOrders,
  cloudUserEmail,
  cloudIsAdmin,
  cloudSyncing,
  cloudHasData,
  cloudError,
  onConnectCloud,
  onDisconnectCloud,
  onPushBoutiqueToCloud,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTabId>(initialTab);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Products tab state
  const [productSearch, setProductSearch] = useState('');
  const [productCatFilter, setProductCatFilter] = useState<'all' | CategoryId>('all');
  const [selectedProductId, setSelectedProductId] = useState<string>(
    initialProductId || products[0]?.id || ''
  );
  const [productDraft, setProductDraft] = useState<Product | null>(
    products.find((p) => p.id === (initialProductId || products[0]?.id)) || products[0] || null
  );
  const [sizesInput, setSizesInput] = useState<string>(
    (products.find((p) => p.id === (initialProductId || products[0]?.id)) || products[0])?.sizes.join(', ') || ''
  );
  const [showBulkPrice, setShowBulkPrice] = useState(false);
  const [bulkScope, setBulkScope] = useState<'all' | CategoryId>('all');
  const [bulkPercent, setBulkPercent] = useState<number>(10);

  // Content draft (for sections, about, delivery, contact tabs)
  const [contentDraft, setContentDraft] = useState<SiteContent>(siteContent);

  // Orders tab state
  const [copiedOrderRef, setCopiedOrderRef] = useState<string>('');

  const importJsonRef = useRef<HTMLInputElement>(null);
  const productPhotoRef = useRef<HTMLInputElement>(null);
  const heroPhotoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(initialTab);
    setContentDraft(siteContent);
    setStatusMessage('');
    setErrorMessage('');

    const targetProd =
      (initialProductId ? products.find((p) => p.id === initialProductId) : null) ||
      products.find((p) => p.id === selectedProductId) ||
      products[0] ||
      null;

    if (targetProd) {
      setSelectedProductId(targetProd.id);
      setProductDraft({ ...targetProd });
      setSizesInput(targetProd.sizes.join(', '));
    } else {
      setProductDraft(null);
      setSizesInput('');
    }
  }, [isOpen, initialTab, initialProductId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  const flashStatus = (msg: string) => {
    setErrorMessage('');
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? '' : curr));
    }, 3200);
  };

  // --- LIVE FULL-PAGE ANALYTICS & AUDIT ---
  const auditStats = useMemo(() => {
    const total = products.length;
    const inStock = products.filter((p) => p.inStock).length;
    const soldOut = total - inStock;
    const photographed = products.filter((p) => Boolean(p.imageUrl)).length;
    const archivePlates = total - photographed;
    const featured = products.filter((p) => p.isFeatured).length;
    const newArrivals = products.filter((p) => p.isNewArrival).length;
    const totalValue = products.reduce((sum, p) => sum + p.priceNgn, 0);
    const avgPrice = total > 0 ? totalValue / total : 0;
    const prices = products.map((p) => p.priceNgn);
    const minPrice = prices.length ? Math.min(...prices) : 0;
    const maxPrice = prices.length ? Math.max(...prices) : 0;

    const categoryRows = (Object.keys(CATEGORY_LABELS) as CategoryId[]).map((cat) => {
      const items = products.filter((p) => p.category === cat);
      const count = items.length;
      const catPhotos = items.filter((p) => Boolean(p.imageUrl)).length;
      const catStock = items.filter((p) => p.inStock).length;
      const catAvg = count > 0 ? items.reduce((s, p) => s + p.priceNgn, 0) / count : 0;
      const catMin = count > 0 ? Math.min(...items.map((p) => p.priceNgn)) : 0;
      const catMax = count > 0 ? Math.max(...items.map((p) => p.priceNgn)) : 0;
      return {
        id: cat,
        label: CATEGORY_LABELS[cat],
        count,
        catPhotos,
        catStock,
        catAvg,
        catMin,
        catMax,
      };
    });

    const spotlightProduct = products.find((p) => p.id === siteContent.spotlightProductId);

    const sectionAudit: Array<{
      id: string;
      number: string;
      name: string;
      domId: string;
      tab: AdminTabId;
      summary: string;
      status: 'Complete' | 'Review' | 'Needs Photo';
    }> = [
      {
        id: 'header',
        number: '01',
        name: 'Header & Navigation',
        domId: 'top',
        tab: 'contact',
        summary: `${siteContent.brandName} · 5 links + live Bag count`,
        status: siteContent.brandName.trim() ? 'Complete' : 'Review',
      },
      {
        id: 'hero',
        number: '02',
        name: 'Campaign Hero Banner',
        domId: 'top',
        tab: 'sections',
        summary: `"${siteContent.heroHeadline}" · ${siteContent.heroImageUrl ? 'Campaign photo active' : 'No hero image'}`,
        status: siteContent.heroImageUrl ? 'Complete' : 'Needs Photo',
      },
      {
        id: 'featured',
        number: '03',
        name: 'Signature Edit (Featured)',
        domId: 'new-arrivals',
        tab: 'products',
        summary: `${Math.min(4, featured)} of 4 flagship slots filled (${featured} flagged featured)`,
        status: featured >= 4 ? 'Complete' : 'Review',
      },
      {
        id: 'spotlight',
        number: '04',
        name: 'Seasonal Spotlight Banner',
        domId: 'new-arrivals',
        tab: 'sections',
        summary: spotlightProduct
          ? `${spotlightProduct.name} · ${formatNaira(spotlightProduct.priceNgn)}`
          : 'No spotlight product selected',
        status: spotlightProduct && spotlightProduct.imageUrl ? 'Complete' : 'Needs Photo',
      },
      {
        id: 'shop',
        number: '05',
        name: 'Complete Collection Grid',
        domId: 'shop',
        tab: 'products',
        summary: `${total} pieces · ${photographed} photographed · ${archivePlates} atelier plates`,
        status: archivePlates === 0 ? 'Complete' : 'Needs Photo',
      },
      {
        id: 'about',
        number: '06',
        name: 'About Us & Trust Metrics',
        domId: 'about',
        tab: 'about',
        summary: `${siteContent.aboutMetrics.length} proof metrics · 2 editorial paragraphs`,
        status: siteContent.aboutHeading.trim() ? 'Complete' : 'Review',
      },
      {
        id: 'delivery',
        number: '07',
        name: 'Delivery Zones & Pricing',
        domId: 'shop',
        tab: 'delivery',
        summary: `${siteContent.deliveryZones.length} zones · Free PH from ${formatNaira(siteContent.freeLagosThresholdNgn)}`,
        status: siteContent.deliveryZones.length > 0 ? 'Complete' : 'Review',
      },
      {
        id: 'contact',
        number: '08',
        name: 'Contact & WhatsApp Concierge',
        domId: 'contact',
        tab: 'contact',
        summary: `WhatsApp ${siteContent.whatsappDisplay} · ${siteContent.address}`,
        status: siteContent.whatsappIntl.replace(/\D/g, '').length >= 10 ? 'Complete' : 'Review',
      },
    ];

    const findings: Array<{
      id: string;
      severity: 'info' | 'warn';
      title: string;
      detail: string;
      actionLabel: string;
      tab: AdminTabId;
      productId?: string;
    }> = [];

    const noPhotoProducts = products.filter((p) => !p.imageUrl);
    if (noPhotoProducts.length > 0) {
      findings.push({
        id: 'missing-photos',
        severity: 'warn',
        title: `${noPhotoProducts.length} pieces are using Atelier SVG plates instead of photographs`,
        detail: noPhotoProducts.map((p) => p.name).join(', '),
        actionLabel: 'Upload photo',
        tab: 'products',
        productId: noPhotoProducts[0].id,
      });
    }

    const soldOutProducts = products.filter((p) => !p.inStock);
    if (soldOutProducts.length > 0) {
      findings.push({
        id: 'sold-out',
        severity: 'warn',
        title: `${soldOutProducts.length} ${soldOutProducts.length === 1 ? 'item is' : 'items are'} currently marked Sold Out`,
        detail: soldOutProducts.map((p) => p.name).join(', '),
        actionLabel: 'Review stock',
        tab: 'products',
        productId: soldOutProducts[0].id,
      });
    }

    if (featured < 4) {
      findings.push({
        id: 'featured-count',
        severity: 'warn',
        title: `Only ${featured} featured pieces flagged for the 4-card Signature Edit`,
        detail: 'Mark at least 4 pieces as Featured so the homepage top edit stays balanced.',
        actionLabel: 'Manage featured',
        tab: 'products',
      });
    }

    const emptySizeProducts = products.filter((p) => p.sizes.length === 0);
    if (emptySizeProducts.length > 0) {
      findings.push({
        id: 'missing-sizes',
        severity: 'warn',
        title: `${emptySizeProducts.length} products have no sizes listed`,
        detail: emptySizeProducts.map((p) => p.name).join(', '),
        actionLabel: 'Fix sizes',
        tab: 'products',
        productId: emptySizeProducts[0].id,
      });
    }

    const shortDescProducts = products.filter((p) => p.description.trim().length < 40);
    if (shortDescProducts.length > 0) {
      findings.push({
        id: 'short-desc',
        severity: 'info',
        title: `${shortDescProducts.length} products have brief descriptions`,
        detail: 'Adding fabric, fit, and care notes improves customer confidence before WhatsApp checkout.',
        actionLabel: 'Edit copy',
        tab: 'products',
        productId: shortDescProducts[0].id,
      });
    }

    const pendingOrders = orders.filter((o) => o.status === 'pending').length;
    if (pendingOrders > 0) {
      findings.push({
        id: 'pending-orders',
        severity: 'info',
        title: `${pendingOrders} pending WhatsApp ${pendingOrders === 1 ? 'order awaits' : 'orders await'} confirmation`,
        detail: 'Open the Orders Log to follow up or update fulfillment status.',
        actionLabel: 'Open orders',
        tab: 'orders',
      });
    }

    const orderRevenue = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.totalNgn, 0);

    return {
      total,
      inStock,
      soldOut,
      photographed,
      archivePlates,
      featured,
      newArrivals,
      totalValue,
      avgPrice,
      minPrice,
      maxPrice,
      categoryRows,
      sectionAudit,
      findings,
      pendingOrders,
      orderRevenue,
    };
  }, [products, siteContent, orders]);

  const filteredSidebarProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (productCatFilter !== 'all' && p.category !== productCatFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.colorName.toLowerCase().includes(q)
      );
    });
  }, [products, productSearch, productCatFilter]);

  if (!isOpen) return null;

  // --- PRODUCT HANDLERS ---
  const selectProduct = (product: Product) => {
    setSelectedProductId(product.id);
    setProductDraft({ ...product });
    setSizesInput(product.sizes.join(', '));
    setErrorMessage('');
    setStatusMessage('');
  };

  const handleAddProduct = () => {
    const cat: CategoryId = productCatFilter === 'all' ? 'womens-clothing' : productCatFilter;
    const created = createBlankProduct(cat);
    const next = [created, ...products];
    onSaveProducts(next);
    selectProduct(created);
    flashStatus(`Added "${created.name}". Edit details below and click Save Product.`);
  };

  const handleDuplicateProduct = () => {
    if (!productDraft) return;
    const copy: Product = {
      ...productDraft,
      id: `ma-copy-${Date.now()}`,
      name: `${productDraft.name} (Copy)`,
      sku: `${productDraft.sku}-C`,
    };
    const next = [copy, ...products];
    onSaveProducts(next);
    selectProduct(copy);
    flashStatus(`Duplicated "${productDraft.name}".`);
  };

  const handleSaveProductDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productDraft) return;
    if (!productDraft.name.trim()) {
      setErrorMessage('Product name cannot be empty.');
      return;
    }
    const price = Number(productDraft.priceNgn);
    if (Number.isNaN(price) || price < 0) {
      setErrorMessage('Enter a valid price in Naira.');
      return;
    }
    const parsedSizes = sizesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const updated: Product = {
      ...productDraft,
      name: productDraft.name.trim(),
      priceNgn: Math.round(price),
      sizes: parsedSizes.length > 0 ? parsedSizes : ['One Size'],
      imageUrl: productDraft.imageUrl?.trim() || undefined,
    };

    const next = products.map((p) => (p.id === updated.id ? updated : p));
    onSaveProducts(next);
    setProductDraft(updated);
    flashStatus(`Saved "${updated.name}" at ${formatNaira(updated.priceNgn)}.`);
  };

  const handleDeleteProduct = () => {
    if (!productDraft) return;
    if (products.length <= 1) {
      setErrorMessage('Keep at least one product in the catalogue.');
      return;
    }
    const next = products.filter((p) => p.id !== productDraft.id);
    onSaveProducts(next);
    selectProduct(next[0]);
    flashStatus(`Removed "${productDraft.name}".`);
  };

  const handleApplyBulkPrice = () => {
    if (bulkPercent === 0 || Number.isNaN(bulkPercent)) return;
    const multiplier = 1 + bulkPercent / 100;
    let changedCount = 0;
    const next = products.map((p) => {
      if (bulkScope !== 'all' && p.category !== bulkScope) return p;
      changedCount += 1;
      const nextPrice = Math.max(0, Math.round((p.priceNgn * multiplier) / 500) * 500);
      return { ...p, priceNgn: nextPrice };
    });
    onSaveProducts(next);
    if (productDraft) {
      const updatedCurr = next.find((p) => p.id === productDraft.id);
      if (updatedCurr) setProductDraft({ ...updatedCurr });
    }
    setShowBulkPrice(false);
    flashStatus(
      `Adjusted ${changedCount} prices by ${bulkPercent > 0 ? '+' : ''}${bulkPercent}% (rounded to ₦500).`
    );
  };

  const handleExportCatalogue = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      products,
      siteContent,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'montu-allure-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    flashStatus('Full boutique backup exported (products + page content).');
  };

  const handleImportCatalogue = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed) && parsed.length > 0) {
          onSaveProducts(parsed as Product[]);
          selectProduct(parsed[0] as Product);
          flashStatus(`Imported ${parsed.length} products.`);
        } else if (parsed && Array.isArray(parsed.products) && parsed.products.length > 0) {
          onSaveProducts(parsed.products as Product[]);
          selectProduct(parsed.products[0] as Product);
          if (parsed.siteContent) {
            onSaveSiteContent(parsed.siteContent as SiteContent);
            setContentDraft(parsed.siteContent as SiteContent);
          }
          flashStatus(`Restored backup (${parsed.products.length} products & page content).`);
        } else {
          setErrorMessage('Invalid backup file format.');
        }
      } catch {
        setErrorMessage('Could not parse JSON backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSaveContent = (sectionLabel: string) => {
    onSaveSiteContent({
      ...contentDraft,
      whatsappIntl: contentDraft.whatsappIntl.replace(/\D/g, '') || '2349029165250',
    });
    flashStatus(`${sectionLabel} updated across the live storefront.`);
  };

  const handleAddZone = () => {
    const newZone: DeliveryZone = {
      id: `zone-${Date.now()}`,
      label: 'New Delivery Region',
      estimate: '2–5 working days',
      feeNgn: 7500,
    };
    setContentDraft((prev) => ({
      ...prev,
      deliveryZones: [...prev.deliveryZones, newZone],
    }));
  };

  const handleExportOrdersCsv = () => {
    const headers = ['Order Ref', 'Date', 'Status', 'Customer', 'Phone', 'Zone', 'Address', 'Total NGN', 'Items'];
    const rows = orders.map((o) => [
      o.orderRef,
      `"${o.createdAt}"`,
      o.status,
      `"${o.customer.fullName.replace(/"/g, '""')}"`,
      `"${o.customer.phone}"`,
      `"${o.zoneLabel.replace(/"/g, '""')}"`,
      `"${o.customer.address.replace(/"/g, '""')}"`,
      o.totalNgn,
      `"${o.items.map((i) => `${i.name} (${i.size}) x${i.quantity}`).join('; ').replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'montu-allure-orders.csv';
    a.click();
    URL.revokeObjectURL(url);
    flashStatus('Orders exported as CSV.');
  };

  const handleCopyOrder = async (order: ConfirmedOrder) => {
    try {
      await navigator.clipboard.writeText(order.whatsappMessage);
      setCopiedOrderRef(order.orderRef);
      window.setTimeout(() => setCopiedOrderRef(''), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div
      data-admin-ignore="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="MONTU ALLURE Admin Console"
    >
      <div className="absolute inset-0 bg-[#141311]/75 backdrop-blur-[2px]" onClick={onClose} />

      <div className="relative z-10 w-full max-w-[1320px] h-[94vh] bg-[#FAF7F2] dark:bg-[#191714] border border-[#E5DCCB] dark:border-[#34302A] shadow-2xl flex flex-col overflow-hidden">
        {/* Console Top Bar */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-[#E5DCCB] dark:border-[#2C2822] bg-[#141311] text-[#FAF7F2] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-serif text-[22px] tracking-[0.08em] text-[#FAF7F2] whitespace-nowrap">
              {siteContent.brandName}
            </span>
            <span className="text-[#6F6658]" aria-hidden="true">
              /
            </span>
            <span className="text-[12.5px] font-medium text-[#DFCCA2] whitespace-nowrap truncate">
              Admin Console &amp; Full-Page Audit
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="inline-flex items-center justify-center w-8 h-8 border border-[#3E3931] hover:border-[#DFCCA2] text-[#DFCCA2] cursor-pointer transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => onEnableCursor()}
              className="inline-flex items-center gap-1.5 bg-[#C6A667] hover:bg-[#D4B67B] text-[#141311] px-3.5 py-2 text-[12px] font-semibold tracking-[0.04em] cursor-pointer whitespace-nowrap transition-colors"
            >
              <Crosshair className="w-3.5 h-3.5" />
              Activate Admin Cursor
            </button>
            <button
              type="button"
              onClick={handleExportCatalogue}
              className="hidden sm:inline-flex items-center gap-1.5 border border-[#3E3931] hover:border-[#DFCCA2] text-[#EDE6D8] px-3 py-2 text-[12px] font-medium cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Backup
            </button>
            <button
              type="button"
              onClick={() => importJsonRef.current?.click()}
              className="hidden sm:inline-flex items-center gap-1.5 border border-[#3E3931] hover:border-[#DFCCA2] text-[#EDE6D8] px-3 py-2 text-[12px] font-medium cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" />
              Import
            </button>
            <input
              ref={importJsonRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImportCatalogue}
            />
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center w-9 h-9 text-[#EDE6D8] hover:bg-[#2A2621] cursor-pointer"
              aria-label="Close Admin Console"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Cloud Sync Bar (Owner Only — inside Admin Console) */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-[#E5DCCB] dark:border-[#2C2822] bg-[#F3EDE2] dark:bg-[#13110E] flex flex-wrap items-center justify-between gap-2.5 text-[12px] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {cloudIsAdmin ? (
              <Cloud className="w-4 h-4 text-[#7A5B20] dark:text-[#E8CFA0] shrink-0" />
            ) : (
              <CloudOff className="w-4 h-4 text-[#8A7F6E] shrink-0" />
            )}
            <span className="text-[#24211D] dark:text-[#EDE6D8] truncate">
              {cloudIsAdmin ? (
                <>
                  <strong>Cloud sync active</strong> ({cloudUserEmail}) — updates publish live to all customers.
                </>
              ) : cloudUserEmail ? (
                <>
                  Signed in as <strong>{cloudUserEmail}</strong> — use your owner Google account to publish cloud updates.
                </>
              ) : (
                <>
                  Connect your owner Google account to save products, prices, and orders to the cloud across all phones.
                </>
              )}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {cloudError && (
              <span className="text-[#9E2A2B] dark:text-[#F28482] font-medium">
                {cloudError}
              </span>
            )}
            {cloudIsAdmin ? (
              <>
                <button
                  type="button"
                  disabled={cloudSyncing}
                  onClick={onPushBoutiqueToCloud}
                  className="px-3 py-1.5 bg-[#1C1A17] hover:bg-[#312C25] dark:bg-[#CFAF70] dark:hover:bg-[#DFC186] text-[#FAF7F2] dark:text-[#0E0C0A] text-[11.5px] font-semibold cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  {cloudSyncing
                    ? 'Syncing...'
                    : cloudHasData
                      ? 'Push Full Backup to Cloud'
                      : 'Upload Store to Cloud'}
                </button>
                <button
                  type="button"
                  onClick={onDisconnectCloud}
                  className="px-3 py-1.5 border border-[#C9BEA9] dark:border-[#3E3931] text-[#5A5247] dark:text-[#BCAE95] hover:border-[#1C1A17] dark:hover:border-[#CFAF70] text-[11.5px] font-medium cursor-pointer whitespace-nowrap"
                >
                  Sign out
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={cloudSyncing}
                onClick={onConnectCloud}
                className="px-3 py-1.5 bg-[#1C1A17] hover:bg-[#312C25] dark:bg-[#CFAF70] dark:hover:bg-[#DFC186] text-[#FAF7F2] dark:text-[#0E0C0A] text-[11.5px] font-semibold cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                {cloudSyncing ? 'Connecting...' : 'Connect Google Cloud'}
              </button>
            )}
          </div>
        </div>

        {/* Main Workspace Split */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
          {/* Left Navigation Rail (horizontal scrollable on tablet/mobile) */}
          <nav
            aria-label="Admin sections"
            className="lg:w-[220px] shrink-0 bg-[#F4EFE6] dark:bg-[#151310] border-b lg:border-b-0 lg:border-r border-[#E5DCCB] dark:border-[#2E2A23] flex lg:flex-col overflow-x-auto lg:overflow-y-auto p-2 lg:p-3 gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setErrorMessage('');
                  }}
                  className={`flex items-center justify-between gap-2 px-3.5 py-2.5 text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#141311] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311]'
                      : 'text-[#3F3A32] dark:text-[#CFC6B6] hover:bg-[#EAE1D2] dark:hover:bg-[#24201B]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#DFCCA2] dark:text-[#141311]' : 'text-[#8A6A2E] dark:text-[#DFCCA2]'}`} />
                    {item.label}
                  </span>
                  {item.id === 'orders' && orders.length > 0 && (
                    <span
                      className={`text-[11px] tabular-nums ${
                        isActive ? 'text-[#DFCCA2] dark:text-[#141311]' : 'text-[#686054] dark:text-[#A99F8F]'
                      }`}
                    >
                      {orders.length}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="hidden lg:block mt-auto pt-4 border-t border-[#E5DCCB] dark:border-[#2E2A23] px-2 space-y-2 text-[11.5px] text-[#686054] dark:text-[#A99F8F]">
              <p className="leading-relaxed">
                Tip: Press <span className="font-semibold text-[#141311] dark:text-[#F5EFE4]">Ctrl/Cmd + Shift + A</span>{' '}
                anytime to toggle the on-page Admin Cursor.
              </p>
              <button
                type="button"
                onClick={() => {
                  onResetProducts();
                  onResetSiteContent();
                  flashStatus('Sample products and page copy restored.');
                }}
                className="inline-flex items-center gap-1.5 text-[#8C3B30] dark:text-[#E89B90] hover:underline font-medium cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Demo Data
              </button>
            </div>
          </nav>

          {/* Right Workspace Pane */}
          <div className="flex-1 min-w-0 min-h-0 flex flex-col bg-[#FAF7F2] dark:bg-[#191714]">
            {/* Inline Feedback Banner */}
            {(statusMessage || errorMessage) && (
              <div className="px-5 sm:px-7 pt-4 shrink-0">
                {statusMessage && (
                  <div className="px-4 py-2.5 bg-[#EDF2EA] dark:bg-[#1D281A] border border-[#C6D5BE] dark:border-[#394D33] text-[13px] text-[#354E2F] dark:text-[#A9D19D] font-medium flex items-center gap-2">
                    <Check className="w-4 h-4 shrink-0" />
                    {statusMessage}
                  </div>
                )}
                {errorMessage && (
                  <div
                    role="alert"
                    className="px-4 py-2.5 bg-[#F8ECEA] dark:bg-[#2B1C1A] border border-[#E3BDB7] dark:border-[#5C332D] text-[13px] text-[#8C3B30] dark:text-[#E89B90] font-medium flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {errorMessage}
                  </div>
                )}
              </div>
            )}

            {/* === TAB 1: FULL-PAGE AUDIT & ANALYSIS === */}
            {activeTab === 'audit' && (
              <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5DCCB] dark:border-[#2E2A23] pb-5">
                  <div>
                    <h2 className="font-serif text-[30px] font-medium text-[#141311] dark:text-[#F5EFE4] leading-none">
                      Full-Page Boutique Analysis
                    </h2>
                    <p className="mt-2 text-[13.5px] text-[#686054] dark:text-[#A99F8F]">
                      Live audit of every storefront section, product image, Naira price band, and WhatsApp order readiness.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEnableCursor()}
                    className="self-start sm:self-auto inline-flex items-center gap-2 border border-[#141311] text-[#141311] dark:text-[#F5EFE4] hover:bg-[#141311] hover:text-[#FAF7F2] dark:hover:bg-[#C6A667] dark:hover:text-[#141311] px-4 py-2 text-[12.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <Crosshair className="w-4 h-4" />
                    Inspect Live Page with Cursor
                  </button>
                </div>

                {/* Live Key Figures Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-l border-[#E5DCCB] dark:border-[#2E2A23]">
                  <div className="p-5 border-r border-b border-[#E5DCCB] dark:border-[#2E2A23] bg-[#FAF7F2] dark:bg-[#191714]">
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#686054] dark:text-[#A99F8F]">
                      Catalogue Pieces
                    </p>
                    <p className="mt-2 font-serif text-[32px] font-medium text-[#141311] dark:text-[#F5EFE4] leading-none tabular-nums">
                      {auditStats.total}
                    </p>
                    <p className="mt-1.5 text-[12px] text-[#686054] dark:text-[#A99F8F] tabular-nums">
                      {auditStats.inStock} in stock · {auditStats.soldOut} sold out
                    </p>
                  </div>

                  <div className="p-5 border-r border-b border-[#E5DCCB] dark:border-[#2E2A23] bg-[#FAF7F2] dark:bg-[#191714]">
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#686054] dark:text-[#A99F8F]">
                      Average Piece Price
                    </p>
                    <p className="mt-2 font-serif text-[28px] sm:text-[32px] font-medium text-[#141311] dark:text-[#F5EFE4] leading-none tabular-nums">
                      {formatNaira(auditStats.avgPrice)}
                    </p>
                    <p className="mt-1.5 text-[12px] text-[#686054] dark:text-[#A99F8F] tabular-nums">
                      {formatNaira(auditStats.minPrice)} – {formatNaira(auditStats.maxPrice)}
                    </p>
                  </div>

                  <div className="p-5 border-r border-b border-[#E5DCCB] dark:border-[#2E2A23] bg-[#FAF7F2] dark:bg-[#191714]">
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#686054] dark:text-[#A99F8F]">
                      Photography Coverage
                    </p>
                    <p className="mt-2 font-serif text-[32px] font-medium text-[#141311] dark:text-[#F5EFE4] leading-none tabular-nums">
                      {auditStats.photographed}/{auditStats.total}
                    </p>
                    <p className="mt-1.5 text-[12px] text-[#686054] dark:text-[#A99F8F] tabular-nums">
                      {auditStats.archivePlates} using Atelier SVG cards
                    </p>
                  </div>

                  <div className="p-5 border-r border-b border-[#E5DCCB] dark:border-[#2E2A23] bg-[#FAF7F2] dark:bg-[#191714]">
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#686054] dark:text-[#A99F8F]">
                      Inventory Retail Value
                    </p>
                    <p className="mt-2 font-serif text-[26px] sm:text-[30px] font-medium text-[#141311] dark:text-[#F5EFE4] leading-none tabular-nums">
                      {formatNaira(auditStats.totalValue)}
                    </p>
                    <p className="mt-1.5 text-[12px] text-[#686054] dark:text-[#A99F8F] tabular-nums">
                      {auditStats.newArrivals} new arrivals · {auditStats.featured} featured
                    </p>
                  </div>
                </div>

                {/* Actionable Findings */}
                {auditStats.findings.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-[#141311] dark:text-[#F5EFE4]">
                      Storefront Findings ({auditStats.findings.length})
                    </h3>
                    <div className="divide-y divide-[#E5DCCB] dark:divide-[#2E2A23] border border-[#E5DCCB] dark:border-[#2E2A23] bg-[#F7F3EC] dark:bg-[#1D1A16]">
                      {auditStats.findings.map((finding) => (
                        <div
                          key={finding.id}
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-[13.5px] font-semibold text-[#141311] dark:text-[#F5EFE4]">
                              {finding.title}
                            </p>
                            <p className="mt-0.5 text-[12.5px] text-[#686054] dark:text-[#A99F8F] truncate">
                              {finding.detail}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              if (finding.productId) {
                                const prod = products.find((p) => p.id === finding.productId);
                                if (prod) selectProduct(prod);
                              }
                              setActiveTab(finding.tab);
                            }}
                            className="self-start sm:self-auto px-3.5 py-1.5 text-[12px] font-medium border border-[#141311] text-[#141311] dark:text-[#F5EFE4] hover:bg-[#141311] hover:text-[#FAF7F2] dark:hover:bg-[#C6A667] dark:hover:text-[#141311] whitespace-nowrap cursor-pointer transition-colors"
                          >
                            {finding.actionLabel}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Full-Page Section-by-Section Audit Table */}
                <div className="space-y-3">
                  <h3 className="font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-[#141311] dark:text-[#F5EFE4]">
                    Section-by-Section Page Map
                  </h3>
                  <div className="overflow-x-auto border border-[#E5DCCB] dark:border-[#2E2A23]">
                    <table className="w-full text-left border-collapse text-[13px]">
                      <thead className="bg-[#F3EDE2] dark:bg-[#211E19] text-[11px] uppercase tracking-[0.1em] text-[#686054] dark:text-[#A99F8F]">
                        <tr>
                          <th className="py-3 px-4 font-semibold">Section</th>
                          <th className="py-3 px-4 font-semibold">Current Content Snapshot</th>
                          <th className="py-3 px-4 font-semibold">Status</th>
                          <th className="py-3 px-4 font-semibold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5DCCB] dark:divide-[#2E2A23] bg-[#FAF7F2] dark:bg-[#191714]">
                        {auditStats.sectionAudit.map((row) => (
                          <tr key={row.id} className="hover:bg-[#F7F3EC] dark:hover:bg-[#221F1A]">
                            <td className="py-3.5 px-4 font-medium text-[#141311] dark:text-[#F5EFE4] whitespace-nowrap">
                              <span className="text-[#8A6A2E] dark:text-[#DFCCA2] tabular-nums mr-2">{row.number}.</span>
                              {row.name}
                            </td>
                            <td className="py-3.5 px-4 text-[#4B443B] dark:text-[#CFC6B6] max-w-md truncate">
                              {row.summary}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span
                                className={
                                  row.status === 'Complete'
                                    ? 'text-[#355E2E] font-medium'
                                    : row.status === 'Needs Photo'
                                      ? 'text-[#8A6A2E] font-medium'
                                      : 'text-[#8C3B30] font-medium'
                                }
                              >
                                {row.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-3">
                              <button
                                type="button"
                                onClick={() => onEnableCursor(row.domId)}
                                className="text-[12px] text-[#686054] dark:text-[#A99F8F] hover:text-[#141311] dark:hover:text-[#FAF7F2] cursor-pointer"
                              >
                                Locate
                              </button>
                              <button
                                type="button"
                                onClick={() => setActiveTab(row.tab)}
                                className="text-[12px] font-semibold text-[#8A6A2E] dark:text-[#DFCCA2] hover:text-[#141311] dark:hover:text-[#FAF7F2] cursor-pointer"
                              >
                                Edit
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Department Pricing & Stock Breakdown */}
                <div className="space-y-3">
                  <h3 className="font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-[#141311] dark:text-[#F5EFE4]">
                    Department Breakdown
                  </h3>
                  <div className="overflow-x-auto border border-[#E5DCCB] dark:border-[#2E2A23]">
                    <table className="w-full text-left border-collapse text-[13px]">
                      <thead className="bg-[#F3EDE2] dark:bg-[#211E19] text-[11px] uppercase tracking-[0.1em] text-[#686054] dark:text-[#A99F8F]">
                        <tr>
                          <th className="py-3 px-4 font-semibold">Department</th>
                          <th className="py-3 px-4 font-semibold">Pieces</th>
                          <th className="py-3 px-4 font-semibold">With Photo</th>
                          <th className="py-3 px-4 font-semibold">Avg Price</th>
                          <th className="py-3 px-4 font-semibold">Price Range</th>
                          <th className="py-3 px-4 font-semibold text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5DCCB] dark:divide-[#2E2A23] bg-[#FAF7F2] dark:bg-[#191714]">
                        {auditStats.categoryRows.map((cat) => (
                          <tr key={cat.id} className="hover:bg-[#F7F3EC] dark:hover:bg-[#221F1A]">
                            <td className="py-3.5 px-4 font-medium text-[#141311] dark:text-[#F5EFE4] whitespace-nowrap">
                              {cat.label}
                            </td>
                            <td className="py-3.5 px-4 tabular-nums text-[#3F3A32] dark:text-[#CFC6B6]">
                              {cat.count} ({cat.catStock} in stock)
                            </td>
                            <td className="py-3.5 px-4 tabular-nums text-[#3F3A32] dark:text-[#CFC6B6]">
                              {cat.catPhotos}/{cat.count}
                            </td>
                            <td className="py-3.5 px-4 tabular-nums font-medium text-[#141311] dark:text-[#F5EFE4]">
                              {formatNaira(cat.catAvg)}
                            </td>
                            <td className="py-3.5 px-4 tabular-nums text-[#686054] dark:text-[#A99F8F]">
                              {formatNaira(cat.catMin)} – {formatNaira(cat.catMax)}
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => {
                                  setProductCatFilter(cat.id);
                                  const first = products.find((p) => p.category === cat.id);
                                  if (first) selectProduct(first);
                                  setActiveTab('products');
                                }}
                                className="text-[12px] font-semibold text-[#8A6A2E] dark:text-[#DFCCA2] hover:text-[#141311] dark:hover:text-[#FAF7F2] cursor-pointer"
                              >
                                Filter Items
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* === TAB 2: PRODUCTS & PRICING MANAGER === */}
            {activeTab === 'products' && (
              <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[310px_1fr]">
                {/* Sidebar List */}
                <aside className="border-b md:border-b-0 md:border-r border-[#E5DCCB] dark:border-[#2E2A23] flex flex-col min-h-0 max-h-[240px] md:max-h-none bg-[#F9F6F0] dark:bg-[#161411]">
                  <div className="p-3.5 border-b border-[#E5DCCB] dark:border-[#2E2A23] space-y-2.5 shrink-0">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleAddProduct}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#141311] dark:bg-[#C6A667] hover:bg-[#2A2621] dark:hover:bg-[#D4B67B] text-[#FAF7F2] dark:text-[#141311] px-3 py-2 text-[12px] font-semibold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 text-[#DFCCA2] dark:text-[#141311]" />
                        Add Piece
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowBulkPrice((v) => !v)}
                        className={`inline-flex items-center gap-1 px-2.5 py-2 text-[12px] font-medium border cursor-pointer ${
                          showBulkPrice
                            ? 'bg-[#C6A667] border-[#C6A667] text-[#141311]'
                            : 'border-[#D9CFC0] text-[#24211D] hover:border-[#141311]'
                        }`}
                        title="Bulk adjust Naira prices"
                      >
                        <Percent className="w-3.5 h-3.5" />
                        Prices
                      </button>
                    </div>

                    {showBulkPrice && (
                      <div className="p-3 bg-[#EFE8DA] dark:bg-[#24201B] border border-[#DED4C2] dark:border-[#37322A] space-y-2 text-[12px]">
                        <p className="font-semibold text-[#141311] dark:text-[#F5EFE4]">Bulk Price Adjustment (%)</p>
                        <div className="flex items-center gap-2">
                          <select
                            value={bulkScope}
                            onChange={(e) => setBulkScope(e.target.value as 'all' | CategoryId)}
                            className="flex-1 px-2 py-1.5 bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D] text-[12px]"
                          >
                            <option value="all">All Departments</option>
                            {(Object.keys(CATEGORY_LABELS) as CategoryId[]).map((cat) => (
                              <option key={cat} value={cat}>
                                {CATEGORY_LABELS[cat]}
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            value={bulkPercent}
                            onChange={(e) => setBulkPercent(Number(e.target.value))}
                            className="w-16 px-2 py-1.5 bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D] tabular-nums text-[12px]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleApplyBulkPrice}
                          className="w-full py-1.5 bg-[#141311] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311] font-semibold cursor-pointer"
                        >
                          Apply {bulkPercent > 0 ? `+${bulkPercent}%` : `${bulkPercent}%`}
                        </button>
                      </div>
                    )}

                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#8A7F6E] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="search"
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        placeholder="Search name or SKU..."
                        className="w-full pl-8 pr-2.5 py-1.5 text-[12.5px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
                      />
                    </div>

                    <select
                      value={productCatFilter}
                      onChange={(e) => setProductCatFilter(e.target.value as 'all' | CategoryId)}
                      className="w-full px-2.5 py-1.5 text-[12.5px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
                    >
                      <option value="all">All Categories ({products.length})</option>
                      {(Object.keys(CATEGORY_LABELS) as CategoryId[]).map((cat) => (
                        <option key={cat} value={cat}>
                          {CATEGORY_LABELS[cat]} (
                          {products.filter((p) => p.category === cat).length})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex-1 overflow-y-auto divide-y divide-[#EBE3D6] dark:divide-[#2A2620]">
                    {filteredSidebarProducts.map((item) => {
                      const active = item.id === productDraft?.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => selectProduct(item)}
                          className={`w-full text-left px-3.5 py-3 flex items-center gap-3 transition-colors cursor-pointer ${
                            active ? 'bg-[#EFE7D8]' : 'hover:bg-[#F3EDE2]'
                          }`}
                        >
                          <div className="w-10 h-12 shrink-0 overflow-hidden bg-[#EBE3D6] dark:bg-[#211E1A]">
                            <ProductVisual product={item} showArchiveLabel={false} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[12.5px] font-semibold text-[#141311] dark:text-[#F5EFE4] truncate">
                              {item.name}
                            </p>
                            <div className="mt-0.5 flex items-center justify-between gap-2 text-[11.5px]">
                              <span className="text-[#686054] dark:text-[#A99F8F] truncate">
                                {item.imageUrl ? 'Photo' : 'SVG'} · {item.inStock ? 'In Stock' : 'Sold Out'}
                              </span>
                              <span className="font-semibold text-[#8A6A2E] dark:text-[#DFCCA2] tabular-nums shrink-0">
                                {formatNaira(item.priceNgn)}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </aside>

                {/* Product Form Editor */}
                {productDraft ? (
                  <form
                    onSubmit={handleSaveProductDraft}
                    className="flex-1 flex flex-col min-h-0"
                  >
                    <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-5">
                      <div className="flex flex-col sm:flex-row gap-5 items-start pb-5 border-b border-[#E5DCCB] dark:border-[#2E2A23]">
                        <div className="w-28 aspect-[3/4] shrink-0 overflow-hidden bg-[#EFE8DA] dark:bg-[#24201B] border border-[#E5DCCB] dark:border-[#2E2A23]">
                          <ProductVisual product={productDraft} showArchiveLabel={false} />
                        </div>
                        <div className="flex-1 space-y-2">
                          <p className="text-[11px] uppercase tracking-[0.12em] text-[#8A6A2E] dark:text-[#DFCCA2] font-semibold">
                            Editing Product · {productDraft.sku}
                          </p>
                          <h3 className="font-serif text-[26px] text-[#141311] dark:text-[#F5EFE4] leading-tight">
                            {productDraft.name}
                          </h3>
                          <p className="text-[13px] text-[#686054] dark:text-[#A99F8F]">
                            Upload a real boutique photo (JPG/PNG/WebP) or paste an image link to replace the Atelier Edition plate.
                          </p>
                          <div className="pt-1 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => productPhotoRef.current?.click()}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12px] font-medium bg-[#141311] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311] hover:bg-[#2A2621] dark:hover:bg-[#D4B67B] cursor-pointer"
                            >
                              <ImagePlus className="w-3.5 h-3.5 text-[#DFCCA2] dark:text-[#141311]" />
                              Upload Photo
                            </button>
                            <input
                              ref={productPhotoRef}
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                compressImageToDataUrl(file, 640, (url) => {
                                  setProductDraft((prev) =>
                                    prev ? { ...prev, imageUrl: url } : prev
                                  );
                                  flashStatus('Photo attached. Click Save Product to apply.');
                                });
                                e.target.value = '';
                              }}
                            />
                            {productDraft.imageUrl && (
                              <button
                                type="button"
                                onClick={() =>
                                  setProductDraft({ ...productDraft, imageUrl: undefined })
                                }
                                className="px-3 py-2 text-[12px] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D] text-[#686054] dark:text-[#A99F8F] hover:text-[#8C3B30] hover:border-[#8C3B30] cursor-pointer"
                              >
                                Remove Photo
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={handleDuplicateProduct}
                              className="px-3 py-2 text-[12px] border border-[#D9CFC0] dark:border-[#3A352D] text-[#24211D] dark:text-[#EAE2D3] hover:border-[#141311] dark:hover:border-[#DFCCA2] cursor-pointer"
                            >
                              Duplicate
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                          <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                            Product Name
                          </label>
                          <input
                            type="text"
                            value={productDraft.name}
                            onChange={(e) =>
                              setProductDraft({ ...productDraft, name: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
                          />
                        </div>

                        <div>
                          <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                            Category
                          </label>
                          <select
                            value={productDraft.category}
                            onChange={(e) => {
                              const category = e.target.value as CategoryId;
                              setProductDraft({
                                ...productDraft,
                                category,
                                silhouette: SILHOUETTE_BY_CATEGORY[category][0],
                              });
                            }}
                            className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
                          >
                            {(Object.keys(CATEGORY_LABELS) as CategoryId[]).map((cat) => (
                              <option key={cat} value={cat}>
                                {CATEGORY_LABELS[cat]}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                            Price (₦ Naira)
                          </label>
                          <input
                            type="number"
                            min={0}
                            step={500}
                            value={productDraft.priceNgn}
                            onChange={(e) =>
                              setProductDraft({
                                ...productDraft,
                                priceNgn: Number(e.target.value),
                              })
                            }
                            className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D] tabular-nums focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
                          />
                        </div>

                        <div>
                          <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                            SKU Reference
                          </label>
                          <input
                            type="text"
                            value={productDraft.sku}
                            onChange={(e) =>
                              setProductDraft({ ...productDraft, sku: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
                          />
                        </div>

                        <div>
                          <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                            Available Sizes (comma separated)
                          </label>
                          <input
                            type="text"
                            value={sizesInput}
                            onChange={(e) => setSizesInput(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
                          />
                        </div>

                        <div>
                          <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                            Colour Name
                          </label>
                          <input
                            type="text"
                            value={productDraft.colorName}
                            onChange={(e) =>
                              setProductDraft({ ...productDraft, colorName: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
                          />
                        </div>

                        <div>
                          <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                            Swatch Colour
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={productDraft.colorHex}
                              onChange={(e) =>
                                setProductDraft({ ...productDraft, colorHex: e.target.value })
                              }
                              className="w-11 h-10 p-0.5 border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D] cursor-pointer"
                            />
                            <input
                              type="text"
                              value={productDraft.colorHex}
                              onChange={(e) =>
                                setProductDraft({ ...productDraft, colorHex: e.target.value })
                              }
                              className="flex-1 px-3 py-2 text-[13px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D] tabular-nums focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
                            />
                          </div>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                            Image URL (optional)
                          </label>
                          <input
                            type="text"
                            value={productDraft.imageUrl || ''}
                            placeholder="https://... or upload photo above"
                            onChange={(e) =>
                              setProductDraft({ ...productDraft, imageUrl: e.target.value })
                            }
                            className="w-full px-3.5 py-2 text-[13px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                          Description
                        </label>
                        <textarea
                          rows={3}
                          value={productDraft.description}
                          onChange={(e) =>
                            setProductDraft({ ...productDraft, description: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
                        />
                      </div>

                      <div>
                        <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                          Fabric &amp; Craftsmanship Note
                        </label>
                        <input
                          type="text"
                          value={productDraft.craftsmanshipNote}
                          onChange={(e) =>
                            setProductDraft({
                              ...productDraft,
                              craftsmanshipNote: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
                        />
                      </div>

                      <div className="flex flex-wrap gap-x-7 gap-y-3 pt-1">
                        <label className="inline-flex items-center gap-2 text-[13.5px] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={productDraft.inStock}
                            onChange={(e) =>
                              setProductDraft({ ...productDraft, inStock: e.target.checked })
                            }
                            className="w-4 h-4 accent-[#141311]"
                          />
                          In Stock
                        </label>
                        <label className="inline-flex items-center gap-2 text-[13.5px] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={productDraft.isNewArrival}
                            onChange={(e) =>
                              setProductDraft({
                                ...productDraft,
                                isNewArrival: e.target.checked,
                              })
                            }
                            className="w-4 h-4 accent-[#141311]"
                          />
                          New Arrival
                        </label>
                        <label className="inline-flex items-center gap-2 text-[13.5px] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={productDraft.isFeatured}
                            onChange={(e) =>
                              setProductDraft({
                                ...productDraft,
                                isFeatured: e.target.checked,
                              })
                            }
                            className="w-4 h-4 accent-[#141311]"
                          />
                          Featured on Homepage
                        </label>
                      </div>
                    </div>

                    <div className="px-5 sm:px-7 py-3.5 border-t border-[#E5DCCB] dark:border-[#2E2A23] bg-[#F6F2EA] dark:bg-[#1A1814] flex items-center justify-between gap-4 shrink-0">
                      <button
                        type="button"
                        onClick={handleDeleteProduct}
                        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#8C3B30] dark:text-[#E89B90] hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete Product
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 bg-[#141311] dark:bg-[#C6A667] hover:bg-[#2A2621] dark:hover:bg-[#D4B67B] text-[#FAF7F2] dark:text-[#141311] px-6 py-2.5 text-[13px] font-semibold cursor-pointer"
                      >
                        <Save className="w-4 h-4 text-[#DFCCA2] dark:text-[#141311]" />
                        Save Product
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-[#686054] dark:text-[#A99F8F] text-[14px]">
                    Select a product from the sidebar to edit.
                  </div>
                )}
              </div>
            )}

            {/* === TAB 3: HERO & STOREFRONT SECTIONS === */}
            {activeTab === 'sections' && (
              <div className="flex-1 flex flex-col min-h-0">
                <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-8 max-w-4xl">
                  <div>
                    <h2 className="font-serif text-[30px] font-medium text-[#141311] dark:text-[#F5EFE4] leading-none">
                      Hero &amp; Storefront Sections
                    </h2>
                    <p className="mt-2 text-[13.5px] text-[#686054] dark:text-[#A99F8F]">
                      Update the main welcome banner, campaign photograph, section titles, and spotlight item.
                    </p>
                  </div>

                  {/* Hero Editor */}
                  <div className="space-y-4 pt-5 border-t border-[#E5DCCB] dark:border-[#2E2A23]">
                    <h3 className="font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-[#8A6A2E] dark:text-[#DFCCA2]">
                      01. Campaign Hero Banner
                    </h3>

                    <div className="aspect-[16/7] w-full overflow-hidden bg-[#141311] border border-[#E5DCCB] dark:border-[#2E2A23] relative">
                      {contentDraft.heroImageUrl && (
                        <img
                          src={contentDraft.heroImageUrl}
                          alt="Hero preview"
                          className="w-full h-full object-cover object-[center_22%] opacity-85"
                        />
                      )}
                      <div className="absolute bottom-3 right-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => heroPhotoRef.current?.click()}
                          className="inline-flex items-center gap-1.5 bg-[#141311]/90 hover:bg-[#141311] text-[#FAF7F2] px-3.5 py-2 text-[12px] font-medium cursor-pointer"
                        >
                          <ImagePlus className="w-3.5 h-3.5 text-[#DFCCA2]" />
                          Change Hero Image
                        </button>
                        <input
                          ref={heroPhotoRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            compressImageToDataUrl(file, 1400, (url) => {
                              setContentDraft((prev) => ({ ...prev, heroImageUrl: url }));
                              flashStatus('Hero image loaded. Click Save Sections to apply.');
                            });
                            e.target.value = '';
                          }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                          Hero Kicker Line
                        </label>
                        <input
                          type="text"
                          value={contentDraft.heroKicker}
                          onChange={(e) =>
                            setContentDraft({ ...contentDraft, heroKicker: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border border-[#D9CFC0] dark:border-[#3A352D]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                          Primary CTA Button Label
                        </label>
                        <input
                          type="text"
                          value={contentDraft.heroPrimaryCta}
                          onChange={(e) =>
                            setContentDraft({ ...contentDraft, heroPrimaryCta: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                          Hero Main Headline
                        </label>
                        <input
                          type="text"
                          value={contentDraft.heroHeadline}
                          onChange={(e) =>
                            setContentDraft({ ...contentDraft, heroHeadline: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-[15px] font-serif bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                          Hero Subtitle
                        </label>
                        <textarea
                          rows={2}
                          value={contentDraft.heroSubtitle}
                          onChange={(e) =>
                            setContentDraft({ ...contentDraft, heroSubtitle: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section Titles */}
                  <div className="space-y-4 pt-5 border-t border-[#E5DCCB] dark:border-[#2E2A23]">
                    <h3 className="font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-[#8A6A2E] dark:text-[#DFCCA2]">
                      02. Section Headings &amp; Seasonal Spotlight
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                          Featured Section Kicker
                        </label>
                        <input
                          type="text"
                          value={contentDraft.featuredKicker}
                          onChange={(e) =>
                            setContentDraft({ ...contentDraft, featuredKicker: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                          Featured Section Heading
                        </label>
                        <input
                          type="text"
                          value={contentDraft.featuredHeading}
                          onChange={(e) =>
                            setContentDraft({ ...contentDraft, featuredHeading: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                          Catalogue Section Kicker
                        </label>
                        <input
                          type="text"
                          value={contentDraft.shopKicker}
                          onChange={(e) =>
                            setContentDraft({ ...contentDraft, shopKicker: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                          Catalogue Section Heading
                        </label>
                        <input
                          type="text"
                          value={contentDraft.shopHeading}
                          onChange={(e) =>
                            setContentDraft({ ...contentDraft, shopHeading: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                          Seasonal Spotlight Featured Product
                        </label>
                        <select
                          value={contentDraft.spotlightProductId}
                          onChange={(e) =>
                            setContentDraft({
                              ...contentDraft,
                              spotlightProductId: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                        >
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} — {formatNaira(p.priceNgn)} ({p.imageUrl ? 'Photo' : 'SVG'})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 sm:px-8 py-3.5 border-t border-[#E5DCCB] dark:border-[#2E2A23] bg-[#F6F2EA] dark:bg-[#1A1814] flex justify-end shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSaveContent('Hero & Sections')}
                    className="inline-flex items-center gap-2 bg-[#141311] dark:bg-[#C6A667] hover:bg-[#2A2621] dark:hover:bg-[#D4B67B] text-[#FAF7F2] dark:text-[#141311] px-6 py-2.5 text-[13px] font-semibold cursor-pointer"
                  >
                    <Save className="w-4 h-4 text-[#DFCCA2] dark:text-[#141311]" />
                    Save Sections
                  </button>
                </div>
              </div>
            )}

            {/* === TAB 4: ABOUT & METRICS === */}
            {activeTab === 'about' && (
              <div className="flex-1 flex flex-col min-h-0">
                <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6 max-w-4xl">
                  <div>
                    <h2 className="font-serif text-[30px] font-medium text-[#141311] dark:text-[#F5EFE4] leading-none">
                      About Us &amp; Trust Metrics
                    </h2>
                    <p className="mt-2 text-[13.5px] text-[#686054] dark:text-[#A99F8F]">
                      Shape your boutique story and the four highlight figures displayed beside it.
                    </p>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-[#E5DCCB] dark:border-[#2E2A23]">
                    <div>
                      <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                        Section Kicker
                      </label>
                      <input
                        type="text"
                        value={contentDraft.aboutKicker}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, aboutKicker: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                        About Heading
                      </label>
                      <input
                        type="text"
                        value={contentDraft.aboutHeading}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, aboutHeading: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-[15px] font-serif bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                        Story Paragraph 1
                      </label>
                      <textarea
                        rows={3}
                        value={contentDraft.aboutParagraph1}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, aboutParagraph1: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                        Story Paragraph 2
                      </label>
                      <textarea
                        rows={3}
                        value={contentDraft.aboutParagraph2}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, aboutParagraph2: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#E5DCCB] dark:border-[#2E2A23] space-y-4">
                    <h3 className="font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-[#8A6A2E] dark:text-[#DFCCA2]">
                      Four Highlight Metrics
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {contentDraft.aboutMetrics.map((metric, idx) => (
                        <div
                          key={idx}
                          className="p-4 bg-[#F6F2EA] dark:bg-[#1A1814] border border-[#E5DCCB] dark:border-[#2E2A23] space-y-2.5"
                        >
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={metric.value}
                              placeholder="Value"
                              onChange={(e) => {
                                const next = [...contentDraft.aboutMetrics];
                                next[idx] = { ...next[idx], value: e.target.value };
                                setContentDraft({ ...contentDraft, aboutMetrics: next });
                              }}
                              className="w-24 px-3 py-1.5 text-[14px] font-serif font-semibold bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                            />
                            <input
                              type="text"
                              value={metric.label}
                              placeholder="Label"
                              onChange={(e) => {
                                const next = [...contentDraft.aboutMetrics];
                                next[idx] = { ...next[idx], label: e.target.value };
                                setContentDraft({ ...contentDraft, aboutMetrics: next });
                              }}
                              className="flex-1 px-3 py-1.5 text-[13px] font-medium bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                            />
                          </div>
                          <input
                            type="text"
                            value={metric.description}
                            placeholder="Description"
                            onChange={(e) => {
                              const next = [...contentDraft.aboutMetrics];
                              next[idx] = { ...next[idx], description: e.target.value };
                              setContentDraft({ ...contentDraft, aboutMetrics: next });
                            }}
                            className="w-full px-3 py-1.5 text-[12.5px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="px-5 sm:px-8 py-3.5 border-t border-[#E5DCCB] dark:border-[#2E2A23] bg-[#F6F2EA] dark:bg-[#1A1814] flex justify-end shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSaveContent('About Us & Metrics')}
                    className="inline-flex items-center gap-2 bg-[#141311] dark:bg-[#C6A667] hover:bg-[#2A2621] dark:hover:bg-[#D4B67B] text-[#FAF7F2] dark:text-[#141311] px-6 py-2.5 text-[13px] font-semibold cursor-pointer"
                  >
                    <Save className="w-4 h-4 text-[#DFCCA2] dark:text-[#141311]" />
                    Save About Section
                  </button>
                </div>
              </div>
            )}

            {/* === TAB 5: DELIVERY ZONES & PRICING === */}
            {activeTab === 'delivery' && (
              <div className="flex-1 flex flex-col min-h-0">
                <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6 max-w-4xl">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <h2 className="font-serif text-[30px] font-medium text-[#141311] dark:text-[#F5EFE4] leading-none">
                        Delivery Zones &amp; Fees
                      </h2>
                      <p className="mt-2 text-[13.5px] text-[#686054] dark:text-[#A99F8F]">
                        Configure Nigerian shipping estimates, courier fees in Naira, and free Port Harcourt delivery rules.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddZone}
                      className="inline-flex items-center gap-1.5 border border-[#141311] text-[#141311] dark:text-[#F5EFE4] hover:bg-[#141311] hover:text-[#FAF7F2] dark:hover:bg-[#C6A667] dark:hover:text-[#141311] px-4 py-2 text-[12.5px] font-semibold cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      Add Zone
                    </button>
                  </div>

                  <div className="p-5 bg-[#F3EDE2] dark:bg-[#211E19] border border-[#E5DCCB] dark:border-[#2E2A23] flex flex-col sm:flex-row sm:items-end gap-4">
                    <div className="flex-1">
                      <label className="block text-[12px] font-semibold text-[#141311] dark:text-[#F5EFE4] mb-1">
                        Free Port Harcourt Delivery Threshold (₦)
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={5000}
                        value={contentDraft.freeLagosThresholdNgn}
                        onChange={(e) =>
                          setContentDraft({
                            ...contentDraft,
                            freeLagosThresholdNgn: Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="w-full sm:w-56 px-3.5 py-2 text-[14px] bg-[#FAF7F2] dark:bg-[#1E1B17] border dark:text-[#F5EFE4] border-[#D9CFC0] dark:border-[#3A352D] tabular-nums"
                      />
                    </div>
                    <p className="text-[12.5px] text-[#686054] dark:text-[#A99F8F]">
                      Applies automatically in the Shopping Bag drawer to zones marked as Port Harcourt-eligible.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {contentDraft.deliveryZones.map((zone, idx) => (
                      <div
                        key={zone.id}
                        className="p-4 bg-[#FAF7F2] dark:bg-[#191714] border border-[#E5DCCB] dark:border-[#2E2A23] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                      >
                        <div className="sm:col-span-5">
                          <label className="block text-[11px] uppercase tracking-[0.08em] text-[#686054] dark:text-[#A99F8F] mb-1">
                            Zone / City Label
                          </label>
                          <input
                            type="text"
                            value={zone.label}
                            onChange={(e) => {
                              const next = [...contentDraft.deliveryZones];
                              next[idx] = { ...next[idx], label: e.target.value };
                              setContentDraft({ ...contentDraft, deliveryZones: next });
                            }}
                            className="w-full px-3 py-2 text-[13px] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block text-[11px] uppercase tracking-[0.08em] text-[#686054] dark:text-[#A99F8F] mb-1">
                            Delivery Window
                          </label>
                          <input
                            type="text"
                            value={zone.estimate}
                            onChange={(e) => {
                              const next = [...contentDraft.deliveryZones];
                              next[idx] = { ...next[idx], estimate: e.target.value };
                              setContentDraft({ ...contentDraft, deliveryZones: next });
                            }}
                            className="w-full px-3 py-2 text-[13px] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] uppercase tracking-[0.08em] text-[#686054] dark:text-[#A99F8F] mb-1">
                            Fee (₦)
                          </label>
                          <input
                            type="number"
                            min={0}
                            step={500}
                            value={zone.feeNgn}
                            onChange={(e) => {
                              const next = [...contentDraft.deliveryZones];
                              next[idx] = {
                                ...next[idx],
                                feeNgn: Math.max(0, Number(e.target.value)),
                              };
                              setContentDraft({ ...contentDraft, deliveryZones: next });
                            }}
                            className="w-full px-3 py-2 text-[13px] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D] tabular-nums"
                          />
                        </div>
                        <div className="sm:col-span-2 flex items-center justify-between gap-2 pb-1.5">
                          <label className="inline-flex items-center gap-1.5 text-[11.5px] text-[#3F3A32] dark:text-[#CFC6B6] cursor-pointer whitespace-nowrap">
                            <input
                              type="checkbox"
                              checked={zone.freeThresholdNgn !== undefined}
                              onChange={(e) => {
                                const next = [...contentDraft.deliveryZones];
                                next[idx] = {
                                  ...next[idx],
                                  freeThresholdNgn: e.target.checked
                                    ? contentDraft.freeLagosThresholdNgn
                                    : undefined,
                                };
                                setContentDraft({ ...contentDraft, deliveryZones: next });
                              }}
                              className="w-3.5 h-3.5 accent-[#141311]"
                            />
                            Free rule
                          </label>
                          {contentDraft.deliveryZones.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setContentDraft({
                                  ...contentDraft,
                                  deliveryZones: contentDraft.deliveryZones.filter(
                                    (z) => z.id !== zone.id
                                  ),
                                })
                              }
                              className="text-[#686054] dark:text-[#A99F8F] hover:text-[#8C3B30] cursor-pointer"
                              aria-label={`Remove ${zone.label}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="px-5 sm:px-8 py-3.5 border-t border-[#E5DCCB] dark:border-[#2E2A23] bg-[#F6F2EA] dark:bg-[#1A1814] flex justify-end shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSaveContent('Delivery Zones')}
                    className="inline-flex items-center gap-2 bg-[#141311] dark:bg-[#C6A667] hover:bg-[#2A2621] dark:hover:bg-[#D4B67B] text-[#FAF7F2] dark:text-[#141311] px-6 py-2.5 text-[13px] font-semibold cursor-pointer"
                  >
                    <Save className="w-4 h-4 text-[#DFCCA2] dark:text-[#141311]" />
                    Save Delivery Settings
                  </button>
                </div>
              </div>
            )}

            {/* === TAB 6: CONTACT & BRAND === */}
            {activeTab === 'contact' && (
              <div className="flex-1 flex flex-col min-h-0">
                <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6 max-w-3xl">
                  <div>
                    <h2 className="font-serif text-[30px] font-medium text-[#141311] dark:text-[#F5EFE4] leading-none">
                      Contact &amp; Brand Details
                    </h2>
                    <p className="mt-2 text-[13.5px] text-[#686054] dark:text-[#A99F8F]">
                      Changes here immediately update the header, WhatsApp checkout buttons, product modals, and footer.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#E5DCCB] dark:border-[#2E2A23]">
                    <div>
                      <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                        Boutique Name
                      </label>
                      <input
                        type="text"
                        value={contentDraft.brandName}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, brandName: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border border-[#D9CFC0] dark:border-[#3A352D]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                        Brand Tagline
                      </label>
                      <input
                        type="text"
                        value={contentDraft.tagline}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, tagline: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                        WhatsApp Display Number
                      </label>
                      <input
                        type="text"
                        value={contentDraft.whatsappDisplay}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, whatsappDisplay: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                        WhatsApp International Digits (wa.me)
                      </label>
                      <input
                        type="text"
                        value={contentDraft.whatsappIntl}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, whatsappIntl: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D] tabular-nums"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                        Boutique Email
                      </label>
                      <input
                        type="email"
                        value={contentDraft.email}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, email: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                        Showroom / Dispatch Address
                      </label>
                      <input
                        type="text"
                        value={contentDraft.address}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, address: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                        Opening Hours
                      </label>
                      <input
                        type="text"
                        value={contentDraft.openingHours}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, openingHours: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#191714] border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                        Footer Brand Description
                      </label>
                      <textarea
                        rows={2}
                        value={contentDraft.footerAbout}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, footerAbout: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#1E1B17] border dark:text-[#F5EFE4] border-[#D9CFC0] dark:border-[#3A352D]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                        Instagram Handle
                      </label>
                      <input
                        type="text"
                        placeholder="@montuallure"
                        value={contentDraft.instagramHandle}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, instagramHandle: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#1E1B17] border dark:text-[#F5EFE4] border-[#D9CFC0] dark:border-[#3A352D]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                        CAC Registration No. (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. BN 1234567"
                        value={contentDraft.cacNumber}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, cacNumber: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#1E1B17] border dark:text-[#F5EFE4] border-[#D9CFC0] dark:border-[#3A352D]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                        48-Hour Exchange Policy Summary
                      </label>
                      <textarea
                        rows={2}
                        value={contentDraft.exchangePolicySummary}
                        onChange={(e) =>
                          setContentDraft({
                            ...contentDraft,
                            exchangePolicySummary: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:bg-[#1E1B17] border dark:text-[#F5EFE4] border-[#D9CFC0] dark:border-[#3A352D]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                        Instagram Handle
                      </label>
                      <input
                        type="text"
                        placeholder="@montuallure"
                        value={contentDraft.instagramHandle || ''}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, instagramHandle: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:text-[#F5EFE4] dark:bg-[#1E1B17] border border-[#D9CFC0] dark:border-[#3A352D]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                        TikTok Handle
                      </label>
                      <input
                        type="text"
                        placeholder="@montuallure"
                        value={contentDraft.tiktokHandle || ''}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, tiktokHandle: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:text-[#F5EFE4] dark:bg-[#1E1B17] border border-[#D9CFC0] dark:border-[#3A352D]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                        Google Maps Directions URL
                      </label>
                      <input
                        type="url"
                        placeholder="https://www.google.com/maps/search/?api=1&query=..."
                        value={contentDraft.googleMapsUrl || ''}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, googleMapsUrl: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:text-[#F5EFE4] dark:bg-[#1E1B17] border border-[#D9CFC0] dark:border-[#3A352D]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                        Accepted Payment Methods Note
                      </label>
                      <textarea
                        rows={2}
                        value={contentDraft.paymentMethodsNote || ''}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, paymentMethodsNote: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:text-[#F5EFE4] dark:bg-[#1E1B17] border border-[#D9CFC0] dark:border-[#3A352D]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] mb-1">
                        Returns &amp; Size Exchange Policy Summary
                      </label>
                      <textarea
                        rows={2}
                        value={contentDraft.returnPolicySummary || ''}
                        onChange={(e) =>
                          setContentDraft({ ...contentDraft, returnPolicySummary: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF7F2] dark:text-[#F5EFE4] dark:bg-[#1E1B17] border border-[#D9CFC0] dark:border-[#3A352D]"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <a
                      href={buildWhatsAppUrl(
                        `Test message from ${contentDraft.brandName} Admin Console.`,
                        contentDraft.whatsappIntl
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#8A6A2E] dark:text-[#DFCCA2] hover:text-[#141311] dark:hover:text-[#FAF7F2]"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Test WhatsApp Link ({contentDraft.whatsappDisplay})
                    </a>
                  </div>
                </div>

                <div className="px-5 sm:px-8 py-3.5 border-t border-[#E5DCCB] dark:border-[#2E2A23] bg-[#F6F2EA] dark:bg-[#1A1814] flex justify-end shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSaveContent('Contact & Brand Details')}
                    className="inline-flex items-center gap-2 bg-[#141311] dark:bg-[#C6A667] hover:bg-[#2A2621] dark:hover:bg-[#D4B67B] text-[#FAF7F2] dark:text-[#141311] px-6 py-2.5 text-[13px] font-semibold cursor-pointer"
                  >
                    <Save className="w-4 h-4 text-[#DFCCA2] dark:text-[#141311]" />
                    Save Brand Details
                  </button>
                </div>
              </div>
            )}

            {/* === TAB 7: ORDERS LOG === */}
            {activeTab === 'orders' && (
              <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5DCCB] dark:border-[#2E2A23] pb-5">
                  <div>
                    <h2 className="font-serif text-[30px] font-medium text-[#141311] dark:text-[#F5EFE4] leading-none">
                      WhatsApp Orders Log
                    </h2>
                    <p className="mt-2 text-[13.5px] text-[#686054] dark:text-[#A99F8F]">
                      Every order prepared through the Shopping Bag drawer is recorded here for follow-up.
                    </p>
                  </div>
                  {orders.length > 0 && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleExportOrdersCsv}
                        className="inline-flex items-center gap-1.5 border border-[#141311] text-[#141311] dark:text-[#F5EFE4] hover:bg-[#141311] hover:text-[#FAF7F2] dark:hover:bg-[#C6A667] dark:hover:text-[#141311] px-3.5 py-2 text-[12px] font-semibold cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Export CSV
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClearOrders();
                          flashStatus('Order log cleared.');
                        }}
                        className="px-3.5 py-2 text-[12px] border border-[#D9CFC0] dark:border-[#3A352D] text-[#8C3B30] dark:text-[#E89B90] hover:border-[#8C3B30] cursor-pointer"
                      >
                        Clear All
                      </button>
                    </div>
                  )}
                </div>

                {/* Order KPIs */}
                <div className="grid grid-cols-3 border-t border-l border-[#E5DCCB] dark:border-[#2E2A23]">
                  <div className="p-4 border-r border-b border-[#E5DCCB] dark:border-[#2E2A23]">
                    <p className="text-[11px] uppercase tracking-[0.1em] text-[#686054] dark:text-[#A99F8F]">
                      Total Orders
                    </p>
                    <p className="mt-1.5 font-serif text-[28px] text-[#141311] dark:text-[#F5EFE4] tabular-nums leading-none">
                      {orders.length}
                    </p>
                  </div>
                  <div className="p-4 border-r border-b border-[#E5DCCB] dark:border-[#2E2A23]">
                    <p className="text-[11px] uppercase tracking-[0.1em] text-[#686054] dark:text-[#A99F8F]">
                      Pending
                    </p>
                    <p className="mt-1.5 font-serif text-[28px] text-[#8A6A2E] dark:text-[#DFCCA2] tabular-nums leading-none">
                      {auditStats.pendingOrders}
                    </p>
                  </div>
                  <div className="p-4 border-r border-b border-[#E5DCCB] dark:border-[#2E2A23]">
                    <p className="text-[11px] uppercase tracking-[0.1em] text-[#686054] dark:text-[#A99F8F]">
                      Active Volume
                    </p>
                    <p className="mt-1.5 font-serif text-[24px] sm:text-[28px] text-[#141311] dark:text-[#F5EFE4] tabular-nums leading-none">
                      {formatNaira(auditStats.orderRevenue)}
                    </p>
                  </div>
                </div>

                {orders.length === 0 ? (
                  <div className="py-16 text-center border border-[#E5DCCB] dark:border-[#2E2A23] bg-[#F6F2EA] dark:bg-[#1A1814]">
                    <ClipboardList className="w-9 h-9 text-[#C6A667] mx-auto stroke-[1.3]" />
                    <p className="mt-3 font-serif text-2xl text-[#141311] dark:text-[#F5EFE4]">No orders logged yet</p>
                    <p className="mt-1.5 text-[13.5px] text-[#686054] dark:text-[#A99F8F] max-w-sm mx-auto">
                      When a customer completes checkout in the Shopping Bag drawer, the order summary appears here automatically.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div
                        key={order.orderRef}
                        className="border border-[#E5DCCB] dark:border-[#2E2A23] bg-[#FAF7F2] dark:bg-[#191714] p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#EDE6DA] dark:border-[#2A2620]">
                          <div>
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <span className="font-serif text-[22px] font-medium text-[#141311] dark:text-[#F5EFE4] tabular-nums">
                                #{order.orderRef}
                              </span>
                              <span className="text-[12px] text-[#686054] dark:text-[#A99F8F]">· {order.createdAt}</span>
                            </div>
                            <p className="mt-0.5 text-[13px] text-[#3F3A32] dark:text-[#CFC6B6]">
                              <span className="font-medium">{order.customer.fullName}</span> ·{' '}
                              <span className="tabular-nums">{order.customer.phone}</span> ·{' '}
                              {order.zoneLabel}
                            </p>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <select
                              value={order.status}
                              onChange={(e) =>
                                onUpdateOrderStatus(order.orderRef, e.target.value as OrderStatus)
                              }
                              aria-label={`Order status for ${order.orderRef}`}
                              className="px-3 py-1.5 text-[12px] font-medium border dark:text-[#F5EFE4] dark:bg-[#1E1B17] border-[#D9CFC0] dark:border-[#3A352D] bg-[#F6F2EA] dark:bg-[#1A1814] text-[#141311] dark:text-[#F5EFE4]"
                            >
                              {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => (
                                <option key={st} value={st}>
                                  {ORDER_STATUS_LABELS[st]}
                                </option>
                              ))}
                            </select>
                            <span className="text-[16px] font-semibold text-[#141311] dark:text-[#F5EFE4] tabular-nums">
                              {formatNaira(order.totalNgn)}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-1 text-[13px] text-[#3F3A32] dark:text-[#CFC6B6]">
                          {order.items.map((item, i) => (
                            <div key={i} className="flex justify-between gap-4">
                              <span>
                                {item.name} ({item.size}) × {item.quantity}
                              </span>
                              <span className="tabular-nums">{formatNaira(item.lineTotalNgn)}</span>
                            </div>
                          ))}
                          {order.customer.address && (
                            <p className="pt-1 text-[12px] text-[#686054] dark:text-[#A99F8F]">
                              Address: {order.customer.address}
                            </p>
                          )}
                        </div>

                        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <a
                              href={buildWhatsAppUrl(
                                order.whatsappMessage,
                                siteContent.whatsappIntl
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#8A6A2E] dark:text-[#DFCCA2] hover:text-[#141311] dark:hover:text-[#FAF7F2]"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              Open in WhatsApp
                            </a>
                            <button
                              type="button"
                              onClick={() => handleCopyOrder(order)}
                              className="inline-flex items-center gap-1.5 text-[12.5px] text-[#686054] dark:text-[#A99F8F] hover:text-[#141311] dark:hover:text-[#FAF7F2] cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              {copiedOrderRef === order.orderRef ? 'Copied' : 'Copy Summary'}
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteOrder(order.orderRef)}
                            className="text-[12px] text-[#8C3B30] dark:text-[#E89B90] hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
