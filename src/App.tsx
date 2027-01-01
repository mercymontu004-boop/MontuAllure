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
  CategoryId,
  ConfirmedOrder,
  FilterCategoryId,
  OccasionId,
  OrderStatus,
  Product,
  SiteContent,
} from './types/boutique';
import {
  CATEGORY_LABELS,
  DEFAULT_PRODUCTS,
  DEFAULT_REVIEWS,
  DEFAULT_SITE_CONTENT,
  OCCASION_LABELS,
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
import { AppViewId, BottomNav } from './components/BottomNav';
import { CampaignMarquee } from './components/CampaignMarquee';
import { SideQuickMenu } from './components/SideQuickMenu';
import { ServiceTrustStrip } from './components/ServiceTrustStrip';
import { SizeGuideModal } from './components/SizeGuideModal';
import { PolicyModal } from './components/PolicyModal';
import { WishlistDrawer } from './components/WishlistDrawer';
import { ReviewsSection } from './components/ReviewsSection';
import { RecentlyViewedStrip } from './components/RecentlyViewedStrip';
import { OwnerPasscodeModal } from './components/OwnerPasscodeModal';
import { ProductVisual } from './components/ProductVisual';
import { OfflineIndicator } from './components/OfflineIndicator';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  ADMIN_EMAIL,
  auth,
  formatGoogleAuthError,
  isQuotaExceededError,
  signInOwnerWithGoogle,
  signOutOwnerGoogle,
} from './lib/firebase';
import {
  deleteCloudOrder,
  fetchCloudOrders,
  fetchCloudProducts,
  fetchCloudSiteConfig,
  saveCloudProductsDiff,
  saveCloudSiteConfig,
  submitCloudOrder,
  syncBoutiqueToCloud,
  updateCloudOrderStatus,
} from './lib/boutiqueCloud';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

const FILTER_TABS: Array<{ id: FilterCategoryId; label: string }> = [
  { id: 'all', label: 'All Pieces' },
  { id: 'mens-shoes', label: "Men's Shoes" },
  { id: 'mens-clothing', label: "Men's Clothing" },
  { id: 'womens-clothing', label: "Women's Clothing" },
  { id: 'bags', label: 'Bags & Handbags' },
  { id: 'new-arrivals', label: 'New Arrivals' },
];

const OCCASION_TABS: Array<{ id: 'all' | OccasionId; label: string }> = [
  { id: 'all', label: 'All Occasions' },
  { id: 'owambe', label: OCCASION_LABELS.owambe },
  { id: 'executive', label: OCCASION_LABELS.executive },
  { id: 'evening', label: OCCASION_LABELS.evening },
  { id: 'weekend', label: OCCASION_LABELS.weekend },
];

function loadInitialProducts(): Product[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Backfill newly added studio photography, occasion tags & dispatch notes without overwriting owner edits
        return (parsed as Product[]).map((item) => {
          const fallback = DEFAULT_PRODUCTS.find((d) => d.id === item.id);
          if (!fallback) return item;
          return {
            ...item,
            imageUrl: item.imageUrl || fallback.imageUrl,
            occasions:
              Array.isArray(item.occasions) && item.occasions.length > 0
                ? item.occasions
                : fallback.occasions,
            dispatchNote: item.dispatchNote || fallback.dispatchNote,
          };
        });
      }
    }
  } catch {
    // Ignore storage parse failures
  }
  return DEFAULT_PRODUCTS;
}

function loadStringArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((x): x is string => typeof x === 'string');
      }
    }
  } catch {
    // Ignore storage errors
  }
  return [];
}

// Owner authentication is verified server-side and held only in memory (never localStorage).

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
        const merged: SiteContent = {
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
          reviews:
            Array.isArray(parsed.reviews) && parsed.reviews.length > 0
              ? parsed.reviews
              : DEFAULT_REVIEWS,
        };

        // Migrate untouched starter placeholder contact/location values automatically
        if (merged.whatsappDisplay === '09029175250') {
          merged.whatsappDisplay = DEFAULT_SITE_CONTENT.whatsappDisplay;
        }
        if (merged.whatsappIntl === '2349029175250') {
          merged.whatsappIntl = DEFAULT_SITE_CONTENT.whatsappIntl;
        }
        if (merged.email === 'concierge@montuallure.ng') {
          merged.email = DEFAULT_SITE_CONTENT.email;
        }
        if (merged.address === '14 Admiralty Way, Lekki Phase 1, Lagos, Nigeria') {
          merged.address = DEFAULT_SITE_CONTENT.address;
        }
        if (merged.heroKicker === 'Lagos Boutique · Nationwide Delivery') {
          merged.heroKicker = DEFAULT_SITE_CONTENT.heroKicker;
        }
        if (
          typeof merged.aboutParagraph2 === 'string' &&
          merged.aboutParagraph2.includes('swift Lagos dispatch')
        ) {
          merged.aboutParagraph2 = merged.aboutParagraph2.replace(
            'swift Lagos dispatch',
            'swift Port Harcourt dispatch'
          );
        }
        if (
          merged.deliveryZones.some((z) => z.id === 'lagos-island' || z.id === 'lagos-mainland')
        ) {
          merged.deliveryZones = DEFAULT_SITE_CONTENT.deliveryZones;
        }
        if (merged.aboutMetrics.some((m) => m.label === 'Lagos Dispatch' || m.label === 'Free Lagos Delivery')) {
          merged.aboutMetrics = DEFAULT_SITE_CONTENT.aboutMetrics;
        }

        return merged;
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
  const [activeOccasion, setActiveOccasion] = useState<'all' | OccasionId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [sideMenuOpen, setSideMenuOpen] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [sizeGuideCategory, setSizeGuideCategory] = useState<CategoryId>('womens-clothing');

  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    loadStringArray(STORAGE_KEYS.WISHLIST)
  );
  const [recentIds, setRecentIds] = useState<string[]>(() =>
    loadStringArray(STORAGE_KEYS.RECENTLY_VIEWED)
  );

  // Firebase Cloud Sync & Private Owner Mode (verified via Google Sign-In as mercymontu25@gmail.com)
  const [cloudAuthReady, setCloudAuthReady] = useState(false);
  const [cloudUser, setCloudUser] = useState<User | null>(null);
  const [cloudHasData, setCloudHasData] = useState(false);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [cloudError, setCloudError] = useState('');
  const [ownerModalOpen, setOwnerModalOpen] = useState<boolean>(false);
  const [pendingOwnerAction, setPendingOwnerAction] = useState<'cursor' | 'console' | null>(null);
  const cloudIsAdmin = Boolean(
    cloudUser &&
      cloudUser.emailVerified &&
      cloudUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );
  const isOwnerUnlocked = cloudIsAdmin;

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

  const [activeView, setActiveView] = useState<AppViewId>('discover');
  const [arrivalsFilter, setArrivalsFilter] = useState<'new' | 'featured'>('new');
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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage error
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.RECENTLY_VIEWED, JSON.stringify(recentIds));
    } catch {
      // Ignore storage error
    }
  }, [recentIds]);

  // Remove any legacy client-side owner unlock flag so access always requires the secret code
  useEffect(() => {
    try {
      localStorage.removeItem(STORAGE_KEYS.OWNER_UNLOCKED);
    } catch {
      // Ignore storage error
    }
  }, []);

  // Subscribe to Firebase Auth state for owner cloud sync
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCloudUser(user);
      setCloudAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // One-time public cloud catalogue & storefront settings fetch on boot
  useEffect(() => {
    let active = true;
    const loadCloudStorefront = async () => {
      try {
        const [cloudProducts, cloudConfig] = await Promise.all([
          fetchCloudProducts(),
          fetchCloudSiteConfig(),
        ]);
        if (!active) return;
        if (cloudProducts.length > 0) {
          setProducts(cloudProducts);
          setCloudHasData(true);
        }
        if (cloudConfig) {
          setSiteContent((prev) => ({
            ...DEFAULT_SITE_CONTENT,
            ...prev,
            ...cloudConfig,
          }));
          setCloudHasData(true);
        }
      } catch (err) {
        if (!active) return;
        if (isQuotaExceededError(err)) {
          setCloudError('Daily cloud quota reached. Resets tomorrow.');
        }
        // Gracefully stay on local cache if cloud is unavailable or empty
      }
    };
    void loadCloudStorefront();
    return () => {
      active = false;
    };
  }, []);

  // Load cloud customer orders only when authenticated as verified owner/admin
  useEffect(() => {
    if (!cloudAuthReady || !cloudIsAdmin) return;
    let active = true;
    const loadOrders = async () => {
      try {
        const cloudOrders = await fetchCloudOrders();
        if (!active) return;
        if (cloudOrders.length > 0) {
          setOrders((prev) => {
            const seen = new Set(cloudOrders.map((o) => o.orderRef));
            const localOnly = prev.filter((o) => !seen.has(o.orderRef));
            return [...cloudOrders, ...localOnly];
          });
        }
      } catch (err) {
        if (!active) return;
        if (isQuotaExceededError(err)) {
          setCloudError('Daily cloud quota reached.');
        }
      }
    };
    void loadOrders();
    return () => {
      active = false;
    };
  }, [cloudAuthReady, cloudIsAdmin]);

  const requestOwnerAccess = useCallback(
    (action: 'cursor' | 'console') => {
      if (isOwnerUnlocked) {
        if (action === 'cursor') {
          setAdminOpen(false);
          setSelectedProduct(null);
          setCartOpen(false);
          setWishlistOpen(false);
          setAdminCursorActive((prev) => !prev);
        } else {
          setAdminCursorActive(false);
          setSelectedProduct(null);
          setCartOpen(false);
          setWishlistOpen(false);
          setAdminTab('audit');
          setAdminProductId(undefined);
          setAdminOpen(true);
        }
        return;
      }

      setPendingOwnerAction(action);
      setOwnerModalOpen(true);
    },
    [isOwnerUnlocked]
  );

  // If the link includes ?owner=1, strip it safely and open the secret code prompt (never auto-unlock)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('owner') === '1') {
        params.delete('owner');
        const nextQuery = params.toString();
        const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash}`;
        window.history.replaceState(null, '', nextUrl);
        void requestOwnerAccess('console');
      }
    } catch {
      // Ignore history/URL parsing errors
    }
  }, [requestOwnerAccess]);

  // Global keyboard shortcut: Ctrl/Cmd + Shift + A prompts for secret code (or toggles cursor if already unlocked)
  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        void requestOwnerAccess('cursor');
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [requestOwnerAccess]);

  const navigateToView = useCallback((view: AppViewId) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  const openProductModal = useCallback((product: Product) => {
    setSelectedProduct(product);
    setRecentIds((prev) => [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 8));
  }, []);

  const toggleSaveProduct = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        const prod = products.find((p) => p.id === productId);
        if (exists) {
          showToast(prod ? `Removed ${prod.name} from saved` : 'Removed from saved');
          return prev.filter((id) => id !== productId);
        }
        showToast(prod ? `Saved ${prod.name} to your selection` : 'Saved to your selection');
        return [productId, ...prev];
      });
    },
    [products, showToast]
  );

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

  const reportCloudError = useCallback((err: unknown) => {
    if (isQuotaExceededError(err)) {
      setCloudError('Daily cloud quota reached.');
      showToast('Cloud limit reached — saved locally');
      return;
    }
    setCloudError('Could not sync to cloud. Saved locally.');
  }, [showToast]);

  const handleSaveProducts = useCallback(
    (nextProducts: Product[]) => {
      const prevProducts = products;
      setProducts(nextProducts);
      if (cloudIsAdmin) {
        setCloudError('');
        void saveCloudProductsDiff(prevProducts, nextProducts).catch(reportCloudError);
      }
    },
    [products, cloudIsAdmin, reportCloudError]
  );

  const handleSaveSiteContent = useCallback(
    (nextContent: SiteContent) => {
      setSiteContent(nextContent);
      if (cloudIsAdmin) {
        setCloudError('');
        void saveCloudSiteConfig(nextContent).catch(reportCloudError);
      }
    },
    [cloudIsAdmin, reportCloudError]
  );

  const handleConnectCloud = useCallback(async () => {
    setCloudSyncing(true);
    setCloudError('');
    try {
      const cred = await signInOwnerWithGoogle();
      if (
        !cred.user.emailVerified ||
        cred.user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()
      ) {
        setCloudError(`Please sign in with ${ADMIN_EMAIL}.`);
        showToast('Signed in with a non-owner account');
      } else {
        showToast('Cloud sync connected');
      }
    } catch (err) {
      setCloudError(formatGoogleAuthError(err));
    } finally {
      setCloudSyncing(false);
    }
  }, [showToast]);

  const handleDisconnectCloud = useCallback(async () => {
    try {
      await signOutOwnerGoogle();
      setCloudError('');
      showToast('Cloud account signed out');
    } catch {
      // Ignore sign-out errors
    }
  }, [showToast]);

  const handlePushBoutiqueToCloud = useCallback(async () => {
    if (!cloudIsAdmin) return;
    setCloudSyncing(true);
    setCloudError('');
    try {
      await syncBoutiqueToCloud(products, siteContent);
      setCloudHasData(true);
      showToast('Boutique synced live to the cloud');
    } catch (err) {
      reportCloudError(err);
    } finally {
      setCloudSyncing(false);
    }
  }, [cloudIsAdmin, products, siteContent, reportCloudError, showToast]);

  const handleOrderCreated = (order: ConfirmedOrder) => {
    setOrders((prev) => [order, ...prev]);
    void submitCloudOrder(order).catch(() => {
      // Local order copy is preserved even if customer is offline
    });
  };

  const handleUpdateOrderStatus = (orderRef: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.orderRef === orderRef ? { ...order, status } : order))
    );
    if (cloudIsAdmin) {
      void updateCloudOrderStatus(orderRef, status).catch(reportCloudError);
    }
  };

  const handleDeleteOrder = (orderRef: string) => {
    setOrders((prev) => prev.filter((order) => order.orderRef !== orderRef));
    if (cloudIsAdmin) {
      void deleteCloudOrder(orderRef).catch(reportCloudError);
    }
  };

  const handleClearOrders = () => {
    const toDelete = orders.map((o) => o.orderRef);
    setOrders([]);
    if (cloudIsAdmin && toDelete.length > 0) {
      void Promise.all(toDelete.map((ref) => deleteCloudOrder(ref))).catch(reportCloudError);
    }
  };

  const handleResetProducts = () => {
    handleSaveProducts(DEFAULT_PRODUCTS);
    localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
  };

  const handleResetSiteContent = () => {
    handleSaveSiteContent(DEFAULT_SITE_CONTENT);
    localStorage.removeItem(STORAGE_KEYS.SITE_CONTENT);
  };

  const handleCursorSaveProducts = useCallback(
    (next: Product[]) => {
      setCursorUndoStack((prev) => [...prev.slice(-19), { products, siteContent }]);
      handleSaveProducts(next);
    },
    [products, siteContent, handleSaveProducts]
  );

  const handleCursorSaveSiteContent = useCallback(
    (next: SiteContent) => {
      setCursorUndoStack((prev) => [...prev.slice(-19), { products, siteContent }]);
      handleSaveSiteContent(next);
    },
    [products, siteContent, handleSaveSiteContent]
  );

  const handleCursorUndo = useCallback(() => {
    setCursorUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const snapshot = prev[prev.length - 1];
      handleSaveProducts(snapshot.products);
      handleSaveSiteContent(snapshot.siteContent);
      return prev.slice(0, -1);
    });
  }, [handleSaveProducts, handleSaveSiteContent]);

  const openCategoriesWithFilter = useCallback((category: FilterCategoryId) => {
    setActiveCategory(category);
    setActiveView('categories');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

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

  // Recently viewed products
  const recentlyViewedProducts = useMemo(
    () =>
      recentIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [recentIds, products]
  );

  // Filtered & sorted main catalogue (department + occasion + search + sort)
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

      if (activeOccasion !== 'all') {
        if (!product.occasions || !product.occasions.includes(activeOccasion)) {
          return false;
        }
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
  }, [products, activeCategory, activeOccasion, searchQuery, sortBy]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] dark:bg-[#0E0C0A] text-[#1C1A17] dark:text-[#F3ECE0] transition-colors duration-200">
      <Header
        siteContent={siteContent}
        bagCount={totalBagCount}
        wishlistCount={wishlistIds.length}
        theme={theme}
        isOwnerUnlocked={isOwnerUnlocked}
        adminCursorActive={adminCursorActive}
        onToggleTheme={toggleTheme}
        onToggleAdminCursor={() => {
          setAdminOpen(false);
          setSelectedProduct(null);
          setCartOpen(false);
          setWishlistOpen(false);
          setAdminCursorActive((prev) => !prev);
        }}
        onLockOwnerMode={() => {
          setAdminCursorActive(false);
          setAdminOpen(false);
          void signOutOwnerGoogle().catch(() => {
            // Ignore sign-out errors
          });
          showToast('Owner controls locked');
        }}
        onUnlockOwnerGesture={() => {
          requestOwnerAccess('cursor');
        }}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onOpenSideMenu={() => setSideMenuOpen(true)}
        onGoHome={() => navigateToView('discover')}
      />

      <main className="flex-1">
        {/* === VIEW 1: DISCOVER (PURE EDITORIAL HOMEPAGE) === */}
        {activeView === 'discover' && (
          <>
            <Hero
              siteContent={siteContent}
              onExplore={() => {
                const el = document.getElementById('spotlight');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
            />

            {/* Moving Editorial Sample Lookbook Advertisement Reel */}
            <CampaignMarquee
              products={products}
              onSelectProduct={openProductModal}
            />

            {/* Quiet Luxury Service Promises Strip */}
            <ServiceTrustStrip onOpenPolicy={() => setPolicyOpen(true)} />

            {/* Seasonal Editorial Spotlight (stays purely inside Discover) */}
            {spotlightPiece && (
              <section
                id="spotlight"
                className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-20"
              >
                <div
                  data-admin-section="sections"
                  data-admin-focus="spotlight"
                  data-admin-label={`Seasonal Spotlight · ${spotlightPiece.name}`}
                  data-admin-hint="Click to swap the spotlighted piece or inspect it"
                  className="grid grid-cols-1 lg:grid-cols-12 items-stretch bg-[#FFFFFF] dark:bg-[#1A1713] border border-[#DFD5C3] dark:border-[#332B20] shadow-sm transition-colors duration-200"
                >
                  <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto lg:min-h-[460px] overflow-hidden bg-[#EBE3D6] dark:bg-[#211E1A]">
                    <ProductVisual product={spotlightPiece} />
                  </div>

                  <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-center">
                    <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#8A6A2E] dark:text-[#E8CFA0] font-medium">
                      Seasonal Spotlight · {CATEGORY_LABELS[spotlightPiece.category]}
                    </p>
                    <h2 className="mt-3 font-serif text-[30px] sm:text-[38px] font-medium leading-[1.15] text-[#141311] dark:text-[#F5EFE4]">
                      {spotlightPiece.name}
                    </h2>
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
                        onClick={() => openProductModal(spotlightPiece)}
                        className="bg-[#1C1A17] hover:bg-[#312C25] dark:bg-[#CFAF70] dark:hover:bg-[#DFC186] text-[#FAF7F2] dark:text-[#0E0C0A] px-6 py-3.5 text-[12.5px] font-semibold tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap"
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
              </section>
            )}

            <ReviewsSection siteContent={siteContent} />

            <RecentlyViewedStrip
              products={recentlyViewedProducts}
              onSelectProduct={openProductModal}
            />
          </>
        )}

        {/* === VIEW 2: NEW ARRIVALS (DEDICATED PAGE) === */}
        {activeView === 'new-arrivals' && (
          <section
            id="new-arrivals"
            className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16"
          >
            <div
              data-admin-section="sections"
              data-admin-focus="featured-heading"
              data-admin-label="New Arrivals Heading"
              data-admin-hint="Click to edit New Arrivals title & kicker"
              className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E5DCCB] dark:border-[#2E2A23]"
            >
              <div>
                <p className="text-[11.5px] uppercase tracking-[0.18em] text-[#8A6A2E] dark:text-[#DFCCA2] font-medium">
                  {siteContent.featuredKicker}
                </p>
                <h1 className="mt-2 font-serif text-[34px] sm:text-[44px] font-medium leading-[1.08] text-[#141311] dark:text-[#F5EFE4]">
                  {siteContent.featuredHeading}
                </h1>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setArrivalsFilter('new')}
                  className={`px-4 py-2 text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    arrivalsFilter === 'new'
                      ? 'bg-[#141311] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311]'
                      : 'bg-[#FFFDF9] dark:bg-[#1E1B17] text-[#3F3A32] dark:text-[#CFC6B6] border border-[#E5DCCB] dark:border-[#34302A] hover:border-[#141311] dark:hover:border-[#C6A667]'
                  }`}
                >
                  New Releases ({products.filter((p) => p.isNewArrival).length})
                </button>
                <button
                  type="button"
                  onClick={() => setArrivalsFilter('featured')}
                  className={`px-4 py-2 text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    arrivalsFilter === 'featured'
                      ? 'bg-[#141311] dark:bg-[#C6A667] text-[#FAF7F2] dark:text-[#141311]'
                      : 'bg-[#FFFDF9] dark:bg-[#1E1B17] text-[#3F3A32] dark:text-[#CFC6B6] border border-[#E5DCCB] dark:border-[#34302A] hover:border-[#141311] dark:hover:border-[#C6A667]'
                  }`}
                >
                  Signature Edit ({featuredPieces.length})
                </button>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
              {(arrivalsFilter === 'new'
                ? products.filter((p) => p.isNewArrival)
                : featuredPieces
              ).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isSaved={wishlistIds.includes(product.id)}
                  onToggleSave={toggleSaveProduct}
                  onView={openProductModal}
                  onQuickAdd={handleQuickAdd}
                />
              ))}
            </div>

            <div className="mt-14 pt-8 border-t border-[#E5DCCB] dark:border-[#2E2A23] flex flex-wrap items-center justify-between gap-4">
              <p className="text-[13.5px] text-[#686054] dark:text-[#A99F8F]">
                Looking for a specific department or occasion?
              </p>
              <button
                type="button"
                onClick={() => openCategoriesWithFilter('all')}
                className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#141311] dark:text-[#DFCCA2] border-b border-[#C6A667] pb-1 cursor-pointer"
              >
                Browse All Categories
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>
        )}

        {/* === VIEW 3: CATEGORIES (DEDICATED CATALOGUE PAGE) === */}
        {activeView === 'categories' && (
          <section
            id="categories"
            className="bg-[#F6F2EA] dark:bg-[#161411] border-b border-[#E5DCCB] dark:border-[#2C2822] py-12 sm:py-16 min-h-[70vh] transition-colors"
          >
            <div className="max-w-7xl mx-auto px-5 sm:px-8">
              <div
                data-admin-section="sections"
                data-admin-focus="shop-heading"
                data-admin-label="Categories Heading"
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

              {isOwnerUnlocked && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => enableAdminCursor()}
                    className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#1C1A17] dark:text-[#F5EFE4] hover:bg-[#1C1A17] hover:text-[#FAF7F2] dark:hover:bg-[#C6A667] dark:hover:text-[#1C1A17] border border-[#1C1A17] dark:border-[#C6A667]/70 px-4 py-2 bg-[#FFFDF9] dark:bg-[#1E1B17] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Crosshair className="w-3.5 h-3.5 text-[#8A6A2E] dark:text-[#DFCCA2]" />
                    Admin Cursor
                  </button>
                  <button
                    type="button"
                    onClick={() => openAdminConsole('products')}
                    className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#686054] dark:text-[#C8BFAF] hover:text-[#1C1A17] dark:hover:text-[#FAF7F2] border border-[#D9CFC0] dark:border-[#34302A] hover:border-[#1C1A17] dark:hover:border-[#C6A667] px-4 py-2 bg-[#FFFDF9] dark:bg-[#1E1B17] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Settings2 className="w-3.5 h-3.5 text-[#8A6A2E] dark:text-[#DFCCA2]" />
                    Edit Products &amp; Prices
                  </button>
                </div>
              )}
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

            {/* Occasion Filter Chips */}
            <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
              <span className="text-[10.5px] uppercase tracking-[0.14em] text-[#686054] dark:text-[#A99F8F] font-semibold shrink-0 pr-1">
                Occasion:
              </span>
              {OCCASION_TABS.map((occ) => {
                const isActive = activeOccasion === occ.id;
                return (
                  <button
                    key={occ.id}
                    type="button"
                    onClick={() => setActiveOccasion(occ.id)}
                    className={`px-3 py-1 text-[11.5px] font-medium border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#FBF4E4] dark:bg-[#2A2317] text-[#7A5B20] dark:text-[#DFCCA2] border-[#C6A667]'
                        : 'bg-transparent text-[#5A5247] dark:text-[#B5AB9A] border-[#E0D7C7] dark:border-[#2E2A23] hover:border-[#C6A667]'
                    }`}
                  >
                    {occ.label}
                  </button>
                );
              })}
            </div>

            {/* Quiet result count */}
            <div className="mt-4 flex items-center justify-between text-[12.5px] text-[#686054] dark:text-[#A99F8F]">
              <p className="tabular-nums">
                Showing {filteredProducts.length}{' '}
                {filteredProducts.length === 1 ? 'piece' : 'pieces'}
                {activeCategory !== 'all' &&
                  ` in ${FILTER_TABS.find((t) => t.id === activeCategory)?.label}`}
                {activeOccasion !== 'all' &&
                  ` · ${OCCASION_TABS.find((o) => o.id === activeOccasion)?.label}`}
              </p>
              {(searchQuery || activeCategory !== 'all' || activeOccasion !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('all');
                    setActiveOccasion('all');
                  }}
                  className="text-[#8A6A2E] dark:text-[#DFCCA2] hover:text-[#1C1A17] dark:hover:text-[#FAF7F2] font-medium cursor-pointer"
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
                    isSaved={wishlistIds.includes(product.id)}
                    onToggleSave={toggleSaveProduct}
                    onView={openProductModal}
                    onQuickAdd={handleQuickAdd}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-12 py-16 text-center border border-[#E5DCCB] dark:border-[#2E2A23] bg-[#FFFDF9] dark:bg-[#191714]">
                <p className="font-serif text-2xl text-[#1C1A17] dark:text-[#F5EFE4]">
                  No matching pieces found
                </p>
                <p className="mt-2 text-[14px] text-[#686054] dark:text-[#A99F8F]">
                  Try another search term, occasion, or explore all departments.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('all');
                    setActiveOccasion('all');
                  }}
                  className="mt-5 bg-[#1C1A17] text-[#FAF7F2] px-6 py-2.5 text-[12.5px] font-semibold cursor-pointer"
                >
                  Reset View
                </button>
              </div>
            )}
            </div>
          </section>
        )}

        {/* === VIEW 4: ABOUT (DEDICATED PAGE) === */}
        {activeView === 'about' && (
          <>
            <section
              id="about"
              className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-20"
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
            <ReviewsSection siteContent={siteContent} />
          </>
        )}
      </main>

      {/* Full Concierge Contact page when Contact is active; quiet compact bar on all other views */}
      <Footer
        siteContent={siteContent}
        isOwnerUnlocked={isOwnerUnlocked}
        variant={activeView === 'contact' ? 'full' : 'compact'}
        onSelectCategory={openCategoriesWithFilter}
        onOpenPolicy={() => setPolicyOpen(true)}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
        onOpenOwnerAccess={() => {
          void requestOwnerAccess('console');
        }}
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
          className="fixed bottom-[76px] right-4 sm:right-5 z-30 w-12 h-12 rounded-full bg-[#1C1A17] hover:bg-[#312C25] dark:bg-[#CFAF70] dark:hover:bg-[#DFC186] text-[#FAF7F2] dark:text-[#0E0C0A] border border-[#C6A667]/60 shadow-lg inline-flex items-center justify-center transition-colors"
        >
          <MessageCircle className="w-5 h-5" />
        </a>
      )}

      {/* Subtle Offline Status Banner */}
      <OfflineIndicator />

      {/* Add-to-bag toast confirmation */}
      {toastText && !adminCursorActive && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[76px] left-1/2 -translate-x-1/2 z-50 bg-[#141311] text-[#FAF7F2] border border-[#C6A667]/50 px-5 py-3 shadow-xl flex items-center gap-3 text-[13px] max-w-[90vw]"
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

      {/* Side Quick Directory Drawer (opened via the three-line Menu button in Header) */}
      {!adminCursorActive && !adminOpen && (
        <SideQuickMenu
          isOpen={sideMenuOpen}
          newArrivalsCount={products.filter((p) => p.isNewArrival).length}
          wishlistCount={wishlistIds.length}
          onClose={() => setSideMenuOpen(false)}
          onOpenCategories={() => navigateToView('categories')}
          onOpenArrivals={() => navigateToView('new-arrivals')}
          onOpenSaved={() => setWishlistOpen(true)}
          onOpenAbout={() => navigateToView('about')}
          onOpenContact={() => navigateToView('contact')}
        />
      )}

      {/* Fixed Bottom Navigation Bar (Pure Customer View — Discover, Categories, Arrivals, Saved, About, Contact) */}
      {!adminCursorActive && !adminOpen && (
        <BottomNav
          activeView={activeView}
          wishlistCount={wishlistIds.length}
          onSelectView={navigateToView}
          onOpenWishlist={() => setWishlistOpen(true)}
        />
      )}

      {/* Live On-Page Admin Cursor Inspector & Quick-Edit Panel (Owner Only) */}
      {isOwnerUnlocked && (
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
      )}

      {/* Interactive Modals & Drawers */}
      <ProductModal
        product={selectedProduct}
        allProducts={products}
        siteContent={siteContent}
        isSaved={selectedProduct ? wishlistIds.includes(selectedProduct.id) : false}
        onToggleSave={toggleSaveProduct}
        onSelectProduct={openProductModal}
        onOpenSizeGuide={(cat) => {
          setSizeGuideCategory(cat);
          setSizeGuideOpen(true);
        }}
        onOpenPolicy={() => setPolicyOpen(true)}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <WishlistDrawer
        isOpen={wishlistOpen}
        wishlistIds={wishlistIds}
        products={products}
        siteContent={siteContent}
        onClose={() => setWishlistOpen(false)}
        onRemove={toggleSaveProduct}
        onViewProduct={openProductModal}
        onQuickAdd={handleQuickAdd}
      />

      <SizeGuideModal
        isOpen={sizeGuideOpen}
        initialCategory={sizeGuideCategory}
        onClose={() => setSizeGuideOpen(false)}
      />

      <PolicyModal
        isOpen={policyOpen}
        siteContent={siteContent}
        onClose={() => setPolicyOpen(false)}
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
        isOpen={adminOpen && isOwnerUnlocked}
        initialTab={adminTab}
        initialProductId={adminProductId}
        theme={theme}
        onToggleTheme={toggleTheme}
        onClose={() => setAdminOpen(false)}
        onEnableCursor={enableAdminCursor}
        products={products}
        onSaveProducts={handleSaveProducts}
        onResetProducts={handleResetProducts}
        siteContent={siteContent}
        onSaveSiteContent={handleSaveSiteContent}
        onResetSiteContent={handleResetSiteContent}
        orders={orders}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onDeleteOrder={handleDeleteOrder}
        onClearOrders={handleClearOrders}
        cloudUserEmail={cloudUser?.email || null}
        cloudIsAdmin={cloudIsAdmin}
        cloudSyncing={cloudSyncing}
        cloudHasData={cloudHasData}
        cloudError={cloudError}
        onConnectCloud={() => {
          void handleConnectCloud();
        }}
        onDisconnectCloud={() => {
          void handleDisconnectCloud();
        }}
        onPushBoutiqueToCloud={() => {
          void handlePushBoutiqueToCloud();
        }}
      />

      <OwnerPasscodeModal
        isOpen={ownerModalOpen}
        signedInEmail={cloudUser?.email || null}
        purposeLabel={
          pendingOwnerAction === 'cursor'
            ? 'the Admin Cursor'
            : 'the Owner Console & Admin Cursor'
        }
        onClose={() => {
          setOwnerModalOpen(false);
          setPendingOwnerAction(null);
        }}
        onAuthenticated={() => {
          const action = pendingOwnerAction || 'cursor';
          setOwnerModalOpen(false);
          setPendingOwnerAction(null);
          setSelectedProduct(null);
          setCartOpen(false);
          setWishlistOpen(false);
          if (action === 'cursor') {
            setAdminOpen(false);
            setAdminCursorActive(true);
            showToast('Admin Cursor unlocked');
          } else {
            setAdminCursorActive(false);
            setAdminTab('audit');
            setAdminProductId(undefined);
            setAdminOpen(true);
            showToast('Owner Mode unlocked');
          }
        }}
      />
    </div>
  );
}
