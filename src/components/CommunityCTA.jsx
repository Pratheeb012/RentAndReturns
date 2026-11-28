import { ArrowRight } from 'lucide-react';

/**
 * Community call-to-action banner inviting visitors to either list a product
 * or find a rental.
 */
export default function CommunityCTA({ onListProduct, onFindRental }) {
  return (
    <section className="bg-white py-16 sm:py-20" aria-labelledby="community-cta-heading">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 rounded-3xl bg-[#FFE45C] p-8 shadow-sm sm:p-12 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <p className="text-xs font-extrabold tracking-[0.14em] text-[#E84848] uppercase">
              Join Rent &amp; Return
            </p>
            <h2
              id="community-cta-heading"
              className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#292929] sm:text-4xl"
            >
              Share Today. Save Tomorrow.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#433E38]">
              Whether you own something sitting idle or only need an item for a few days, be part
              of a smarter way to share.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={onListProduct}
              className="inline-flex items-center gap-2 rounded-full bg-[#292929] px-6 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#1f1f1f]"
            >
              List a Product
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              onClick={onFindRental}
              className="inline-flex items-center gap-2 rounded-full bg-[#E84848] px-6 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#d43c3c]"
            >
              Find a Rental
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

