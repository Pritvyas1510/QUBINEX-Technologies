import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export interface LegalSection {
  title: string;
  body: ReactNode;
}

interface LegalPageLayoutProps {
  title: string;
  description: string;
  sections: LegalSection[];
  relatedLink: {
    href: string;
    label: string;
  };
}

// Calculate the sticky navbar height
function getHeaderOffset() {
  const header =
    document.querySelector<HTMLElement>('header.sticky');

  return Math.ceil(
    header?.getBoundingClientRect().height ?? 80
  ) + 24;
}

export function LegalPageLayout({
  title,
  description,
  sections,
  relatedLink,
}: LegalPageLayoutProps) {

  const sectionRefs = useRef<Array<HTMLElement | null>>([]);

  const [activeSection, setActiveSection] = useState(0);

  // Smooth navigation to selected section
  const scrollToSection = (index: number) => {
    const target = sectionRefs.current[index];

    if (!target) return;

    const offset = getHeaderOffset();

    const top =
      target.getBoundingClientRect().top +
      window.scrollY -
      offset;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    setActiveSection(index);

    target.querySelector<HTMLElement>('h2')?.focus({
      preventScroll: true,
    });

    window.scrollTo({
      top: Math.max(0, top),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  // Automatically highlight the visible section
  useEffect(() => {
    let frame = 0;

    const updateActiveSection = () => {
      const offset = getHeaderOffset() + 8;

      let current = 0;

      sectionRefs.current
        .slice(0, sections.length)
        .forEach((section, index) => {
          if (
            section &&
            section.getBoundingClientRect().top <= offset
          ) {
            current = index;
          }
        });

      // Handle the final section
      if (
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2
      ) {
        current = Math.max(0, sections.length - 1);
      }

      setActiveSection(current);
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);

      frame = requestAnimationFrame(
        updateActiveSection
      );
    };

    updateActiveSection();

    window.addEventListener('scroll', onScroll, {
      passive: true,
    });

    window.addEventListener('resize', onScroll);

    return () => {
      cancelAnimationFrame(frame);

      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [title, sections.length]);

  return (
    <section className="bg-light-surface py-12 sm:py-16 lg:py-24">

      <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8">

        {/* Page Header */}
        <header className="max-w-3xl mb-8 lg:mb-12">

          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
            {title}
          </h1>

          <p className="mt-4 font-body text-body-lg text-light-on-surface-variant leading-relaxed">
            {description}
          </p>

          <p className="mt-3 font-body text-body-sm text-light-on-surface-variant">
            Last updated: 1 January 2027
          </p>

        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-6 lg:gap-10 items-start">

          {/* Left Side Navigation */}
          <aside className="lg:sticky lg:top-28 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5">

            <nav aria-label="On this page">

              <h2 className="font-label text-label-md font-semibold text-light-on-surface mb-4">
                On This Page
              </h2>

              <ul className="flex flex-col gap-1 max-h-72 lg:max-h-[calc(100dvh-13rem)] overflow-y-auto overscroll-contain pr-1">

                {sections.map((section, index) => (

                  <li key={section.title}>

                    <button
                      type="button"
                      onClick={() => scrollToSection(index)}
                      aria-current={
                        activeSection === index
                          ? 'location'
                          : undefined
                      }
                      className={`
                        w-full text-left rounded-lg
                        px-3 py-2.5
                        font-body text-body-sm
                        transition-colors cursor-pointer
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-light-primary
                        ${
                          activeSection === index
                            ? 'bg-light-primary/10 text-light-primary font-semibold'
                            : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary'
                        }
                      `}
                    >
                      {section.title}
                    </button>

                  </li>

                ))}

              </ul>

            </nav>

          </aside>

          {/* Right Side Content */}
          <article className="min-w-0 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-5 sm:p-8 lg:p-10">

            {sections.map((section, index) => (

              <section
                key={section.title}
                id={`section-${index + 1}`}
                ref={(element) => {
                  sectionRefs.current[index] = element;
                }}
                className="scroll-mt-32 mb-8 pb-8 border-b border-light-outline-variant last:mb-0"
              >

                <h2
                  tabIndex={-1}
                  className="font-headline text-xl sm:text-2xl font-semibold text-light-on-surface mb-4 focus-visible:outline-2 focus-visible:outline-light-primary"
                >
                  {index + 1}. {section.title}
                </h2>

                <div className="space-y-3 font-body text-body-md text-light-on-surface-variant leading-relaxed break-words">
                  {section.body}
                </div>

              </section>

            ))}

            {/* Related Legal Page */}
            <div className="mt-6">

              <a
                href={relatedLink.href}
                className="inline-flex items-center gap-2 font-label text-label-md text-light-primary hover:underline"
              >

                {relatedLink.label}

                <span
                  className="material-symbols-outlined"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>

              </a>

            </div>

          </article>

        </div>

      </div>

    </section>
  );
}