import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  ClipboardList,
  Compass,
  History,
  LayoutDashboard,
  PackageCheck,
  User,
  X,
} from 'lucide-react';
import PortalShell from '../components/PortalShell';
import PortalNotifications from '../components/PortalNotifications';
import PortalProfile from '../components/PortalProfile';
import { useAuth } from '../context/AuthContext';
import { getProductById } from '../lib/productsStore';
import {
  cancelRentalRequest,
  completeRentalRequest,
  getRequestsForRenter,
} from '../lib/requestsStore';
import { getUserById } from '../lib/usersStore';

const RENTER_NAV = [
  { to: '/renter', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/explore', label: 'Explore Products', icon: Compass },
  { to: '/renter/requests', label: 'My Rental Requests', icon: ClipboardList },
  { to: '/renter/active', label: 'Active Rentals', icon: PackageCheck },
  { to: '/renter/history', label: 'Rental History', icon: History },
  { to: '/renter/notifications', label: 'Notifications', icon: Bell, showBadge: true },
  { to: '/renter/profile', label: 'Profile', icon: User },
];

export default function RenterPortal({ view = 'dashboard' }) {
  const { currentUser, refreshState } = useAuth();
  const [tick, setTick] = useState(0);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // eslint-disable-next-line no-unused-vars
  const _refreshDep = tick;
  const myRequests = currentUser ? getRequestsForRenter(currentUser.id) : [];

  const stats = {
    total: myRequests.length,
    pending: myRequests.filter((r) => r.status === 'Pending').length,
    accepted: myRequests.filter((r) => r.status === 'Accepted').length,
    active: myRequests.filter((r) => r.status === 'Accepted').length,
    completed: myRequests.filter((r) => r.status === 'Completed').length,
  };

  const activeRentals = myRequests.filter((r) => r.status === 'Accepted');
  const historyRentals = myRequests.filter((r) =>
    ['Completed', 'Cancelled', 'Rejected'].includes(r.status)
  );

  function bump() {
    setTick((t) => t + 1);
    refreshState();
  }

  function handleCancel(reqId) {
    setErrorMsg('');
    try {
      cancelRentalRequest(reqId, currentUser.id);
      setNotice(`Cancelled request ${reqId}. Lender has been notified.`);
      bump();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  function handleComplete(reqId) {
    setErrorMsg('');
    try {
      completeRentalRequest(reqId, currentUser.id);
      setNotice(`Rental ${reqId} marked completed & returned.`);
      bump();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  return (
    <PortalShell
      role="renter"
      title={currentUser ? `Welcome, ${currentUser.name}` : 'Renter Portal'}
      subtitle="Browse products, track rental requests, and manage your active rentals."
      navItems={RENTER_NAV}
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
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ['Total Requests', stats.total],
              ['Pending Requests', stats.pending],
              ['Accepted Requests', stats.accepted],
              ['Active Rentals', stats.active],
              ['Completed Rentals', stats.completed],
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
              to="/explore"
              className="inline-flex items-center gap-2 rounded-full bg-[#E84848] px-6 py-3 text-sm font-bold text-white hover:bg-[#d43c3c]"
            >
              <Compass size={16} />
              Explore Available Products
            </Link>
            <Link
              to="/renter/requests"
              className="inline-flex items-center gap-2 rounded-full bg-[#292929] px-6 py-3 text-sm font-bold text-white"
            >
              View My Requests ({stats.total})
            </Link>
          </div>
        </div>
      )}

      {view === 'requests' && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-extrabold text-[#292929]">My Rental Requests</h2>
          {myRequests.length === 0 ? (
            <div className="rounded-3xl border border-[#EFE4D4] bg-white p-10 text-center">
              <p className="text-sm font-bold text-[#292929]">
                You haven&apos;t sent any rental requests yet.
              </p>
              <Link
                to="/explore"
                className="mt-4 inline-block rounded-full bg-[#FFE45C] px-5 py-2.5 text-xs font-bold text-[#292929]"
              >
                Explore Rentals
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {myRequests.map((req) => {
                const product = getProductById(req.productId);
                const lender = getUserById(req.lenderId);
                return (
                  <div
                    key={req.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EFE4D4] bg-white p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-mono text-xs font-bold text-[#E84848]">{req.id}</p>
                      <h3 className="mt-1 font-display text-lg font-extrabold text-[#292929]">
                        <Link to={`/products/${req.productId}`} className="hover:text-[#E84848]">
                          {product?.name || req.productId}
                        </Link>
                      </h3>
                      <p className="mt-1 text-xs text-[#5E5851]">
                        Lender: <strong>{lender?.name || 'Community Lender'}</strong> •{' '}
                        {req.startDate} to {req.endDate} ({req.duration}) • Amount:{' '}
                        <strong>₹{req.expectedAmount}</strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-full bg-[#FFE45C] px-3 py-1 text-xs font-extrabold text-[#292929]">
                        {req.status}
                      </span>
                      {req.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => handleCancel(req.id)}
                          className="rounded-full border border-[#F2D8D5] px-3.5 py-1.5 text-xs font-bold text-[#E84848] hover:bg-[#FFE5E5]"
                        >
                          Cancel Request
                        </button>
                      )}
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
              No active rentals right now.
            </div>
          ) : (
            <div className="space-y-3">
              {activeRentals.map((req) => {
                const product = getProductById(req.productId);
                const lender = getUserById(req.lenderId);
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
                        Lender: <strong>{lender?.name}</strong> • {req.startDate} to {req.endDate}{' '}
                        • ₹{req.expectedAmount}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleComplete(req.id)}
                      className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#292929] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#E84848] sm:self-auto"
                    >
                      <CheckCircle2 size={15} />
                      Mark Returned &amp; Completed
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
                const lender = getUserById(req.lenderId);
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
                        Lender: {lender?.name} • {req.startDate} to {req.endDate} • ₹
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

      {view === 'notifications' && <PortalNotifications role="renter" />}
      {view === 'profile' && <PortalProfile />}
    </PortalShell>
  );
}

