import type { NavigateFn, ServiceItem } from '../../types';

interface ServicesPreviewSectionProps {
  services: ServiceItem[];
  onNavigate: NavigateFn;
  onInquireService: (serviceTitle: string) => void;
}

export function ServicesPreviewSection({
  services,
  onNavigate,
  onInquireService,
}: ServicesPreviewSectionProps) {
  return (
    <section id="services" className="py-16 lg:py-24 bg-light-surface">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div data-gsap="reveal" className="flex flex-col gap-3 max-w-2xl">
            <span className="font-mono text-mono-md text-light-primary">Software Services</span>
            <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface text-balance">
              Custom Engineering Services
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              Every service listed here is pulled directly from our live catalog—built around real software delivery capabilities.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="self-start md:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-md hover:border-light-primary transition-colors cursor-pointer shrink-0"
          >
            <span>All Services</span>
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>

        {services.length === 0 ? (
          <div
            data-gsap="reveal"
            className="p-10 rounded-xl bg-light-surface-container-low border border-light-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-6"
          >
            <div className="flex flex-col gap-2 max-w-xl">
              <h3 className="font-title text-title-lg text-light-on-surface">
                Tailored Software Scopes Available on Request
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                No placeholder packages here. Share your web, mobile, API, or SaaS product goals to start a direct technical discussion with our team.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onInquireService('Custom Software Engineering')}
              className="self-start md:self-auto px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer shrink-0"
            >
              Start a Conversation
            </button>
          </div>
        ) : (
          <div data-gsap-group className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {services.slice(0, 6).map((item) => (
              <article
                key={item.id}
                data-gsap="reveal"
                className="h-full flex flex-col justify-between gap-4 p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:border-light-primary/50 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-light-surface-container-low text-light-primary">
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                        {item.icon || 'code_blocks'}
                      </span>
                    </span>
                    {item.stack && (
                      <span className="font-mono text-body-sm text-light-primary">{item.stack}</span>
                    )}
                  </div>
                  <h3 className="font-title text-title-lg text-light-on-surface">{item.title}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-3">
                    {item.description}
                  </p>
                </div>
                <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-3">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {item.timeline || 'Custom scope'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onInquireService(item.title)}
                    className="font-label text-label-sm text-light-primary hover:underline cursor-pointer shrink-0"
                  >
                    Inquire
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
