import { useEffect, useState } from 'react';
import { HERO_AUTO_ADVANCE_MS, HERO_SLIDES } from './heroSlides';

export function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const total = HERO_SLIDES.length;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, HERO_AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [total]);

  const activeSlide = HERO_SLIDES[activeIndex];

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="QUBINEX Technologies capabilities showcase"
      className="relative h-full min-h-[340px] lg:min-h-[450px] flex flex-col justify-end rounded-2xl overflow-hidden bg-brand-navy border border-light-outline-variant/80 shadow-xl"
    >
      {/* Smooth 30-second crossfading visuals with subtle Ken Burns motion */}
      <div className="absolute inset-0">
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <img
                src={slide.image}
                alt={slide.alt}
                referrerPolicy="no-referrer"
                loading={idx === 0 ? 'eager' : 'lazy'}
                className={`w-full h-full object-cover ${
                  isActive ? 'qtx-hero-kenburns' : 'scale-100'
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* Subtle corner frame accent */}
      <span aria-hidden="true" className="qtx-hero-corner qtx-hero-corner-tl" />
      <span aria-hidden="true" className="qtx-hero-corner qtx-hero-corner-tr" />

      {/* Measured contrast gradient overlay for legible slide copy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-brand-navy/92 via-brand-navy/35 to-transparent"
      />

      {/* Clean Editorial Slide Caption */}
      <div className="relative z-30 p-6 lg:p-7">
        <div key={activeSlide.id} className="qtx-hero-caption flex flex-col gap-1.5">
          <span className="font-mono text-xs tracking-wide text-brand-cyan">
            {activeSlide.category}
          </span>
          <h2 className="font-headline text-headline-sm lg:text-headline-md text-white text-balance">
            {activeSlide.title}
          </h2>
          <p className="font-body text-body-sm text-white/85 max-w-md text-pretty leading-relaxed">
            {activeSlide.subtitle}
          </p>
        </div>
      </div>
    </div>
  );
}
