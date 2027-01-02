// ======================================================
// NAVIGATION TYPES
// ======================================================

export type RouteId =
  | "home"
  | "about"
  | "services"
  | "solutions"
  | "technologies"
  | "projects"
  | "products"
  | "careers"
  | "blogs"
  | "contact"
  | "quote"
  | "privacy-policy"
  | "terms-and-conditions"
  | "admin";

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

// ======================================================
// CAREER PORTAL TYPES
// ======================================================

export type JobDept =
  | "engineering"
  | "frontend"
  | "backend"
  | "full-stack"
  | "mobile"
  | "ai-data"
  | "design"
  | "qa"
  | "security"
  | "cloud"
  | "business-development"
  | "hr"
  | "internship";

export type JobEmploymentType =
  | "Internship"
  | "Full-Time"
  | "Part-Time"
  | "Contract";

export type JobWorkMode = "Remote" | "On-site" | "Hybrid";

export type JobSchedule = "Full-Time" | "Part-Time";

export type JobStipendType = "Paid" | "Unpaid" | "Not Disclosed";

// ======================================================
// CATALOG CATEGORY TYPES
// ======================================================

export type ProjectCategory = "cloud" | "software" | "security";

export type ProductStatus = "live" | "in-progress" | "planned";

export type ServiceCategory = "cloud" | "software" | "security" | "data";

export type TechnologyCategory =
  | "frontend"
  | "backend"
  | "mobile"
  | "database"
  | "cloud"
  | "ai-data"
  | "security"
  | "testing"
  | "tools";

export type ApplicationStatus =
  | "new"
  | "reviewing"
  | "shortlisted"
  | "rejected";

// ======================================================
// BUSINESS INQUIRY TYPES
// ======================================================

// Identifies the original submission form.

export type InquiryType = "contact" | "consultation";

// ======================================================
// CAREER JOB
// ======================================================

export interface JobItem {
  id: string;
  title: string;
  department: JobDept;

  // Legacy compatibility
  employmentType: string;

  location: string;

  workMode?: JobWorkMode;
  schedule?: JobSchedule;
  duration?: string;
  vacancies?: number;
  stipendType?: JobStipendType;

  summary: string;
  requirements: string;
  createdAt: string;
}

// ======================================================
// PORTFOLIO PROJECTS
// ======================================================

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

// ======================================================
// PRODUCTS & SOFTWARE BUILDS
// ======================================================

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

// ======================================================
// SERVICES
// ======================================================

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

// ======================================================
// INDUSTRY SOLUTIONS
// ======================================================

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

// ======================================================
// TECHNOLOGY STACK
// ======================================================

export interface TechnologyItem {
  id: string;
  name: string;
  category: TechnologyCategory;
  description: string;
  createdAt: string;
}

// ======================================================
// CAREER APPLICATIONS
// ======================================================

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

  storageProvider: "cloudinary" | "local";

  status: ApplicationStatus;

  createdAt: string;
}

// ======================================================
// CONTACT & CONSULTATION RECORD
// ======================================================

export interface ContactItem {
  id: string;

  // Optional for backward compatibility
  // with existing MongoDB records.
  inquiryType?: InquiryType;

  // True when the backend inferred the type
  // from historical submission data.
  inquiryTypeInferred?: boolean;

  name: string;
  email: string;
  company: string;

  // Inquiry topic or selected service
  topic: string;

  // Contact message or consultation summary
  message: string;

  createdAt: string;
}

// ======================================================
// CONTACT & CONSULTATION FORM PAYLOAD
// ======================================================

export interface ContactPayload {
  inquiryType: InquiryType;

  name: string;
  email: string;

  company?: string;

  topic: string;
  message: string;
}

// ======================================================
// CONTACT API RESPONSE
// ======================================================

export interface ContactResponse {
  inquiry?: ContactItem;
  emailSent?: boolean;
  notificationSent?: boolean | null;
}

// ======================================================
// QUOTATION REQUESTS
// ======================================================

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

// ======================================================
// QUOTATION FORM PAYLOAD
// ======================================================

export interface QuotePayload {
  name: string;
  email: string;

  serviceCategory: string;

  budgetRange: string;

  countryCode: string;
  currency: string;

  timeline: string;
  requirements: string;
}

// ======================================================
// QUOTATION API RESPONSE
// ======================================================

export interface QuoteResponse {
  quote?: QuoteItem;
  emailSent?: boolean;
  notificationSent?: boolean | null;
}

// ======================================================
// SYSTEM STATUS
// ======================================================

export interface SystemStatus {
  database: "mongodb" | "memory";

  media: "cloudinary" | "local";

  setupRequired: boolean;
  envConfigured: boolean;
}
