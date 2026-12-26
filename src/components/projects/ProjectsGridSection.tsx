import { Loader } from '../Loader';
import { SafeImage } from '../SafeImage';
import { isSafeLink } from '../../lib/api';
import type { NavigateFn, ProjectCategory, ProjectItem } from '../../types';

export type ProjectFilter = 'all' | ProjectCategory;

const FILTER_OPTIONS: Array<{ id: ProjectFilter; label: string }> = [
  { id: 'all', label: 'All Projects' },
  { id: 'software', label: 'Software & Apps' },
  { id: 'security', label: 'Security & AI' },
  { id: 'cloud', label: 'Deployment & Support' },
];

interface ProjectsGridSectionProps {
  projects: ProjectItem[];
  filter: ProjectFilter;
  loading: boolean;
  fetchedAt?: number | null;
  onChangeFilter: (next: ProjectFilter) => void;
  onNavigate: NavigateFn;
}

export function ProjectsGridSection({
  projects,
  filter,
  loading,
  fetchedAt,
  onChangeFilter,
  onNavigate,
}: ProjectsGridSectionProps) {
  const visibleProjects = projects.filter(
    (project) => filter === 'all' || project.category === filter
  );

  return (
    <section className="py-16 lg:py-24 bg-light-surface">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <h2 className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            Published Work ({visibleProjects.length})
          </h2>

          <div
            role="tablist"
            aria-label="Filter projects by practice"
            className="inline-flex flex-wrap gap-2 p-1.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant"
          >
            {FILTER_OPTIONS.map((option) => {
              const isSelected = filter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onChangeFilter(option.id)}
                  className={`px-4 py-2 rounded-md font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary shadow-xs'
                      : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-lowest'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {loading && !fetchedAt ? (
          <Loader fullScreen={false} message="Loading portfolio" />
        ) : visibleProjects.length === 0 ? (
          <div className="p-12 rounded-xl bg-light-surface-container-low border border-light-outline-variant text-center flex flex-col items-center gap-4">
            <span className="material-symbols-outlined text-display-md text-light-primary" aria-hidden="true">
              inventory_2
            </span>
            <p className="font-title text-title-lg text-light-on-surface">
              No projects published in this category yet
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant max-w-md">
              We only showcase real client engagements. Request a quote to discuss your upcoming web, mobile, or custom software project.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('quote')}
              className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
            >
              Request a Quote
            </button>
          </div>
        ) : (
          <div data-gsap-group className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {visibleProjects.map((project) => (
              <article
                key={project.id}
                data-gsap="reveal"
                className="h-full flex flex-col justify-between gap-5 p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:shadow-md hover:border-light-primary/50 hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="flex flex-col gap-3">
                  {project.imageUrl && isSafeLink(project.imageUrl) && (
                    <SafeImage
                      src={project.imageUrl}
                      alt={project.title}
                      className="w-full h-52 object-cover rounded-lg border border-light-outline-variant"
                      fallbackLabel={project.title}
                    />
                  )}
                  <header className="flex items-center justify-between gap-4">
                    <span className="font-label text-label-sm text-light-primary">
                      {project.kicker}
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums shrink-0">
                      {project.duration}
                    </span>
                  </header>
                  <h3 className="font-title text-title-lg text-light-on-surface">{project.title}</h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {project.description}
                  </p>
                  {project.stack && (
                    <span className="font-mono text-body-sm text-light-on-surface-variant">
                      Stack: {project.stack}
                    </span>
                  )}
                </div>
                <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-between gap-4">
                  <span className="font-label text-label-md text-light-on-surface tabular-nums">
                    {project.outcome}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('contact', {
                        prefill: {
                          topic: 'Custom Software Development',
                          notes: `Requesting details about ${project.title}.`,
                        },
                      })
                    }
                    className="font-label text-label-md text-light-primary hover:underline cursor-pointer shrink-0"
                  >
                    Ask About This Work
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
