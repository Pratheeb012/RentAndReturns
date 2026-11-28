import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CarFront,
  ChevronDown,
  Laptop,
  Mail,
  PackagePlus,
  Phone,
  SearchCheck,
  Shirt,
  Sparkles,
} from 'lucide-react';
import Hero from '../components/Hero';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import ValueHighlights from '../components/ValueHighlights';
import HowItWorks from '../components/HowItWorks';
import CommunityCTA from '../components/CommunityCTA';
import { getPublishedProducts } from '../lib/productsStore';

const categories = [
  {
    title: 'Vehicles',
    description:
      'Cars, bikes, and scooters shared by local owners for short commutes, errands, or weekend plans.',
    examples: ['Cars', 'Bikes', 'Scooters'],
    icon: CarFront,
  },
  {
    title: 'Electronics & Gadgets',
    description:
      'Cameras, laptops, and practical tech for projects, travel, events, and temporary work needs.',
    examples: ['Cameras', 'Laptops', 'Audio Gear'],
    icon: Laptop,
  },
  {
    title: 'Fashion & Cosmetics',
    description:
      'Occasion outfits, accessories, and styling essentials you want for a moment without buying new.',
    examples: ['Occasion Wear', 'Accessories', 'Styling Kits'],
    icon: Shirt,
  },
];

const faqPreviewItems = [
  {
    question: 'What is Rent & Return?',
    answer:
      'Rent & Return is a direct peer-to-peer (C2C) rental marketplace connecting lenders who own useful products with renters who need them temporarily.',
  },
  {
    question: 'How can I list my product as a Lender?',
    answer:
      'Register or sign in as a Lender, add your product details, rental price, availability dates, and photos, and publish directly to the marketplace.',
  },
  {
    question: 'How do I request a product as a Renter?',
    answer:
      'Browse Explore Rentals, open any product, pick your start and end dates, and send a rental request directly to the lender.',
  },
];

export default function Home() {
  const navigate = useNavigate();
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const featuredProducts = getPublishedProducts().slice(0, 3);

  function goToLenderEntry() {
    navigate('/lender/add-product');
  }

  function goToExplore(categoryTitle = null) {
    if (categoryTitle) {
      navigate(`/explore?category=${encodeURIComponent(categoryTitle)}`);
      return;
    }
    navigate('/explore');
  }

  return (
    <main>
      {/* Hero Section */}
      <Hero onListProduct={goToLenderEntry} />

      {/* Explore Categories */}
      <section id="categories" className="bg-white py-16 sm:py-20" aria-labelledby="categories-heading">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Explore Categories</p>
              <h2
                id="categories-heading"
                className="font-display text-3xl font-extrabold tracking-tight text-[#292929] sm:text-4xl"
              >
                Find what you need. <span className="text-[#E84848]">Skip buying what you don&apos;t.</span>
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#5E5851] sm:text-base">
              Browse our approved marketplace categories for short-term access without long-term clutter.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {categories.map((category) => (
              <CategoryCard
                key={category.title}
                title={category.title}
                description={category.description}
                examples={category.examples}
                icon={category.icon}
                onSelect={(title) => goToExplore(title)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Explore Rentals Live Preview */}
      <section className="border-t border-[#EFE6D8] bg-[#FFF5E8]/40 py-16 sm:py-20" aria-labelledby="explore-preview-heading">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Explore Rentals</p>
              <h2
                id="explore-preview-heading"
                className="font-display text-3xl font-extrabold tracking-tight text-[#292929] sm:text-4xl"
              >
                Available from community lenders.
              </h2>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 self-start rounded-full bg-[#292929] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#E84848] md:self-auto"
            >
              Browse All Rentals
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Lender and Renter Two-Way Journeys */}
      <section
        id="owner-buyer"
        className="bg-[#FFF5E8]/75 py-16 sm:py-20"
        aria-labelledby="owner-buyer-heading"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow">Choose Your Role</p>
            <h2
              id="owner-buyer-heading"
              className="font-display text-3xl font-extrabold tracking-tight text-[#292929] sm:text-4xl"
            >
              What brings you here today?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#5E5851]">
              Rent &amp; Return connects Lenders and Renters directly—no middleman matching needed.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {/* Lender Card */}
            <div className="flex flex-col justify-between rounded-3xl border border-[#EFE1C6] bg-[#FFF5E8] p-7 shadow-sm sm:p-9">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="rounded-full bg-[#FFE45C] px-3.5 py-1 text-xs font-extrabold tracking-wide text-[#292929] uppercase">
                    For Lenders
                  </span>
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-[#292929] shadow-xs">
                    <PackagePlus size={22} />
                  </span>
                </div>
                <h3 className="mt-6 font-display text-2xl font-extrabold text-[#292929] sm:text-3xl">
                  Have something to rent?
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#57524C] sm:text-base">
                  List your product as a Lender, set your own pricing and dates, and accept or
                  decline rental requests directly.
                </p>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={goToLenderEntry}
                  className="inline-flex items-center gap-2 rounded-full bg-[#292929] px-6 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#1e1e1e]"
                >
                  List Your Product as a Lender
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>

            {/* Renter Card */}
            <div className="flex flex-col justify-between rounded-3xl border border-[#F2D8D5] bg-white p-7 shadow-sm sm:p-9">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="rounded-full bg-[#FFE5E5] px-3.5 py-1 text-xs font-extrabold tracking-wide text-[#E84848] uppercase">
                    For Renters
                  </span>
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#FFF5E8] text-[#E84848]">
                    <SearchCheck size={22} />
                  </span>
                </div>
                <h3 className="mt-6 font-display text-2xl font-extrabold text-[#292929] sm:text-3xl">
                  Need something temporarily?
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#57524C] sm:text-base">
                  Explore available products as a Renter, check live availability, and send a
                  rental request directly to the lender.
                </p>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => goToExplore()}
                  className="inline-flex items-center gap-2 rounded-full bg-[#E84848] px-6 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#d43c3c]"
                >
                  Explore Available Products
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="bg-white py-16 sm:py-20" aria-labelledby="our-story-heading">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-[#FFE45C] p-8 shadow-sm sm:p-10">
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#292929]">
                <Sparkles size={14} className="text-[#E84848]" />
                Why Buy? Rent &amp; Save!
              </div>
              <p className="mt-6 font-display text-2xl leading-snug font-extrabold text-[#292929]">
                Useful products deserve more than gathering dust in storage.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white p-4">
                  <p className="font-display text-xl font-extrabold text-[#E84848]">C2C</p>
                  <p className="mt-1 text-xs font-medium text-[#5E5851]">
                    Direct peer-to-peer rentals
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-4">
                  <p className="font-display text-xl font-extrabold text-[#292929]">Smart</p>
                  <p className="mt-1 text-xs font-medium text-[#5E5851]">
                    Pay only for what you use
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="eyebrow">Our Story</p>
            <h2
              id="our-story-heading"
              className="font-display text-3xl font-extrabold tracking-tight text-[#292929] sm:text-4xl"
            >
              A Simple Idea. <span className="text-[#E84848]">A Smarter Solution.</span>
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#57524C]">
              Every day, people buy items they only end up using once or twice—while someone nearby
              already owns that exact product and barely uses it. Rent &amp; Return bridges that gap
              through a direct peer-to-peer rental marketplace.
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#57524C]">
              Lenders unlock value from products they already maintain, and renters gain flexible,
              affordable access without the cost or clutter of ownership.
            </p>
            <Link
              to="/about"
              className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-[#E84848] transition hover:gap-3"
            >
              Read more about our story
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <ValueHighlights />
      <HowItWorks />

      <CommunityCTA
        onListProduct={goToLenderEntry}
        onFindRental={() => goToExplore()}
      />

      {/* FAQ Preview */}
      <section
        id="faq-preview"
        className="border-t border-[#EFE6D8] bg-[#FFF5E8]/55 py-16 sm:py-20"
        aria-labelledby="faq-preview-heading"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">FAQ Preview</p>
              <h2
                id="faq-preview-heading"
                className="font-display text-3xl font-extrabold tracking-tight text-[#292929] sm:text-4xl"
              >
                Common questions, answered clearly.
              </h2>
            </div>

            <Link
              to="/faq"
              className="inline-flex items-center gap-2 self-start rounded-full border border-[#292929]/20 bg-white px-5 py-2.5 text-sm font-bold text-[#292929] transition hover:border-[#292929] hover:bg-[#FFE45C] md:self-auto"
            >
              View All FAQs
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="mt-10 space-y-3.5">
            {faqPreviewItems.map((item, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={item.question}
                  className="overflow-hidden rounded-2xl border border-[#EDE1CE] bg-white shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : index)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="font-display text-base font-extrabold text-[#292929] sm:text-lg">
                      {item.question}
                    </span>
                    <ChevronDown
                      size={20}
                      className={`shrink-0 text-[#E84848] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#F4ECE0] px-6 py-4 text-sm leading-relaxed text-[#57524C] sm:text-base">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="bg-white py-16 sm:py-20" aria-labelledby="contact-heading">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid gap-8 rounded-3xl border border-[#EFE4D4] bg-[#FFF5E8] p-8 sm:p-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="eyebrow">Contact Support</p>
              <h2
                id="contact-heading"
                className="font-display text-3xl font-extrabold tracking-tight text-[#292929] sm:text-4xl"
              >
                Questions or feedback? Reach out anytime.
              </h2>
              <p className="mt-3 max-w-lg text-base leading-relaxed text-[#57524C]">
                Our customer care team is ready to help with questions about sharing, renting, or
                getting started on Rent &amp; Return.
              </p>
              <Link
                to="/help"
                className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-[#E84848] transition hover:gap-3"
              >
                Visit the Help page
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
              <a
                href="mailto:rentandreturn23@gmail.com"
                className="group rounded-2xl border border-[#EADBC4] bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-[#292929]"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFE45C] text-[#292929]">
                  <Mail size={20} />
                </span>
                <p className="mt-4 text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                  Support Email
                </p>
                <p className="mt-1.5 font-display text-base font-extrabold break-all text-[#292929] group-hover:text-[#E84848]">
                  rentandreturn23@gmail.com
                </p>
              </a>

              <a
                href="tel:8667272246"
                className="group rounded-2xl border border-[#EADBC4] bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-[#292929]"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFE5E5] text-[#E84848]">
                  <Phone size={20} />
                </span>
                <p className="mt-4 text-xs font-extrabold tracking-wider text-[#6C665F] uppercase">
                  Customer Care
                </p>
                <p className="mt-1.5 font-display text-lg font-extrabold text-[#292929] group-hover:text-[#E84848]">
                  86672 72246
                </p>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
