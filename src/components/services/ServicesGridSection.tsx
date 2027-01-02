import { Loader } from '../Loader';

import type {
  NavigateFn,
  ServiceCategory,
  ServiceItem,
} from '../../types';

export type ServiceFilterId = 'all' | ServiceCategory;

const FILTERS: Array<{
  id: ServiceFilterId;
  label: string;
}> = [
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

const CATEGORY_THEMES: Record<
  ServiceCategory,
  {
    icon: string;
    background: string;
    border: string;
    accent: string;
  }
> = {
  software: {
    icon: 'text-blue-600',
    background: 'bg-blue-50',
    border: 'border-blue-100',
    accent: 'from-blue-600 to-cyan-400',
  },
  data: {
    icon: 'text-violet-600',
    background: 'bg-violet-50',
    border: 'border-violet-100',
    accent: 'from-violet-500 to-indigo-400',
  },
  security: {
    icon: 'text-emerald-600',
    background: 'bg-emerald-50',
    border: 'border-emerald-100',
    accent: 'from-emerald-500 to-teal-400',
  },
  cloud: {
    icon: 'text-cyan-600',
    background: 'bg-cyan-50',
    border: 'border-cyan-100',
    accent: 'from-cyan-500 to-sky-400',
  },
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
  const visible = services.filter(
    service =>
      filter === 'all' ||
      service.category === filter
  );

  const initialLoading =
    loading && fetchedAt == null;

  const catalogUnavailable =
    !loading &&
    fetchedAt === null &&
    services.length === 0;

  return (
    <section className="py-10 lg:py-14 bg-light-surface">

      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-7">

        {/* Sticky Section Header & Filters */}
        <div
          className="
            sticky top-[81px] z-30
            flex flex-col md:flex-row
            md:items-center justify-between
            gap-4 lg:gap-6
            py-3
            bg-light-surface
          "
        >

          {/* Available Services Count */}
          <h2 className="font-headline text-headline-sm text-light-on-surface tabular-nums">
            Available Services
            {!initialLoading && !catalogUnavailable && (
              <> ({visible.length})</>
            )}
          </h2>

          {/* Original Category Filter Design */}
          <div
            role="group"
            aria-label="Filter services by category"
            className="
              inline-flex flex-wrap
              gap-2 p-1.5
              rounded-lg
              bg-light-surface-container-low
              border border-light-outline-variant
            "
          >
            {FILTERS.map(tab => {
              const selected = filter === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    onChangeFilter(tab.id)
                  }
                  className={`
                    px-4 py-2
                    rounded-md
                    font-label text-label-md
                    whitespace-nowrap shrink-0
                    transition-colors
                    cursor-pointer
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-light-primary
                    ${
                      selected
                        ? 'bg-light-primary text-light-on-primary shadow-xs'
                        : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-lowest'
                    }
                  `}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

        </div>

        {/* Loading State */}
        {initialLoading ? (
          <Loader
            fullScreen={false}
            message="Loading services"
          />

        ) : visible.length === 0 ? (

          /* Empty or Unavailable State */
          <div
            data-gsap="reveal"
            className="
              flex flex-col items-center
              text-center gap-4
              p-8 lg:p-12
              rounded-2xl
              border border-light-outline-variant
              bg-light-surface-container-lowest
            "
          >

            <div className="
              w-14 h-14
              flex items-center justify-center
              rounded-xl
              bg-blue-50
              text-light-primary
            ">
              <span
                className="material-symbols-outlined text-[28px]"
                aria-hidden="true"
              >
                {catalogUnavailable
                  ? 'cloud_off'
                  : 'layers'}
              </span>
            </div>

            <h3 className="
              font-title
              text-[18px]
              font-semibold
              text-brand-navy
            ">
              {catalogUnavailable
                ? 'Service Catalog Currently Unavailable'
                : services.length === 0
                  ? 'Services Catalog Is Being Updated'
                  : 'No Services in This Category'}
            </h3>

            <p className="
              font-body text-[13px]
              leading-relaxed
              text-light-on-surface-variant
              max-w-md
            ">
              Share your business requirements with us
              to explore a suitable software solution.
            </p>

            <div className="flex flex-wrap justify-center gap-3">

              {filter !== 'all' && services.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onChangeFilter('all')
                  }
                  className="
                    px-4 py-2.5
                    rounded-lg
                    border border-light-outline-variant
                    font-label text-[12px]
                    font-semibold
                    text-light-primary
                    hover:border-light-primary
                    cursor-pointer
                    transition-colors
                  "
                >
                  View All Services
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  onNavigate('quote')
                }
                className="
                  px-4 py-2.5
                  rounded-lg
                  bg-light-primary
                  text-white
                  font-label text-[12px]
                  font-semibold
                  hover:bg-brand-navy
                  cursor-pointer
                  transition-colors
                "
              >
                Request a Custom Quote
              </button>

            </div>

          </div>

        ) : (

          /* Services Grid */
          <div
            data-gsap-group
            className="
              grid grid-cols-1
              md:grid-cols-2
              xl:grid-cols-3
              gap-5 items-stretch
            "
          >

            {visible.map(item => {
              const theme =
                CATEGORY_THEMES[item.category] ??
                CATEGORY_THEMES.software;

              return (
                <article
                  key={item.id}
                  data-gsap="reveal"
                  className="
                    group relative isolate
                    min-w-0 h-full
                    flex flex-col
                    overflow-hidden
                    rounded-xl
                    bg-white
                    border border-slate-200
                    shadow-sm
                    hover:border-blue-200
                    hover:shadow-lg
                    hover:-translate-y-1
                    transition-all duration-300
                  "
                >

                  {/* Gradient Top Accent */}
                  <div
                    className={`
                      absolute top-0 left-0 right-0
                      h-[3px]
                      bg-gradient-to-r
                      ${theme.accent}
                    `}
                  />

                  {/* Background Glow */}
                  <div
                    aria-hidden="true"
                    className={`
                      absolute -top-12 -right-12
                      w-36 h-36
                      rounded-full
                      ${theme.background}
                      opacity-60
                      blur-2xl
                      pointer-events-none
                      -z-10
                    `}
                  />

                  {/* Card Content */}
                  <div className="flex flex-col flex-1 p-5 gap-4">

                    {/* Service Icon */}
                    <div
                      className={`
                        w-12 h-12
                        inline-flex items-center justify-center
                        rounded-xl border shrink-0
                        ${theme.background}
                        ${theme.border}
                        ${theme.icon}
                        group-hover:scale-105
                        transition-transform duration-300
                      `}
                    >
                      <span
                        className="material-symbols-outlined text-[26px]"
                        aria-hidden="true"
                      >
                        {item.icon || 'code_blocks'}
                      </span>
                    </div>

                    {/* Service Information */}
                    <div className="flex flex-col gap-2">

                      <h3 className="
                        font-title
                        text-[16px] lg:text-[17px]
                        font-semibold
                        leading-snug
                        tracking-tight
                        text-brand-navy
                        group-hover:text-light-primary
                        transition-colors duration-200
                      ">
                        {item.title}
                      </h3>

                      <p className="
                        font-body
                        text-[13px]
                        leading-relaxed
                        text-slate-600
                        break-words
                      ">
                        {item.description}
                      </p>

                    </div>

                    {/* Technology Stack */}
                    {item.stack && (
                      <div className="
                        flex items-start gap-2
                        p-3
                        rounded-lg
                        bg-slate-50
                        border border-slate-100
                      ">

                        <span
                          className="material-symbols-outlined text-[17px] text-light-primary shrink-0"
                          aria-hidden="true"
                        >
                          layers
                        </span>

                        <div className="flex flex-col gap-1 min-w-0">

                          <span className="
                            font-label
                            text-[10px]
                            font-semibold
                            uppercase
                            tracking-wide
                            text-slate-500
                          ">
                            Tech Stack
                          </span>

                          <p className="
                            font-body
                            text-[12px]
                            font-medium
                            leading-relaxed
                            text-slate-700
                            break-words
                          ">
                            {item.stack}
                          </p>

                        </div>

                      </div>
                    )}

                    {/* Card Footer */}
                    <footer className="
                      mt-auto pt-3
                      flex flex-col gap-3
                      border-t border-slate-100
                    ">

                      {/* Timeline */}
                      <div className="flex items-center gap-2">

                        <span
                          className="material-symbols-outlined text-[17px] text-slate-400"
                          aria-hidden="true"
                        >
                          schedule
                        </span>

                        <span className="
                          font-label
                          text-[12px]
                          font-medium
                          text-slate-500
                        ">
                          {item.timeline || 'Custom Scope'}
                        </span>

                      </div>

                      {/* Proposal Button */}
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate('quote', {
                            prefill: {
                              service:
                                CATEGORY_TO_QUOTE[item.category],
                              notes:
                                `Interested in ${item.title}.`,
                            },
                          })
                        }
                        className="
                          group/button
                          w-full
                          flex items-center justify-between
                          gap-3
                          px-4 py-2.5
                          rounded-lg
                          bg-light-primary
                          text-white
                          font-label
                          text-[12px]
                          font-semibold
                          shadow-sm
                          hover:bg-brand-navy
                          hover:shadow-md
                          active:scale-[0.98]
                          transition-all duration-200
                          cursor-pointer
                        "
                      >
                        <span>Request Proposal</span>

                        <span
                          className="
                            material-symbols-outlined
                            text-[18px]
                            group-hover/button:translate-x-0.5
                            group-hover/button:-translate-y-0.5
                            transition-transform duration-200
                          "
                          aria-hidden="true"
                        >
                          arrow_outward
                        </span>

                      </button>

                    </footer>

                  </div>

                </article>
              );
            })}

          </div>
        )}

      </div>

    </section>
  );
}