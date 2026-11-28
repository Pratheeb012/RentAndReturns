import { Link } from 'react-router-dom';
import { Mail, Phone } from 'lucide-react';

const footerLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Blog', to: '/blog' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Help', to: '/help' },
];

/**
 * Global site footer containing brand information, navigation,
 * support details, and copyright notice.
 */
export default function Footer() {
  return (
    <footer className="bg-[#292929] text-white">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="grid gap-10 md:grid-cols-12 md:items-start">
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-3 text-white no-underline">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#FFE45C] font-display text-lg font-extrabold text-[#292929]">
                R↗
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-display text-lg font-extrabold tracking-tight">
                  Rent <span className="text-[#FFE45C]">&amp;</span> Return
                </span>
                <span className="mt-1 text-[11px] font-medium text-[#D5CFC5]">
                  Why Buy? Rent and Save!
                </span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#CFC8BE]">
              A community-powered C2C rental platform connecting product owners with people who need
              useful items for a short time.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-xs font-extrabold tracking-widest text-[#FFE45C] uppercase">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {footerLinks.map(({ label, to }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="text-[#E6E0D7] transition-colors hover:text-[#FFE45C]"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-display text-xs font-extrabold tracking-widest text-[#FFE45C] uppercase">
              Support
            </h3>
            <div className="mt-4 space-y-3 text-sm text-[#E6E0D7]">
              <a
                href="mailto:rentandreturn23@gmail.com"
                className="flex items-center gap-2.5 transition-colors hover:text-[#FFE45C]"
              >
                <Mail size={16} className="shrink-0 text-[#FFE45C]" />
                <span>rentandreturn23@gmail.com</span>
              </a>
              <a
                href="tel:8667272246"
                className="flex items-center gap-2.5 transition-colors hover:text-[#FFE45C]"
              >
                <Phone size={16} className="shrink-0 text-[#FFE45C]" />
                <span>86672 72246</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-[#3E3E3E] pt-6 text-xs text-[#B5AEA4] sm:flex-row sm:items-center">
          <p className="m-0">© 2026 Rent &amp; Return. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <p className="m-0">Rent Smart. Live Better.</p>
            <Link
              to="/admin"
              className="text-[#D5CFC5] underline-offset-4 transition-colors hover:text-[#FFE45C] hover:underline"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
