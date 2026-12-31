import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Layout } from "./components/Layout";
import { Loader } from "./components/Loader";
import { ToastContainer } from "./components/ToastContainer";
import { PAGE_TITLES } from "./data/siteData";
import type { NavigateOptions, NavPrefill, RouteId } from "./types";

// Route-level code splitting via React.lazy for faster initial load
const HomePage = lazy(() =>
  import("./pages/HomePage").then((m) => ({ default: m.HomePage })),
);
const AboutPage = lazy(() =>
  import("./pages/AboutPage").then((m) => ({ default: m.AboutPage })),
);
const ServicesPage = lazy(() =>
  import("./pages/ServicesPage").then((m) => ({ default: m.ServicesPage })),
);
const SolutionsPage = lazy(() =>
  import("./pages/SolutionsPage").then((m) => ({ default: m.SolutionsPage })),
);
const TechnologiesPage = lazy(() =>
  import("./pages/TechnologiesPage").then((m) => ({
    default: m.TechnologiesPage,
  })),
);
const ProjectsPage = lazy(() =>
  import("./pages/ProjectsPage").then((m) => ({ default: m.ProjectsPage })),
);
const ProductsPage = lazy(() =>
  import("./pages/ProductsPage").then((m) => ({ default: m.ProductsPage })),
);
const CareersPage = lazy(() =>
  import("./pages/CareersPage").then((m) => ({ default: m.CareersPage })),
);
const BlogsPage = lazy(() =>
  import("./pages/BlogsPage").then((m) => ({ default: m.BlogsPage })),
);
const ContactPage = lazy(() =>
  import("./pages/ContactPage").then((m) => ({ default: m.ContactPage })),
);
const QuotePage = lazy(() =>
  import("./pages/QuotePage").then((m) => ({ default: m.QuotePage })),
);
const AdminPage = lazy(() =>
  import("./pages/AdminPage").then((m) => ({ default: m.AdminPage })),
);
const NotFoundPage = lazy(() =>
  import("./pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })),
);
const PrivacyPolicyPage = lazy(() =>
  import("./pages/PrivacyPolicyPage").then((m) => ({
    default: m.PrivacyPolicyPage,
  })),
);

const TermsAndConditionsPage = lazy(() =>
  import("./pages/TermsAndConditionsPage").then((m) => ({
    default: m.TermsAndConditionsPage,
  })),
);

const VALID_ROUTES: RouteId[] = [
  "home",
  "about",
  "services",
  "solutions",
  "technologies",
  "projects",
  "products",
  "careers",
  "blogs",
  "contact",
  "quote",
  "privacy-policy",
  "terms-and-conditions",
  "admin",
];

function parseRouteFromPath(pathname: string): {
  route: RouteId;
  isNotFound: boolean;
} {
  const cleaned = pathname
    .replace(/^\/+|\/+$/g, "")
    .split("?")[0]
    .split("#")[0]
    .toLowerCase();
  if (!cleaned) {
    return { route: "home", isNotFound: false };
  }
  if (VALID_ROUTES.includes(cleaned as RouteId)) {
    return { route: cleaned as RouteId, isNotFound: false };
  }
  return { route: "home", isNotFound: true };
}

function resolveInitialRoute(): { route: RouteId; isNotFound: boolean } {
  // Support legacy bookmark URLs like /#/careers by rewriting valid routes cleanly to /careers
  if (window.location.hash.startsWith("#/")) {
    const legacyRaw = window.location.hash
      .replace(/^#\/+/, "")
      .split("?")[0]
      .split("#")[0]
      .toLowerCase();
    if (!legacyRaw) {
      window.history.replaceState(null, "", "/");
      return { route: "home", isNotFound: false };
    }
    if (VALID_ROUTES.includes(legacyRaw as RouteId)) {
      window.history.replaceState(null, "", `/${legacyRaw}`);
      return { route: legacyRaw as RouteId, isNotFound: false };
    }
    window.history.replaceState(null, "", "/404");
    return { route: "home", isNotFound: true };
  }
  return parseRouteFromPath(window.location.pathname);
}

export default function App() {
  const [routeState, setRouteState] = useState<{
    route: RouteId;
    isNotFound: boolean;
  }>(() => resolveInitialRoute());
  const [prefill, setPrefill] = useState<NavPrefill | undefined>(undefined);

  useEffect(() => {
    document.title = routeState.isNotFound
      ? "404 Page Not Found — QUBINEX Technologies"
      : PAGE_TITLES[routeState.route];
  }, [routeState]);

  useEffect(() => {
    const onPopState = () => {
      setRouteState(parseRouteFromPath(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((route: RouteId, options?: NavigateOptions) => {
    setPrefill(options?.prefill);
    setRouteState({ route, isNotFound: false });
    const nextPath = route === "home" ? "/" : `/${route}`;
    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.pushState(null, "", nextPath);
    }

    if (options?.sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(options.sectionId as string);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const renderPage = () => {
    if (routeState.isNotFound) {
      return <NotFoundPage onNavigate={navigate} />;
    }
    switch (routeState.route) {
      case "about":
        return <AboutPage onNavigate={navigate} />;
      case "services":
        return <ServicesPage onNavigate={navigate} />;
      case "solutions":
        return <SolutionsPage onNavigate={navigate} />;
      case "technologies":
        return <TechnologiesPage />;
      case "projects":
        return <ProjectsPage onNavigate={navigate} />;
      case "products":
        return <ProductsPage onNavigate={navigate} />;
      case "careers":
        return <CareersPage />;
      case "blogs":
        return <BlogsPage />;
      case "contact":
        return <ContactPage prefill={prefill} />;
      case "quote":
        return <QuotePage prefill={prefill} />;
      case "privacy-policy":
        return <PrivacyPolicyPage />;

      case "terms-and-conditions":
        return <TermsAndConditionsPage />;
      case "admin":
        return <AdminPage onNavigate={navigate} />;
      case "home":
      default:
        return <HomePage onNavigate={navigate} />;
    }
  };

  return (
    <Layout activeRoute={routeState.route} onNavigate={navigate}>
      <ToastContainer />
      <ErrorBoundary>
        <Suspense
          fallback={
            <Loader fullScreen={false} message="Loading QUBINEX Technologies" />
          }
        >
          {renderPage()}
        </Suspense>
      </ErrorBoundary>
    </Layout>
  );
}
