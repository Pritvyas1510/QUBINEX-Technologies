import { Loader } from '../Loader';
import { getTechMonogram, type TechCategoryMeta } from '../../data/techCategories';
import type { TechnologyItem } from '../../types';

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
    <section className="py-14 lg:py-20 bg-light-surface-container-low border-y border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {loading && !fetchedAt ? (
          <Loader fullScreen={false} message="Loading technology stack" />
        ) : totalCount === 0 ? (
          <div
            data-gsap="reveal"
            className="max-w-2xl mx-auto p-12 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm text-center flex flex-col items-center gap-4"
          >
            <div className="w-16 h-16 rounded-xl bg-light-primary/10 text-light-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-display-sm" aria-hidden="true">
                memory
              </span>
            </div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Tech Stack Is Being Curated
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
              We only publish the real languages, frameworks, and tools actively used across our projects. Our verified stack will appear here shortly.
            </p>
          </div>
        ) : grouped.length === 0 ? (
          <div className="p-12 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant text-center flex flex-col items-center gap-3">
            <span
              className="material-symbols-outlined text-headline-lg text-light-primary"
              aria-hidden="true"
            >
              manage_search
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface">
              No matching technology found
            </h2>
            <button
              type="button"
              onClick={onResetFilters}
              className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div
            data-gsap-group
            className="grid grid-cols-1 lg:grid-cols-2 gap-7 items-stretch"
          >
            {grouped.map(({ category, items }) => (
              <article
                key={category.id}
                data-gsap="reveal"
                className="group relative overflow-hidden h-full flex flex-col rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <div className={`h-1.5 w-full bg-gradient-to-r ${category.accentBar}`} />

                <div className="p-6 lg:p-7 flex flex-col gap-5 flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${category.iconBg} ${category.iconText}`}
                      >
                        <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                          {category.icon}
                        </span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <h2 className="font-headline text-headline-sm text-light-on-surface">
                          {category.label}
                        </h2>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {category.description}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-body-sm text-light-on-surface-variant tabular-nums shrink-0">
                      {items.length}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {items.map((tech) => (
                      <div
                        key={tech.id}
                        className="group/item p-3.5 rounded-lg bg-light-surface-container-low/80 border border-light-outline-variant/70 hover:bg-light-surface-container-lowest hover:border-light-primary/50 hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200 flex items-start gap-3"
                      >
                        <div
                          className={`w-9 h-9 rounded-md font-mono text-label-sm font-bold flex items-center justify-center shrink-0 border transition-transform duration-200 group-hover/item:scale-105 ${category.badgeClass}`}
                          aria-hidden="true"
                        >
                          {getTechMonogram(tech.name)}
                        </div>
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="font-title text-title-sm text-light-on-surface leading-snug break-words">
                            {tech.name}
                          </span>
                          {tech.description && (
                            <span className="font-body text-body-sm text-light-on-surface-variant leading-snug">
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
