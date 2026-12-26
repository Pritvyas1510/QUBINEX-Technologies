const PRACTICES = [
  {
    icon: 'code_blocks',
    title: 'Web & SaaS Engineering',
    role: 'React, TypeScript & Node.js',
    description:
      'Responsive web platforms, customer portals, and multi-tenant SaaS products engineered for speed and long-term maintainability.',
  },
  {
    icon: 'smartphone',
    title: 'Mobile App Development',
    role: 'iOS, Android & Cross-Platform',
    description:
      'Smooth mobile experiences integrated cleanly with REST/GraphQL APIs, authentication, push notifications, and offline storage.',
  },
  {
    icon: 'api',
    title: 'Backend APIs & Automation',
    role: 'APIs, Databases & AI',
    description:
      'Reliable backend services, MongoDB/SQL schemas, third-party integrations, and practical workflow automation features.',
  },
  {
    icon: 'shield_lock',
    title: 'QA & Application Security',
    role: 'Testing, Auth & Hardening',
    description:
      'Automated test coverage, token/OTP-based authentication, role permissions, and OWASP-aligned code quality standards.',
  },
];

export function CorePracticesSection() {
  return (
    <section className="py-16 lg:py-24 bg-light-surface-container-low border-y border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-12">
        <div className="flex flex-col gap-3 max-w-2xl">
          <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface text-balance">
            Core Software Practices
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            Dedicated specialist tracks covering the full product design and software development lifecycle.
          </p>
        </div>

        <div data-gsap-group className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {PRACTICES.map((practice) => (
            <article
              key={practice.title}
              data-gsap="reveal"
              className="h-full flex flex-col gap-4 p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:border-light-primary/50 hover:-translate-y-0.5 transition-all duration-200"
            >
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-light-surface-container-low text-light-primary">
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  {practice.icon}
                </span>
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-title text-title-lg text-light-on-surface">{practice.title}</h3>
                <span className="font-label text-label-sm text-light-primary">{practice.role}</span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                {practice.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
