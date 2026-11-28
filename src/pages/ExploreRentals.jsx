import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PackageSearch, Search, SlidersHorizontal, X } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { APPROVED_CATEGORIES } from '../lib/marketplaceConstants';
import { getPublishedProducts } from '../lib/productsStore';

export default function ExploreRentals() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState(
    APPROVED_CATEGORIES.includes(initialCategory) ? initialCategory : 'All'
  );
  const [locationQuery, setLocationQuery] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [availableDate, setAvailableDate] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const publishedProducts = getPublishedProducts();

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const loc = locationQuery.trim().toLowerCase();
    const min = minPrice !== '' ? Number(minPrice) : null;
    const max = maxPrice !== '' ? Number(maxPrice) : null;

    const filtered = publishedProducts.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (query) {
        const matchName = p.name.toLowerCase().includes(query);
        const matchBrand = (p.brand || '').toLowerCase().includes(query);
        const matchModel = (p.model || '').toLowerCase().includes(query);
        if (!matchName && !matchBrand && !matchModel) return false;
      }
      if (loc && !p.location.toLowerCase().includes(loc)) return false;
      if (min !== null && Number.isFinite(min) && p.price < min) return false;
      if (max !== null && Number.isFinite(max) && p.price > max) return false;
      if (availableDate) {
        if (p.availableFrom && availableDate < p.availableFrom) return false;
        if (p.availableUntil && availableDate > p.availableUntil) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    return [...filtered].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [publishedProducts, searchQuery, category, locationQuery, minPrice, maxPrice, availableDate, sortBy]);

  function clearFilters() {
    setSearchQuery('');
    setCategory('All');
    setLocationQuery('');
    setMinPrice('');
    setMaxPrice('');
    setAvailableDate('');
    setSortBy('newest');
  }

  return (
    <main>
      <section className="border-b border-[#EFE4D4] bg-[#FFF5E8] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="eyebrow">Explore Rentals</p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#292929] sm:text-5xl">
            Discover products ready to rent.
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#57524C]">
            Browse verified community listings, filter by location, price, or dates, and send a
            direct rental request to the lender.
          </p>
        </div>
      </section>

      <section className="bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          {/* Search & Filter Panel */}
          <div className="rounded-3xl border border-[#EFE4D4] bg-[#FFF5E8]/55 p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-xs font-extrabold tracking-wider text-[#292929] uppercase">
                <SlidersHorizontal size={15} className="text-[#E84848]" />
                Search &amp; Filter Listings
              </span>
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#E84848] hover:underline"
              >
                <X size={13} />
                Reset Filters
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative sm:col-span-2">
                <Search
                  size={16}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#6C665F]"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by product name, brand, or model..."
                  aria-label="Search by product name"
                  className="w-full rounded-xl border border-[#E2D6C3] bg-white py-2.5 pr-4 pl-10 text-sm text-[#292929] focus:border-[#292929] focus:outline-none"
                />
              </div>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
                className="rounded-xl border border-[#E2D6C3] bg-white px-3.5 py-2.5 text-sm text-[#292929] focus:border-[#292929] focus:outline-none"
              >
                <option value="All">All Categories</option>
                {APPROVED_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                placeholder="Location (city / area)"
                aria-label="Filter by location"
                className="rounded-xl border border-[#E2D6C3] bg-white px-3.5 py-2.5 text-sm text-[#292929] focus:border-[#292929] focus:outline-none"
              />

              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Min price (₹)"
                aria-label="Minimum price"
                className="rounded-xl border border-[#E2D6C3] bg-white px-3.5 py-2.5 text-sm text-[#292929] focus:border-[#292929] focus:outline-none"
              />

              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max price (₹)"
                aria-label="Maximum price"
                className="rounded-xl border border-[#E2D6C3] bg-white px-3.5 py-2.5 text-sm text-[#292929] focus:border-[#292929] focus:outline-none"
              />

              <input
                type="date"
                value={availableDate}
                onChange={(e) => setAvailableDate(e.target.value)}
                aria-label="Available on date"
                className="rounded-xl border border-[#E2D6C3] bg-white px-3.5 py-2.5 text-sm text-[#292929] focus:border-[#292929] focus:outline-none"
              />

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort listings"
                className="rounded-xl border border-[#E2D6C3] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#292929] focus:border-[#292929] focus:outline-none"
              >
                <option value="newest">Sort: Newest</option>
                <option value="price-asc">Sort: Price Low to High</option>
                <option value="price-desc">Sort: Price High to Low</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between text-xs font-semibold text-[#6C665F]">
            <span>
              Showing {filteredProducts.length} available{' '}
              {filteredProducts.length === 1 ? 'product' : 'products'}
            </span>
            <Link to="/lender/add-product" className="font-bold text-[#E84848] hover:underline">
              Have something to rent? List as Lender →
            </Link>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-[#EFE4D4] bg-[#FFF5E8]/45 p-12 text-center">
              <PackageSearch size={34} className="mx-auto text-[#E84848]" />
              <h2 className="mt-4 font-display text-xl font-extrabold text-[#292929]">
                No matching rentals found
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#5E5851]">
                Try clearing some filters or adjusting your price range and location.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-full bg-[#292929] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#E84848]"
              >
                Show All Available Rentals
              </button>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

