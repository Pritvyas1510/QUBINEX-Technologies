import { useEffect, useRef, useState } from 'react';
import { CareerApplyModal } from '../components/CareerApplyModal';
import { CareersBenefitsSection } from '../components/careers/CareersBenefitsSection';
import { CareersHeroSection } from '../components/careers/CareersHeroSection';
import { OpenPositionsSection, type DeptFilter } from '../components/careers/OpenPositionsSection';
import { useGsapPageAnimations } from '../lib/animations';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadJobsThunk } from '../store/slices/catalogSlice';
import type { JobItem } from '../types';

export function CareersPage() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const dispatch = useAppDispatch();
  const jobs = useAppSelector((state) => state.catalog.jobs);
  const loading = useAppSelector((state) => state.catalog.loading.jobs);
  const fetchedAt = useAppSelector((state) => state.catalog.fetchedAt.jobs);
  const [dept, setDept] = useState<DeptFilter>('all');
  const [activeJob, setActiveJob] = useState<JobItem | null>(null);

  useEffect(() => {
    void dispatch(loadJobsThunk());
  }, [dispatch]);

  useGsapPageAnimations(pageRef, [loading, dept, jobs.length]);

  const scrollToRoles = () => {
    const el = document.getElementById('open-roles');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div ref={pageRef}>
      <CareersHeroSection
        jobCount={jobs.length}
        loading={loading}
        onBrowseRoles={scrollToRoles}
      />
      <CareersBenefitsSection />
      <OpenPositionsSection
        jobs={jobs}
        dept={dept}
        loading={loading}
        fetchedAt={fetchedAt}
        onChangeDept={setDept}
        onApply={setActiveJob}
      />
      {activeJob && (
        <CareerApplyModal job={activeJob} onClose={() => setActiveJob(null)} />
      )}
    </div>
  );
}
