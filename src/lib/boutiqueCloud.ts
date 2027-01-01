import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  ConfirmedOrder,
  OrderStatus,
  Product,
  SiteContent,
} from '../types/boutique';
import { db, handleFirestoreError, OperationType } from './firebase';

const VALID_CATEGORIES = new Set([
  'mens-shoes',
  'mens-clothing',
  'womens-clothing',
  'bags',
]);

const VALID_SILHOUETTES = new Set([
  'loafer',
  'monkstrap',
  'senator',
  'agbada',
  'blazer',
  'gown',
  'blouse',
  'tote',
  'clutch',
  'handbag',
]);

const VALID_ID_REGEX = /^[a-zA-Z0-9_\-]+$/;
const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{3,8}$/;
const DIGITS_REGEX = /^[0-9]+$/;

function clampStr(val: string | undefined, max: number, fallback = ''): string {
  const s = typeof val === 'string' ? val : fallback;
  return s.length > max ? s.slice(0, max) : s;
}

function clampNum(val: number, min: number, max: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function safeId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 120);
  return cleaned && VALID_ID_REGEX.test(cleaned)
    ? cleaned
    : `${fallbackPrefix}-${Date.now()}`;
}

function sanitizeProductForFirestore(product: Product): Record<string, unknown> {
  const id = safeId(product.id, 'ma-item');
  const category = VALID_CATEGORIES.has(product.category)
    ? product.category
    : 'womens-clothing';
  const silhouette = VALID_SILHOUETTES.has(product.silhouette)
    ? product.silhouette
    : 'handbag';
  const colorHex = HEX_COLOR_REGEX.test(product.colorHex)
    ? product.colorHex
    : '#C6A667';

  const payload: Record<string, unknown> = {
    id,
    name: clampStr(product.name.trim() || 'Boutique Piece', 160),
    category,
    priceNgn: clampNum(product.priceNgn, 0, 50000000),
    description: clampStr(product.description, 1500),
    craftsmanshipNote: clampStr(product.craftsmanshipNote, 400),
    sizes: Array.isArray(product.sizes)
      ? product.sizes
          .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
          .slice(0, 20)
          .map((s) => s.slice(0, 40))
      : [],
    colorName: clampStr(product.colorName, 80),
    colorHex,
    silhouette,
    isNewArrival: Boolean(product.isNewArrival),
    isFeatured: Boolean(product.isFeatured),
    inStock: Boolean(product.inStock),
    sku: clampStr(product.sku.trim() || `MA-${id.slice(-6).toUpperCase()}`, 64),
    updatedAt: serverTimestamp(),
  };

  if (typeof product.imageUrl === 'string' && product.imageUrl.length > 0 && product.imageUrl.length <= 260000) {
    payload.imageUrl = product.imageUrl;
  }
  if (Array.isArray(product.galleryUrls) && product.galleryUrls.length > 0) {
    const cleanGallery = product.galleryUrls
      .filter((u): u is string => typeof u === 'string' && u.length > 0 && u.length <= 2000)
      .slice(0, 5);
    if (cleanGallery.length > 0) {
      payload.galleryUrls = cleanGallery;
    }
  }
  if (Array.isArray(product.occasions) && product.occasions.length > 0) {
    payload.occasions = product.occasions
      .filter((o): o is Product['occasions'] extends Array<infer U> | undefined ? U : never => typeof o === 'string')
      .slice(0, 6);
  }
  if (typeof product.dispatchNote === 'string' && product.dispatchNote.trim().length > 0) {
    payload.dispatchNote = clampStr(product.dispatchNote, 200);
  }

  return payload;
}

function sanitizeSiteConfigForFirestore(content: SiteContent): Record<string, unknown> {
  const digitsOnly = (content.whatsappIntl || '2349029165250').replace(/\D/g, '');
  const payload: Record<string, unknown> = {
    brandName: clampStr(content.brandName.trim() || 'MONTU ALLURE', 80),
    tagline: clampStr(content.tagline, 160),
    whatsappDisplay: clampStr(content.whatsappDisplay, 40),
    whatsappIntl: DIGITS_REGEX.test(digitsOnly) ? digitsOnly.slice(0, 24) : '2349029165250',
    email: clampStr(content.email, 120),
    address: clampStr(content.address, 240),
    openingHours: clampStr(content.openingHours, 200),
    footerAbout: clampStr(content.footerAbout, 800),
    heroKicker: clampStr(content.heroKicker, 120),
    heroHeadline: clampStr(content.heroHeadline, 160),
    heroSubtitle: clampStr(content.heroSubtitle, 500),
    heroPrimaryCta: clampStr(content.heroPrimaryCta, 80),
    heroImageUrl:
      typeof content.heroImageUrl === 'string' && content.heroImageUrl.length <= 260000
        ? content.heroImageUrl
        : '',
    featuredKicker: clampStr(content.featuredKicker, 120),
    featuredHeading: clampStr(content.featuredHeading, 160),
    spotlightProductId: clampStr(content.spotlightProductId, 128),
    shopKicker: clampStr(content.shopKicker, 120),
    shopHeading: clampStr(content.shopHeading, 160),
    aboutKicker: clampStr(content.aboutKicker, 120),
    aboutHeading: clampStr(content.aboutHeading, 160),
    aboutParagraph1: clampStr(content.aboutParagraph1, 1200),
    aboutParagraph2: clampStr(content.aboutParagraph2, 1200),
    aboutMetrics: Array.isArray(content.aboutMetrics)
      ? content.aboutMetrics.slice(0, 6).map((m) => ({
          value: clampStr(m.value, 40),
          label: clampStr(m.label, 80),
          description: clampStr(m.description, 240),
        }))
      : [],
    freeLagosThresholdNgn: clampNum(content.freeLagosThresholdNgn, 0, 50000000),
    deliveryZones: Array.isArray(content.deliveryZones)
      ? content.deliveryZones.slice(0, 12).map((z) => ({
          id: clampStr(z.id, 64),
          label: clampStr(z.label, 160),
          estimate: clampStr(z.estimate, 80),
          feeNgn: clampNum(z.feeNgn, 0, 5000000),
          ...(typeof z.freeThresholdNgn === 'number'
            ? { freeThresholdNgn: clampNum(z.freeThresholdNgn, 0, 50000000) }
            : {}),
        }))
      : [],
    cacNumber: clampStr(content.cacNumber, 60),
    instagramHandle: clampStr(content.instagramHandle, 80),
    exchangePolicySummary: clampStr(content.exchangePolicySummary, 800),
    reviews: Array.isArray(content.reviews)
      ? content.reviews.slice(0, 30).map((r) => ({
          id: clampStr(r.id, 64),
          author: clampStr(r.author, 80),
          city: clampStr(r.city, 80),
          quote: clampStr(r.quote, 500),
          pieceBought: clampStr(r.pieceBought, 120),
          rating: clampNum(r.rating, 1, 5),
        }))
      : [],
    updatedAt: serverTimestamp(),
  };

  if (typeof content.tiktokHandle === 'string' && content.tiktokHandle.trim()) {
    payload.tiktokHandle = clampStr(content.tiktokHandle, 80);
  }
  if (typeof content.googleMapsUrl === 'string' && content.googleMapsUrl.trim()) {
    payload.googleMapsUrl = clampStr(content.googleMapsUrl, 500);
  }
  if (typeof content.paymentMethodsNote === 'string' && content.paymentMethodsNote.trim()) {
    payload.paymentMethodsNote = clampStr(content.paymentMethodsNote, 400);
  }
  if (typeof content.returnPolicySummary === 'string' && content.returnPolicySummary.trim()) {
    payload.returnPolicySummary = clampStr(content.returnPolicySummary, 800);
  }

  return payload;
}

export async function fetchCloudProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: String(data.id || d.id),
        name: String(data.name || ''),
        category: (data.category as Product['category']) || 'womens-clothing',
        priceNgn: Number(data.priceNgn || 0),
        description: String(data.description || ''),
        craftsmanshipNote: String(data.craftsmanshipNote || ''),
        sizes: Array.isArray(data.sizes) ? data.sizes.map(String) : [],
        colorName: String(data.colorName || ''),
        colorHex: String(data.colorHex || '#C6A667'),
        ...(typeof data.imageUrl === 'string' ? { imageUrl: data.imageUrl } : {}),
        ...(Array.isArray(data.galleryUrls) ? { galleryUrls: data.galleryUrls.map(String) } : {}),
        ...(Array.isArray(data.occasions) ? { occasions: data.occasions as Product['occasions'] } : {}),
        ...(typeof data.dispatchNote === 'string' ? { dispatchNote: data.dispatchNote } : {}),
        silhouette: (data.silhouette as Product['silhouette']) || 'handbag',
        isNewArrival: Boolean(data.isNewArrival),
        isFeatured: Boolean(data.isFeatured),
        inStock: Boolean(data.inStock),
        sku: String(data.sku || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchCloudSiteConfig(): Promise<Partial<SiteContent> | null> {
  const path = 'siteConfig/main';
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'main'));
    if (!snap.exists()) return null;
    const data = { ...snap.data() } as Record<string, unknown>;
    delete data.updatedAt;
    return data as Partial<SiteContent>;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudSiteConfig(content: SiteContent): Promise<void> {
  const path = 'siteConfig/main';
  try {
    await setDoc(doc(db, 'siteConfig', 'main'), sanitizeSiteConfigForFirestore(content));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveCloudProductsDiff(
  previous: Product[],
  next: Product[]
): Promise<void> {
  const path = 'products';
  try {
    const batch = writeBatch(db);
    const prevMap = new Map(previous.map((p) => [p.id, JSON.stringify(p)]));
    const nextIds = new Set(next.map((p) => p.id));

    for (const prod of next) {
      const serialized = JSON.stringify(prod);
      if (prevMap.get(prod.id) !== serialized) {
        const sanitized = sanitizeProductForFirestore(prod);
        const docId = String(sanitized.id);
        batch.set(doc(db, path, docId), sanitized);
      }
    }

    for (const oldProd of previous) {
      if (!nextIds.has(oldProd.id) && VALID_ID_REGEX.test(oldProd.id)) {
        batch.delete(doc(db, path, oldProd.id));
      }
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncBoutiqueToCloud(
  products: Product[],
  siteContent: SiteContent
): Promise<void> {
  const path = 'products';
  try {
    const batch = writeBatch(db);
    for (const prod of products.slice(0, 100)) {
      const sanitized = sanitizeProductForFirestore(prod);
      batch.set(doc(db, 'products', String(sanitized.id)), sanitized);
    }
    batch.set(doc(db, 'siteConfig', 'main'), sanitizeSiteConfigForFirestore(siteContent));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitCloudOrder(order: ConfirmedOrder): Promise<void> {
  const orderRef = safeId(order.orderRef, 'MA');
  const path = `orders/${orderRef}`;
  const subtotalNgn = clampNum(order.subtotalNgn, 0, 100000000);
  const deliveryFeeNgn = clampNum(order.deliveryFeeNgn, 0, 5000000);
  const totalNgn = subtotalNgn + deliveryFeeNgn;

  const payload = {
    orderRef,
    createdAtDisplay: clampStr(order.createdAt, 80),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    status: 'pending' as OrderStatus,
    items: order.items.slice(0, 30).map((item) => ({
      name: clampStr(item.name, 160),
      size: clampStr(item.size, 40),
      quantity: clampNum(item.quantity, 1, 100),
      unitPriceNgn: clampNum(item.unitPriceNgn, 0, 50000000),
      lineTotalNgn: clampNum(item.lineTotalNgn, 0, 100000000),
    })),
    subtotalNgn,
    deliveryFeeNgn,
    totalNgn,
    zoneLabel: clampStr(order.zoneLabel, 200),
    customer: {
      fullName: clampStr(order.customer.fullName.trim(), 120),
      phone: clampStr(order.customer.phone.trim(), 32),
      address: clampStr(order.customer.address.trim(), 300),
      note: clampStr(order.customer.note.trim(), 500),
      zoneId: clampStr(order.customer.zoneId.trim() || 'ph-central', 64),
    },
    whatsappMessage: clampStr(order.whatsappMessage, 4000),
  };

  try {
    await setDoc(doc(db, 'orders', orderRef), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchCloudOrders(): Promise<ConfirmedOrder[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const rawTs = data.createdAt;
      const fallbackDate =
        rawTs instanceof Timestamp
          ? rawTs.toDate().toLocaleString('en-NG', {
              dateStyle: 'medium',
              timeStyle: 'short',
            })
          : '';
      return {
        orderRef: String(data.orderRef || d.id),
        createdAt: String(data.createdAtDisplay || fallbackDate),
        status: (data.status as OrderStatus) || 'pending',
        items: Array.isArray(data.items)
          ? (data.items as ConfirmedOrder['items'])
          : [],
        subtotalNgn: Number(data.subtotalNgn || 0),
        deliveryFeeNgn: Number(data.deliveryFeeNgn || 0),
        totalNgn: Number(data.totalNgn || 0),
        zoneLabel: String(data.zoneLabel || ''),
        customer: data.customer as ConfirmedOrder['customer'],
        whatsappMessage: String(data.whatsappMessage || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateCloudOrderStatus(
  orderRef: string,
  status: OrderStatus
): Promise<void> {
  const cleanId = safeId(orderRef, 'MA');
  const path = `orders/${cleanId}`;
  try {
    await updateDoc(doc(db, 'orders', cleanId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudOrder(orderRef: string): Promise<void> {
  const cleanId = safeId(orderRef, 'MA');
  const path = `orders/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'orders', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
