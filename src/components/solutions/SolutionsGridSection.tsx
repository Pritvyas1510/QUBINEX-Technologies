import { Loader } from '../Loader';
import type { NavigateFn, SolutionItem } from '../../types';

interface SolutionsGridSectionProps {
  solutions: SolutionItem[];
  loading: boolean;
  fetchedAt?: number | null;
  onNavigate: NavigateFn;
}

const SOLUTION_THEMES = [
  {
    icon: 'text-blue-600',
    background: 'bg-blue-50',
    border: 'border-blue-100',
    accent: 'from-blue-600 to-cyan-400',
  },
  {
    icon: 'text-violet-600',
    background: 'bg-violet-50',
    border: 'border-violet-100',
    accent: 'from-violet-500 to-indigo-400',
  },
  {
    icon: 'text-emerald-600',
    background: 'bg-emerald-50',
    border: 'border-emerald-100',
    accent: 'from-emerald-500 to-teal-400',
  },
  {
    icon: 'text-cyan-600',
    background: 'bg-cyan-50',
    border: 'border-cyan-100',
    accent: 'from-cyan-500 to-sky-400',
  },
];

export function SolutionsGridSection({
  solutions,
  loading,
  fetchedAt,
  onNavigate,
}: SolutionsGridSectionProps) {
  const initialLoading =
    loading && fetchedAt == null;

  const catalogUnavailable =
    !loading &&
    fetchedAt === null &&
    solutions.length === 0;

  return (
    <section className="py-10 lg:py-14 bg-light-surface">

      <div className="max-w-7xl mx-auto px-6 lg:px-8">

        {/* Loading State */}
        {initialLoading ? (
          <Loader
            fullScreen={false}
            message="Loading solutions"
          />

        ) : solutions.length === 0 ? (

          /* Empty State */
          <div
            data-gsap="reveal"
            className="
              p-8 lg:p-12
              rounded-2xl
              bg-light-surface-container-lowest
              border border-light-outline-variant
              text-center
              flex flex-col items-center gap-4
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
                  : 'domain'}
              </span>
            </div>

            <h2 className="
              font-title
              text-[18px]
              font-semibold
              text-brand-navy
            ">
              {catalogUnavailable
                ? 'Solutions Currently Unavailable'
                : 'Solutions Catalog Coming Soon'}
            </h2>

            <p className="
              font-body
              text-[13px]
              leading-relaxed
              text-light-on-surface-variant
              max-w-md
            ">
              Share your industry and business requirements
              with us to explore a tailored digital solution.
            </p>

            <button
              type="button"
              onClick={() => onNavigate('quote')}
              className="
                px-5 py-2.5
                rounded-lg
                bg-light-primary
                text-white
                font-label text-[12px]
                font-semibold
                hover:bg-brand-navy
                transition-colors duration-200
                cursor-pointer
              "
            >
              Discuss Your Project
            </button>

          </div>

        ) : (

          /* Solutions Grid */
          <div
            data-gsap-group
            className="
              grid grid-cols-1
              md:grid-cols-2
              gap-5 lg:gap-6
              items-stretch
            "
          >

            {solutions.map((sol, index) => {
              const theme =
                SOLUTION_THEMES[
                  index % SOLUTION_THEMES.length
                ];

              return (
                <article
                  key={sol.id}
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

                  {/* Background Decoration */}
                  <div
                    aria-hidden="true"
                    className={`
                      absolute -top-14 -right-14
                      w-40 h-40
                      rounded-full
                      ${theme.background}
                      opacity-60
                      blur-2xl
                      pointer-events-none
                      -z-10
                    `}
                  />

                  {/* Main Card Content */}
                  <div className="flex flex-col flex-1 p-5 lg:p-6 gap-4">

                    {/* Icon & Industry */}
                    <div className="flex items-start justify-between gap-3">

                      <div
                        className={`
                          w-12 h-12
                          inline-flex items-center justify-center
                          rounded-xl
                          border shrink-0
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
                          {sol.icon || 'domain'}
                        </span>
                      </div>

                      {sol.industry && (
                        <span
                          className={`
                            inline-flex items-center
                            px-2.5 py-1.5
                            rounded-md
                            border
                            font-label
                            text-[10px]
                            font-semibold
                            uppercase
                            tracking-wide
                            text-right
                            ${theme.background}
                            ${theme.border}
                            ${theme.icon}
                          `}
                        >
                          {sol.industry}
                        </span>
                      )}

                    </div>

                    {/* Solution Information */}
                    <div className="flex flex-col gap-2">

                      <h2 className="
                        font-title
                        text-[17px] lg:text-[18px]
                        font-semibold
                        leading-snug
                        tracking-tight
                        text-brand-navy
                        group-hover:text-light-primary
                        transition-colors duration-200
                      ">
                        {sol.title}
                      </h2>

                      <p className="
                        font-body
                        text-[13px] lg:text-[14px]
                        leading-relaxed
                        text-slate-600
                        break-words
                        text-pretty
                      ">
                        {sol.description}
                      </p>

                    </div>

                    {/* Solution Highlight */}
                    {sol.highlight && (
                      <div
                        className={`
                          flex items-start gap-2.5
                          p-3
                          rounded-lg
                          border
                          ${theme.background}
                          ${theme.border}
                        `}
                      >

                        <span
                          className={`
                            material-symbols-outlined
                            text-[19px] shrink-0
                            ${theme.icon}
                          `}
                          aria-hidden="true"
                        >
                          auto_awesome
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
                            Solution Highlight
                          </span>

                          <span className="
                            font-body
                            text-[12px] lg:text-[13px]
                            font-medium
                            leading-relaxed
                            text-slate-700
                            break-words
                          ">
                            {sol.highlight}
                          </span>

                        </div>

                      </div>
                    )}

                    {/* Compliance Information */}
                    {sol.compliance &&
                      sol.compliance !== sol.industry && (
                        <div className="
                          flex items-start gap-2
                          text-slate-600
                        ">
                          <span
                            className="material-symbols-outlined text-[17px] text-light-primary shrink-0"
                            aria-hidden="true"
                          >
                            policy
                          </span>

                          <span className="
                            font-body
                            text-[12px]
                            leading-relaxed
                            break-words min-w-0
                          ">
                            {sol.compliance}
                          </span>
                        </div>
                      )}

                    {/* Card Footer */}
                    <footer className="
                      mt-auto pt-4
                      flex flex-col gap-3
                      border-t border-slate-100
                    ">

                      {/* Request Proposal */}
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate('quote', {
                            prefill: {
                              notes:
                                `Interested in solution: ${sol.title} (${sol.industry}).`,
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