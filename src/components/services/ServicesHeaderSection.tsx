export function ServicesHeaderSection() {
  return (
    <section className="relative overflow-hidden py-16 lg:py-20 bg-gradient-to-b from-light-surface-container-low to-light-surface bg-hero-grid border-b border-light-outline-variant">
      <div
        data-gsap="orb"
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-16 w-72 h-72 rounded-full bg-brand-cyan/15 blur-3xl"
      />
      <div className="relative max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-5 max-w-4xl">
        <span
          data-gsap="hero"
          className="font-mono text-mono-md text-light-primary"
        >
          QUBINEX Technologies · Engineering Services
        </span>
        <h1
          data-gsap="hero"
          className="font-display text-display-lg-mobile md:text-display-lg text-brand-navy text-balance"
        >
          Software Engineering Services
        </h1>
        <p
          data-gsap="hero"
          className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty"
        >
          From custom web &amp; mobile applications to APIs, automation, and ongoing maintenance—every service below is maintained live with zero dummy listings.
        </p>
      </div>
    </section>
  );
}
