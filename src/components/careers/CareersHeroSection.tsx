import { SafeImage } from '../SafeImage';
import { ASSETS } from '../../data/siteData';

interface CareersHeroSectionProps {
  jobCount: number;
  loading: boolean;
  onBrowseRoles: () => void;
}

export function CareersHeroSection({
  jobCount,
  loading,
  onBrowseRoles,
}: CareersHeroSectionProps) {
  return (
    <section className="relative overflow-hidden py-12 lg:py-20 bg-gradient-to-b from-light-surface-container-low via-light-surface to-light-surface bg-hero-grid border-b border-light-outline-variant">

      {/* Background Glow */}

      <div
        data-gsap="orb"
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 w-96 h-96 rounded-full bg-brand-cyan/15 blur-3xl"
      />

      <div
        data-gsap="orb"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-20 w-72 h-72 rounded-full bg-light-primary/10 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

        {/* Hero Content */}

        <div className="lg:col-span-6 flex flex-col items-start gap-5">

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

            <span>Careers at QUBINEX Technologies</span>
          </div>

          {/* Heading */}

          <h1
            data-gsap="hero"
            className="font-display text-[34px] sm:text-[42px] lg:text-[48px] leading-[1.15] tracking-tight font-bold text-brand-navy text-balance"
          >
            Build Your Future.{' '}

            <span className="bg-gradient-to-r from-light-primary via-light-primary-container to-brand-cyan bg-clip-text text-transparent">
              Create What’s Next.
            </span>
          </h1>

          {/* Description */}

          <p
            data-gsap="hero"
            className="font-body text-[15px] md:text-base leading-relaxed text-light-on-surface-variant max-w-xl text-pretty"
          >
            Start your career with QUBINEX Technologies.
            Explore internship and career opportunities
            across software development, artificial
            intelligence, design, business development,
            human resources, and more.
          </p>

          {/* Career Highlights */}

          <div
            data-gsap="hero"
            className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-1"
          >
            <div className="inline-flex items-center gap-1.5">
              <span
                className="material-symbols-outlined text-[19px] text-light-primary"
                aria-hidden="true"
              >
                school
              </span>

              <span className="font-label text-xs text-light-on-surface-variant">
                Practical Learning
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5">
              <span
                className="material-symbols-outlined text-[19px] text-cyan-600"
                aria-hidden="true"
              >
                laptop_mac
              </span>

              <span className="font-label text-xs text-light-on-surface-variant">
                Real Projects
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5">
              <span
                className="material-symbols-outlined text-[19px] text-emerald-600"
                aria-hidden="true"
              >
                trending_up
              </span>

              <span className="font-label text-xs text-light-on-surface-variant">
                Professional Growth
              </span>
            </div>
          </div>

          {/* Browse Positions & Dynamic Count */}

          <div
            data-gsap="hero"
            className="flex flex-wrap items-center gap-4 pt-3"
          >
            <button
              type="button"
              onClick={onBrowseRoles}
              className="qtx-hero-cta relative overflow-hidden inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-light-primary text-light-on-primary font-label text-sm font-semibold shadow-sm hover:bg-light-primary-container hover:-translate-y-0.5 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              <span>Explore Opportunities</span>

              <span
                className="material-symbols-outlined text-[19px]"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </button>

            <div
              aria-live="polite"
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant"
            >
              {loading ? (
                <>
                  <span
                    aria-hidden="true"
                    className="w-5 h-4 rounded bg-light-outline-variant motion-safe:animate-pulse"
                  />

                  <span className="font-label text-xs text-light-on-surface-variant">
                    Current Opportunities
                  </span>
                </>
              ) : (
                <>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      jobCount > 0
                        ? 'bg-emerald-500'
                        : 'bg-slate-400'
                    }`}
                  />

                  <span className="font-label text-xs font-medium text-light-on-surface">
                    {jobCount}{' '}
                    {jobCount === 1
                      ? 'Open Position'
                      : 'Open Positions'}
                  </span>
                </>
              )}
            </div>
          </div>

        </div>

        {/* Hero Image */}

        <div
          data-gsap="hero"
          className="lg:col-span-6 min-w-0"
        >
          <div className="relative">

            {/* Image Background Accent */}

            <div
              aria-hidden="true"
              className="absolute -inset-2 rounded-[22px] bg-gradient-to-br from-light-primary/10 via-transparent to-brand-cyan/15 blur-lg"
            />

            <div
              data-gsap="float"
              className="relative rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-2.5 shadow-lg"
            >
              <div className="relative overflow-hidden rounded-xl">

                <SafeImage
                  src={ASSETS.officeCulture}
                  alt="Collaborative technology and business workspace"
                  className="w-full h-[260px] sm:h-[320px] lg:h-[380px] object-cover object-center rounded-xl"
                  fallbackLabel="QUBINEX Technologies Careers"
                  fallbackIcon="groups"
                />

                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-brand-navy/80 to-transparent pointer-events-none"
                />

                <div className="absolute bottom-4 left-4 right-4 flex items-center gap-3">

                  <div className="w-10 h-10 rounded-lg bg-white/15 backdrop-blur-md border border-white/20 inline-flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-white text-[22px]"
                      aria-hidden="true"
                    >
                      groups
                    </span>
                  </div>

                  <div className="flex flex-col gap-0.5">
                    <span className="font-title text-sm font-semibold text-white">
                      Learn. Collaborate. Innovate.
                    </span>

                    <span className="font-body text-xs text-white/80">
                      Grow with QUBINEX Technologies
                    </span>
                  </div>

                </div>

              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}