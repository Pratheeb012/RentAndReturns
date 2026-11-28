import { createId, safeReadStorage, safeWriteStorage } from './marketplaceConstants.js';
import { getProductById } from './productsStore.js';
import { createNotification } from './notificationsStore.js';

const REQUESTS_KEY = 'rr_marketplace_requests';

export function getRentalRequests() {
  const data = safeReadStorage(REQUESTS_KEY, []);
  return Array.isArray(data) ? data : [];
}

export function getRequestsForLender(lenderId) {
  return getRentalRequests().filter((r) => r.lenderId === lenderId);
}

export function getRequestsForRenter(renterId) {
  return getRentalRequests().filter((r) => r.renterId === renterId);
}

export function calculateRentalQuote(startDate, endDate, price, pricingUnit) {
  if (!startDate || !endDate || !price) {
    return { days: 0, unitCount: 0, durationLabel: '—', expectedAmount: 0 };
  }

  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  const diffMs = end.getTime() - start.getTime();
  const days = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (days <= 0) {
    return { days: 0, unitCount: 0, durationLabel: '—', expectedAmount: 0 };
  }

  const numericPrice = Number(price);

  if (pricingUnit === 'hour') {
    const hours = days * 24;
    return {
      days,
      unitCount: hours,
      durationLabel: `${days} day${days > 1 ? 's' : ''} (${hours} hours)`,
      expectedAmount: hours * numericPrice,
    };
  }

  if (pricingUnit === 'week') {
    const weeks = Math.max(1, Math.ceil(days / 7));
    return {
      days,
      unitCount: weeks,
      durationLabel: `${days} day${days > 1 ? 's' : ''} (${weeks} week${weeks > 1 ? 's' : ''})`,
      expectedAmount: weeks * numericPrice,
    };
  }

  return {
    days,
    unitCount: days,
    durationLabel: `${days} day${days > 1 ? 's' : ''}`,
    expectedAmount: days * numericPrice,
  };
}

export function getAcceptedRequestsForProduct(productId, excludeRequestId = null) {
  return getRentalRequests().filter(
    (r) =>
      r.productId === productId &&
      r.status === 'Accepted' &&
      (!excludeRequestId || r.id !== excludeRequestId)
  );
}

export function datesOverlap(startA, endA, startB, endB) {
  return startA <= endB && endA >= startB;
}

export function validateRentalDatesAndAvailability(product, startDate, endDate, excludeRequestId = null) {
  if (!product) return 'Product not found.';
  if (product.listingStatus !== 'Published') {
    return 'This product is not currently available for rent.';
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  if (!startDate) return 'Please select a rental start date.';
  if (startDate < todayStr) return 'Start date cannot be in the past.';
  if (!endDate) return 'Please select a rental end date.';
  if (endDate <= startDate) return 'End date must be after start date.';

  if (product.availableFrom && startDate < product.availableFrom) {
    return `Product is only available starting ${product.availableFrom}.`;
  }
  if (product.availableUntil && endDate > product.availableUntil) {
    return `Product is only available until ${product.availableUntil}.`;
  }

  const accepted = getAcceptedRequestsForProduct(product.id, excludeRequestId);
  const conflict = accepted.find((r) => datesOverlap(startDate, endDate, r.startDate, r.endDate));
  if (conflict) {
    return `Selected dates overlap with an existing accepted rental (${conflict.startDate} to ${conflict.endDate}).`;
  }

  return null;
}

export function createRentalRequest({ productId, renterId, renterName, startDate, endDate, message }) {
  const product = getProductById(productId);
  if (!product) throw new Error('Product could not be found.');
  if (product.lenderId === renterId) {
    throw new Error('You cannot request to rent your own listing.');
  }

  const availabilityError = validateRentalDatesAndAvailability(product, startDate, endDate);
  if (availabilityError) {
    throw new Error(availabilityError);
  }

  const requests = getRentalRequests();
  const duplicate = requests.find(
    (r) =>
      r.productId === productId &&
      r.renterId === renterId &&
      r.status === 'Pending' &&
      r.startDate === startDate &&
      r.endDate === endDate
  );
  if (duplicate) {
    throw new Error('You already have a pending request for this product and date range.');
  }

  const quote = calculateRentalQuote(startDate, endDate, product.price, product.pricingUnit);
  const now = new Date().toISOString();

  const newRequest = {
    id: createId('REQ'),
    productId: product.id,
    lenderId: product.lenderId,
    renterId,
    startDate,
    endDate,
    duration: quote.durationLabel,
    expectedAmount: quote.expectedAmount,
    message: (message || '').trim(),
    status: 'Pending',
    createdAt: now,
    updatedAt: now,
  };

  safeWriteStorage(REQUESTS_KEY, [newRequest, ...requests]);

  // Notify Lender
  createNotification({
    userId: product.lenderId,
    type: 'request_received',
    title: 'New rental request received',
    message: `${renterName || 'A renter'} requested "${product.name}" from ${startDate} to ${endDate}.`,
    relatedProductId: product.id,
    relatedRequestId: newRequest.id,
  });

  // Notify Renter
  createNotification({
    userId: renterId,
    type: 'request_submitted',
    title: 'Your rental request was submitted',
    message: `Request ${newRequest.id} for "${product.name}" (${startDate} to ${endDate}) is pending lender review.`,
    relatedProductId: product.id,
    relatedRequestId: newRequest.id,
  });

  return newRequest;
}

export function acceptRentalRequest(requestId, lenderId) {
  const requests = getRentalRequests();
  const target = requests.find((r) => r.id === requestId);
  if (!target) throw new Error('Rental request not found.');
  if (target.lenderId !== lenderId) throw new Error('Unauthorized action.');
  if (target.status !== 'Pending') {
    throw new Error(`Only pending requests can be accepted (current: ${target.status}).`);
  }

  const product = getProductById(target.productId);
  const conflictError = validateRentalDatesAndAvailability(
    product,
    target.startDate,
    target.endDate,
    target.id
  );
  if (conflictError) {
    throw new Error(conflictError);
  }

  const now = new Date().toISOString();
  const updatedRecord = { ...target, status: 'Accepted', updatedAt: now };
  const next = requests.map((r) => (r.id === requestId ? updatedRecord : r));
  safeWriteStorage(REQUESTS_KEY, next);

  createNotification({
    userId: target.renterId,
    type: 'request_accepted',
    title: 'Lender accepted your request',
    message: `Your rental request for "${product?.name || target.productId}" (${target.startDate} to ${target.endDate}) was accepted!`,
    relatedProductId: target.productId,
    relatedRequestId: target.id,
  });

  return updatedRecord;
}

export function rejectRentalRequest(requestId, lenderId) {
  const requests = getRentalRequests();
  const target = requests.find((r) => r.id === requestId);
  if (!target) throw new Error('Rental request not found.');
  if (target.lenderId !== lenderId) throw new Error('Unauthorized action.');
  if (target.status !== 'Pending') {
    throw new Error(`Only pending requests can be rejected.`);
  }

  const product = getProductById(target.productId);
  const now = new Date().toISOString();
  const updatedRecord = { ...target, status: 'Rejected', updatedAt: now };
  const next = requests.map((r) => (r.id === requestId ? updatedRecord : r));
  safeWriteStorage(REQUESTS_KEY, next);

  createNotification({
    userId: target.renterId,
    type: 'request_rejected',
    title: 'Lender rejected your request',
    message: `Your rental request for "${product?.name || target.productId}" (${target.startDate} to ${target.endDate}) was declined.`,
    relatedProductId: target.productId,
    relatedRequestId: target.id,
  });

  return updatedRecord;
}

export function cancelRentalRequest(requestId, renterId) {
  const requests = getRentalRequests();
  const target = requests.find((r) => r.id === requestId);
  if (!target) throw new Error('Rental request not found.');
  if (target.renterId !== renterId) throw new Error('Unauthorized action.');
  if (target.status !== 'Pending') {
    throw new Error('Only pending requests can be cancelled.');
  }

  const product = getProductById(target.productId);
  const now = new Date().toISOString();
  const updatedRecord = { ...target, status: 'Cancelled', updatedAt: now };
  const next = requests.map((r) => (r.id === requestId ? updatedRecord : r));
  safeWriteStorage(REQUESTS_KEY, next);

  createNotification({
    userId: target.lenderId,
    type: 'request_cancelled',
    title: 'Rental request cancelled',
    message: `A renter cancelled request ${target.id} for "${product?.name || target.productId}".`,
    relatedProductId: target.productId,
    relatedRequestId: target.id,
  });

  return updatedRecord;
}

export function completeRentalRequest(requestId, actorUserId) {
  const requests = getRentalRequests();
  const target = requests.find((r) => r.id === requestId);
  if (!target) throw new Error('Rental request not found.');
  if (target.lenderId !== actorUserId && target.renterId !== actorUserId) {
    throw new Error('Unauthorized action.');
  }
  if (target.status !== 'Accepted') {
    throw new Error('Only accepted active rentals can be marked completed.');
  }

  const product = getProductById(target.productId);
  const now = new Date().toISOString();
  const updatedRecord = { ...target, status: 'Completed', updatedAt: now };
  const next = requests.map((r) => (r.id === requestId ? updatedRecord : r));
  safeWriteStorage(REQUESTS_KEY, next);

  createNotification({
    userId: target.renterId,
    type: 'rental_completed',
    title: 'Your rental was marked completed',
    message: `Rental ${target.id} for "${product?.name || target.productId}" is now marked completed.`,
    relatedProductId: target.productId,
    relatedRequestId: target.id,
  });

  if (actorUserId === target.renterId) {
    createNotification({
      userId: target.lenderId,
      type: 'rental_completed',
      title: 'Rental marked returned & completed',
      message: `Rental ${target.id} for "${product?.name || target.productId}" was marked completed.`,
      relatedProductId: target.productId,
      relatedRequestId: target.id,
    });
  }

  return updatedRecord;
}

export function resetRequestsSeed() {
  safeWriteStorage(REQUESTS_KEY, []);
}

