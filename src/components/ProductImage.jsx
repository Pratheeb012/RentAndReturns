import { FALLBACK_PRODUCT_IMAGE } from '../lib/imageStore';
import { useResolvedImage } from '../hooks/useResolvedImages';

/**
 * Renders a product image from either a static path or an IndexedDB `idb:` reference,
 * with automatic fallback when missing or failed to load.
 */
export default function ProductImage({ srcRef, alt, className = '' }) {
  const resolvedUrl = useResolvedImage(srcRef);

  return (
    <img
      src={resolvedUrl}
      alt={alt}
      onError={(e) => {
        if (e.currentTarget.src !== window.location.origin + FALLBACK_PRODUCT_IMAGE) {
          e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
        }
      }}
      className={className}
    />
  );
}

