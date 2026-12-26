import type { NavigateFn } from '../../types';

interface CoreStackSectionProps {
  onNavigate: NavigateFn;
}

const CORE_CAPABILITIES = [
  { label: 'Full-Stack Development', route: 'services' as const },
  { label: 'AI & ML Engineering', route: 'services' as const },
  { label: 'Mobile Apps', route: 'services' as const },
  { label: 'SaaS Platforms', route: 'solutions' as const },
  { label: 'API & Backend Systems', route: 'services' as const },
  { label: 'UI/UX Product Design', route: 'projects' as const },
];

export function CoreStackSection({ onNavigate }: CoreStackSectionProps) {
  return (
    <section
      aria-label="Core Engineering Focus"
      className="py-8 bg-light-surface-container-lowest border-y border-light-outline-variant"
    >
      <div
        data-gsap="reveal"
        className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-wrap items-center justify-between gap-6"
      >
        <span className="font-label text-label-md text-light-on-surface-variant whitespace-nowrap">
          Core capabilities
        </span>
        <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
          {CORE_CAPABILITIES.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigate(item.route)}
              className="font-title text-title-md lg:text-title-lg text-brand-navy/85 hover:text-light-primary transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
