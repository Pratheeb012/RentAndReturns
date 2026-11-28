import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ImagePlus,
  PackagePlus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { saveOwnerSubmission } from '../lib/ownerSubmissions';

const APPROVED_CATEGORIES = [
  'Vehicles',
  'Electronics & Gadgets',
  'Fashion & Cosmetics',
];

const PRICING_UNITS = [
  { value: 'hour', label: 'Per Hour' },
  { value: 'day', label: 'Per Day' },
  { value: 'week', label: 'Per Week' },
];

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const MAX_PHOTOS = 5;
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB per photo

const INITIAL_VALUES = {
  fullName: '',
  mobile: '',
  email: '',
  category: '',
  productName: '',
  details: '',
  location: '',
  expectedPrice: '',
  priceUnit: 'day',
  availability: '',
  consent: false,
};

export default function ListProduct() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [photos, setPhotos] = useState([]);
  const [photoError, setPhotoError] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const fileInputRef = useRef(null);
  const photosRef = useRef(photos);
  photosRef.current = photos;

  useEffect(() => {
    return () => {
      photosRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, []);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    const nextValue = type === 'checkbox' ? checked : value;

    setValues((prev) => ({ ...prev, [name]: nextValue }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function handlePhotoSelect(event) {
    const selectedFiles = Array.from(event.target.files || []);
    event.target.value = '';

    if (selectedFiles.length === 0) return;

    const messages = [];
    const nextPhotos = [...photos];

    for (const file of selectedFiles) {
      if (nextPhotos.length >= MAX_PHOTOS) {
        messages.push(`Maximum ${MAX_PHOTOS} product photos are allowed.`);
        break;
      }

      if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
        messages.push(`"${file.name}" is not a supported image format (use JPG, PNG, WebP, or GIF).`);
        continue;
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        messages.push(`"${file.name}" exceeds the 5 MB file size limit.`);
        continue;
      }

      const isDuplicate = nextPhotos.some(
        (existing) =>
          existing.file.name === file.name &&
          existing.file.size === file.size &&
          existing.file.lastModified === file.lastModified
      );

      if (isDuplicate) {
        messages.push(`"${file.name}" has already been added.`);
        continue;
      }

      nextPhotos.push({
        id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    setPhotos(nextPhotos);
    setPhotoError(messages.join(' '));

    if (errors.photos) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.photos;
        return next;
      });
    }
  }

  function handleRemovePhoto(photoId) {
    setPhotos((prev) => {
      const target = prev.find((item) => item.id === photoId);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.id !== photoId);
    });
    setPhotoError('');
  }

  function validateForm() {
    const nextErrors = {};

    if (!values.fullName.trim()) {
      nextErrors.fullName = 'Full Name is required.';
    }

    const mobileRaw = values.mobile.trim();
    const mobileDigits = mobileRaw.replace(/\D/g, '');
    if (!mobileRaw) {
      nextErrors.mobile = 'Mobile Number is required.';
    } else if (!/^[+0-9 ()-]+$/.test(mobileRaw) || mobileDigits.length < 8 || mobileDigits.length > 15) {
      nextErrors.mobile = 'Enter a valid mobile number (8–15 digits).';
    }

    if (values.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!values.category || !APPROVED_CATEGORIES.includes(values.category)) {
      nextErrors.category = 'Please select a product category.';
    }

    if (!values.productName.trim()) {
      nextErrors.productName = 'Product Name is required.';
    }

    if (!values.location.trim()) {
      nextErrors.location = 'Rental Location (city / area) is required.';
    }

    if (values.expectedPrice !== '') {
      const parsedPrice = Number(values.expectedPrice);
      if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
        nextErrors.expectedPrice = 'Expected rental price must be a positive number.';
      }
    }

    if (photos.length > MAX_PHOTOS) {
      nextErrors.photos = `You can upload a maximum of ${MAX_PHOTOS} photos.`;
    }

    if (!values.consent) {
      nextErrors.consent = 'You must confirm accuracy and consent to be contacted.';
    }

    return nextErrors;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const saved = saveOwnerSubmission(values, photos);
      photos.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      setPhotos([]);
      setPhotoError('');
      setValues(INITIAL_VALUES);
      setSubmittedRecord(saved);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErrors({
        submit: 'Could not save your submission locally. Please check browser storage settings and try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleStartAnother() {
    setSubmittedRecord(null);
    setErrors({});
    setPhotoError('');
  }

  return (
    <main className="bg-[#FFF5E8]/45">
      {/* Intro Header */}
      <section className="border-b border-[#EFE4D4] bg-[#FFF5E8] py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-extrabold text-[#292929] transition hover:text-[#E84848]"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#EADBC4] bg-white px-3.5 py-1.5 text-xs font-bold text-[#292929]">
            <PackagePlus size={14} className="text-[#E84848]" />
            For Product Owners
          </div>

          <h1 className="mt-4 font-display text-3xl leading-[1.08] font-extrabold tracking-tight text-[#292929] sm:text-5xl">
            Turn Your Unused Products Into Extra Income.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#57524C] sm:text-lg">
            Share your product details and our team will review your submission and contact you
            about the next steps.
          </p>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#EADBC4] bg-white/90 p-4 text-xs leading-relaxed text-[#57524C] sm:text-sm">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#E84848]" />
            <span>
              Listings are reviewed by the Rent &amp; Return team before anything goes live, so we
              can verify product details and guide you clearly.
            </span>
          </div>
        </div>
      </section>

      {/* Confirmation or Form */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          {submittedRecord ? (
            <div
              role="status"
              aria-live="polite"
              className="rounded-3xl border border-[#E7D8C0] bg-white p-7 shadow-sm sm:p-10"
            >
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFE45C] text-[#292929]">
                <CheckCircle2 size={30} />
              </div>

              <h2 className="mt-6 font-display text-2xl font-extrabold text-[#292929] sm:text-3xl">
                Submission Received
              </h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#4F4A44]">
                Your details have been submitted! Our team will review your request and contact you
                using the details provided.
              </p>

              <div className="mt-7 grid gap-4 rounded-2xl border border-[#EFE4D4] bg-[#FFF5E8]/65 p-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                    Reference ID
                  </p>
                  <p className="mt-1 font-display text-lg font-extrabold text-[#E84848]">
                    {submittedRecord.referenceId}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                    Status &amp; Submitted Date
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#292929]">
                    {submittedRecord.status} •{' '}
                    {new Date(submittedRecord.submittedAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                    Product
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#292929]">
                    {submittedRecord.productName} ({submittedRecord.category})
                  </p>
                </div>
                <div>
                  <p className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                    Location
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#292929]">
                    {submittedRecord.location}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 rounded-full bg-[#292929] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#E84848]"
                >
                  Return to Homepage
                  <ArrowRight size={16} />
                </Link>
                <button
                  type="button"
                  onClick={handleStartAnother}
                  className="inline-flex items-center gap-2 rounded-full border border-[#292929]/20 bg-white px-6 py-3.5 text-sm font-bold text-[#292929] transition hover:border-[#292929] hover:bg-[#FFE45C]"
                >
                  Submit Another Product
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-8 rounded-3xl border border-[#EFE4D4] bg-white p-6 shadow-xs sm:p-10"
            >
              {/* Section 1: Personal Information */}
              <div>
                <div className="border-b border-[#F2E9DB] pb-4">
                  <p className="text-xs font-extrabold tracking-[0.14em] text-[#E84848] uppercase">
                    Step 01
                  </p>
                  <h2 className="mt-1 font-display text-xl font-extrabold text-[#292929] sm:text-2xl">
                    Personal Information
                  </h2>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="owner-fullName"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Full Name <span className="text-[#E84848]">*</span>
                    </label>
                    <input
                      id="owner-fullName"
                      name="fullName"
                      type="text"
                      value={values.fullName}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      aria-invalid={Boolean(errors.fullName)}
                      className={`mt-1.5 w-full rounded-xl border bg-[#FFF5E8]/35 px-4 py-3 text-sm text-[#292929] placeholder:text-[#8E877E] focus:bg-white focus:outline-none ${
                        errors.fullName
                          ? 'border-[#E84848] ring-1 ring-[#E84848]'
                          : 'border-[#E2D6C3] focus:border-[#292929]'
                      }`}
                    />
                    {errors.fullName && (
                      <p className="mt-1.5 text-xs font-semibold text-[#E84848]">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="owner-mobile"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Mobile Number <span className="text-[#E84848]">*</span>
                    </label>
                    <input
                      id="owner-mobile"
                      name="mobile"
                      type="tel"
                      value={values.mobile}
                      onChange={handleChange}
                      placeholder="e.g. 98765 43210"
                      aria-invalid={Boolean(errors.mobile)}
                      className={`mt-1.5 w-full rounded-xl border bg-[#FFF5E8]/35 px-4 py-3 text-sm text-[#292929] placeholder:text-[#8E877E] focus:bg-white focus:outline-none ${
                        errors.mobile
                          ? 'border-[#E84848] ring-1 ring-[#E84848]'
                          : 'border-[#E2D6C3] focus:border-[#292929]'
                      }`}
                    />
                    {errors.mobile && (
                      <p className="mt-1.5 text-xs font-semibold text-[#E84848]">
                        {errors.mobile}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="owner-email"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Email Address{' '}
                      <span className="font-semibold text-[#7A736B] normal-case">(Optional)</span>
                    </label>
                    <input
                      id="owner-email"
                      name="email"
                      type="email"
                      value={values.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                      className={`mt-1.5 w-full rounded-xl border bg-[#FFF5E8]/35 px-4 py-3 text-sm text-[#292929] placeholder:text-[#8E877E] focus:bg-white focus:outline-none ${
                        errors.email
                          ? 'border-[#E84848] ring-1 ring-[#E84848]'
                          : 'border-[#E2D6C3] focus:border-[#292929]'
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-xs font-semibold text-[#E84848]">{errors.email}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Section 2: Product Information */}
              <div>
                <div className="border-b border-[#F2E9DB] pb-4">
                  <p className="text-xs font-extrabold tracking-[0.14em] text-[#E84848] uppercase">
                    Step 02
                  </p>
                  <h2 className="mt-1 font-display text-xl font-extrabold text-[#292929] sm:text-2xl">
                    Product Information
                  </h2>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="owner-category"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Product Category <span className="text-[#E84848]">*</span>
                    </label>
                    <select
                      id="owner-category"
                      name="category"
                      value={values.category}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.category)}
                      className={`mt-1.5 w-full rounded-xl border bg-[#FFF5E8]/35 px-4 py-3 text-sm text-[#292929] focus:bg-white focus:outline-none ${
                        errors.category
                          ? 'border-[#E84848] ring-1 ring-[#E84848]'
                          : 'border-[#E2D6C3] focus:border-[#292929]'
                      }`}
                    >
                      <option value="">Select category</option>
                      {APPROVED_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    {errors.category && (
                      <p className="mt-1.5 text-xs font-semibold text-[#E84848]">
                        {errors.category}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="owner-productName"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Product Name <span className="text-[#E84848]">*</span>
                    </label>
                    <input
                      id="owner-productName"
                      name="productName"
                      type="text"
                      value={values.productName}
                      onChange={handleChange}
                      placeholder="e.g. Canon EOS M50 Mirrorless Camera"
                      aria-invalid={Boolean(errors.productName)}
                      className={`mt-1.5 w-full rounded-xl border bg-[#FFF5E8]/35 px-4 py-3 text-sm text-[#292929] placeholder:text-[#8E877E] focus:bg-white focus:outline-none ${
                        errors.productName
                          ? 'border-[#E84848] ring-1 ring-[#E84848]'
                          : 'border-[#E2D6C3] focus:border-[#292929]'
                      }`}
                    />
                    {errors.productName && (
                      <p className="mt-1.5 text-xs font-semibold text-[#E84848]">
                        {errors.productName}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="owner-details"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Product Details
                    </label>
                    <textarea
                      id="owner-details"
                      name="details"
                      rows={4}
                      value={values.details}
                      onChange={handleChange}
                      placeholder="Description, condition, brand/model and useful specifications (e.g. included accessories, age, care notes)"
                      className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm text-[#292929] placeholder:text-[#8E877E] focus:border-[#292929] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="owner-location"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Rental Location <span className="text-[#E84848]">*</span>
                    </label>
                    <input
                      id="owner-location"
                      name="location"
                      type="text"
                      value={values.location}
                      onChange={handleChange}
                      placeholder="City / area"
                      aria-invalid={Boolean(errors.location)}
                      className={`mt-1.5 w-full rounded-xl border bg-[#FFF5E8]/35 px-4 py-3 text-sm text-[#292929] placeholder:text-[#8E877E] focus:bg-white focus:outline-none ${
                        errors.location
                          ? 'border-[#E84848] ring-1 ring-[#E84848]'
                          : 'border-[#E2D6C3] focus:border-[#292929]'
                      }`}
                    />
                    {errors.location && (
                      <p className="mt-1.5 text-xs font-semibold text-[#E84848]">
                        {errors.location}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="owner-availability"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Availability
                    </label>
                    <input
                      id="owner-availability"
                      name="availability"
                      type="text"
                      value={values.availability}
                      onChange={handleChange}
                      placeholder="Available dates or general availability (e.g. Weekends)"
                      className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm text-[#292929] placeholder:text-[#8E877E] focus:border-[#292929] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="owner-expectedPrice"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Expected Rental Price{' '}
                      <span className="font-semibold text-[#7A736B] normal-case">(Optional)</span>
                    </label>
                    <input
                      id="owner-expectedPrice"
                      name="expectedPrice"
                      type="number"
                      min="1"
                      step="any"
                      value={values.expectedPrice}
                      onChange={handleChange}
                      placeholder="Amount in ₹"
                      aria-invalid={Boolean(errors.expectedPrice)}
                      className={`mt-1.5 w-full rounded-xl border bg-[#FFF5E8]/35 px-4 py-3 text-sm text-[#292929] placeholder:text-[#8E877E] focus:bg-white focus:outline-none ${
                        errors.expectedPrice
                          ? 'border-[#E84848] ring-1 ring-[#E84848]'
                          : 'border-[#E2D6C3] focus:border-[#292929]'
                      }`}
                    />
                    {errors.expectedPrice && (
                      <p className="mt-1.5 text-xs font-semibold text-[#E84848]">
                        {errors.expectedPrice}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="owner-priceUnit"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Pricing Unit
                    </label>
                    <select
                      id="owner-priceUnit"
                      name="priceUnit"
                      value={values.priceUnit}
                      onChange={handleChange}
                      className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm text-[#292929] focus:border-[#292929] focus:bg-white focus:outline-none"
                    >
                      {PRICING_UNITS.map((unit) => (
                        <option key={unit.value} value={unit.value}>
                          {unit.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Product Photos */}
                  <div className="sm:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="owner-photos"
                        className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                      >
                        Product Photos (1–5 Clear Photos)
                      </label>
                      <span className="text-xs font-semibold text-[#6C665F]">
                        {photos.length} / {MAX_PHOTOS} selected
                      </span>
                    </div>

                    <div className="mt-2 rounded-2xl border-2 border-dashed border-[#DFD1BA] bg-[#FFF5E8]/50 p-5 text-center">
                      <input
                        ref={fileInputRef}
                        id="owner-photos"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        multiple
                        onChange={handlePhotoSelect}
                        disabled={photos.length >= MAX_PHOTOS}
                        className="sr-only"
                      />

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={photos.length >= MAX_PHOTOS}
                        className="inline-flex items-center gap-2 rounded-full bg-[#FFE45C] px-5 py-2.5 text-sm font-bold text-[#292929] transition hover:bg-[#f6d947] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <ImagePlus size={18} />
                        {photos.length >= MAX_PHOTOS ? 'Maximum 5 Photos Added' : 'Select Product Photos'}
                      </button>

                      <p className="mt-2.5 text-xs text-[#6C665F]">
                        JPG, PNG, WebP, or GIF • Up to {MAX_PHOTOS} images (max 5 MB each). Photos
                        are previewed locally in your browser.
                      </p>
                    </div>

                    {(photoError || errors.photos) && (
                      <p className="mt-2 text-xs font-semibold text-[#E84848]">
                        {errors.photos || photoError}
                      </p>
                    )}

                    {photos.length > 0 && (
                      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                        {photos.map((photo) => (
                          <div
                            key={photo.id}
                            className="group relative overflow-hidden rounded-xl border border-[#E5D9C4] bg-white shadow-xs"
                          >
                            <img
                              src={photo.previewUrl}
                              alt={photo.file.name}
                              className="aspect-square w-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemovePhoto(photo.id)}
                              aria-label={`Remove ${photo.file.name}`}
                              className="absolute top-1.5 right-1.5 grid h-7 w-7 place-items-center rounded-full bg-[#292929]/85 text-white transition hover:bg-[#E84848]"
                            >
                              <Trash2 size={14} />
                            </button>
                            <p className="truncate px-2 py-1.5 text-[11px] font-medium text-[#5E5851]">
                              {photo.file.name}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Section 3: Consent */}
              <div className="rounded-2xl border border-[#EFE4D4] bg-[#FFF5E8]/60 p-5">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    id="owner-consent"
                    name="consent"
                    type="checkbox"
                    checked={values.consent}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.consent)}
                    className="mt-1 h-4 w-4 rounded border-[#CBBBA3] accent-[#E84848]"
                  />
                  <span className="text-sm leading-relaxed font-medium text-[#292929]">
                    I confirm that the information provided is accurate and agree to be contacted by
                    Rent &amp; Return. <span className="text-[#E84848]">*</span>
                  </span>
                </label>
                {errors.consent && (
                  <p className="mt-2 pl-7 text-xs font-semibold text-[#E84848]">
                    {errors.consent}
                  </p>
                )}
              </div>

              {errors.submit && (
                <p className="rounded-xl bg-[#FFE5E5] px-4 py-3 text-sm font-semibold text-[#A52C2C]">
                  {errors.submit}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F2E9DB] pt-6">
                <p className="text-xs text-[#6C665F]">
                  Fields marked with <span className="font-bold text-[#E84848]">*</span> are required.
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E84848] px-7 py-3.5 text-sm font-bold text-white shadow-xs transition hover:-translate-y-0.5 hover:bg-[#d43c3c] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Product Details'}
                  <ArrowRight size={16} />
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}

