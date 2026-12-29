import crypto from 'crypto';
import { isMongoConnected, isValidObjectId, getScopedModel } from '../config/database.ts';
import {
  AdminConfigModel,
  AdminSessionModel,
  ApplicationModel,
  ContactModel,
  JobModel,
  ProductModel,
  ProjectModel,
  QuoteModel,
  ServiceModel,
  SolutionModel,
  TechnologyModel,
} from './schemas.ts';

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

export interface JobRecord {
  id: string;
  title: string;
  department: JobDept;
  employmentType: string;
  location: string;
  summary: string;
  requirements: string;
  createdAt: string;
}

export interface ProjectRecord {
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

export interface ApplicationRecord {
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

export interface ContactRecord {
  id: string;
  name: string;
  email: string;
  company: string;
  topic: string;
  message: string;
  createdAt: string;
}

export interface QuoteRecord {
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

interface AdminConfigRecord {
  email: string;
  passwordHash: string;
}

export interface ActiveAdminSessionRecord {
  sessionId: string;
  email: string;
  deviceLabel: string;
  createdAtMs: number;
  expiresAtMs: number;
}

export interface ProductRecord {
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

export interface ServiceRecord {
  id: string;
  title: string;
  category: ServiceCategory;
  stack: string;
  description: string;
  timeline: string;
  icon: string;
  createdAt: string;
}

export interface SolutionRecord {
  id: string;
  title: string;
  industry: string;
  compliance: string;
  description: string;
  highlight: string;
  icon: string;
  createdAt: string;
}

export interface TechnologyRecord {
  id: string;
  name: string;
  category: TechnologyCategory;
  description: string;
  createdAt: string;
}

// Clean in-memory fallback (no fabricated clients or dummy records)
const memoryJobs: JobRecord[] = [];
const memoryProjects: ProjectRecord[] = [];
const memoryProducts: ProductRecord[] = [];
const memoryServices: ServiceRecord[] = [];
const memorySolutions: SolutionRecord[] = [];
const memoryTechnologies: TechnologyRecord[] = [];
const memoryApplications: ApplicationRecord[] = [];
const memoryContacts: ContactRecord[] = [];
const memoryQuotes: QuoteRecord[] = [];
let memoryAdminConfig: AdminConfigRecord | null = null;
let memoryActiveAdminSession: ActiveAdminSessionRecord | null = null;

function mapDoc<T>(doc: Record<string, unknown>): T {
  const { _id, __v, createdAt, ...rest } = doc;
  return {
    ...rest,
    id: String(_id),
    createdAt:
      createdAt instanceof Date
        ? createdAt.toISOString()
        : String(createdAt || new Date().toISOString()),
  } as T;
}

// --- Admin Config ---
export async function getAdminConfig(): Promise<AdminConfigRecord | null> {
  if (isMongoConnected()) {
    const doc = await getScopedModel(AdminConfigModel).findOne({ key: 'primary' }).lean<AdminConfigRecord | null>();
    return doc ? { email: doc.email, passwordHash: doc.passwordHash } : null;
  }
  return memoryAdminConfig;
}

export async function claimAdminConfig(email: string, passwordHash: string): Promise<boolean> {
  if (isMongoConnected()) {
    const existing = await getScopedModel(AdminConfigModel).findOne({ key: 'primary' }).lean();
    if (existing) return false;
    try {
      await getScopedModel(AdminConfigModel).create({ key: 'primary', email, passwordHash });
      return true;
    } catch {
      return false;
    }
  }
  if (memoryAdminConfig) return false;
  memoryAdminConfig = { email, passwordHash };
  return true;
}

// --- Single-Device Admin Session ---
export async function getActiveAdminSession(): Promise<ActiveAdminSessionRecord | null> {
  if (isMongoConnected()) {
    const doc = await getScopedModel(AdminSessionModel).findOne({ key: 'primary' }).lean<ActiveAdminSessionRecord | null>();
    if (!doc) return null;
    if (doc.expiresAtMs <= Date.now()) {
      await getScopedModel(AdminSessionModel).deleteOne({ key: 'primary' });
      return null;
    }
    return {
      sessionId: doc.sessionId,
      email: doc.email,
      deviceLabel: doc.deviceLabel,
      createdAtMs: doc.createdAtMs,
      expiresAtMs: doc.expiresAtMs,
    };
  }
  if (memoryActiveAdminSession && memoryActiveAdminSession.expiresAtMs <= Date.now()) {
    memoryActiveAdminSession = null;
    return null;
  }
  return memoryActiveAdminSession;
}

export async function setActiveAdminSession(
  record: ActiveAdminSessionRecord
): Promise<ActiveAdminSessionRecord> {
  if (isMongoConnected()) {
    await getScopedModel(AdminSessionModel).findOneAndUpdate(
      { key: 'primary' },
      { $set: { key: 'primary', ...record } },
      { upsert: true, returnDocument: 'after' }
    );
    return record;
  }
  memoryActiveAdminSession = record;
  return record;
}

export async function clearActiveAdminSession(expectedSessionId?: string): Promise<void> {
  if (isMongoConnected()) {
    if (expectedSessionId) {
      await getScopedModel(AdminSessionModel).deleteOne({ key: 'primary', sessionId: expectedSessionId });
    } else {
      await getScopedModel(AdminSessionModel).deleteOne({ key: 'primary' });
    }
    return;
  }
  if (!expectedSessionId || memoryActiveAdminSession?.sessionId === expectedSessionId) {
    memoryActiveAdminSession = null;
  }
}

// --- Jobs ---
export async function listJobs(): Promise<JobRecord[]> {
  if (isMongoConnected()) {
    const docs = await getScopedModel(JobModel).find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => mapDoc<JobRecord>(d as unknown as Record<string, unknown>));
  }
  return [...memoryJobs];
}

export async function getJobById(id: string): Promise<JobRecord | null> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) return null;
    const doc = await getScopedModel(JobModel).findById(id).lean();
    return doc ? mapDoc<JobRecord>(doc as unknown as Record<string, unknown>) : null;
  }
  return memoryJobs.find((j) => j.id === id) ?? null;
}

export async function createJob(input: Omit<JobRecord, 'id' | 'createdAt'>): Promise<JobRecord> {
  if (isMongoConnected()) {
    const created = await getScopedModel(JobModel).create(input);
    return mapDoc<JobRecord>(created.toObject() as unknown as Record<string, unknown>);
  }
  const record: JobRecord = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  memoryJobs.unshift(record);
  return record;
}

export async function updateJob(
  id: string,
  input: Omit<JobRecord, 'id' | 'createdAt'>
): Promise<JobRecord | null> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) return null;
    const updated = await getScopedModel(JobModel).findByIdAndUpdate(id, { $set: input }, { returnDocument: 'after' }).lean();
    return updated ? mapDoc<JobRecord>(updated as unknown as Record<string, unknown>) : null;
  }
  const idx = memoryJobs.findIndex((j) => j.id === id);
  if (idx === -1) return null;
  memoryJobs[idx] = { ...memoryJobs[idx], ...input };
  return memoryJobs[idx];
}

export async function deleteJob(id: string): Promise<boolean> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) return false;
    const res = await getScopedModel(JobModel).findByIdAndDelete(id);
    return Boolean(res);
  }
  const idx = memoryJobs.findIndex((j) => j.id === id);
  if (idx === -1) return false;
  memoryJobs.splice(idx, 1);
  return true;
}

// --- Projects ---
export async function listProjects(): Promise<ProjectRecord[]> {
  if (isMongoConnected()) {
    const docs = await getScopedModel(ProjectModel).find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => mapDoc<ProjectRecord>(d as unknown as Record<string, unknown>));
  }
  return [...memoryProjects];
}

export async function createProject(
  input: Omit<ProjectRecord, 'id' | 'createdAt'>
): Promise<ProjectRecord> {
  if (isMongoConnected()) {
    const created = await getScopedModel(ProjectModel).create(input);
    return mapDoc<ProjectRecord>(created.toObject() as unknown as Record<string, unknown>);
  }
  const record: ProjectRecord = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  memoryProjects.unshift(record);
  return record;
}

export async function updateProject(
  id: string,
  input: Omit<ProjectRecord, 'id' | 'createdAt'>
): Promise<ProjectRecord | null> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) return null;
    const updated = await getScopedModel(ProjectModel).findByIdAndUpdate(id, { $set: input }, { returnDocument: 'after' }).lean();
    return updated ? mapDoc<ProjectRecord>(updated as unknown as Record<string, unknown>) : null;
  }
  const idx = memoryProjects.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  memoryProjects[idx] = { ...memoryProjects[idx], ...input };
  return memoryProjects[idx];
}

export async function deleteProject(id: string): Promise<boolean> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) return false;
    const res = await getScopedModel(ProjectModel).findByIdAndDelete(id);
    return Boolean(res);
  }
  const idx = memoryProjects.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  memoryProjects.splice(idx, 1);
  return true;
}

// --- Applications ---
export async function listApplications(): Promise<ApplicationRecord[]> {
  if (isMongoConnected()) {
    const docs = await getScopedModel(ApplicationModel).find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => mapDoc<ApplicationRecord>(d as unknown as Record<string, unknown>));
  }
  return [...memoryApplications];
}

export async function createApplication(
  input: Omit<ApplicationRecord, 'id' | 'createdAt' | 'status'>
): Promise<ApplicationRecord> {
  if (isMongoConnected()) {
    const created = await getScopedModel(ApplicationModel).create({ ...input, status: 'new' });
    return mapDoc<ApplicationRecord>(created.toObject() as unknown as Record<string, unknown>);
  }
  const record: ApplicationRecord = {
    ...input,
    id: crypto.randomUUID(),
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  memoryApplications.unshift(record);
  return record;
}

export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus
): Promise<ApplicationRecord | null> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) return null;
    const updated = await getScopedModel(ApplicationModel).findByIdAndUpdate(
      id,
      { $set: { status } },
      { returnDocument: 'after' }
    ).lean();
    return updated ? mapDoc<ApplicationRecord>(updated as unknown as Record<string, unknown>) : null;
  }
  const found = memoryApplications.find((a) => a.id === id);
  if (!found) return null;
  found.status = status;
  return { ...found };
}

export async function deleteApplication(id: string): Promise<boolean> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) return false;
    const res = await getScopedModel(ApplicationModel).findByIdAndDelete(id);
    return Boolean(res);
  }
  const idx = memoryApplications.findIndex((a) => a.id === id);
  if (idx === -1) return false;
  memoryApplications.splice(idx, 1);
  return true;
}

// --- Contacts ---
export async function listContacts(): Promise<ContactRecord[]> {
  if (isMongoConnected()) {
    const docs = await getScopedModel(ContactModel).find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => mapDoc<ContactRecord>(d as unknown as Record<string, unknown>));
  }
  return [...memoryContacts];
}

export async function createContact(
  input: Omit<ContactRecord, 'id' | 'createdAt'>
): Promise<ContactRecord> {
  if (isMongoConnected()) {
    const created = await getScopedModel(ContactModel).create(input);
    return mapDoc<ContactRecord>(created.toObject() as unknown as Record<string, unknown>);
  }
  const record: ContactRecord = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  memoryContacts.unshift(record);
  return record;
}

export async function deleteContact(id: string): Promise<boolean> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) return false;
    const res = await getScopedModel(ContactModel).findByIdAndDelete(id);
    return Boolean(res);
  }
  const idx = memoryContacts.findIndex((c) => c.id === id);
  if (idx === -1) return false;
  memoryContacts.splice(idx, 1);
  return true;
}

// --- Quotes ---
export async function listQuotes(): Promise<QuoteRecord[]> {
  if (isMongoConnected()) {
    const docs = await getScopedModel(QuoteModel).find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => mapDoc<QuoteRecord>(d as unknown as Record<string, unknown>));
  }
  return [...memoryQuotes];
}

export async function createQuote(
  input: Omit<QuoteRecord, 'id' | 'createdAt'>
): Promise<QuoteRecord> {
  if (isMongoConnected()) {
    const created = await getScopedModel(QuoteModel).create(input);
    return mapDoc<QuoteRecord>(created.toObject() as unknown as Record<string, unknown>);
  }
  const record: QuoteRecord = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  memoryQuotes.unshift(record);
  return record;
}

export async function deleteQuote(id: string): Promise<boolean> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) return false;
    const res = await getScopedModel(QuoteModel).findByIdAndDelete(id);
    return Boolean(res);
  }
  const idx = memoryQuotes.findIndex((q) => q.id === id);
  if (idx === -1) return false;
  memoryQuotes.splice(idx, 1);
  return true;
}

// --- Products ---
export async function listProducts(): Promise<ProductRecord[]> {
  if (isMongoConnected()) {
    const docs = await getScopedModel(ProductModel).find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => mapDoc<ProductRecord>(d as unknown as Record<string, unknown>));
  }
  return [...memoryProducts];
}

export async function createProduct(
  input: Omit<ProductRecord, 'id' | 'createdAt'>
): Promise<ProductRecord> {
  if (isMongoConnected()) {
    const created = await getScopedModel(ProductModel).create(input);
    return mapDoc<ProductRecord>(created.toObject() as unknown as Record<string, unknown>);
  }
  const record: ProductRecord = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  memoryProducts.unshift(record);
  return record;
}

export async function updateProduct(
  id: string,
  input: Omit<ProductRecord, 'id' | 'createdAt'>
): Promise<ProductRecord | null> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) return null;
    const updated = await getScopedModel(ProductModel).findByIdAndUpdate(id, { $set: input }, { returnDocument: 'after' }).lean();
    return updated ? mapDoc<ProductRecord>(updated as unknown as Record<string, unknown>) : null;
  }
  const idx = memoryProducts.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  memoryProducts[idx] = { ...memoryProducts[idx], ...input };
  return memoryProducts[idx];
}

export async function deleteProduct(id: string): Promise<boolean> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) return false;
    const res = await getScopedModel(ProductModel).findByIdAndDelete(id);
    return Boolean(res);
  }
  const idx = memoryProducts.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  memoryProducts.splice(idx, 1);
  return true;
}

// --- Services ---
export async function listServices(): Promise<ServiceRecord[]> {
  if (isMongoConnected()) {
    const docs = await getScopedModel(ServiceModel).find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => mapDoc<ServiceRecord>(d as unknown as Record<string, unknown>));
  }
  return [...memoryServices];
}

export async function createService(
  input: Omit<ServiceRecord, 'id' | 'createdAt'>
): Promise<ServiceRecord> {
  if (isMongoConnected()) {
    const created = await getScopedModel(ServiceModel).create(input);
    return mapDoc<ServiceRecord>(created.toObject() as unknown as Record<string, unknown>);
  }
  const record: ServiceRecord = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  memoryServices.unshift(record);
  return record;
}

export async function updateService(
  id: string,
  input: Omit<ServiceRecord, 'id' | 'createdAt'>
): Promise<ServiceRecord | null> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) return null;
    const updated = await getScopedModel(ServiceModel).findByIdAndUpdate(id, { $set: input }, { returnDocument: 'after' }).lean();
    return updated ? mapDoc<ServiceRecord>(updated as unknown as Record<string, unknown>) : null;
  }
  const idx = memoryServices.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  memoryServices[idx] = { ...memoryServices[idx], ...input };
  return memoryServices[idx];
}

export async function deleteService(id: string): Promise<boolean> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) return false;
    const res = await getScopedModel(ServiceModel).findByIdAndDelete(id);
    return Boolean(res);
  }
  const idx = memoryServices.findIndex((s) => s.id === id);
  if (idx === -1) return false;
  memoryServices.splice(idx, 1);
  return true;
}

// --- Solutions ---
export async function listSolutions(): Promise<SolutionRecord[]> {
  if (isMongoConnected()) {
    const docs = await getScopedModel(SolutionModel).find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => mapDoc<SolutionRecord>(d as unknown as Record<string, unknown>));
  }
  return [...memorySolutions];
}

export async function createSolution(
  input: Omit<SolutionRecord, 'id' | 'createdAt'>
): Promise<SolutionRecord> {
  if (isMongoConnected()) {
    const created = await getScopedModel(SolutionModel).create(input);
    return mapDoc<SolutionRecord>(created.toObject() as unknown as Record<string, unknown>);
  }
  const record: SolutionRecord = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  memorySolutions.unshift(record);
  return record;
}

export async function updateSolution(
  id: string,
  input: Omit<SolutionRecord, 'id' | 'createdAt'>
): Promise<SolutionRecord | null> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) return null;
    const updated = await getScopedModel(SolutionModel).findByIdAndUpdate(
      id,
      { $set: input },
      { returnDocument: 'after' }
    ).lean();
    return updated ? mapDoc<SolutionRecord>(updated as unknown as Record<string, unknown>) : null;
  }
  const idx = memorySolutions.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  memorySolutions[idx] = { ...memorySolutions[idx], ...input };
  return memorySolutions[idx];
}

export async function deleteSolution(id: string): Promise<boolean> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) return false;
    const res = await getScopedModel(SolutionModel).findByIdAndDelete(id);
    return Boolean(res);
  }
  const idx = memorySolutions.findIndex((s) => s.id === id);
  if (idx === -1) return false;
  memorySolutions.splice(idx, 1);
  return true;
}

// --- Technologies ---
export async function listTechnologies(): Promise<TechnologyRecord[]> {
  if (isMongoConnected()) {
    const docs = await getScopedModel(TechnologyModel).find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => mapDoc<TechnologyRecord>(d as unknown as Record<string, unknown>));
  }
  return [...memoryTechnologies];
}

export async function createTechnology(
  input: Omit<TechnologyRecord, 'id' | 'createdAt'>
): Promise<TechnologyRecord> {
  if (isMongoConnected()) {
    const created = await getScopedModel(TechnologyModel).create(input);
    return mapDoc<TechnologyRecord>(created.toObject() as unknown as Record<string, unknown>);
  }
  const record: TechnologyRecord = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  memoryTechnologies.unshift(record);
  return record;
}

export async function updateTechnology(
  id: string,
  input: Omit<TechnologyRecord, 'id' | 'createdAt'>
): Promise<TechnologyRecord | null> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) return null;
    const updated = await getScopedModel(TechnologyModel).findByIdAndUpdate(
      id,
      { $set: input },
      { returnDocument: 'after' }
    ).lean();
    return updated ? mapDoc<TechnologyRecord>(updated as unknown as Record<string, unknown>) : null;
  }
  const idx = memoryTechnologies.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  memoryTechnologies[idx] = { ...memoryTechnologies[idx], ...input };
  return memoryTechnologies[idx];
}

export async function deleteTechnology(id: string): Promise<boolean> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) return false;
    const res = await getScopedModel(TechnologyModel).findByIdAndDelete(id);
    return Boolean(res);
  }
  const idx = memoryTechnologies.findIndex((t) => t.id === id);
  if (idx === -1) return false;
  memoryTechnologies.splice(idx, 1);
  return true;
}
