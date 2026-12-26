import { useEffect, useRef, useState } from 'react';
import { ServicesCtaSection } from '../components/services/ServicesCtaSection';
import { ServicesGridSection, type ServiceFilterId } from '../components/services/ServicesGridSection';
import { ServicesHeaderSection } from '../components/services/ServicesHeaderSection';
import { useGsapPageAnimations } from '../lib/animations';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadServicesThunk } from '../store/slices/catalogSlice';
import type { NavigateFn } from '../types';

interface ServicesPageProps {
  onNavigate: NavigateFn;
}

export function ServicesPage({ onNavigate }: ServicesPageProps) {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const dispatch = useAppDispatch();
  const services = useAppSelector((state) => state.catalog.services);
  const loading = useAppSelector((state) => state.catalog.loading.services);
  const fetchedAt = useAppSelector((state) => state.catalog.fetchedAt.services);
  const [filter, setFilter] = useState<ServiceFilterId>('all');

  useEffect(() => {
    void dispatch(loadServicesThunk());
  }, [dispatch]);

  useGsapPageAnimations(pageRef, [loading, filter, services.length]);

  return (
    <div ref={pageRef}>
      <ServicesHeaderSection />
      <ServicesGridSection
        services={services}
        filter={filter}
        loading={loading}
        fetchedAt={fetchedAt}
        onChangeFilter={setFilter}
        onNavigate={onNavigate}
      />
      <ServicesCtaSection onNavigate={onNavigate} />
    </div>
  );
}
