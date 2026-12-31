/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import {
  AdminTabId,
  CartItem,
  ConfirmedOrder,
  FilterCategoryId,
  OrderStatus,
  PageId,
  Product,
  SiteContent,
} from './types/boutique';
import {
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_CONTENT,
  STORAGE_KEYS,
} from './data/products';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { BottomNav } from './components/BottomNav';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { AdminConsole } from './components/AdminConsole';
import { AdminCursorOverlay } from './components/AdminCursorOverlay';
import { HomePage } from './pages/HomePage';
import { NewArrivalsPage } from './pages/NewArrivalsPage';
import { ShopPage } from './pages/ShopPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';

const VALID_PAGES: PageId[] = ['home', 'new-arrivals', 'shop', 'about', 'contact'];
const VALID_CATEGORIES: FilterCategoryId[] = [
  'all',
  'mens-shoes',
  'mens-clothing',
  'womens-clothing',
  'bags',
  'new-arrivals',
];

function parseHashRoute(): { page: PageId; category?: FilterCategoryId } {
  try {
    const raw = window.location.hash.replace(/^#\/?/, '').trim();
    if (!raw) return { page: 'home' };

    const [pathPart, queryPart] = raw.split('?');
    const pageCandidate = pathPart.toLowerCase() as PageId;
    const page: PageId = VALID_PAGES.includes(pageCandidate) ? pageCandidate : 'home';

    let category: FilterCategoryId | undefined;
    if (queryPart) {
      const params = new URLSearchParams(queryPart);
      const cat = params.get('category') as FilterCategoryId | null;
      if (cat && VALID_CATEGORIES.includes(cat)) {
        category = cat;
      }
    }

    return { page, category };
  } catch {
    return { page: 'home' };
  }
}

function buildHashUrl(page: PageId, category?: FilterCategoryId): string {
  if (page === 'home') return '#/';
  if (page === 'shop' && category && category !== 'all') {
    return `#/shop?category=${category}`;
  }
  return `#/${page}`;
}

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

function loadInitialWishlist(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WISHLIST);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((id): id is string => typeof id === 'string');
      }
    }
  } catch {
    // Ignore storage parse failures
  }
  return [];
}

export default function App() {
  const initialRoute = useMemo(() => parseHashRoute(), []);

  const [products, setProducts] = useState<Product[]>(loadInitialProducts);
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [wishlist, setWishlist] = useState<string[]>(loadInitialWishlist);
  const [siteContent, setSiteContent] = useState<SiteContent>(loadInitialSiteContent);
  const [orders, setOrders] = useState<ConfirmedOrder[]>(loadInitialOrders);

  const [activePage, setActivePage] = useState<PageId>(initialRoute.page);
  const [activeCategory, setActiveCategory] = useState<FilterCategoryId>(
    initialRoute.category || 'all'
  );
  const [savedOnly, setSavedOnly] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.THEME) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [adminOpen, setAdminOpen] = useState(false);
  const [adminTab, setAdminTab] = useState<AdminTabId>('audit');
  const [adminProductId, setAdminProductId] = useState<string | undefined>(undefined);
  const [adminCursorActive, setAdminCursorActive] = useState(false);
  const [cursorUndoStack, setCursorUndoStack] = useState<
    Array<{ products: Product[]; siteContent: SiteContent }>
  >([]);

  const [toastText, setToastText] = useState<string>('');

  // Sync browser Back / Forward hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseHashRoute();
      setActivePage(parsed.page);
      if (parsed.category) {
        setActiveCategory(parsed.category);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlist));
    } catch {
      // Ignore storage error
    }
  }, [wishlist]);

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

  const navigateToPage = useCallback(
    (page: PageId, category?: FilterCategoryId, keepSavedFilter = false) => {
      const effectiveCategory = category ?? (page === 'shop' ? activeCategory : undefined);
      setActivePage(page);
      if (category) {
        setActiveCategory(category);
      }
      if (!keepSavedFilter) {
        setSavedOnly(false);
      }

      const nextHash = buildHashUrl(page, effectiveCategory);
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeCategory]
  );

  const handleOpenSaved = useCallback(() => {
    setSavedOnly(true);
    navigateToPage('shop', 'all', true);
  }, [navigateToPage]);

  const handleShopCategoryChange = useCallback((category: FilterCategoryId) => {
    setActiveCategory(category);
    const nextHash = buildHashUrl('shop', category);
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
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
    if (scrollToId) {
      const targetPage: PageId =
        scrollToId === 'shop'
          ? 'shop'
          : scrollToId === 'new-arrivals'
          ? 'new-arrivals'
          : scrollToId === 'about'
          ? 'about'
          : scrollToId === 'contact'
          ? 'contact'
          : 'home';
      setActivePage(targetPage);
    }
    setAdminCursorActive(true);
    if (scrollToId) {
      window.setTimeout(() => {
        const el = document.getElementById(scrollToId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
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

  const handleToggleSave = useCallback(
    (productId: string) => {
      const target = products.find((p) => p.id === productId);
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
        if (target) {
          showToast(
            exists
              ? `Removed ${target.name} from saved`
              : `Saved ${target.name} to favorites`
          );
        }
        return next;
      });
    },
    [products, showToast]
  );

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

  const handleChangeCartSize = (productId: string, oldSize: string, newSize: string) => {
    if (oldSize === newSize) return;
    setCart((prev) => {
      const target = prev.find((item) => item.productId === productId && item.size === oldSize);
      if (!target) return prev;
      const existingNew = prev.find((item) => item.productId === productId && item.size === newSize);
      if (existingNew) {
        return prev
          .map((item) =>
            item.productId === productId && item.size === newSize
              ? { ...item, quantity: item.quantity + target.quantity }
              : item
          )
          .filter((item) => !(item.productId === productId && item.size === oldSize));
      }
      return prev.map((item) =>
        item.productId === productId && item.size === oldSize ? { ...item, size: newSize } : item
      );
    });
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

  const totalBagCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] dark:bg-[#11100E] text-[#24211D] dark:text-[#EAE2D3] transition-colors">
      <Header
        siteContent={siteContent}
        bagCount={totalBagCount}
        savedCount={wishlist.length}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenCart={() => setCartOpen(true)}
        onOpenSaved={handleOpenSaved}
        onNavigate={navigateToPage}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomePage
            products={products}
            siteContent={siteContent}
            savedIds={wishlist}
            onToggleSave={handleToggleSave}
            onNavigate={navigateToPage}
            onSelectProduct={setSelectedProduct}
            onQuickAdd={handleQuickAdd}
          />
        )}

        {activePage === 'new-arrivals' && (
          <NewArrivalsPage
            products={products}
            siteContent={siteContent}
            savedIds={wishlist}
            onToggleSave={handleToggleSave}
            onNavigate={navigateToPage}
            onSelectProduct={setSelectedProduct}
            onQuickAdd={handleQuickAdd}
          />
        )}

        {activePage === 'shop' && (
          <ShopPage
            products={products}
            siteContent={siteContent}
            activeCategory={activeCategory}
            savedIds={wishlist}
            savedOnly={savedOnly}
            onChangeSavedOnly={setSavedOnly}
            onToggleSave={handleToggleSave}
            onChangeCategory={handleShopCategoryChange}
            onSelectProduct={setSelectedProduct}
            onQuickAdd={handleQuickAdd}
            onNavigate={navigateToPage}
          />
        )}

        {activePage === 'about' && (
          <AboutPage
            siteContent={siteContent}
            onNavigate={navigateToPage}
          />
        )}

        {activePage === 'contact' && (
          <ContactPage
            siteContent={siteContent}
            onNavigate={navigateToPage}
          />
        )}
      </main>

      <Footer
        siteContent={siteContent}
        onNavigate={navigateToPage}
        onOpenAdmin={() => openAdminConsole('audit')}
        onEnableCursor={() => enableAdminCursor()}
      />

      {/* Main Bottom Navigation Bar */}
      <BottomNav
        activePage={activePage}
        hidden={adminCursorActive || adminOpen || cartOpen || Boolean(selectedProduct)}
        onNavigate={(page) => navigateToPage(page)}
      />

      {/* Add-to-bag / saved toast confirmation */}
      {toastText && !adminCursorActive && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-24 left-1/2 -translate-x-1/2 z-50 rounded-xl bg-[#141311] text-[#FAF7F2] border border-[#C6A667]/50 px-5 py-3 shadow-xl flex items-center gap-3 text-[13px] max-w-[90vw]"
        >
          <Check className="w-4 h-4 text-[#DFCCA2] shrink-0" />
          <span className="truncate">{toastText}</span>
          <button
            type="button"
            onClick={() => {
              const isSavedToast =
                toastText.includes('favorites') || toastText.includes('from saved');
              setToastText('');
              if (isSavedToast) {
                handleOpenSaved();
              } else {
                setCartOpen(true);
              }
            }}
            className="text-[#DFCCA2] hover:underline font-medium whitespace-nowrap cursor-pointer"
          >
            {toastText.includes('favorites') || toastText.includes('from saved')
              ? 'View Saved'
              : 'View Bag'}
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
        isSaved={selectedProduct ? wishlist.includes(selectedProduct.id) : false}
        onToggleSave={handleToggleSave}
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
        onChangeSize={handleChangeCartSize}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onOrderCreated={handleOrderCreated}
        onBrowseCollection={() => navigateToPage('shop', 'all')}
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
