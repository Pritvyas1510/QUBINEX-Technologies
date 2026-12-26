const VALUES = [
  {
    icon: 'flag',
    title: 'Our Mission',
    description:
      'Deliver dependable custom software products with clean architecture, thoughtful UX, and transparent engineering execution.',
  },
  {
    icon: 'visibility',
    title: 'Our Vision',
    description:
      'Be the trusted software engineering partner for founders and teams turning ambitious ideas into real, lasting digital products.',
  },
  {
    icon: 'verified',
    title: 'Core Values',
    description:
      'Code quality by default, honest technical guidance, security built into every flow, and clear communication throughout delivery.',
  },
];

export function MissionValuesSection() {
  return (
    <section className="py-16 bg-light-surface border-t border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-10">
        <div className="flex flex-col gap-2 max-w-2xl">
          <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface text-balance">
            Mission, Vision &amp; Values
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            The principles behind every product architecture, sprint review, and software release.
          </p>
        </div>
        <div data-gsap-group className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {VALUES.map((item) => (
            <article
              key={item.title}
              data-gsap="reveal"
              className="h-full flex flex-col gap-3 p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:border-light-primary/50 transition-colors"
            >
              <span className="material-symbols-outlined text-headline-lg text-light-primary" aria-hidden="true">
                {item.icon}
              </span>
              <h3 className="font-title text-title-lg text-light-on-surface">{item.title}</h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
