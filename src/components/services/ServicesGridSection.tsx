import { Loader } from '../Loader';
import type { NavigateFn, ServiceCategory, ServiceItem } from '../../types';

export type ServiceFilterId = 'all' | ServiceCategory;

const FILTERS: Array<{ id: ServiceFilterId; label: string }> = [
  { id: 'all', label: 'All Services' },
  { id: 'software', label: 'Software & Apps' },
  { id: 'data', label: 'AI & Automation' },
  { id: 'security', label: 'QA & Security' },
  { id: 'cloud', label: 'Deployment & Support' },
];

const CATEGORY_TO_QUOTE: Record<ServiceCategory, string> = {
  software: 'Custom Software Engineering',
  data: 'AI & Workflow Automation',
  security: 'QA Testing & App Security',
  cloud: 'Deployment & Maintenance',
};

interface ServicesGridSectionProps {
  services: ServiceItem[];
  filter: ServiceFilterId;
  loading: boolean;
  fetchedAt?: number | null;
  onChangeFilter: (next: ServiceFilterId) => void;
  onNavigate: NavigateFn;
}

export function ServicesGridSection({
  services,
  filter,
  loading,
  fetchedAt,
  onChangeFilter,
  onNavigate,
}: ServicesGridSectionProps) {
  const visible = services.filter((s) => filter === 'all' || s.category === filter);

  return (
    <section className="py-16 lg:py-20 bg-light-surface">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <h2 className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            Available Services ({visible.length})
          </h2>

          <div
            role="tablist"
            aria-label="Filter services by category"
            className="inline-flex flex-wrap gap-2 p-1.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant"
          >
            {FILTERS.map((tab) => {
              const selected = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onChangeFilter(tab.id)}
                  className={`px-4 py-2 rounded-md font-label text-label-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-light-primary text-light-on-primary shadow-xs'
                      : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-lowest'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {loading && !fetchedAt ? (
          <Loader fullScreen={false} message="Loading services" />
        ) : visible.length === 0 ? (
          <div
            data-gsap="reveal"
            className="p-12 rounded-xl bg-light-surface-container-low border border-light-outline-variant text-center flex flex-col items-center gap-4"
          >
            <span className="material-symbols-outlined text-display-md text-light-primary" aria-hidden="true">
              layers
            </span>
            <h3 className="font-title text-title-lg text-light-on-surface">
              {services.length === 0
                ? 'Services Catalog Is Being Updated'
                : 'No services listed in this category yet'}
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant max-w-md">
              Tell us what you are building and we will send a tailored technical proposal directly.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('quote')}
              className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
            >
              Request a Custom Quote
            </button>
          </div>
        ) : (
          <div data-gsap-group className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {visible.map((item) => (
              <article
                key={item.id}
                data-gsap="reveal"
                className="h-full flex flex-col justify-between gap-5 p-6 lg:p-7 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:border-light-primary/50 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-light-surface-container-low text-light-primary">
                      <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                        {item.icon || 'code_blocks'}
                      </span>
                    </span>
                    {item.stack && (
                      <span className="font-mono text-mono-md text-light-primary">{item.stack}</span>
                    )}
                  </div>
                  <h3 className="font-headline text-headline-md text-light-on-surface">
                    {item.title}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {item.description}
                  </p>
                </div>
                <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-between gap-4">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {item.timeline || 'Custom scope'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('quote', {
                        prefill: {
                          service: CATEGORY_TO_QUOTE[item.category],
                          notes: `Interested in ${item.title}.`,
                        },
                      })
                    }
                    className="font-label text-label-md text-light-primary hover:underline cursor-pointer shrink-0"
                  >
                    Request Proposal
                  </button>
                </footer>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
