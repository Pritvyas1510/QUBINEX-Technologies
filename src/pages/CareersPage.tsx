import { useEffect, useRef, useState } from 'react';

import { CareerApplyModal } from '../components/CareerApplyModal';
import { CareersBenefitsSection } from '../components/careers/CareersBenefitsSection';
import { CareersHeroSection } from '../components/careers/CareersHeroSection';

import {
  OpenPositionsSection,
  type DeptFilter,
} from '../components/careers/OpenPositionsSection';

import { useGsapPageAnimations } from '../lib/animations';

import {
  useAppDispatch,
  useAppSelector,
} from '../store/hooks';

import {
  loadJobsThunk,
} from '../store/slices/catalogSlice';

import type { JobItem } from '../types';

export function CareersPage() {
  const pageRef = useRef<HTMLDivElement | null>(null);

  const dispatch = useAppDispatch();

  // Career catalog state
  const jobs = useAppSelector(
    (state) => state.catalog.jobs
  );

  const loading = useAppSelector(
    (state) => state.catalog.loading.jobs
  );

  const fetchedAt = useAppSelector(
    (state) => state.catalog.fetchedAt.jobs
  );

  const failed = useAppSelector(
    (state) => state.catalog.failed.jobs
  );

  // Local UI state
  const [dept, setDept] =
    useState<DeptFilter>('all');

  const [activeJob, setActiveJob] =
    useState<JobItem | null>(null);

  // Existing jobs without vacancy information
  // remain available for backward compatibility.
  const openJobs = jobs.filter(
    (job) => job.vacancies !== 0
  );

  const initialLoading =
    fetchedAt === null && !failed;

  const initialError =
    failed && fetchedAt === null;

  // Load career opportunities from the API
  useEffect(() => {
    void dispatch(loadJobsThunk());
  }, [dispatch]);

  // Page animations
  useGsapPageAnimations(pageRef, [
    loading,
    failed,
    dept,
    jobs.length,
    openJobs.length,
  ]);

  // Retry failed catalog request
  const retryJobs = () => {
    void dispatch(loadJobsThunk());
  };

  // Scroll below the fixed navigation bar
  const scrollToRoles = () => {
    const element =
      document.getElementById('open-roles');

    if (!element) return;

    const navbarOffset = 90;

    const position =
      element.getBoundingClientRect().top +
      window.scrollY -
      navbarOffset;

    const prefersReducedMotion =
      window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

    window.scrollTo({
      top: Math.max(0, position),
      behavior: prefersReducedMotion
        ? 'auto'
        : 'smooth',
    });
  };

  // Open application only for available positions
  const handleApply = (job: JobItem) => {
    const currentJob = jobs.find(
      (item) => item.id === job.id
    );

    if (!currentJob || currentJob.vacancies === 0) {
      return;
    }

    setActiveJob(currentJob);
  };

  const closeApplication = () => {
    setActiveJob(null);
  };

  return (
    <div ref={pageRef}>
      {/* Career Hero Section */}

      <CareersHeroSection
        jobCount={openJobs.length}
        loading={initialLoading || initialError}
        onBrowseRoles={scrollToRoles}
      />

      {/* Career Benefits */}

      <CareersBenefitsSection />

      {/* Career API Error */}

      {failed && (
        <section
          id={initialError ? 'open-roles' : undefined}
          className="bg-light-surface py-6"
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div
              role="alert"
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-xl border border-amber-200 bg-amber-50"
            >
              <div className="flex items-start gap-3">
                <span
                  className="material-symbols-outlined text-[24px] text-amber-600"
                  aria-hidden="true"
                >
                  cloud_off
                </span>

                <div>
                  <h3 className="font-title text-sm font-semibold text-amber-900">
                    Unable to refresh career opportunities
                  </h3>

                  <p className="mt-1 font-body text-sm text-amber-800">
                    {fetchedAt !== null
                      ? 'Showing the last available career listings. Please retry to get the latest openings.'
                      : 'We could not load the current openings. Please try again.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={retryJobs}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-sm hover:bg-light-primary-container disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
              >
                <span
                  className={`material-symbols-outlined text-[18px] ${
                    loading
                      ? 'motion-safe:animate-spin'
                      : ''
                  }`}
                  aria-hidden="true"
                >
                  refresh
                </span>

                {loading ? 'Retrying...' : 'Try Again'}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Career Opportunities */}

      {!initialError && (
        <OpenPositionsSection
          jobs={jobs}
          dept={dept}
          loading={initialLoading || loading}
          fetchedAt={fetchedAt}
          onChangeDept={setDept}
          onApply={handleApply}
        />
      )}

      {/* Job Application Modal */}

      {activeJob && (
        <CareerApplyModal
          job={activeJob}
          onClose={closeApplication}
        />
      )}
    </div>
  );
}