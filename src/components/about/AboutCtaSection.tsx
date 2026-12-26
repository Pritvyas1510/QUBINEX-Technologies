import type { NavigateFn } from '../../types';

interface AboutCtaSectionProps {
  onNavigate: NavigateFn;
}

export function AboutCtaSection({ onNavigate }: AboutCtaSectionProps) {
  return (
    <section className="py-16 bg-light-surface">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div
          data-gsap="reveal"
          className="rounded-2xl bg-brand-navy text-light-on-primary p-8 lg:p-12 flex flex-col md:flex-row md:items-center justify-between gap-8"
        >
          <div className="flex flex-col gap-3 max-w-2xl">
            <h2 className="font-headline text-headline-lg text-light-on-primary text-balance">
              Want to Build With QUBINEX?
            </h2>
            <p className="font-body text-body-lg text-light-on-primary-container text-pretty">
              Explore our open roles or reach out to discuss your upcoming technical roadmap.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('careers', { sectionId: 'open-roles' })}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-light-primary-container text-light-on-primary font-label text-label-lg whitespace-nowrap shrink-0 hover:bg-light-primary transition-colors cursor-pointer"
            >
              View Open Roles
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
