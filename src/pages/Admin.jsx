import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Flag,
  LayoutDashboard,
  Package,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { resetAllDemoMarketplaceData } from '../lib/demoReset';
import {
  deleteProduct,
  getProductById,
  getProducts,
  updateProductStatus,
} from '../lib/productsStore';
import { getRentalRequests } from '../lib/requestsStore';
import { getUserById, getUsers, updateUserAccountStatus } from '../lib/usersStore';
import { LISTING_STATUSES, REQUEST_STATUSES } from '../lib/marketplaceConstants';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'users', label: 'User Management', icon: Users },
  { id: 'products', label: 'Product Management', icon: Package },
  { id: 'rentals', label: 'Rental Monitoring', icon: ClipboardList },
  { id: 'reported', label: 'Reported Listings', icon: Flag },
];

export default function Admin() {
  const { refreshState } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [tick, setTick] = useState(0);
  const [notice, setNotice] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [rentalStatusFilter, setRentalStatusFilter] = useState('All');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // eslint-disable-next-line no-unused-vars
  const _dep = tick;
  const users = getUsers();
  const products = getProducts();
  const requests = getRentalRequests();
  const reportedProducts = products.filter((p) => (p.reportedCount || 0) > 0);

  const summary = useMemo(
    () => ({
      totalUsers: users.length,
      totalLenders: users.filter((u) => u.role === 'lender').length,
      totalRenters: users.filter((u) => u.role === 'renter').length,
      publishedProducts: products.filter((p) => p.listingStatus === 'Published').length,
      totalRequests: requests.length,
      activeRentals: requests.filter((r) => r.status === 'Accepted').length,
    }),
    [users, products, requests]
  );

  const filteredUsers =
    roleFilter === 'all' ? users : users.filter((u) => u.role === roleFilter);
  const filteredRequests =
    rentalStatusFilter === 'All'
      ? requests
      : requests.filter((r) => r.status === rentalStatusFilter);

  function bump(msg = '') {
    setTick((t) => t + 1);
    refreshState();
    if (msg) setNotice(msg);
  }

  function handleToggleUserStatus(user) {
    const next = user.accountStatus === 'Active' ? 'Suspended' : 'Active';
    updateUserAccountStatus(user.id, next);
    bump(`User "${user.name}" is now ${next}.`);
  }

  function handleChangeProductVisibility(productId, status) {
    updateProductStatus(productId, status);
    bump(`Listing ${productId} visibility updated to ${status}.`);
  }

  function handleRemoveListing(product) {
    deleteProduct(product.id, null);
    bump(`Removed listing "${product.name}".`);
  }

  function handleResetDemo() {
    resetAllDemoMarketplaceData();
    setConfirmResetOpen(false);
    bump('All demo marketplace data has been reset to initial defaults.');
  }

  return (
    <main className="bg-[#FFF5E8]/45 py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#EDE1CE] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Platform Supervision</p>
            <h1 className="font-display text-3xl font-extrabold text-[#292929] sm:text-4xl">
              Admin Dashboard
            </h1>
            <p className="mt-1.5 text-sm text-[#5E5851]">
              Moderate listings, manage demo user accounts, and monitor peer-to-peer rental
              activity.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => bump('Refreshed data from localStorage.')}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DCD0BC] bg-white px-4 py-2 text-xs font-bold text-[#292929]"
            >
              <RefreshCw size={14} />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F2D8D5] bg-white px-4 py-2 text-xs font-bold text-[#E84848] hover:bg-[#FFE5E5]"
            >
              <RotateCcw size={14} />
              Reset Demo Data
            </button>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#EADBC4] bg-[#FFF5E8] px-4 py-3 text-xs text-[#57524C]">
          <ShieldAlert size={17} className="mt-0.5 shrink-0 text-[#E84848]" />
          <span>
            <strong>Supervision Mode:</strong> Renters and Lenders connect directly on Rent &amp;
            Return. Admin is for platform moderation and monitoring only.
          </span>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
                activeTab === id
                  ? 'bg-[#292929] text-white'
                  : 'border border-[#E5D7BF] bg-white text-[#57524C] hover:border-[#292929]'
              }`}
            >
              <Icon size={15} />
              <span>{label}</span>
              {id === 'reported' && reportedProducts.length > 0 && (
                <span className="rounded-full bg-[#E84848] px-1.5 py-0.5 text-[10px] text-white">
                  {reportedProducts.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {notice && (
          <div className="mt-5 flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-950">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice('')}>
              <X size={14} />
            </button>
          </div>
        )}

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ['Total Users', summary.totalUsers],
              ['Total Lenders', summary.totalLenders],
              ['Total Renters', summary.totalRenters],
              ['Total Published Products', summary.publishedProducts],
              ['Total Rental Requests', summary.totalRequests],
              ['Active Rentals', summary.activeRentals],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-2xl border border-[#EFE4D4] bg-white p-6 shadow-xs"
              >
                <p className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                  {label}
                </p>
                <p className="mt-2 font-display text-3xl font-extrabold text-[#292929]">{value}</p>
              </div>
            ))}
          </section>
        )}

        {/* USER MANAGEMENT */}
        {activeTab === 'users' && (
          <section className="mt-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-extrabold text-[#292929]">
                Registered Users ({filteredUsers.length})
              </h2>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="rounded-xl border border-[#E2D6C3] bg-white px-3.5 py-2 text-xs font-bold"
              >
                <option value="all">All Roles</option>
                <option value="lender">Lenders</option>
                <option value="renter">Renters</option>
              </select>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#EFE4D4] bg-white shadow-xs">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EFE4D4] bg-[#FFF5E8] text-xs font-extrabold uppercase">
                    <th className="px-4 py-3">User ID</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email &amp; Mobile</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4ECE0]">
                  {filteredUsers.map((user) => (
                    <tr key={user.id}>
                      <td className="px-4 py-3 font-mono text-xs font-bold text-[#E84848]">
                        {user.id}
                      </td>
                      <td className="px-4 py-3 font-bold text-[#292929]">{user.name}</td>
                      <td className="px-4 py-3 text-xs text-[#5E5851]">
                        {user.email}
                        <br />
                        {user.mobile}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-[#FFE45C] px-2.5 py-0.5 text-xs font-extrabold uppercase">
                          {user.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs font-bold">{user.accountStatus}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleUserStatus(user)}
                          className="rounded-full border border-[#DCD0BC] px-3.5 py-1.5 text-xs font-bold text-[#292929] hover:border-[#292929]"
                        >
                          {user.accountStatus === 'Active' ? 'Suspend' : 'Reactivate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* PRODUCT MANAGEMENT */}
        {activeTab === 'products' && (
          <section className="mt-7 space-y-4">
            <h2 className="font-display text-xl font-extrabold text-[#292929]">
              All Product Listings ({products.length})
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-[#EFE4D4] bg-white shadow-xs">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EFE4D4] bg-[#FFF5E8] text-xs font-extrabold uppercase">
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Lender</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Visibility</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4ECE0]">
                  {products.map((product) => {
                    const lender = getUserById(product.lenderId);
                    return (
                      <tr key={product.id}>
                        <td className="px-4 py-3 font-mono text-xs font-bold text-[#E84848]">
                          {product.id}
                        </td>
                        <td className="px-4 py-3">
                          <Link
                            to={`/products/${product.id}`}
                            className="font-bold text-[#292929] hover:text-[#E84848]"
                          >
                            {product.name}
                          </Link>
                          <p className="text-xs text-[#6C665F]">{product.category}</p>
                        </td>
                        <td className="px-4 py-3 text-xs">{lender?.name || product.lenderId}</td>
                        <td className="px-4 py-3 text-xs font-bold">
                          ₹{product.price}/{product.pricingUnit}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={product.listingStatus}
                            onChange={(e) =>
                              handleChangeProductVisibility(product.id, e.target.value)
                            }
                            className="rounded-lg border border-[#DCD0BC] px-2.5 py-1.5 text-xs font-bold"
                          >
                            {LISTING_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => handleRemoveListing(product)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#F2D8D5] px-3 py-1.5 text-xs font-bold text-[#E84848]"
                          >
                            <Trash2 size={13} />
                            Remove
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* RENTAL MONITORING */}
        {activeTab === 'rentals' && (
          <section className="mt-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-extrabold text-[#292929]">
                Rental Activity ({filteredRequests.length})
              </h2>
              <select
                value={rentalStatusFilter}
                onChange={(e) => setRentalStatusFilter(e.target.value)}
                className="rounded-xl border border-[#E2D6C3] bg-white px-3.5 py-2 text-xs font-bold"
              >
                <option value="All">All Statuses</option>
                {REQUEST_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {filteredRequests.length === 0 ? (
              <div className="rounded-3xl border border-[#EFE4D4] bg-white p-10 text-center text-sm font-bold text-[#5E5851]">
                No rental requests match this filter yet.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-[#EFE4D4] bg-white shadow-xs">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#EFE4D4] bg-[#FFF5E8] text-xs font-extrabold uppercase">
                      <th className="px-4 py-3">Request ID</th>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Lender → Renter</th>
                      <th className="px-4 py-3">Dates &amp; Amount</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4ECE0]">
                    {filteredRequests.map((req) => {
                      const product = getProductById(req.productId);
                      const lender = getUserById(req.lenderId);
                      const renter = getUserById(req.renterId);
                      return (
                        <tr key={req.id}>
                          <td className="px-4 py-3 font-mono text-xs font-bold text-[#E84848]">
                            {req.id}
                          </td>
                          <td className="px-4 py-3 font-bold text-[#292929]">
                            {product?.name || req.productId}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            {lender?.name || req.lenderId} → {renter?.name || req.renterId}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            {req.startDate} to {req.endDate} (₹{req.expectedAmount})
                          </td>
                          <td className="px-4 py-3">
                            <span className="rounded-full bg-[#FFE45C] px-2.5 py-0.5 text-xs font-extrabold">
                              {req.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* REPORTED LISTINGS */}
        {activeTab === 'reported' && (
          <section className="mt-7 space-y-4">
            <h2 className="font-display text-xl font-extrabold text-[#292929]">
              Reported Listings ({reportedProducts.length})
            </h2>
            {reportedProducts.length === 0 ? (
              <div className="rounded-3xl border border-[#EFE4D4] bg-white p-10 text-center text-sm font-bold text-[#5E5851]">
                No listings have been reported.
              </div>
            ) : (
              <div className="space-y-3">
                {reportedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F2D8D5] bg-white p-5"
                  >
                    <div>
                      <p className="font-mono text-xs font-bold text-[#E84848]">
                        {product.id} • {product.reportedCount} report(s)
                      </p>
                      <h3 className="font-display text-base font-extrabold text-[#292929]">
                        {product.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#5E5851]">
                        Latest reason: {product.lastReportReason || 'No reason provided'}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleChangeProductVisibility(product.id, 'Inactive')}
                        className="rounded-full border border-[#DCD0BC] px-4 py-2 text-xs font-bold"
                      >
                        Hide Listing
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveListing(product)}
                        className="rounded-full bg-[#E84848] px-4 py-2 text-xs font-bold text-white"
                      >
                        Remove Listing
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {/* Confirm Demo Reset Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#292929]/60 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <h3 className="font-display text-xl font-extrabold text-[#292929]">
              Reset All Demo Data?
            </h3>
            <p className="mt-2 text-sm text-[#5E5851]">
              This will restore the pre-seeded demo users and products and clear all rental requests
              and notifications stored in this browser.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="rounded-full border border-[#DCD0BC] px-5 py-2 text-xs font-bold text-[#292929]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetDemo}
                className="rounded-full bg-[#E84848] px-5 py-2 text-xs font-bold text-white"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
