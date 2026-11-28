const STORAGE_KEY = 'rent_return_owner_submissions';

/**
 * Generates a unique temporary reference ID for frontend-only owner submissions.
 */
export function generateReferenceId() {
  const timePart = Date.now().toString(36).toUpperCase().slice(-5);
  const randomPart = Math.random().toString(36).toUpperCase().slice(2, 6);
  return `RR-OWN-${timePart}-${randomPart}`;
}

/**
 * Reads saved owner product submissions from localStorage safely.
 */
export function getOwnerSubmissions() {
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
 * Persists a new owner product submission in localStorage with initial status "New".
 */
export function saveOwnerSubmission(formValues, photos = []) {
  const referenceId = generateReferenceId();
  const submittedAt = new Date().toISOString();

  const record = {
    referenceId,
    status: 'New',
    submittedAt,
    fullName: formValues.fullName.trim(),
    mobile: formValues.mobile.trim(),
    email: formValues.email.trim() || null,
    category: formValues.category,
    productName: formValues.productName.trim(),
    details: formValues.details.trim(),
    location: formValues.location.trim(),
    expectedPrice: formValues.expectedPrice ? Number(formValues.expectedPrice) : null,
    priceUnit: formValues.priceUnit,
    availability: formValues.availability.trim(),
    photos: photos.map((photo) => ({
      name: photo.file.name,
      size: photo.file.size,
      type: photo.file.type,
    })),
    consentConfirmed: Boolean(formValues.consent),
  };

  const existing = getOwnerSubmissions();
  const updated = [record, ...existing];
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

  return record;
}

/**
 * Updates the status of an existing owner submission in localStorage by referenceId.
 */
export function updateOwnerSubmissionStatus(referenceId, nextStatus) {
  const existing = getOwnerSubmissions();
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

