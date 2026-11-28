import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Clock } from 'lucide-react';
import { blogPosts } from '../data/blogPosts';

export default function BlogDetail() {
  const { slug } = useParams();
  const post = blogPosts.find((item) => item.slug === slug);

  if (!post) {
    return (
      <main className="bg-white py-20">
        <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
          <p className="eyebrow">Article Not Found</p>
          <h1 className="font-display text-3xl font-extrabold text-[#292929] sm:text-4xl">
            We couldn&apos;t find that article.
          </h1>
          <p className="mt-3 text-base text-[#5E5851]">
            The article you requested may have moved or the link may be incomplete.
          </p>
          <Link
            to="/blog"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#292929] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#E84848]"
          >
            <ArrowLeft size={16} />
            Back to Blog
          </Link>
        </div>
      </main>
    );
  }

  const relatedPosts = blogPosts.filter((item) => item.slug !== post.slug).slice(0, 3);

  return (
    <main className="bg-white">
      <article>
        {/* Article Header */}
        <header className="bg-[#FFF5E8] py-12 sm:py-16">
          <div className="mx-auto max-w-4xl px-5 sm:px-8">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-sm font-extrabold text-[#292929] transition hover:text-[#E84848]"
            >
              <ArrowLeft size={16} />
              Back to Blog
            </Link>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-semibold text-[#5E5851]">
              <span className="rounded-full bg-[#FFE45C] px-3.5 py-1 font-extrabold text-[#292929]">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={14} />
                {post.date}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock size={14} />
                {post.readTime}
              </span>
            </div>

            <h1 className="mt-5 font-display text-3xl leading-[1.12] font-extrabold tracking-tight text-[#292929] sm:text-5xl">
              {post.title}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-[#57524C] sm:text-lg">
              {post.excerpt}
            </p>
          </div>
        </header>

        {/* Cover Image & Article Body */}
        <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-12">
          <div className="overflow-hidden rounded-3xl border border-[#EFE4D4] bg-[#FFF5E8] shadow-xs">
            <img
              src={post.coverImage}
              alt={post.coverAlt}
              className="aspect-16/9 w-full object-cover"
            />
          </div>

          <div className="mt-10 space-y-8">
            {post.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-display text-2xl font-extrabold text-[#292929]">
                  {section.heading}
                </h2>
                <div className="mt-3 space-y-3.5 text-base leading-relaxed text-[#4F4A44]">
                  {section.paragraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#EFE4D4] pt-8">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 rounded-full border border-[#292929]/20 bg-white px-5 py-2.5 text-sm font-bold text-[#292929] transition hover:border-[#292929] hover:bg-[#FFE45C]"
            >
              <ArrowLeft size={16} />
              Back to Blog
            </Link>

            <Link
              to="/help"
              className="inline-flex items-center gap-2 rounded-full bg-[#E84848] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#d43c3c]"
            >
              Questions? Visit Help
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </article>

      {/* Related Articles */}
      <section className="border-t border-[#EFE6D8] bg-[#FFF5E8]/55 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Keep Reading</p>
              <h2 className="font-display text-2xl font-extrabold text-[#292929] sm:text-3xl">
                Related Articles
              </h2>
            </div>
            <Link
              to="/blog"
              className="text-sm font-extrabold text-[#E84848] hover:underline"
            >
              All articles →
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {relatedPosts.map((related) => (
              <Link
                key={related.slug}
                to={`/blog/${related.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#EFE4D4] bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="aspect-16/10 overflow-hidden bg-[#FFF5E8]">
                  <img
                    src={related.coverImage}
                    alt={related.coverAlt}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <span className="rounded-full bg-[#FFE45C] px-2.5 py-0.5 text-[11px] font-extrabold text-[#292929]">
                      {related.category}
                    </span>
                    <h3 className="mt-3 font-display text-lg font-extrabold text-[#292929] group-hover:text-[#E84848]">
                      {related.title}
                    </h3>
                  </div>
                  <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#E84848]">
                    Read More
                    <ArrowRight size={14} />
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

