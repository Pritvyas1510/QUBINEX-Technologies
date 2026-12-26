import type { Request, Response } from 'express';
import { connectDatabase, getDatabaseIssue, isMongoConnected } from '../config/database.ts';
import { IMAGE_MIMES } from '../middleware/uploadMiddleware.ts';
import {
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
  listJobs,
  listProducts,
  listProjects,
  listQuotes,
  listServices,
  listSolutions,
  listTechnologies,
  updateApplicationStatus,
  updateJob,
  updateProduct,
  updateProject,
  updateService,
  updateSolution,
  updateTechnology,
  type ApplicationStatus,
  type JobDept,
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

const VALID_JOB_DEPTS = new Set<JobDept>(['cloud', 'engineering', 'security', 'internship']);
const VALID_PROJECT_CATS = new Set<ProjectCategory>(['cloud', 'software', 'security']);
const VALID_PRODUCT_STATUSES = new Set<ProductStatus>(['live', 'in-progress', 'planned']);
const VALID_SERVICE_CATS = new Set<ServiceCategory>(['cloud', 'software', 'security', 'data']);
const VALID_TECH_CATS = new Set<TechnologyCategory>([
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
const VALID_APP_STATUSES = new Set<ApplicationStatus>([
  'new',
  'reviewing',
  'shortlisted',
  'rejected',
]);

function validateImageUrl(raw: string): { ok: true; value: string } | { ok: false } {
  if (!raw) return { ok: true, value: '' };
  if (raw.startsWith('/api/uploads/') || isValidHttpUrl(raw)) {
    return { ok: true, value: raw };
  }
  return { ok: false };
}

export async function getOverview(_req: Request, res: Response): Promise<void> {
  try {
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
      listJobs(),
      listProjects(),
      listProducts(),
      listServices(),
      listSolutions(),
      listTechnologies(),
      listApplications(),
      listContacts(),
      listQuotes(),
    ]);
    res.json({
      counts: {
        jobs: jobs.length,
        projects: projects.length,
        products: products.length,
        services: services.length,
        solutions: solutions.length,
        technologies: technologies.length,
        applications: applications.length,
        contacts: contacts.length,
        quotes: quotes.length,
      },
      database: isMongoConnected() ? 'mongodb' : 'memory',
      databaseIssue: isMongoConnected() ? '' : getDatabaseIssue(),
      media: isCloudinaryConfigured() ? 'cloudinary' : 'local',
    });
  } catch {
    res.status(500).json({ error: 'Failed to load dashboard overview.' });
  }
}

export async function retryDatabase(_req: Request, res: Response): Promise<void> {
  try {
    const connected = await connectDatabase();
    res.json({
      connected,
      database: connected ? 'mongodb' : 'memory',
      databaseIssue: connected ? '' : getDatabaseIssue(),
    });
  } catch {
    res.status(500).json({ error: 'Unable to retry database connection.' });
  }
}

export async function uploadAdminImage(req: Request, res: Response): Promise<void> {
  try {
    const file = req.file;
    if (
      !file ||
      !IMAGE_MIMES.has(file.mimetype) ||
      !matchesMagicBytes(file.buffer, file.mimetype)
    ) {
      res.status(400).json({ error: 'Please upload a valid image (PNG, JPG, or WEBP).' });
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
    res.status(500).json({ error: 'Image upload failed.' });
  }
}

// --- Products ---
export async function createAdminProduct(req: Request, res: Response): Promise<void> {
  try {
    const name = sanitizeString(req.body?.name, 160);
    const status = sanitizeString(req.body?.status, 40) as ProductStatus;
    const category = sanitizeString(req.body?.category, 100);
    const description = sanitizeString(req.body?.description, 2000);
    const techStack = sanitizeString(req.body?.techStack, 240);
    const repoUrl = sanitizeString(req.body?.repoUrl, 400);
    const liveUrl = sanitizeString(req.body?.liveUrl, 400);
    const rawImageUrl = sanitizeString(req.body?.imageUrl, 600);

    if (!name || !category || !description || !VALID_PRODUCT_STATUSES.has(status)) {
      res.status(400).json({ error: 'Name, status, category, and description are required.' });
      return;
    }
    if (repoUrl && !isValidHttpUrl(repoUrl)) {
      res.status(400).json({ error: 'GitHub/repository URL must start with http:// or https://.' });
      return;
    }
    if (liveUrl && !isValidHttpUrl(liveUrl)) {
      res.status(400).json({ error: 'Live URL must start with http:// or https://.' });
      return;
    }
    const img = validateImageUrl(rawImageUrl);
    if (!img.ok) {
      res.status(400).json({ error: 'Image URL must be a valid http/https URL.' });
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
    res.status(500).json({ error: 'Failed to add product.' });
  }
}

export async function updateAdminProduct(req: Request, res: Response): Promise<void> {
  try {
    const id = sanitizeString(req.params.id, 100);
    const name = sanitizeString(req.body?.name, 160);
    const status = sanitizeString(req.body?.status, 40) as ProductStatus;
    const category = sanitizeString(req.body?.category, 100);
    const description = sanitizeString(req.body?.description, 2000);
    const techStack = sanitizeString(req.body?.techStack, 240);
    const repoUrl = sanitizeString(req.body?.repoUrl, 400);
    const liveUrl = sanitizeString(req.body?.liveUrl, 400);
    const rawImageUrl = sanitizeString(req.body?.imageUrl, 600);

    if (!name || !category || !description || !VALID_PRODUCT_STATUSES.has(status)) {
      res.status(400).json({ error: 'Name, status, category, and description are required.' });
      return;
    }
    if (repoUrl && !isValidHttpUrl(repoUrl)) {
      res.status(400).json({ error: 'GitHub/repository URL must start with http:// or https://.' });
      return;
    }
    if (liveUrl && !isValidHttpUrl(liveUrl)) {
      res.status(400).json({ error: 'Live URL must start with http:// or https://.' });
      return;
    }
    const img = validateImageUrl(rawImageUrl);
    if (!img.ok) {
      res.status(400).json({ error: 'Image URL must be a valid http/https URL.' });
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
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product });
  } catch {
    res.status(500).json({ error: 'Failed to update product.' });
  }
}

export async function removeAdminProduct(req: Request, res: Response): Promise<void> {
  try {
    const deleted = await deleteProduct(sanitizeString(req.params.id, 100));
    if (!deleted) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to remove product.' });
  }
}

// --- Services ---
export async function createAdminService(req: Request, res: Response): Promise<void> {
  try {
    const title = sanitizeString(req.body?.title, 160);
    const category = sanitizeString(req.body?.category, 40) as ServiceCategory;
    const stack = sanitizeString(req.body?.stack, 160);
    const description = sanitizeString(req.body?.description, 1500);
    const timeline = sanitizeString(req.body?.timeline, 120);
    const icon = sanitizeString(req.body?.icon, 60) || 'code_blocks';

    if (!title || !description || !VALID_SERVICE_CATS.has(category)) {
      res.status(400).json({ error: 'Title, category, and description are required.' });
      return;
    }
    const service = await createService({ title, category, stack, description, timeline, icon });
    res.status(201).json({ service });
  } catch {
    res.status(500).json({ error: 'Failed to add service.' });
  }
}

export async function updateAdminService(req: Request, res: Response): Promise<void> {
  try {
    const id = sanitizeString(req.params.id, 100);
    const title = sanitizeString(req.body?.title, 160);
    const category = sanitizeString(req.body?.category, 40) as ServiceCategory;
    const stack = sanitizeString(req.body?.stack, 160);
    const description = sanitizeString(req.body?.description, 1500);
    const timeline = sanitizeString(req.body?.timeline, 120);
    const icon = sanitizeString(req.body?.icon, 60) || 'code_blocks';

    if (!title || !description || !VALID_SERVICE_CATS.has(category)) {
      res.status(400).json({ error: 'Title, category, and description are required.' });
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
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    res.json({ service });
  } catch {
    res.status(500).json({ error: 'Failed to update service.' });
  }
}

export async function removeAdminService(req: Request, res: Response): Promise<void> {
  try {
    const deleted = await deleteService(sanitizeString(req.params.id, 100));
    if (!deleted) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to remove service.' });
  }
}

// --- Solutions ---
export async function createAdminSolution(req: Request, res: Response): Promise<void> {
  try {
    const title = sanitizeString(req.body?.title, 160);
    const industry = sanitizeString(req.body?.industry, 120);
    const compliance = sanitizeString(req.body?.compliance, 120);
    const description = sanitizeString(req.body?.description, 1500);
    const highlight = sanitizeString(req.body?.highlight, 140);
    const icon = sanitizeString(req.body?.icon, 60) || 'domain';

    if (!title || !industry || !description) {
      res.status(400).json({ error: 'Title, industry, and description are required.' });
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
    res.status(500).json({ error: 'Failed to add solution.' });
  }
}

export async function updateAdminSolution(req: Request, res: Response): Promise<void> {
  try {
    const id = sanitizeString(req.params.id, 100);
    const title = sanitizeString(req.body?.title, 160);
    const industry = sanitizeString(req.body?.industry, 120);
    const compliance = sanitizeString(req.body?.compliance, 120);
    const description = sanitizeString(req.body?.description, 1500);
    const highlight = sanitizeString(req.body?.highlight, 140);
    const icon = sanitizeString(req.body?.icon, 60) || 'domain';

    if (!title || !industry || !description) {
      res.status(400).json({ error: 'Title, industry, and description are required.' });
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
      res.status(404).json({ error: 'Solution not found.' });
      return;
    }
    res.json({ solution });
  } catch {
    res.status(500).json({ error: 'Failed to update solution.' });
  }
}

export async function removeAdminSolution(req: Request, res: Response): Promise<void> {
  try {
    const deleted = await deleteSolution(sanitizeString(req.params.id, 100));
    if (!deleted) {
      res.status(404).json({ error: 'Solution not found.' });
      return;
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to remove solution.' });
  }
}

// --- Technologies ---
export async function createAdminTechnology(req: Request, res: Response): Promise<void> {
  try {
    const rawName = sanitizeString(req.body?.name, 200);
    const category = sanitizeString(req.body?.category, 40) as TechnologyCategory;
    const description = sanitizeString(req.body?.description, 400);

    if (!rawName || !VALID_TECH_CATS.has(category)) {
      res.status(400).json({ error: 'Technology name and valid category are required.' });
      return;
    }

    const names = rawName
      .split(',')
      .map((n) => sanitizeString(n, 80))
      .filter(Boolean);

    if (names.length === 0) {
      res.status(400).json({ error: 'Please enter at least one technology name.' });
      return;
    }

    const created = [];
    for (const name of names.slice(0, 20)) {
      const tech = await createTechnology({ name, category, description });
      created.push(tech);
    }

    res.status(201).json({ technology: created[0], technologies: created });
  } catch {
    res.status(500).json({ error: 'Failed to add technology.' });
  }
}

export async function updateAdminTechnology(req: Request, res: Response): Promise<void> {
  try {
    const id = sanitizeString(req.params.id, 100);
    const name = sanitizeString(req.body?.name, 80);
    const category = sanitizeString(req.body?.category, 40) as TechnologyCategory;
    const description = sanitizeString(req.body?.description, 400);

    if (!name || !VALID_TECH_CATS.has(category)) {
      res.status(400).json({ error: 'Technology name and valid category are required.' });
      return;
    }
    const technology = await updateTechnology(id, { name, category, description });
    if (!technology) {
      res.status(404).json({ error: 'Technology not found.' });
      return;
    }
    res.json({ technology });
  } catch {
    res.status(500).json({ error: 'Failed to update technology.' });
  }
}

export async function removeAdminTechnology(req: Request, res: Response): Promise<void> {
  try {
    const deleted = await deleteTechnology(sanitizeString(req.params.id, 100));
    if (!deleted) {
      res.status(404).json({ error: 'Technology not found.' });
      return;
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to remove technology.' });
  }
}

// --- Jobs ---
export async function createAdminJob(req: Request, res: Response): Promise<void> {
  try {
    const title = sanitizeString(req.body?.title, 180);
    const dept = sanitizeString(req.body?.department, 40) as JobDept;
    const employmentType = sanitizeString(req.body?.employmentType, 80) || 'Full-Time';
    const location = sanitizeString(req.body?.location, 180);
    const summary = sanitizeString(req.body?.summary, 1200);
    const requirements = sanitizeString(req.body?.requirements, 1200);

    if (!title || !location || !VALID_JOB_DEPTS.has(dept)) {
      res.status(400).json({ error: 'Title, valid department, and location are required.' });
      return;
    }

    const job = await createJob({
      title,
      department: dept,
      employmentType,
      location,
      summary,
      requirements,
    });
    res.status(201).json({ job });
  } catch {
    res.status(500).json({ error: 'Failed to create job posting.' });
  }
}

export async function updateAdminJob(req: Request, res: Response): Promise<void> {
  try {
    const id = sanitizeString(req.params.id, 100);
    const title = sanitizeString(req.body?.title, 180);
    const dept = sanitizeString(req.body?.department, 40) as JobDept;
    const employmentType = sanitizeString(req.body?.employmentType, 80) || 'Full-Time';
    const location = sanitizeString(req.body?.location, 180);
    const summary = sanitizeString(req.body?.summary, 1200);
    const requirements = sanitizeString(req.body?.requirements, 1200);

    if (!title || !location || !VALID_JOB_DEPTS.has(dept)) {
      res.status(400).json({ error: 'Title, valid department, and location are required.' });
      return;
    }
    const job = await updateJob(id, {
      title,
      department: dept,
      employmentType,
      location,
      summary,
      requirements,
    });
    if (!job) {
      res.status(404).json({ error: 'Job posting not found.' });
      return;
    }
    res.json({ job });
  } catch {
    res.status(500).json({ error: 'Failed to update job posting.' });
  }
}

export async function removeAdminJob(req: Request, res: Response): Promise<void> {
  try {
    const deleted = await deleteJob(sanitizeString(req.params.id, 100));
    if (!deleted) {
      res.status(404).json({ error: 'Job posting not found.' });
      return;
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to delete job posting.' });
  }
}

// --- Projects ---
export async function createAdminProject(req: Request, res: Response): Promise<void> {
  try {
    const title = sanitizeString(req.body?.title, 180);
    const kicker = sanitizeString(req.body?.kicker, 120);
    const category = sanitizeString(req.body?.category, 40) as ProjectCategory;
    const duration = sanitizeString(req.body?.duration, 60);
    const description = sanitizeString(req.body?.description, 1500);
    const outcome = sanitizeString(req.body?.outcome, 120);
    const stack = sanitizeString(req.body?.stack, 240);
    const rawImageUrl = sanitizeString(req.body?.imageUrl, 600);

    if (
      !title ||
      !kicker ||
      !duration ||
      !description ||
      !outcome ||
      !VALID_PROJECT_CATS.has(category)
    ) {
      res.status(400).json({ error: 'Please fill in all required portfolio fields.' });
      return;
    }
    const img = validateImageUrl(rawImageUrl);
    if (!img.ok) {
      res.status(400).json({ error: 'Project image URL must be a valid http/https URL.' });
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
    res.status(500).json({ error: 'Failed to add portfolio project.' });
  }
}

export async function updateAdminProject(req: Request, res: Response): Promise<void> {
  try {
    const id = sanitizeString(req.params.id, 100);
    const title = sanitizeString(req.body?.title, 180);
    const kicker = sanitizeString(req.body?.kicker, 120);
    const category = sanitizeString(req.body?.category, 40) as ProjectCategory;
    const duration = sanitizeString(req.body?.duration, 60);
    const description = sanitizeString(req.body?.description, 1500);
    const outcome = sanitizeString(req.body?.outcome, 120);
    const stack = sanitizeString(req.body?.stack, 240);
    const rawImageUrl = sanitizeString(req.body?.imageUrl, 600);

    if (
      !title ||
      !kicker ||
      !duration ||
      !description ||
      !outcome ||
      !VALID_PROJECT_CATS.has(category)
    ) {
      res.status(400).json({ error: 'Please fill in all required portfolio fields.' });
      return;
    }
    const img = validateImageUrl(rawImageUrl);
    if (!img.ok) {
      res.status(400).json({ error: 'Project image URL must be a valid http/https URL.' });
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
      res.status(404).json({ error: 'Portfolio project not found.' });
      return;
    }
    res.json({ project });
  } catch {
    res.status(500).json({ error: 'Failed to update portfolio project.' });
  }
}

export async function removeAdminProject(req: Request, res: Response): Promise<void> {
  try {
    const deleted = await deleteProject(sanitizeString(req.params.id, 100));
    if (!deleted) {
      res.status(404).json({ error: 'Portfolio project not found.' });
      return;
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to remove portfolio project.' });
  }
}

// --- Applications ---
export async function getAdminApplications(_req: Request, res: Response): Promise<void> {
  try {
    const applications = await listApplications();
    const signed = applications.map((appItem) => ({
      ...appItem,
      resumeUrl: signLocalUploadUrl(appItem.resumeUrl),
      photoUrl: appItem.photoUrl ? signLocalUploadUrl(appItem.photoUrl) : '',
      signatureUrl: signLocalUploadUrl(appItem.signatureUrl),
    }));
    res.json({ applications: signed });
  } catch {
    res.status(500).json({ error: 'Failed to load applications.' });
  }
}

export async function patchAdminApplicationStatus(req: Request, res: Response): Promise<void> {
  try {
    const status = sanitizeString(req.body?.status, 40) as ApplicationStatus;
    if (!VALID_APP_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid application status.' });
      return;
    }
    const updated = await updateApplicationStatus(sanitizeString(req.params.id, 100), status);
    if (!updated) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    res.json({ application: updated });
  } catch {
    res.status(500).json({ error: 'Failed to update application.' });
  }
}

export async function removeAdminApplication(req: Request, res: Response): Promise<void> {
  try {
    const deleted = await deleteApplication(sanitizeString(req.params.id, 100));
    if (!deleted) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to delete application.' });
  }
}

// --- Contacts & Quotes ---
export async function getAdminContacts(_req: Request, res: Response): Promise<void> {
  try {
    const contacts = await listContacts();
    res.json({ contacts });
  } catch {
    res.status(500).json({ error: 'Failed to load inquiries.' });
  }
}

export async function removeAdminContact(req: Request, res: Response): Promise<void> {
  try {
    const deleted = await deleteContact(sanitizeString(req.params.id, 100));
    if (!deleted) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to delete inquiry.' });
  }
}

export async function getAdminQuotes(_req: Request, res: Response): Promise<void> {
  try {
    const quotes = await listQuotes();
    res.json({ quotes });
  } catch {
    res.status(500).json({ error: 'Failed to load quote requests.' });
  }
}

export async function removeAdminQuote(req: Request, res: Response): Promise<void> {
  try {
    const deleted = await deleteQuote(sanitizeString(req.params.id, 100));
    if (!deleted) {
      res.status(404).json({ error: 'Quote request not found.' });
      return;
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to delete quote request.' });
  }
}
