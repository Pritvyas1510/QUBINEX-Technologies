import { useEffect, useRef, useState } from 'react';
import { ProjectsGridSection, type ProjectFilter } from '../components/projects/ProjectsGridSection';
import { ProjectsHeroSection } from '../components/projects/ProjectsHeroSection';
import { useGsapPageAnimations } from '../lib/animations';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadProjectsThunk } from '../store/slices/catalogSlice';
import type { NavigateFn } from '../types';

interface ProjectsPageProps {
  onNavigate: NavigateFn;
}

export function ProjectsPage({ onNavigate }: ProjectsPageProps) {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const dispatch = useAppDispatch();
  const projects = useAppSelector((state) => state.catalog.projects);
  const loading = useAppSelector((state) => state.catalog.loading.projects);
  const fetchedAt = useAppSelector((state) => state.catalog.fetchedAt.projects);
  const [filter, setFilter] = useState<ProjectFilter>('all');

  useEffect(() => {
    void dispatch(loadProjectsThunk());
  }, [dispatch]);

  useGsapPageAnimations(pageRef, [loading, filter, projects.length]);

  return (
    <div ref={pageRef}>
      <ProjectsHeroSection />
      <ProjectsGridSection
        projects={projects}
        filter={filter}
        loading={loading}
        fetchedAt={fetchedAt}
        onChangeFilter={setFilter}
        onNavigate={onNavigate}
      />
    </div>
  );
}
