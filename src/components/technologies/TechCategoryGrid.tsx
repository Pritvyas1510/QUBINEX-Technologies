import { Loader } from '../Loader';

import {
  getTechMonogram,
  type TechCategoryMeta,
} from '../../data/techCategories';

import type {
  TechnologyItem,
} from '../../types';

export interface GroupedTechnologies {
  category: TechCategoryMeta;
  items: TechnologyItem[];
}

interface TechCategoryGridProps {
  loading: boolean;
  fetchedAt?: number | null;
  totalCount: number;
  grouped: GroupedTechnologies[];
  onResetFilters: () => void;
}

export function TechCategoryGrid({
  loading,
  fetchedAt,
  totalCount,
  grouped,
  onResetFilters,
}: TechCategoryGridProps) {
  return (
    <section className="py-10 lg:py-14 bg-light-surface-container-low border-y border-light-outline-variant">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Loading State */}

        {loading && !fetchedAt ? (
          <Loader
            fullScreen={false}
            message="Loading technology stack"
          />

        ) : totalCount === 0 ? (

          /* Empty Technology State */

          <div
            data-gsap="reveal"
            className="max-w-lg mx-auto p-8 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm text-center flex flex-col items-center gap-3"
          >
            <div className="w-12 h-12 rounded-lg bg-light-primary/10 text-light-primary flex items-center justify-center">

              <span
                className="material-symbols-outlined text-2xl"
                aria-hidden="true"
              >
                memory
              </span>

            </div>

            <h2 className="font-headline text-xl font-semibold text-light-on-surface">
              Tech Stack Is Being Curated
            </h2>

            <p className="font-body text-sm leading-relaxed text-light-on-surface-variant max-w-sm">
              Our verified languages, frameworks,
              and tools will appear here shortly.
            </p>

          </div>

        ) : grouped.length === 0 ? (

          /* No Search Results */

          <div className="p-8 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant text-center flex flex-col items-center gap-3">

            <span
              className="material-symbols-outlined text-3xl text-light-primary"
              aria-hidden="true"
            >
              manage_search
            </span>

            <h2 className="font-title text-base font-semibold text-light-on-surface">
              No matching technology found
            </h2>

            <button
              type="button"

              onClick={onResetFilters}

              className="text-sm font-medium text-light-primary hover:underline cursor-pointer"
            >
              Reset Filters
            </button>

          </div>

        ) : (

          /* Technology Categories */

          <div
            data-gsap-group
            className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start"
          >
            {grouped.map(({ category, items }) => (

              <article
                key={category.id}
                data-gsap="reveal"

                className="group relative overflow-hidden rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:border-light-primary/40 transition-colors duration-200"
              >

                {/* Category Accent */}

                <div
                  className={`h-1 w-full bg-gradient-to-r ${category.accentBar}`}
                />

                <div className="p-4 sm:p-5 flex flex-col gap-4">

                  {/* Category Header */}

                  <div className="flex items-start justify-between gap-3">

                    <div className="flex items-center gap-3 min-w-0">

                      {/* Category Icon */}

                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${category.iconBg} ${category.iconText}`}
                      >
                        <span
                          className="material-symbols-outlined text-[21px]"
                          aria-hidden="true"
                        >
                          {category.icon}
                        </span>
                      </div>

                      {/* Category Name and Description */}

                      <div className="flex flex-col gap-0.5 min-w-0">

                        <h2 className="font-headline text-base sm:text-lg font-semibold leading-tight text-light-on-surface">
                          {category.label}
                        </h2>

                        <p className="font-body text-xs leading-relaxed text-light-on-surface-variant">
                          {category.description}
                        </p>

                      </div>

                    </div>

                    {/* Technology Count */}

                    <span className="px-2 py-0.5 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 font-mono text-[11px] font-medium text-light-on-surface-variant tabular-nums shrink-0">
                      {items.length}
                    </span>

                  </div>

                  {/* Divider */}

                  <div className="border-t border-light-outline-variant/60" />

                  {/* Technology Items */}

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2.5">

                    {items.map((tech) => (

                      <div
                        key={tech.id}

                        className="group/item flex items-start gap-2.5 p-3 rounded-lg bg-light-surface-container-low/60 border border-light-outline-variant/50 hover:bg-light-surface-container-lowest hover:border-light-primary/40 hover:shadow-sm transition-all duration-200"
                      >

                        {/* Technology Monogram */}

                        <div
                          className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 border text-[10px] font-semibold tracking-tight ${category.badgeClass}`}

                          aria-hidden="true"
                        >
                          {getTechMonogram(tech.name)}
                        </div>

                        {/* Technology Information */}

                        <div className="flex flex-col gap-1 min-w-0">

                          <span className="font-title text-[13px] font-semibold leading-snug text-light-on-surface break-words">
                            {tech.name}
                          </span>

                          {tech.description && (
                            <span className="font-body text-xs leading-relaxed text-light-on-surface-variant break-words">
                              {tech.description}
                            </span>
                          )}

                        </div>

                      </div>

                    ))}

                  </div>

                </div>

              </article>

            ))}
          </div>

        )}

      </div>

    </section>
  );
}