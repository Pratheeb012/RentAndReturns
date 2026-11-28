import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { updateUserProfile } from '../lib/usersStore';

export default function PortalProfile() {
  const { currentUser, refreshState } = useAuth();
  const [name, setName] = useState(currentUser?.name || '');
  const [mobile, setMobile] = useState(currentUser?.mobile || '');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  function handleSave(event) {
    event.preventDefault();
    setError('');
    setSaved(false);

    if (!name.trim()) {
      setError('Name is required.');
      return;
    }
    const digits = mobile.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) {
      setError('Enter a valid mobile number (8–15 digits).');
      return;
    }

    updateUserProfile(currentUser.id, { name, mobile });
    refreshState();
    setSaved(true);
  }

  return (
    <section className="max-w-2xl rounded-3xl border border-[#EFE4D4] bg-white p-6 shadow-xs sm:p-8">
      <h2 className="font-display text-xl font-extrabold text-[#292929]">Profile Settings</h2>
      <p className="mt-1 text-xs text-[#6C665F]">
        Account Role: <strong className="uppercase">{currentUser.role}</strong> • Status:{' '}
        <strong>{currentUser.accountStatus}</strong>
      </p>

      <form onSubmit={handleSave} className="mt-6 space-y-4">
        <div>
          <label className="block text-xs font-extrabold text-[#292929] uppercase">
            Full Name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm font-normal"
            />
          </label>
        </div>

        <div>
          <label className="block text-xs font-extrabold text-[#292929] uppercase">
            Mobile Number
            <input
              type="tel"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-[#FFF5E8]/35 px-4 py-3 text-sm font-normal"
            />
          </label>
        </div>

        <div>
          <label className="block text-xs font-extrabold text-[#292929] uppercase">
            Email (Read-only)
            <input
              type="email"
              value={currentUser.email}
              disabled
              className="mt-1.5 w-full rounded-xl border border-[#E2D6C3] bg-neutral-100 px-4 py-3 text-sm font-normal text-neutral-600"
            />
          </label>
        </div>

        {error && (
          <p className="rounded-xl bg-[#FFE5E5] px-4 py-2.5 text-xs font-bold text-[#A52C2C]">
            {error}
          </p>
        )}

        {saved && (
          <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900">
            <CheckCircle2 size={15} />
            Profile updated in local storage.
          </p>
        )}

        <button
          type="submit"
          className="rounded-full bg-[#292929] px-6 py-3 text-sm font-bold text-white hover:bg-[#E84848]"
        >
          Save Profile
        </button>
      </form>
    </section>
  );
}

