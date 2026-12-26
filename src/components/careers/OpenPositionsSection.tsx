import { Loader } from '../Loader';
import type { JobDept, JobItem } from '../../types';

export type DeptFilter = 'all' | JobDept;

const DEPT_TABS: Array<{ id: DeptFilter; label: string }> = [
  { id: 'all', label: 'All Roles' },
  { id: 'engineering', label: 'Software Engineering' },
  { id: 'security', label: 'QA & Security' },
  { id: 'cloud', label: 'DevOps & Support' },
  { id: 'internship', label: 'Internships' },
];

interface OpenPositionsSectionProps {
  jobs: JobItem[];
  dept: DeptFilter;
  loading: boolean;
  fetchedAt?: number | null;
  onChangeDept: (next: DeptFilter) => void;
  onApply: (role: JobItem) => void;
}

export function OpenPositionsSection({
  jobs,
  dept,
  loading,
  fetchedAt,
  onChangeDept,
  onApply,
}: OpenPositionsSectionProps) {
  const visibleRoles = jobs.filter((role) => dept === 'all' || role.department === dept);

  return (
    <section id="open-roles" className="py-16 lg:py-24 bg-light-surface">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface">
              Open Positions
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Filter by engineering practice to view current openings.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter roles by department"
            className="inline-flex flex-wrap gap-2 p-1.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant"
          >
            {DEPT_TABS.map((tab) => {
              const isSelected = dept === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onChangeDept(tab.id)}
                  className={`px-4 py-2 rounded-md font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change cursor-pointer ${
                    isSelected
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
          <Loader fullScreen={false} message="Loading open positions" />
        ) : visibleRoles.length === 0 ? (
          <div className="p-10 rounded-xl bg-light-surface-container-low border border-light-outline-variant text-center font-body text-body-md text-light-on-surface-variant">
            No open roles in this practice right now. Check back soon or explore other departments.
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {visibleRoles.map((role) => (
              <article
                key={role.id}
                className="p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-light-primary/60 hover:shadow-sm transition-all"
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <h3 className="font-title text-title-lg text-light-on-surface">{role.title}</h3>
                    <span className="text-light-outline" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono text-mono-md text-light-primary">
                      {role.employmentType}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {role.location}
                  </p>
                  {role.summary && (
                    <p className="font-body text-body-sm text-light-on-surface-variant max-w-3xl pt-1">
                      {role.summary}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onApply(role)}
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-light-surface-container-low text-light-primary border border-light-outline-variant font-label text-label-md whitespace-nowrap shrink-0 hover:bg-light-primary hover:text-light-on-primary transition-colors duration-state-change ease-state-change cursor-pointer"
                >
                  Apply for Role
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
