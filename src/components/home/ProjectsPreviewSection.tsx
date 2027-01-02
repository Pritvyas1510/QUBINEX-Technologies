import { SafeImage } from '../SafeImage';
import { isSafeLink } from '../../lib/api';

import type {
  NavigateFn,
  ProjectItem,
} from '../../types';

interface ProjectsPreviewSectionProps {
  projects: ProjectItem[];
  onNavigate: NavigateFn;
}

export function ProjectsPreviewSection({
  projects,
  onNavigate,
}: ProjectsPreviewSectionProps) {
  if (projects.length === 0) {
    return null;
  }

  return (
    <section className="py-12 lg:py-16 bg-light-surface">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">

        {/* Section Header */}

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">

          <div
            data-gsap="reveal"
            className="flex flex-col gap-2"
          >
            <span className="font-mono text-xs font-medium tracking-wide text-light-primary">
              Portfolio
            </span>

            <h2 className="font-display text-xl md:text-2xl lg:text-2xl font-semibold tracking-tight text-light-on-surface">
              Recent Software Work
            </h2>
          </div>

          <button
            type="button"

            onClick={() =>
              onNavigate('projects')
            }

            className="self-start md:self-auto inline-flex items-center gap-2 text-sm font-semibold text-light-primary hover:underline cursor-pointer"
          >
            View All Projects

            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              arrow_forward
            </span>

          </button>

        </div>

        {/* Portfolio Cards */}

        <div
          data-gsap-group
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch"
        >

          {projects.slice(0, 3).map((project) => (

            <article
              key={project.id}
              data-gsap="reveal"

              className="group h-full flex flex-col overflow-hidden rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:shadow-md hover:border-light-primary/40 transition-all duration-200"
            >

              {/* Project Cover Image */}

              {project.imageUrl &&
                isSafeLink(project.imageUrl) && (

                <div className="p-3 pb-0">

                  <div className="relative w-full aspect-[3/2] overflow-hidden rounded-lg bg-white border border-light-outline-variant/60">

                    <SafeImage
                      src={project.imageUrl}

                      alt={project.title}

                      className="block w-full h-full object-contain"

                      fallbackLabel={project.title}
                    />

                  </div>

                </div>

              )}

              {/* Project Details */}

              <div className="p-4 sm:p-5 flex flex-col flex-1 gap-3">

                {/* Industry and Category */}

                <span className="font-mono text-[11px] font-medium leading-relaxed text-light-primary">
                  {project.kicker}
                </span>

                {/* Project Title */}

                <h3 className="font-title text-base sm:text-lg font-semibold leading-snug text-light-on-surface">
                  {project.title}
                </h3>

                {/* Project Description */}

                <p className="font-body text-sm leading-relaxed text-light-on-surface-variant line-clamp-3">
                  {project.description}
                </p>

                {/* Project Outcome and Timeline */}

                <div className="mt-auto pt-3 border-t border-light-outline-variant/70 flex flex-wrap items-start justify-between gap-2">

                  <span className="flex-1 min-w-0 font-label text-xs font-medium leading-relaxed text-light-on-surface break-words">
                    {project.outcome}
                  </span>

                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-light-surface-container-low font-mono text-[11px] font-medium text-light-on-surface-variant shrink-0">

                    <span
                      className="material-symbols-outlined text-[14px]"
                      aria-hidden="true"
                    >
                      schedule
                    </span>

                    {project.duration}

                  </span>

                </div>

              </div>

            </article>

          ))}

        </div>

      </div>

    </section>
  );
}