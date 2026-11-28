import { ArrowRight, Camera, CarFront, Handshake, Shirt } from 'lucide-react';

/**
 * Homepage Hero section featuring the core headline, C2C value proposition,
 * primary actions, and an everyday product-sharing visual showcase.
 */
export default function Hero({ onListProduct }) {
  return (
    <section className="relative overflow-hidden bg-[#FFF5E8]">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#EADBC4] bg-white px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#292929]">
            <span className="h-2 w-2 rounded-full bg-[#E84848]" />
            Community-Powered C2C Rentals
          </span>

          <h1 className="mt-5 font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-[#292929] sm:text-5xl lg:text-6xl">
            Rent Smart. <span className="text-[#E84848]">Live Better.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#57524C] sm:text-lg">
            Need it for a while? Rent it. Own something useful? Share it. Connect with people,
            save money and make more of what you already have.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#categories"
              className="inline-flex items-center gap-2 rounded-full bg-[#E84848] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#d43c3c]"
            >
              Explore Rentals
              <ArrowRight size={17} />
            </a>

            <button
              type="button"
              onClick={onListProduct}
              className="inline-flex items-center gap-2 rounded-full border border-[#292929]/20 bg-white px-6 py-3.5 text-sm font-bold text-[#292929] shadow-xs transition hover:-translate-y-0.5 hover:border-[#292929] hover:bg-[#FFE45C]"
            >
              List Your Product
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-[#6C665F]">
            <span className="inline-flex items-center gap-1.5">
              <Handshake size={15} className="text-[#E84848]" />
              People-to-people sharing
            </span>
            <span>•</span>
            <span>Pay only for the time you need</span>
            <span>•</span>
            <span>Better use of idle items</span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative mx-auto max-w-lg rounded-3xl border border-[#F0E1C8] bg-[#FFE45C] p-6 shadow-md sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full bg-[#292929] px-3.5 py-1 text-[11px] font-bold tracking-wide text-[#FFE45C] uppercase">
                Share More • Buy Less
              </span>
              <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[#292929]">
                Everyday Essentials
              </span>
            </div>

            {/* Custom editorial illustration of two community members sharing everyday products */}
            <div className="mt-5 rounded-2xl bg-white p-5 shadow-sm">
              <svg
                viewBox="0 0 420 210"
                className="h-auto w-full"
                role="img"
                aria-label="Illustration of two people sharing everyday items across the community"
              >
                <rect x="0" y="0" width="420" height="210" rx="16" fill="#FFF5E8" />
                <circle cx="210" cy="105" r="74" fill="#FFE45C" opacity="0.55" />

                {/* Left person (Owner sharing an item) */}
                <circle cx="102" cy="76" r="22" fill="#292929" />
                <circle cx="102" cy="79" r="15" fill="#F2C7A5" />
                <path d="M68 164 C68 126, 136 126, 136 164 Z" fill="#292929" />
                <rect x="122" y="114" width="42" height="14" rx="7" fill="#292929" />

                {/* Right person (Renter receiving an item) */}
                <circle cx="318" cy="76" r="22" fill="#E84848" />
                <circle cx="318" cy="79" r="15" fill="#E8B490" />
                <path d="M284 164 C284 126, 352 126, 352 164 Z" fill="#E84848" />
                <rect x="256" y="114" width="42" height="14" rx="7" fill="#E84848" />

                {/* Shared package / product exchange in the middle */}
                <rect
                  x="174"
                  y="74"
                  width="72"
                  height="64"
                  rx="14"
                  fill="#FFFFFF"
                  stroke="#292929"
                  strokeWidth="3"
                />
                <rect x="188" y="88" width="44" height="24" rx="6" fill="#FFE45C" />
                <circle cx="210" cy="100" r="6" fill="#292929" />
                <path
                  d="M192 123 H228"
                  stroke="#E84848"
                  strokeWidth="4"
                  strokeLinecap="round"
                />

                {/* Exchange arrows */}
                <path
                  d="M158 54 C190 36, 230 36, 262 54"
                  fill="none"
                  stroke="#292929"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M254 46 L264 55 L251 58"
                  fill="none"
                  stroke="#292929"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M262 158 C230 176, 190 176, 158 158"
                  fill="none"
                  stroke="#E84848"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M166 166 L156 157 L169 154"
                  fill="none"
                  stroke="#E84848"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                <text
                  x="102"
                  y="188"
                  textAnchor="middle"
                  fill="#292929"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="DM Sans, sans-serif"
                >
                  OWNER SHARES
                </text>
                <text
                  x="318"
                  y="188"
                  textAnchor="middle"
                  fill="#E84848"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="DM Sans, sans-serif"
                >
                  RENTER SAVES
                </text>
              </svg>
            </div>

            {/* Three verified category mini-cards */}
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-white p-3 shadow-xs">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF5E8] text-[#292929]">
                  <CarFront size={17} />
                </span>
                <p className="mt-2 text-xs font-bold text-[#292929]">Vehicles</p>
                <p className="text-[11px] text-[#6C665F]">Weekend rides</p>
              </div>
              <div className="rounded-xl bg-white p-3 shadow-xs">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF5E8] text-[#E84848]">
                  <Camera size={17} />
                </span>
                <p className="mt-2 text-xs font-bold text-[#292929]">Electronics</p>
                <p className="text-[11px] text-[#6C665F]">Cameras &amp; gear</p>
              </div>
              <div className="rounded-xl bg-white p-3 shadow-xs">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF5E8] text-[#292929]">
                  <Shirt size={17} />
                </span>
                <p className="mt-2 text-xs font-bold text-[#292929]">Fashion</p>
                <p className="text-[11px] text-[#6C665F]">Event outfits</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

