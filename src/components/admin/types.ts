import type { ProductStatus } from '../../types';

export type AdminTab =
  | 'overview'
  | 'products'
  | 'services'
  | 'solutions'
  | 'technologies'
  | 'careers'
  | 'portfolio'
  | 'applications'
  | 'leads';

export interface PendingDelete {
  kind:
    | 'job'
    | 'project'
    | 'product'
    | 'service'
    | 'solution'
    | 'technology'
    | 'application'
    | 'contact'
    | 'quote';
  id: string;
  label: string;
  title: string;
}

export interface AdminCounts {
  jobs: number;
  projects: number;
  products: number;
  services: number;
  solutions: number;
  technologies: number;
  applications: number;
  contacts: number;
  quotes: number;
}

export const ICON_OPTIONS = [
  'cloud_done',
  'code_blocks',
  'shield_lock',
  'analytics',
  'monitoring',
  'groups',
  'api',
  'database',
  'hub',
  'verified_user',
  'layers',
  'speed',
];

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  live: 'Live',
  'in-progress': 'Work in Progress',
  planned: 'Planned',
};

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatSessionExpiry(expiresAt: number | null): string {
  if (!expiresAt) return 'Active';
  const ms = expiresAt - Date.now();
  if (ms <= 0) return 'Expired';
  const totalMinutes = Math.floor(ms / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours >= 1) return `${hours}h ${minutes}m left`;
  return `${Math.max(1, minutes)}m left`;
}
