import { SafeImage } from '../SafeImage';
import { ASSETS } from '../../data/siteData';

interface CareersHeroSectionProps {
  jobCount: number;
  loading: boolean;
  onBrowseRoles: () => void;
}

export function CareersHeroSection({ jobCount, loading, onBrowseRoles }: CareersHeroSectionProps) {
  return (
    <section className="py-16 lg:py-24 bg-gradient-to-b from-light-surface-container-low to-light-surface bg-hero-grid border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 flex flex-col items-start gap-6">
          <p className="font-mono text-mono-md text-light-primary tabular-nums">
            {loading ? 'Open Engineering Roles' : `${jobCount} Open Engineering Roles`}
          </p>

          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-brand-navy text-balance">
            Build Modern Software Products With Us
          </h1>

          <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
            Join QUBINEX Technologies—a software engineering team focused on clean code, thoughtful design, and verified hiring with email OTP security.
          </p>

          <button
            type="button"
            onClick={onBrowseRoles}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap shrink-0 hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            Browse Open Positions
          </button>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-2.5 shadow-sm">
            <SafeImage
              src={ASSETS.officeCulture}
              alt="QUBINEX Technologies engineering team collaborating"
              className="w-full h-80 object-cover rounded-lg"
              fallbackLabel="QUBINEX Engineering Culture"
              fallbackIcon="groups"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
