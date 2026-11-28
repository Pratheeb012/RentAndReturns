import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, KeyRound, ShieldAlert, UserCheck, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SEED_USERS } from '../lib/usersStore';

export default function Auth() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const initialRole = searchParams.get('role') === 'lender' ? 'lender' : 'renter';
  const redirectTarget = searchParams.get('redirect') || '';

  const [mode, setMode] = useState(initialMode);
  const [role, setRole] = useState(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const { currentUser, register, login, loginDemoById, logout } = useAuth();
  const navigate = useNavigate();

  function redirectAfterAuth(userRole) {
    if (redirectTarget) {
      navigate(redirectTarget);
      return;
    }
    navigate(userRole === 'lender' ? '/lender' : '/renter');
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!password || password.length < 4) {
      setError('Please enter a demonstration password (at least 4 characters).');
      return;
    }

    if (mode === 'register') {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      const digits = mobile.replace(/\D/g, '');
      if (digits.length < 8 || digits.length > 15) {
        setError('Please enter a valid mobile number (8–15 digits).');
        return;
      }
      try {
        const user = register({ name, email, mobile, role });
        redirectAfterAuth(user.role);
      } catch (err) {
        setError(err.message);
      }
      return;
    }

    try {
      const user = login({ email, role });
      redirectAfterAuth(user.role);
    } catch (err) {
      setError(err.message);
    }
  }

  function handleDemoLogin(userId) {
    setError('');
    try {
      const user = loginDemoById(userId);
      redirectAfterAuth(user.role);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="bg-[#FFF5E8]/55 py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#EADBC4] bg-[#FFF5E8] p-4 text-xs leading-relaxed text-[#57524C] sm:text-sm">
          <ShieldAlert size={18} className="mt-0.5 shrink-0 text-[#E84848]" />
          <span>
            <strong>Frontend Demo Authentication:</strong> Accounts and sessions are simulated in{' '}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs">localStorage</code> for
            demonstration. Passwords are never stored, and this prototype is not production-secure.
          </span>
        </div>

        {currentUser && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5D7BF] bg-white p-5 shadow-xs">
            <div>
              <p className="text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                Currently Signed In
              </p>
              <p className="mt-1 font-display text-lg font-extrabold text-[#292929]">
                {currentUser.name}{' '}
                <span className="ml-2 rounded-full bg-[#FFE45C] px-2.5 py-0.5 text-xs font-extrabold uppercase">
                  {currentUser.role}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => redirectAfterAuth(currentUser.role)}
                className="rounded-full bg-[#292929] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#E84848]"
              >
                Go to {currentUser.role === 'lender' ? 'Lender' : 'Renter'} Portal
              </button>
              <button
                type="button"
                onClick={logout}
                className="rounded-full border border-[#DCD0BC] bg-white px-4 py-2.5 text-xs font-bold text-[#292929] hover:bg-[#FFF5E8]"
              >
                Log Out
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Login / Register Card */}
          <div className="rounded-3xl border border-[#EFE4D4] bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
            <div className="flex gap-2 rounded-2xl bg-[#FFF5E8] p-1.5">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
                  mode === 'login' ? 'bg-[#292929] text-white' : 'text-[#5E5851] hover:text-[#292929]'
                }`}
              >
                <KeyRound size={15} />
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
                  mode === 'register'
                    ? 'bg-[#292929] text-white'
                    : 'text-[#5E5851] hover:text-[#292929]'
                }`}
              >
                <UserPlus size={15} />
                Register
              </button>
            </div>

            <h1 className="mt-6 font-display text-2xl font-extrabold text-[#292929] sm:text-3xl">
              {mode === 'login' ? 'Sign in to your portal' : 'Create a demo account'}
            </h1>
            <p className="mt-1.5 text-sm text-[#5E5851]">
              Choose your role as a <strong>Lender</strong> (list items) or{' '}
              <strong>Renter</strong> (request rentals).
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              {/* Role selector */}
              <div>
                <span className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase">
                  Select Role
                </span>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  {[
                    { id: 'lender', title: 'Lender', desc: 'List & manage products' },
                    { id: 'renter', title: 'Renter', desc: 'Browse & request items' },
                  ].map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setRole(option.id)}
                      aria-pressed={role === option.id}
                      className={`rounded-2xl border p-3.5 text-left transition ${
                        role === option.id
                          ? 'border-[#292929] bg-[#FFE45C]/45'
                          : 'border-[#E2D6C3] bg-[#FFF5E8]/40 hover:border-[#292929]/40'
                      }`}
                    >
                      <p className="font-display text-sm font-extrabold text-[#292929]">
                        {option.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#5E5851]">{option.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {mode === 'register' && (
                <>
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Full Name <span className="text-[#E84848]">*</span>
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm focus:border-[#292929] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-mobile"
                      className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                    >
                      Mobile Number <span className="text-[#E84848]">*</span>
                    </label>
                    <input
                      id="auth-mobile"
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="e.g. 98765 43210"
                      className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm focus:border-[#292929] focus:bg-white focus:outline-none"
                    />
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                >
                  Email <span className="text-[#E84848]">*</span>
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm focus:border-[#292929] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-extrabold tracking-wide text-[#292929] uppercase"
                >
                  Password (Demo Only) <span className="text-[#E84848]">*</span>
                </label>
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 4 characters"
                  className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm focus:border-[#292929] focus:bg-white focus:outline-none"
                />
              </div>

              {error && (
                <p className="rounded-xl bg-[#FFE5E5] px-4 py-3 text-xs font-bold text-[#A52C2C]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E84848] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#d43c3c]"
              >
                {mode === 'login' ? 'Sign In' : 'Create Demo Account'}
                <ArrowRight size={16} />
              </button>
            </form>
          </div>

          {/* 1-Click Demo Accounts */}
          <div className="rounded-3xl border border-[#EFE4D4] bg-white p-6 shadow-xs sm:p-8 lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FFE45C] px-3 py-1 text-xs font-extrabold text-[#292929]">
              <UserCheck size={14} />
              Quick Demo Access
            </div>
            <h2 className="mt-4 font-display text-xl font-extrabold text-[#292929]">
              Try a pre-seeded account
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#5E5851]">
              Switch between Lender and Renter accounts in one click to test listings, rental
              requests, and notifications.
            </p>

            <div className="mt-5 space-y-3">
              {SEED_USERS.map((demo) => (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => handleDemoLogin(demo.id)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#EFE4D4] bg-[#FFF5E8]/60 p-4 text-left transition hover:border-[#292929] hover:bg-[#FFE45C]/30"
                >
                  <div>
                    <p className="font-display text-sm font-extrabold text-[#292929]">
                      {demo.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#5E5851]">{demo.email}</p>
                    <span className="mt-2 inline-block rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#E84848] uppercase">
                      {demo.role}
                    </span>
                  </div>
                  <ArrowRight size={16} className="shrink-0 text-[#292929]" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

