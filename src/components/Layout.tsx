import { useEffect, useRef, useState, type ReactNode } from "react";
import { fetchCurrentAdmin, logoutAdmin } from "../lib/api";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { clearSession, setSession } from "../store/slices/authSlice";
import { addToast } from "../store/slices/toastSlice";
import { ASSETS } from "../data/siteData";
import type { NavigateFn, RouteId } from "../types";

interface LayoutProps {
  activeRoute: RouteId;
  onNavigate: NavigateFn;
  children: ReactNode;
}

interface NavDropdownItem {
  id: RouteId;
  label: string;
  description: string;
  icon: string;
}

interface NavDropdownGroup {
  key: string;
  label: string;
  routes: RouteId[];
  items: NavDropdownItem[];
}

const DROPDOWN_GROUPS: NavDropdownGroup[] = [
  {
    key: "services",
    label: "Services",
    routes: ["services", "solutions", "technologies"],
    items: [
      {
        id: "services",
        label: "Software Services",
        description: "Web apps, mobile apps, APIs & UI/UX",
        icon: "layers",
      },
      {
        id: "solutions",
        label: "Industry Solutions",
        description: "FinTech, Healthcare, Logistics & SaaS",
        icon: "domain",
      },
      {
        id: "technologies",
        label: "Technology Stack",
        description: "React, Node.js, TypeScript, Python & DBs",
        icon: "memory",
      },
    ],
  },
  {
    key: "company",
    label: "Company",
    routes: ["about", "products", "careers", "blogs"],
    items: [
      {
        id: "about",
        label: "About Us & Team",
        description: "Our charter, engineers & delivery focus",
        icon: "groups",
      },
      {
        id: "products",
        label: "Products",
        description: "GitHub builds & software in progress",
        icon: "deployed_code",
      },
      {
        id: "careers",
        label: "Careers",
        description: "Open roles & engineering culture",
        icon: "work",
      },
      {
        id: "blogs",
        label: "Engineering Blog",
        description: "Architecture notes & product guides",
        icon: "article",
      },
    ],
  },
  {
    key: "contact",
    label: "Contact",
    routes: ["contact", "quote"],
    items: [
      {
        id: "contact",
        label: "Contact Us",
        description: "Talk directly with our software team",
        icon: "mail",
      },
      {
        id: "quote",
        label: "Request a Quote",
        description: "Project scope, timeline & cost estimate",
        icon: "request_quote",
      },
    ],
  },
];

export function Layout({ activeRoute, onNavigate, children }: LayoutProps) {
  const dispatch = useAppDispatch();
  const { authenticated, email } = useAppSelector((state) => state.auth);
  const [loggingOut, setLoggingOut] = useState(false);

  // Restore the existing cookie-backed session on public pages too.
  useEffect(() => {
    let active = true;
    void fetchCurrentAdmin()
      .then((session) => {
        if (active && session.authenticated) {
          dispatch(
            setSession({
              email: session.email,
              deviceLabel: session.deviceLabel,
              expiresAt: session.expiresAt,
            }),
          );
        }
      })
      .catch(() => {
        /* Guests have no admin session. */
      });
    return () => {
      active = false;
    };
  }, [dispatch]);

  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(
    "services",
  );
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const handleNav = (route: RouteId) => {
    setOpenMenu(null);
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logoutAdmin("");
      dispatch(clearSession(undefined));
      dispatch(
        addToast({
          type: "success",
          title: "Signed Out",
          message: "You have been logged out successfully.",
        }),
      );
      handleNav("admin");
    } catch (error) {
      dispatch(
        addToast({
          type: "error",
          title: "Logout Failed",
          message: error instanceof Error ? error.message : "Please try again.",
        }),
      );
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface font-body antialiased flex flex-col">
      {/* Top Navigation — Clean Dropdown Architecture */}
      <header className="sticky top-0 z-40 bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-20 flex items-center justify-between gap-2 sm:gap-8">
          {/* Zone 1: Official QUBINEX Technologies Logo */}
          <button
            type="button"
            onClick={() => handleNav("home")}
            aria-current={activeRoute === "home" ? "page" : undefined}
            className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded cursor-pointer group"
          >
            <img
              src={ASSETS.logoWordmark}
              alt="QUBINEX Technologies"
              className="h-9 sm:h-10 md:h-11 w-auto max-w-[110px] sm:max-w-[240px] object-contain mix-blend-multiply transition-transform duration-200 group-hover:scale-[1.03]"
            />
          </button>

          {/* Zone 2: Grouped Dropdown Menus (5 clean single-line controls) */}
          {!authenticated && (
            <nav
              ref={navRef}
              aria-label="Primary Navigation"
              className="hidden lg:flex items-center gap-6"
            >
              {DROPDOWN_GROUPS.slice(0, 2).map((group) => {
                const isOpen = openMenu === group.key;
                const isGroupActive = group.routes.includes(activeRoute);
                return (
                  <div
                    key={group.key}
                    className="relative"
                    onMouseEnter={() => setOpenMenu(group.key)}
                    onMouseLeave={() =>
                      setOpenMenu((cur) => (cur === group.key ? null : cur))
                    }
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-haspopup="menu"
                      onClick={() =>
                        setOpenMenu((cur) =>
                          cur === group.key ? null : group.key,
                        )
                      }
                      className={`inline-flex items-center gap-1 py-2 font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded ${
                        isGroupActive || isOpen
                          ? "text-light-primary"
                          : "text-light-on-surface-variant hover:text-light-primary"
                      }`}
                    >
                      <span>{group.label}</span>
                      <span
                        className={`material-symbols-outlined text-body-lg transition-transform duration-150 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      >
                        expand_more
                      </span>
                    </button>

                    {isOpen && (
                      <div
                        role="menu"
                        className="absolute left-0 top-full pt-2 w-72 z-50"
                      >
                        <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-lg p-2 flex flex-col gap-1 animate-scale-in">
                          {group.items.map((item) => {
                            const isActive = activeRoute === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                role="menuitem"
                                onClick={() => handleNav(item.id)}
                                className={`w-full text-left flex items-start gap-3 p-3 rounded-md transition-colors duration-state-change cursor-pointer ${
                                  isActive
                                    ? "bg-light-surface-container-low text-light-primary"
                                    : "hover:bg-light-surface-container-low text-light-on-surface"
                                }`}
                              >
                                <span
                                  className="material-symbols-outlined text-title-lg text-light-primary mt-0.5 shrink-0"
                                  aria-hidden="true"
                                >
                                  {item.icon}
                                </span>
                                <span className="flex flex-col gap-0.5 min-w-0">
                                  <span className="font-label text-label-md text-light-on-surface">
                                    {item.label}
                                  </span>
                                  <span className="font-body text-body-sm text-light-on-surface-variant">
                                    {item.description}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => handleNav("projects")}
                aria-current={activeRoute === "projects" ? "page" : undefined}
                className={`py-2 font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded ${
                  activeRoute === "projects"
                    ? "text-light-primary"
                    : "text-light-on-surface-variant hover:text-light-primary"
                }`}
              >
                Portfolio
              </button>

              {DROPDOWN_GROUPS.slice(2).map((group) => {
                const isOpen = openMenu === group.key;
                const isGroupActive = group.routes.includes(activeRoute);
                return (
                  <div
                    key={group.key}
                    className="relative"
                    onMouseEnter={() => setOpenMenu(group.key)}
                    onMouseLeave={() =>
                      setOpenMenu((cur) => (cur === group.key ? null : cur))
                    }
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-haspopup="menu"
                      onClick={() =>
                        setOpenMenu((cur) =>
                          cur === group.key ? null : group.key,
                        )
                      }
                      className={`inline-flex items-center gap-1 py-2 font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded ${
                        isGroupActive || isOpen
                          ? "text-light-primary"
                          : "text-light-on-surface-variant hover:text-light-primary"
                      }`}
                    >
                      <span>{group.label}</span>
                      <span
                        className={`material-symbols-outlined text-body-lg transition-transform duration-150 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      >
                        expand_more
                      </span>
                    </button>

                    {isOpen && (
                      <div
                        role="menu"
                        className="absolute right-0 top-full pt-2 w-72 z-50"
                      >
                        <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-lg p-2 flex flex-col gap-1 animate-scale-in">
                          {group.items.map((item) => {
                            const isActive = activeRoute === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                role="menuitem"
                                onClick={() => handleNav(item.id)}
                                className={`w-full text-left flex items-start gap-3 p-3 rounded-md transition-colors duration-state-change cursor-pointer ${
                                  isActive
                                    ? "bg-light-surface-container-low text-light-primary"
                                    : "hover:bg-light-surface-container-low text-light-on-surface"
                                }`}
                              >
                                <span
                                  className="material-symbols-outlined text-title-lg text-light-primary mt-0.5 shrink-0"
                                  aria-hidden="true"
                                >
                                  {item.icon}
                                </span>
                                <span className="flex flex-col gap-0.5 min-w-0">
                                  <span className="font-label text-label-md text-light-on-surface">
                                    {item.label}
                                  </span>
                                  <span className="font-body text-body-sm text-light-on-surface-variant">
                                    {item.description}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          )}

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            {authenticated ? (
              <>
                <span
                  className="hidden md:inline-flex items-center gap-2 text-light-on-surface-variant text-label-md"
                  title={email ?? undefined}
                >
                  <span
                    className="material-symbols-outlined"
                    aria-hidden="true"
                  >
                    account_circle
                  </span>
                  Admin
                </span>
                <button
                  type="button"
                  onClick={() => handleNav("admin")}
                  aria-current={activeRoute === "admin" ? "page" : undefined}
                  className="inline-flex items-center gap-2 px-3 sm:px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-md whitespace-nowrap cursor-pointer"
                >
                  <span
                    className="material-symbols-outlined"
                    aria-hidden="true"
                  >
                    dashboard
                  </span>
                  Admin Panel
                </button>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  disabled={loggingOut}
                  aria-label="Logout"
                  className="inline-flex items-center gap-2 px-2 sm:px-4 py-2.5 rounded border border-light-outline-variant text-red-600 font-label text-label-md cursor-pointer disabled:opacity-50"
                >
                  <span
                    className="material-symbols-outlined"
                    aria-hidden="true"
                  >
                    logout
                  </span>
                  <span className="hidden sm:inline">
                    {loggingOut ? "Signing out..." : "Sign Out"}
                  </span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleNav("quote")}
                  aria-current={activeRoute === "quote" ? "page" : undefined}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-md whitespace-nowrap shrink-0 hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change cursor-pointer"
                >
                  Get a Quote
                </button>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  aria-expanded={mobileMenuOpen}
                  aria-controls="mobile-nav-drawer"
                  aria-label="Toggle navigation menu"
                  className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                >
                  <span
                    className="material-symbols-outlined text-title-lg"
                    aria-hidden="true"
                  >
                    {mobileMenuOpen ? "close" : "menu"}
                  </span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Mobile Accordion Drawer */}
        {!authenticated && mobileMenuOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile Navigation"
            className="lg:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-6 py-4 flex flex-col gap-2 max-h-[80vh] overflow-y-auto"
          >
            {DROPDOWN_GROUPS.map((group) => {
              const expanded = mobileExpanded === group.key;
              return (
                <div
                  key={group.key}
                  className="border-b border-light-outline-variant/60 pb-2"
                >
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() =>
                      setMobileExpanded(expanded ? null : group.key)
                    }
                    className="w-full flex items-center justify-between py-2 font-label text-label-lg text-light-on-surface cursor-pointer"
                  >
                    <span>{group.label}</span>
                    <span
                      className={`material-symbols-outlined text-title-lg transition-transform duration-150 ${
                        expanded ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    >
                      expand_more
                    </span>
                  </button>
                  {expanded && (
                    <div className="flex flex-col gap-1 pl-2 pt-1">
                      {group.items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleNav(item.id)}
                          className={`text-left flex items-center gap-3 px-3 py-2.5 rounded font-label text-label-md cursor-pointer ${
                            activeRoute === item.id
                              ? "bg-light-surface-container-low text-light-primary"
                              : "text-light-on-surface-variant hover:bg-light-surface-container-low"
                          }`}
                        >
                          <span
                            className="material-symbols-outlined text-body-lg text-light-primary"
                            aria-hidden="true"
                          >
                            {item.icon}
                          </span>
                          <span>{item.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => handleNav("projects")}
              className={`text-left px-3 py-2.5 rounded font-label text-label-lg cursor-pointer ${
                activeRoute === "projects"
                  ? "bg-light-surface-container-low text-light-primary"
                  : "text-light-on-surface hover:bg-light-surface-container-low"
              }`}
            >
              Portfolio
            </button>
          </nav>
        )}
      </header>

      <main id="top" className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-light-surface-container-low border-t border-light-outline-variant py-8 sm:py-10 lg:py-12">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 flex flex-col gap-6 lg:gap-10">
          {/* Footer Main Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-12 gap-x-6 gap-y-7 lg:gap-8 items-start">
            {/* Company Branding */}
            <div className="col-span-2 sm:col-span-3 lg:col-span-4 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => handleNav("home")}
                className="self-start flex items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
              >
                <img
                  src={ASSETS.logoWordmark}
                  alt="QUBINEX Technologies"
                  className="h-9 sm:h-11 w-auto max-w-[200px] sm:max-w-[220px] object-contain mix-blend-multiply"
                />
              </button>

              <p className="font-body text-body-sm text-light-on-surface-variant max-w-sm leading-relaxed">
                Custom web &amp; mobile software engineering, SaaS platforms,
                APIs, UI/UX design, and practical automation built for real
                users.
              </p>
            </div>

            {/* Offerings */}
            <nav
              aria-label="Offerings"
              className="col-span-1 lg:col-span-3 flex flex-col items-start gap-2.5"
            >
              <h2 className="font-label text-label-md font-semibold text-light-on-surface mb-1">
                Offerings
              </h2>

              {(
                [
                  { label: "Services", route: "services" },
                  { label: "Solutions", route: "solutions" },
                  { label: "Technologies", route: "technologies" },
                  { label: "Products", route: "products" },
                ] as const
              ).map(({ label, route }) => (
                <button
                  key={route}
                  type="button"
                  onClick={() => handleNav(route)}
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
                >
                  {label}
                </button>
              ))}
            </nav>

            {/* Company */}
            <nav
              aria-label="Company"
              className="col-span-1 lg:col-span-2 flex flex-col items-start gap-2.5"
            >
              <h2 className="font-label text-label-md font-semibold text-light-on-surface mb-1">
                Company
              </h2>

              {(
                [
                  { label: "About Us", route: "about" },
                  { label: "Portfolio", route: "projects" },
                  { label: "Careers", route: "careers" },
                  { label: "Blogs", route: "blogs" },
                ] as const
              ).map(({ label, route }) => (
                <button
                  key={route}
                  type="button"
                  onClick={() => handleNav(route)}
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
                >
                  {label}
                </button>
              ))}
            </nav>

            {/* Connect */}
            <nav
              aria-label="Connect"
              className="col-span-2 sm:col-span-1 lg:col-span-3 flex flex-col items-start gap-2.5"
            >
              <h2 className="font-label text-label-md font-semibold text-light-on-surface mb-1">
                Connect
              </h2>

              <div className="flex flex-row flex-wrap sm:flex-col items-start gap-x-6 gap-y-2.5">
                <button
                  type="button"
                  onClick={() => handleNav("contact")}
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
                >
                  Contact Us
                </button>

                <button
                  type="button"
                  onClick={() => handleNav("quote")}
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
                >
                  Get a Quote
                </button>
              </div>
            </nav>
          </div>
          {/* Legal Navigation */}
          <nav
            aria-label="Legal navigation"
            className="flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-2"
          >
            <a
              href="/privacy-policy"
              className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors"
            >
              Privacy Policy
            </a>

            <a
              href="/terms-and-conditions"
              className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors"
            >
              Terms &amp; Conditions
            </a>
          </nav>

          {/* Footer Bottom */}
          <div className="pt-5 lg:pt-6 border-t border-light-outline-variant flex flex-col sm:flex-row items-center sm:items-start justify-between gap-2.5 sm:gap-4 text-center sm:text-left">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              © {new Date().getFullYear()} QUBINEX Technologies. All rights
              reserved.
            </span>

            <a
              href="mailto:qubinextechnologies@gmail.com"
              className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors break-all sm:text-right"
            >
              qubinextechnologies@gmail.com
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
