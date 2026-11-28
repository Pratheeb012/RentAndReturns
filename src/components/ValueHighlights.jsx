import { MessageSquareText, Recycle, Users, Wallet } from 'lucide-react';

const highlights = [
  {
    title: 'Community-powered',
    description:
      'Connect directly with real people nearby who have dependable items ready to share.',
    icon: Users,
  },
  {
    title: 'More affordable access',
    description:
      'Rent what you need for a short period instead of paying full price for rare use.',
    icon: Wallet,
  },
  {
    title: 'Better product utilisation',
    description:
      'Keep useful vehicles, gadgets, and essentials active rather than sitting idle.',
    icon: Recycle,
  },
  {
    title: 'Clear communication',
    description:
      'Agree upfront on condition, duration, rental terms, and smooth return handoffs.',
    icon: MessageSquareText,
  },
];

/**
 * Trust and Value Highlights strip presenting the four core benefits
 * of the Rent & Return community model.
 */
export default function ValueHighlights() {
  return (
    <section className="bg-[#292929] py-16 text-white sm:py-20" aria-labelledby="value-heading">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold tracking-[0.14em] text-[#FFE45C] uppercase">
            Trust &amp; Value Highlights
          </p>
          <h2
            id="value-heading"
            className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
          >
            Built around smart sharing and straightforward trust.
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {highlights.map(({ title, description, icon: Icon }) => (
            <div
              key={title}
              className="rounded-2xl border border-[#3C3C3C] bg-[#323232] p-6 transition hover:border-[#FFE45C]/60"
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
  );
}

