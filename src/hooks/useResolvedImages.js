import { useEffect, useState } from 'react';
import {
  FALLBACK_PRODUCT_IMAGE,
  getImageRecord,
  isIndexedDbImageRef,
} from '../lib/imageStore';

/**
 * Resolves an array of product image refs (static URLs or `idb:` IndexedDB keys)
 * into displayable URLs and revokes created Object URLs on unmount/change.
 */
export function useResolvedImages(refs = []) {
  const refsKey = JSON.stringify(refs || []);
  const [resolvedUrls, setResolvedUrls] = useState(() =>
    (refs || []).map((ref) =>
      isIndexedDbImageRef(ref) ? FALLBACK_PRODUCT_IMAGE : ref || FALLBACK_PRODUCT_IMAGE
    )
  );

  useEffect(() => {
    let cancelled = false;
    const createdObjectUrls = [];
    const inputRefs = Array.isArray(refs) ? refs : [];

    async function loadAll() {
      const urls = await Promise.all(
        inputRefs.map(async (ref) => {
          if (!ref) return FALLBACK_PRODUCT_IMAGE;
          if (!isIndexedDbImageRef(ref)) return ref;

          const record = await getImageRecord(ref);
          if (!record?.blob) return FALLBACK_PRODUCT_IMAGE;

          const objUrl = URL.createObjectURL(record.blob);
          createdObjectUrls.push(objUrl);
          return objUrl;
        })
      );

      if (cancelled) {
        createdObjectUrls.forEach((url) => URL.revokeObjectURL(url));
        return;
      }
      setResolvedUrls(urls);
    }

    loadAll();

    return () => {
      cancelled = true;
      createdObjectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refsKey]);

  return resolvedUrls;
}

/**
 * Resolves a single product image ref (`idb:` or static URL) with automatic fallback.
 */
export function useResolvedImage(ref) {
  const [url] = useResolvedImages(ref ? [ref] : []);
  return url || FALLBACK_PRODUCT_IMAGE;
}

