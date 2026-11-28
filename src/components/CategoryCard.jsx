import { ArrowUpRight } from 'lucide-react';

/**
 * Reusable category card displaying a rental category, description,
 * sample items, and selection interaction.
 */
export default function CategoryCard({
  title,
  description,
  examples,
  icon: Icon,
  isSelected = false,
  onSelect,
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(title)}
      aria-pressed={isSelected}
      className={`group flex h-full w-full flex-col justify-between rounded-2xl border p-6 text-left transition duration-200 ${
        isSelected
          ? 'border-[#292929] bg-[#FFF5E8] shadow-md'
          : 'border-[#EFE5D5] bg-[#FFF5E8]/65 shadow-xs hover:-translate-y-1 hover:border-[#292929]/40 hover:bg-[#FFF5E8] hover:shadow-md'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <span className="grid h-13 w-13 place-items-center rounded-2xl bg-[#FFE45C] text-[#292929] transition-transform duration-200 group-hover:scale-105">
            <Icon size={26} />
          </span>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-[#292929] shadow-xs transition-colors group-hover:bg-[#E84848] group-hover:text-white">
            <ArrowUpRight size={17} />
          </span>
        </div>

        <h3 className="mt-6 font-display text-xl font-extrabold text-[#292929]">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#5E5851]">{description}</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2 pt-3">
        {examples.map((item) => (
          <span
            key={item}
            className="rounded-full border border-[#EADCC7] bg-white px-3 py-1 text-xs font-semibold text-[#57524C]"
          >
            {item}
          </span>
        ))}
      </div>
    </button>
  );
}

