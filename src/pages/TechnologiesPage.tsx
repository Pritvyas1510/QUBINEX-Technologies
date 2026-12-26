import { useEffect, useMemo, useRef, useState } from 'react';
import { TechCategoryGrid } from '../components/technologies/TechCategoryGrid';
import { TechHeroSection } from '../components/technologies/TechHeroSection';
import { TECH_CATEGORIES } from '../data/techCategories';
import { useGsapPageAnimations } from '../lib/animations';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadTechnologiesThunk } from '../store/slices/catalogSlice';
import type { TechnologyCategory } from '../types';

export function TechnologiesPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  const dispatch = useAppDispatch();
  const technologies = useAppSelector((state) => state.catalog.technologies);
  const loading = useAppSelector((state) => state.catalog.loading.technologies);
  const fetchedAt = useAppSelector((state) => state.catalog.fetchedAt.technologies);
  const [activeFilter, setActiveFilter] = useState<'all' | TechnologyCategory>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    void dispatch(loadTechnologiesThunk());
  }, [dispatch]);

  const availableCategories = useMemo(() => {
    const present = new Set(technologies.map((t) => t.category));
    return TECH_CATEGORIES.filter((cat) => present.has(cat.id));
  }, [technologies]);

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    return availableCategories
      .filter((cat) => activeFilter === 'all' || cat.id === activeFilter)
      .map((cat) => {
        const items = technologies.filter((t) => {
          if (t.category !== cat.id) return false;
          if (!q) return true;
          return (
            t.name.toLowerCase().includes(q) ||
            t.description.toLowerCase().includes(q) ||
            cat.label.toLowerCase().includes(q)
          );
        });
        return { category: cat, items };
      })
      .filter((group) => group.items.length > 0);
  }, [availableCategories, technologies, activeFilter, query]);

  useGsapPageAnimations(pageRef, [loading, activeFilter, query, technologies.length]);

  const handleResetFilters = () => {
    setActiveFilter('all');
    setQuery('');
  };

  return (
    <div ref={pageRef}>
      <TechHeroSection
        technologies={technologies}
        availableCategories={availableCategories}
        activeFilter={activeFilter}
        query={query}
        onChangeFilter={setActiveFilter}
        onChangeQuery={setQuery}
      />
      <TechCategoryGrid
        loading={loading}
        fetchedAt={fetchedAt}
        totalCount={technologies.length}
        grouped={grouped}
        onResetFilters={handleResetFilters}
      />
    </div>
  );
}
