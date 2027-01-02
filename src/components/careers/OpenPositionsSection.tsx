import { Loader } from '../Loader';
import type { JobDept, JobItem } from '../../types';

export type DeptFilter = 'all' | JobDept;

const DEPT_TABS: Array<{
  id: DeptFilter;
  label: string;
}> = [
  { id: 'all', label: 'All Roles' },
  { id: 'engineering', label: 'Software Development' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'full-stack', label: 'Full Stack' },
  { id: 'mobile', label: 'Mobile Development' },
  { id: 'ai-data', label: 'AI & Data' },
  { id: 'design', label: 'UI/UX Design' },
  { id: 'qa', label: 'QA & Testing' },
  { id: 'security', label: 'Security' },
  { id: 'cloud', label: 'DevOps & Support' },
  { id: 'business-development', label: 'Business Development' },
  { id: 'hr', label: 'Human Resources' },
  { id: 'internship', label: 'Internships' },
];

const DEPARTMENT_META: Record<
  JobDept,
  {
    icon: string;
    color: string;
    background: string;
  }
> = {
  engineering: {
    icon: 'code',
    color: 'text-blue-600',
    background: 'bg-blue-50',
  },
  frontend: {
    icon: 'web',
    color: 'text-blue-600',
    background: 'bg-blue-50',
  },
  backend: {
    icon: 'dns',
    color: 'text-emerald-600',
    background: 'bg-emerald-50',
  },
  'full-stack': {
    icon: 'layers',
    color: 'text-blue-600',
    background: 'bg-blue-50',
  },
  mobile: {
    icon: 'smartphone',
    color: 'text-cyan-600',
    background: 'bg-cyan-50',
  },
  'ai-data': {
    icon: 'psychology',
    color: 'text-violet-600',
    background: 'bg-violet-50',
  },
  design: {
    icon: 'design_services',
    color: 'text-violet-600',
    background: 'bg-violet-50',
  },
  qa: {
    icon: 'bug_report',
    color: 'text-amber-600',
    background: 'bg-amber-50',
  },
  security: {
    icon: 'verified_user',
    color: 'text-emerald-600',
    background: 'bg-emerald-50',
  },
  cloud: {
    icon: 'cloud',
    color: 'text-cyan-600',
    background: 'bg-cyan-50',
  },
  'business-development': {
    icon: 'trending_up',
    color: 'text-emerald-600',
    background: 'bg-emerald-50',
  },
  hr: {
    icon: 'groups',
    color: 'text-violet-600',
    background: 'bg-violet-50',
  },
  internship: {
    icon: 'school',
    color: 'text-blue-600',
    background: 'bg-blue-50',
  },
};

interface OpenPositionsSectionProps {
  jobs: JobItem[];
  dept: DeptFilter;
  loading: boolean;
  fetchedAt?: number | null;
  onChangeDept: (next: DeptFilter) => void;
  onApply: (role: JobItem) => void;
}

// Support both existing and new internship records.
function isInternship(role: JobItem): boolean {
  return (
    role.department === 'internship' ||
    role.employmentType
      .trim()
      .toLowerCase() === 'internship'
  );
}

function matchesDepartment(
  role: JobItem,
  filter: DeptFilter
): boolean {
  if (filter === 'all') {
    return true;
  }

  if (filter === 'internship') {
    return isInternship(role);
  }

  return role.department === filter;
}

export function OpenPositionsSection({
  jobs,
  dept,
  loading,
  fetchedAt,
  onChangeDept,
  onApply,
}: OpenPositionsSectionProps) {
  const visibleRoles = jobs.filter(
    role => matchesDepartment(role, dept)
  );

  const initialLoading =
    loading && fetchedAt == null;

  const catalogUnavailable =
    !loading &&
    fetchedAt === null &&
    jobs.length === 0;

  // Display only departments with published jobs.
  const availableTabs = DEPT_TABS.filter(
    tab =>
      tab.id === 'all' ||
      tab.id === dept ||
      jobs.some(role =>
        matchesDepartment(role, tab.id)
      )
  );

  return (
    <section
      id="open-roles"
      className="py-10 lg:py-14 bg-light-surface scroll-mt-[81px]"
    >

      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-6">

        {/* Sticky Career Header */}
        {/* Sticky Career Header & Department Filters */}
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
  {/* Open Positions Count */}
  <h2 className="font-headline text-headline-sm text-light-on-surface tabular-nums shrink-0">
    Open Positions

    {!initialLoading && !catalogUnavailable && (
      <> ({visibleRoles.length})</>
    )}
  </h2>

  {/* Department Filters */}
  <div
    role="group"
    aria-label="Filter roles by department"
    className="
      inline-flex flex-wrap
      gap-2 p-1.5
      rounded-lg
      bg-light-surface-container-low
      border border-light-outline-variant
    "
  >
    {availableTabs.map(tab => {
      const selected = dept === tab.id;

      return (
        <button
          key={tab.id}
          type="button"
          aria-pressed={selected}
          onClick={() => onChangeDept(tab.id)}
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
            message="Loading open positions"
          />

        ) : visibleRoles.length === 0 ? (

          /* Empty State */
          <div className="
            flex flex-col items-center
            text-center gap-4 p-10
            rounded-xl
            bg-white
            border border-light-outline-variant
          ">

            <div className="
              w-14 h-14
              flex items-center justify-center
              rounded-xl
              bg-blue-50 text-light-primary
            ">
              <span
                className="material-symbols-outlined text-[28px]"
                aria-hidden="true"
              >
                {catalogUnavailable
                  ? 'cloud_off'
                  : 'work_outline'}
              </span>
            </div>

            <h3 className="font-title text-[17px] font-semibold text-brand-navy">
              {catalogUnavailable
                ? 'Career Listings Currently Unavailable'
                : 'No Open Positions Available'}
            </h3>

            <p className="
              font-body text-[13px]
              text-light-on-surface-variant
              leading-relaxed max-w-md
            ">
              {catalogUnavailable
                ? 'Please check back shortly to view our latest career opportunities.'
                : 'Explore other departments or check back soon for new opportunities.'}
            </p>

            {dept !== 'all' && (
              <button
                type="button"
                onClick={() =>
                  onChangeDept('all')
                }
                className="
                  px-4 py-2.5
                  rounded-lg
                  bg-light-primary
                  text-white
                  font-label text-[12px]
                  font-semibold
                  cursor-pointer
                "
              >
                View All Positions
              </button>
            )}

          </div>

        ) : (

          /* Role Listings */
          <div className="flex flex-col gap-4">

            {visibleRoles.map(role => {
              const theme =
                DEPARTMENT_META[role.department] ??
                DEPARTMENT_META.engineering;

              const internship =
                isInternship(role);

              const noVacancies =
                role.vacancies === 0;

              const departmentLabel =
                DEPT_TABS.find(
                  tab => tab.id === role.department
                )?.label ?? 'Other';

              return (
                <article
                  key={role.id}
                  className="
                    group relative
                    overflow-hidden
                    rounded-xl
                    border border-slate-200
                    bg-white
                    shadow-sm
                    hover:border-blue-200
                    hover:shadow-md
                    transition-all duration-300
                  "
                >

                  {/* Left Accent Border */}
                  <div className="
                    absolute left-0 top-0 bottom-0
                    w-[3px]
                    bg-gradient-to-b
                    from-blue-500 to-cyan-400
                  " />

                  <div className="
                    flex flex-col
                    lg:flex-row lg:items-center
                    justify-between gap-5
                    p-5 lg:p-6
                  ">

                    {/* Role Content */}
                    <div className="
                      flex items-start gap-4
                      flex-1 min-w-0
                    ">

                      {/* Department Icon */}
                      <div
                        className={`
                          w-11 h-11
                          rounded-xl shrink-0
                          flex items-center justify-center
                          ${theme.background}
                          ${theme.color}
                          group-hover:scale-105
                          transition-transform duration-200
                        `}
                      >
                        <span
                          className="material-symbols-outlined text-[24px]"
                          aria-hidden="true"
                        >
                          {theme.icon}
                        </span>
                      </div>

                      <div className="flex flex-col gap-3 flex-1 min-w-0">

                        {/* Department Name */}
                        <span className="
                          font-label
                          text-[10px]
                          uppercase tracking-wider
                          font-semibold
                          text-slate-500
                        ">
                          {departmentLabel}
                        </span>

                        {/* Job Title */}
                        <h3 className="
                          font-title
                          text-[17px] lg:text-[18px]
                          font-semibold
                          text-brand-navy
                          leading-snug
                          break-words
                        ">
                          {role.title}
                        </h3>

                        {/* Employment Badges */}
                        <div className="flex flex-wrap items-center gap-2">

                          {role.employmentType && (
                            <span className="
                              px-2.5 py-1
                              rounded-md
                              bg-blue-50
                              border border-blue-100
                              text-blue-700
                              font-label
                              text-[11px]
                              font-semibold
                            ">
                              {role.employmentType}
                            </span>
                          )}

                          {role.schedule &&
                            role.schedule !== role.employmentType && (
                              <span className="
                                px-2.5 py-1
                                rounded-md
                                bg-slate-100
                                text-slate-600
                                font-label text-[11px]
                                font-medium
                              ">
                                {role.schedule}
                              </span>
                          )}

                          {role.workMode && (
                            <span className="
                              px-2.5 py-1
                              rounded-md
                              bg-emerald-50
                              border border-emerald-100
                              text-emerald-700
                              font-label text-[11px]
                              font-medium
                            ">
                              {role.workMode === 'Remote'
                                ? 'Remote / Online'
                                : role.workMode}
                            </span>
                          )}

                          {internship && role.stipendType && (
                            <span className="
                              px-2.5 py-1
                              rounded-md
                              bg-violet-50
                              text-violet-700
                              font-label text-[11px]
                              font-medium
                            ">
                              Stipend: {role.stipendType}
                            </span>
                          )}

                        </div>

                        {/* Job Information */}
                        <div className="
                          flex flex-wrap items-center
                          gap-x-5 gap-y-2
                        ">

                          {role.location && (
                            <div className="flex items-center gap-1.5">

                              <span
                                className="material-symbols-outlined text-[16px] text-slate-500"
                                aria-hidden="true"
                              >
                                location_on
                              </span>

                              <span className="
                                font-body
                                text-[12px]
                                text-slate-600
                              ">
                                {role.location}
                              </span>

                            </div>
                          )}

                          {role.duration && (
                            <div className="flex items-center gap-1.5">

                              <span
                                className="material-symbols-outlined text-[16px] text-slate-500"
                                aria-hidden="true"
                              >
                                calendar_month
                              </span>

                              <span className="font-body text-[12px] text-slate-600">
                                {role.duration}
                              </span>

                            </div>
                          )}

                          {typeof role.vacancies === 'number' && (
                            <div className="flex items-center gap-1.5">

                              <span
                                className="material-symbols-outlined text-[16px] text-slate-500"
                                aria-hidden="true"
                              >
                                groups
                              </span>

                              <span className="font-body text-[12px] text-slate-600">
                                {role.vacancies}{' '}
                                {role.vacancies === 1
                                  ? 'Vacancy'
                                  : 'Vacancies'}
                              </span>

                            </div>
                          )}

                        </div>

                        {/* Role Summary */}
                        {role.summary && (
                          <p className="
                            font-body
                            text-[13px]
                            leading-relaxed
                            text-slate-600
                            max-w-3xl
                            break-words
                          ">
                            {role.summary}
                          </p>
                        )}

                      </div>

                    </div>

                    {/* Apply Button */}
                    <div className="w-full lg:w-auto shrink-0">

                      <button
                        type="button"
                        disabled={noVacancies}
                        onClick={() => onApply(role)}
                        className="
                          group/button
                          w-full lg:w-auto
                          inline-flex items-center justify-center
                          gap-3
                          px-5 py-3
                          rounded-lg
                          bg-light-primary
                          text-white
                          font-label
                          text-[13px]
                          font-semibold
                          whitespace-nowrap
                          shadow-sm
                          hover:bg-brand-navy
                          transition-all duration-200
                          cursor-pointer
                          disabled:opacity-50
                          disabled:cursor-not-allowed
                        "
                      >
                        <span>
                          {noVacancies
                            ? 'Applications Closed'
                            : 'Apply Now'}
                        </span>

                        {!noVacancies && (
                          <span
                            className="
                              material-symbols-outlined
                              text-[18px]
                              group-hover/button:translate-x-0.5
                              transition-transform duration-200
                            "
                            aria-hidden="true"
                          >
                            arrow_forward
                          </span>
                        )}

                      </button>

                    </div>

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