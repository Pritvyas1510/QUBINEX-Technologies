import type { TechCategoryMeta } from '../../data/techCategories';
import type { TechnologyCategory, TechnologyItem } from '../../types';

interface TechHeroSectionProps {
  technologies: TechnologyItem[];
  availableCategories: TechCategoryMeta[];
  activeFilter: 'all' | TechnologyCategory;
  query: string;
  onChangeFilter: (next: 'all' | TechnologyCategory) => void;
  onChangeQuery: (value: string) => void;
}

export function TechHeroSection({
  technologies,
  availableCategories,
  activeFilter,
  query,
  onChangeFilter,
  onChangeQuery,
}: TechHeroSectionProps) {
  return (
    <section className="relative overflow-hidden py-16 lg:py-22 bg-light-surface">
      <div
        data-gsap="orb"
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-light-primary/10 blur-3xl"
      />
      <div
        data-gsap="orb"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-24 h-72 w-72 rounded-full bg-brand-cyan/15 blur-3xl"
      />
      <div className="relative max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-8">
        <div className="flex flex-col gap-5 max-w-4xl">
          <span
            data-gsap="hero"
            className="font-mono text-mono-md tracking-[0.04em] text-light-primary tabular-nums"
          >
            QUBINEX Technologies
            {technologies.length > 0
              ? ` · ${technologies.length} ${technologies.length === 1 ? 'Tool' : 'Tools'} · ${availableCategories.length} ${availableCategories.length === 1 ? 'Domain' : 'Domains'}`
              : ''}
          </span>
          <h1
            data-gsap="hero"
            className="font-display text-display-lg-mobile md:text-display-lg text-brand-navy text-balance"
          >
            Technology Stack &amp; Core Tools
          </h1>
          <p
            data-gsap="hero"
            className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty"
          >
            Every technology listed here is actively used by our team on real QUBINEX builds—no padded lists or generic buzzwords.
          </p>
        </div>

        {technologies.length > 0 && (
          <div
            data-gsap="hero"
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-2"
          >
            <div
              role="tablist"
              aria-label="Filter technology domains"
              className="flex flex-wrap gap-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeFilter === 'all'}
                onClick={() => onChangeFilter('all')}
                className={`px-4 py-2 rounded-md font-label text-label-sm border transition-all duration-200 cursor-pointer whitespace-nowrap tabular-nums ${
                  activeFilter === 'all'
                    ? 'bg-light-primary text-light-on-primary border-light-primary shadow-sm'
                    : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:border-light-primary hover:text-light-primary'
                }`}
              >
                All ({technologies.length})
              </button>
              {availableCategories.map((cat) => {
                const count = technologies.filter((t) => t.category === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={activeFilter === cat.id}
                    onClick={() => onChangeFilter(cat.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md font-label text-label-sm border transition-all duration-200 cursor-pointer whitespace-nowrap tabular-nums ${
                      activeFilter === cat.id
                        ? 'bg-light-primary text-light-on-primary border-light-primary shadow-sm'
                        : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:border-light-primary hover:text-light-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                      {cat.icon}
                    </span>
                    <span>
                      {cat.label} ({count})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <span
                className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => onChangeQuery(e.target.value)}
                placeholder="Search stack..."
                aria-label="Search technologies"
                className="w-full pl-10 pr-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-sm text-light-on-surface focus:outline-none focus:border-light-primary"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
