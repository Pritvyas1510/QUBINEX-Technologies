import type { TechnologyCategory } from '../types';

export interface TechCategoryMeta {
  id: TechnologyCategory;
  label: string;
  icon: string;
  description: string;
  accentBar: string;
  iconBg: string;
  iconText: string;
  badgeClass: string;
}

export const TECH_CATEGORIES: TechCategoryMeta[] = [
  {
    id: 'frontend',
    label: 'Frontend & UI',
    icon: 'web',
    description: 'Web frameworks, styling systems, and interactive interfaces.',
    accentBar: 'from-[#0040a1] via-[#1b5cd4] to-[#00b4d8]',
    iconBg: 'bg-[#0040a1]/10',
    iconText: 'text-[#0040a1]',
    badgeClass: 'bg-[#0040a1]/8 text-[#0040a1] border-[#0040a1]/20',
  },
  {
    id: 'backend',
    label: 'Backend & APIs',
    icon: 'terminal',
    description: 'Server runtimes, REST/GraphQL APIs, and integrations.',
    accentBar: 'from-[#061438] via-[#1b3a82] to-[#0066cc]',
    iconBg: 'bg-[#061438]/10',
    iconText: 'text-[#061438]',
    badgeClass: 'bg-[#061438]/8 text-[#061438] border-[#061438]/20',
  },
  {
    id: 'mobile',
    label: 'Mobile Apps',
    icon: 'smartphone',
    description: 'iOS, Android, and cross-platform mobile engineering.',
    accentBar: 'from-[#0284c7] via-[#0ea5e9] to-[#22d3ee]',
    iconBg: 'bg-[#0284c7]/10',
    iconText: 'text-[#0284c7]',
    badgeClass: 'bg-[#0284c7]/8 text-[#0284c7] border-[#0284c7]/20',
  },
  {
    id: 'database',
    label: 'Databases & Caching',
    icon: 'database',
    description: 'Data storage, modeling, indexing, and in-memory caching.',
    accentBar: 'from-[#0f766e] via-[#0d9488] to-[#2dd4bf]',
    iconBg: 'bg-[#0f766e]/10',
    iconText: 'text-[#0f766e]',
    badgeClass: 'bg-[#0f766e]/8 text-[#0f766e] border-[#0f766e]/20',
  },
  {
    id: 'cloud',
    label: 'Cloud & DevOps',
    icon: 'cloud',
    description: 'Hosting, containers, CI/CD pipelines, and observability.',
    accentBar: 'from-[#1d4ed8] via-[#3b82f6] to-[#38bdf8]',
    iconBg: 'bg-[#1d4ed8]/10',
    iconText: 'text-[#1d4ed8]',
    badgeClass: 'bg-[#1d4ed8]/8 text-[#1d4ed8] border-[#1d4ed8]/20',
  },
  {
    id: 'ai-data',
    label: 'AI & Data',
    icon: 'psychology',
    description: 'Analytics pipelines, machine learning, and intelligent automation.',
    accentBar: 'from-[#4338ca] via-[#6366f1] to-[#38bdf8]',
    iconBg: 'bg-[#4338ca]/10',
    iconText: 'text-[#4338ca]',
    badgeClass: 'bg-[#4338ca]/8 text-[#4338ca] border-[#4338ca]/20',
  },
  {
    id: 'security',
    label: 'Security & Auth',
    icon: 'security',
    description: 'Identity, access control, scanning, and API hardening.',
    accentBar: 'from-[#0f172a] via-[#1e40af] to-[#0284c7]',
    iconBg: 'bg-[#1e40af]/10',
    iconText: 'text-[#1e40af]',
    badgeClass: 'bg-[#1e40af]/8 text-[#1e40af] border-[#1e40af]/20',
  },
  {
    id: 'testing',
    label: 'Testing & QA',
    icon: 'fact_check',
    description: 'Automated testing, performance checks, and code quality.',
    accentBar: 'from-[#0369a1] via-[#0284c7] to-[#14b8a6]',
    iconBg: 'bg-[#0369a1]/10',
    iconText: 'text-[#0369a1]',
    badgeClass: 'bg-[#0369a1]/8 text-[#0369a1] border-[#0369a1]/20',
  },
  {
    id: 'tools',
    label: 'Design & Tools',
    icon: 'design_services',
    description: 'Design, source control, collaboration, and build tooling.',
    accentBar: 'from-[#334155] via-[#475569] to-[#0284c7]',
    iconBg: 'bg-[#334155]/10',
    iconText: 'text-[#334155]',
    badgeClass: 'bg-[#334155]/8 text-[#334155] border-[#334155]/20',
  },
];

export const TECH_CATEGORY_MAP = Object.fromEntries(
  TECH_CATEGORIES.map((c) => [c.id, c])
) as Record<TechnologyCategory, TechCategoryMeta>;

export function getTechMonogram(name: string): string {
  const cleaned = name.trim().replace(/[^a-zA-Z0-9\s.+/#-]/g, '');
  if (!cleaned) return 'TX';
  const words = cleaned.split(/[\s/+-]+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}
