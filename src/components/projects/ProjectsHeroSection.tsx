import { SafeImage } from '../SafeImage';
import { ASSETS } from '../../data/siteData';

export function ProjectsHeroSection() {
  return (
    <section className="py-16 lg:py-20 bg-gradient-to-b from-light-surface-container-low to-light-surface border-b border-light-outline-variant bg-hero-grid">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 flex flex-col gap-4">
          <span data-gsap="hero" className="font-mono text-mono-md text-light-primary">
            QUBINEX Technologies · Portfolio
          </span>
          <h1
            data-gsap="hero"
            className="font-display text-display-lg-mobile md:text-display-lg text-brand-navy text-balance"
          >
            Delivered Software &amp; Verified Outcomes
          </h1>
          <p
            data-gsap="hero"
            className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-2xl"
          >
            Explore real software engagements published directly by our engineering team across web platforms, mobile apps, APIs, and automation.
          </p>
        </div>
        <div data-gsap="hero" className="lg:col-span-5">
          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-2.5 shadow-md">
            <SafeImage
              src={ASSETS.officeCulture}
              alt="QUBINEX Technologies software engineering portfolio"
              className="w-full h-56 object-cover rounded-lg"
              fallbackLabel="QUBINEX Technologies"
              fallbackIcon="code_blocks"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
