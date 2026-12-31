export type RouteId =
  | 'home'
  | 'about'
  | 'services'
  | 'solutions'
  | 'technologies'
  | 'projects'
  | 'products'
  | 'careers'
  | 'blogs'
  | 'contact'
  | 'quote'
  | 'privacy-policy'
  | 'terms-and-conditions'
  | 'admin';

export interface NavPrefill {
  service?: string;
  topic?: string;
  notes?: string;
  role?: string;
}

export interface NavigateOptions {
  sectionId?: string;
  prefill?: NavPrefill;
}

export type NavigateFn = (route: RouteId, options?: NavigateOptions) => void;

export type JobDept = 'cloud' | 'engineering' | 'security' | 'internship';
export type ProjectCategory = 'cloud' | 'software' | 'security';
export type ProductStatus = 'live' | 'in-progress' | 'planned';
export type ServiceCategory = 'cloud' | 'software' | 'security' | 'data';
export type TechnologyCategory =
  | 'frontend'
  | 'backend'
  | 'mobile'
  | 'database'
  | 'cloud'
  | 'ai-data'
  | 'security'
  | 'testing'
  | 'tools';
export type ApplicationStatus = 'new' | 'reviewing' | 'shortlisted' | 'rejected';

export interface JobItem {
  id: string;
  title: string;
  department: JobDept;
  employmentType: string;
  location: string;
  summary: string;
  requirements: string;
  createdAt: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  kicker: string;
  category: ProjectCategory;
  duration: string;
  description: string;
  outcome: string;
  imageUrl: string;
  stack: string;
  createdAt: string;
}

export interface ProductItem {
  id: string;
  name: string;
  status: ProductStatus;
  category: string;
  description: string;
  techStack: string;
  repoUrl: string;
  liveUrl: string;
  imageUrl: string;
  createdAt: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  category: ServiceCategory;
  stack: string;
  description: string;
  timeline: string;
  icon: string;
  createdAt: string;
}

export interface SolutionItem {
  id: string;
  title: string;
  industry: string;
  compliance: string;
  description: string;
  highlight: string;
  icon: string;
  createdAt: string;
}

export interface TechnologyItem {
  id: string;
  name: string;
  category: TechnologyCategory;
  description: string;
  createdAt: string;
}

export interface ApplicationItem {
  id: string;
  jobId: string;
  jobTitle: string;
  fullName: string;
  email: string;
  phone: string;
  linkedinUrl: string;
  portfolioUrl: string;
  resumeUrl: string;
  resumeName: string;
  photoUrl: string;
  signatureUrl: string;
  coverNote: string;
  storageProvider: 'cloudinary' | 'local';
  status: ApplicationStatus;
  createdAt: string;
}

export interface ContactItem {
  id: string;
  name: string;
  email: string;
  company: string;
  topic: string;
  message: string;
  createdAt: string;
}

export interface QuoteItem {
  id: string;
  name: string;
  email: string;
  serviceCategory: string;
  budgetRange: string;
  countryCode?: string;
  country?: string;
  currency?: string;
  timeline: string;
  requirements: string;
  createdAt: string;
}

export interface SystemStatus {
  database: 'mongodb' | 'memory';
  media: 'cloudinary' | 'local';
  setupRequired: boolean;
  envConfigured: boolean;
}
