
import type { NavigateFn } from '../types';
import './NotFoundPage.css';

interface NotFoundPageProps {
  onNavigate: NavigateFn;
}

export const NotFoundPage = ({
  onNavigate,
}: NotFoundPageProps) => {

  return (
    <section className="q404-page relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-[#f8faff] px-6 py-20">

      {/* Animated Grid Background */}
      <div
        className="q404-grid"
        aria-hidden="true"
      />

      {/* Background Glow */}
      <div
        className="q404-glow q404-glow-left"
        aria-hidden="true"
      />

      <div
        className="q404-glow q404-glow-right"
        aria-hidden="true"
      />

      {/* Floating Digital Particles */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
      >
        {Array.from({ length: 18 }).map((_, index) => (
          <span
            key={index}
            className="q404-particle"
            style={{
              left: `${(index * 37 + 8) % 100}%`,
              top: `${(index * 23 + 12) % 100}%`,
              animationDelay: `${index * 0.35}s`,
              animationDuration: `${3 + index % 4}s`,
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-3xl text-center">

        {/* System Status Badge */}
        <div className="q404-enter inline-flex items-center gap-3 rounded-full border border-blue-200 bg-blue-50 px-5 py-2">

          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-600" />
          </span>

          <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-blue-600 md:text-xs">
            System Error / 404
          </span>

        </div>

        {/* Animated 404 Number */}
        <div className="q404-number-wrapper relative mx-auto mt-8 flex items-center justify-center">

          {/* Rotating Rings */}
          <div
            className="q404-ring q404-ring-outer"
            aria-hidden="true"
          />

          <div
            className="q404-ring q404-ring-inner"
            aria-hidden="true"
          />

          {/* Corner Decorations */}
          <span className="q404-corner q404-top-left" />
          <span className="q404-corner q404-top-right" />
          <span className="q404-corner q404-bottom-left" />
          <span className="q404-corner q404-bottom-right" />

          <h1 className="q404-number select-none text-[110px] font-black leading-none tracking-tighter sm:text-[160px] md:text-[210px]">
            404
          </h1>

          {/* Animated Scanning Line */}
          <div
            className="q404-scan"
            aria-hidden="true"
          />

        </div>

        {/* Heading and Description */}
        <div className="q404-enter q404-delay-1 relative mt-8">

          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl md:text-5xl">
            Lost in{' '}
            <span className="bg-gradient-to-r from-blue-700 to-blue-500 bg-clip-text text-transparent">
              Digital Space.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-slate-500 md:text-base">
            The destination you're looking for is beyond
            our network. It may have been moved, deleted,
            or never existed. Let's reconnect you to the
            right place.
          </p>

        </div>

        {/* Navigation Buttons */}
        <div className="q404-enter q404-delay-2 mt-10 flex flex-wrap items-center justify-center gap-4">

          {/* Home Button */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="q404-primary-btn group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-lg bg-blue-600 px-7 py-4 font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-blue-700"
          >
            <span className="material-symbols-outlined text-xl">
              home
            </span>

            Back to Home

            <span className="material-symbols-outlined text-lg transition-transform duration-300 group-hover:translate-x-1">
              arrow_forward
            </span>
          </button>

          {/* Back Button */}
          <button
            type="button"
            onClick={() => {
              if (window.history.length > 1) {
                window.history.back();
              } else {
                onNavigate('home');
              }
            }}
            className="group inline-flex items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white px-7 py-4 font-semibold text-slate-700 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 hover:shadow-md"
          >
            <span className="material-symbols-outlined text-xl transition-transform duration-300 group-hover:-translate-x-1">
              arrow_back
            </span>

            Go Back
          </button>

        </div>

        {/* Contact Support */}
        <div className="q404-enter q404-delay-3 mt-10">

          <p className="text-sm text-slate-500">
            Need assistance?{' '}

            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center gap-1 font-semibold text-blue-600 transition-colors hover:text-blue-800"
            >
              Contact our team

              <span className="material-symbols-outlined text-sm">
                north_east
              </span>
            </button>
          </p>

        </div>

        {/* Animated Footer Divider */}
        <div className="q404-enter q404-delay-4 mx-auto mt-12 max-w-md">

          <div className="q404-divider" />

          <div className="mt-6 flex items-center justify-center gap-3">

            <span className="h-1 w-1 rounded-full bg-blue-500" />

            <p className="text-[9px] font-medium uppercase tracking-[0.25em] text-slate-500 md:text-xs">
              Innovating Beyond Boundaries
            </p>

            <span className="h-1 w-1 rounded-full bg-blue-500" />

          </div>

        </div>

      </div>

    </section>
  );
};
