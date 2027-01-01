export type CategoryId =
  | 'mens-shoes'
  | 'mens-clothing'
  | 'womens-clothing'
  | 'bags';

export type FilterCategoryId = 'all' | 'new-arrivals' | CategoryId;

export type OccasionId = 'owambe' | 'executive' | 'evening' | 'weekend';

export type AtelierSilhouette =
  | 'loafer'
  | 'monkstrap'
  | 'senator'
  | 'agbada'
  | 'blazer'
  | 'gown'
  | 'blouse'
  | 'tote'
  | 'clutch'
  | 'handbag';

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  priceNgn: number;
  description: string;
  craftsmanshipNote: string;
  sizes: string[];
  colorName: string;
  colorHex: string;
  imageUrl?: string;
  galleryUrls?: string[];
  occasions?: OccasionId[];
  dispatchNote?: string;
  silhouette: AtelierSilhouette;
  isNewArrival: boolean;
  isFeatured: boolean;
  inStock: boolean;
  sku: string;
}

export interface CartItem {
  productId: string;
  size: string;
  quantity: number;
}

export interface DeliveryZone {
  id: string;
  label: string;
  estimate: string;
  feeNgn: number;
  freeThresholdNgn?: number;
}

export interface CustomerDetails {
  fullName: string;
  phone: string;
  address: string;
  note: string;
  zoneId: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'dispatched'
  | 'delivered'
  | 'cancelled';

export interface ConfirmedOrder {
  orderRef: string;
  createdAt: string;
  status: OrderStatus;
  items: Array<{
    name: string;
    size: string;
    quantity: number;
    unitPriceNgn: number;
    lineTotalNgn: number;
  }>;
  subtotalNgn: number;
  deliveryFeeNgn: number;
  totalNgn: number;
  zoneLabel: string;
  customer: CustomerDetails;
  whatsappMessage: string;
}

export interface AboutMetric {
  value: string;
  label: string;
  description: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  city: string;
  quote: string;
  pieceBought: string;
  rating: number;
}

export interface SiteContent {
  brandName: string;
  tagline: string;
  whatsappDisplay: string;
  whatsappIntl: string;
  email: string;
  address: string;
  openingHours: string;
  footerAbout: string;
  tiktokHandle?: string;
  googleMapsUrl?: string;
  paymentMethodsNote?: string;
  returnPolicySummary?: string;
  heroKicker: string;
  heroHeadline: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroImageUrl: string;
  featuredKicker: string;
  featuredHeading: string;
  spotlightProductId: string;
  shopKicker: string;
  shopHeading: string;
  aboutKicker: string;
  aboutHeading: string;
  aboutParagraph1: string;
  aboutParagraph2: string;
  aboutMetrics: AboutMetric[];
  freeLagosThresholdNgn: number;
  deliveryZones: DeliveryZone[];
  cacNumber: string;
  instagramHandle: string;
  exchangePolicySummary: string;
  reviews: ReviewItem[];
}

export type AdminTabId =
  | 'audit'
  | 'products'
  | 'sections'
  | 'about'
  | 'delivery'
  | 'contact'
  | 'orders';

export type PageId =
  | 'home'
  | 'new-arrivals'
  | 'shop'
  | 'about'
  | 'contact';
