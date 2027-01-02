import { SafeImage } from '../SafeImage';
import { ASSETS } from '../../data/siteData';

export function ProductsHeroSection() {
  return (
    <section className="relative overflow-hidden py-16 lg:py-24 bg-gradient-to-b from-light-surface-container-low to-light-surface bg-hero-grid border-b border-light-outline-variant">

      <div
        data-gsap="orb"
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-10 w-72 h-72 rounded-full bg-brand-cyan/15 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

        {/* Hero Content */}
        <div className="lg:col-span-7 flex flex-col items-start gap-5">

          <span
            data-gsap="hero"
            className="font-mono text-mono-md text-light-primary"
          >
            QUBINEX Technologies · Products &amp; Innovation
          </span>

          <h1
            data-gsap="hero"
            className="font-display text-display-lg-mobile md:text-display-lg text-brand-navy text-balance"
          >
            Building Products.{" "}

            <span className="qtx-animated-gradient bg-gradient-to-r from-light-primary via-brand-cyan to-blue-700 bg-clip-text text-transparent">
              Turning Ideas into Reality.
            </span>
          </h1>

          <p
            data-gsap="hero"
            className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty leading-relaxed"
          >
            Explore our live software products, innovative
            prototypes, open-source projects, and upcoming
            digital solutions, built to solve real-world
            challenges through modern technology.
          </p>

        </div>

        {/* Hero Image */}
        <div data-gsap="hero" className="lg:col-span-5">

          <div
            data-gsap="float"
            className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-2.5 shadow-lg"
          >
            <SafeImage
              src={ASSETS.caseStudyEngineering}
              alt="QUBINEX Technologies software products and innovation"
              className="w-full h-64 object-cover rounded-xl"
              fallbackLabel="QUBINEX Technologies"
              fallbackIcon="deployed_code"
            />
          </div>

        </div>

      </div>

    </section>
  );
}