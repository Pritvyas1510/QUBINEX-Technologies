import { SafeImage } from '../SafeImage';
import { ASSETS } from '../../data/siteData';
import type { NavigateFn } from '../../types';

interface AboutHeroSectionProps {
  onNavigate: NavigateFn;
}

export function AboutHeroSection({ onNavigate }: AboutHeroSectionProps) {
  return (
    <section className="py-16 lg:py-24 bg-gradient-to-b from-light-surface-container-low to-light-surface bg-hero-grid">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 flex flex-col items-start gap-6">
          <div
            data-gsap="hero"
            className="inline-flex items-center gap-2.5 font-label text-label-md text-light-primary"
          >
            <img
              src={ASSETS.qMark}
              alt=""
              aria-hidden="true"
              className="h-4 w-4 object-contain mix-blend-multiply"
            />
            <span>About QUBINEX Technologies</span>
          </div>

          <h1
            data-gsap="hero"
            className="font-display text-display-lg-mobile md:text-display-lg text-brand-navy text-balance"
          >
            Software Engineering Partner for Digital Products
          </h1>

          <p
            data-gsap="hero"
            className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty"
          >
            QUBINEX Technologies builds clean, scalable custom software—giving you direct collaboration with the engineers designing, coding, and shipping your web, mobile, and SaaS applications.
          </p>

          <div data-gsap="hero" className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('quote')}
              className="px-6 py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              Work With Us
            </button>
            <button
              type="button"
              onClick={() => onNavigate('careers')}
              className="px-6 py-3 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low transition-colors cursor-pointer"
            >
              View Open Roles
            </button>
          </div>
        </div>

        <div data-gsap="hero" className="lg:col-span-6">
          <div className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-2.5 shadow-lg">
            <SafeImage
              src={ASSETS.officeCulture}
              alt="QUBINEX Technologies collaborative software engineering studio"
              className="w-full h-80 object-cover rounded-xl"
              fallbackLabel="QUBINEX Technologies"
              fallbackIcon="groups"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
