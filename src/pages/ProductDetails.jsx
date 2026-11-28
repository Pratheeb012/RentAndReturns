import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Flag,
  MapPin,
  ShieldCheck,
  Tag,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getProductById, reportProductListing } from '../lib/productsStore';
import { getUserById } from '../lib/usersStore';
import {
  calculateRentalQuote,
  createRentalRequest,
  getAcceptedRequestsForProduct,
  validateRentalDatesAndAvailability,
} from '../lib/requestsStore';
import { useResolvedImages } from '../hooks/useResolvedImages';
import { FALLBACK_PRODUCT_IMAGE } from '../lib/imageStore';

export default function ProductDetails() {
  const { id } = useParams();
  const { currentUser, refreshState } = useAuth();

  const [product, setProduct] = useState(() => getProductById(id));
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [isReviewing, setIsReviewing] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState(null);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportSent, setReportSent] = useState(false);

  if (!product || product.listingStatus === 'Removed') {
    return (
      <main className="bg-white py-20">
        <div className="mx-auto max-w-2xl px-5 text-center sm:px-8">
          <p className="eyebrow">Listing Unavailable</p>
          <h1 className="font-display text-3xl font-extrabold text-[#292929]">
            Product not found.
          </h1>
          <p className="mt-3 text-sm text-[#5E5851]">
            This listing may have been removed or is no longer available.
          </p>
          <Link
            to="/explore"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#292929] px-6 py-3 text-sm font-bold text-white hover:bg-[#E84848]"
          >
            <ArrowLeft size={16} />
            Back to Explore Rentals
          </Link>
        </div>
      </main>
    );
  }

  const lender = getUserById(product.lenderId);
  const resolvedImages = useResolvedImages(product.images);
  const images = resolvedImages.length > 0 ? resolvedImages : [FALLBACK_PRODUCT_IMAGE];
  const acceptedBookings = getAcceptedRequestsForProduct(product.id);
  const quote = calculateRentalQuote(startDate, endDate, product.price, product.pricingUnit);
  const todayStr = new Date().toISOString().slice(0, 10);

  const isOwnListing = currentUser && currentUser.id === product.lenderId;
  const isRenter = currentUser && currentUser.role === 'renter';

  function handleReviewSubmit(event) {
    event.preventDefault();
    setFormError('');

    if (!isRenter) {
      setFormError('Please sign in with a Renter account to submit a rental request.');
      return;
    }

    const validationErr = validateRentalDatesAndAvailability(product, startDate, endDate);
    if (validationErr) {
      setFormError(validationErr);
      return;
    }

    setIsReviewing(true);
  }

  function handleConfirmRequest() {
    setFormError('');
    try {
      const created = createRentalRequest({
        productId: product.id,
        renterId: currentUser.id,
        renterName: currentUser.name,
        startDate,
        endDate,
        message,
      });
      refreshState();
      setIsReviewing(false);
      setSubmittedRequest(created);
    } catch (err) {
      setFormError(err.message);
      setIsReviewing(false);
    }
  }

  function handleReportSubmit(event) {
    event.preventDefault();
    if (!reportReason.trim()) return;
    const updated = reportProductListing(product.id, reportReason);
    if (updated) setProduct(updated);
    setReportSent(true);
    setReportOpen(false);
    setReportReason('');
  }

  return (
    <main className="bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 text-sm font-extrabold text-[#292929] hover:text-[#E84848]"
        >
          <ArrowLeft size={16} />
          Back to Explore Rentals
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-12">
          {/* Left: Image Gallery & Details */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-[#EFE4D4] bg-[#FFF5E8]">
              <img
                src={images[activeImageIndex] || images[0]}
                alt={product.name}
                className="aspect-16/10 w-full object-cover"
              />
            </div>

            {images.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      activeImageIndex === idx ? 'border-[#E84848]' : 'border-[#EFE4D4]'
                    }`}
                  >
                    <img src={img} alt={`${product.name} ${idx + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="mt-8 space-y-6">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full bg-[#FFE45C] px-3.5 py-1 text-xs font-extrabold text-[#292929]">
                    {product.category}
                  </span>
                  <span className="rounded-full bg-[#FFF5E8] px-3 py-1 text-xs font-bold text-[#5E5851]">
                    Condition: {product.condition}
                  </span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-900">
                    {product.listingStatus}
                  </span>
                </div>

                <h1 className="mt-4 font-display text-3xl font-extrabold text-[#292929] sm:text-4xl">
                  {product.name}
                </h1>
              </div>

              <div className="grid gap-3 rounded-2xl border border-[#EFE4D4] bg-[#FFF5E8]/55 p-5 sm:grid-cols-3">
                <div>
                  <p className="text-xs font-extrabold text-[#6C665F] uppercase">Brand &amp; Model</p>
                  <p className="mt-1 text-sm font-bold text-[#292929]">
                    {[product.brand, product.model].filter(Boolean).join(' ') || 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-extrabold text-[#6C665F] uppercase">Location</p>
                  <p className="mt-1 flex items-center gap-1 text-sm font-bold text-[#292929]">
                    <MapPin size={14} className="text-[#E84848]" />
                    {product.location}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-extrabold text-[#6C665F] uppercase">Availability</p>
                  <p className="mt-1 flex items-center gap-1 text-sm font-bold text-[#292929]">
                    <Calendar size={14} className="text-[#292929]" />
                    {product.availableFrom} – {product.availableUntil}
                  </p>
                </div>
              </div>

              <div>
                <h2 className="font-display text-lg font-extrabold text-[#292929]">Description</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#57524C] sm:text-base">
                  {product.description}
                </p>
              </div>

              {acceptedBookings.length > 0 && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                  <p className="text-xs font-extrabold tracking-wide text-amber-950 uppercase">
                    Already Booked Dates
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {acceptedBookings.map((b) => (
                      <li
                        key={b.id}
                        className="rounded-full bg-white px-3 py-1 text-xs font-bold text-amber-950"
                      >
                        {b.startDate} to {b.endDate}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Lender Profile Summary */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EFE4D4] bg-white p-5 shadow-xs">
                <div className="flex items-center gap-3.5">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#FFE45C] text-[#292929]">
                    <User size={22} />
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-[#6C665F] uppercase">Listed By Lender</p>
                    <p className="font-display text-base font-extrabold text-[#292929]">
                      {lender?.name || 'Community Lender'}
                    </p>
                    <p className="text-xs text-[#5E5851]">{product.location}</p>
                  </div>
                </div>

                {!reportSent ? (
                  <button
                    type="button"
                    onClick={() => setReportOpen((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6C665F] hover:text-[#E84848]"
                  >
                    <Flag size={13} />
                    Report Listing
                  </button>
                ) : (
                  <span className="text-xs font-bold text-emerald-700">
                    Listing flagged for Admin review
                  </span>
                )}
              </div>

              {reportOpen && (
                <form
                  onSubmit={handleReportSubmit}
                  className="rounded-2xl border border-[#F2D8D5] bg-[#FFF5E8]/60 p-4"
                >
                  <label className="block text-xs font-extrabold text-[#292929] uppercase">
                    Reason for reporting
                    <input
                      type="text"
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      placeholder="Describe the issue with this listing..."
                      className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-white px-3.5 py-2 text-sm font-normal"
                      required
                    />
                  </label>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="submit"
                      className="rounded-full bg-[#E84848] px-4 py-2 text-xs font-bold text-white"
                    >
                      Submit Report
                    </button>
                    <button
                      type="button"
                      onClick={() => setReportOpen(false)}
                      className="rounded-full border border-[#DCD0BC] bg-white px-4 py-2 text-xs font-bold text-[#292929]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Right: Price & Request to Rent */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-3xl border border-[#EFE4D4] bg-[#FFF5E8]/65 p-6 shadow-sm sm:p-7">
              <div className="flex items-baseline justify-between border-b border-[#EAE0CE] pb-5">
                <div>
                  <span className="font-display text-3xl font-extrabold text-[#292929]">
                    ₹{product.price}
                  </span>
                  <span className="ml-1 text-sm font-semibold text-[#5E5851]">
                    / {product.pricingUnit}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#292929]">
                  <Tag size={13} className="text-[#E84848]" />
                  Direct C2C Rental
                </span>
              </div>

              {submittedRequest ? (
                <div className="mt-6 space-y-4">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFE45C] text-[#292929]">
                    <CheckCircle2 size={24} />
                  </div>
                  <h2 className="font-display text-xl font-extrabold text-[#292929]">
                    Rental Request Sent!
                  </h2>
                  <p className="text-sm leading-relaxed text-[#57524C]">
                    Your request <strong>{submittedRequest.id}</strong> has been sent directly to{' '}
                    <strong>{lender?.name || 'the lender'}</strong> with status{' '}
                    <strong>{submittedRequest.status}</strong>.
                  </p>
                  <div className="rounded-2xl bg-white p-4 text-xs space-y-1.5">
                    <p>
                      <strong>Dates:</strong> {submittedRequest.startDate} to{' '}
                      {submittedRequest.endDate}
                    </p>
                    <p>
                      <strong>Duration:</strong> {submittedRequest.duration}
                    </p>
                    <p>
                      <strong>Expected Amount:</strong> ₹{submittedRequest.expectedAmount}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <Link
                      to="/renter/requests"
                      className="inline-flex items-center gap-2 rounded-full bg-[#292929] px-5 py-3 text-xs font-bold text-white hover:bg-[#E84848]"
                    >
                      Track in My Requests
                      <ArrowRight size={14} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedRequest(null);
                        setStartDate('');
                        setEndDate('');
                        setMessage('');
                      }}
                      className="rounded-full border border-[#DCD0BC] bg-white px-4 py-3 text-xs font-bold text-[#292929]"
                    >
                      Request Another Date
                    </button>
                  </div>
                </div>
              ) : product.listingStatus !== 'Published' ? (
                <div className="mt-6 rounded-2xl bg-white p-5 text-sm text-[#5E5851]">
                  This listing is currently <strong>{product.listingStatus}</strong> and cannot accept
                  new rental requests right now.
                </div>
              ) : !currentUser ? (
                <div className="mt-6 space-y-4">
                  <p className="text-sm leading-relaxed text-[#57524C]">
                    Sign in or register as a <strong>Renter</strong> to request this product for
                    your preferred dates.
                  </p>
                  <Link
                    to={`/auth?role=renter&redirect=${encodeURIComponent(`/products/${product.id}`)}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E84848] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#d43c3c]"
                  >
                    Login / Register as Renter
                    <ArrowRight size={16} />
                  </Link>
                </div>
              ) : isOwnListing ? (
                <div className="mt-6 space-y-3 rounded-2xl bg-white p-5">
                  <p className="text-sm font-bold text-[#292929]">You own this listing.</p>
                  <p className="text-xs text-[#5E5851]">
                    Manage availability, edit details, or review incoming requests from your Lender
                    Portal.
                  </p>
                  <Link
                    to="/lender/listings"
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#E84848] hover:underline"
                  >
                    Go to My Listings →
                  </Link>
                </div>
              ) : !isRenter ? (
                <div className="mt-6 space-y-4 rounded-2xl bg-white p-5">
                  <p className="text-sm font-bold text-[#292929]">
                    Signed in as Lender ({currentUser.name})
                  </p>
                  <p className="text-xs text-[#5E5851]">
                    Switch to a Renter account to send rental requests to other lenders.
                  </p>
                  <Link
                    to={`/auth?role=renter&redirect=${encodeURIComponent(`/products/${product.id}`)}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#292929] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#E84848]"
                  >
                    Switch to Renter Account
                    <ArrowRight size={14} />
                  </Link>
                </div>
              ) : isReviewing ? (
                <div className="mt-6 space-y-4">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE45C] px-3 py-1 text-xs font-extrabold text-[#292929]">
                    <ClipboardCheck size={14} />
                    Review Request Summary
                  </div>
                  <div className="space-y-3 rounded-2xl bg-white p-4 text-sm">
                    <div className="flex items-center gap-3 border-b border-[#F4ECE0] pb-3">
                      <img
                        src={images[0]}
                        alt={product.name}
                        className="h-14 w-16 shrink-0 rounded-xl object-cover"
                      />
                      <div>
                        <p className="font-display text-sm font-extrabold text-[#292929]">
                          {product.name}
                        </p>
                        <p className="text-xs text-[#5E5851]">
                          ₹{product.price} / {product.pricingUnit}
                        </p>
                      </div>
                    </div>
                    <p>
                      <strong>Dates:</strong> {startDate} to {endDate}
                    </p>
                    <p>
                      <strong>Duration:</strong> {quote.durationLabel}
                    </p>
                    <p className="text-base font-extrabold text-[#E84848]">
                      Expected Rental Price: ₹{quote.expectedAmount}
                    </p>
                    {message && (
                      <p className="text-xs text-[#5E5851]">
                        <strong>Message:</strong> {message}
                      </p>
                    )}
                  </div>
                  {formError && (
                    <p className="rounded-xl bg-[#FFE5E5] px-3.5 py-2.5 text-xs font-bold text-[#A52C2C]">
                      {formError}
                    </p>
                  )}
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => setIsReviewing(false)}
                      className="flex-1 rounded-full border border-[#DCD0BC] bg-white py-3 text-xs font-bold text-[#292929]"
                    >
                      Edit Dates
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmRequest}
                      className="flex-1 rounded-full bg-[#E84848] py-3 text-xs font-bold text-white hover:bg-[#d43c3c]"
                    >
                      Confirm &amp; Send
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} noValidate className="mt-6 space-y-4">
                  <h2 className="font-display text-lg font-extrabold text-[#292929]">
                    Request to Rent
                  </h2>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="req-startDate"
                        className="block text-xs font-extrabold text-[#292929] uppercase"
                      >
                        Start Date
                      </label>
                      <input
                        id="req-startDate"
                        type="date"
                        min={todayStr}
                        value={startDate}
                        onChange={(e) => {
                          setStartDate(e.target.value);
                          setFormError('');
                        }}
                        className="mt-1 w-full rounded-xl border border-[#E2D6C3] bg-white px-3 py-2.5 text-xs font-semibold text-[#292929]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="req-endDate"
                        className="block text-xs font-extrabold text-[#292929] uppercase"
                      >
                        End Date
                      </label>
                      <input
                        id="req-endDate"
                        type="date"
                        min={startDate || todayStr}
                        value={endDate}
                        onChange={(e) => {
                          setEndDate(e.target.value);
                          setFormError('');
                        }}
                        className="mt-1 w-full rounded-xl border border-[#E2D6C3] bg-white px-3 py-2.5 text-xs font-semibold text-[#292929]"
                      />
                    </div>
                  </div>

                  {quote.days > 0 && (
                    <div className="rounded-2xl border border-[#EADBC4] bg-white p-3.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#5E5851]">Estimated Duration</span>
                        <span className="font-bold text-[#292929]">{quote.durationLabel}</span>
                      </div>
                      <div className="mt-1.5 flex justify-between text-sm font-extrabold">
                        <span className="text-[#292929]">Expected Amount</span>
                        <span className="text-[#E84848]">₹{quote.expectedAmount}</span>
                      </div>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="req-message"
                      className="block text-xs font-extrabold text-[#292929] uppercase"
                    >
                      Message to Lender (Optional)
                    </label>
                    <textarea
                      id="req-message"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share pickup timing or how you plan to use the item..."
                      className="mt-1 w-full rounded-xl border border-[#E2D6C3] bg-white px-3.5 py-2.5 text-xs text-[#292929]"
                    />
                  </div>

                  {formError && (
                    <p className="rounded-xl bg-[#FFE5E5] px-3.5 py-2.5 text-xs font-bold text-[#A52C2C]">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E84848] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#d43c3c]"
                  >
                    Review Request
                    <ArrowRight size={16} />
                  </button>

                  <p className="flex items-start gap-2 text-[11px] leading-relaxed text-[#6C665F]">
                    <ShieldCheck size={14} className="mt-0.5 shrink-0 text-[#E84848]" />
                    Prototype demo: No online payment is processed; requests are sent directly to
                    the lender&apos;s portal.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

