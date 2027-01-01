import {
  CategoryId,
  DeliveryZone,
  OccasionId,
  OrderStatus,
  Product,
  ReviewItem,
  SiteContent,
} from '../types/boutique';

export const BOUTIQUE_PHONE_DISPLAY = '09029165250';
export const BOUTIQUE_PHONE_INTL = '2349029165250';
export const BOUTIQUE_EMAIL = 'mercymontu25@gmail.com';
export const BOUTIQUE_ADDRESS = 'Port Harcourt, Rivers State, Nigeria';
export const HERO_IMAGE_URL = '/src/assets/images/hero_montu_allure_1798670168537.jpg';

export const STORAGE_KEYS = {
  PRODUCTS: 'montu_allure_products_v1',
  CART: 'montu_allure_cart_v1',
  SITE_CONTENT: 'montu_allure_site_content_v1',
  ORDERS: 'montu_allure_orders_v1',
  THEME: 'montu_allure_theme_v1',
  WISHLIST: 'montu_allure_wishlist_v1',
  RECENTLY_VIEWED: 'montu_allure_recent_v1',
  OWNER_UNLOCKED: 'montu_allure_owner_mode_v1',
};

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  'mens-shoes': "Men's Shoes",
  'mens-clothing': "Men's Clothing",
  'womens-clothing': "Women's Clothing",
  bags: 'Bags & Handbags',
};

export const OCCASION_LABELS: Record<OccasionId, string> = {
  owambe: 'Owambe & Weddings',
  executive: 'Executive & Work',
  evening: 'Evening & Gala',
  weekend: 'Weekend & Resort',
};

export const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Chinedu O.',
    city: 'GRA Phase 2, Port Harcourt',
    quote:
      'Ordered the Aureus Gold-Bit Loafer in EU 43 on WhatsApp and it arrived the very next afternoon neatly boxed. Leather quality exceeded my expectations.',
    pieceBought: 'Aureus Gold-Bit Loafer',
    rating: 5,
  },
  {
    id: 'rev-2',
    author: 'Adaeze N.',
    city: 'Wuse II, Abuja',
    quote:
      'The Celeste Silk Gown draped effortlessly for my sister’s reception. Having quick size guidance before ordering made everything stress-free.',
    pieceBought: 'Celeste Champagne Silk Gown',
    rating: 5,
  },
  {
    id: 'rev-3',
    author: 'Tunde A.',
    city: 'Victoria Island, Lagos',
    quote:
      'The stitching and weight on the Charcoal Agbada felt truly bespoke. Packaging was refined and tracking updates were prompt from Port Harcourt.',
    pieceBought: 'Sovereign Three-Piece Agbada',
    rating: 5,
  },
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  dispatched: 'Dispatched',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const DELIVERY_ZONES: DeliveryZone[] = [
  {
    id: 'ph-central',
    label: 'Port Harcourt Central (GRA, Old GRA, Trans-Amadi, Rumuola)',
    estimate: 'Same day – 24 hours',
    feeNgn: 3500,
    freeThresholdNgn: 200000,
  },
  {
    id: 'ph-outskirts',
    label: 'Port Harcourt Greater Area (Choba, Rumuokoro, Eleme, Eneka)',
    estimate: '24–48 hours',
    feeNgn: 4500,
    freeThresholdNgn: 200000,
  },
  {
    id: 'lagos',
    label: 'Lagos State',
    estimate: '2–4 working days',
    feeNgn: 8500,
  },
  {
    id: 'abuja',
    label: 'Abuja FCT',
    estimate: '2–4 working days',
    feeNgn: 8500,
  },
  {
    id: 'nationwide',
    label: 'Other Nigerian States',
    estimate: '3–5 working days',
    feeNgn: 10500,
  },
  {
    id: 'pickup',
    label: 'Port Harcourt Boutique Pickup',
    estimate: 'Ready same day',
    feeNgn: 0,
  },
];

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brandName: 'MONTU ALLURE',
  tagline: 'Elegance in Every Detail.',
  whatsappDisplay: BOUTIQUE_PHONE_DISPLAY,
  whatsappIntl: BOUTIQUE_PHONE_INTL,
  email: BOUTIQUE_EMAIL,
  address: BOUTIQUE_ADDRESS,
  openingHours: 'Mon – Sat: 9:30am – 7:00pm · Sun: 1:00pm – 6:00pm',
  footerAbout:
    "A modern Nigerian fashion boutique curating men's shoes, tailored menswear, women's occasion wear, and structured leather handbags.",
  heroKicker: 'Port Harcourt Boutique · Nationwide Delivery',
  heroHeadline: 'Elegance in Every Detail.',
  heroSubtitle:
    "Curated men's footwear, tailored menswear, refined women's occasion wear, and structured leather handbags—delivered with care across Nigeria.",
  heroPrimaryCta: 'Explore Collection',
  heroImageUrl: HERO_IMAGE_URL,
  featuredKicker: 'Featured & New Arrivals',
  featuredHeading: 'The Signature Edit',
  spotlightProductId: 'ma-bag-02',
  shopKicker: 'Shop by Department',
  shopHeading: 'Complete Collection',
  aboutKicker: 'About MONTU ALLURE',
  aboutHeading: 'Modern Luxury, Rooted in Refined Taste.',
  aboutParagraph1:
    "Founded for discerning gentlemen and women across Nigeria, MONTU ALLURE brings together timeless silhouettes, supple leathers, and crisp tailoring under one roof. From hand-finished loafers and tailored senator wear to luminous evening gowns and structured handbags, every piece is carefully inspected before it reaches your hands.",
  aboutParagraph2:
    'Shopping with us is personal and effortless. Browse online, add your preferred sizes to your bag, and confirm your order directly with our boutique concierge on WhatsApp for swift Port Harcourt dispatch or reliable nationwide delivery.',
  aboutMetrics: [
    {
      value: '4',
      label: 'Curated Departments',
      description: "Men's shoes, men's clothing, women's clothing, and fine bags.",
    },
    {
      value: '24–48 hrs',
      label: 'PH Dispatch',
      description:
        'Prompt courier delivery across Port Harcourt, 2–5 days nationwide.',
    },
    {
      value: '₦200k',
      label: 'Free PH Delivery',
      description: 'Complimentary shipping on eligible Port Harcourt orders above ₦200,000.',
    },
    {
      value: 'Direct',
      label: 'WhatsApp Ordering',
      description: 'Personal size confirmation and bank transfer details directly with our team.',
    },
  ],
  freeLagosThresholdNgn: 200000,
  deliveryZones: DELIVERY_ZONES,
  cacNumber: '',
  instagramHandle: '@montuallure',
  exchangePolicySummary:
    'Ready-to-wear pieces may be exchanged for another size within 48 hours of delivery provided items remain unworn, unwashed, and in original packaging with tags intact.',
  reviews: DEFAULT_REVIEWS,
};

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'ma-shoe-01',
    name: 'Aureus Gold-Bit Loafer',
    category: 'mens-shoes',
    priceNgn: 95000,
    description:
      'Handcrafted black polished calfskin loafer finished with a brushed champagne-gold horsebit clasp and supple leather lining for effortless day-to-evening poise.',
    craftsmanshipNote: 'Full-grain calfskin upper · Cushioned leather insole · Blake-stitched sole',
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    colorName: 'Obsidian Black',
    colorHex: '#181614',
    imageUrl: '/src/assets/images/product_mens_loafers_1798670169259.jpg',
    occasions: ['executive', 'owambe', 'evening'],
    dispatchNote: 'Ready to ship · 24–48 hrs in PH',
    silhouette: 'loafer',
    isNewArrival: true,
    isFeatured: true,
    inStock: true,
    sku: 'MA-MS-001',
  },
  {
    id: 'ma-mcloth-01',
    name: 'Ikoyi Embroidered Senator Set',
    category: 'mens-clothing',
    priceNgn: 135000,
    description:
      'Impeccably tailored two-piece jet-black cotton-silk senator kaftan with understated champagne-gold geometric placket and cuff detailing. Cut for a crisp, commanding silhouette.',
    craftsmanshipNote: 'Breathable cotton-silk weave · Hand-finished gold trim · Matching tapered trousers',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colorName: 'Jet Black & Champagne',
    colorHex: '#1E1C1A',
    imageUrl: '/src/assets/images/product_mens_senator_1798670168667.jpg',
    occasions: ['owambe', 'evening'],
    dispatchNote: 'Ready to ship · 24–48 hrs in PH',
    silhouette: 'senator',
    isNewArrival: true,
    isFeatured: true,
    inStock: true,
    sku: 'MA-MC-001',
  },
  {
    id: 'ma-wcloth-01',
    name: 'Celeste Champagne Silk Gown',
    category: 'womens-clothing',
    priceNgn: 165000,
    description:
      'Fluid champagne-gold draped silk-crepe midi dress featuring a sculpted high neckline, softly cinched waist, and tailored front slit designed for weddings, galas, and evening dining.',
    craftsmanshipNote: 'Luminous satin-backed silk crepe · Concealed back zip · Fully lined bodice',
    sizes: ['UK 8', 'UK 10', 'UK 12', 'UK 14', 'UK 16'],
    colorName: 'Champagne Gold',
    colorHex: '#D9C08C',
    imageUrl: '/src/assets/images/product_womens_silk_gown_1798670170047.jpg',
    occasions: ['owambe', 'evening'],
    dispatchNote: 'Ready to ship · 24–48 hrs in PH',
    silhouette: 'gown',
    isNewArrival: true,
    isFeatured: true,
    inStock: true,
    sku: 'MA-WC-001',
  },
  {
    id: 'ma-bag-01',
    name: 'Noir Structured Top-Handle Bag',
    category: 'bags',
    priceNgn: 148000,
    description:
      'Architectural pebbled leather top-handle handbag accented with brushed champagne-gold turn-lock hardware and protective metal feet. Includes a detachable crossbody strap.',
    craftsmanshipNote: 'Pebbled Italian-style leather · Suede-feel lining · Brushed gold hardware',
    sizes: ['Classic (28cm)', 'Mini (22cm)'],
    colorName: 'Obsidian Black',
    colorHex: '#171614',
    imageUrl: '/src/assets/images/product_black_handbag_1798670170805.jpg',
    occasions: ['executive', 'evening', 'owambe'],
    dispatchNote: 'Ready to ship · Signature dust bag',
    silhouette: 'handbag',
    isNewArrival: true,
    isFeatured: true,
    inStock: true,
    sku: 'MA-BG-001',
  },
  {
    id: 'ma-bag-02',
    name: 'Ivory Quilted Chain Bag',
    category: 'bags',
    priceNgn: 118000,
    description:
      'Diamond-quilted warm ivory calfskin shoulder bag paired with a woven leather-and-gold chain strap and minimalist clasp. Sized gracefully for phone, compact, cards, and evening essentials.',
    craftsmanshipNote: 'Quilted supple leather · Dual-length chain strap · Interior zip pocket',
    sizes: ['One Size (24cm)'],
    colorName: 'Warm Ivory',
    colorHex: '#EDE3D0',
    imageUrl: '/src/assets/images/product_ivory_handbag_1798670169314.jpg',
    occasions: ['evening', 'owambe', 'weekend'],
    dispatchNote: 'Ready to ship · Signature dust bag',
    silhouette: 'clutch',
    isNewArrival: true,
    isFeatured: false,
    inStock: true,
    sku: 'MA-BG-002',
  },
  {
    id: 'ma-shoe-02',
    name: 'Abuja Espresso Double Monk',
    category: 'mens-shoes',
    priceNgn: 112000,
    description:
      'Hand-burnished dark espresso calfskin double monk-strap dress shoe with champagne-brass buckles and sculpted almond toe. Ideal for boardroom tailoring and formal receptions.',
    craftsmanshipNote: 'Burnished full-grain leather · Double brass buckles · Breathable calf lining',
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    colorName: 'Dark Espresso',
    colorHex: '#3D2B22',
    imageUrl: '/src/assets/images/product_espresso_monkstrap_1798798311014.jpg',
    occasions: ['executive', 'owambe'],
    dispatchNote: 'Ready to ship · 24–48 hrs in PH',
    silhouette: 'monkstrap',
    isNewArrival: false,
    isFeatured: false,
    inStock: true,
    sku: 'MA-MS-002',
  },
  {
    id: 'ma-shoe-03',
    name: 'Victoria Suede Tassel Loafer',
    category: 'mens-shoes',
    priceNgn: 86000,
    description:
      'Soft sand-taupe velvet suede slip-on featuring hand-tied tassels and a flexible cushioned sole crafted for city weekends, resort lounges, and smart-casual tailoring.',
    craftsmanshipNote: 'Water-resistant brushed suede · Hand-stitched apron · Flexible driving sole',
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44'],
    colorName: 'Warm Taupe',
    colorHex: '#8E7B64',
    imageUrl: '/src/assets/images/product_taupe_suede_loafer_1798798311441.jpg',
    occasions: ['weekend', 'executive'],
    dispatchNote: 'Ready to ship · 24–48 hrs in PH',
    silhouette: 'loafer',
    isNewArrival: false,
    isFeatured: false,
    inStock: true,
    sku: 'MA-MS-003',
  },
  {
    id: 'ma-mcloth-02',
    name: 'Maitama Ivory Linen Safari Suit',
    category: 'mens-clothing',
    priceNgn: 142000,
    description:
      'Relaxed luxury two-piece safari jacket and straight-leg trouser tailored in crisp warm-ivory Belgian-style linen with tonal horn buttons and subtle gold collar bar.',
    craftsmanshipNote: 'Mid-weight breathable linen · Four tailored pockets · Unlined summer drape',
    sizes: ['M', 'L', 'XL', 'XXL'],
    colorName: 'Warm Ivory',
    colorHex: '#E8DFCF',
    imageUrl: '/src/assets/images/product_ivory_safari_suit_1798798310744.jpg',
    occasions: ['weekend', 'owambe'],
    dispatchNote: 'Ready to ship · 24–48 hrs in PH',
    silhouette: 'blazer',
    isNewArrival: true,
    isFeatured: false,
    inStock: true,
    sku: 'MA-MC-002',
  },
  {
    id: 'ma-mcloth-03',
    name: 'Sovereign Three-Piece Agbada',
    category: 'mens-clothing',
    priceNgn: 245000,
    description:
      'Occasion-ready charcoal obsidian agbada featuring tonal champagne embroidery across the chest, paired with matching inner kaftan and drawstring trousers.',
    craftsmanshipNote: 'Premium polished cashmere-blend · Custom-style embroidery · Includes inner tunic',
    sizes: ['M', 'L', 'XL', 'XXL'],
    colorName: 'Charcoal Gold',
    colorHex: '#2C2A27',
    imageUrl: '/src/assets/images/product_charcoal_agbada_1798798311265.jpg',
    occasions: ['owambe', 'evening'],
    dispatchNote: 'Made-to-order finish · Ships in 3–5 days',
    silhouette: 'agbada',
    isNewArrival: false,
    isFeatured: false,
    inStock: true,
    sku: 'MA-MC-003',
  },
  {
    id: 'ma-wcloth-02',
    name: 'Lekki Draped Satin Wrap Blouse',
    category: 'womens-clothing',
    priceNgn: 68000,
    description:
      'Silky warm-champagne wrap blouse with softly bloused sleeves and French cuffs. Effortlessly dresses tailored black trousers or high-waisted pencil skirts.',
    craftsmanshipNote: 'Fluid matte satin · Hidden inner tie · Pearlized button cuffs',
    sizes: ['UK 8', 'UK 10', 'UK 12', 'UK 14', 'UK 16'],
    colorName: 'Soft Champagne',
    colorHex: '#E4D2AF',
    imageUrl: '/src/assets/images/product_champagne_blouse_1798798312408.jpg',
    occasions: ['executive', 'weekend', 'evening'],
    dispatchNote: 'Ready to ship · 24–48 hrs in PH',
    silhouette: 'blouse',
    isNewArrival: false,
    isFeatured: false,
    inStock: true,
    sku: 'MA-WC-002',
  },
  {
    id: 'ma-wcloth-03',
    name: 'Onyx Tailored Cape Dress',
    category: 'womens-clothing',
    priceNgn: 152000,
    description:
      'Commanding floor-skimming obsidian evening dress framed with sheer-edged structured cape sleeves and a slim brushed-gold waist belt for graceful poise.',
    craftsmanshipNote: 'Heavy stretch crepe · Structured shoulder cape · Detachable gold buckle belt',
    sizes: ['UK 8', 'UK 10', 'UK 12', 'UK 14', 'UK 16'],
    colorName: 'Obsidian Black',
    colorHex: '#151412',
    imageUrl: '/src/assets/images/product_onyx_cape_dress_1798798312030.jpg',
    occasions: ['evening', 'owambe'],
    dispatchNote: 'Ready to ship · 24–48 hrs in PH',
    silhouette: 'gown',
    isNewArrival: true,
    isFeatured: false,
    inStock: true,
    sku: 'MA-WC-003',
  },
  {
    id: 'ma-bag-03',
    name: 'Banana Island Executive Tote',
    category: 'bags',
    priceNgn: 132000,
    description:
      'Spacious structured work tote in rich cognac-bronze leather sized to accommodate a 14-inch laptop, notebook, and cosmetics pouch with polished champagne hardware.',
    craftsmanshipNote: 'Structured smooth leather · Dual shoulder handles · Interior zip divider',
    sizes: ['Large (38cm)'],
    colorName: 'Bronze Cognac',
    colorHex: '#7A5536',
    imageUrl: '/src/assets/images/product_cognac_tote_bag_1798798311595.jpg',
    occasions: ['executive', 'weekend'],
    dispatchNote: 'Ready to ship · Signature dust bag',
    silhouette: 'tote',
    isNewArrival: false,
    isFeatured: false,
    inStock: true,
    sku: 'MA-BG-003',
  },
];

export function formatNaira(amount: number): string {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

export function calculateDeliveryFee(
  zone: DeliveryZone,
  subtotalNgn: number,
  overrideLagosThreshold?: number
): number {
  const threshold =
    zone.freeThresholdNgn !== undefined
      ? overrideLagosThreshold ?? zone.freeThresholdNgn
      : undefined;
  if (threshold !== undefined && subtotalNgn >= threshold) {
    return 0;
  }
  return zone.feeNgn;
}

export function buildWhatsAppUrl(
  message: string,
  phoneIntl: string = BOUTIQUE_PHONE_INTL
): string {
  const digits = phoneIntl.replace(/\D/g, '') || BOUTIQUE_PHONE_INTL;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildSingleProductWhatsAppMessage(
  product: Product,
  size: string,
  brandName: string = 'MONTU ALLURE'
): string {
  return [
    `Hello ${brandName}, I would like to order:`,
    ``,
    `• Product: ${product.name}`,
    `• Reference: ${product.sku}`,
    `• Selected Size: ${size}`,
    `• Colour: ${product.colorName}`,
    `• Price: ${formatNaira(product.priceNgn)}`,
    ``,
    `Please confirm availability and delivery details. Thank you.`,
  ].join('\n');
}

export function generateOrderRef(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `MA-${num}`;
}
