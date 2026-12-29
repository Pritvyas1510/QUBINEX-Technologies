import axios, { AxiosError } from 'axios';
import { clearSession } from '../store/slices/authSlice';
import { addToast } from '../store/slices/toastSlice';
import { store } from '../store/store';
import type {
  ApplicationItem,
  ApplicationStatus,
  ContactItem,
  JobDept,
  JobItem,
  ProductItem,
  ProductStatus,
  ProjectCategory,
  ProjectItem,
  QuoteItem,
  ServiceCategory,
  ServiceItem,
  SolutionItem,
  SystemStatus,
  TechnologyCategory,
  TechnologyItem,
} from '../types';

export class ApiError extends Error {
  status: number;
  code?: string;
  data?: Record<string, unknown>;
  constructor(message: string, status: number, code?: string, data?: Record<string, unknown>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

export const apiClient = axios.create({
  baseURL: '/api',
  timeout: 120000,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

// Auto-clear expired or replaced admin sessions on 401 and normalize errors into ApiError
apiClient.interceptors.response.use(
  (response) => {
    if (!String(response.headers['content-type'] || '').includes('application/json') && response.status !== 204) {
      throw new ApiError('Unexpected server response. Please confirm the API is running.', response.status);
    }
    return response;
  },
  (error: AxiosError<{ error?: string; code?: string; [key: string]: unknown }>) => {
    const status = error.response?.status ?? 0;
    const data = error.response?.data;
    const code = typeof data?.code === 'string' ? data.code : undefined;
    const message =
      typeof data?.error === 'string'
        ? data.error
        : error.message || `Request failed (${status || 'network'})`;
    const url = error.config?.url || '';

    const isProtectedAuthRoute =
      url.startsWith('/admin/') || url === '/auth/me' || url === '/auth/refresh';
    if (status === 401 && isProtectedAuthRoute && store.getState().auth.authenticated) {
      store.dispatch(clearSession({ expired: true, reason: message }));
      store.dispatch(
        addToast({
          type: 'warning',
          title: code === 'SESSION_REPLACED' ? 'Signed Out on This Device' : 'Session Expired',
          message,
        })
      );
    }

    return Promise.reject(new ApiError(message, status, code, data));
  }
);

function authConfig(token?: string) {
  return token && token.split('.').length === 3
    ? { headers: { Authorization: `Bearer ${token}` } }
    : undefined;
}

export function isSafeLink(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/api/uploads/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

// Public APIs
export async function fetchJobs(): Promise<JobItem[]> {
  const { data } = await apiClient.get<{ jobs: JobItem[] }>('/jobs');
  return data.jobs;
}

export async function fetchProjects(): Promise<ProjectItem[]> {
  const { data } = await apiClient.get<{ projects: ProjectItem[] }>('/projects');
  return data.projects;
}

export async function fetchProducts(): Promise<ProductItem[]> {
  const { data } = await apiClient.get<{ products: ProductItem[] }>('/products');
  return data.products;
}

export async function fetchServices(): Promise<ServiceItem[]> {
  const { data } = await apiClient.get<{ services: ServiceItem[] }>('/services');
  return data.services;
}

export async function fetchSolutions(): Promise<SolutionItem[]> {
  const { data } = await apiClient.get<{ solutions: SolutionItem[] }>('/solutions');
  return data.solutions;
}

export async function fetchTechnologies(): Promise<TechnologyItem[]> {
  const { data } = await apiClient.get<{ technologies: TechnologyItem[] }>('/technologies');
  return data.technologies;
}

export async function submitContact(payload: {
  name: string;
  email: string;
  company?: string;
  topic: string;
  message: string;
}): Promise<{ emailSent?: boolean }> {
  const { data } = await apiClient.post<{ emailSent?: boolean }>('/contacts', payload);
  return data;
}

export async function submitQuote(payload: {
  name: string;
  email: string;
  serviceCategory: string;
  budgetRange: string;
  countryCode?: string;
  currency?: string;
  timeline: string;
  requirements: string;
}): Promise<{ emailSent?: boolean }> {
  const { data } = await apiClient.post<{ emailSent?: boolean }>('/quotes', payload);
  return data;
}

export async function sendApplicationOtp(email: string): Promise<{
  ok: boolean;
  message: string;
  expiresInSeconds: number;
}> {
  const { data } = await apiClient.post<{
    ok: boolean;
    message: string;
    expiresInSeconds: number;
  }>('/applications/send-otp', { email });
  return data;
}

export async function verifyApplicationOtp(
  email: string,
  otp: string
): Promise<{
  ok: boolean;
  email: string;
  emailVerificationToken: string;
  expiresAt: number;
}> {
  const { data } = await apiClient.post<{
    ok: boolean;
    email: string;
    emailVerificationToken: string;
    expiresAt: number;
  }>('/applications/verify-otp', { email, otp });
  return data;
}

export async function submitApplication(formData: FormData): Promise<{
  id: string;
  jobTitle: string;
  storageProvider: 'cloudinary' | 'local';
  emailSent?: boolean;
}> {
  const { data } = await apiClient.post<{
    application: {
      id: string;
      jobTitle: string;
      storageProvider: 'cloudinary' | 'local';
      emailSent?: boolean;
    };
  }>('/applications', formData);
  if (!data.application?.id) throw new ApiError('Invalid application response from server.', 502);
  return data.application;
}

// Auth APIs (signed JWT stored in server-issued HttpOnly cookie + single-device enforcement)
export interface AdminSessionResponse {
  authenticated: boolean;
  email: string;
  role: 'admin';
  deviceLabel?: string | null;
  issuedAt: number | null;
  expiresAt: number | null;
}

export async function fetchAuthStatus(): Promise<SystemStatus> {
  const { data } = await apiClient.get<SystemStatus>('/auth/status');
  return data;
}

export async function setupAdminAccount(
  email: string,
  password: string
): Promise<AdminSessionResponse> {
  const { data } = await apiClient.post<AdminSessionResponse>('/auth/setup', { email, password });
  return data;
}

export async function loginAdmin(
  email: string,
  password: string,
  forceTakeover = false
): Promise<AdminSessionResponse> {
  const { data } = await apiClient.post<AdminSessionResponse>('/auth/login', {
    email,
    password,
    forceTakeover,
  });
  return data;
}

export async function fetchCurrentAdmin(token?: string): Promise<AdminSessionResponse> {
  const { data } = await apiClient.get<AdminSessionResponse>('/auth/me', authConfig(token));
  return data;
}

export async function refreshAdminToken(token?: string): Promise<AdminSessionResponse> {
  const { data } = await apiClient.post<AdminSessionResponse>('/auth/refresh', undefined, authConfig(token));
  return data;
}

export async function logoutAdmin(token?: string): Promise<void> {
  await apiClient.post('/auth/logout', undefined, authConfig(token));
}

// Admin APIs
export async function fetchAdminOverview(token: string): Promise<{
  counts: {
    jobs: number;
    projects: number;
    products: number;
    services: number;
    solutions: number;
    technologies: number;
    applications: number;
    contacts: number;
    quotes: number;
  };
  database: 'mongodb' | 'memory';
  databaseIssue?: string;
  media: 'cloudinary' | 'local';
}> {
  const { data } = await apiClient.get('/admin/overview', authConfig(token));
  return data;
}

export async function adminRetryDatabase(token: string): Promise<{
  connected: boolean;
  database: 'mongodb' | 'memory';
  databaseIssue?: string;
}> {
  const { data } = await apiClient.post('/admin/database/retry', undefined, authConfig(token));
  return data;
}

export async function adminCreateJob(
  token: string,
  payload: {
    title: string;
    department: JobDept;
    employmentType: string;
    location: string;
    summary: string;
    requirements: string;
  }
): Promise<JobItem> {
  const { data } = await apiClient.post<{ job: JobItem }>('/admin/jobs', payload, authConfig(token));
  return data.job;
}

export async function adminUpdateJob(
  token: string,
  id: string,
  payload: {
    title: string;
    department: JobDept;
    employmentType: string;
    location: string;
    summary: string;
    requirements: string;
  }
): Promise<JobItem> {
  const { data } = await apiClient.patch<{ job: JobItem }>(
    `/admin/jobs/${encodeURIComponent(id)}`,
    payload,
    authConfig(token)
  );
  return data.job;
}

export async function adminDeleteJob(token: string, id: string): Promise<void> {
  await apiClient.delete(`/admin/jobs/${encodeURIComponent(id)}`, authConfig(token));
}

export async function adminUploadProjectImage(
  token: string,
  file: File
): Promise<{ url: string; provider: 'cloudinary' | 'local' }> {
  const form = new FormData();
  form.append('image', file);
  const { data } = await apiClient.post<{ url: string; provider: 'cloudinary' | 'local' }>(
    '/admin/upload',
    form,
    authConfig(token)
  );
  return data;
}

export async function adminCreateProject(
  token: string,
  payload: {
    title: string;
    kicker: string;
    category: ProjectCategory;
    duration: string;
    description: string;
    outcome: string;
    imageUrl: string;
    stack: string;
  }
): Promise<ProjectItem> {
  const { data } = await apiClient.post<{ project: ProjectItem }>(
    '/admin/projects',
    payload,
    authConfig(token)
  );
  return data.project;
}

export async function adminUpdateProject(
  token: string,
  id: string,
  payload: {
    title: string;
    kicker: string;
    category: ProjectCategory;
    duration: string;
    description: string;
    outcome: string;
    imageUrl: string;
    stack: string;
  }
): Promise<ProjectItem> {
  const { data } = await apiClient.patch<{ project: ProjectItem }>(
    `/admin/projects/${encodeURIComponent(id)}`,
    payload,
    authConfig(token)
  );
  return data.project;
}

export async function adminDeleteProject(token: string, id: string): Promise<void> {
  await apiClient.delete(`/admin/projects/${encodeURIComponent(id)}`, authConfig(token));
}

export async function adminFetchApplications(token: string): Promise<ApplicationItem[]> {
  const { data } = await apiClient.get<{ applications: ApplicationItem[] }>(
    '/admin/applications',
    authConfig(token)
  );
  return data.applications;
}

export async function adminUpdateApplicationStatus(
  token: string,
  id: string,
  status: ApplicationStatus
): Promise<ApplicationItem> {
  const { data } = await apiClient.patch<{ application: ApplicationItem }>(
    `/admin/applications/${encodeURIComponent(id)}`,
    { status },
    authConfig(token)
  );
  return data.application;
}

export async function adminDeleteApplication(token: string, id: string): Promise<void> {
  await apiClient.delete(`/admin/applications/${encodeURIComponent(id)}`, authConfig(token));
}

export async function adminFetchContacts(token: string): Promise<ContactItem[]> {
  const { data } = await apiClient.get<{ contacts: ContactItem[] }>(
    '/admin/contacts',
    authConfig(token)
  );
  return data.contacts;
}

export async function adminDeleteContact(token: string, id: string): Promise<void> {
  await apiClient.delete(`/admin/contacts/${encodeURIComponent(id)}`, authConfig(token));
}

export async function adminFetchQuotes(token: string): Promise<QuoteItem[]> {
  const { data } = await apiClient.get<{ quotes: QuoteItem[] }>(
    '/admin/quotes',
    authConfig(token)
  );
  return data.quotes;
}

export async function adminDeleteQuote(token: string, id: string): Promise<void> {
  await apiClient.delete(`/admin/quotes/${encodeURIComponent(id)}`, authConfig(token));
}

// Products Admin
export async function adminCreateProduct(
  token: string,
  payload: {
    name: string;
    status: ProductStatus;
    category: string;
    description: string;
    techStack: string;
    repoUrl: string;
    liveUrl: string;
    imageUrl: string;
  }
): Promise<ProductItem> {
  const { data } = await apiClient.post<{ product: ProductItem }>(
    '/admin/products',
    payload,
    authConfig(token)
  );
  return data.product;
}

export async function adminUpdateProduct(
  token: string,
  id: string,
  payload: {
    name: string;
    status: ProductStatus;
    category: string;
    description: string;
    techStack: string;
    repoUrl: string;
    liveUrl: string;
    imageUrl: string;
  }
): Promise<ProductItem> {
  const { data } = await apiClient.patch<{ product: ProductItem }>(
    `/admin/products/${encodeURIComponent(id)}`,
    payload,
    authConfig(token)
  );
  return data.product;
}

export async function adminDeleteProduct(token: string, id: string): Promise<void> {
  await apiClient.delete(`/admin/products/${encodeURIComponent(id)}`, authConfig(token));
}

// Services Admin
export async function adminCreateService(
  token: string,
  payload: {
    title: string;
    category: ServiceCategory;
    stack: string;
    description: string;
    timeline: string;
    icon: string;
  }
): Promise<ServiceItem> {
  const { data } = await apiClient.post<{ service: ServiceItem }>(
    '/admin/services',
    payload,
    authConfig(token)
  );
  return data.service;
}

export async function adminUpdateService(
  token: string,
  id: string,
  payload: {
    title: string;
    category: ServiceCategory;
    stack: string;
    description: string;
    timeline: string;
    icon: string;
  }
): Promise<ServiceItem> {
  const { data } = await apiClient.patch<{ service: ServiceItem }>(
    `/admin/services/${encodeURIComponent(id)}`,
    payload,
    authConfig(token)
  );
  return data.service;
}

export async function adminDeleteService(token: string, id: string): Promise<void> {
  await apiClient.delete(`/admin/services/${encodeURIComponent(id)}`, authConfig(token));
}

// Solutions Admin
export async function adminCreateSolution(
  token: string,
  payload: {
    title: string;
    industry: string;
    compliance: string;
    description: string;
    highlight: string;
    icon: string;
  }
): Promise<SolutionItem> {
  const { data } = await apiClient.post<{ solution: SolutionItem }>(
    '/admin/solutions',
    payload,
    authConfig(token)
  );
  return data.solution;
}

export async function adminUpdateSolution(
  token: string,
  id: string,
  payload: {
    title: string;
    industry: string;
    compliance: string;
    description: string;
    highlight: string;
    icon: string;
  }
): Promise<SolutionItem> {
  const { data } = await apiClient.patch<{ solution: SolutionItem }>(
    `/admin/solutions/${encodeURIComponent(id)}`,
    payload,
    authConfig(token)
  );
  return data.solution;
}

export async function adminDeleteSolution(token: string, id: string): Promise<void> {
  await apiClient.delete(`/admin/solutions/${encodeURIComponent(id)}`, authConfig(token));
}

// Technologies Admin
export async function adminCreateTechnology(
  token: string,
  payload: {
    name: string;
    category: TechnologyCategory;
    description: string;
  }
): Promise<TechnologyItem[]> {
  const { data } = await apiClient.post<{ technologies: TechnologyItem[] }>(
    '/admin/technologies',
    payload,
    authConfig(token)
  );
  return data.technologies;
}

export async function adminUpdateTechnology(
  token: string,
  id: string,
  payload: {
    name: string;
    category: TechnologyCategory;
    description: string;
  }
): Promise<TechnologyItem> {
  const { data } = await apiClient.patch<{ technology: TechnologyItem }>(
    `/admin/technologies/${encodeURIComponent(id)}`,
    payload,
    authConfig(token)
  );
  return data.technology;
}

export async function adminDeleteTechnology(token: string, id: string): Promise<void> {
  await apiClient.delete(`/admin/technologies/${encodeURIComponent(id)}`, authConfig(token));
}
