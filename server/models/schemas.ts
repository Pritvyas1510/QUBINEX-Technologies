import mongoose, { Schema } from 'mongoose';

const jobSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    department: {
      type: String,
      required: true,
      enum: ['cloud', 'engineering', 'security', 'internship'],
    },
    employmentType: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    summary: { type: String, default: '', trim: true },
    requirements: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

const projectSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    kicker: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['cloud', 'software', 'security'],
    },
    duration: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    outcome: { type: String, required: true, trim: true },
    imageUrl: { type: String, default: '', trim: true },
    stack: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

const applicationSchema = new Schema(
  {
    jobId: { type: String, required: true, trim: true },
    jobTitle: { type: String, required: true, trim: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    linkedinUrl: { type: String, required: true, trim: true },
    portfolioUrl: { type: String, default: '', trim: true },
    resumeUrl: { type: String, required: true, trim: true },
    resumeName: { type: String, required: true, trim: true },
    photoUrl: { type: String, default: '', trim: true },
    signatureUrl: { type: String, required: true, trim: true },
    coverNote: { type: String, default: '', trim: true },
    storageProvider: { type: String, enum: ['cloudinary', 'local'], default: 'local' },
    status: {
      type: String,
      enum: ['new', 'reviewing', 'shortlisted', 'rejected'],
      default: 'new',
    },
  },
  { timestamps: true }
);

const contactSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    company: { type: String, default: '', trim: true },
    topic: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const quoteSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    serviceCategory: { type: String, required: true, trim: true },
    budgetRange: { type: String, required: true, trim: true },
    countryCode: { type: String, default: '', trim: true },
    country: { type: String, default: '', trim: true },
    currency: { type: String, default: '', trim: true },
    timeline: { type: String, required: true, trim: true },
    requirements: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const adminConfigSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    email: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

const adminSessionSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    sessionId: { type: String, required: true },
    email: { type: String, required: true, trim: true },
    deviceLabel: { type: String, default: 'Web Browser', trim: true },
    createdAtMs: { type: Number, required: true },
    expiresAtMs: { type: Number, required: true },
  },
  { timestamps: true }
);

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    status: {
      type: String,
      required: true,
      enum: ['live', 'in-progress', 'planned'],
      default: 'in-progress',
    },
    category: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    techStack: { type: String, default: '', trim: true },
    repoUrl: { type: String, default: '', trim: true },
    liveUrl: { type: String, default: '', trim: true },
    imageUrl: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

const serviceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['cloud', 'software', 'security', 'data'],
      default: 'software',
    },
    stack: { type: String, default: '', trim: true },
    description: { type: String, required: true, trim: true },
    timeline: { type: String, default: '', trim: true },
    icon: { type: String, default: 'code_blocks', trim: true },
  },
  { timestamps: true }
);

const solutionSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    industry: { type: String, required: true, trim: true },
    compliance: { type: String, default: '', trim: true },
    description: { type: String, required: true, trim: true },
    highlight: { type: String, default: '', trim: true },
    icon: { type: String, default: 'domain', trim: true },
  },
  { timestamps: true }
);

const technologySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        'frontend',
        'backend',
        'mobile',
        'database',
        'cloud',
        'ai-data',
        'security',
        'testing',
        'tools',
      ],
      default: 'frontend',
    },
    description: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

export const JobModel = mongoose.models.Job || mongoose.model('Job', jobSchema);
export const ProjectModel = mongoose.models.Project || mongoose.model('Project', projectSchema);
export const ProductModel = mongoose.models.Product || mongoose.model('Product', productSchema);
export const ServiceModel = mongoose.models.Service || mongoose.model('Service', serviceSchema);
export const SolutionModel = mongoose.models.Solution || mongoose.model('Solution', solutionSchema);
export const TechnologyModel =
  mongoose.models.Technology || mongoose.model('Technology', technologySchema);
export const ApplicationModel =
  mongoose.models.Application || mongoose.model('Application', applicationSchema);
export const ContactModel =
  mongoose.models.ContactInquiry || mongoose.model('ContactInquiry', contactSchema);
export const QuoteModel = mongoose.models.QuoteRequest || mongoose.model('QuoteRequest', quoteSchema);
export const AdminConfigModel =
  mongoose.models.AdminConfig || mongoose.model('AdminConfig', adminConfigSchema);
export const AdminSessionModel =
  mongoose.models.AdminSession || mongoose.model('AdminSession', adminSessionSchema);

// Shared by every Worker instance; MongoDB's _id index enforces one record per email.
const careerOtpSchema = new Schema({
  _id: { type: String, required: true },
  hash: { type: String, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
  lastSentAt: { type: Number, required: true },
  windowStart: { type: Number, required: true },
  sends: { type: Number, required: true },
  attempts: { type: Number, required: true },
  consumed: { type: Boolean, required: true },
}, { versionKey: false });
export const CareerOtpModel = mongoose.models.CareerOtp || mongoose.model('CareerOtp', careerOtpSchema);
