import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, User } from 'lucide-react';
import { getUserById } from '../lib/usersStore';

/**
 * Marketplace product card showing image, category, price/unit,
 * location, availability window, lender name, and View Details CTA.
 */
export default function ProductCard({ product }) {
  const lender = getUserById(product.lenderId);
  const coverImage = product.images?.[0] || '/images/blog-prepare-product.jpg';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#EFE4D4] bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:border-[#292929]/30 hover:shadow-md">
      <Link to={`/products/${product.id}`} className="block aspect-16/10 overflow-hidden bg-[#FFF5E8]">
        <img
          src={coverImage}
          alt={product.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-[#FFE45C] px-3 py-0.5 text-[11px] font-extrabold text-[#292929]">
              {product.category}
            </span>
            <span className="font-display text-base font-extrabold text-[#E84848]">
              ₹{product.price}
              <span className="text-xs font-semibold text-[#5E5851]">/{product.pricingUnit}</span>
            </span>
          </div>

          <h3 className="mt-3 font-display text-lg leading-snug font-extrabold text-[#292929]">
            <Link to={`/products/${product.id}`} className="hover:text-[#E84848]">
              {product.name}
            </Link>
          </h3>

          <div className="mt-3 space-y-1.5 text-xs text-[#5E5851]">
            <p className="flex items-center gap-1.5">
              <MapPin size={14} className="shrink-0 text-[#E84848]" />
              <span className="truncate">{product.location}</span>
            </p>
            <p className="flex items-center gap-1.5">
              <Calendar size={14} className="shrink-0 text-[#292929]" />
              <span>
                Available: {product.availableFrom || 'Now'} – {product.availableUntil || 'Open'}
              </span>
            </p>
            <p className="flex items-center gap-1.5">
              <User size={14} className="shrink-0 text-[#292929]" />
              <span>Lender: {lender?.name || 'Community Lender'}</span>
            </p>
          </div>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="mt-5 inline-flex items-center justify-between rounded-xl bg-[#FFF5E8] px-4 py-2.5 text-xs font-extrabold text-[#292929] transition group-hover:bg-[#292929] group-hover:text-white"
        >
          <span>View Details</span>
          <ArrowRight size={15} />
        </Link>
      </div>
    </article>
  );
}

