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
  JobEmploymentType,
  JobWorkMode,
  JobSchedule,
  JobStipendType,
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
   ContactPayload,
  ContactResponse,
  QuotePayload,
  QuoteResponse,
} from '../types';

// =====================================================
// CUSTOM API ERROR
// =====================================================

export class ApiError extends Error {
  status: number;
  code?: string;
  data?: Record<string, unknown>;

  constructor(
    message: string,
    status: number,
    code?: string,
    data?: Record<string, unknown>
  ) {
    super(message);

    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

// =====================================================
// AXIOS CLIENT CONFIGURATION
// =====================================================

export const apiClient = axios.create({
  baseURL: '/api',
  timeout: 120000,
  withCredentials: true,

  headers: {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

// =====================================================
// RESPONSE INTERCEPTOR
// =====================================================

apiClient.interceptors.response.use(
  response => {
    const contentType = String(
      response.headers['content-type'] || ''
    );

    if (
      !contentType.includes('application/json') &&
      response.status !== 204
    ) {
      throw new ApiError(
        'Unexpected server response. Please confirm the API is running.',
        response.status
      );
    }

    return response;
  },

  (
    error: AxiosError<{
      error?: string;
      code?: string;
      [key: string]: unknown;
    }>
  ) => {
    const status =
      error.response?.status ?? 0;

    const data = error.response?.data;

    const code =
      typeof data?.code === 'string'
        ? data.code
        : undefined;

    const message =
      typeof data?.error === 'string'
        ? data.error
        : error.message ||
          `Request failed (${status || 'network'})`;

    const url =
      error.config?.url || '';

    const isProtectedAuthRoute =
      url.startsWith('/admin/') ||
      url === '/auth/me' ||
      url === '/auth/refresh';

    // Clear the admin session only for actual 401 errors.
    if (
      status === 401 &&
      isProtectedAuthRoute &&
      store.getState().auth.authenticated
    ) {
      store.dispatch(
        clearSession({
          expired: true,
          reason: message,
        })
      );

      store.dispatch(
        addToast({
          type: 'warning',

          title:
            code === 'SESSION_REPLACED'
              ? 'Signed Out on This Device'
              : 'Session Expired',

          message,
        })
      );
    }

    // A 503 database error does not clear the session.
    return Promise.reject(
      new ApiError(
        message,
        status,
        code,
        data
      )
    );
  }
);

// =====================================================
// AUTHORIZATION CONFIGURATION
// =====================================================

function authConfig(token?: string) {
  return token &&
    token.split('.').length === 3
    ? {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    : undefined;
}

// =====================================================
// URL VALIDATION
// =====================================================

export function isSafeLink(
  url: string
): boolean {
  if (!url) {
    return false;
  }

  if (url.startsWith('/api/uploads/')) {
    return true;
  }

  try {
    const parsed = new URL(url);

    return (
      parsed.protocol === 'http:' ||
      parsed.protocol === 'https:'
    );

  } catch {
    return false;
  }
}

// =====================================================
// PUBLIC CAREER JOBS
// =====================================================

export async function fetchJobs():
  Promise<JobItem[]> {
  const { data } = await apiClient.get<{
    jobs: JobItem[];
  }>('/jobs');

  if (!Array.isArray(data?.jobs)) {
    throw new ApiError(
      'Invalid career jobs response from server.',
      502
    );
  }

  return data.jobs;
}

// =====================================================
// PUBLIC PORTFOLIO PROJECTS
// =====================================================

export async function fetchProjects():
  Promise<ProjectItem[]> {
  const { data } = await apiClient.get<{
    projects: ProjectItem[];
  }>('/projects');

  return data.projects;
}

// =====================================================
// PUBLIC PRODUCTS
// =====================================================

export async function fetchProducts():
  Promise<ProductItem[]> {
  const { data } = await apiClient.get<{
    products: ProductItem[];
  }>('/products');

  return data.products;
}

// =====================================================
// PUBLIC SERVICES
// =====================================================

export async function fetchServices():
  Promise<ServiceItem[]> {
  const { data } = await apiClient.get<{
    services: ServiceItem[];
  }>('/services');

  return data.services;
}

// =====================================================
// PUBLIC SOLUTIONS
// =====================================================

export async function fetchSolutions():
  Promise<SolutionItem[]> {
  const { data } = await apiClient.get<{
    solutions: SolutionItem[];
  }>('/solutions');

  return data.solutions;
}

// =====================================================
// PUBLIC TECHNOLOGIES
// =====================================================

export async function fetchTechnologies():
  Promise<TechnologyItem[]> {
  const { data } = await apiClient.get<{
    technologies: TechnologyItem[];
  }>('/technologies');

  return data.technologies;
}



// =====================================================
// CONTACT & CONSULTATION API
// =====================================================

export async function submitContact(
  payload: ContactPayload
): Promise<ContactResponse> {
  const { data } =
    await apiClient.post<ContactResponse>(
      '/contacts',
      payload
    );

  return data;
}

// =====================================================
// QUOTATION API
// =====================================================

export async function submitQuote(
  payload: QuotePayload
): Promise<QuoteResponse> {
  const { data } =
    await apiClient.post<QuoteResponse>(
      '/quotes',
      payload
    );

  return data;
}
// =====================================================
// CAREER APPLICATION OTP APIs
// =====================================================

export async function sendApplicationOtp(
  email: string
): Promise<{
  ok: boolean;
  message: string;
  expiresInSeconds: number;
}> {
  const { data } = await apiClient.post<{
    ok: boolean;
    message: string;
    expiresInSeconds: number;
  }>(
    '/applications/send-otp',
    {
      email,
    }
  );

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
  }>(
    '/applications/verify-otp',
    {
      email,
      otp,
    }
  );

  return data;
}

// =====================================================
// CAREER APPLICATION SUBMISSION
// =====================================================

export async function submitApplication(
  formData: FormData
): Promise<{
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
  }>(
    '/applications',
    formData
  );

  if (!data?.application?.id) {
    throw new ApiError(
      'Invalid application response from server.',
      502
    );
  }

  return data.application;
}

// =====================================================
// ADMIN SESSION INTERFACE
// =====================================================

export interface AdminSessionResponse {
  authenticated: boolean;
  email: string;
  role: 'admin';
  deviceLabel?: string | null;
  issuedAt: number | null;
  expiresAt: number | null;
}

// =====================================================
// ADMIN AUTHENTICATION APIs
// =====================================================

export async function fetchAuthStatus():
  Promise<SystemStatus> {
  const { data } =
    await apiClient.get<SystemStatus>(
      '/auth/status'
    );

  return data;
}

export async function setupAdminAccount(
  email: string,
  password: string
): Promise<AdminSessionResponse> {
  const { data } =
    await apiClient.post<AdminSessionResponse>(
      '/auth/setup',
      {
        email,
        password,
      }
    );

  return data;
}

export async function loginAdmin(
  email: string,
  password: string,
  forceTakeover = false
): Promise<AdminSessionResponse> {
  const { data } =
    await apiClient.post<AdminSessionResponse>(
      '/auth/login',
      {
        email,
        password,
        forceTakeover,
      }
    );

  return data;
}

export async function fetchCurrentAdmin(
  token?: string
): Promise<AdminSessionResponse> {
  const { data } =
    await apiClient.get<AdminSessionResponse>(
      '/auth/me',
      authConfig(token)
    );

  return data;
}

export async function refreshAdminToken(
  token?: string
): Promise<AdminSessionResponse> {
  const { data } =
    await apiClient.post<AdminSessionResponse>(
      '/auth/refresh',
      undefined,
      authConfig(token)
    );

  return data;
}

export async function logoutAdmin(
  token?: string
): Promise<void> {
  await apiClient.post(
    '/auth/logout',
    undefined,
    authConfig(token)
  );
}

// =====================================================
// OPTIMIZED ADMIN DASHBOARD OVERVIEW
// =====================================================

export async function fetchAdminOverview(
  token: string
): Promise<{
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

  recent: {
    applications: Pick<
      ApplicationItem,
      | 'id'
      | 'fullName'
      | 'jobTitle'
      | 'status'
      | 'createdAt'
    >[];

    contacts: Pick<
      ContactItem,
      | 'id'
      | 'name'
      | 'topic'
      | 'createdAt'
    >[];

    quotes: Pick<
      QuoteItem,
      | 'id'
      | 'name'
      | 'serviceCategory'
      | 'currency'
      | 'budgetRange'
      | 'createdAt'
    >[];
  };

  database: 'mongodb' | 'memory';

  databaseIssue?: string;

  media: 'cloudinary' | 'local';
}> {
  const { data } = await apiClient.get(
    '/admin/overview',
    authConfig(token)
  );

  return data;
}

// =====================================================
// DATABASE CONNECTION RETRY
// =====================================================

export async function adminRetryDatabase(
  token: string
): Promise<{
  connected: boolean;
  database: 'mongodb' | 'memory';
  databaseIssue?: string;
}> {
  const { data } = await apiClient.post(
    '/admin/database/retry',
    undefined,
    authConfig(token)
  );

  return data;
}

// =====================================================
// ADMIN CAREER JOB PAYLOAD
// =====================================================

export interface AdminJobPayload {
  title: string;

  department: JobDept;

  employmentType: JobEmploymentType;

  workMode: JobWorkMode;

  schedule?: JobSchedule;

  location: string;

  duration?: string;

  vacancies: number;

  stipendType?: JobStipendType;

  summary: string;

  requirements: string;
}

// =====================================================
// ADMIN CAREER JOB APIs
// =====================================================

// Create career job.
export async function adminCreateJob(
  token: string,
  payload: AdminJobPayload
): Promise<JobItem> {
  const { data } = await apiClient.post<{
    job: JobItem;
  }>(
    '/admin/jobs',
    payload,
    authConfig(token)
  );

  if (
    typeof data?.job?.id !== 'string' ||
    !data.job.id
  ) {
    throw new ApiError(
      'Invalid job creation response from server.',
      502
    );
  }

  return data.job;
}

// Update existing career job.
export async function adminUpdateJob(
  token: string,
  id: string,
  payload: AdminJobPayload
): Promise<JobItem> {
  const { data } = await apiClient.patch<{
    job: JobItem;
  }>(
    `/admin/jobs/${encodeURIComponent(id)}`,
    payload,
    authConfig(token)
  );

  if (
    typeof data?.job?.id !== 'string' ||
    !data.job.id
  ) {
    throw new ApiError(
      'Invalid job update response from server.',
      502
    );
  }

  return data.job;
}

// Delete career job.
export async function adminDeleteJob(
  token: string,
  id: string
): Promise<void> {
  await apiClient.delete(
    `/admin/jobs/${encodeURIComponent(id)}`,
    authConfig(token)
  );
}

// =====================================================
// ADMIN IMAGE UPLOAD API
// =====================================================

export async function adminUploadProjectImage(
  token: string,
  file: File
): Promise<{
  url: string;
  provider: 'cloudinary' | 'local';
}> {
  const form = new FormData();

  form.append(
    'image',
    file
  );

  const { data } = await apiClient.post<{
    url: string;
    provider: 'cloudinary' | 'local';
  }>(
    '/admin/upload',
    form,
    authConfig(token)
  );

  return data;
}

// =====================================================
// ADMIN PORTFOLIO PROJECT APIs
// =====================================================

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
  const { data } = await apiClient.post<{
    project: ProjectItem;
  }>(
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
  const { data } = await apiClient.patch<{
    project: ProjectItem;
  }>(
    `/admin/projects/${encodeURIComponent(id)}`,
    payload,
    authConfig(token)
  );

  return data.project;
}

export async function adminDeleteProject(
  token: string,
  id: string
): Promise<void> {
  await apiClient.delete(
    `/admin/projects/${encodeURIComponent(id)}`,
    authConfig(token)
  );
}

// =====================================================
// ADMIN CAREER APPLICATION APIs
// =====================================================

export async function adminFetchApplications(
  token: string
): Promise<ApplicationItem[]> {
  const { data } = await apiClient.get<{
    applications: ApplicationItem[];
  }>(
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
  const { data } = await apiClient.patch<{
    application: ApplicationItem;
  }>(
    `/admin/applications/${encodeURIComponent(id)}`,
    { status },
    authConfig(token)
  );

  return data.application;
}

export async function adminDeleteApplication(
  token: string,
  id: string
): Promise<void> {
  await apiClient.delete(
    `/admin/applications/${encodeURIComponent(id)}`,
    authConfig(token)
  );
}

// =====================================================
// ADMIN CONTACT INQUIRY APIs
// =====================================================

export async function adminFetchContacts(
  token: string
): Promise<ContactItem[]> {
  const { data } = await apiClient.get<{
    contacts: ContactItem[];
  }>(
    '/admin/contacts',
    authConfig(token)
  );

  if (!Array.isArray(data?.contacts)) {
    throw new ApiError(
      'Invalid inquiry response from server.',
      502
    );
  }

  return data.contacts;
}export async function adminDeleteContact(
  token: string,
  id: string
): Promise<void> {
  await apiClient.delete(
    `/admin/contacts/${encodeURIComponent(id)}`,
    authConfig(token)
  );
}

// =====================================================
// ADMIN QUOTATION APIs
// =====================================================

export async function adminFetchQuotes(
  token: string
): Promise<QuoteItem[]> {
  const { data } = await apiClient.get<{
    quotes: QuoteItem[];
  }>(
    '/admin/quotes',
    authConfig(token)
  );

  return data.quotes;
}

export async function adminDeleteQuote(
  token: string,
  id: string
): Promise<void> {
  await apiClient.delete(
    `/admin/quotes/${encodeURIComponent(id)}`,
    authConfig(token)
  );
}

// =====================================================
// ADMIN PRODUCT APIs
// =====================================================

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
  const { data } = await apiClient.post<{
    product: ProductItem;
  }>(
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
  const { data } = await apiClient.patch<{
    product: ProductItem;
  }>(
    `/admin/products/${encodeURIComponent(id)}`,
    payload,
    authConfig(token)
  );

  return data.product;
}

export async function adminDeleteProduct(
  token: string,
  id: string
): Promise<void> {
  await apiClient.delete(
    `/admin/products/${encodeURIComponent(id)}`,
    authConfig(token)
  );
}

// =====================================================
// ADMIN SERVICE APIs
// =====================================================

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
  const { data } = await apiClient.post<{
    service: ServiceItem;
  }>(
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
  const { data } = await apiClient.patch<{
    service: ServiceItem;
  }>(
    `/admin/services/${encodeURIComponent(id)}`,
    payload,
    authConfig(token)
  );

  return data.service;
}

export async function adminDeleteService(
  token: string,
  id: string
): Promise<void> {
  await apiClient.delete(
    `/admin/services/${encodeURIComponent(id)}`,
    authConfig(token)
  );
}

// =====================================================
// ADMIN SOLUTION APIs
// =====================================================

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
  const { data } = await apiClient.post<{
    solution: SolutionItem;
  }>(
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
  const { data } = await apiClient.patch<{
    solution: SolutionItem;
  }>(
    `/admin/solutions/${encodeURIComponent(id)}`,
    payload,
    authConfig(token)
  );

  return data.solution;
}

export async function adminDeleteSolution(
  token: string,
  id: string
): Promise<void> {
  await apiClient.delete(
    `/admin/solutions/${encodeURIComponent(id)}`,
    authConfig(token)
  );
}

// =====================================================
// ADMIN TECHNOLOGY APIs
// =====================================================

export async function adminCreateTechnology(
  token: string,
  payload: {
    name: string;
    category: TechnologyCategory;
    description: string;
  }
): Promise<TechnologyItem[]> {
  const { data } = await apiClient.post<{
    technologies: TechnologyItem[];
  }>(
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
  const { data } = await apiClient.patch<{
    technology: TechnologyItem;
  }>(
    `/admin/technologies/${encodeURIComponent(id)}`,
    payload,
    authConfig(token)
  );

  return data.technology;
}

export async function adminDeleteTechnology(
  token: string,
  id: string
): Promise<void> {
  await apiClient.delete(
    `/admin/technologies/${encodeURIComponent(id)}`,
    authConfig(token)
  );
}