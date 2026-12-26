const BENEFITS = [
  {
    icon: 'code_blocks',
    title: 'Real Product Ownership',
    description:
      'Build production web, mobile, and SaaS features from architecture review through live release.',
  },
  {
    icon: 'home_work',
    title: 'Remote-First Flexibility',
    description:
      'Collaborate asynchronously with our software team from wherever you do your best engineering.',
  },
  {
    icon: 'school',
    title: 'Continuous Learning',
    description:
      'Hands-on mentorship across modern TypeScript, React, Node.js, database design, and testing.',
  },
  {
    icon: 'verified_user',
    title: 'Quality-Focused Culture',
    description:
      'Clean code reviews, documented APIs, and realistic sprint goals with zero unnecessary crunch.',
  },
];

export function CareersBenefitsSection() {
  return (
    <section className="py-16 bg-light-surface-container-low border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-10">
        <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
          Why Engineers Build at QUBINEX Technologies
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {BENEFITS.map((benefit) => (
            <article
              key={benefit.title}
              className="h-full flex flex-col gap-3 p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary/50 hover:-translate-y-0.5 transition-all duration-200"
            >
              <span
                className="material-symbols-outlined text-headline-lg text-light-primary"
                aria-hidden="true"
              >
                {benefit.icon}
              </span>
              <h3 className="font-title text-title-lg text-light-on-surface">{benefit.title}</h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {benefit.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
