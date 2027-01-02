import { useCallback, useEffect, useRef, useState } from "react";
import type { NavigateFn, ServiceItem } from "../../types";

interface ServicesPreviewSectionProps {
  services: ServiceItem[];
  onNavigate: NavigateFn;
  onInquireService: (serviceTitle: string) => void;
}

const SERVICE_THEMES = [
  {
    icon: "text-blue-600",
    background: "bg-blue-50",
    border: "border-blue-100",
    accent: "from-blue-500 to-cyan-400",
  },
  {
    icon: "text-violet-600",
    background: "bg-violet-50",
    border: "border-violet-100",
    accent: "from-violet-500 to-indigo-400",
  },
  {
    icon: "text-cyan-600",
    background: "bg-cyan-50",
    border: "border-cyan-100",
    accent: "from-cyan-500 to-sky-400",
  },
  {
    icon: "text-emerald-600",
    background: "bg-emerald-50",
    border: "border-emerald-100",
    accent: "from-emerald-500 to-teal-400",
  },
];

export function ServicesPreviewSection({
  services,
  onNavigate,
  onInquireService,
}: ServicesPreviewSectionProps) {
  const carouselRef = useRef<HTMLDivElement>(null);

  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Update carousel navigation and progress.
  const updateCarousel = useCallback(() => {
    const carousel = carouselRef.current;

    if (!carousel) return;

    const maxScroll = carousel.scrollWidth - carousel.clientWidth;

    setCanScrollPrev(carousel.scrollLeft > 5);

    setCanScrollNext(maxScroll > 5 && carousel.scrollLeft < maxScroll - 5);

    setScrollProgress(
      maxScroll > 0
        ? Math.min(100, Math.max(0, (carousel.scrollLeft / maxScroll) * 100))
        : 0,
    );
  }, []);

  // Handle responsive layout and database updates.
  useEffect(() => {
    const carousel = carouselRef.current;

    if (!carousel) return;

    updateCarousel();

    const resizeObserver = new ResizeObserver(updateCarousel);

    resizeObserver.observe(carousel);

    return () => {
      resizeObserver.disconnect();
    };
  }, [services.length, updateCarousel]);

  // Scroll by one card.
  const scrollCarousel = (direction: "prev" | "next") => {
    const carousel = carouselRef.current;

    if (!carousel) return;

    const firstCard = carousel.querySelector<HTMLElement>(
      "[data-service-card]",
    );

    if (!firstCard) return;

    const gap = parseFloat(window.getComputedStyle(carousel).columnGap) || 0;

    const scrollDistance = firstCard.getBoundingClientRect().width + gap;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    carousel.scrollBy({
      left: direction === "prev" ? -scrollDistance : scrollDistance,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <section
      id="services"
      className="relative overflow-hidden py-14 lg:py-20 bg-light-surface"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 lg:mb-10">
          <div data-gsap="reveal" className="max-w-2xl flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-1 h-5 rounded-full bg-gradient-to-b from-cyan-400 to-blue-700" />

              <span className="font-label text-xs font-semibold uppercase tracking-widest text-light-primary">
                What We Offer
              </span>
            </div>

            <h2 className="font-display text-[24px] md:text-[26px] lg:text-[28px] font-semibold leading-tight tracking-tight text-brand-navy">
              Software &amp; Technology Services
            </h2>

            <p className="font-body text-[13px] md:text-[14px] leading-relaxed text-light-on-surface-variant">
              Scalable digital solutions designed to help businesses build,
              automate, innovate and grow through modern technology.
            </p>
          </div>

          {/* Header Actions */}
          <div className="flex items-center justify-between lg:justify-end gap-4">
            <button
              type="button"
              onClick={() => onNavigate("services")}
              className="
                inline-flex items-center gap-2
                px-4 py-2.5
                rounded-lg
                border border-light-outline-variant
                bg-light-surface-container-lowest
                font-label text-sm font-semibold
                text-light-primary
                hover:border-light-primary
                hover:bg-blue-50
                transition-all duration-200
                cursor-pointer
                shrink-0
              "
            >
              All Services
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                arrow_outward
              </span>
            </button>

            {/* Carousel Navigation */}
            {services.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous services"
                  disabled={!canScrollPrev}
                  onClick={() => scrollCarousel("prev")}
                  className="
                    w-10 h-10
                    inline-flex items-center justify-center
                    rounded-full
                    border border-light-outline-variant
                    bg-white
                    text-brand-navy
                    hover:border-light-primary
                    hover:text-light-primary
                    disabled:opacity-35
                    disabled:cursor-not-allowed
                    disabled:hover:border-light-outline-variant
                    transition-all duration-200
                    cursor-pointer
                  "
                >
                  <span
                    className="material-symbols-outlined text-[21px]"
                    aria-hidden="true"
                  >
                    arrow_back
                  </span>
                </button>

                <button
                  type="button"
                  aria-label="Next services"
                  disabled={!canScrollNext}
                  onClick={() => scrollCarousel("next")}
                  className="
                    w-10 h-10
                    inline-flex items-center justify-center
                    rounded-full
                    bg-light-primary
                    text-white
                    shadow-sm
                    hover:bg-brand-navy
                    disabled:opacity-35
                    disabled:cursor-not-allowed
                    transition-all duration-200
                    cursor-pointer
                  "
                >
                  <span
                    className="material-symbols-outlined text-[21px]"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Empty State */}
        {services.length === 0 ? (
          <div
            data-gsap="reveal"
            className="
              flex flex-col md:flex-row
              md:items-center justify-between
              gap-6 p-7 lg:p-9
              rounded-2xl
              border border-light-outline-variant
              bg-light-surface-container-low
            "
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 shrink-0 rounded-xl bg-blue-50 text-light-primary flex items-center justify-center">
                <span
                  className="material-symbols-outlined text-[26px]"
                  aria-hidden="true"
                >
                  support_agent
                </span>
              </div>

              <div className="flex flex-col gap-2 max-w-xl">
                <h3 className="font-title text-lg font-semibold text-brand-navy">
                  Let's Discuss Your Requirements
                </h3>

                <p className="font-body text-sm leading-relaxed text-light-on-surface-variant">
                  Share your web, mobile, SaaS or business automation
                  requirements with our team to explore suitable software
                  solutions.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onInquireService("Custom Software Engineering")}
              className="
                self-start md:self-auto
                px-5 py-3 rounded-lg
                bg-light-primary text-white
                font-label text-sm font-semibold
                hover:bg-brand-navy
                transition-colors duration-200
                cursor-pointer shrink-0
              "
            >
              Start a Conversation
            </button>
          </div>
        ) : (
          <>
            {/* Services Carousel */}
            <div
              ref={carouselRef}
              onScroll={updateCarousel}
              role="region"
              aria-label="Available software services"
              tabIndex={0}
              className="
                grid grid-flow-col
                auto-cols-[100%]
                md:auto-cols-[calc((100%_-_1rem)/2)]
                lg:auto-cols-[calc((100%_-_2rem)/3)]
                gap-4
                items-stretch
                overflow-x-auto
                overscroll-x-contain
                snap-x snap-mandatory
                pb-4 pt-1
                [scrollbar-width:none]
                [&::-webkit-scrollbar]:hidden
                focus-visible:outline
                focus-visible:outline-2
                focus-visible:outline-light-primary
                rounded-xl
              "
            >
              {services.map((item, index) => {
                const theme = SERVICE_THEMES[index % SERVICE_THEMES.length];

                return (
                  <article
                    key={item.id}
                    data-service-card
                    className="
        group relative isolate
        min-w-0 h-full
        flex flex-col
        snap-start overflow-hidden
        rounded-xl
        bg-white
        border border-slate-200
        shadow-sm
        hover:border-blue-200
        hover:shadow-md
        transition-all duration-300
      "
                  >
                    {/* Top Accent */}
                    <div
                      className={`
          absolute top-0 left-0 right-0
          h-[3px]
          bg-gradient-to-r
          ${theme.accent}
        `}
                    />

                    {/* Background Decoration */}
                    <div
                      aria-hidden="true"
                      className={`
          absolute -top-12 -right-12
          w-32 h-32 rounded-full
          ${theme.background}
          opacity-60 blur-2xl
          pointer-events-none -z-10
        `}
                    />

                    <div className="flex flex-col flex-1 p-4 lg:p-5 gap-3">
                      {/* Service Icon */}
                      <div
                        className={`
            w-11 h-11
            flex items-center justify-center
            rounded-xl border shrink-0
            ${theme.background}
            ${theme.border}
            ${theme.icon}
            group-hover:scale-105
            transition-transform duration-300
          `}
                      >
                        <span
                          className="material-symbols-outlined text-[24px]"
                          aria-hidden="true"
                        >
                          {item.icon || "code_blocks"}
                        </span>
                      </div>

                      {/* Service Information */}
                      <div className="flex flex-col gap-2">
                        <h3
                          className="
              font-title
              text-[15px] lg:text-[16px]
              font-semibold
              leading-snug
              text-brand-navy
              group-hover:text-light-primary
              transition-colors duration-200
            "
                        >
                          {item.title}
                        </h3>

                        <p
                          className="
              font-body
              text-[13px]
              leading-relaxed
              text-slate-600
              line-clamp-3
            "
                        >
                          {item.description}
                        </p>
                      </div>

                      {/* Technology Stack */}
                      {item.stack && (
                        <div
                          className="
              flex items-start gap-2
              p-2.5
              rounded-lg
              bg-slate-50
              border border-slate-100
            "
                        >
                          <span
                            className="material-symbols-outlined text-[16px] text-light-primary shrink-0"
                            aria-hidden="true"
                          >
                            layers
                          </span>

                          <div className="flex flex-col gap-1 min-w-0">
                            <span className="font-label text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                              Tech Stack
                            </span>

                            <p className="font-body text-[12px] font-medium leading-relaxed text-slate-700 break-words">
                              {item.stack}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Card Footer */}
                      <div
                        className="
            mt-auto pt-3
            flex flex-col gap-3
            border-t border-slate-100
          "
                      >
                        {/* Timeline */}
                        <div className="flex items-center gap-1.5">
                          <span
                            className="material-symbols-outlined text-[16px] text-slate-400"
                            aria-hidden="true"
                          >
                            schedule
                          </span>

                          <span className="font-label text-[11px] font-medium text-slate-500">
                            {item.timeline || "Custom Scope"}
                          </span>
                        </div>

                        {/* Inquiry Button */}
                        <button
                          type="button"
                          onClick={() => onInquireService(item.title)}
                          className="
              group/button
              w-full
              flex items-center justify-between
              gap-2
              px-3.5 py-2.5
              rounded-md
              bg-light-primary
              text-white
              font-label
              text-[12px]
              font-semibold
              hover:bg-brand-navy
              hover:shadow-sm
              active:scale-[0.98]
              transition-all duration-200
              cursor-pointer
            "
                        >
                          <span>Inquire Now</span>

                          <span
                            className="
                material-symbols-outlined
                text-[17px]
                group-hover/button:translate-x-0.5
                group-hover/button:-translate-y-0.5
                transition-transform duration-200
              "
                            aria-hidden="true"
                          >
                            arrow_outward
                          </span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Carousel Progress */}
            {(canScrollPrev || canScrollNext) && (
              <div className="flex items-center justify-center mt-4">
                <div
                  aria-hidden="true"
                  className="
                    relative w-28 h-1.5
                    rounded-full
                    bg-light-outline-variant/60
                    overflow-hidden
                  "
                >
                  <div
                    className="
                      absolute top-0
                      w-[30%] h-full
                      rounded-full
                      bg-gradient-to-r
                      from-blue-600 to-cyan-500
                      transition-all duration-150
                    "
                    style={{
                      left: `${scrollProgress * 0.7}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
