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

  // =====================================================
  // 01. FEATURED ARTICLE — COMPANY INTRODUCTION
  // =====================================================

  {
    id: 'building-digital-solutions-with-qubinex',
    featured: true,
    date: 'Jan 02, 2027',
    category: 'Company Updates',

    title:
      'QUBINEX Technologies: Turning Ideas into Intelligent Digital Solutions',

    summary:
      'Discover our vision for building meaningful software products, intelligent applications, and technology solutions that help businesses adapt and grow.',

    author: 'QUBINEX Technologies',
    readTime: '2 min read',

    image: ASSETS.caseStudyEngineering,

    imageAlt:
      'Collaborative software development and technology workspace',

    paragraphs: [
      'At QUBINEX Technologies, we believe technology should simplify challenges, create opportunities, and deliver meaningful value. Our vision is to transform ideas into practical digital solutions that support businesses, institutions, entrepreneurs, and individuals.',

      'Our focus includes custom software development, web and mobile applications, SaaS platforms, artificial intelligence, business automation, and cloud-based solutions. We aim to approach every project by understanding the actual problem before selecting the technology.',

      'As a growing technology startup, we value adaptability, continuous learning, collaboration, and responsible software development. Building a sustainable digital product requires more than writing code. It requires thoughtful planning, reliable implementation, a clear user experience, and ongoing improvement.',

      'QUBINEX Technologies also aims to create opportunities for aspiring professionals through internship programmes and practical project experience. We believe developing talent is an important part of building a strong technology ecosystem.',

      'Our journey is focused on creating useful products, establishing meaningful partnerships, and helping businesses navigate their digital transformation with confidence.',
    ],
  },

  // =====================================================
  // 02. CUSTOM SOFTWARE DEVELOPMENT
  // =====================================================

  {
    id: 'why-businesses-need-custom-software',
    featured: false,
    date: 'Jan 02, 2027',
    category: 'Software Development',

    title:
      'Why Custom Software Development Matters for Growing Businesses',

    summary:
      'Understand how tailored software can simplify business operations, improve productivity, and support changing customer requirements.',

    author: 'QUBINEX Technologies',
    readTime: '2 min read',

    image: ASSETS.caseStudyEngineering,

    imageAlt:
      'Software development team working on business applications',

    paragraphs: [
      'Businesses often begin their digital journey using spreadsheets, manual processes, and general-purpose applications. As operations expand, these tools may become difficult to manage, especially when information is distributed across multiple systems.',

      'Custom software development offers an opportunity to create applications around specific business requirements. Instead of adapting every process to an existing product, organizations can design workflows that match their operational needs.',

      'A well-planned custom application can bring customer information, order management, reporting, employee workflows, and business communication into a more organized environment. Features can be introduced gradually as priorities and requirements evolve.',

      'However, custom software is not automatically the best choice for every organization. Businesses should consider implementation costs, maintenance requirements, existing tools, and long-term objectives before making a decision.',

      'At QUBINEX Technologies, our approach begins with understanding business requirements and identifying practical opportunities for software development. The objective is to build solutions that remain useful, maintainable, and adaptable over time.',
    ],
  },

  // =====================================================
  // 03. ARTIFICIAL INTELLIGENCE
  // =====================================================

  {
    id: 'practical-ai-and-business-automation',
    featured: false,
    date: 'Jan 02, 2027',
    category: 'AI & Innovation',

    title:
      'Beyond the Buzzwords: Practical AI and Business Automation',

    summary:
      'Explore how artificial intelligence and intelligent automation can support everyday business workflows and reduce repetitive manual tasks.',

    author: 'QUBINEX Technologies',
    readTime: '2 min read',

    image: ASSETS.blogAiArchitecture,

    imageAlt:
      'Technology infrastructure representing intelligent digital systems',

    paragraphs: [
      'Artificial intelligence is becoming an increasingly important part of digital product development. Its practical value, however, depends on identifying the right problems rather than introducing AI simply because it is popular.',

      'Organizations can explore AI-powered document processing, intelligent search, customer support assistants, educational tools, and information summarization. These applications can help teams access information and complete repetitive tasks more efficiently.',

      'Business automation can also be achieved without artificial intelligence. Rule-based workflows, approval systems, scheduled notifications, and API integrations are often simpler and more predictable solutions for clearly defined processes.',

      'Introducing AI into a business application requires careful evaluation of output accuracy, privacy, operating costs, and human oversight. Important decisions should not depend entirely on unverified automated responses.',

      'At QUBINEX Technologies, we aim to explore intelligent solutions that address practical needs while maintaining a balance between innovation, usability, and reliability.',
    ],
  },

  // =====================================================
  // 04. CLOUD INFRASTRUCTURE
  // =====================================================

  {
    id: 'modern-cloud-application-deployment',
    featured: false,
    date: 'Jan 02, 2027',
    category: 'Cloud & DevOps',

    title:
      'From Development to Production: Understanding Cloud Deployment',

    summary:
      'Learn how cloud infrastructure, deployment workflows, and application monitoring help transform locally developed software into accessible digital services.',

    author: 'QUBINEX Technologies',
    readTime: '2 min read',

    image: ASSETS.productCloudOps,

    imageAlt:
      'Cloud computing infrastructure and application deployment environment',

    paragraphs: [
      'Developing a successful application on a local computer is only one part of the software delivery process. Making that application available to users requires a suitable hosting environment, deployment configuration, domain management, and ongoing maintenance.',

      'Cloud platforms provide different approaches to application hosting. Virtual servers offer greater control over the runtime environment, while managed and serverless platforms can reduce certain infrastructure management responsibilities.',

      'Selecting an infrastructure model depends on the architecture of the application, expected usage, database requirements, deployment frequency, budget, and operational complexity. There is no single cloud deployment strategy that suits every project.',

      'Reliable deployment also requires environmental configuration, secure credential management, database connectivity, backups, appropriate logging, and a process for handling application failures.',

      'QUBINEX Technologies explores cloud deployment approaches using technologies such as AWS EC2 and Cloudflare Workers based on the needs of individual software projects. The objective is to deliver an application environment that is manageable and appropriate for its requirements.',
    ],
  },

  // =====================================================
  // 05. SOFTWARE ARCHITECTURE
  // =====================================================

  {
    id: 'modular-mvc-react',
    featured: false,
    date: 'Jan 02, 2027',
    category: 'Software Development',

    title:
      'Building Maintainable Applications with React, TypeScript and MVC',

    summary:
      'Discover practical development patterns that help organize frontend and backend applications as software projects become larger and more complex.',

    author: 'QUBINEX Technologies',
    readTime: '2 min read',

    paragraphs: [
      'A well-organized software project becomes easier to understand, test, maintain, and extend. As application requirements grow, separating responsibilities can prevent individual files and components from becoming unnecessarily complicated.',

      'On the frontend, reusable React components help divide interfaces into manageable sections. TypeScript provides explicit structures for component properties, application data, and API responses, helping developers identify certain mismatches during development.',

      'For backend applications, the Model-View-Controller pattern and related separation-of-concerns approaches provide useful ways to organize application routes, controllers, data models, middleware, and service logic.',

      'Centralized state management with tools such as Redux Toolkit can help manage shared application data where appropriate. Loading indicators, error states, and consistent API response structures also improve the user experience.',

      'Good architecture does not necessarily require excessive abstraction or complex frameworks. The goal is to create a structure that matches the size and requirements of the project while remaining understandable to the developers maintaining it.',
    ],
  },

  // =====================================================
  // 06. APPLICATION SECURITY
  // =====================================================

  {
    id: 'secure-and-reliable-web-applications',
    featured: false,
    date: 'Jan 02, 2027',
    category: 'Cybersecurity',

    title:
      'Building Trust Through Secure and Reliable Web Applications',

    summary:
      'An introduction to responsible application development, user verification, access control, and the importance of protecting business and customer information.',

    author: 'QUBINEX Technologies',
    readTime: '2 min read',

    paragraphs: [
      'Security should be considered throughout application development rather than treated as a final step before deployment. Applications that handle customer records, business information, authentication, or uploaded documents require appropriate protections.',

      'User input should be validated on the server, and administrative functionality should be accessible only to authorized accounts. Frontend interface restrictions alone are not sufficient to enforce access controls.',

      'Email verification can help confirm that a user has access to a particular email address. However, it should not be treated as proof of a person complete identity or as a replacement for appropriate authorization and abuse prevention.',

      'Responsible software development also includes protecting sensitive configuration values, limiting access to private information, reviewing dependencies, and maintaining suitable logging and backup procedures.',

      'Security is an ongoing responsibility. Regular reviews, software updates, testing, and monitoring can help identify issues as applications and their operating environments change.',
    ],
  },

  // =====================================================
  // 07. BUSINESS AUTOMATION
  // =====================================================

  {
    id: 'digital-transformation-for-small-businesses',
    featured: false,
    date: 'Jan 02, 2027',
    category: 'Business & Technology',

    title:
      'Digital Transformation for Small Businesses: Where to Begin',

    summary:
      'A practical introduction to adopting digital tools, automating everyday operations, and building a sustainable online presence for growing businesses.',

    author: 'QUBINEX Technologies',
    readTime: '2 min read',

    image: ASSETS.officeCulture,

    imageAlt:
      'Modern business and technology workspace',

    paragraphs: [
      'Digital transformation does not always require replacing every existing system or investing in a complex technology platform. For small businesses, the most useful improvements often begin with identifying everyday operational challenges.',

      'A professional website can provide a central place for customers to discover services, understand business offerings, and submit inquiries. Additional features such as appointment scheduling, digital catalogs, and customer management can be introduced according to business needs.',

      'Internal business processes also offer opportunities for improvement. Inventory records, approval workflows, employee information, and routine reporting can often be organized using suitable digital tools.',

      'Before introducing a new system, businesses should evaluate the time required for training, implementation, maintenance, and data migration. Technology should support the people using it instead of creating additional complexity.',

      'A gradual approach allows businesses to assess the effectiveness of each improvement before expanding further. QUBINEX Technologies aims to support this journey by focusing on practical software solutions aligned with individual business requirements.',
    ],
  },

  // =====================================================
  // 08. CAREER DEVELOPMENT
  // =====================================================

  {
    id: 'starting-your-career-in-technology',
    featured: false,
    date: 'Jan 02, 2027',
    category: 'Career & Learning',

    title:
      'From Classroom to Industry: Starting Your Career in Technology',

    summary:
      'Discover how internships, practical projects, professional communication, and continuous learning can help students prepare for opportunities in the technology industry.',

    author: 'QUBINEX Technologies',
    readTime: '2 min read',

    image: ASSETS.officeCulture,

    imageAlt:
      'Collaborative learning and professional development workspace',

    paragraphs: [
      'Starting a career in technology involves more than completing academic coursework. While theoretical knowledge provides a valuable foundation, practical experience helps students understand how concepts are applied to real-world requirements.',

      'Building personal projects is an effective way to practise development, design, testing, and problem-solving. Even a small application can demonstrate useful skills when it is thoughtfully designed, properly documented, and tested.',

      'Internships can provide opportunities to experience collaborative workflows, professional communication, project planning, and constructive feedback. Students should evaluate internship responsibilities, learning objectives, working arrangements, and other terms before applying.',

      'The technology industry includes many career paths beyond programming. UI/UX design, software testing, business development, human resources, cloud infrastructure, and artificial intelligence all contribute to the development and operation of digital products.',

      'QUBINEX Technologies encourages aspiring professionals to continue building their skills, explore different areas of interest, and approach learning with curiosity and consistency. Visit our Careers page to explore currently available opportunities.',
    ],
  },

  // =====================================================
  // 09. SOFTWARE QUALITY & TESTING
  // =====================================================

  {
    id: 'ship-real-software',
    featured: false,
    date: 'Jan 02, 2027',
    category: 'Software Development',

    title:
      'Before You Launch: Essential Checks for a Digital Product',

    summary:
      'Understand the importance of testing, accessibility, performance, deployment readiness, and maintenance before releasing a software product.',

    author: 'QUBINEX Technologies',
    readTime: '2 min read',

    paragraphs: [
      'Launching a digital product is an important milestone, but successful delivery requires more than completing its main features. Applications should be evaluated across different devices, browsers, user scenarios, and operating conditions.',

      'Functional testing helps verify that features behave as intended. Developers should also consider invalid inputs, interrupted requests, expired sessions, unavailable services, and other situations outside the expected workflow.',

      'User experience is another essential consideration. Clear navigation, readable typography, responsive layouts, accessible controls, and informative error messages can make an application easier to use.',

      'Deployment readiness includes validating production configuration, database connections, media uploads, domain settings, and mechanisms for recovering from unexpected issues.',

      'After launch, feedback and monitoring help teams identify opportunities for improvement. A software product should be treated as an evolving service that requires ongoing maintenance rather than a task that ends with deployment.',
    ],
  },

];
