import { SafeImage } from '../SafeImage';
import { isSafeLink } from '../../lib/api';
import type { NavigateFn, ProjectItem } from '../../types';

interface ProjectsPreviewSectionProps {
  projects: ProjectItem[];
  onNavigate: NavigateFn;
}

export function ProjectsPreviewSection({ projects, onNavigate }: ProjectsPreviewSectionProps) {
  if (projects.length === 0) return null;

  return (
    <section className="py-16 lg:py-24 bg-light-surface">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div data-gsap="reveal" className="flex flex-col gap-2">
            <span className="font-mono text-mono-md text-light-primary">Portfolio</span>
            <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface">
              Recent Software Work
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="self-start md:self-auto font-label text-label-md text-light-primary hover:underline cursor-pointer"
          >
            View All Projects →
          </button>
        </div>
        <div data-gsap-group className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {projects.slice(0, 3).map((project) => (
            <article
              key={project.id}
              data-gsap="reveal"
              className="h-full flex flex-col justify-between gap-4 p-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:shadow-md hover:border-light-primary/50 hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="flex flex-col gap-3">
                {project.imageUrl && isSafeLink(project.imageUrl) && (
                  <SafeImage
                    src={project.imageUrl}
                    alt={project.title}
                    className="w-full h-44 object-cover rounded-lg border border-light-outline-variant"
                    fallbackLabel={project.title}
                  />
                )}
                <span className="font-mono text-body-sm text-light-primary">{project.kicker}</span>
                <h3 className="font-title text-title-lg text-light-on-surface">{project.title}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-3">
                  {project.description}
                </p>
              </div>
              <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-3">
                <span className="font-label text-label-sm text-light-on-surface">
                  {project.outcome}
                </span>
                <span className="font-mono text-body-sm text-light-on-surface-variant shrink-0">
                  {project.duration}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
