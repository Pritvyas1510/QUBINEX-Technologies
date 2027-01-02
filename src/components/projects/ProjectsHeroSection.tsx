import { SafeImage } from '../SafeImage';
import { ASSETS } from '../../data/siteData';

export function ProjectsHeroSection() {
  return (
    <section className="relative overflow-hidden py-12 lg:py-16 bg-gradient-to-b from-light-surface-container-low to-light-surface border-b border-light-outline-variant bg-hero-grid">

      {/* Background Accents */}

      <div
        data-gsap="orb"
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-16 w-96 h-96 rounded-full bg-brand-cyan/15 blur-3xl"
      />

      <div
        data-gsap="orb"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-light-primary/10 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">

        {/* Hero Content */}

        <div className="lg:col-span-7 flex flex-col items-start gap-5">

          <div
            data-gsap="hero"
            className="inline-flex items-center gap-2 font-label text-sm font-medium text-light-primary"
          >
            <img
              src={ASSETS.qMark}
              alt=""
              aria-hidden="true"
              className="w-5 h-5 object-contain"
            />

            <span>
              QUBINEX Technologies · Portfolio
            </span>
          </div>

          {/* Heading */}

          <h1
            data-gsap="hero"
            className="font-display text-[34px] sm:text-[42px] lg:text-[48px] font-bold leading-[1.15] tracking-tight text-brand-navy text-balance"
          >
            Innovative Solutions.{' '}

            <span className="bg-gradient-to-r from-light-primary via-light-primary-container to-brand-cyan bg-clip-text text-transparent">
              Real-World Applications.
            </span>
          </h1>

          {/* Description */}

          <p
            data-gsap="hero"
            className="font-body text-[15px] md:text-base leading-relaxed text-light-on-surface-variant max-w-2xl text-pretty"
          >
            Explore our portfolio of software applications,
            intelligent digital products, cloud deployments,
            and business automation solutions, developed
            around practical challenges and real-world needs.
          </p>

          {/* Project Capabilities */}

          <div
            data-gsap="hero"
            className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2"
          >

            <div className="inline-flex items-center gap-2">

              <span
                className="material-symbols-outlined text-[20px] text-light-primary"
                aria-hidden="true"
              >
                code_blocks
              </span>

              <span className="font-label text-xs text-light-on-surface-variant">
                Software Development
              </span>

            </div>

            <div className="inline-flex items-center gap-2">

              <span
                className="material-symbols-outlined text-[20px] text-cyan-600"
                aria-hidden="true"
              >
                auto_awesome
              </span>

              <span className="font-label text-xs text-light-on-surface-variant">
                AI & Automation
              </span>

            </div>

            <div className="inline-flex items-center gap-2">

              <span
                className="material-symbols-outlined text-[20px] text-indigo-600"
                aria-hidden="true"
              >
                cloud
              </span>

              <span className="font-label text-xs text-light-on-surface-variant">
                Cloud & DevOps
              </span>

            </div>

          </div>
        </div>

        {/* Hero Image */}

        <div
          data-gsap="hero"
          className="lg:col-span-5 min-w-0"
        >
          <div className="relative">

            <div
              aria-hidden="true"
              className="absolute -inset-2 rounded-2xl bg-gradient-to-br from-light-primary/10 to-brand-cyan/15 blur-lg"
            />

            <div className="relative rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-2.5 shadow-md">

              <div className="relative overflow-hidden rounded-xl">

                <SafeImage
                  src={ASSETS.officeCulture}
                  alt="QUBINEX Technologies software development portfolio"
                  className="block w-full h-[240px] sm:h-[280px] lg:h-[300px] object-cover object-center"
                  fallbackLabel="QUBINEX Technologies"
                  fallbackIcon="code_blocks"
                />

                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-brand-navy/80 to-transparent pointer-events-none"
                />

                <div className="absolute bottom-4 left-4 right-4 flex items-center gap-3">

                  <div className="w-10 h-10 rounded-lg bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center shrink-0">

                    <span
                      className="material-symbols-outlined text-white text-[22px]"
                      aria-hidden="true"
                    >
                      deployed_code
                    </span>

                  </div>

                  <span className="font-title text-sm font-semibold text-white">
                    From Concept to Digital Product
                  </span>

                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}