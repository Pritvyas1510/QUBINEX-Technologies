import type { NavigateFn } from "../../types";

interface CoreStackSectionProps {
  onNavigate: NavigateFn;
}

const ICON_COLORS = {
  blue: {
    color: "#2563EB",
    background: "linear-gradient(135deg, #EFF6FF, #DBEAFE)",
  },
  cyan: {
    color: "#0891B2",
    background: "linear-gradient(135deg, #ECFEFF, #CFFAFE)",
  },
  purple: {
    color: "#7C3AED",
    background: "linear-gradient(135deg, #F5F3FF, #EDE9FE)",
  },
  emerald: {
    color: "#059669",
    background: "linear-gradient(135deg, #ECFDF5, #D1FAE5)",
  },
} as const;

type IconColor = keyof typeof ICON_COLORS;

const CORE_CAPABILITIES = [
  {
    label: "Full-Stack Development",
    icon: "code",
    color: "blue",
    route: "services",
  },
  {
    label: "AI & ML Engineering",
    icon: "psychology",
    color: "purple",
    route: "services",
  },
  {
    label: "Mobile App Development",
    icon: "smartphone",
    color: "cyan",
    route: "services",
  },
  {
    label: "SaaS Platforms",
    icon: "dashboard",
    color: "blue",
    route: "solutions",
  },
  {
    label: "API & Backend Systems",
    icon: "api",
    color: "emerald",
    route: "services",
  },
  {
    label: "UI/UX Product Design",
    icon: "design_services",
    color: "purple",
    route: "projects",
  },
  {
    label: "Cloud & DevOps",
    icon: "cloud",
    color: "cyan",
    route: "services",
  },
  {
    label: "QA & Application Security",
    icon: "verified_user",
    color: "emerald",
    route: "services",
  },
  {
    label: "Business Automation",
    icon: "automation",
    color: "purple",
    route: "solutions",
  },
] as const;

const TECHNOLOGY_STACK = [
  {
    name: "React.js",
    icon: "hub",
    color: "cyan",
  },
  {
    name: "Next.js",
    icon: "layers",
    color: "blue",
  },
  {
    name: "TypeScript",
    icon: "integration_instructions",
    color: "blue",
  },
  {
    name: "Tailwind CSS",
    icon: "palette",
    color: "cyan",
  },
  {
    name: "Node.js",
    icon: "dns",
    color: "emerald",
  },
  {
    name: "Express.js",
    icon: "api",
    color: "blue",
  },
  {
    name: "NestJS",
    icon: "account_tree",
    color: "purple",
  },
  {
    name: "Bun",
    icon: "bolt",
    color: "purple",
  },
  {
    name: "Python",
    icon: "code",
    color: "blue",
  },
  {
    name: "FastAPI",
    icon: "speed",
    color: "emerald",
  },
  {
    name: "MongoDB",
    icon: "database",
    color: "emerald",
  },
  {
    name: "PostgreSQL",
    icon: "storage",
    color: "blue",
  },
  {
    name: "Redis",
    icon: "memory",
    color: "purple",
  },
  {
    name: "React Native",
    icon: "smartphone",
    color: "cyan",
  },
  {
    name: "Docker",
    icon: "deployed_code",
    color: "blue",
  },
  {
    name: "AWS",
    icon: "cloud",
    color: "purple",
  },
  {
    name: "Cloudflare",
    icon: "cloud_sync",
    color: "cyan",
  },
  {
    name: "GitHub",
    icon: "terminal",
    color: "blue",
  },
] as const;

function StackIcon({
  icon,
  color,
  compact = false,
}: {
  icon: string;
  color: IconColor;
  compact?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      style={ICON_COLORS[color]}
      className={`
        inline-flex items-center justify-center
        shrink-0 rounded-lg
        transition-transform duration-300
        group-hover:scale-110
        ${compact ? "w-7 h-7" : "w-10 h-10"}
      `}
    >
      <span
        className={`material-symbols-outlined ${
          compact ? "text-[17px]" : "text-[23px]"
        }`}
      >
        {icon}
      </span>
    </span>
  );
}

export function CoreStackSection({ onNavigate }: CoreStackSectionProps) {
  return (
    <section
      aria-label="Engineering capabilities and technology stack"
      className="relative w-full overflow-hidden py-7 lg:py-9 bg-gradient-to-b from-white via-slate-50/60 to-white border-y border-light-outline-variant"
    >
      <style>{`
        @keyframes qbx-marquee-left {
          from {
            transform: translateX(0);
          }

          to {
            transform: translateX(-50%);
          }
        }

        @keyframes qbx-marquee-right {
          from {
            transform: translateX(-50%);
          }

          to {
            transform: translateX(0);
          }
        }

        .qbx-marquee {
          position: relative;
          width: 100%;
          overflow: hidden;

          -webkit-mask-image: linear-gradient(
            to right,
            transparent,
            black 2.5%,
            black 97.5%,
            transparent
          );

          mask-image: linear-gradient(
            to right,
            transparent,
            black 2.5%,
            black 97.5%,
            transparent
          );
        }

        .qbx-marquee-track {
          display: flex;
          width: max-content;
          will-change: transform;
        }

        .qbx-marquee-left {
          animation: qbx-marquee-left 45s linear infinite;
        }

        .qbx-marquee-right {
          animation: qbx-marquee-right 55s linear infinite;
        }

        .qbx-marquee-group {
          display: flex;
          align-items: center;
          justify-content: space-around;
          flex-shrink: 0;
          min-width: 100vw;
          gap: 14px;
          padding: 5px 14px 5px 0;
        }

        .qbx-marquee:hover .qbx-marquee-track {
          animation-play-state: paused;
        }

        .qbx-marquee:has(:focus-visible) {
          mask-image: none;
          -webkit-mask-image: none;
        }

        .qbx-marquee:has(:focus-visible)
          .qbx-marquee-track {
          animation: none;
          transform: none;
          width: 100%;
        }

        .qbx-marquee:has(:focus-visible)
          .qbx-marquee-group {
          min-width: 0;
          padding: 8px 24px;
          flex-wrap: wrap;
          flex-shrink: 1;
          justify-content: flex-start;
        }

        .qbx-marquee:has(:focus-visible)
          .qbx-marquee-copy {
          display: none;
        }

        @media (prefers-reduced-motion: reduce) {
          .qbx-marquee {
            mask-image: none;
            -webkit-mask-image: none;
          }

          .qbx-marquee-track {
            animation: none;
            transform: none;
            width: 100%;
            will-change: auto;
          }

          .qbx-marquee-group {
            min-width: 0;
            padding: 8px 24px;
            flex-wrap: wrap;
            flex-shrink: 1;
            justify-content: flex-start;
          }

          .qbx-marquee-copy {
            display: none;
          }
        }
      `}</style>

      {/* Engineering Capabilities Header */}
      <div className="w-full px-6 lg:px-10 mb-4">
        <div data-gsap="reveal" className="flex items-center gap-3">
          <span className="w-1 h-5 rounded-full bg-gradient-to-b from-cyan-400 to-blue-700" />

          <h2 className="font-title text-[15px] md:text-base font-semibold text-brand-navy">
            Expertise &amp; Solutions
          </h2>

          <div className="flex-1 h-px bg-gradient-to-r from-light-outline-variant to-transparent" />
        </div>
      </div>

      {/* Capabilities Marquee */}
      <div className="qbx-marquee">
        <div className="qbx-marquee-track qbx-marquee-left">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1 ? true : undefined}
              className={`qbx-marquee-group ${
                copy === 1 ? "qbx-marquee-copy" : ""
              }`}
            >
              {CORE_CAPABILITIES.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  tabIndex={copy === 1 ? -1 : 0}
                  onClick={() => onNavigate(item.route)}
                  className="
                    group inline-flex items-center gap-3
                    px-3.5 py-2.5
                    bg-white
                    border border-slate-200
                    rounded-xl
                    shadow-sm
                    whitespace-nowrap
                    hover:border-blue-300
                    hover:shadow-md
                    hover:-translate-y-0.5
                    transition-all duration-300
                    cursor-pointer
                  "
                >
                  <StackIcon icon={item.icon} color={item.color} />

                  <span className="font-title text-[13px] font-semibold text-slate-800 group-hover:text-light-primary">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Technology Stack Header */}
      {/* Technology Stack Header */}
      <div className="w-full px-6 lg:px-10 mt-6 mb-3">
        <div className="flex items-center gap-3">
          {/* Reverse Gradient Line */}
          <div className="flex-1 h-px bg-gradient-to-r from-transparent to-light-outline-variant" />

          <span
            className="material-symbols-outlined text-[18px] text-light-primary"
            aria-hidden="true"
          >
            memory
          </span>

          <h3 className="font-label text-[11px] md:text-xs font-semibold uppercase tracking-widest text-slate-600 whitespace-nowrap">
            Technology Stack
          </h3>
        </div>
      </div>

      {/* Technology Marquee */}
      <div className="qbx-marquee">
        <div className="qbx-marquee-track qbx-marquee-right">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1 ? true : undefined}
              className={`qbx-marquee-group ${
                copy === 1 ? "qbx-marquee-copy" : ""
              }`}
            >
              {TECHNOLOGY_STACK.map((technology) => (
                <div
                  key={technology.name}
                  className="
                    group inline-flex items-center gap-2
                    px-3 py-1.5
                    rounded-lg
                    bg-white
                    border border-slate-200
                    shadow-sm
                    whitespace-nowrap
                    hover:border-blue-300
                    hover:shadow-md
                    transition-all duration-200
                  "
                >
                  <StackIcon
                    icon={technology.icon}
                    color={technology.color}
                    compact
                  />

                  <span className="font-title text-[12px] md:text-[13px] font-medium text-slate-700">
                    {technology.name}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
