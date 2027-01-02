import { ASSETS } from "../../data/siteData";
import type { CatalogCount } from "../../store/slices/catalogSlice";
import type { NavigateFn } from "../../types";
import { HeroCarousel } from "./HeroCarousel";

interface HeroSectionProps {
  onNavigate: NavigateFn;
  servicesCount: CatalogCount;
  productsCount: CatalogCount;
  jobCount: CatalogCount;
  onRetryCounts: () => void;
}

function LiveCount({ value }: { value: CatalogCount }) {
  if (value === "loading") {
    return (
      <>
        <span
          aria-hidden="true"
          className="inline-block align-middle h-6 w-9 rounded bg-light-outline-variant/70 motion-safe:animate-pulse"
        />
        <span className="sr-only">Loading count</span>
      </>
    );
  }
  if (value === "error") {
    return (
      <>
        <span aria-hidden="true">—</span>
        <span className="sr-only">Count unavailable</span>
      </>
    );
  }
  return <>{value}</>;
}

export function HeroSection({
  onNavigate,
  servicesCount,
  productsCount,
  jobCount,
  onRetryCounts,
}: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden py-16 lg:py-24 bg-gradient-to-b from-light-surface-container-low via-light-surface to-light-surface bg-hero-grid">
      {/* Ambient GSAP-drifting background glow */}
      <div
        data-gsap="orb"
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-brand-cyan/20 blur-3xl"
      />
      <div
        data-gsap="orb"
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 -left-24 w-80 h-80 rounded-full bg-light-primary/12 blur-3xl"
      />

      {/* Subtle architectural orbital ring accent echoing brand precision */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] rounded-full border border-light-primary/5 qtx-hero-orbit hidden lg:block"
      />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch -mt-6 md:-mt-8 lg:-mt-10">
        <div className="lg:col-span-6 flex flex-col justify-center items-start gap-6">
          <div
            data-gsap="hero"
            className="inline-flex items-center gap-2.5 font-label text-label-md text-light-primary"
          >
            <img
              src={ASSETS.qMark}
              alt="logo"
              aria-hidden="true"
              className="qtx-hero-logo h-5 w-5 object-contain mix-blend-multiply"
            />
            <span>QUBINEX Technologies</span>
          </div>

          <h1
            data-gsap="hero"
            className="font-display text-display-lg-mobile md:text-[52px] md:leading-[58px] md:tracking-[-1.1px] font-bold text-brand-navy text-balance"
          >
            Transforming Ideas into{" "}
            <span className="bg-gradient-to-r from-light-primary via-light-primary-container to-brand-cyan bg-clip-text text-transparent">
              Intelligent Digital Solutions
            </span>
          </h1>

          <p
            data-gsap="hero"
            className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty leading-relaxed"
          >
            We build scalable software, modern web and mobile applications,
            AI-powered solutions, and cloud platforms that help businesses
            innovate, automate, and grow.
          </p>

          <div
            data-gsap="hero"
            className="flex flex-wrap items-center gap-4 pt-1"
          >
            <button
              type="button"
              onClick={() => onNavigate("quote")}
              className="qtx-hero-cta relative overflow-hidden inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap shrink-0 shadow-sm hover:bg-light-primary-container hover:-translate-y-0.5 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              <span
                className="material-symbols-outlined text-title-lg"
                aria-hidden="true"
              >
                rocket_launch
              </span>
              <span>Request a Quote</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate("products")}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg whitespace-nowrap shrink-0 hover:bg-light-surface-container-low hover:border-light-primary/50 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              <span>View Products &amp; Repos</span>
              <span
                className="material-symbols-outlined text-title-lg"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </button>
          </div>

          {/* Render numbers only after a successful catalog response. */}
          <div
            data-gsap="hero"
            className="w-full pt-6 mt-2 border-t border-light-outline-variant grid grid-cols-3 gap-6"
          >
            <button
              type="button"
              onClick={() => onNavigate("services")}
              className="qtx-hero-stat text-left flex flex-col gap-1 cursor-pointer group"
            >
              <span className="font-headline text-headline-md text-brand-navy tabular-nums group-hover:text-light-primary transition-colors">
                <LiveCount value={servicesCount} />
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Active Services
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("products")}
             className="qtx-hero-stat text-left flex flex-col gap-1 cursor-pointer group"
            >
              <span className="font-headline text-headline-md text-brand-navy tabular-nums group-hover:text-light-primary transition-colors">
                <LiveCount value={productsCount} />
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Products &amp; WIP
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("careers")}
             className="qtx-hero-stat text-left flex flex-col gap-1 cursor-pointer group"
            >
              <span className="font-headline text-headline-md text-brand-navy tabular-nums group-hover:text-light-primary transition-colors">
                <LiveCount value={jobCount} />
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Open Roles
              </span>
            </button>
          </div>
          {[servicesCount, productsCount, jobCount].some(
            (count) => count === "error",
          ) && (
            <div
              role="status"
              className="flex flex-wrap items-center gap-3 font-body text-body-sm text-light-on-surface-variant"
            >
              <span>Some live counts are unavailable.</span>
              <button
                type="button"
                onClick={onRetryCounts}
                className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}
        </div>

        <div data-gsap="hero" className="lg:col-span-6 relative min-w-0">
          {/* Animated Carousel Background Glow */}
          <div
            aria-hidden="true"
            className="qtx-carousel-glow pointer-events-none absolute inset-3 rounded-3xl bg-gradient-to-br from-blue-500/20 via-cyan-400/10 to-blue-700/20 blur-2xl"
          />

          <div className="relative h-full">
            <HeroCarousel />
          </div>
        </div>
      </div>
    </section>
  );
}
