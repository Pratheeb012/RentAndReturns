import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Explore Rentals', to: '/explore' },
  { label: 'About', to: '/about' },
  { label: 'Blog', to: '/blog' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Help', to: '/help' },
];

/**
 * Sticky site header with Rent & Return logo, navigation links,
 * role-aware portal / notification controls, and mobile drawer.
 */
export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser, unreadCount, logout } = useAuth();
  const navigate = useNavigate();

  const portalPath = currentUser?.role === 'lender' ? '/lender' : '/renter';
  const notificationsPath =
    currentUser?.role === 'lender' ? '/lender/notifications' : '/renter/notifications';

  function handleLogout() {
    logout();
    setMobileOpen(false);
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#EFE6D8] bg-[#FFF5E8]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 text-[#292929] no-underline"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#FFE45C] font-display text-lg font-extrabold text-[#292929] shadow-xs">
            R↗
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg font-extrabold tracking-tight sm:text-xl">
              Rent <span className="text-[#E84848]">&amp;</span> Return
            </span>
            <span className="mt-1 text-[11px] font-medium text-[#6C665F]">
              Why Buy? Rent and Save!
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
          {navLinks.map(({ label, to }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `text-sm font-semibold transition-colors ${
                  isActive ? 'text-[#E84848]' : 'text-[#544F49] hover:text-[#292929]'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {currentUser ? (
            <>
              <Link
                to={notificationsPath}
                aria-label="View notifications"
                className="relative grid h-10 w-10 place-items-center rounded-full border border-[#E5DAC8] bg-white text-[#292929] transition hover:border-[#292929] hover:bg-[#FFE45C]"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#E84848] px-1 text-[10px] font-extrabold text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>

              <Link
                to={portalPath}
                className="hidden items-center gap-1.5 rounded-full bg-[#292929] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#E84848] sm:inline-flex"
              >
                <User size={14} />
                <span>{currentUser.role === 'lender' ? 'Lender Portal' : 'Renter Portal'}</span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                aria-label="Log out"
                className="hidden h-10 w-10 place-items-center rounded-full border border-[#E5DAC8] bg-white text-[#292929] transition hover:border-[#E84848] hover:text-[#E84848] sm:grid"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className="hidden items-center gap-1.5 rounded-full bg-[#292929] px-5 py-2.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#E84848] sm:inline-flex"
            >
              Login / Register
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="grid h-10 w-10 place-items-center rounded-xl border border-[#E5DAC8] bg-white text-[#292929] lg:hidden"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#EFE6D8] bg-[#FFF5E8] px-5 py-5 lg:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {navLinks.map(({ label, to }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
                    isActive
                      ? 'bg-[#FFE45C] text-[#292929]'
                      : 'text-[#292929] hover:bg-white'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}

            {currentUser ? (
              <div className="mt-2 flex flex-col gap-2 border-t border-[#E5DAC8] pt-3">
                <Link
                  to={portalPath}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full bg-[#292929] px-5 py-3 text-center text-sm font-bold text-white"
                >
                  Open {currentUser.role === 'lender' ? 'Lender' : 'Renter'} Portal
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-full border border-[#DCD0BC] bg-white px-5 py-2.5 text-sm font-bold text-[#E84848]"
                >
                  Log Out ({currentUser.name})
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="mt-2 rounded-full bg-[#292929] px-5 py-3 text-center text-sm font-bold text-white"
              >
                Login / Register
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
