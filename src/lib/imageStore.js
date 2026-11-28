const DB_NAME = 'rent_return_media_db';
const DB_VERSION = 1;
const STORE_NAME = 'product_images';

export const FALLBACK_PRODUCT_IMAGE = '/images/blog-prepare-product.jpg';
export const IDB_PREFIX = 'idb:';

export function isIndexedDbImageRef(ref) {
  return typeof ref === 'string' && ref.startsWith(IDB_PREFIX);
}

function openImageDb() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not available in this environment.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open image database.'));
  });
}

function createImageRefId() {
  const timePart = Date.now().toString(36).toUpperCase().slice(-5);
  const randPart = Math.random().toString(36).toUpperCase().slice(2, 7);
  return `${IDB_PREFIX}IMG-${timePart}-${randPart}`;
}

/**
 * Stores a File/Blob in IndexedDB and returns its `idb:IMG-...` reference string.
 */
export async function saveImageBlob(file) {
  const db = await openImageDb();
  const id = createImageRefId();

  const record = {
    id,
    blob: file,
    name: file.name,
    type: file.type,
    size: file.size,
    lastModified: file.lastModified || 0,
    createdAt: new Date().toISOString(),
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => {
      db.close();
      resolve(id);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Failed to save image to IndexedDB.'));
    };
  });
}

/**
 * Retrieves an image record from IndexedDB by its `idb:IMG-...` reference.
 */
export async function getImageRecord(id) {
  if (!isIndexedDbImageRef(id)) return null;
  try {
    const db = await openImageDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => {
        db.close();
        resolve(req.result || null);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    });
  } catch {
    return null;
  }
}

/**
 * Deletes an array of `idb:` image references from IndexedDB.
 */
export async function deleteImageBlobs(ids = []) {
  const idbIds = ids.filter(isIndexedDbImageRef);
  if (idbIds.length === 0) return;

  try {
    const db = await openImageDb();
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      idbIds.forEach((id) => store.delete(id));
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // Ignore IndexedDB cleanup failures safely
  }
}

/**
 * Deletes only `idb:` image refs that are no longer referenced by any remaining product.
 */
export async function deleteOrphanedProductImages(candidateRefs = [], remainingProducts = []) {
  const activeRefs = new Set();
  remainingProducts.forEach((p) => {
    (p.images || []).forEach((ref) => {
      if (isIndexedDbImageRef(ref)) activeRefs.add(ref);
    });
  });

  const orphaned = candidateRefs.filter(
    (ref) => isIndexedDbImageRef(ref) && !activeRefs.has(ref)
  );
  if (orphaned.length > 0) {
    await deleteImageBlobs(orphaned);
  }
}

