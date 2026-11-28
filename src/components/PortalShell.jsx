import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function PortalShell({
  role,
  title,
  subtitle,
  navItems,
  children,
}) {
  const { currentUser, unreadCount } = useAuth();
  const location = useLocation();

  if (!currentUser || currentUser.role !== role) {
    const roleLabel = role === 'lender' ? 'Lender' : 'Renter';
    return (
      <main className="bg-[#FFF5E8]/55 py-16">
        <div className="mx-auto max-w-xl px-5 sm:px-8">
          <div className="rounded-3xl border border-[#EFE4D4] bg-white p-8 text-center shadow-xs">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#FFE45C] text-[#292929]">
              <Lock size={22} />
            </span>
            <h1 className="mt-5 font-display text-2xl font-extrabold text-[#292929]">
              {roleLabel} Portal Access
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#5E5851]">
              {!currentUser
                ? `Sign in or register as a ${roleLabel} to access your dashboard and tools.`
                : `You are currently signed in as a ${currentUser.role}. Switch to a ${roleLabel} account to view this portal.`}
            </p>
            <Link
              to={`/auth?role=${role}&redirect=${encodeURIComponent(location.pathname)}`}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#E84848] px-6 py-3 text-sm font-bold text-white hover:bg-[#d43c3c]"
            >
              Sign In / Register as {roleLabel}
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-[#FFF5E8]/45 py-8 sm:py-10">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Portal Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#EDE1CE] pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="inline-block rounded-full bg-[#FFE45C] px-3 py-0.5 text-[11px] font-extrabold tracking-wider text-[#292929] uppercase">
              {role === 'lender' ? 'Lender Portal' : 'Renter Portal'}
            </span>
            <h1 className="mt-2 font-display text-2xl font-extrabold text-[#292929] sm:text-3xl">
              {title}
            </h1>
            {subtitle && <p className="mt-1 text-sm text-[#5E5851]">{subtitle}</p>}
          </div>

          <div className="text-xs font-semibold text-[#5E5851]">
            Signed in as <strong className="text-[#292929]">{currentUser.name}</strong>
          </div>
        </div>

        {/* Portal Navigation Tabs */}
        <nav
          className="mt-5 flex flex-wrap gap-2"
          aria-label={`${role} portal navigation`}
        >
          {navItems.map(({ to, label, icon: Icon, end, showBadge }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  isActive
                    ? 'bg-[#292929] text-white'
                    : 'border border-[#E5D7BF] bg-white text-[#57524C] hover:border-[#292929] hover:text-[#292929]'
                }`
              }
            >
              {Icon && <Icon size={15} />}
              <span>{label}</span>
              {showBadge && unreadCount > 0 && (
                <span className="rounded-full bg-[#E84848] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-7">{children}</div>
      </div>
    </main>
  );
}

