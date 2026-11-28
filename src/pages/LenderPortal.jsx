import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  ClipboardList,
  Edit3,
  Eye,
  History,
  ImagePlus,
  LayoutDashboard,
  Package,
  PackageCheck,
  PlusCircle,
  Power,
  Trash2,
  User,
  X,
} from 'lucide-react';
import PortalShell from '../components/PortalShell';
import PortalNotifications from '../components/PortalNotifications';
import PortalProfile from '../components/PortalProfile';
import { useAuth } from '../context/AuthContext';
import {
  APPROVED_CATEGORIES,
  PRICING_UNITS,
  PRODUCT_CONDITIONS,
} from '../lib/marketplaceConstants';
import {
  createProduct,
  deleteProduct,
  getProductById,
  getProductsByLender,
  updateProduct,
} from '../lib/productsStore';
import {
  acceptRentalRequest,
  completeRentalRequest,
  getRequestsForLender,
  rejectRentalRequest,
} from '../lib/requestsStore';
import { getUserById } from '../lib/usersStore';

const LENDER_NAV = [
  { to: '/lender', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/lender/listings', label: 'My Listings', icon: Package },
  { to: '/lender/add-product', label: 'Add Product', icon: PlusCircle },
  { to: '/lender/requests', label: 'Rental Requests', icon: ClipboardList },
  { to: '/lender/active', label: 'Active Rentals', icon: PackageCheck },
  { to: '/lender/history', label: 'Rental History', icon: History },
  { to: '/lender/notifications', label: 'Notifications', icon: Bell, showBadge: true },
  { to: '/lender/profile', label: 'Profile', icon: User },
];

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function ProductFormView({ existingProduct = null, lenderId, onSaved }) {
  const [name, setName] = useState(existingProduct?.name || '');
  const [category, setCategory] = useState(existingProduct?.category || '');
  const [description, setDescription] = useState(existingProduct?.description || '');
  const [brand, setBrand] = useState(existingProduct?.brand || '');
  const [model, setModel] = useState(existingProduct?.model || '');
  const [condition, setCondition] = useState(existingProduct?.condition || 'Excellent');
  const [price, setPrice] = useState(existingProduct?.price ?? '');
  const [pricingUnit, setPricingUnit] = useState(existingProduct?.pricingUnit || 'day');
  const [location, setLocation] = useState(existingProduct?.location || '');
  const [availableFrom, setAvailableFrom] = useState(
    existingProduct?.availableFrom || new Date().toISOString().slice(0, 10)
  );
  const [availableUntil, setAvailableUntil] = useState(existingProduct?.availableUntil || '');
  const [listingStatus, setListingStatus] = useState(
    existingProduct?.listingStatus || 'Published'
  );
  const [images, setImages] = useState(existingProduct?.images || []);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  async function handleImageUpload(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (files.length === 0) return;

    const next = [...images];
    for (const file of files) {
      if (next.length >= 5) {
        setError('Maximum 5 product images allowed.');
        break;
      }
      if (!file.type.startsWith('image/')) {
        setError(`"${file.name}" is not a valid image file.`);
        continue;
      }
      if (file.size > 2 * 1024 * 1024) {
        setError(`"${file.name}" exceeds 2 MB for browser localStorage preview.`);
        continue;
      }
      const dataUrl = await fileToDataUrl(file);
      next.push(dataUrl);
    }
    setImages(next);
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!name.trim()) return setError('Product name is required.');
    if (!category || !APPROVED_CATEGORIES.includes(category)) {
      return setError('Please select an approved category.');
    }
    if (!description.trim()) return setError('Product description is required.');
    if (!price || Number(price) <= 0) return setError('Enter a positive rental price.');
    if (!location.trim()) return setError('Location is required.');
    if (!availableFrom || !availableUntil || availableUntil < availableFrom) {
      return setError('Valid availability start and end dates are required.');
    }

    const payload = {
      name,
      category,
      description,
      brand,
      model,
      condition,
      price,
      pricingUnit,
      location,
      availableFrom,
      availableUntil,
      listingStatus,
      images,
    };

    if (existingProduct) {
      updateProduct(existingProduct.id, lenderId, payload);
    } else {
      createProduct(lenderId, payload);
    }
    onSaved();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-3xl border border-[#EFE4D4] bg-white p-6 shadow-xs sm:p-8"
    >
      <div>
        <h2 className="font-display text-xl font-extrabold text-[#292929]">
          {existingProduct ? 'Edit Product Listing' : 'Add New Product for Rent'}
        </h2>
        <p className="mt-1 text-xs text-[#6C665F]">
          Published listings appear immediately in Explore Rentals for renters to request.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs font-extrabold text-[#292929] uppercase">
          Product Name *
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Canon EOS R50 DSLR Camera"
            className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm font-normal"
          />
        </label>

        <label className="block text-xs font-extrabold text-[#292929] uppercase">
          Category *
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm font-normal"
          >
            <option value="">Select category</option>
            {APPROVED_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-extrabold text-[#292929] uppercase sm:col-span-2">
          Description *
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe included accessories, care expectations, and specs"
            className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm font-normal"
          />
        </label>

        <label className="block text-xs font-extrabold text-[#292929] uppercase">
          Brand
          <input
            type="text"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="e.g. Canon, Honda"
            className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm font-normal"
          />
        </label>

        <label className="block text-xs font-extrabold text-[#292929] uppercase">
          Model
          <input
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder="e.g. EOS R50, Activa 6G"
            className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm font-normal"
          />
        </label>

        <label className="block text-xs font-extrabold text-[#292929] uppercase">
          Condition *
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm font-normal"
          >
            {PRODUCT_CONDITIONS.map((cond) => (
              <option key={cond} value={cond}>
                {cond}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-extrabold text-[#292929] uppercase">
          Location *
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City / area"
            className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm font-normal"
          />
        </label>

        <label className="block text-xs font-extrabold text-[#292929] uppercase">
          Rental Price (₹) *
          <input
            type="number"
            min="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="e.g. 850"
            className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm font-normal"
          />
        </label>

        <label className="block text-xs font-extrabold text-[#292929] uppercase">
          Pricing Unit *
          <select
            value={pricingUnit}
            onChange={(e) => setPricingUnit(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm font-normal"
          >
            {PRICING_UNITS.map((u) => (
              <option key={u.value} value={u.value}>
                Per {u.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-extrabold text-[#292929] uppercase">
          Available From *
          <input
            type="date"
            value={availableFrom}
            onChange={(e) => setAvailableFrom(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm font-normal"
          />
        </label>

        <label className="block text-xs font-extrabold text-[#292929] uppercase">
          Available Until *
          <input
            type="date"
            min={availableFrom}
            value={availableUntil}
            onChange={(e) => setAvailableUntil(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm font-normal"
          />
        </label>

        <label className="block text-xs font-extrabold text-[#292929] uppercase sm:col-span-2">
          Availability Status
          <select
            value={listingStatus}
            onChange={(e) => setListingStatus(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm font-normal"
          >
            <option value="Published">Published (Visible to Renters)</option>
            <option value="Pending">Pending Review</option>
            <option value="Inactive">Inactive (Temporarily Hidden)</option>
          </select>
        </label>

        <div className="sm:col-span-2">
          <span className="block text-xs font-extrabold text-[#292929] uppercase">
            Product Images (up to 5)
          </span>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full bg-[#FFE45C] px-4 py-2 text-xs font-bold text-[#292929]"
            >
              <ImagePlus size={15} />
              Upload Photos
            </button>
            <span className="text-xs text-[#6C665F]">
              {images.length} / 5 images (if none uploaded, a default placeholder image is used)
            </span>
          </div>

          {images.length > 0 && (
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5">
              {images.map((src, i) => (
                <div key={i} className="relative overflow-hidden rounded-xl border border-[#E2D6C3]">
                  <img src={src} alt={`Product ${i + 1}`} className="aspect-square w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                    aria-label="Remove image"
                    className="absolute top-1 right-1 rounded-full bg-[#292929]/80 p-1 text-white hover:bg-[#E84848]"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {error && (
        <p className="rounded-xl bg-[#FFE5E5] px-4 py-3 text-xs font-bold text-[#A52C2C]">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          className="rounded-full bg-[#E84848] px-7 py-3 text-sm font-bold text-white hover:bg-[#d43c3c]"
        >
          {existingProduct ? 'Save Changes' : 'Publish Product'}
        </button>
        <Link
          to="/lender/listings"
          className="rounded-full border border-[#DCD0BC] bg-white px-6 py-3 text-sm font-bold text-[#292929]"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}

export default function LenderPortal({ view = 'dashboard' }) {
  const { currentUser, refreshState } = useAuth();
  const { productId } = useParams();
  const navigate = useNavigate();

  const [tick, setTick] = useState(0);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [renterDetailTarget, setRenterDetailTarget] = useState(null);

  const bump = () => {
    setTick((t) => t + 1);
    refreshState();
  };

  // eslint-disable-next-line no-unused-vars
  const _refreshDep = tick;
  const myListings = currentUser ? getProductsByLender(currentUser.id) : [];
  const myRequests = currentUser ? getRequestsForLender(currentUser.id) : [];

  const stats = {
    totalListings: myListings.length,
    publishedListings: myListings.filter((p) => p.listingStatus === 'Published').length,
    pendingListings: myListings.filter((p) => p.listingStatus === 'Pending').length,
    newRequests: myRequests.filter((r) => r.status === 'Pending').length,
    activeRentals: myRequests.filter((r) => r.status === 'Accepted').length,
    completedRentals: myRequests.filter((r) => r.status === 'Completed').length,
  };

  const activeRentals = myRequests.filter((r) => r.status === 'Accepted');
  const historyRentals = myRequests.filter((r) =>
    ['Completed', 'Rejected', 'Cancelled'].includes(r.status)
  );

  function handleToggleListing(product) {
    const nextStatus = product.listingStatus === 'Published' ? 'Inactive' : 'Published';
    updateProduct(product.id, currentUser.id, { listingStatus: nextStatus });
    setNotice(`"${product.name}" is now ${nextStatus}.`);
    bump();
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return;
    deleteProduct(deleteTarget.id, currentUser.id);
    setNotice(`Deleted listing "${deleteTarget.name}".`);
    setDeleteTarget(null);
    bump();
  }

  function handleAccept(reqId) {
    setErrorMsg('');
    setNotice('');
    try {
      acceptRentalRequest(reqId, currentUser.id);
      setNotice(`Accepted rental request ${reqId}. Renter has been notified.`);
      bump();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  function handleReject(reqId) {
    setErrorMsg('');
    setNotice('');
    try {
      rejectRentalRequest(reqId, currentUser.id);
      setNotice(`Rejected rental request ${reqId}. Renter has been notified.`);
      bump();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  function handleComplete(reqId) {
    setErrorMsg('');
    setNotice('');
    try {
      completeRentalRequest(reqId, currentUser.id);
      setNotice(`Marked rental ${reqId} as completed and returned.`);
      bump();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  const editingProduct =
    view === 'edit' && productId ? getProductById(productId) : null;

  return (
    <PortalShell
      role="lender"
      title={currentUser ? `Welcome, ${currentUser.name}` : 'Lender Portal'}
      subtitle="List your products, review incoming rental requests, and track active rentals."
      navItems={LENDER_NAV}
    >
      {notice && (
        <div className="mb-5 flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-950">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')}>
            <X size={14} />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="mb-5 flex items-center justify-between rounded-2xl border border-[#F2D8D5] bg-[#FFE5E5] px-4 py-3 text-xs font-bold text-[#A52C2C]">
          <span>{errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg('')}>
            <X size={14} />
          </button>
        </div>
      )}

      {view === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ['Total Listings', stats.totalListings],
              ['Published Listings', stats.publishedListings],
              ['Pending Listings', stats.pendingListings],
              ['New Rental Requests', stats.newRequests],
              ['Active Rentals', stats.activeRentals],
              ['Completed Rentals', stats.completedRentals],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-2xl border border-[#EFE4D4] bg-white p-5 shadow-xs"
              >
                <p className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                  {label}
                </p>
                <p className="mt-2 font-display text-3xl font-extrabold text-[#292929]">{value}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/lender/add-product"
              className="inline-flex items-center gap-2 rounded-full bg-[#E84848] px-6 py-3 text-sm font-bold text-white hover:bg-[#d43c3c]"
            >
              <PlusCircle size={16} />
              Add New Product
            </Link>
            <Link
              to="/lender/requests"
              className="inline-flex items-center gap-2 rounded-full bg-[#292929] px-6 py-3 text-sm font-bold text-white"
            >
              Review Rental Requests ({stats.newRequests})
            </Link>
          </div>
        </div>
      )}

      {view === 'listings' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-extrabold text-[#292929]">My Listings</h2>
            <Link
              to="/lender/add-product"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#E84848] px-5 py-2.5 text-xs font-bold text-white"
            >
              <PlusCircle size={15} />
              Add Product
            </Link>
          </div>

          {myListings.length === 0 ? (
            <div className="rounded-3xl border border-[#EFE4D4] bg-white p-10 text-center">
              <p className="text-sm font-bold text-[#292929]">You have not added any products yet.</p>
              <Link
                to="/lender/add-product"
                className="mt-4 inline-block rounded-full bg-[#FFE45C] px-5 py-2.5 text-xs font-bold text-[#292929]"
              >
                List Your First Product
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {myListings.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#EFE4D4] bg-white p-5 shadow-xs"
                >
                  <div className="flex gap-4">
                    <img
                      src={product.images?.[0] || '/images/blog-prepare-product.jpg'}
                      alt={product.name}
                      className="h-20 w-24 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="rounded-full bg-[#FFE45C] px-2.5 py-0.5 text-[10px] font-extrabold text-[#292929]">
                          {product.listingStatus}
                        </span>
                        <span className="text-xs font-extrabold text-[#E84848]">
                          ₹{product.price}/{product.pricingUnit}
                        </span>
                      </div>
                      <h3 className="mt-1.5 truncate font-display text-base font-extrabold text-[#292929]">
                        {product.name}
                      </h3>
                      <p className="text-xs text-[#5E5851]">
                        {product.category} • {product.location}
                      </p>
                      <p className="mt-1 text-[11px] text-[#6C665F]">
                        Available: {product.availableFrom} – {product.availableUntil}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-[#F4ECE0] pt-3">
                    <Link
                      to={`/products/${product.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E2D6C3] px-3 py-1.5 text-xs font-bold text-[#292929]"
                    >
                      <Eye size={13} />
                      View
                    </Link>
                    <Link
                      to={`/lender/edit/${product.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E2D6C3] px-3 py-1.5 text-xs font-bold text-[#292929]"
                    >
                      <Edit3 size={13} />
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleToggleListing(product)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E2D6C3] px-3 py-1.5 text-xs font-bold text-[#292929]"
                    >
                      <Power size={13} />
                      {product.listingStatus === 'Published' ? 'Deactivate' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(product)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#F2D8D5] px-3 py-1.5 text-xs font-bold text-[#E84848]"
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {(view === 'add' || view === 'edit') && (
        <ProductFormView
          existingProduct={
            editingProduct && editingProduct.lenderId === currentUser.id ? editingProduct : null
          }
          lenderId={currentUser.id}
          onSaved={() => {
            bump();
            navigate('/lender/listings');
          }}
        />
      )}

      {view === 'requests' && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-extrabold text-[#292929]">
            Rental Requests Received
          </h2>
          {myRequests.length === 0 ? (
            <div className="rounded-3xl border border-[#EFE4D4] bg-white p-10 text-center">
              <p className="text-sm font-bold text-[#292929]">No rental requests received yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {myRequests.map((req) => {
                const product = getProductById(req.productId);
                const renter = getUserById(req.renterId);
                return (
                  <div
                    key={req.id}
                    className="rounded-2xl border border-[#EFE4D4] bg-white p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-xs font-bold text-[#E84848]">{req.id}</p>
                        <h3 className="mt-1 font-display text-lg font-extrabold text-[#292929]">
                          {product?.name || req.productId}
                        </h3>
                        <p className="mt-1 text-xs text-[#5E5851]">
                          Renter: <strong>{renter?.name || req.renterId}</strong> • Dates:{' '}
                          <strong>
                            {req.startDate} to {req.endDate}
                          </strong>{' '}
                          ({req.duration}) • Amount: <strong>₹{req.expectedAmount}</strong>
                        </p>
                        <p className="mt-1 text-[11px] text-[#6C665F]">
                          Requested on {new Date(req.createdAt).toLocaleDateString()}
                        </p>
                        {req.message && (
                          <p className="mt-2 rounded-xl bg-[#FFF5E8] px-3 py-2 text-xs text-[#292929]">
                            &ldquo;{req.message}&rdquo;
                          </p>
                        )}
                      </div>

                      <span className="rounded-full bg-[#FFE45C] px-3 py-1 text-xs font-extrabold text-[#292929]">
                        {req.status}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 border-t border-[#F4ECE0] pt-3">
                      {req.status === 'Pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleAccept(req.id)}
                            className="rounded-full bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                          >
                            Accept Request
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReject(req.id)}
                            className="rounded-full bg-[#E84848] px-4 py-2 text-xs font-bold text-white hover:bg-[#d43c3c]"
                          >
                            Reject Request
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => setRenterDetailTarget({ req, renter })}
                        className="rounded-full border border-[#DCD0BC] bg-white px-4 py-2 text-xs font-bold text-[#292929]"
                      >
                        View Renter Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {view === 'active' && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-extrabold text-[#292929]">Active Rentals</h2>
          {activeRentals.length === 0 ? (
            <div className="rounded-3xl border border-[#EFE4D4] bg-white p-10 text-center text-sm font-bold text-[#5E5851]">
              No active accepted rentals right now.
            </div>
          ) : (
            <div className="space-y-3">
              {activeRentals.map((req) => {
                const product = getProductById(req.productId);
                const renter = getUserById(req.renterId);
                return (
                  <div
                    key={req.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EFE4D4] bg-white p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-mono text-xs font-bold text-[#E84848]">{req.id}</p>
                      <h3 className="font-display text-base font-extrabold text-[#292929]">
                        {product?.name || req.productId}
                      </h3>
                      <p className="mt-1 text-xs text-[#5E5851]">
                        Renter: <strong>{renter?.name}</strong> • {req.startDate} to {req.endDate}{' '}
                        • ₹{req.expectedAmount}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleComplete(req.id)}
                      className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#292929] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#E84848] sm:self-auto"
                    >
                      <CheckCircle2 size={15} />
                      Mark Completed &amp; Returned
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {view === 'history' && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-extrabold text-[#292929]">Rental History</h2>
          {historyRentals.length === 0 ? (
            <div className="rounded-3xl border border-[#EFE4D4] bg-white p-10 text-center text-sm font-bold text-[#5E5851]">
              No completed, rejected, or cancelled rentals yet.
            </div>
          ) : (
            <div className="space-y-3">
              {historyRentals.map((req) => {
                const product = getProductById(req.productId);
                const renter = getUserById(req.renterId);
                return (
                  <div
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EFE4D4] bg-white p-5"
                  >
                    <div>
                      <p className="font-mono text-xs font-bold text-[#E84848]">{req.id}</p>
                      <h3 className="font-display text-base font-extrabold text-[#292929]">
                        {product?.name || req.productId}
                      </h3>
                      <p className="mt-1 text-xs text-[#5E5851]">
                        Renter: {renter?.name} • {req.startDate} to {req.endDate} • ₹
                        {req.expectedAmount}
                      </p>
                    </div>
                    <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-extrabold text-[#292929]">
                      {req.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {view === 'notifications' && <PortalNotifications role="lender" />}
      {view === 'profile' && <PortalProfile />}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#292929]/60 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <h3 className="font-display text-xl font-extrabold text-[#292929]">
              Delete Listing?
            </h3>
            <p className="mt-2 text-sm text-[#5E5851]">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong>? This action
              cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-full border border-[#DCD0BC] px-5 py-2 text-xs font-bold text-[#292929]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-full bg-[#E84848] px-5 py-2 text-xs font-bold text-white"
              >
                Delete Listing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Renter Details Modal */}
      {renterDetailTarget && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#292929]/60 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <h3 className="font-display text-xl font-extrabold text-[#292929]">Renter Details</h3>
            <div className="mt-4 space-y-2 rounded-2xl bg-[#FFF5E8] p-4 text-sm">
              <p>
                <strong>Name:</strong> {renterDetailTarget.renter?.name || 'Unknown'}
              </p>
              <p>
                <strong>Mobile:</strong> {renterDetailTarget.renter?.mobile || 'Not provided'}
              </p>
              <p>
                <strong>Email:</strong> {renterDetailTarget.renter?.email || 'Not provided'}
              </p>
              <p>
                <strong>Request ID:</strong> {renterDetailTarget.req.id}
              </p>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setRenterDetailTarget(null)}
                className="rounded-full bg-[#292929] px-5 py-2 text-xs font-bold text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </PortalShell>
  );
}

