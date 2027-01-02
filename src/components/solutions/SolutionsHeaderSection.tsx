export function SolutionsHeaderSection() {
  return (
   <section className="relative overflow-hidden py-16 lg:py-20 bg-gradient-to-b from-light-surface-container-low to-light-surface bg-hero-grid border-b border-light-outline-variant">

  <div
    data-gsap="orb"
    aria-hidden="true"
    className="pointer-events-none absolute -top-20 right-12 w-72 h-72 rounded-full bg-brand-cyan/15 blur-3xl"
  />

  <div className="relative max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-5">

    <span
      data-gsap="hero"
      className="font-mono text-mono-md text-light-primary"
    >
      QUBINEX Technologies · Industry Solutions
    </span>

    <h1
      data-gsap="hero"
      className="font-display text-display-lg-mobile md:text-display-lg text-brand-navy text-balance max-w-4xl"
    >
      Intelligent Solutions.{" "}

      <span className="qtx-animated-gradient bg-gradient-to-r from-light-primary via-brand-cyan to-blue-700 bg-clip-text text-transparent">
        Real Business Impact.
      </span>
    </h1>

    <p
      data-gsap="hero"
      className="font-body text-body-lg text-light-on-surface-variant max-w-3xl text-pretty leading-relaxed"
    >
      We develop industry-focused digital solutions that
      simplify complex operations, enhance productivity,
      and support sustainable business growth through
      intelligent automation and scalable technology.
    </p>

  </div>

</section>
  );
}
