import type { TechCategoryMeta } from '../../data/techCategories';

import type {
  TechnologyCategory,
  TechnologyItem,
} from '../../types';

interface TechHeroSectionProps {
  technologies: TechnologyItem[];
  availableCategories: TechCategoryMeta[];
  activeFilter: 'all' | TechnologyCategory;
  query: string;
  onChangeFilter: (
    next: 'all' | TechnologyCategory
  ) => void;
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
    <section
      className="
        relative overflow-hidden
        py-12 lg:py-16
        bg-gradient-to-b
        from-light-surface-container-low
        to-light-surface
        bg-hero-grid
        border-b border-light-outline-variant
      "
    >

      {/* Background Glow */}
      <div
        data-gsap="orb"
        aria-hidden="true"
        className="
          pointer-events-none
          absolute -top-24 -right-24
          h-96 w-96 rounded-full
          bg-light-primary/10
          blur-3xl
        "
      />

      <div
        data-gsap="orb"
        aria-hidden="true"
        className="
          pointer-events-none
          absolute -bottom-28 -left-24
          h-72 w-72 rounded-full
          bg-brand-cyan/15
          blur-3xl
        "
      />

      {/* Main Container */}
      <div className="relative max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-7">

        {/* Hero Content */}
        <div className="flex flex-col gap-5 max-w-5xl">

          {/* Branding & Dynamic Counts */}
          <span
            data-gsap="hero"
            className="
              font-mono
              text-mono-md
              text-light-primary
              tracking-[0.04em]
              tabular-nums
            "
          >
            QUBINEX Technologies · Technology Stack

            {technologies.length > 0
              ? ` · ${technologies.length} ${
                  technologies.length === 1
                    ? 'Technology'
                    : 'Technologies'
                }`
              : ''}
          </span>

          {/* Main Heading */}
          <h1
            data-gsap="hero"
            className="
              font-display
              text-display-lg-mobile
              md:text-display-lg
              text-brand-navy
              text-balance
              max-w-4xl
            "
          >
            Built with Modern Technology.{" "}

            <span className="
              qtx-animated-gradient
              bg-gradient-to-r
              from-light-primary
              via-brand-cyan
              to-blue-700
              bg-clip-text
              text-transparent
            ">
              Designed for the Future.
            </span>
          </h1>

          {/* Hero Description */}
          <p
            data-gsap="hero"
            className="
              font-body
              text-body-lg
              text-light-on-surface-variant
              max-w-3xl
              text-pretty
              leading-relaxed
            "
          >
            Explore the technologies, frameworks, and
            development tools behind our scalable
            software, intelligent applications, and
            reliable digital solutions.
          </p>

        </div>

        {/* Technology Filters & Search */}
        {technologies.length > 0 && (
          <div
            data-gsap="hero"
            className="
              flex flex-col gap-4
              pt-5
              border-t border-light-outline-variant/70
            "
          >

            {/* Filters Heading & Search */}
            <div className="
              flex flex-col
              sm:flex-row
              sm:items-center
              justify-between gap-4
            ">

              <div className="flex items-center gap-3">

                <span className="
                  w-1 h-5
                  rounded-full
                  bg-gradient-to-b
                  from-cyan-400 to-blue-700
                " />

                <h2 className="
                  font-title
                  text-[15px] md:text-[16px]
                  font-semibold
                  text-brand-navy
                ">
                  Explore Our Stack
                </h2>

                <span className="
                  font-label
                  text-[11px]
                  text-light-on-surface-variant
                  tabular-nums
                ">
                  {availableCategories.length}{' '}
                  {availableCategories.length === 1
                    ? 'Category'
                    : 'Categories'}
                </span>

              </div>

              {/* Search Box */}
              <div className="relative w-full sm:w-72 shrink-0">

                <span
                  className="
                    material-symbols-outlined
                    text-[20px]
                    text-light-on-surface-variant
                    absolute left-3 top-1/2
                    -translate-y-1/2
                    pointer-events-none
                  "
                  aria-hidden="true"
                >
                  search
                </span>

                <input
                  type="search"
                  value={query}
                  onChange={event =>
                    onChangeQuery(event.target.value)
                  }
                  placeholder="Search technologies..."
                  aria-label="Search technologies"
                  className="
                    w-full
                    pl-10 pr-3 py-2.5
                    rounded-lg
                    bg-light-surface-container-lowest
                    border border-light-outline-variant
                    font-body text-[13px]
                    text-light-on-surface
                    placeholder:text-slate-400
                    focus:outline-none
                    focus:border-light-primary
                    focus:ring-2
                    focus:ring-light-primary/10
                    transition-all duration-200
                  "
                />

              </div>

            </div>

            {/* Category Filters */}
            <div
              role="group"
              aria-label="Filter technology domains"
              className="flex flex-wrap gap-2"
            >

              {/* All Technologies */}
              <button
                type="button"
                aria-pressed={
                  activeFilter === 'all'
                }
                onClick={() =>
                  onChangeFilter('all')
                }
                className={`
                  inline-flex items-center gap-2
                  px-4 py-2
                  rounded-md
                  font-label text-label-sm
                  font-medium
                  border
                  transition-all duration-200
                  cursor-pointer
                  whitespace-nowrap
                  tabular-nums
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-light-primary
                  ${
                    activeFilter === 'all'
                      ? 'bg-light-primary text-light-on-primary border-light-primary shadow-sm'
                      : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:border-light-primary hover:text-light-primary'
                  }
                `}
              >
                <span
                  className="material-symbols-outlined text-[17px]"
                  aria-hidden="true"
                >
                  apps
                </span>

                <span>
                  All ({technologies.length})
                </span>

              </button>

              {/* Dynamic Technology Categories */}
              {availableCategories.map(cat => {
                const count = technologies.filter(
                  tech => tech.category === cat.id
                ).length;

                const selected =
                  activeFilter === cat.id;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      onChangeFilter(cat.id)
                    }
                    className={`
                      inline-flex items-center gap-1.5
                      px-4 py-2
                      rounded-md
                      font-label text-label-sm
                      font-medium
                      border
                      transition-all duration-200
                      cursor-pointer
                      whitespace-nowrap
                      tabular-nums
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-light-primary
                      ${
                        selected
                          ? 'bg-light-primary text-light-on-primary border-light-primary shadow-sm'
                          : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:border-light-primary hover:text-light-primary'
                      }
                    `}
                  >

                    <span
                      className="material-symbols-outlined text-[17px]"
                      aria-hidden="true"
                    >
                      {cat.icon}
                    </span>

                    <span>
                      {cat.label} ({count})
                    </span>

                  </button>
                );
              })}

            </div>

          </div>
        )}

      </div>

    </section>
  );
}