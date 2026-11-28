import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  ImagePlus,
  SearchCheck,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { saveBuyerRequest } from '../lib/buyerRequests';

const APPROVED_CATEGORIES = [
  'Vehicles',
  'Electronics & Gadgets',
  'Fashion & Cosmetics',
];

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

function createInitialValues(preselectedCategory = '') {
  return {
    fullName: '',
    mobile: '',
    productName: '',
    category: APPROVED_CATEGORIES.includes(preselectedCategory) ? preselectedCategory : '',
    productDescription: '',
    preferredBrandModel: '',
    location: '',
    requiredFrom: '',
    requiredTo: '',
    budget: '',
    referenceLink: '',
    additionalNotes: '',
  };
}

export default function FindRental() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || '';

  const [values, setValues] = useState(() => createInitialValues(initialCategory));
  const [referencePhoto, setReferencePhoto] = useState(null);
  const [photoError, setPhotoError] = useState('');
  const [errors, setErrors] = useState({});
  const [isReviewing, setIsReviewing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const fileInputRef = useRef(null);
  const photoRef = useRef(referencePhoto);
  photoRef.current = referencePhoto;

  useEffect(() => {
    if (APPROVED_CATEGORIES.includes(initialCategory)) {
      setValues((prev) => ({ ...prev, category: initialCategory }));
    }
  }, [initialCategory]);

  useEffect(() => {
    return () => {
      if (photoRef.current?.previewUrl) {
        URL.revokeObjectURL(photoRef.current.previewUrl);
      }
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function handlePhotoSelect(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
      setPhotoError('Unsupported image format. Please choose JPG, PNG, WebP, or GIF.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setPhotoError('Reference image exceeds the 5 MB file size limit.');
      return;
    }

    if (referencePhoto?.previewUrl) {
      URL.revokeObjectURL(referencePhoto.previewUrl);
    }

    setPhotoError('');
    setReferencePhoto({
      file,
      previewUrl: URL.createObjectURL(file),
    });
  }

  function handleRemovePhoto() {
    if (referencePhoto?.previewUrl) {
      URL.revokeObjectURL(referencePhoto.previewUrl);
    }
    setReferencePhoto(null);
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

    if (!values.productName.trim()) {
      nextErrors.productName = 'Product Name / Requirement is required.';
    }

    if (!values.category || !APPROVED_CATEGORIES.includes(values.category)) {
      nextErrors.category = 'Please select a product category.';
    }

    if (!values.location.trim()) {
      nextErrors.location = 'Rental Location is required.';
    }

    if (!values.requiredFrom) {
      nextErrors.requiredFrom = 'Required From Date is required.';
    }

    if (!values.requiredTo) {
      nextErrors.requiredTo = 'Required To Date is required.';
    } else if (values.requiredFrom && values.requiredTo < values.requiredFrom) {
      nextErrors.requiredTo = 'Required To Date cannot be earlier than Required From Date.';
    }

    if (values.budget !== '') {
      const parsedBudget = Number(values.budget);
      if (!Number.isFinite(parsedBudget) || parsedBudget <= 0) {
        nextErrors.budget = 'Budget must be a positive number.';
      }
    }

    if (values.referenceLink.trim()) {
      try {
        const parsedUrl = new URL(values.referenceLink.trim());
        if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
          nextErrors.referenceLink = 'Reference link must start with http:// or https://.';
        }
      } catch {
        nextErrors.referenceLink = 'Enter a valid URL (e.g. https://example.com/product).';
      }
    }

    return nextErrors;
  }

  function handleReview(event) {
    event.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsReviewing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleConfirmSubmit() {
    if (isSubmitting) return;

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsReviewing(false);
      return;
    }

    setIsSubmitting(true);
    try {
      const saved = saveBuyerRequest(values, referencePhoto);
      if (referencePhoto?.previewUrl) {
        URL.revokeObjectURL(referencePhoto.previewUrl);
      }
      setReferencePhoto(null);
      setPhotoError('');
      setValues(createInitialValues(''));
      setIsReviewing(false);
      setSubmittedRecord(saved);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErrors({
        submit:
          'Could not save your rental request locally. Please check browser storage settings and try again.',
      });
      setIsReviewing(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleStartAnother() {
    setSubmittedRecord(null);
    setIsReviewing(false);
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
            <SearchCheck size={14} className="text-[#E84848]" />
            For Renters
          </div>

          <h1 className="mt-4 font-display text-3xl leading-[1.08] font-extrabold tracking-tight text-[#292929] sm:text-5xl">
            Tell Us What You Need to Rent.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#57524C] sm:text-lg">
            Share your rental requirement, dates, and location. Our team will review your request
            and help connect you with an owner.
          </p>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#EADBC4] bg-white/90 p-4 text-xs leading-relaxed text-[#57524C] sm:text-sm">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#E84848]" />
            <span>
              You can review and adjust your details before submitting. Final pricing and return
              terms are confirmed directly with the product owner.
            </span>
          </div>
        </div>
      </section>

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
                Rental Request Received
              </h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#4F4A44]">
                Your rental request has been submitted! Our team will review your requirement and
                contact you using the details provided.
              </p>

              <div className="mt-7 grid gap-4 rounded-2xl border border-[#EFE4D4] bg-[#FFF5E8]/65 p-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                    Request Reference ID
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
                    Requested Item
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#292929]">
                    {submittedRecord.productName} ({submittedRecord.category})
                  </p>
                </div>
                <div>
                  <p className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                    Dates &amp; Location
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#292929]">
                    {submittedRecord.requiredFrom} to {submittedRecord.requiredTo} •{' '}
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
                  Submit Another Request
                </button>
              </div>
            </div>
          ) : isReviewing ? (
            <div className="rounded-3xl border border-[#EFE4D4] bg-white p-6 shadow-xs sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F2E9DB] pb-5">
                <div>
                  <p className="text-xs font-extrabold tracking-[0.14em] text-[#E84848] uppercase">
                    Review Before Submitting
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-extrabold text-[#292929]">
                    Confirm Your Rental Request
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE45C] px-3.5 py-1.5 text-xs font-extrabold text-[#292929]">
                  <ClipboardCheck size={15} />
                  Final Check
                </span>
              </div>

              <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-[#FFF5E8]/60 p-4">
                  <dt className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                    Full Name
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-[#292929]">{values.fullName}</dd>
                </div>

                <div className="rounded-2xl bg-[#FFF5E8]/60 p-4">
                  <dt className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                    Mobile Number
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-[#292929]">{values.mobile}</dd>
                </div>

                <div className="rounded-2xl bg-[#FFF5E8]/60 p-4">
                  <dt className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                    Product Name / Requirement
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-[#292929]">{values.productName}</dd>
                </div>

                <div className="rounded-2xl bg-[#FFF5E8]/60 p-4">
                  <dt className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                    Product Category
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-[#292929]">{values.category}</dd>
                </div>

                <div className="rounded-2xl bg-[#FFF5E8]/60 p-4">
                  <dt className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                    Rental Location
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-[#292929]">{values.location}</dd>
                </div>

                <div className="rounded-2xl bg-[#FFF5E8]/60 p-4">
                  <dt className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                    Required Dates
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-[#292929]">
                    {values.requiredFrom} to {values.requiredTo}
                  </dd>
                </div>

                {values.preferredBrandModel && (
                  <div className="rounded-2xl bg-[#FFF5E8]/60 p-4">
                    <dt className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                      Preferred Brand / Model
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[#292929]">
                      {values.preferredBrandModel}
                    </dd>
                  </div>
                )}

                {values.budget !== '' && (
                  <div className="rounded-2xl bg-[#FFF5E8]/60 p-4">
                    <dt className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                      Budget
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[#292929]">₹{values.budget}</dd>
                  </div>
                )}

                {values.productDescription && (
                  <div className="rounded-2xl bg-[#FFF5E8]/60 p-4 sm:col-span-2">
                    <dt className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                      Product Description
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-[#292929]">
                      {values.productDescription}
                    </dd>
                  </div>
                )}

                {values.referenceLink && (
                  <div className="rounded-2xl bg-[#FFF5E8]/60 p-4 sm:col-span-2">
                    <dt className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                      Reference Link
                    </dt>
                    <dd className="mt-1 text-sm font-medium break-all text-[#E84848]">
                      {values.referenceLink}
                    </dd>
                  </div>
                )}

                {referencePhoto && (
                  <div className="rounded-2xl bg-[#FFF5E8]/60 p-4 sm:col-span-2">
                    <dt className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                      Reference Photo Selected
                    </dt>
                    <dd className="mt-2 flex items-center gap-3">
                      <img
                        src={referencePhoto.previewUrl}
                        alt={referencePhoto.file.name}
                        className="h-14 w-14 rounded-xl border border-[#E5D9C4] object-cover"
                      />
                      <span className="text-sm font-semibold text-[#292929]">
                        {referencePhoto.file.name}
                      </span>
                    </dd>
                  </div>
                )}

                {values.additionalNotes && (
                  <div className="rounded-2xl bg-[#FFF5E8]/60 p-4 sm:col-span-2">
                    <dt className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                      Additional Notes
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-[#292929]">
                      {values.additionalNotes}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#F2E9DB] pt-6">
                <button
                  type="button"
                  onClick={() => setIsReviewing(false)}
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-full border border-[#292929]/20 bg-white px-6 py-3.5 text-sm font-bold text-[#292929] transition hover:border-[#292929] hover:bg-[#FFE45C] disabled:opacity-50"
                >
                  <Edit3 size={16} />
                  Edit Details
                </button>

                <button
                  type="button"
                  onClick={handleConfirmSubmit}
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-full bg-[#E84848] px-7 py-3.5 text-sm font-bold text-white shadow-xs transition hover:-translate-y-0.5 hover:bg-[#d43c3c] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? 'Submitting Request...' : 'Confirm & Submit Request'}
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleReview}
              noValidate
              className="space-y-8 rounded-3xl border border-[#EFE4D4] bg-white p-6 shadow-xs sm:p-10"
            >
              {/* Step 1: Contact Info */}
              <div>
                <div className="border-b border-[#F2E9DB] pb-4">
                  <p className="text-xs font-extrabold tracking-[0.14em] text-[#E84848] uppercase">
                    Step 01
                  </p>
                  <h2 className="mt-1 font-display text-xl font-extrabold text-[#292929] sm:text-2xl">
                    Your Contact Information
                  </h2>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="buyer-fullName"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Full Name <span className="text-[#E84848]">*</span>
                    </label>
                    <input
                      id="buyer-fullName"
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
                      htmlFor="buyer-mobile"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Mobile Number <span className="text-[#E84848]">*</span>
                    </label>
                    <input
                      id="buyer-mobile"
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
                      <p className="mt-1.5 text-xs font-semibold text-[#E84848]">{errors.mobile}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Step 2: Rental Requirement */}
              <div>
                <div className="border-b border-[#F2E9DB] pb-4">
                  <p className="text-xs font-extrabold tracking-[0.14em] text-[#E84848] uppercase">
                    Step 02
                  </p>
                  <h2 className="mt-1 font-display text-xl font-extrabold text-[#292929] sm:text-2xl">
                    Rental Requirement Details
                  </h2>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="buyer-productName"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Product Name / Requirement <span className="text-[#E84848]">*</span>
                    </label>
                    <input
                      id="buyer-productName"
                      name="productName"
                      type="text"
                      value={values.productName}
                      onChange={handleChange}
                      placeholder="e.g. Mirrorless Camera for Weekend Trip"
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

                  <div>
                    <label
                      htmlFor="buyer-category"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Product Category <span className="text-[#E84848]">*</span>
                    </label>
                    <select
                      id="buyer-category"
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

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="buyer-productDescription"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Product Description{' '}
                      <span className="font-semibold text-[#7A736B] normal-case">(Optional)</span>
                    </label>
                    <textarea
                      id="buyer-productDescription"
                      name="productDescription"
                      rows={3}
                      value={values.productDescription}
                      onChange={handleChange}
                      placeholder="Describe the features, size, specifications, or occasion you need it for"
                      className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm text-[#292929] placeholder:text-[#8E877E] focus:border-[#292929] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="buyer-preferredBrandModel"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Preferred Brand / Model{' '}
                      <span className="font-semibold text-[#7A736B] normal-case">(Optional)</span>
                    </label>
                    <input
                      id="buyer-preferredBrandModel"
                      name="preferredBrandModel"
                      type="text"
                      value={values.preferredBrandModel}
                      onChange={handleChange}
                      placeholder="e.g. Sony A6400, Honda Activa"
                      className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm text-[#292929] placeholder:text-[#8E877E] focus:border-[#292929] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="buyer-location"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Rental Location <span className="text-[#E84848]">*</span>
                    </label>
                    <input
                      id="buyer-location"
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
                      htmlFor="buyer-requiredFrom"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Required From Date <span className="text-[#E84848]">*</span>
                    </label>
                    <input
                      id="buyer-requiredFrom"
                      name="requiredFrom"
                      type="date"
                      value={values.requiredFrom}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.requiredFrom)}
                      className={`mt-1.5 w-full rounded-xl border bg-[#FFF5E8]/35 px-4 py-3 text-sm text-[#292929] focus:bg-white focus:outline-none ${
                        errors.requiredFrom
                          ? 'border-[#E84848] ring-1 ring-[#E84848]'
                          : 'border-[#E2D6C3] focus:border-[#292929]'
                      }`}
                    />
                    {errors.requiredFrom && (
                      <p className="mt-1.5 text-xs font-semibold text-[#E84848]">
                        {errors.requiredFrom}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="buyer-requiredTo"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Required To Date <span className="text-[#E84848]">*</span>
                    </label>
                    <input
                      id="buyer-requiredTo"
                      name="requiredTo"
                      type="date"
                      min={values.requiredFrom || undefined}
                      value={values.requiredTo}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.requiredTo)}
                      className={`mt-1.5 w-full rounded-xl border bg-[#FFF5E8]/35 px-4 py-3 text-sm text-[#292929] focus:bg-white focus:outline-none ${
                        errors.requiredTo
                          ? 'border-[#E84848] ring-1 ring-[#E84848]'
                          : 'border-[#E2D6C3] focus:border-[#292929]'
                      }`}
                    />
                    {errors.requiredTo && (
                      <p className="mt-1.5 text-xs font-semibold text-[#E84848]">
                        {errors.requiredTo}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="buyer-budget"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Budget{' '}
                      <span className="font-semibold text-[#7A736B] normal-case">(Optional)</span>
                    </label>
                    <input
                      id="buyer-budget"
                      name="budget"
                      type="number"
                      min="1"
                      step="any"
                      value={values.budget}
                      onChange={handleChange}
                      placeholder="Estimated budget in ₹"
                      aria-invalid={Boolean(errors.budget)}
                      className={`mt-1.5 w-full rounded-xl border bg-[#FFF5E8]/35 px-4 py-3 text-sm text-[#292929] placeholder:text-[#8E877E] focus:bg-white focus:outline-none ${
                        errors.budget
                          ? 'border-[#E84848] ring-1 ring-[#E84848]'
                          : 'border-[#E2D6C3] focus:border-[#292929]'
                      }`}
                    />
                    {errors.budget && (
                      <p className="mt-1.5 text-xs font-semibold text-[#E84848]">{errors.budget}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="buyer-referenceLink"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Reference Link{' '}
                      <span className="font-semibold text-[#7A736B] normal-case">(Optional)</span>
                    </label>
                    <input
                      id="buyer-referenceLink"
                      name="referenceLink"
                      type="url"
                      value={values.referenceLink}
                      onChange={handleChange}
                      placeholder="https://example.com/item-reference"
                      aria-invalid={Boolean(errors.referenceLink)}
                      className={`mt-1.5 w-full rounded-xl border bg-[#FFF5E8]/35 px-4 py-3 text-sm text-[#292929] placeholder:text-[#8E877E] focus:bg-white focus:outline-none ${
                        errors.referenceLink
                          ? 'border-[#E84848] ring-1 ring-[#E84848]'
                          : 'border-[#E2D6C3] focus:border-[#292929]'
                      }`}
                    />
                    {errors.referenceLink && (
                      <p className="mt-1.5 text-xs font-semibold text-[#E84848]">
                        {errors.referenceLink}
                      </p>
                    )}
                  </div>

                  {/* Optional Reference Photo */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="buyer-referencePhoto"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Reference Photo{' '}
                      <span className="font-semibold text-[#7A736B] normal-case">
                        (Optional — previewed locally)
                      </span>
                    </label>

                    <div className="mt-2 flex flex-col gap-3 rounded-2xl border border-dashed border-[#DFD1BA] bg-[#FFF5E8]/50 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <input
                        ref={fileInputRef}
                        id="buyer-referencePhoto"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handlePhotoSelect}
                        className="sr-only"
                      />

                      {referencePhoto ? (
                        <div className="flex items-center gap-3">
                          <img
                            src={referencePhoto.previewUrl}
                            alt={referencePhoto.file.name}
                            className="h-14 w-14 rounded-xl border border-[#E5D9C4] object-cover"
                          />
                          <div>
                            <p className="text-sm font-bold text-[#292929]">
                              {referencePhoto.file.name}
                            </p>
                            <p className="text-xs text-[#6C665F]">
                              {(referencePhoto.file.size / 1024).toFixed(0)} KB
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-[#6C665F]">
                          Attach an optional reference image (JPG, PNG, WebP, or GIF, max 5 MB).
                        </p>
                      )}

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE45C] px-4 py-2 text-xs font-bold text-[#292929] transition hover:bg-[#f6d947]"
                        >
                          <ImagePlus size={15} />
                          {referencePhoto ? 'Replace Photo' : 'Choose Photo'}
                        </button>
                        {referencePhoto && (
                          <button
                            type="button"
                            onClick={handleRemovePhoto}
                            aria-label="Remove reference photo"
                            className="inline-flex items-center gap-1 rounded-full border border-[#DFD2BE] bg-white px-3 py-2 text-xs font-bold text-[#5E5851] hover:text-[#E84848]"
                          >
                            <Trash2 size={14} />
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    {photoError && (
                      <p className="mt-1.5 text-xs font-semibold text-[#E84848]">{photoError}</p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="buyer-additionalNotes"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Additional Notes{' '}
                      <span className="font-semibold text-[#7A736B] normal-case">(Optional)</span>
                    </label>
                    <textarea
                      id="buyer-additionalNotes"
                      name="additionalNotes"
                      rows={3}
                      value={values.additionalNotes}
                      onChange={handleChange}
                      placeholder="Pickup timing preferences, flexibility on dates, or any other helpful context"
                      className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm text-[#292929] placeholder:text-[#8E877E] focus:border-[#292929] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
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
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E84848] px-7 py-3.5 text-sm font-bold text-white shadow-xs transition hover:-translate-y-0.5 hover:bg-[#d43c3c] sm:w-auto"
                >
                  Review Rental Request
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

