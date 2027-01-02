import mongoose, { Schema } from "mongoose";

// =====================================================
// CAREER JOB SCHEMA
// =====================================================

const jobSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
    },

    department: {
      type: String,
      required: true,
      enum: [
        "frontend",
        "backend",
        "full-stack",
        "mobile",
        "ai-data",
        "design",
        "qa",
        "security",
        "cloud",
        "business-development",
        "hr",
        "engineering",
        "internship",
      ],
    },

    employmentType: {
      type: String,
      required: true,
      trim: true,
      enum: ["Internship", "Full-Time", "Part-Time", "Contract"],
    },

    workMode: {
      type: String,
      enum: ["Remote", "On-site", "Hybrid"],
    },

    schedule: {
      type: String,
      enum: ["Full-Time", "Part-Time"],
    },

    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
    },

    duration: {
      type: String,
      trim: true,
      maxlength: 80,
    },

    vacancies: {
      type: Number,
      min: 0,
      validate: {
        validator: (value: number) => Number.isSafeInteger(value),

        message: "Vacancies must be a whole number.",
      },
    },

    stipendType: {
      type: String,
      enum: ["Paid", "Unpaid", "Not Disclosed"],
    },

    summary: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1200,
    },

    requirements: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1200,
    },
  },
  {
    timestamps: true,
  },
);

// =====================================================
// PORTFOLIO PROJECT SCHEMA
// =====================================================

const projectSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    kicker: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: ["cloud", "software", "security"],
    },

    duration: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    outcome: {
      type: String,
      required: true,
      trim: true,
    },

    imageUrl: {
      type: String,
      default: "",
      trim: true,
    },

    stack: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

// =====================================================
// CAREER APPLICATION SCHEMA
// =====================================================

const applicationSchema = new Schema(
  {
    jobId: {
      type: String,
      required: true,
      trim: true,
    },

    jobTitle: {
      type: String,
      required: true,
      trim: true,
    },

    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    linkedinUrl: {
      type: String,
      required: true,
      trim: true,
    },

    portfolioUrl: {
      type: String,
      default: "",
      trim: true,
    },

    resumeUrl: {
      type: String,
      required: true,
      trim: true,
    },

    resumeName: {
      type: String,
      required: true,
      trim: true,
    },

    photoUrl: {
      type: String,
      default: "",
      trim: true,
    },

    signatureUrl: {
      type: String,
      required: true,
      trim: true,
    },

    coverNote: {
      type: String,
      default: "",
      trim: true,
    },

    storageProvider: {
      type: String,
      enum: ["cloudinary", "local"],
      default: "local",
    },

    status: {
      type: String,
      enum: ["new", "reviewing", "shortlisted", "rejected"],
      default: "new",
    },
  },
  {
    timestamps: true,
  },
);

// =====================================================
// CONTACT & CONSULTATION SCHEMA
// =====================================================

const contactSchema = new Schema(
  {
    // Explicitly identify the source of each inquiry.
    //
    // No default is set because historical records
    // may belong to either category.
    //
    // The updated API controller will always provide
    // this value for new submissions.

    inquiryType: {
      type: String,
      enum: ["contact", "consultation"],
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },

    company: {
      type: String,
      default: "",
      trim: true,
      maxlength: 160,
    },

    topic: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
  },
  {
    timestamps: true,
  },
);

// Support inquiry-type filtering and recent records.

contactSchema.index({
  inquiryType: 1,
  createdAt: -1,
});

// =====================================================
// QUOTATION REQUEST SCHEMA
// =====================================================

const quoteSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
    },

    serviceCategory: {
      type: String,
      required: true,
      trim: true,
    },

    budgetRange: {
      type: String,
      required: true,
      trim: true,
    },

    countryCode: {
      type: String,
      default: "",
      trim: true,
    },

    country: {
      type: String,
      default: "",
      trim: true,
    },

    currency: {
      type: String,
      default: "",
      trim: true,
    },

    timeline: {
      type: String,
      required: true,
      trim: true,
    },

    requirements: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

// =====================================================
// ADMIN CONFIGURATION SCHEMA
// =====================================================

const adminConfigSchema = new Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// =====================================================
// ADMIN SESSION SCHEMA
// =====================================================

const adminSessionSchema = new Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
    },

    sessionId: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
    },

    deviceLabel: {
      type: String,
      default: "Web Browser",
      trim: true,
    },

    createdAtMs: {
      type: Number,
      required: true,
    },

    expiresAtMs: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// =====================================================
// PRODUCT SCHEMA
// =====================================================

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      required: true,
      enum: ["live", "in-progress", "planned"],
      default: "in-progress",
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    techStack: {
      type: String,
      default: "",
      trim: true,
    },

    repoUrl: {
      type: String,
      default: "",
      trim: true,
    },

    liveUrl: {
      type: String,
      default: "",
      trim: true,
    },

    imageUrl: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

// =====================================================
// SERVICE SCHEMA
// =====================================================

const serviceSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: ["cloud", "software", "security", "data"],
      default: "software",
    },

    stack: {
      type: String,
      default: "",
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    timeline: {
      type: String,
      default: "",
      trim: true,
    },

    icon: {
      type: String,
      default: "code_blocks",
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

// =====================================================
// SOLUTION SCHEMA
// =====================================================

const solutionSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    industry: {
      type: String,
      required: true,
      trim: true,
    },

    compliance: {
      type: String,
      default: "",
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    highlight: {
      type: String,
      default: "",
      trim: true,
    },

    icon: {
      type: String,
      default: "domain",
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

// =====================================================
// TECHNOLOGY SCHEMA
// =====================================================

const technologySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "frontend",
        "backend",
        "mobile",
        "database",
        "cloud",
        "ai-data",
        "security",
        "testing",
        "tools",
      ],
      default: "frontend",
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

// =====================================================
// CAREER OTP SCHEMA
// =====================================================

// Shared by every Worker instance.
// MongoDB's _id index enforces one record per email.

const careerOtpSchema = new Schema(
  {
    _id: {
      type: String,
      required: true,
    },

    hash: {
      type: String,
      required: true,
    },

    expiresAt: {
      type: Date,
      required: true,
      expires: 0,
    },

    lastSentAt: {
      type: Number,
      required: true,
    },

    windowStart: {
      type: Number,
      required: true,
    },

    sends: {
      type: Number,
      required: true,
    },

    attempts: {
      type: Number,
      required: true,
    },

    consumed: {
      type: Boolean,
      required: true,
    },
  },
  {
    versionKey: false,
  },
);

// =====================================================
// MONGOOSE MODEL EXPORTS
// =====================================================

export const JobModel = mongoose.models.Job || mongoose.model("Job", jobSchema);

export const ProjectModel =
  mongoose.models.Project || mongoose.model("Project", projectSchema);

export const ProductModel =
  mongoose.models.Product || mongoose.model("Product", productSchema);

export const ServiceModel =
  mongoose.models.Service || mongoose.model("Service", serviceSchema);

export const SolutionModel =
  mongoose.models.Solution || mongoose.model("Solution", solutionSchema);

export const TechnologyModel =
  mongoose.models.Technology || mongoose.model("Technology", technologySchema);

export const ApplicationModel =
  mongoose.models.Application ||
  mongoose.model("Application", applicationSchema);

export const ContactModel =
  mongoose.models.ContactInquiry ||
  mongoose.model("ContactInquiry", contactSchema);

export const QuoteModel =
  mongoose.models.QuoteRequest || mongoose.model("QuoteRequest", quoteSchema);

export const AdminConfigModel =
  mongoose.models.AdminConfig ||
  mongoose.model("AdminConfig", adminConfigSchema);

export const AdminSessionModel =
  mongoose.models.AdminSession ||
  mongoose.model("AdminSession", adminSessionSchema);

export const CareerOtpModel =
  mongoose.models.CareerOtp || mongoose.model("CareerOtp", careerOtpSchema);
