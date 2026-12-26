import heroAiMlSystems from '../../assets/images/hero_ai_ml_systems_1798271930945.jpg';
import heroFullstackPlatform from '../../assets/images/hero_fullstack_platform_1798271929474.jpg';
import heroMobileCloudSuite from '../../assets/images/hero_mobile_cloud_suite_1798271931616.jpg';
import heroSoftwareTeamStudio from '../../assets/images/hero_software_team_studio_1798271934566.jpg';

export interface HeroSlide {
  id: string;
  image: string;
  alt: string;
  category: string;
  title: string;
  subtitle: string;
}

export const HERO_AUTO_ADVANCE_MS = 6_000;

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'fullstack-platform',
    image: heroFullstackPlatform,
    alt: 'Modern software engineering desk displaying a full-stack web platform and code interface',
    category: 'Full-Stack Web',
    title: 'Scalable Web & SaaS Platforms',
    subtitle: 'End-to-end product engineering built with clean architecture, speed, and security.',
  },
  {
    id: 'ai-ml-systems',
    image: heroAiMlSystems,
    alt: 'Layered glass and brushed navy silicon plates etched with subtle neural pathways',
    category: 'AI & ML Engineering',
    title: 'Applied AI & Intelligent Automation',
    subtitle: 'Custom LLM workflows, predictive models, and smart pipelines tailored to real business data.',
  },
  {
    id: 'mobile-cloud-suite',
    image: heroMobileCloudSuite,
    alt: 'Modern laptop and smartphones displaying synchronized analytics across web and mobile apps',
    category: 'Mobile & Cross-Platform',
    title: 'Connected Mobile Experiences',
    subtitle: 'Fast iOS, Android, and responsive web dashboards backed by dependable REST APIs.',
  },
  {
    id: 'software-team-studio',
    image: heroSoftwareTeamStudio,
    alt: 'Two software engineers collaborating on architecture diagrams in a bright studio',
    category: 'Product Architecture',
    title: 'Collaborative Senior Delivery',
    subtitle: 'Transparent sprint execution from discovery wireframes through production launch.',
  },
];
