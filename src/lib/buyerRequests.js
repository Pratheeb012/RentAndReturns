const STORAGE_KEY = 'rent_return_buyer_requests';

/**
 * Generates a unique temporary reference ID for frontend-only buyer rental requests.
 */
export function generateRequestReferenceId() {
  const timePart = Date.now().toString(36).toUpperCase().slice(-5);
  const randomPart = Math.random().toString(36).toUpperCase().slice(2, 6);
  return `RR-REQ-${timePart}-${randomPart}`;
}

/**
 * Reads saved buyer rental requests from localStorage safely.
 */
export function getBuyerRequests() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Persists a new buyer rental request in localStorage with initial status "New".
 */
export function saveBuyerRequest(formValues, referencePhoto = null) {
  const referenceId = generateRequestReferenceId();
  const submittedAt = new Date().toISOString();

  const record = {
    referenceId,
    status: 'New',
    submittedAt,
    fullName: formValues.fullName.trim(),
    mobile: formValues.mobile.trim(),
    productName: formValues.productName.trim(),
    category: formValues.category,
    productDescription: formValues.productDescription.trim() || null,
    preferredBrandModel: formValues.preferredBrandModel.trim() || null,
    location: formValues.location.trim(),
    requiredFrom: formValues.requiredFrom,
    requiredTo: formValues.requiredTo,
    budget: formValues.budget !== '' ? Number(formValues.budget) : null,
    referenceLink: formValues.referenceLink.trim() || null,
    referencePhoto: referencePhoto
      ? {
          name: referencePhoto.file.name,
          size: referencePhoto.file.size,
          type: referencePhoto.file.type,
        }
      : null,
    additionalNotes: formValues.additionalNotes.trim() || null,
  };

  const existing = getBuyerRequests();
  const updated = [record, ...existing];
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

  return record;
}

/**
 * Updates the status of an existing buyer rental request in localStorage by referenceId.
 */
export function updateBuyerRequestStatus(referenceId, nextStatus) {
  const existing = getBuyerRequests();
  let updatedRecord = null;

  const updatedList = existing.map((item) => {
    if (item.referenceId === referenceId) {
      updatedRecord = { ...item, status: nextStatus };
      return updatedRecord;
    }
    return item;
  });

  if (updatedRecord) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
  }

  return updatedRecord;
}
