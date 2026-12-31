/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Crosshair,
  MessageCircle,
  Search,
  Settings2,
} from 'lucide-react';
import {
  AdminTabId,
  CartItem,
  ConfirmedOrder,
  FilterCategoryId,
  OrderStatus,
  Product,
  SiteContent,
} from './types/boutique';
import {
  CATEGORY_LABELS,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_CONTENT,
  STORAGE_KEYS,
  buildSingleProductWhatsAppMessage,
  buildWhatsAppUrl,
  formatNaira,
} from './data/products';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { AdminConsole } from './components/AdminConsole';
import { AdminCursorOverlay } from './components/AdminCursorOverlay';
import { Footer } from './components/Footer';
import { ProductVisual } from './components/ProductVisual';
import { BottomNav } from './components/BottomNav';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

const FILTER_TABS: Array<{ id: FilterCategoryId; label: string }> = [
  { id: 'all', label: 'All Pieces' },
  { id: 'mens-shoes', label: "Men's Shoes" },
  { id: 'mens-clothing', label: "Men's Clothing" },
  { id: 'womens-clothing', label: "Women's Clothing" },
  { id: 'bags', label: 'Bags & Handbags' },
  { id: 'new-arrivals', label: 'New Arrivals' },
];

function loadInitialProducts(): Product[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as Product[];
      }
    }
  } catch {
    // Ignore storage parse failures
  }
  return DEFAULT_PRODUCTS;
}

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CART);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed as CartItem[];
      }
    }
  } catch {
    // Ignore storage parse failures
  }
  return [];
}

function loadInitialSiteContent(): SiteContent {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SITE_CONTENT);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          ...DEFAULT_SITE_CONTENT,
          ...parsed,
          aboutMetrics:
            Array.isArray(parsed.aboutMetrics) && parsed.aboutMetrics.length > 0
              ? parsed.aboutMetrics
              : DEFAULT_SITE_CONTENT.aboutMetrics,
          deliveryZones:
            Array.isArray(parsed.deliveryZones) && parsed.deliveryZones.length > 0
              ? parsed.deliveryZones
              : DEFAULT_SITE_CONTENT.deliveryZones,
        };
      }
    }
  } catch {
    // Ignore storage parse failures
  }
  return DEFAULT_SITE_CONTENT;
}

function loadInitialOrders(): ConfirmedOrder[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed as ConfirmedOrder[];
      }
    }
  } catch {
    // Ignore storage parse failures
  }
  return [];
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(loadInitialProducts);
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [siteContent, setSiteContent] = useState<SiteContent>(loadInitialSiteContent);
  const [orders, setOrders] = useState<ConfirmedOrder[]>(loadInitialOrders);

  const [activeCategory, setActiveCategory] = useState<FilterCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);

  // Theme state (Light warm ivory / Dark midnight obsidian)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.THEME) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  // Admin Console + On-Page Admin Cursor state
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminTab, setAdminTab] = useState<AdminTabId>('audit');
  const [adminProductId, setAdminProductId] = useState<string | undefined>(undefined);
  const [adminCursorActive, setAdminCursorActive] = useState(false);
  const [cursorUndoStack, setCursorUndoStack] = useState<
    Array<{ products: Product[]; siteContent: SiteContent }>
  >([]);

  const [toastText, setToastText] = useState<string>('');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    } catch {
      // Storage quota reached
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {
      // Ignore storage error
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SITE_CONTENT, JSON.stringify(siteContent));
    } catch {
      // Storage quota reached
    }
  }, [siteContent]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {
      // Ignore storage error
    }
  }, [orders]);

  // Global keyboard shortcut: Ctrl/Cmd + Shift + A toggles Admin Cursor mode
  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setAdminOpen(false);
        setSelectedProduct(null);
        setCartOpen(false);
        setAdminCursorActive((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const showToast = useCallback((message: string) => {
    setToastText(message);
    window.setTimeout(() => {
      setToastText((current) => (current === message ? '' : current));
    }, 2600);
  }, []);

  const openAdminConsole = useCallback((tab: AdminTabId = 'audit', productId?: string) => {
    setAdminCursorActive(false);
    setSelectedProduct(null);
    setCartOpen(false);
    setAdminTab(tab);
    setAdminProductId(productId);
    setAdminOpen(true);
  }, []);

  const enableAdminCursor = useCallback((scrollToId?: string) => {
    setAdminOpen(false);
    setSelectedProduct(null);
    setCartOpen(false);
    setAdminCursorActive(true);
    if (scrollToId) {
      window.setTimeout(() => {
        const el = document.getElementById(scrollToId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }, []);

  const handleAddToCart = (product: Product, size: string) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (entry) => entry.productId === product.id && entry.size === size
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { productId: product.id, size, quantity: 1 }];
    });
    showToast(`Added ${product.name} (${size}) to your bag`);
  };

  const handleQuickAdd = (product: Product) => {
    const defaultSize = product.sizes[0] || 'One Size';
    handleAddToCart(product, defaultSize);
  };

  const handleUpdateQuantity = (productId: string, size: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, size: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.size === size))
    );
  };

  const handleClearCart = () => setCart([]);

  const handleOrderCreated = (order: ConfirmedOrder) => {
    setOrders((prev) => [order, ...prev]);
  };

  const handleUpdateOrderStatus = (orderRef: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.orderRef === orderRef ? { ...order, status } : order))
    );
  };

  const handleDeleteOrder = (orderRef: string) => {
    setOrders((prev) => prev.filter((order) => order.orderRef !== orderRef));
  };

  const handleClearOrders = () => setOrders([]);

  const handleResetProducts = () => {
    setProducts(DEFAULT_PRODUCTS);
    localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
  };

  const handleResetSiteContent = () => {
    setSiteContent(DEFAULT_SITE_CONTENT);
    localStorage.removeItem(STORAGE_KEYS.SITE_CONTENT);
  };

  const handleCursorSaveProducts = useCallback(
    (next: Product[]) => {
      setCursorUndoStack((prev) => [...prev.slice(-19), { products, siteContent }]);
      setProducts(next);
    },
    [products, siteContent]
  );

  const handleCursorSaveSiteContent = useCallback(
    (next: SiteContent) => {
      setCursorUndoStack((prev) => [...prev.slice(-19), { products, siteContent }]);
      setSiteContent(next);
    },
    [products, siteContent]
  );

  const handleCursorUndo = useCallback(() => {
    setCursorUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const snapshot = prev[prev.length - 1];
      setProducts(snapshot.products);
      setSiteContent(snapshot.siteContent);
      return prev.slice(0, -1);
    });
  }, []);

  const scrollToShopWithCategory = (category: FilterCategoryId) => {
    setActiveCategory(category);
    const el = document.getElementById('shop');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const totalBagCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  // Flagship featured pieces (4 departments)
  const featuredPieces = useMemo(() => {
    const flagged = products.filter((p) => p.isFeatured);
    return (flagged.length >= 4 ? flagged : products).slice(0, 4);
  }, [products]);

  // Spotlight secondary editorial piece
  const spotlightPiece = useMemo(() => {
    return (
      products.find((p) => p.id === siteContent.spotlightProductId) ||
      products.find((p) => p.imageUrl && !featuredPieces.some((f) => f.id === p.id)) ||
      null
    );
  }, [products, featuredPieces, siteContent.spotlightProductId]);

  // Filtered & sorted main catalogue
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matches = products.filter((product) => {
      if (activeCategory === 'new-arrivals' && !product.isNewArrival) return false;
      if (
        activeCategory !== 'all' &&
        activeCategory !== 'new-arrivals' &&
        product.category !== activeCategory
      ) {
        return false;
      }

      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        CATEGORY_LABELS[product.category].toLowerCase().includes(q) ||
        product.colorName.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q)
      );
    });

    const sorted = [...matches];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.priceNgn - b.priceNgn);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.priceNgn - a.priceNgn);
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival));
    } else {
      sorted.sort((a, b) => {
        const scoreA = (a.isFeatured ? 4 : 0) + (a.imageUrl ? 2 : 0) + (a.isNewArrival ? 1 : 0);
        const scoreB = (b.isFeatured ? 4 : 0) + (b.imageUrl ? 2 : 0) + (b.isNewArrival ? 1 : 0);
        return scoreB - scoreA;
      });
    }

    return sorted;
  }, [products, activeCategory, searchQuery, sortBy]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] dark:bg-[#11100E] text-[#24211D] dark:text-[#EAE2D3] transition-colors">
      <Header
        siteContent={siteContent}
        bagCount={totalBagCount}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenCart={() => setCartOpen(true)}
        onOpenAdmin={() => openAdminConsole('audit')}
        onSelectCategoryAndScroll={scrollToShopWithCategory}
      />

      <main className="flex-1">
        {/* 1. Campaign Hero */}
        <Hero
          siteContent={siteContent}
          onExplore={() => scrollToShopWithCategory('all')}
        />

        {/* 2. Featured Collection & New Arrivals Editorial Showcase */}
        <section id="new-arrivals" className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <div
            data-admin-section="sections"
            data-admin-focus="featured-heading"
            data-admin-label="Signature Edit Heading"
            data-admin-hint="Click to edit featured section title & kicker"
            className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E5DCCB] dark:border-[#2E2A23]"
          >
            <div>
              <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#8A6A2E] dark:text-[#DFCCA2] font-medium">
                {siteContent.featuredKicker}
              </p>
              <h2 className="mt-2 font-serif text-[32px] sm:text-[40px] font-medium leading-[1.1] text-[#141311] dark:text-[#F5EFE4]">
                {siteContent.featuredHeading}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => scrollToShopWithCategory('new-arrivals')}
              className="self-start md:self-auto inline-flex items-center gap-2 text-[13px] font-medium text-[#141311] dark:text-[#EAE2D3] hover:text-[#8A6A2E] dark:hover:text-[#DFCCA2] border-b border-[#141311]/40 dark:border-[#DFCCA2]/40 hover:border-[#8A6A2E] pb-1 transition-colors cursor-pointer"
            >
              View All New Arrivals
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
            {featuredPieces.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onView={setSelectedProduct}
                onQuickAdd={handleQuickAdd}
              />
            ))}
          </div>

          {/* Balanced Editorial Spotlight */}
          {spotlightPiece && (
            <div
              data-admin-section="sections"
              data-admin-focus="spotlight"
              data-admin-label={`Seasonal Spotlight · ${spotlightPiece.name}`}
              data-admin-hint="Click to swap the spotlighted piece or inspect it"
              className="mt-20 grid grid-cols-1 lg:grid-cols-12 items-stretch bg-[#F3EDE2] dark:bg-[#191714] border border-[#E5DCCB] dark:border-[#2E2A23]"
            >
              <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto lg:min-h-[460px] overflow-hidden bg-[#EBE3D6] dark:bg-[#211E1A]">
                <ProductVisual product={spotlightPiece} />
              </div>

              <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-center">
                <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#8A6A2E] dark:text-[#DFCCA2] font-medium">
                  Seasonal Spotlight · {CATEGORY_LABELS[spotlightPiece.category]}
                </p>
                <h3 className="mt-3 font-serif text-[30px] sm:text-[38px] font-medium leading-[1.15] text-[#141311] dark:text-[#F5EFE4]">
                  {spotlightPiece.name}
                </h3>
                <p className="mt-3 text-[20px] font-semibold text-[#141311] dark:text-[#FAF7F2] tabular-nums">
                  {formatNaira(spotlightPiece.priceNgn)}
                </p>
                <p className="mt-4 text-[14.5px] leading-[1.7] text-[#3F3A32] dark:text-[#CFC6B6] max-w-lg">
                  {spotlightPiece.description}
                </p>
                <p className="mt-3 text-[12.5px] text-[#686054] dark:text-[#A99F8F]">
                  {spotlightPiece.craftsmanshipNote}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(spotlightPiece)}
                    className="bg-[#141311] dark:bg-[#C6A667] hover:bg-[#2A2621] dark:hover:bg-[#D4B67B] text-[#FAF7F2] dark:text-[#141311] px-6 py-3.5 text-[12.5px] font-semibold tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Select Size &amp; Buy
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      buildSingleProductWhatsAppMessage(
                        spotlightPiece,
                        spotlightPiece.sizes[0] || 'One Size',
                        siteContent.brandName
                      ),
                      siteContent.whatsappIntl
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-[#141311] dark:border-[#C6A667]/70 text-[#141311] dark:text-[#F5EFE4] hover:bg-[#FAF7F2] dark:hover:bg-[#24201B] px-5 py-3.5 text-[12.5px] font-semibold tracking-[0.04em] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 text-[#8A6A2E] dark:text-[#DFCCA2]" />
                    Order on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 3. Full Shoppable Boutique Catalogue with Category Tabs */}
        <section
          id="shop"
          className="bg-[#F6F2EA] dark:bg-[#161411] border-y border-[#E5DCCB] dark:border-[#2C2822] py-16 sm:py-24 transition-colors"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div
              data-admin-section="sections"
              data-admin-focus="shop-heading"
              data-admin-label="Complete Collection Heading"
              data-admin-hint="Click to edit catalogue title & kicker"
              className="flex flex-col md:flex-row md:items-end justify-between gap-4"
            >
              <div>
                <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#8A6A2E] dark:text-[#DFCCA2] font-medium">
                  {siteContent.shopKicker}
                </p>
                <h2 className="mt-2 font-serif text-[32px] sm:text-[40px] font-medium leading-[1.1] text-[#141311] dark:text-[#F5EFE4]">
                  {siteContent.shopHeading}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => enableAdminCursor()}
                  className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#141311] dark:text-[#F5EFE4] hover:bg-[#141311] hover:text-[#FAF7F2] dark:hover:bg-[#C6A667] dark:hover:text-[#141311] border border-[#141311] dark:border-[#C6A667]/70 px-4 py-2 bg-[#FAF7F2] dark:bg-[#1E1B17] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Crosshair className="w-3.5 h-3.5 text-[#8A6A2E] dark:text-[#DFCCA2]" />
                  Admin Cursor
                </button>
                <button
                  type="button"
                  onClick={() => openAdminConsole('products')}
                  className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#686054] dark:text-[#C8BFAF] hover:text-[#141311] dark:hover:text-[#FAF7F2] border border-[#D9CFC0] dark:border-[#34302A] hover:border-[#141311] dark:hover:border-[#C6A667] px-4 py-2 bg-[#FAF7F2] dark:bg-[#1E1B17] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Settings2 className="w-3.5 h-3.5 text-[#8A6A2E] dark:text-[#DFCCA2]" />
                  Edit Products &amp; Prices
                </button>
              </div>
            </div>

            {/* Category filter bar + Search & Sort */}
            <div className="mt-8 pb-6 border-b border-[#E5DCCB] dark:border-[#2C2822] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div
                className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
                role="tablist"
                aria-label="Shop categories"
              >
                {FILTER_TABS.map((tab) => {
                  const isActive = activeCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      aria-selected={isActive}
                      type="button"
                      onClick={() => setActiveCategory(tab.id)}
                      className={`px-4 py-2 text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#141311] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311]'
                          : 'bg-[#FAF7F2] dark:bg-[#1E1B17] text-[#3F3A32] dark:text-[#CFC6B6] border border-[#E5DCCB] dark:border-[#34302A] hover:border-[#141311] dark:hover:border-[#C6A667]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#8A7F6E] dark:text-[#9E9587] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search shoes, senator, bag..."
                    aria-label="Search boutique products"
                    className="w-full sm:w-56 pl-9 pr-3 py-2 text-[13px] bg-[#FAF7F2] dark:bg-[#1E1B17] border border-[#D9CFC0] dark:border-[#34302A] text-[#141311] dark:text-[#F5EFE4] placeholder:text-[#8A7F6E] dark:placeholder:text-[#8A8173] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667]"
                  />
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort products"
                  className="px-3.5 py-2 text-[13px] bg-[#FAF7F2] dark:bg-[#1E1B17] border border-[#D9CFC0] dark:border-[#34302A] text-[#141311] dark:text-[#F5EFE4] focus:outline-none focus:border-[#141311] dark:focus:border-[#C6A667] cursor-pointer"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="newest">Sort: New Arrivals</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Quiet result count */}
            <div className="mt-5 flex items-center justify-between text-[12.5px] text-[#686054] dark:text-[#A99F8F]">
              <p className="tabular-nums">
                Showing {filteredProducts.length}{' '}
                {filteredProducts.length === 1 ? 'piece' : 'pieces'}
                {activeCategory !== 'all' &&
                  ` in ${FILTER_TABS.find((t) => t.id === activeCategory)?.label}`}
              </p>
              {(searchQuery || activeCategory !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('all');
                  }}
                  className="text-[#8A6A2E] dark:text-[#DFCCA2] hover:text-[#141311] dark:hover:text-[#FAF7F2] font-medium cursor-pointer"
                >
                  Clear filters
                </button>
              )}
            </div>

            {/* Product grid */}
            {filteredProducts.length > 0 ? (
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onView={setSelectedProduct}
                    onQuickAdd={handleQuickAdd}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-12 py-16 text-center border border-[#E5DCCB] dark:border-[#2E2A23] bg-[#FAF7F2] dark:bg-[#191714]">
                <p className="font-serif text-2xl text-[#141311] dark:text-[#F5EFE4]">
                  No matching pieces found
                </p>
                <p className="mt-2 text-[14px] text-[#686054] dark:text-[#A99F8F]">
                  Try another search term or explore all departments.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('all');
                  }}
                  className="mt-5 bg-[#141311] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311] px-6 py-2.5 text-[12.5px] font-semibold cursor-pointer"
                >
                  Reset View
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 4. About Us & Craftsmanship */}
        <section
          id="about"
          className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div
              data-admin-section="about"
              data-admin-focus="about-story"
              data-admin-label="About Us Narrative"
              data-admin-hint="Click to edit boutique heading and story paragraphs"
              className="lg:col-span-6"
            >
              <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#8A6A2E] dark:text-[#DFCCA2] font-medium">
                {siteContent.aboutKicker}
              </p>
              <h2 className="mt-2 font-serif text-[32px] sm:text-[42px] font-medium leading-[1.12] text-[#141311] dark:text-[#F5EFE4] text-balance">
                {siteContent.aboutHeading}
              </h2>
              <p className="mt-5 text-[15px] leading-[1.75] text-[#3F3A32] dark:text-[#CFC6B6] max-w-xl">
                {siteContent.aboutParagraph1}
              </p>
              <p className="mt-4 text-[15px] leading-[1.75] text-[#3F3A32] dark:text-[#CFC6B6] max-w-xl">
                {siteContent.aboutParagraph2}
              </p>

              <div className="mt-8">
                <a
                  href={buildWhatsAppUrl(
                    `Hello ${siteContent.brandName}, I would like personal styling assistance.`,
                    siteContent.whatsappIntl
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#141311] dark:text-[#F5EFE4] hover:text-[#8A6A2E] dark:hover:text-[#DFCCA2] border-b border-[#C6A667] pb-1 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#8A6A2E] dark:text-[#DFCCA2]" />
                  Chat with Our Stylist on {siteContent.whatsappDisplay}
                </a>
              </div>
            </div>

            {/* Clean Hairline Key Figures Grid (adjacent claim-to-proof) */}
            <div
              data-admin-section="about"
              data-admin-focus="about-metrics"
              data-admin-label="About Proof Figures"
              data-admin-hint="Click to edit the 4 boutique highlight metrics"
              className="lg:col-span-6 grid grid-cols-2 border-t border-l border-[#E5DCCB] dark:border-[#2E2A23]"
            >
              {siteContent.aboutMetrics.slice(0, 4).map((metric, idx) => (
                <div
                  key={idx}
                  className="p-6 sm:p-8 border-r border-b border-[#E5DCCB] dark:border-[#2E2A23]"
                >
                  <p className="font-serif text-[32px] sm:text-[40px] font-medium text-[#141311] dark:text-[#DFCCA2] leading-none tabular-nums">
                    {metric.value}
                  </p>
                  <p className="mt-2.5 text-[13px] font-semibold text-[#24211D] dark:text-[#F5EFE4]">
                    {metric.label}
                  </p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[#686054] dark:text-[#A99F8F]">
                    {metric.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer
        siteContent={siteContent}
        onSelectCategory={scrollToShopWithCategory}
        onOpenAdmin={() => openAdminConsole('audit')}
      />

      {/* Compact Floating WhatsApp Order Shortcut */}
      {!adminCursorActive && (
        <a
          href={buildWhatsAppUrl(
            `Hello ${siteContent.brandName}, I would like to place an order.`,
            siteContent.whatsappIntl
          )}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Order on WhatsApp at ${siteContent.whatsappDisplay}`}
          className="fixed bottom-20 right-4 md:bottom-5 md:right-6 z-30 w-12 h-12 rounded-full bg-[#141311] hover:bg-[#8A6A2E] text-[#DFCCA2] hover:text-[#FAF7F2] border border-[#C6A667]/60 shadow-lg inline-flex items-center justify-center transition-colors"
        >
          <MessageCircle className="w-5 h-5" />
        </a>
      )}

      {/* Main Bottom Navigation Bar */}
      <BottomNav
        hidden={adminCursorActive || adminOpen || cartOpen || Boolean(selectedProduct)}
        onSelectCategoryAndScroll={scrollToShopWithCategory}
      />

      {/* Add-to-bag toast confirmation */}
      {toastText && !adminCursorActive && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-24 left-1/2 -translate-x-1/2 z-50 bg-[#141311] text-[#FAF7F2] border border-[#C6A667]/50 px-5 py-3 shadow-xl flex items-center gap-3 text-[13px] max-w-[90vw]"
        >
          <Check className="w-4 h-4 text-[#DFCCA2] shrink-0" />
          <span className="truncate">{toastText}</span>
          <button
            type="button"
            onClick={() => {
              setToastText('');
              setCartOpen(true);
            }}
            className="text-[#DFCCA2] hover:underline font-medium whitespace-nowrap cursor-pointer"
          >
            View Bag
          </button>
        </div>
      )}

      {/* Live On-Page Admin Cursor Inspector & Quick-Edit Panel */}
      <AdminCursorOverlay
        active={adminCursorActive}
        theme={theme}
        products={products}
        siteContent={siteContent}
        canUndo={cursorUndoStack.length > 0}
        onSaveProducts={handleCursorSaveProducts}
        onSaveSiteContent={handleCursorSaveSiteContent}
        onUndo={handleCursorUndo}
        onToggleTheme={toggleTheme}
        onExit={() => setAdminCursorActive(false)}
        onOpenConsole={(tab = 'audit', productId) => openAdminConsole(tab, productId)}
      />

      {/* Interactive Modals & Drawers */}
      <ProductModal
        product={selectedProduct}
        siteContent={siteContent}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        products={products}
        siteContent={siteContent}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onOrderCreated={handleOrderCreated}
      />

      <AdminConsole
        isOpen={adminOpen}
        initialTab={adminTab}
        initialProductId={adminProductId}
        theme={theme}
        onToggleTheme={toggleTheme}
        onClose={() => setAdminOpen(false)}
        onEnableCursor={enableAdminCursor}
        products={products}
        onSaveProducts={setProducts}
        onResetProducts={handleResetProducts}
        siteContent={siteContent}
        onSaveSiteContent={setSiteContent}
        onResetSiteContent={handleResetSiteContent}
        orders={orders}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onDeleteOrder={handleDeleteOrder}
        onClearOrders={handleClearOrders}
      />
    </div>
  );
}
