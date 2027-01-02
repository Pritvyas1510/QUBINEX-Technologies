import { useState } from 'react';

import { Loader } from '../Loader';
import { SafeImage } from '../SafeImage';
import { isSafeLink } from '../../lib/api';

import type {
  NavigateFn,
  ProjectCategory,
  ProjectItem,
} from '../../types';

// =====================================================
// FILTER CONFIGURATION
// =====================================================

export type ProjectFilter =
  | 'all'
  | ProjectCategory;

const FILTER_OPTIONS: Array<{
  id: ProjectFilter;
  label: string;
}> = [
  {
    id: 'all',
    label: 'All Projects',
  },
  {
    id: 'software',
    label: 'Software & Apps',
  },
  {
    id: 'security',
    label: 'Security & AI',
  },
  {
    id: 'cloud',
    label: 'Deployment & Support',
  },
];

// =====================================================
// TYPES
// =====================================================

interface ProjectsGridSectionProps {
  projects: ProjectItem[];
  filter: ProjectFilter;
  loading: boolean;
  fetchedAt?: number | null;
  onChangeFilter: (next: ProjectFilter) => void;
  onNavigate: NavigateFn;
}

// =====================================================
// TECHNOLOGY STACK HELPER
// =====================================================

function getStackItems(stack: string): string[] {
  if (!stack) return [];

  return Array.from(
    new Set(
      stack
        .split(/[·,|;]/)
        .map((item) => item.trim())
        .filter(Boolean)
    )
  );
}

// =====================================================
// PROJECT CARD
// =====================================================

function ProjectCard({
  project,
  onNavigate,
}: {
  project: ProjectItem;
  onNavigate: NavigateFn;
}) {
  const [expanded, setExpanded] =
    useState(false);

  const stackItems =
    getStackItems(project.stack);

  const hasImage =
    Boolean(project.imageUrl) &&
    isSafeLink(project.imageUrl);

  const description =
    project.description.trim();

  const isLongDescription =
    description.length > 200;

  const visibleDescription =
    !expanded && isLongDescription
      ? `${description.slice(0, 200).trimEnd()}...`
      : description;

  return (
    <article
      data-gsap="reveal"
      className="group min-w-0 h-full flex flex-col rounded-xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden shadow-sm hover:shadow-md hover:border-light-primary/40 hover:-translate-y-0.5 transition-all duration-200"
    >

      {/* =============================================
          PROJECT COVER IMAGE
          ============================================= */}

      <div className="p-3 pb-0">

        <div className="w-full overflow-hidden rounded-lg border border-light-outline-variant/60 bg-light-surface-container-low">

          {hasImage ? (
            <SafeImage
              src={project.imageUrl}
              alt={project.title}
              className="block w-full h-auto rounded-lg"
              fallbackLabel={project.title}
              fallbackIcon="deployed_code"
            />
          ) : (
            <div className="aspect-video w-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-blue-50 to-cyan-50">

              <span
                className="material-symbols-outlined text-[36px] text-light-primary/60"
                aria-hidden="true"
              >
                deployed_code
              </span>

              <span className="px-3 text-center font-label text-xs text-light-on-surface-variant">
                {project.title}
              </span>

            </div>
          )}

        </div>

      </div>

      {/* =============================================
          PROJECT CONTENT
          ============================================= */}

      <div className="flex flex-col flex-1 gap-3 p-4">

        {/* Industry & Timeline */}

        <header className="flex flex-wrap items-center justify-between gap-2">

          {project.kicker && (
            <span className="inline-flex items-center px-2 py-1 rounded-md bg-light-primary/10 text-light-primary font-label text-[10px] font-semibold">
              {project.kicker}
            </span>
          )}

          {project.duration && (
            <span className="inline-flex items-center gap-1 font-body text-[11px] text-light-on-surface-variant">

              <span
                className="material-symbols-outlined text-[15px]"
                aria-hidden="true"
              >
                schedule
              </span>

              {project.duration}

            </span>
          )}

        </header>

        {/* Project Title */}

        <h3 className="font-title text-[16px] md:text-[17px] font-semibold leading-snug text-brand-navy group-hover:text-light-primary transition-colors">

          {project.title}

        </h3>

        {/* Project Description */}

        <div className="flex flex-col gap-1">

          <p className="font-body text-[13px] leading-relaxed text-light-on-surface-variant whitespace-pre-line">

            {visibleDescription}

          </p>

          {isLongDescription && (
            <button
              type="button"
              aria-expanded={expanded}
              aria-label={`${expanded ? 'Show less about' : 'Read more about'} ${project.title}`}
              onClick={() =>
                setExpanded((previous) => !previous)
              }
              className="self-start font-label text-[11px] font-semibold text-light-primary hover:underline cursor-pointer"
            >

              {expanded
                ? 'Show Less'
                : 'Read More'}

            </button>
          )}

        </div>

        {/* =============================================
            TECHNOLOGY STACK
            ============================================= */}

        {stackItems.length > 0 && (
          <div className="flex flex-col gap-2">

            <div className="flex items-center gap-1.5">

              <span
                className="material-symbols-outlined text-[15px] text-light-primary"
                aria-hidden="true"
              >
                memory
              </span>

              <span className="font-label text-[10px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                Technology Stack
              </span>

            </div>

            <div className="flex flex-wrap gap-1.5">

              {stackItems.map((technology) => (
                <span
                  key={technology}
                  className="max-w-full inline-flex items-center gap-1 px-2 py-1 rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-[10px] font-medium text-light-on-surface break-words"
                >

                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-light-primary shrink-0"
                  />

                  {technology}

                </span>
              ))}

            </div>
          </div>
        )}

        {/* =============================================
            PROJECT OUTCOME
            ============================================= */}

        {project.outcome && (
          <div className="mt-auto">

            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-emerald-50/70 border border-emerald-100">

              <span
                className="material-symbols-outlined text-[19px] text-emerald-600 shrink-0"
                aria-hidden="true"
              >
                task_alt
              </span>

              <div className="flex flex-col gap-0.5 min-w-0">

                <span className="font-label text-[10px] uppercase tracking-wide font-semibold text-emerald-700">
                  Project Outcome
                </span>

                <span className="font-body text-[12px] leading-relaxed font-medium text-emerald-900">
                  {project.outcome}
                </span>

              </div>

            </div>

          </div>
        )}

        {/* =============================================
            CARD FOOTER
            ============================================= */}

        <footer
          className={`pt-3 border-t border-light-outline-variant flex items-center justify-end ${
            !project.outcome
              ? 'mt-auto'
              : ''
          }`}
        >

          <button
            type="button"
            onClick={() =>
              onNavigate('contact', {
                prefill: {
                  topic:
                    'Custom Software Development',

                  notes:
                    `Requesting details about ${project.title}.`,
                },
              })
            }
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-light-primary/5 border border-light-primary/15 text-light-primary font-label text-[11px] font-semibold hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors duration-200 cursor-pointer"
          >

            Discuss This Project

            <span
              className="material-symbols-outlined text-[16px]"
              aria-hidden="true"
            >
              arrow_forward
            </span>

          </button>

        </footer>

      </div>
    </article>
  );
}

// =====================================================
// MAIN PROJECTS GRID
// =====================================================

export function ProjectsGridSection({
  projects,
  filter,
  loading,
  fetchedAt,
  onChangeFilter,
  onNavigate,
}: ProjectsGridSectionProps) {
  const visibleProjects =
    projects.filter(
      (project) =>
        filter === 'all' ||
        project.category === filter
    );

  const initialLoading =
    loading && fetchedAt == null;

  return (
    <section className="py-8 lg:py-12 bg-light-surface">

      {/* =============================================
          STICKY FILTER NAVIGATION
          ============================================= */}

      <div className="sticky top-[81px] z-30 bg-light-surface/95 backdrop-blur-md border-b border-light-outline-variant">

        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">

          <h2 className="font-title text-[17px] md:text-[18px] font-semibold text-brand-navy tabular-nums shrink-0">

            Published Work

            {!initialLoading &&
              ` (${visibleProjects.length})`}

          </h2>

          {/* Existing Filter Design */}

          <div className="max-w-full overflow-x-auto">

            <div
              role="group"
              aria-label="Filter projects by category"
              className="inline-flex gap-2 p-1.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant"
            >

              {FILTER_OPTIONS.map((option) => {
                const isSelected =
                  filter === option.id;

                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      onChangeFilter(option.id)
                    }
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
        </div>
      </div>

      {/* =============================================
          PROJECT DIRECTORY
          ============================================= */}

      <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-6 lg:pt-8">

        {initialLoading ? (

          <Loader
            fullScreen={false}
            message="Loading portfolio"
          />

        ) : visibleProjects.length === 0 ? (

          /* Empty State */

          <div className="min-h-[220px] p-8 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col items-center justify-center text-center gap-3">

            <div className="w-12 h-12 rounded-xl bg-light-primary/10 text-light-primary flex items-center justify-center">

              <span
                className="material-symbols-outlined text-[26px]"
                aria-hidden="true"
              >
                folder_open
              </span>

            </div>

            <h3 className="font-title text-base font-semibold text-brand-navy">

              {projects.length === 0
                ? 'Portfolio Coming Soon'
                : 'No Projects in This Category'}

            </h3>

            <p className="font-body text-[13px] leading-relaxed text-light-on-surface-variant max-w-md">

              {projects.length === 0
                ? 'Discuss your upcoming software project with our team.'
                : 'Explore other categories to discover more projects.'}

            </p>

            {filter !== 'all' &&
              projects.length > 0 ? (

              <button
                type="button"
                onClick={() =>
                  onChangeFilter('all')
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-light-primary text-light-on-primary font-label text-xs hover:bg-light-primary-container cursor-pointer"
              >

                <span
                  className="material-symbols-outlined text-[16px]"
                  aria-hidden="true"
                >
                  restart_alt
                </span>

                View All Projects

              </button>

            ) : (

              <button
                type="button"
                onClick={() =>
                  onNavigate('quote')
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-light-primary text-light-on-primary font-label text-xs hover:bg-light-primary-container cursor-pointer"
              >

                Request a Quote

                <span
                  className="material-symbols-outlined text-[16px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>

              </button>

            )}

          </div>

        ) : (

          /* Responsive Project Cards */

          <div
            data-gsap-group
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch"
          >

            {visibleProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onNavigate={onNavigate}
              />
            ))}

          </div>

        )}

      </div>
    </section>
  );
}