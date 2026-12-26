import { Loader } from '../Loader';
import type { NavigateFn, SolutionItem } from '../../types';

interface SolutionsGridSectionProps {
  solutions: SolutionItem[];
  loading: boolean;
  fetchedAt?: number | null;
  onNavigate: NavigateFn;
}

export function SolutionsGridSection({
  solutions,
  loading,
  fetchedAt,
  onNavigate,
}: SolutionsGridSectionProps) {
  return (
    <section className="py-16 lg:py-24 bg-light-surface">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {loading && !fetchedAt ? (
          <Loader fullScreen={false} message="Loading solutions" />
        ) : solutions.length === 0 ? (
          <div
            data-gsap="reveal"
            className="p-12 rounded-xl bg-light-surface-container-low border border-light-outline-variant text-center flex flex-col items-center gap-4"
          >
            <span className="material-symbols-outlined text-display-md text-light-primary" aria-hidden="true">
              domain
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface">
              Solutions Catalog Coming Soon
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant max-w-md">
              Share your industry and technical goals so we can propose a tailored solution architecture.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('quote')}
              className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
            >
              Discuss Your Project
            </button>
          </div>
        ) : (
          <div data-gsap-group className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {solutions.map((sol) => (
              <article
                key={sol.id}
                data-gsap="reveal"
                className="h-full flex flex-col justify-between gap-5 p-8 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:border-light-primary/50 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-light-surface-container-low text-light-primary">
                      <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                        {sol.icon || 'domain'}
                      </span>
                    </span>
                    <span className="font-mono text-mono-md text-light-primary">
                      {sol.compliance || sol.industry}
                    </span>
                  </div>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {sol.industry}
                  </span>
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    {sol.title}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {sol.description}
                  </p>
                </div>
                <div className="pt-4 border-t border-light-outline-variant flex items-center justify-between gap-4">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {sol.highlight || 'Tailored architecture'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('quote', {
                        prefill: {
                          notes: `Interested in solution: ${sol.title} (${sol.industry}).`,
                        },
                      })
                    }
                    className="font-label text-label-md text-light-primary hover:underline cursor-pointer shrink-0"
                  >
                    Request Proposal
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
