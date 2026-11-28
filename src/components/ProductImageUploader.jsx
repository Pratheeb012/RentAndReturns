import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ImagePlus, RefreshCw, Trash2, UploadCloud } from 'lucide-react';
import { getImageRecord, isIndexedDbImageRef } from '../lib/imageStore';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;
export const MAX_PRODUCT_IMAGES = 5;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

function isValidImageFile(file) {
  const mime = (file.type || '').toLowerCase();
  if (ALLOWED_MIME_TYPES.has(mime)) return true;
  if (!mime && ALLOWED_EXTENSIONS.test(file.name || '')) return true;
  return false;
}

/**
 * Reusable Product Images uploader supporting click-to-upload, drag-and-drop,
 * JPG/JPEG/PNG/WEBP validation, 5 MB limit, max 5 images, duplicate detection,
 * live previews, replacement, primary selection, and individual removal.
 */
export default function ProductImageUploader({ items, onChange, error, onError }) {
  const [isDragging, setIsDragging] = useState(false);
  const [resolvedPreviews, setResolvedPreviews] = useState({});
  const fileInputRef = useRef(null);
  const replaceInputRef = useRef(null);
  const replaceIndexRef = useRef(null);

  // Resolve existing IndexedDB image refs for edit-mode previews
  useEffect(() => {
    let cancelled = false;
    const createdUrls = [];

    async function hydrateExisting() {
      const nextMap = {};
      for (const item of items) {
        if (item.previewUrl) {
          nextMap[item.id] = item.previewUrl;
        } else if (item.existingRef) {
          if (isIndexedDbImageRef(item.existingRef)) {
            const rec = await getImageRecord(item.existingRef);
            if (rec?.blob) {
              const objUrl = URL.createObjectURL(rec.blob);
              createdUrls.push(objUrl);
              nextMap[item.id] = objUrl;
            } else {
              nextMap[item.id] = '/images/blog-prepare-product.jpg';
            }
          } else {
            nextMap[item.id] = item.existingRef;
          }
        }
      }

      if (cancelled) {
        createdUrls.forEach((u) => URL.revokeObjectURL(u));
        return;
      }
      setResolvedPreviews(nextMap);
    }

    hydrateExisting();

    return () => {
      cancelled = true;
      createdUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [items]);

  function processIncomingFiles(fileList) {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const messages = [];
    const nextItems = [...items];

    for (const file of incoming) {
      if (nextItems.length >= MAX_PRODUCT_IMAGES) {
        messages.push(`Maximum ${MAX_PRODUCT_IMAGES} images allowed per product.`);
        break;
      }

      if (!isValidImageFile(file)) {
        messages.push(
          `"${file.name}" is unsupported. Please use JPG, JPEG, PNG, or WEBP images.`
        );
        continue;
      }

      if (file.size > MAX_IMAGE_BYTES) {
        messages.push(`"${file.name}" exceeds the 5 MB per-image size limit.`);
        continue;
      }

      const duplicate = nextItems.some(
        (existing) =>
          existing.name === file.name &&
          existing.size === file.size &&
          existing.lastModified === file.lastModified
      );

      if (duplicate) {
        messages.push(`"${file.name}" is already selected.`);
        continue;
      }

      nextItems.push({
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        name: file.name,
        size: file.size,
        lastModified: file.lastModified || 0,
        previewUrl: URL.createObjectURL(file),
      });
    }

    onChange(nextItems);
    onError(messages.join(' '));
  }

  function handleReplaceFile(event) {
    const file = event.target.files?.[0];
    const targetIdx = replaceIndexRef.current;
    event.target.value = '';
    replaceIndexRef.current = null;

    if (!file || targetIdx === null || targetIdx < 0 || targetIdx >= items.length) return;

    if (!isValidImageFile(file)) {
      onError(`"${file.name}" is unsupported. Please use JPG, JPEG, PNG, or WEBP images.`);
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      onError(`"${file.name}" exceeds the 5 MB per-image size limit.`);
      return;
    }

    const duplicate = items.some(
      (existing, idx) =>
        idx !== targetIdx &&
        existing.name === file.name &&
        existing.size === file.size &&
        existing.lastModified === file.lastModified
    );
    if (duplicate) {
      onError(`"${file.name}" is already selected.`);
      return;
    }

    const target = items[targetIdx];
    if (target.previewUrl) {
      URL.revokeObjectURL(target.previewUrl);
    }

    const updated = [...items];
    updated[targetIdx] = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      name: file.name,
      size: file.size,
      lastModified: file.lastModified || 0,
      previewUrl: URL.createObjectURL(file),
    };

    onChange(updated);
    onError('');
  }

  function handleRemove(index) {
    const target = items[index];
    if (target?.previewUrl) {
      URL.revokeObjectURL(target.previewUrl);
    }
    onChange(items.filter((_, idx) => idx !== index));
    onError('');
  }

  function handleMakePrimary(index) {
    if (index <= 0 || index >= items.length) return;
    const next = [...items];
    const [chosen] = next.splice(index, 1);
    next.unshift(chosen);
    onChange(next);
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    processIncomingFiles(event.dataTransfer?.files);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase">
          Product Images <span className="text-[#E84848]">*</span>
        </span>
        <span className="text-xs font-bold text-[#5E5851]">
          {items.length} / {MAX_PRODUCT_IMAGES} images selected
        </span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isDragging) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-2xl border-2 border-dashed p-6 text-center transition ${
          isDragging
            ? 'border-[#E84848] bg-[#FFE45C]/35'
            : 'border-[#DFD1BA] bg-[#FFF5E8]/55 hover:border-[#292929]/40'
        }`}
      >
        <input
          ref={fileInputRef}
          id="lender-product-images"
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          multiple
          onChange={(e) => {
            processIncomingFiles(e.target.files);
            e.target.value = '';
          }}
          className="sr-only"
        />

        <input
          ref={replaceInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={handleReplaceFile}
          className="sr-only"
        />

        <span className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-[#FFE45C] text-[#292929]">
          <UploadCloud size={22} />
        </span>

        <p className="mt-3 font-display text-sm font-extrabold text-[#292929]">
          Upload product photos
        </p>
        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#5E5851]">
          Add up to 5 clear images of your product. The first image will be used as the main
          listing photo.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={items.length >= MAX_PRODUCT_IMAGES}
            className="inline-flex items-center gap-2 rounded-full bg-[#292929] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#E84848] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImagePlus size={15} />
            {items.length >= MAX_PRODUCT_IMAGES ? 'Maximum 5 Images Reached' : 'Upload Images'}
          </button>
          <span className="text-[11px] font-medium text-[#6C665F]">
            or drag &amp; drop JPG, JPEG, PNG, WEBP (max 5 MB each)
          </span>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-[#FFE5E5] px-3.5 py-2.5 text-xs font-bold text-[#A52C2C]">
          {error}
        </p>
      )}

      {items.length === 0 ? (
        <p className="rounded-xl border border-[#EFE4D4] bg-[#FFF5E8]/40 px-4 py-3 text-xs text-[#6C665F]">
          No product images selected yet. At least 1 clear photo is required before publishing.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {items.map((item, idx) => {
            const src = resolvedPreviews[item.id] || item.previewUrl || '/images/blog-prepare-product.jpg';
            return (
              <div
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#E2D6C3] bg-white shadow-xs"
              >
                <div className="relative aspect-square bg-[#FFF5E8]">
                  <img
                    src={src}
                    alt={item.name || `Product image ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  {idx === 0 && (
                    <span className="absolute top-1.5 left-1.5 rounded-full bg-[#FFE45C] px-2 py-0.5 text-[10px] font-extrabold text-[#292929]">
                      Primary
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemove(idx)}
                    aria-label={`Remove ${item.name || `image ${idx + 1}`}`}
                    className="absolute top-1.5 right-1.5 grid h-7 w-7 place-items-center rounded-full bg-[#292929]/85 text-white transition hover:bg-[#E84848]"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-1 border-t border-[#F4ECE0] px-2 py-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      replaceIndexRef.current = idx;
                      replaceInputRef.current?.click();
                    }}
                    title="Change this image"
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-[#292929] hover:text-[#E84848]"
                  >
                    <RefreshCw size={11} />
                    Change
                  </button>

                  {idx > 0 && (
                    <button
                      type="button"
                      onClick={() => handleMakePrimary(idx)}
                      title="Set as primary image"
                      className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#6C665F] hover:text-[#292929]"
                    >
                      <ArrowUp size={11} />
                      Main
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

