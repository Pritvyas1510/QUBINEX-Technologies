import type {
  Request,
  Response,
} from 'express';

import {
  connectDatabase,
  getDatabaseIssue,
  isMongoConnected,
} from '../config/database.ts';

import { IMAGE_MIMES } from '../middleware/uploadMiddleware.ts';

import {
  countDashboardRecords,
  createJob,
  createProduct,
  createProject,
  createService,
  createSolution,
  createTechnology,
  deleteApplication,
  deleteContact,
  deleteJob,
  deleteProduct,
  deleteProject,
  deleteQuote,
  deleteService,
  deleteSolution,
  deleteTechnology,
  listApplications,
  listContacts,
  listQuotes,
  updateApplicationStatus,
  updateJob,
  updateProduct,
  updateProject,
  updateService,
  updateSolution,
  updateTechnology,

  type ApplicationStatus,
  type JobDept,
  type JobInput,
  type JobEmploymentType,
  type JobWorkMode,
  type JobSchedule,
  type JobStipendType,
  type ProductStatus,
  type ProjectCategory,
  type ServiceCategory,
  type TechnologyCategory,
} from '../models/store.ts';

import {
  isValidHttpUrl,
  sanitizeString,
  signLocalUploadUrl,
} from '../services/authService.ts';

import {
  isCloudinaryConfigured,
  matchesMagicBytes,
  uploadBufferToStorage,
} from '../services/cloudinaryService.ts';

// =====================================================
// VALIDATION CONSTANTS
// =====================================================

const VALID_JOB_DEPTS = new Set<JobDept>([
  'frontend',
  'backend',
  'full-stack',
  'mobile',
  'ai-data',
  'design',
  'qa',
  'security',
  'cloud',
  'business-development',
  'hr',

  // Backward compatibility
  'engineering',
  'internship',
]);

const VALID_JOB_EMPLOYMENT_TYPES =
  new Set<JobEmploymentType>([
    'Internship',
    'Full-Time',
    'Part-Time',
    'Contract',
  ]);

const VALID_JOB_WORK_MODES =
  new Set<JobWorkMode>([
    'Remote',
    'On-site',
    'Hybrid',
  ]);

const VALID_JOB_SCHEDULES =
  new Set<JobSchedule>([
    'Full-Time',
    'Part-Time',
  ]);

const VALID_JOB_STIPEND_TYPES =
  new Set<JobStipendType>([
    'Paid',
    'Unpaid',
    'Not Disclosed',
  ]);

const VALID_PROJECT_CATS =
  new Set<ProjectCategory>([
    'cloud',
    'software',
    'security',
  ]);

const VALID_PRODUCT_STATUSES =
  new Set<ProductStatus>([
    'live',
    'in-progress',
    'planned',
  ]);

const VALID_SERVICE_CATS =
  new Set<ServiceCategory>([
    'cloud',
    'software',
    'security',
    'data',
  ]);

const VALID_TECH_CATS =
  new Set<TechnologyCategory>([
    'frontend',
    'backend',
    'mobile',
    'database',
    'cloud',
    'ai-data',
    'security',
    'testing',
    'tools',
  ]);

const VALID_APP_STATUSES =
  new Set<ApplicationStatus>([
    'new',
    'reviewing',
    'shortlisted',
    'rejected',
  ]);

// =====================================================
// IMAGE URL VALIDATION
// =====================================================

function validateImageUrl(
  raw: string
): { ok: true; value: string } | { ok: false } {
  if (!raw) {
    return {
      ok: true,
      value: '',
    };
  }

  if (
    raw.startsWith('/api/uploads/') ||
    isValidHttpUrl(raw)
  ) {
    return {
      ok: true,
      value: raw,
    };
  }

  return { ok: false };
}

// =====================================================
// CAREER JOB PAYLOAD VALIDATION
// =====================================================

type JobValidationResult =
  | {
      success: true;
      data: JobInput;
    }
  | {
      success: false;
      error: string;
    };

function validateJobPayload(
  body: Request['body']
): JobValidationResult {
  const title = sanitizeString(
    body?.title,
    180
  );

  const department = sanitizeString(
    body?.department,
    40
  ) as JobDept;

  const employmentType = sanitizeString(
    body?.employmentType,
    80
  ) as JobEmploymentType;

  const workMode = sanitizeString(
    body?.workMode,
    40
  ) as JobWorkMode;

  const rawSchedule = sanitizeString(
    body?.schedule,
    40
  );

  const location = sanitizeString(
    body?.location,
    180
  );

  const duration = sanitizeString(
    body?.duration,
    80
  );

  const rawStipendType = sanitizeString(
    body?.stipendType,
    40
  );

  const summary = sanitizeString(
    body?.summary,
    1200
  );

  const requirements = sanitizeString(
    body?.requirements,
    1200
  );

  // Required fields.
  if (!title || !location) {
    return {
      success: false,
      error: 'Job title and location are required.',
    };
  }

  // Department validation.
  if (!VALID_JOB_DEPTS.has(department)) {
    return {
      success: false,
      error: 'Please select a valid department.',
    };
  }

  // Employment type validation.
  if (
    !VALID_JOB_EMPLOYMENT_TYPES.has(
      employmentType
    )
  ) {
    return {
      success: false,
      error: 'Please select a valid employment type.',
    };
  }

  // Work mode validation.
  if (!VALID_JOB_WORK_MODES.has(workMode)) {
    return {
      success: false,
      error: 'Please select a valid work mode.',
    };
  }

  // Optional schedule validation.
  if (
    rawSchedule &&
    !VALID_JOB_SCHEDULES.has(
      rawSchedule as JobSchedule
    )
  ) {
    return {
      success: false,
      error: 'Please select a valid work schedule.',
    };
  }

  // Vacancy count validation.
  const rawVacancies = body?.vacancies;

  const vacancies =
    typeof rawVacancies === 'number'
      ? rawVacancies
      : typeof rawVacancies === 'string' &&
          /^\d+$/.test(rawVacancies.trim())
        ? Number(rawVacancies)
        : NaN;

  if (
    !Number.isSafeInteger(vacancies) ||
    vacancies < 0
  ) {
    return {
      success: false,
      error:
        'Vacancy count must be a non-negative whole number.',
    };
  }

  // Support new and existing internship records.
  const internship =
    employmentType === 'Internship' ||
    department === 'internship';

  // Internship duration validation.
  if (internship && !duration) {
    return {
      success: false,
      error: 'Internship duration is required.',
    };
  }

  // Optional stipend status validation.
  if (
    internship &&
    rawStipendType &&
    !VALID_JOB_STIPEND_TYPES.has(
      rawStipendType as JobStipendType
    )
  ) {
    return {
      success: false,
      error: 'Please select a valid stipend status.',
    };
  }

  return {
    success: true,

    data: {
      title,
      department,
      employmentType,
      workMode,

      schedule: rawSchedule
        ? (rawSchedule as JobSchedule)
        : undefined,

      location,

      duration: duration || undefined,

      vacancies,

      stipendType:
        internship && rawStipendType
          ? (rawStipendType as JobStipendType)
          : undefined,

      summary,
      requirements,
    },
  };
}

// =====================================================
// OPTIMIZED DASHBOARD OVERVIEW
// =====================================================

export async function getOverview(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const [
      counts,
      applications,
      contacts,
      quotes,
    ] = await Promise.all([
      countDashboardRecords(),
      listApplications(2),
      listContacts(2),
      listQuotes(2),
    ]);

    const connected = isMongoConnected();

    res.setHeader(
      'Cache-Control',
      'no-store'
    );

    res.json({
      counts,

      recent: {
        applications: applications.map(
          ({
            id,
            fullName,
            jobTitle,
            status,
            createdAt,
          }) => ({
            id,
            fullName,
            jobTitle,
            status,
            createdAt,
          })
        ),

        contacts: contacts.map(
          ({
            id,
            name,
            topic,
            createdAt,
          }) => ({
            id,
            name,
            topic,
            createdAt,
          })
        ),

        quotes: quotes.map(
          ({
            id,
            name,
            serviceCategory,
            currency,
            budgetRange,
            createdAt,
          }) => ({
            id,
            name,
            serviceCategory,
            currency,
            budgetRange,
            createdAt,
          })
        ),
      },

      database: connected
        ? 'mongodb'
        : 'memory',

      databaseIssue: connected
        ? ''
        : getDatabaseIssue(),

      media: isCloudinaryConfigured()
        ? 'cloudinary'
        : 'local',
    });

  } catch {
    res.status(500).json({
      error: 'Failed to load dashboard overview.',
    });
  }
}

// =====================================================
// DATABASE CONNECTION RETRY
// =====================================================

export async function retryDatabase(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const connected = await connectDatabase();

    res.json({
      connected,

      database: connected
        ? 'mongodb'
        : 'memory',

      databaseIssue: connected
        ? ''
        : getDatabaseIssue(),
    });

  } catch {
    res.status(500).json({
      error: 'Unable to retry database connection.',
    });
  }
}

// =====================================================
// ADMIN IMAGE UPLOAD
// =====================================================

export async function uploadAdminImage(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const file = req.file;

    if (
      !file ||
      !IMAGE_MIMES.has(file.mimetype) ||
      !matchesMagicBytes(
        file.buffer,
        file.mimetype
      )
    ) {
      res.status(400).json({
        error:
          'Please upload a valid image (PNG, JPG, or WEBP).',
      });

      return;
    }

    const stored = await uploadBufferToStorage({
      buffer: file.buffer,
      mimeType: file.mimetype,
      folder: 'projects',
      resourceType: 'image',
    });

    res.status(201).json(stored);

  } catch {
    res.status(500).json({
      error: 'Image upload failed.',
    });
  }
}

// =====================================================
// PRODUCTS
// =====================================================

export async function createAdminProduct(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const name = sanitizeString(req.body?.name, 160);

    const status = sanitizeString(
      req.body?.status,
      40
    ) as ProductStatus;

    const category = sanitizeString(
      req.body?.category,
      100
    );

    const description = sanitizeString(
      req.body?.description,
      2000
    );

    const techStack = sanitizeString(
      req.body?.techStack,
      240
    );

    const repoUrl = sanitizeString(
      req.body?.repoUrl,
      400
    );

    const liveUrl = sanitizeString(
      req.body?.liveUrl,
      400
    );

    const rawImageUrl = sanitizeString(
      req.body?.imageUrl,
      600
    );

    if (
      !name ||
      !category ||
      !description ||
      !VALID_PRODUCT_STATUSES.has(status)
    ) {
      res.status(400).json({
        error:
          'Name, status, category, and description are required.',
      });

      return;
    }

    if (repoUrl && !isValidHttpUrl(repoUrl)) {
      res.status(400).json({
        error:
          'GitHub/repository URL must start with http:// or https://.',
      });

      return;
    }

    if (liveUrl && !isValidHttpUrl(liveUrl)) {
      res.status(400).json({
        error:
          'Live URL must start with http:// or https://.',
      });

      return;
    }

    const img = validateImageUrl(rawImageUrl);

    if (!img.ok) {
      res.status(400).json({
        error:
          'Image URL must be a valid http/https URL.',
      });

      return;
    }

    const product = await createProduct({
      name,
      status,
      category,
      description,
      techStack,
      repoUrl,
      liveUrl,
      imageUrl: img.value,
    });

    res.status(201).json({ product });

  } catch {
    res.status(500).json({
      error: 'Failed to add product.',
    });
  }
}

export async function updateAdminProduct(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = sanitizeString(req.params.id, 100);

    const name = sanitizeString(req.body?.name, 160);

    const status = sanitizeString(
      req.body?.status,
      40
    ) as ProductStatus;

    const category = sanitizeString(
      req.body?.category,
      100
    );

    const description = sanitizeString(
      req.body?.description,
      2000
    );

    const techStack = sanitizeString(
      req.body?.techStack,
      240
    );

    const repoUrl = sanitizeString(
      req.body?.repoUrl,
      400
    );

    const liveUrl = sanitizeString(
      req.body?.liveUrl,
      400
    );

    const rawImageUrl = sanitizeString(
      req.body?.imageUrl,
      600
    );

    if (
      !name ||
      !category ||
      !description ||
      !VALID_PRODUCT_STATUSES.has(status)
    ) {
      res.status(400).json({
        error:
          'Name, status, category, and description are required.',
      });

      return;
    }

    if (repoUrl && !isValidHttpUrl(repoUrl)) {
      res.status(400).json({
        error:
          'GitHub/repository URL must start with http:// or https://.',
      });

      return;
    }

    if (liveUrl && !isValidHttpUrl(liveUrl)) {
      res.status(400).json({
        error:
          'Live URL must start with http:// or https://.',
      });

      return;
    }

    const img = validateImageUrl(rawImageUrl);

    if (!img.ok) {
      res.status(400).json({
        error:
          'Image URL must be a valid http/https URL.',
      });

      return;
    }

    const product = await updateProduct(id, {
      name,
      status,
      category,
      description,
      techStack,
      repoUrl,
      liveUrl,
      imageUrl: img.value,
    });

    if (!product) {
      res.status(404).json({
        error: 'Product not found.',
      });

      return;
    }

    res.json({ product });

  } catch {
    res.status(500).json({
      error: 'Failed to update product.',
    });
  }
}

export async function removeAdminProduct(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const deleted = await deleteProduct(
      sanitizeString(req.params.id, 100)
    );

    if (!deleted) {
      res.status(404).json({
        error: 'Product not found.',
      });

      return;
    }

    res.json({ ok: true });

  } catch {
    res.status(500).json({
      error: 'Failed to remove product.',
    });
  }
}

// =====================================================
// SERVICES
// =====================================================

export async function createAdminService(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const title = sanitizeString(req.body?.title, 160);

    const category = sanitizeString(
      req.body?.category,
      40
    ) as ServiceCategory;

    const stack = sanitizeString(
      req.body?.stack,
      160
    );

    const description = sanitizeString(
      req.body?.description,
      1500
    );

    const timeline = sanitizeString(
      req.body?.timeline,
      120
    );

    const icon =
      sanitizeString(req.body?.icon, 60) ||
      'code_blocks';

    if (
      !title ||
      !description ||
      !VALID_SERVICE_CATS.has(category)
    ) {
      res.status(400).json({
        error:
          'Title, category, and description are required.',
      });

      return;
    }

    const service = await createService({
      title,
      category,
      stack,
      description,
      timeline,
      icon,
    });

    res.status(201).json({ service });

  } catch {
    res.status(500).json({
      error: 'Failed to add service.',
    });
  }
}

export async function updateAdminService(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = sanitizeString(req.params.id, 100);

    const title = sanitizeString(req.body?.title, 160);

    const category = sanitizeString(
      req.body?.category,
      40
    ) as ServiceCategory;

    const stack = sanitizeString(
      req.body?.stack,
      160
    );

    const description = sanitizeString(
      req.body?.description,
      1500
    );

    const timeline = sanitizeString(
      req.body?.timeline,
      120
    );

    const icon =
      sanitizeString(req.body?.icon, 60) ||
      'code_blocks';

    if (
      !title ||
      !description ||
      !VALID_SERVICE_CATS.has(category)
    ) {
      res.status(400).json({
        error:
          'Title, category, and description are required.',
      });

      return;
    }

    const service = await updateService(id, {
      title,
      category,
      stack,
      description,
      timeline,
      icon,
    });

    if (!service) {
      res.status(404).json({
        error: 'Service not found.',
      });

      return;
    }

    res.json({ service });

  } catch {
    res.status(500).json({
      error: 'Failed to update service.',
    });
  }
}

export async function removeAdminService(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const deleted = await deleteService(
      sanitizeString(req.params.id, 100)
    );

    if (!deleted) {
      res.status(404).json({
        error: 'Service not found.',
      });

      return;
    }

    res.json({ ok: true });

  } catch {
    res.status(500).json({
      error: 'Failed to remove service.',
    });
  }
}

// =====================================================
// SOLUTIONS
// =====================================================

export async function createAdminSolution(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const title = sanitizeString(
      req.body?.title,
      160
    );

    const industry = sanitizeString(
      req.body?.industry,
      120
    );

    const compliance = sanitizeString(
      req.body?.compliance,
      120
    );

    const description = sanitizeString(
      req.body?.description,
      1500
    );

    const highlight = sanitizeString(
      req.body?.highlight,
      140
    );

    const icon =
      sanitizeString(req.body?.icon, 60) ||
      'domain';

    if (!title || !industry || !description) {
      res.status(400).json({
        error:
          'Title, industry, and description are required.',
      });

      return;
    }

    const solution = await createSolution({
      title,
      industry,
      compliance,
      description,
      highlight,
      icon,
    });

    res.status(201).json({ solution });

  } catch {
    res.status(500).json({
      error: 'Failed to add solution.',
    });
  }
}

export async function updateAdminSolution(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = sanitizeString(req.params.id, 100);

    const title = sanitizeString(
      req.body?.title,
      160
    );

    const industry = sanitizeString(
      req.body?.industry,
      120
    );

    const compliance = sanitizeString(
      req.body?.compliance,
      120
    );

    const description = sanitizeString(
      req.body?.description,
      1500
    );

    const highlight = sanitizeString(
      req.body?.highlight,
      140
    );

    const icon =
      sanitizeString(req.body?.icon, 60) ||
      'domain';

    if (!title || !industry || !description) {
      res.status(400).json({
        error:
          'Title, industry, and description are required.',
      });

      return;
    }

    const solution = await updateSolution(id, {
      title,
      industry,
      compliance,
      description,
      highlight,
      icon,
    });

    if (!solution) {
      res.status(404).json({
        error: 'Solution not found.',
      });

      return;
    }

    res.json({ solution });

  } catch {
    res.status(500).json({
      error: 'Failed to update solution.',
    });
  }
}

export async function removeAdminSolution(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const deleted = await deleteSolution(
      sanitizeString(req.params.id, 100)
    );

    if (!deleted) {
      res.status(404).json({
        error: 'Solution not found.',
      });

      return;
    }

    res.json({ ok: true });

  } catch {
    res.status(500).json({
      error: 'Failed to remove solution.',
    });
  }
}

// =====================================================
// TECHNOLOGIES
// =====================================================

export async function createAdminTechnology(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const rawName = sanitizeString(
      req.body?.name,
      200
    );

    const category = sanitizeString(
      req.body?.category,
      40
    ) as TechnologyCategory;

    const description = sanitizeString(
      req.body?.description,
      400
    );

    if (
      !rawName ||
      !VALID_TECH_CATS.has(category)
    ) {
      res.status(400).json({
        error:
          'Technology name and valid category are required.',
      });

      return;
    }

    // Supports comma-separated technology names.
    const names = rawName
      .split(',')
      .map(name => sanitizeString(name, 80))
      .filter(Boolean);

    if (names.length === 0) {
      res.status(400).json({
        error:
          'Please enter at least one technology name.',
      });

      return;
    }

    const created = [];

    // Preserve existing bulk-upload limit.
    for (const name of names.slice(0, 20)) {
      const tech = await createTechnology({
        name,
        category,
        description,
      });

      created.push(tech);
    }

    res.status(201).json({
      technology: created[0],
      technologies: created,
    });

  } catch {
    res.status(500).json({
      error: 'Failed to add technology.',
    });
  }
}

export async function updateAdminTechnology(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = sanitizeString(req.params.id, 100);

    const name = sanitizeString(
      req.body?.name,
      80
    );

    const category = sanitizeString(
      req.body?.category,
      40
    ) as TechnologyCategory;

    const description = sanitizeString(
      req.body?.description,
      400
    );

    if (
      !name ||
      !VALID_TECH_CATS.has(category)
    ) {
      res.status(400).json({
        error:
          'Technology name and valid category are required.',
      });

      return;
    }

    const technology = await updateTechnology(id, {
      name,
      category,
      description,
    });

    if (!technology) {
      res.status(404).json({
        error: 'Technology not found.',
      });

      return;
    }

    res.json({ technology });

  } catch {
    res.status(500).json({
      error: 'Failed to update technology.',
    });
  }
}

export async function removeAdminTechnology(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const deleted = await deleteTechnology(
      sanitizeString(req.params.id, 100)
    );

    if (!deleted) {
      res.status(404).json({
        error: 'Technology not found.',
      });

      return;
    }

    res.json({ ok: true });

  } catch {
    res.status(500).json({
      error: 'Failed to remove technology.',
    });
  }
}

// =====================================================
// CAREER JOBS
// =====================================================

export async function createAdminJob(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const validation = validateJobPayload(
      req.body
    );

    if (validation.success === false) {
      res.status(400).json({
        error: validation.error,
      });

      return;
    }

    const job = await createJob(
      validation.data
    );

    res.status(201).json({
      job,
    });

  } catch (error) {
    console.error(
      '[QUBINEX] Failed to create career job:',
      error instanceof Error
        ? error.name
        : 'Unknown error'
    );

    res.status(500).json({
      error: 'Failed to create job posting.',
    });
  }
}

export async function updateAdminJob(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = sanitizeString(
      req.params.id,
      100
    );

    if (!id) {
      res.status(400).json({
        error: 'Job ID is required.',
      });

      return;
    }

    const validation = validateJobPayload(
      req.body
    );

    if (validation.success === false) {
      res.status(400).json({
        error: validation.error,
      });

      return;
    }

    const job = await updateJob(
      id,
      validation.data
    );

    if (!job) {
      res.status(404).json({
        error: 'Job posting not found.',
      });

      return;
    }

    res.json({
      job,
    });

  } catch (error) {
    console.error(
      '[QUBINEX] Failed to update career job:',
      error instanceof Error
        ? error.name
        : 'Unknown error'
    );

    res.status(500).json({
      error: 'Failed to update job posting.',
    });
  }
}

export async function removeAdminJob(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = sanitizeString(
      req.params.id,
      100
    );

    if (!id) {
      res.status(400).json({
        error: 'Job ID is required.',
      });

      return;
    }

    const deleted = await deleteJob(id);

    if (!deleted) {
      res.status(404).json({
        error: 'Job posting not found.',
      });

      return;
    }

    res.json({
      ok: true,
    });

  } catch (error) {
    console.error(
      '[QUBINEX] Failed to delete career job:',
      error instanceof Error
        ? error.name
        : 'Unknown error'
    );

    res.status(500).json({
      error: 'Failed to delete job posting.',
    });
  }
}

// =====================================================
// PORTFOLIO PROJECTS
// =====================================================

export async function createAdminProject(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const title = sanitizeString(
      req.body?.title,
      180
    );

    const kicker = sanitizeString(
      req.body?.kicker,
      120
    );

    const category = sanitizeString(
      req.body?.category,
      40
    ) as ProjectCategory;

    const duration = sanitizeString(
      req.body?.duration,
      60
    );

    const description = sanitizeString(
      req.body?.description,
      1500
    );

    const outcome = sanitizeString(
      req.body?.outcome,
      120
    );

    const stack = sanitizeString(
      req.body?.stack,
      240
    );

    const rawImageUrl = sanitizeString(
      req.body?.imageUrl,
      600
    );

    if (
      !title ||
      !kicker ||
      !duration ||
      !description ||
      !outcome ||
      !VALID_PROJECT_CATS.has(category)
    ) {
      res.status(400).json({
        error:
          'Please fill in all required portfolio fields.',
      });

      return;
    }

    const img = validateImageUrl(rawImageUrl);

    if (!img.ok) {
      res.status(400).json({
        error:
          'Project image URL must be a valid http/https URL.',
      });

      return;
    }

    const project = await createProject({
      title,
      kicker,
      category,
      duration,
      description,
      outcome,
      imageUrl: img.value,
      stack,
    });

    res.status(201).json({ project });

  } catch {
    res.status(500).json({
      error: 'Failed to add portfolio project.',
    });
  }
}

export async function updateAdminProject(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = sanitizeString(req.params.id, 100);

    const title = sanitizeString(
      req.body?.title,
      180
    );

    const kicker = sanitizeString(
      req.body?.kicker,
      120
    );

    const category = sanitizeString(
      req.body?.category,
      40
    ) as ProjectCategory;

    const duration = sanitizeString(
      req.body?.duration,
      60
    );

    const description = sanitizeString(
      req.body?.description,
      1500
    );

    const outcome = sanitizeString(
      req.body?.outcome,
      120
    );

    const stack = sanitizeString(
      req.body?.stack,
      240
    );

    const rawImageUrl = sanitizeString(
      req.body?.imageUrl,
      600
    );

    if (
      !title ||
      !kicker ||
      !duration ||
      !description ||
      !outcome ||
      !VALID_PROJECT_CATS.has(category)
    ) {
      res.status(400).json({
        error:
          'Please fill in all required portfolio fields.',
      });

      return;
    }

    const img = validateImageUrl(rawImageUrl);

    if (!img.ok) {
      res.status(400).json({
        error:
          'Project image URL must be a valid http/https URL.',
      });

      return;
    }

    const project = await updateProject(id, {
      title,
      kicker,
      category,
      duration,
      description,
      outcome,
      imageUrl: img.value,
      stack,
    });

    if (!project) {
      res.status(404).json({
        error: 'Portfolio project not found.',
      });

      return;
    }

    res.json({ project });

  } catch {
    res.status(500).json({
      error: 'Failed to update portfolio project.',
    });
  }
}

export async function removeAdminProject(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const deleted = await deleteProject(
      sanitizeString(req.params.id, 100)
    );

    if (!deleted) {
      res.status(404).json({
        error: 'Portfolio project not found.',
      });

      return;
    }

    res.json({ ok: true });

  } catch {
    res.status(500).json({
      error: 'Failed to remove portfolio project.',
    });
  }
}

// =====================================================
// CAREER APPLICATIONS
// =====================================================

export async function getAdminApplications(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const applications = await listApplications();

    // Preserve secure local upload URLs.
    const signed = applications.map(
      appItem => ({
        ...appItem,

        resumeUrl: signLocalUploadUrl(
          appItem.resumeUrl
        ),

        photoUrl: appItem.photoUrl
          ? signLocalUploadUrl(
              appItem.photoUrl
            )
          : '',

        signatureUrl: signLocalUploadUrl(
          appItem.signatureUrl
        ),
      })
    );

    res.json({
      applications: signed,
    });

  } catch {
    res.status(500).json({
      error: 'Failed to load applications.',
    });
  }
}

export async function patchAdminApplicationStatus(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const status = sanitizeString(
      req.body?.status,
      40
    ) as ApplicationStatus;

    if (!VALID_APP_STATUSES.has(status)) {
      res.status(400).json({
        error: 'Invalid application status.',
      });

      return;
    }

    const updated =
      await updateApplicationStatus(
        sanitizeString(req.params.id, 100),
        status
      );

    if (!updated) {
      res.status(404).json({
        error: 'Application not found.',
      });

      return;
    }

    res.json({
      application: updated,
    });

  } catch {
    res.status(500).json({
      error: 'Failed to update application.',
    });
  }
}

export async function removeAdminApplication(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const deleted = await deleteApplication(
      sanitizeString(req.params.id, 100)
    );

    if (!deleted) {
      res.status(404).json({
        error: 'Application not found.',
      });

      return;
    }

    res.json({ ok: true });

  } catch {
    res.status(500).json({
      error: 'Failed to delete application.',
    });
  }
}

// =====================================================
// CONTACT INQUIRIES
// =====================================================

export async function getAdminContacts(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const contacts = await listContacts();

    res.json({
      contacts,
    });

  } catch {
    res.status(500).json({
      error: 'Failed to load inquiries.',
    });
  }
}

export async function removeAdminContact(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const deleted = await deleteContact(
      sanitizeString(req.params.id, 100)
    );

    if (!deleted) {
      res.status(404).json({
        error: 'Inquiry not found.',
      });

      return;
    }

    res.json({ ok: true });

  } catch {
    res.status(500).json({
      error: 'Failed to delete inquiry.',
    });
  }
}

// =====================================================
// QUOTATION REQUESTS
// =====================================================

export async function getAdminQuotes(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const quotes = await listQuotes();

    res.json({
      quotes,
    });

  } catch {
    res.status(500).json({
      error: 'Failed to load quote requests.',
    });
  }
}

export async function removeAdminQuote(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const deleted = await deleteQuote(
      sanitizeString(req.params.id, 100)
    );

    if (!deleted) {
      res.status(404).json({
        error: 'Quote request not found.',
      });

      return;
    }

    res.json({ ok: true });

  } catch {
    res.status(500).json({
      error: 'Failed to delete quote request.',
    });
  }
}