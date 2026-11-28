import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar } from 'lucide-react';
import { blogPosts } from '../data/blogPosts';

const categories = ['All', ...new Set(blogPosts.map((post) => post.category))];

export default function Blog() {
  const [activeCategory, setActiveCategory] = useState('All');

  const visiblePosts =
    activeCategory === 'All'
      ? blogPosts
      : blogPosts.filter((post) => post.category === activeCategory);

  return (
    <main>
      <section className="bg-[#FFF5E8] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#EADBC4] bg-white px-3.5 py-1.5 text-xs font-bold text-[#292929]">
              <BookOpen size={14} className="text-[#E84848]" />
              The Rent &amp; Return Journal
            </div>
            <h1 className="mt-5 font-display text-4xl leading-[1.08] font-extrabold tracking-tight text-[#292929] sm:text-5xl">
              Insights for Smarter Renting.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#57524C] sm:text-lg">
              Practical guides, preparation checklists, and community ideas to help you rent with
              confidence and make better use of what you already own.
            </p>
          </div>

          {/* Category filter pills */}
          <div className="mt-8 flex flex-wrap gap-2.5" role="group" aria-label="Filter articles by category">
            {categories.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={active}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
                    active
                      ? 'bg-[#292929] text-white'
                      : 'border border-[#E5D7BF] bg-white text-[#57524C] hover:border-[#292929] hover:text-[#292929]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-16" aria-label="Blog articles">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {visiblePosts.map((post) => (
              <article
                key={post.slug}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#EFE4D4] bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:border-[#292929]/30 hover:shadow-md"
              >
                <Link to={`/blog/${post.slug}`} className="flex h-full flex-col no-underline">
                  <div className="aspect-16/10 w-full overflow-hidden bg-[#FFF5E8]">
                    <img
                      src={post.coverImage}
                      alt={post.coverAlt}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[#FFE45C] px-3 py-1 text-[11px] font-extrabold text-[#292929]">
                          {post.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6C665F]">
                          <Calendar size={13} />
                          {post.date}
                        </span>
                      </div>

                      <h2 className="mt-4 font-display text-xl leading-snug font-extrabold text-[#292929] transition-colors group-hover:text-[#E84848]">
                        {post.title}
                      </h2>

                      <p className="mt-2.5 text-sm leading-relaxed text-[#5E5851]">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[#F4ECE0] pt-4 text-sm font-extrabold text-[#E84848]">
                      <span>Read More</span>
                      <ArrowRight
                        size={16}
                        className="transition-transform duration-200 group-hover:translate-x-1"
                      />
                    </div>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

