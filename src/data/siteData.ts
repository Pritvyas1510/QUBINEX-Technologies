import type { RouteId } from '../types';

export const ASSETS = {
  logo: '/assets/aistudio/QUBINEX_Technologies_Logo__1__f5345d1f.png',
  logoWordmark: '/assets/aistudio/QUBINEX_Technologies_Logo__1__f5345d1f.png',
  qMark: '/assets/aistudio/Glossy_Blue_Q_Ribbon_Logo_65e35144.png',
  heroCloud: '/src/assets/images/qubinex_hero_cloud_1798194432224.jpg',
  caseStudyEngineering: '/src/assets/images/qubinex_engineering_team_1798194430781.jpg',
  productCloudOps: '/src/assets/images/qubinex_cloud_infra_1798194432979.jpg',
  blogAiArchitecture: '/src/assets/images/qubinex_cloud_infra_1798194432979.jpg',
  officeCulture: '/src/assets/images/qubinex_workspace_culture_1798194440390.jpg',
} as const;

export const PAGE_TITLES: Record<RouteId, string> = {
  home: 'QUBINEX Technologies — Custom Software Engineering & Digital Products',
  about: 'About Us — QUBINEX Technologies',
  services: 'Software Services — QUBINEX Technologies',
  solutions: 'Industry Solutions — QUBINEX Technologies',
  technologies: 'Technology Stack — QUBINEX Technologies',
  projects: 'Portfolio — QUBINEX Technologies',
  products: 'Products & Builds — QUBINEX Technologies',
  careers: 'Careers — QUBINEX Technologies',
  blogs: 'Engineering Blog — QUBINEX Technologies',
  contact: 'Contact Us — QUBINEX Technologies',
  quote: 'Get a Quote — QUBINEX Technologies',
  'privacy-policy': 'Privacy Policy — QUBINEX Technologies',
  'terms-and-conditions': 'Terms & Conditions — QUBINEX Technologies',
  admin: 'Admin Panel — QUBINEX Technologies',
};
export const NAV_LINKS: Array<{ id: RouteId; label: string }> = [
  { id: 'about', label: 'About Us' },
  { id: 'services', label: 'Services' },
  { id: 'solutions', label: 'Solutions' },
  { id: 'technologies', label: 'Technologies' },
  { id: 'projects', label: 'Portfolio' },
  { id: 'products', label: 'Products' },
  { id: 'careers', label: 'Careers' },
  { id: 'blogs', label: 'Blogs' },
  { id: 'contact', label: 'Contact Us' },
];

export interface ServicePracticeTab {
  id: 'cloud' | 'software' | 'security' | 'data';
  label: string;
  icon: string;
  cards: Array<{
    title: string;
    stack: string;
    description: string;
    meta: string;
    cta: string;
    selectValue: string;
  }>;
}

export const SERVICE_PRACTICE_TABS: ServicePracticeTab[] = [
  {
    id: 'software',
    label: 'Web & Custom Software',
    icon: 'code_blocks',
    cards: [
      {
        title: 'Full-Stack Web & SaaS Platforms',
        stack: 'React / Node / TS',
        description:
          'Modern multi-tenant web applications, dashboards, and internal tools built with clean architecture, responsive UI, and automated testing.',
        meta: '2-week agile sprints',
        cta: 'Scope a Product',
        selectValue: 'software',
      },
      {
        title: 'Mobile Apps & Cross-Platform Builds',
        stack: 'React Native / Flutter',
        description:
          'Fast, reliable iOS and Android applications integrated seamlessly with REST/GraphQL APIs, push notifications, and offline caching.',
        meta: 'From prototype to store launch',
        cta: 'Plan Your App',
        selectValue: 'software',
      },
    ],
  },
  {
    id: 'data',
    label: 'AI & Automation',
    icon: 'auto_awesome',
    cards: [
      {
        title: 'Workflow Automation & APIs',
        stack: 'REST / GraphQL / Webhooks',
        description:
          'Connect CRMs, payment gateways, email pipelines, and databases with well-documented APIs and reliable background workers.',
        meta: 'Built for maintainability',
        cta: 'Discuss Integrations',
        selectValue: 'data',
      },
      {
        title: 'Smart Analytics & AI Features',
        stack: 'Python / SQL / LLMs',
        description:
          'Add practical search, reporting, document extraction, and internal automation directly inside your business software.',
        meta: 'Scoped to real ROI',
        cta: 'Explore AI Features',
        selectValue: 'data',
      },
    ],
  },
  {
    id: 'security',
    label: 'QA & App Security',
    icon: 'shield_lock',
    cards: [
      {
        title: 'Authentication & Role-Based Access',
        stack: 'JWT / OTP / RBAC',
        description:
          'Secure login flows, email OTP verification, granular role permissions, input validation, and audit-ready activity tracking.',
        meta: 'OWASP-aligned standards',
        cta: 'Review App Security',
        selectValue: 'security',
      },
      {
        title: 'Automated Testing & Code Quality',
        stack: 'E2E / Unit / CI',
        description:
          'Regression test suites, API contract verification, and clean code reviews that keep every release predictable.',
        meta: 'Zero guesswork releases',
        cta: 'Request QA Audit',
        selectValue: 'security',
      },
    ],
  },
  {
    id: 'cloud',
    label: 'Deployment & Support',
    icon: 'deployed_code',
    cards: [
      {
        title: 'CI/CD Releases & App Hosting',
        stack: 'Docker / GitHub Actions',
        description:
          'Automated build pipelines, staging previews, zero-downtime deployments, and ongoing monitoring for your software products.',
        meta: 'Clean release pipelines',
        cta: 'Discuss Deployment',
        selectValue: 'cloud',
      },
      {
        title: 'Long-Term Maintenance & Scaling',
        stack: 'SLA / Bugfixes / Upgrades',
        description:
          'Dedicated post-launch engineering support covering dependency updates, performance tuning, and iterative feature delivery.',
        meta: 'Flexible monthly retainers',
        cta: 'View Support Options',
        selectValue: 'cloud',
      },
    ],
  },
];

export interface BlogArticle {
  id: string;
  featured: boolean;
  date: string;
  category: string;
  title: string;
  summary: string;
  author: string;
  readTime: string;
  image?: string;
  imageAlt?: string;
  paragraphs: string[];
}

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'modular-mvc-react',
    featured: true,
    date: 'Dec 18, 2026',
    category: 'Software Architecture',
    title: 'Structuring Scalable Full-Stack Apps With MVC, Lazy Loading & Redux',
    summary:
      'Practical engineering patterns our team uses to split React SPAs and Express APIs into clean, fast, maintainable modules.',
    author: 'QUBINEX Engineering',
    readTime: '7 min read',
    image: ASSETS.caseStudyEngineering,
    imageAlt: 'Software engineering team collaborating on architecture',
    paragraphs: [
      'Growing web applications slow down when every page, admin panel, and form lives in a single bundle. Route-level code splitting with React.lazy keeps initial downloads small while still delivering snappy navigation across complex dashboards.',
      'On the backend, separating routes, controllers, models, and services makes validation, authentication, and database changes straightforward to review and test without coupling HTTP handling to business logic.',
      'Pairing Axios interceptors with centralized Redux state eliminates duplicated token handling and ensures every API failure surfaces clearly through unified toast notifications.',
    ],
  },
  {
    id: 'email-otp-flows',
    featured: false,
    date: 'Dec 09, 2026',
    category: 'App Security',
    title: 'Implementing Tamper-Proof Email OTP Verification in Node.js',
    summary:
      'Why hashing one-time codes, enforcing cooldowns, and issuing short-lived HMAC verification tokens stops spoofed form submissions.',
    author: 'QUBINEX Engineering',
    readTime: '6 min read',
    paragraphs: [
      'Checking a 6-digit OTP only on the frontend leaves forms wide open to direct API abuse. A production-ready flow generates cryptographically random codes server-side, stores only their SHA-256 hash, and enforces strict expiry and attempt caps.',
      'After the user confirms the code, issuing a short-lived signed verification token bound to that exact email address lets the final form submission verify ownership reliably before accepting uploads or creating records.',
    ],
  },
  {
    id: 'api-contract-design',
    featured: false,
    date: 'Nov 24, 2026',
    category: 'Backend Engineering',
    title: 'Designing Clean REST APIs for Fast Frontend Teams',
    summary:
      'Consistent response shapes, strict input sanitization, and clear HTTP error codes reduce integration bugs across web and mobile.',
    author: 'QUBINEX Engineering',
    readTime: '5 min read',
    paragraphs: [
      'Nothing slows a sprint more than inconsistent JSON envelopes and vague 500 errors. Returning predictable field names, explicit validation messages, and proper status codes empowers frontend apps to show helpful feedback automatically.',
      'Combined with TypeScript interfaces shared across controllers and API clients, teams catch breaking contract changes before code ever reaches staging.',
    ],
  },
  {
    id: 'ship-real-software',
    featured: false,
    date: 'Nov 11, 2026',
    category: 'Product Engineering',
    title: 'Pre-Launch Checklist for Custom Web & SaaS Products',
    summary:
      'Essential accessibility, performance, backup, and monitoring checks we complete before handing software over to real users.',
    author: 'QUBINEX Engineering',
    readTime: '5 min read',
    paragraphs: [
      'Shipping great software requires more than passing the happy path. Before launch, we verify responsive mobile layouts, keyboard navigation, lazy-loaded media, secure headers, database indexes, and live error notifications.',
      'A crisp launch checklist turns release day into a calm, repeatable milestone that gives product owners full confidence.',
    ],
  },
];
