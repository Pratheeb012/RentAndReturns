import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  MessageSquareText,
  PackageCheck,
  Recycle,
  Repeat,
  Users,
  Wallet,
} from 'lucide-react';
import HowItWorks from '../components/HowItWorks';
import CommunityCTA from '../components/CommunityCTA';

const coreValues = [
  {
    title: 'Community-powered.',
    description:
      'Built on everyday people sharing useful items with neighbours and fellow community members.',
    icon: Users,
  },
  {
    title: 'Affordable access.',
    description:
      'Use quality products for the days or weeks you need them without paying the full retail price.',
    icon: Wallet,
  },
  {
    title: 'Better product utilisation.',
    description:
      'Keep well-maintained vehicles, gadgets, and occasion items active instead of sitting idle in storage.',
    icon: Recycle,
  },
  {
    title: 'Clear communication.',
    description:
      'Agree transparently on item condition, pricing, rental duration, and return expectations upfront.',
    icon: MessageSquareText,
  },
];

export default function About() {
  const navigate = useNavigate();

  function handleCtaAction(role) {
    navigate(role === 'owner' ? '/lender/add-product' : '/explore');
  }

  return (
    <main>
      {/* Page Hero */}
      <section className="bg-[#FFF5E8] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-3xl">
            <p className="eyebrow">About Rent &amp; Return</p>
            <h1 className="font-display text-4xl leading-[1.08] font-extrabold tracking-tight text-[#292929] sm:text-5xl">
              A Simple Idea. <span className="text-[#E84848]">A Smarter Way to Use Things.</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#57524C] sm:text-lg">
              Rent &amp; Return started with a simple question: why buy something for a short-term
              need when someone nearby may already own it?
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#EFE1C8] bg-white p-6 shadow-xs">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFE45C] text-[#292929]">
                <Repeat size={20} />
              </span>
              <h2 className="mt-4 font-display text-lg font-extrabold text-[#292929]">
                Customer-to-Customer
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5E5851]">
                A direct sharing model connecting product owners with people who need items temporarily.
              </p>
            </div>

            <div className="rounded-2xl border border-[#EFE1C8] bg-white p-6 shadow-xs">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFE5E5] text-[#E84848]">
                <PackageCheck size={20} />
              </span>
              <h2 className="mt-4 font-display text-lg font-extrabold text-[#292929]">
                Less Idle Clutter
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5E5851]">
                Owners put underused items to good use rather than leaving them packed away at home.
              </p>
            </div>

            <div className="rounded-2xl border border-[#EFE1C8] bg-white p-6 shadow-xs">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF5E8] text-[#292929]">
                <Wallet size={20} />
              </span>
              <h2 className="mt-4 font-display text-lg font-extrabold text-[#292929]">
                Access Over Ownership
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5E5851]">
                Renters enjoy practical access for short-term needs without the expense of buying new.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="bg-white py-16 sm:py-20" aria-labelledby="about-story-heading">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <p className="eyebrow">Our Story</p>
            <h2
              id="about-story-heading"
              className="font-display text-3xl font-extrabold tracking-tight text-[#292929] sm:text-4xl"
            >
              Bridging unused products and temporary needs.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#57524C]">
              Many households have useful items—a camera used twice a year, a bike parked during the
              week, or occasion wear worn once and stored away. At the same time, someone else nearby
              often needs that exact item for a weekend trip, project, or special event.
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#57524C]">
              Rent &amp; Return brings both sides together through a customer-to-customer rental
              community. Owners can share products they already look after, and renters can access
              what they need for a set period without committing to full ownership.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-[#EFE4D4] bg-[#FFF5E8] p-7 sm:p-9">
              <p className="text-xs font-extrabold tracking-[0.14em] text-[#E84848] uppercase">
                The C2C Rental Idea
              </p>
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl bg-white p-5 shadow-xs">
                  <p className="font-display text-base font-extrabold text-[#292929]">
                    For Product Owners
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5E5851]">
                    Make better use of products sitting idle. Share product details, condition, and
                    availability, and connect with people who value short-term use.
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-5 shadow-xs">
                  <p className="font-display text-base font-extrabold text-[#292929]">
                    For Renters
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5E5851]">
                    Access vehicles, gadgets, and occasion essentials without buying outright—saving
                    money, storage space, and maintenance worries.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Rent & Return */}
      <section className="border-t border-[#EFE6D8] bg-[#FFF5E8]/45 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow">Why Rent &amp; Return?</p>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#292929] sm:text-4xl">
              Practical benefits for both owners and renters.
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-[#EFE1C6] bg-white p-7 shadow-xs sm:p-8">
              <span className="inline-block rounded-full bg-[#FFE45C] px-3.5 py-1 text-xs font-extrabold text-[#292929] uppercase">
                Better Utilisation for Owners
              </span>
              <ul className="mt-6 space-y-3.5 text-sm leading-relaxed text-[#57524C] sm:text-base">
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#E84848]" />
                  <span>Turn products that sit unused most of the year into helpful rentals.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#E84848]" />
                  <span>Set clear availability and expected rental terms before confirming.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#E84848]" />
                  <span>Receive your product back cleanly once the agreed rental period ends.</span>
                </li>
              </ul>
            </div>

            <div className="rounded-3xl border border-[#F2D8D5] bg-white p-7 shadow-xs sm:p-8">
              <span className="inline-block rounded-full bg-[#FFE5E5] px-3.5 py-1 text-xs font-extrabold text-[#E84848] uppercase">
                Smarter Access for Renters
              </span>
              <ul className="mt-6 space-y-3.5 text-sm leading-relaxed text-[#57524C] sm:text-base">
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#292929]" />
                  <span>Borrow items for a day, weekend, or short project without buying new.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#292929]" />
                  <span>Save money on occasional-use vehicles, electronics, and fashion pieces.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#292929]" />
                  <span>Confirm pricing, condition, and handoff details transparently upfront.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <HowItWorks />

      {/* Our Values */}
      <section className="bg-[#292929] py-16 text-white sm:py-20" aria-labelledby="about-values-heading">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold tracking-[0.14em] text-[#FFE45C] uppercase">
              Our Values
            </p>
            <h2
              id="about-values-heading"
              className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
            >
              Principles that guide every exchange.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {coreValues.map(({ title, description, icon: Icon }) => (
              <div
                key={title}
                className="rounded-2xl border border-[#3C3C3C] bg-[#323232] p-6"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFE45C] text-[#292929]">
                  <Icon size={21} />
                </span>
                <h3 className="mt-5 font-display text-lg font-extrabold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#CFC8BE]">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Community CTA */}
      <CommunityCTA
        onListProduct={() => handleCtaAction('owner')}
        onFindRental={() => handleCtaAction('buyer')}
      />
    </main>
  );
}

