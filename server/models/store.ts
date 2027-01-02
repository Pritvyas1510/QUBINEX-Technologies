import crypto from 'crypto';

import {
  isMongoConnected,
  isValidObjectId,
  getScopedModel,
} from '../config/database.ts';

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

// =====================================================
// TYPES
// =====================================================

export type JobDept =
  | 'engineering'
  | 'frontend'
  | 'backend'
  | 'full-stack'
  | 'mobile'
  | 'ai-data'
  | 'design'
  | 'qa'
  | 'security'
  | 'cloud'
  | 'business-development'
  | 'hr'
  | 'internship';

export type JobEmploymentType =
  | 'Internship'
  | 'Full-Time'
  | 'Part-Time'
  | 'Contract';

export type JobWorkMode =
  | 'Remote'
  | 'On-site'
  | 'Hybrid';

export type JobSchedule =
  | 'Full-Time'
  | 'Part-Time';

export type JobStipendType =
  | 'Paid'
  | 'Unpaid'
  | 'Not Disclosed';

export type ProjectCategory =
  | 'cloud'
  | 'software'
  | 'security';

export type ProductStatus =
  | 'live'
  | 'in-progress'
  | 'planned';

export type ServiceCategory =
  | 'cloud'
  | 'software'
  | 'security'
  | 'data';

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

export type ApplicationStatus =
  | 'new'
  | 'reviewing'
  | 'shortlisted'
  | 'rejected';

// =====================================================
// RECORD INTERFACES
// =====================================================

export interface JobRecord {
  id: string;
  title: string;
  department: JobDept;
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

export type JobInput = Omit<
  JobRecord,
  'id' | 'createdAt'
>;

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
export type InquiryType =
  | 'contact'
  | 'consultation';

export interface ContactRecord {
  id: string;
  inquiryType?: InquiryType;
  inquiryTypeInferred?: boolean;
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

// =====================================================
// LOCAL IN-MEMORY FALLBACK
// =====================================================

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

let memoryActiveAdminSession:
  ActiveAdminSessionRecord | null = null;

// =====================================================
// MONGODB DOCUMENT MAPPER
// =====================================================

function mapDoc<T>(
  doc: Record<string, unknown>
): T {
  const {
    _id,
    __v,
    createdAt,
    ...rest
  } = doc;

  return {
    ...rest,

    id: String(_id),

    createdAt:
      createdAt instanceof Date
        ? createdAt.toISOString()
        : String(
            createdAt ||
            new Date().toISOString()
          ),
  } as T;
}

// =====================================================
// OPTIMIZED DASHBOARD COUNTS
// =====================================================

export async function countDashboardRecords() {
  if (!isMongoConnected()) {
    return {
      jobs: memoryJobs.length,
      projects: memoryProjects.length,
      products: memoryProducts.length,
      services: memoryServices.length,
      solutions: memorySolutions.length,
      technologies: memoryTechnologies.length,
      applications: memoryApplications.length,
      contacts: memoryContacts.length,
      quotes: memoryQuotes.length,
    };
  }

  const [
    jobs,
    projects,
    products,
    services,
    solutions,
    technologies,
    applications,
    contacts,
    quotes,
  ] = await Promise.all([
    getScopedModel(JobModel).countDocuments({}),

    getScopedModel(ProjectModel).countDocuments({}),

    getScopedModel(ProductModel).countDocuments({}),

    getScopedModel(ServiceModel).countDocuments({}),

    getScopedModel(SolutionModel).countDocuments({}),

    getScopedModel(TechnologyModel).countDocuments({}),

    getScopedModel(ApplicationModel).countDocuments({}),

    getScopedModel(ContactModel).countDocuments({}),

    getScopedModel(QuoteModel).countDocuments({}),
  ]);

  return {
    jobs,
    projects,
    products,
    services,
    solutions,
    technologies,
    applications,
    contacts,
    quotes,
  };
}

// =====================================================
// ADMIN CONFIGURATION
// =====================================================

export async function getAdminConfig():
  Promise<AdminConfigRecord | null> {
  if (isMongoConnected()) {
    const doc = await getScopedModel(AdminConfigModel)
      .findOne({
        key: 'primary',
      })
      .lean<AdminConfigRecord | null>();

    return doc
      ? {
          email: doc.email,
          passwordHash: doc.passwordHash,
        }
      : null;
  }

  return memoryAdminConfig;
}

export async function claimAdminConfig(
  email: string,
  passwordHash: string
): Promise<boolean> {
  if (isMongoConnected()) {
    const existing = await getScopedModel(
      AdminConfigModel
    )
      .findOne({
        key: 'primary',
      })
      .lean();

    if (existing) {
      return false;
    }

    try {
      await getScopedModel(AdminConfigModel).create({
        key: 'primary',
        email,
        passwordHash,
      });

      return true;

    } catch {
      return false;
    }
  }

  if (memoryAdminConfig) {
    return false;
  }

  memoryAdminConfig = {
    email,
    passwordHash,
  };

  return true;
}

// =====================================================
// SINGLE-DEVICE ADMIN SESSION
// =====================================================

export async function getActiveAdminSession():
  Promise<ActiveAdminSessionRecord | null> {
  if (isMongoConnected()) {
    const doc = await getScopedModel(AdminSessionModel)
      .findOne({
        key: 'primary',
      })
      .lean<ActiveAdminSessionRecord | null>();

    if (!doc) {
      return null;
    }

    if (doc.expiresAtMs <= Date.now()) {
      await getScopedModel(AdminSessionModel).deleteOne({
        key: 'primary',
      });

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

  if (
    memoryActiveAdminSession &&
    memoryActiveAdminSession.expiresAtMs <= Date.now()
  ) {
    memoryActiveAdminSession = null;

    return null;
  }

  return memoryActiveAdminSession;
}

export async function setActiveAdminSession(
  record: ActiveAdminSessionRecord
): Promise<ActiveAdminSessionRecord> {
  if (isMongoConnected()) {
    await getScopedModel(AdminSessionModel)
      .findOneAndUpdate(
        {
          key: 'primary',
        },
        {
          $set: {
            key: 'primary',
            ...record,
          },
        },
        {
          upsert: true,
          returnDocument: 'after',
        }
      );

    return record;
  }

  memoryActiveAdminSession = record;

  return record;
}

export async function clearActiveAdminSession(
  expectedSessionId?: string
): Promise<void> {
  if (isMongoConnected()) {
    if (expectedSessionId) {
      await getScopedModel(AdminSessionModel)
        .deleteOne({
          key: 'primary',
          sessionId: expectedSessionId,
        });
    } else {
      await getScopedModel(AdminSessionModel)
        .deleteOne({
          key: 'primary',
        });
    }

    return;
  }

  if (
    !expectedSessionId ||
    memoryActiveAdminSession?.sessionId ===
      expectedSessionId
  ) {
    memoryActiveAdminSession = null;
  }
}

// =====================================================
// CAREER JOBS
// =====================================================

export async function listJobs():
  Promise<JobRecord[]> {
  if (isMongoConnected()) {
    const docs = await getScopedModel(JobModel)
      .find()
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .lean();

    return docs.map(doc =>
      mapDoc<JobRecord>(
        doc as unknown as Record<string, unknown>
      )
    );
  }

  return [...memoryJobs];
}

export async function getJobById(
  id: string
): Promise<JobRecord | null> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) {
      return null;
    }

    const doc = await getScopedModel(JobModel)
      .findById(id)
      .lean();

    return doc
      ? mapDoc<JobRecord>(
          doc as unknown as Record<string, unknown>
        )
      : null;
  }

  return memoryJobs.find(
    job => job.id === id
  ) ?? null;
}

export async function createJob(
  input: JobInput
): Promise<JobRecord> {
  if (isMongoConnected()) {
    const created = await getScopedModel(JobModel)
      .create(input);

    return mapDoc<JobRecord>(
      created.toObject() as unknown as
        Record<string, unknown>
    );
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
  input: JobInput
): Promise<JobRecord | null> {
  const optionalFields = [
    'workMode',
    'schedule',
    'duration',
    'vacancies',
    'stipendType',
  ] as const;

  if (isMongoConnected()) {
    if (!isValidObjectId(id)) {
      return null;
    }

    const setFields: Record<string, unknown> = {
      ...input,
    };

    const unsetFields: Record<string, 1> = {};

    for (const field of optionalFields) {
      if (input[field] === undefined) {
        delete setFields[field];
        unsetFields[field] = 1;
      }
    }

    const update = {
      $set: setFields,

      ...(Object.keys(unsetFields).length > 0
        ? { $unset: unsetFields }
        : {}),
    };

    const updated = await getScopedModel(JobModel)
      .findByIdAndUpdate(
        id,
        update,
        {
          returnDocument: 'after',
          runValidators: true,
        }
      )
      .lean();

    return updated
      ? mapDoc<JobRecord>(
          updated as unknown as Record<string, unknown>
        )
      : null;
  }

  const index = memoryJobs.findIndex(
    job => job.id === id
  );

  if (index === -1) {
    return null;
  }

  const updated: JobRecord = {
    ...memoryJobs[index],
    ...input,
  };

  for (const field of optionalFields) {
    if (input[field] === undefined) {
      delete updated[field];
    }
  }

  memoryJobs[index] = updated;

  return updated;
}

export async function deleteJob(
  id: string
): Promise<boolean> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) {
      return false;
    }

    const result = await getScopedModel(JobModel)
      .findByIdAndDelete(id);

    return Boolean(result);
  }

  const index = memoryJobs.findIndex(
    job => job.id === id
  );

  if (index === -1) {
    return false;
  }

  memoryJobs.splice(index, 1);

  return true;
}

// =====================================================
// PORTFOLIO PROJECTS
// =====================================================

export async function listProjects():
  Promise<ProjectRecord[]> {
  if (isMongoConnected()) {
    const docs = await getScopedModel(ProjectModel)
      .find()
      .sort({
        createdAt: -1,
      })
      .lean();

    return docs.map(doc =>
      mapDoc<ProjectRecord>(
        doc as unknown as Record<string, unknown>
      )
    );
  }

  return [...memoryProjects];
}

export async function createProject(
  input: Omit<ProjectRecord, 'id' | 'createdAt'>
): Promise<ProjectRecord> {
  if (isMongoConnected()) {
    const created = await getScopedModel(ProjectModel)
      .create(input);

    return mapDoc<ProjectRecord>(
      created.toObject() as unknown as
        Record<string, unknown>
    );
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
    if (!isValidObjectId(id)) {
      return null;
    }

    const updated = await getScopedModel(ProjectModel)
      .findByIdAndUpdate(
        id,
        { $set: input },
        { returnDocument: 'after' }
      )
      .lean();

    return updated
      ? mapDoc<ProjectRecord>(
          updated as unknown as Record<string, unknown>
        )
      : null;
  }

  const index = memoryProjects.findIndex(
    project => project.id === id
  );

  if (index === -1) {
    return null;
  }

  memoryProjects[index] = {
    ...memoryProjects[index],
    ...input,
  };

  return memoryProjects[index];
}

export async function deleteProject(
  id: string
): Promise<boolean> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) {
      return false;
    }

    const result = await getScopedModel(ProjectModel)
      .findByIdAndDelete(id);

    return Boolean(result);
  }

  const index = memoryProjects.findIndex(
    project => project.id === id
  );

  if (index === -1) {
    return false;
  }

  memoryProjects.splice(index, 1);

  return true;
}

// =====================================================
// CAREER APPLICATIONS
// =====================================================

export async function listApplications(
  limit?: number
): Promise<ApplicationRecord[]> {
  if (isMongoConnected()) {
    const query = getScopedModel(ApplicationModel)
      .find()
      .sort({
        createdAt: -1,
        _id: -1,
      });

    if (limit !== undefined) {
      query.limit(limit);
    }

    const docs = await query.lean();

    return docs.map(doc =>
      mapDoc<ApplicationRecord>(
        doc as unknown as Record<string, unknown>
      )
    );
  }

  return limit === undefined
    ? [...memoryApplications]
    : memoryApplications.slice(0, limit);
}

export async function createApplication(
  input: Omit<
    ApplicationRecord,
    'id' | 'createdAt' | 'status'
  >
): Promise<ApplicationRecord> {
  if (isMongoConnected()) {
    const created = await getScopedModel(ApplicationModel)
      .create({
        ...input,
        status: 'new',
      });

    return mapDoc<ApplicationRecord>(
      created.toObject() as unknown as
        Record<string, unknown>
    );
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
    if (!isValidObjectId(id)) {
      return null;
    }

    const updated = await getScopedModel(ApplicationModel)
      .findByIdAndUpdate(
        id,
        {
          $set: { status },
        },
        {
          returnDocument: 'after',
        }
      )
      .lean();

    return updated
      ? mapDoc<ApplicationRecord>(
          updated as unknown as Record<string, unknown>
        )
      : null;
  }

  const found = memoryApplications.find(
    application => application.id === id
  );

  if (!found) {
    return null;
  }

  found.status = status;

  return { ...found };
}

export async function deleteApplication(
  id: string
): Promise<boolean> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) {
      return false;
    }

    const result = await getScopedModel(ApplicationModel)
      .findByIdAndDelete(id);

    return Boolean(result);
  }

  const index = memoryApplications.findIndex(
    application => application.id === id
  );

  if (index === -1) {
    return false;
  }

  memoryApplications.splice(index, 1);

  return true;
}

// =====================================================
// CONTACT & CONSULTATION INQUIRIES
// =====================================================

export function inferInquiryType(record: {
  topic: string;
  message: string;
  company?: string;
}): InquiryType {
  const topic = record.topic?.trim() || '';
  const message = record.message?.trim() || '';
  const company = record.company?.trim() || '';

  // Older consultation submissions used this exact prefix.
  if (
    topic &&
    !company &&
    message.startsWith(`[Interest: ${topic}]`)
  ) {
    return 'consultation';
  }

  return 'contact';
}

function normalizeContactRecord(
  record: ContactRecord
): ContactRecord {
  if (
    record.inquiryType === 'contact' ||
    record.inquiryType === 'consultation'
  ) {
    return {
      ...record,
      inquiryTypeInferred: false,
    };
  }

  // Infer historical categories for display only.
  return {
    ...record,
    inquiryType: inferInquiryType(record),
    inquiryTypeInferred: true,
  };
}

export async function listContacts(
  limit?: number
): Promise<ContactRecord[]> {
  if (isMongoConnected()) {
    const query = getScopedModel(ContactModel)
      .find()
      .sort({
        createdAt: -1,
        _id: -1,
      });

    if (limit !== undefined) {
      query.limit(limit);
    }

    const docs = await query.lean();

    return docs.map((doc) =>
      normalizeContactRecord(
        mapDoc<ContactRecord>(
          doc as unknown as Record<string, unknown>
        )
      )
    );
  }

  const records =
    limit === undefined
      ? [...memoryContacts]
      : memoryContacts.slice(0, limit);

  return records.map(normalizeContactRecord);
}

export async function createContact(
  input: Omit<
    ContactRecord,
    | 'id'
    | 'createdAt'
    | 'inquiryType'
    | 'inquiryTypeInferred'
  > & {
    inquiryType: InquiryType;
  }
): Promise<ContactRecord> {
  if (
    input.inquiryType !== 'contact' &&
    input.inquiryType !== 'consultation'
  ) {
    throw new Error('Invalid inquiry type.');
  }

  const payload = {
    inquiryType: input.inquiryType,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    company: input.company?.trim() || '',
    topic: input.topic.trim(),
    message: input.message.trim(),
  };

  if (isMongoConnected()) {
    const model = getScopedModel(ContactModel);

    // Prevent an outdated schema from silently discarding inquiryType.
    if (!model.schema.path('inquiryType')) {
      throw new Error(
        'Contact schema is outdated. Restart the backend.'
      );
    }

    const created = await model.create(payload);

    return normalizeContactRecord(
      mapDoc<ContactRecord>(
        created.toObject() as unknown as Record<string, unknown>
      )
    );
  }

  const record: ContactRecord = {
    ...payload,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  memoryContacts.unshift(record);

  return normalizeContactRecord(record);
}

export async function deleteContact(
  id: string
): Promise<boolean> {
  if (!id?.trim()) {
    return false;
  }

  if (isMongoConnected()) {
    if (!isValidObjectId(id)) {
      return false;
    }

    const result = await getScopedModel(ContactModel)
      .findByIdAndDelete(id);

    return Boolean(result);
  }

  const index = memoryContacts.findIndex(
    (contact) => contact.id === id
  );

  if (index === -1) {
    return false;
  }

  memoryContacts.splice(index, 1);
  return true;
}

// =====================================================
// QUOTATION REQUESTS
// =====================================================

export async function listQuotes(
  limit?: number
): Promise<QuoteRecord[]> {
  if (isMongoConnected()) {
    const query = getScopedModel(QuoteModel)
      .find()
      .sort({
        createdAt: -1,
        _id: -1,
      });

    if (limit !== undefined) {
      query.limit(limit);
    }

    const docs = await query.lean();

    return docs.map(doc =>
      mapDoc<QuoteRecord>(
        doc as unknown as Record<string, unknown>
      )
    );
  }

  return limit === undefined
    ? [...memoryQuotes]
    : memoryQuotes.slice(0, limit);
}

export async function createQuote(
  input: Omit<QuoteRecord, 'id' | 'createdAt'>
): Promise<QuoteRecord> {
  if (isMongoConnected()) {
    const created = await getScopedModel(QuoteModel)
      .create(input);

    return mapDoc<QuoteRecord>(
      created.toObject() as unknown as
        Record<string, unknown>
    );
  }

  const record: QuoteRecord = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  memoryQuotes.unshift(record);

  return record;
}

export async function deleteQuote(
  id: string
): Promise<boolean> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) {
      return false;
    }

    const result = await getScopedModel(QuoteModel)
      .findByIdAndDelete(id);

    return Boolean(result);
  }

  const index = memoryQuotes.findIndex(
    quote => quote.id === id
  );

  if (index === -1) {
    return false;
  }

  memoryQuotes.splice(index, 1);

  return true;
}

// =====================================================
// PRODUCTS
// =====================================================

export async function listProducts():
  Promise<ProductRecord[]> {
  if (isMongoConnected()) {
    const docs = await getScopedModel(ProductModel)
      .find()
      .sort({
        createdAt: -1,
      })
      .lean();

    return docs.map(doc =>
      mapDoc<ProductRecord>(
        doc as unknown as Record<string, unknown>
      )
    );
  }

  return [...memoryProducts];
}

export async function createProduct(
  input: Omit<ProductRecord, 'id' | 'createdAt'>
): Promise<ProductRecord> {
  if (isMongoConnected()) {
    const created = await getScopedModel(ProductModel)
      .create(input);

    return mapDoc<ProductRecord>(
      created.toObject() as unknown as
        Record<string, unknown>
    );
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
    if (!isValidObjectId(id)) {
      return null;
    }

    const updated = await getScopedModel(ProductModel)
      .findByIdAndUpdate(
        id,
        { $set: input },
        { returnDocument: 'after' }
      )
      .lean();

    return updated
      ? mapDoc<ProductRecord>(
          updated as unknown as Record<string, unknown>
        )
      : null;
  }

  const index = memoryProducts.findIndex(
    product => product.id === id
  );

  if (index === -1) {
    return null;
  }

  memoryProducts[index] = {
    ...memoryProducts[index],
    ...input,
  };

  return memoryProducts[index];
}

export async function deleteProduct(
  id: string
): Promise<boolean> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) {
      return false;
    }

    const result = await getScopedModel(ProductModel)
      .findByIdAndDelete(id);

    return Boolean(result);
  }

  const index = memoryProducts.findIndex(
    product => product.id === id
  );

  if (index === -1) {
    return false;
  }

  memoryProducts.splice(index, 1);

  return true;
}

// =====================================================
// SERVICES
// =====================================================

export async function listServices():
  Promise<ServiceRecord[]> {
  if (isMongoConnected()) {
    const docs = await getScopedModel(ServiceModel)
      .find()
      .sort({
        createdAt: -1,
      })
      .lean();

    return docs.map(doc =>
      mapDoc<ServiceRecord>(
        doc as unknown as Record<string, unknown>
      )
    );
  }

  return [...memoryServices];
}

export async function createService(
  input: Omit<ServiceRecord, 'id' | 'createdAt'>
): Promise<ServiceRecord> {
  if (isMongoConnected()) {
    const created = await getScopedModel(ServiceModel)
      .create(input);

    return mapDoc<ServiceRecord>(
      created.toObject() as unknown as
        Record<string, unknown>
    );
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
    if (!isValidObjectId(id)) {
      return null;
    }

    const updated = await getScopedModel(ServiceModel)
      .findByIdAndUpdate(
        id,
        { $set: input },
        { returnDocument: 'after' }
      )
      .lean();

    return updated
      ? mapDoc<ServiceRecord>(
          updated as unknown as Record<string, unknown>
        )
      : null;
  }

  const index = memoryServices.findIndex(
    service => service.id === id
  );

  if (index === -1) {
    return null;
  }

  memoryServices[index] = {
    ...memoryServices[index],
    ...input,
  };

  return memoryServices[index];
}

export async function deleteService(
  id: string
): Promise<boolean> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) {
      return false;
    }

    const result = await getScopedModel(ServiceModel)
      .findByIdAndDelete(id);

    return Boolean(result);
  }

  const index = memoryServices.findIndex(
    service => service.id === id
  );

  if (index === -1) {
    return false;
  }

  memoryServices.splice(index, 1);

  return true;
}

// =====================================================
// SOLUTIONS
// =====================================================

export async function listSolutions():
  Promise<SolutionRecord[]> {
  if (isMongoConnected()) {
    const docs = await getScopedModel(SolutionModel)
      .find()
      .sort({
        createdAt: -1,
      })
      .lean();

    return docs.map(doc =>
      mapDoc<SolutionRecord>(
        doc as unknown as Record<string, unknown>
      )
    );
  }

  return [...memorySolutions];
}

export async function createSolution(
  input: Omit<SolutionRecord, 'id' | 'createdAt'>
): Promise<SolutionRecord> {
  if (isMongoConnected()) {
    const created = await getScopedModel(SolutionModel)
      .create(input);

    return mapDoc<SolutionRecord>(
      created.toObject() as unknown as
        Record<string, unknown>
    );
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
    if (!isValidObjectId(id)) {
      return null;
    }

    const updated = await getScopedModel(SolutionModel)
      .findByIdAndUpdate(
        id,
        { $set: input },
        { returnDocument: 'after' }
      )
      .lean();

    return updated
      ? mapDoc<SolutionRecord>(
          updated as unknown as Record<string, unknown>
        )
      : null;
  }

  const index = memorySolutions.findIndex(
    solution => solution.id === id
  );

  if (index === -1) {
    return null;
  }

  memorySolutions[index] = {
    ...memorySolutions[index],
    ...input,
  };

  return memorySolutions[index];
}

export async function deleteSolution(
  id: string
): Promise<boolean> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) {
      return false;
    }

    const result = await getScopedModel(SolutionModel)
      .findByIdAndDelete(id);

    return Boolean(result);
  }

  const index = memorySolutions.findIndex(
    solution => solution.id === id
  );

  if (index === -1) {
    return false;
  }

  memorySolutions.splice(index, 1);

  return true;
}

// =====================================================
// TECHNOLOGIES
// =====================================================

export async function listTechnologies():
  Promise<TechnologyRecord[]> {
  if (isMongoConnected()) {
    const docs = await getScopedModel(TechnologyModel)
      .find()
      .sort({
        createdAt: 1,
        _id: 1,
      })
      .lean();

    return docs.map(doc =>
      mapDoc<TechnologyRecord>(
        doc as unknown as Record<string, unknown>
      )
    );
  }

  // Preserve ascending technology order.
  return [...memoryTechnologies].reverse();
}

export async function createTechnology(
  input: Omit<TechnologyRecord, 'id' | 'createdAt'>
): Promise<TechnologyRecord> {
  if (isMongoConnected()) {
    const created = await getScopedModel(TechnologyModel)
      .create(input);

    return mapDoc<TechnologyRecord>(
      created.toObject() as unknown as
        Record<string, unknown>
    );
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
    if (!isValidObjectId(id)) {
      return null;
    }

    const updated = await getScopedModel(TechnologyModel)
      .findByIdAndUpdate(
        id,
        { $set: input },
        { returnDocument: 'after' }
      )
      .lean();

    return updated
      ? mapDoc<TechnologyRecord>(
          updated as unknown as Record<string, unknown>
        )
      : null;
  }

  const index = memoryTechnologies.findIndex(
    technology => technology.id === id
  );

  if (index === -1) {
    return null;
  }

  memoryTechnologies[index] = {
    ...memoryTechnologies[index],
    ...input,
  };

  return memoryTechnologies[index];
}

export async function deleteTechnology(
  id: string
): Promise<boolean> {
  if (isMongoConnected()) {
    if (!isValidObjectId(id)) {
      return false;
    }

    const result = await getScopedModel(TechnologyModel)
      .findByIdAndDelete(id);

    return Boolean(result);
  }

  const index = memoryTechnologies.findIndex(
    technology => technology.id === id
  );

  if (index === -1) {
    return false;
  }

  memoryTechnologies.splice(index, 1);

  return true;
}