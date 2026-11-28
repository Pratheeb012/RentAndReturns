import { createId, safeReadStorage, safeWriteStorage } from './marketplaceConstants.js';
import { deleteOrphanedProductImages, FALLBACK_PRODUCT_IMAGE } from './imageStore.js';

const PRODUCTS_KEY = 'rr_marketplace_products';

function getFutureDate(daysAhead) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

export function getSeedProducts() {
  const fromToday = getFutureDate(0);
  const untilLater = getFutureDate(90);

  return [
    {
      id: 'PRD-DEMO-101',
      lenderId: 'USR-LENDER-1',
      name: 'Honda Activa 6G Scooter',
      category: 'Vehicles',
      description:
        'Well-maintained city scooter ideal for daily commutes, errands, and weekend visits. Includes helmet and vehicle documents.',
      brand: 'Honda',
      model: 'Activa 6G',
      condition: 'Excellent',
      price: 450,
      pricingUnit: 'day',
      location: 'Indiranagar, Bengaluru',
      images: ['/images/blog-rent-or-buy.jpg'],
      availableFrom: fromToday,
      availableUntil: untilLater,
      listingStatus: 'Published',
      reportedCount: 0,
      lastReportReason: '',
      createdAt: '2026-11-01T10:00:00.000Z',
    },
    {
      id: 'PRD-DEMO-102',
      lenderId: 'USR-LENDER-1',
      name: 'Sony Alpha A6400 Mirrorless Kit',
      category: 'Electronics & Gadgets',
      description:
        'Sharp 24.2MP mirrorless camera with 16-50mm lens, two batteries, charger, and padded carrying bag. Ready for travel or events.',
      brand: 'Sony',
      model: 'Alpha A6400',
      condition: 'Like New',
      price: 900,
      pricingUnit: 'day',
      location: 'Koramangala, Bengaluru',
      images: ['/images/blog-spotlight.jpg', '/images/blog-check-gadget.jpg'],
      availableFrom: fromToday,
      availableUntil: untilLater,
      listingStatus: 'Published',
      reportedCount: 0,
      lastReportReason: '',
      createdAt: '2026-11-05T12:20:00.000Z',
    },
    {
      id: 'PRD-DEMO-103',
      lenderId: 'USR-LENDER-2',
      name: 'Embroidered Festive Kurta & Dupatta Set',
      category: 'Fashion & Cosmetics',
      description:
        'Clean, dry-cleaned festive attire (Size M) suitable for weddings and family celebrations.',
      brand: 'Fabindia',
      model: 'Silk Blend Festive Set',
      condition: 'Excellent',
      price: 1200,
      pricingUnit: 'week',
      location: 'Adyar, Chennai',
      images: ['/images/blog-prepare-product.jpg'],
      availableFrom: fromToday,
      availableUntil: untilLater,
      listingStatus: 'Published',
      reportedCount: 0,
      lastReportReason: '',
      createdAt: '2026-11-08T15:45:00.000Z',
    },
    {
      id: 'PRD-DEMO-104',
      lenderId: 'USR-LENDER-2',
      name: 'Sony WH-1000XM5 Noise-Cancelling Headphones',
      category: 'Electronics & Gadgets',
      description:
        'Comfortable wireless ANC headphones with hard case and USB-C charging cable for flights or focused workweeks.',
      brand: 'Sony',
      model: 'WH-1000XM5',
      condition: 'Like New',
      price: 250,
      pricingUnit: 'day',
      location: 'T. Nagar, Chennai',
      images: ['/images/blog-unused-income.jpg'],
      availableFrom: fromToday,
      availableUntil: untilLater,
      listingStatus: 'Published',
      reportedCount: 0,
      lastReportReason: '',
      createdAt: '2026-11-12T09:10:00.000Z',
    },
  ];
}

function ensureProductsSeeded() {
  const existing = safeReadStorage(PRODUCTS_KEY, null);
  if (!Array.isArray(existing) || existing.length === 0) {
    const seed = getSeedProducts();
    safeWriteStorage(PRODUCTS_KEY, seed);
    return seed;
  }
  return existing;
}

export function getProducts() {
  return ensureProductsSeeded();
}

export function getPublishedProducts() {
  return getProducts().filter((p) => p.listingStatus === 'Published');
}

export function getProductById(productId) {
  if (!productId) return null;
  return getProducts().find((p) => p.id === productId) || null;
}

export function getProductsByLender(lenderId) {
  if (!lenderId) return [];
  return getProducts().filter((p) => p.lenderId === lenderId);
}

export function createProduct(lenderId, payload) {
  const products = getProducts();
  const newProduct = {
    id: createId('PRD'),
    lenderId,
    name: payload.name.trim(),
    category: payload.category,
    description: payload.description.trim(),
    brand: payload.brand.trim(),
    model: payload.model.trim(),
    condition: payload.condition,
    price: Number(payload.price),
    pricingUnit: payload.pricingUnit,
    location: payload.location.trim(),
    images: payload.images && payload.images.length > 0 ? payload.images : [FALLBACK_PRODUCT_IMAGE],
    availableFrom: payload.availableFrom,
    availableUntil: payload.availableUntil,
    listingStatus: payload.listingStatus || 'Published',
    reportedCount: 0,
    lastReportReason: '',
    createdAt: new Date().toISOString(),
  };

  safeWriteStorage(PRODUCTS_KEY, [newProduct, ...products]);
  return newProduct;
}

export function updateProduct(productId, lenderId, updates) {
  const products = getProducts();
  let updated = null;
  let previousImages = [];
  const next = products.map((p) => {
    if (p.id === productId && (!lenderId || p.lenderId === lenderId)) {
      previousImages = p.images || [];
      updated = {
        ...p,
        ...updates,
        price: updates.price !== undefined ? Number(updates.price) : p.price,
      };
      return updated;
    }
    return p;
  });
  if (updated) {
    safeWriteStorage(PRODUCTS_KEY, next);
    if (updates.images) {
      deleteOrphanedProductImages(previousImages, next);
    }
  }
  return updated;
}

export function updateProductStatus(productId, listingStatus) {
  return updateProduct(productId, null, { listingStatus });
}

export function deleteProduct(productId, lenderId = null) {
  const products = getProducts();
  const target = products.find(
    (p) => p.id === productId && (!lenderId || p.lenderId === lenderId)
  );
  const next = products.filter(
    (p) => !(p.id === productId && (!lenderId || p.lenderId === lenderId))
  );
  safeWriteStorage(PRODUCTS_KEY, next);
  if (target?.images?.length) {
    deleteOrphanedProductImages(target.images, next);
  }
  return next.length !== products.length;
}

export function reportProductListing(productId, reason) {
  const products = getProducts();
  let updated = null;
  const next = products.map((p) => {
    if (p.id === productId) {
      updated = {
        ...p,
        reportedCount: (p.reportedCount || 0) + 1,
        lastReportReason: reason.trim(),
      };
      return updated;
    }
    return p;
  });
  if (updated) {
    safeWriteStorage(PRODUCTS_KEY, next);
  }
  return updated;
}

export function resetProductsSeed() {
  safeWriteStorage(PRODUCTS_KEY, getSeedProducts());
}

