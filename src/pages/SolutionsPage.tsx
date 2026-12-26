import { useEffect, useRef } from 'react';
import { SolutionsGridSection } from '../components/solutions/SolutionsGridSection';
import { SolutionsHeaderSection } from '../components/solutions/SolutionsHeaderSection';
import { useGsapPageAnimations } from '../lib/animations';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadSolutionsThunk } from '../store/slices/catalogSlice';
import type { NavigateFn } from '../types';

interface SolutionsPageProps {
  onNavigate: NavigateFn;
}

export function SolutionsPage({ onNavigate }: SolutionsPageProps) {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const dispatch = useAppDispatch();
  const solutions = useAppSelector((state) => state.catalog.solutions);
  const loading = useAppSelector((state) => state.catalog.loading.solutions);
  const fetchedAt = useAppSelector((state) => state.catalog.fetchedAt.solutions);

  useEffect(() => {
    void dispatch(loadSolutionsThunk());
  }, [dispatch]);

  useGsapPageAnimations(pageRef, [loading, solutions.length]);

  return (
    <div ref={pageRef}>
      <SolutionsHeaderSection />
      <SolutionsGridSection
        solutions={solutions}
        loading={loading}
        fetchedAt={fetchedAt}
        onNavigate={onNavigate}
      />
    </div>
  );
}
