import type { Request, Response } from 'express';

import {
  QUOTE_COUNTRIES,
  QUOTE_CURRENCIES,
} from '../../shared/quoteCountries.ts';

import fs from 'fs';
import path from 'path';

import {
  isMongoConnected,
  isWorkerRuntime,
} from '../config/database.ts';

import {
  IMAGE_MIMES,
  RESUME_MIMES,
} from '../middleware/uploadMiddleware.ts';

import {
  createApplication,
  createContact,
  createQuote,
  getJobById,
  listJobs,
  listProducts,
  listProjects,
  listServices,
  listSolutions,
  listTechnologies,
  inferInquiryType,
type InquiryType,
} from '../models/store.ts';

import {
  checkRateLimit,
  extractBearerToken,
  isValidEmail,
  isValidHttpUrl,
  sanitizeString,
  signEmailVerificationToken,
  verifyAdminToken,
  verifyEmailVerificationToken,
  verifyLocalUploadSignature,
} from '../services/authService.ts';

import {
  createCareerApplicationFolder,
  isCloudinaryConfigured,
  matchesMagicBytes,
  resolveSafeUploadPath,
  uploadBufferToStorage,
} from '../services/cloudinaryService.ts';

import {
  isMailerConfigured,
  getMailerMode,
  sendApplicationReplyEmail,
  sendContactReplyEmail,
  sendOtpEmail,
  sendLeadNotification,
  sendQuoteReplyEmail,
} from '../services/mailerService.ts';

import {
  createAndStoreOtp,
  deleteStoredOtp,
  verifyStoredOtp,
} from '../services/otpService.ts';

// =====================================================
// SYSTEM HEALTH
// =====================================================

export function getHealth(
  _req: Request,
  res: Response
): void {
  res.json({
    ok: true,

    database: isMongoConnected()
      ? 'mongodb'
      : 'memory',

    media: isCloudinaryConfigured()
      ? 'cloudinary'
      : isWorkerRuntime()
        ? 'unconfigured'
        : 'local',

    email: getMailerMode(),
  });
}

// =====================================================
// SECURE LOCAL FILE ACCESS
// =====================================================

export function serveLocalUpload(
  req: Request,
  res: Response
): void {
  const { folder, filename } = req.params;

  const safePath = resolveSafeUploadPath(
    folder,
    filename
  );

  if (!safePath || !fs.existsSync(safePath)) {
    res.status(404).json({
      error: 'File not found.',
    });

    return;
  }

  if (folder !== 'projects') {
    const token = extractBearerToken(
      req.headers.authorization
    );

    const hasValidBearer = Boolean(
      token && verifyAdminToken(token)
    );

    const hasValidSig = verifyLocalUploadSignature(
      folder,
      filename,
      req.query.exp,
      req.query.sig
    );

    if (!hasValidBearer && !hasValidSig) {
      res.status(401).json({
        error:
          'Authentication required to access this file.',
      });

      return;
    }
  }

  res.setHeader(
    'X-Content-Type-Options',
    'nosniff'
  );

  if (folder === 'resumes') {
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${path.basename(safePath)}"`
    );
  }

  res.sendFile(safePath);
}

// =====================================================
// PUBLIC CAREER JOBS
// =====================================================

export async function getJobs(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const jobs = await listJobs();

    res.json({
      jobs,
    });

  } catch {
    res.status(500).json({
      error: 'Failed to load open positions.',
    });
  }
}

// =====================================================
// PUBLIC PORTFOLIO PROJECTS
// =====================================================

export async function getProjects(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const projects = await listProjects();

    res.json({
      projects,
    });

  } catch {
    res.status(500).json({
      error: 'Failed to load portfolio projects.',
    });
  }
}

// =====================================================
// PUBLIC PRODUCTS
// =====================================================

export async function getProducts(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const products = await listProducts();

    res.json({
      products,
    });

  } catch {
    res.status(500).json({
      error: 'Failed to load products.',
    });
  }
}

// =====================================================
// PUBLIC SERVICES
// =====================================================

export async function getServices(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const services = await listServices();

    res.json({
      services,
    });

  } catch {
    res.status(500).json({
      error: 'Failed to load services.',
    });
  }
}

// =====================================================
// PUBLIC SOLUTIONS
// =====================================================

export async function getSolutions(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const solutions = await listSolutions();

    res.json({
      solutions,
    });

  } catch {
    res.status(500).json({
      error: 'Failed to load solutions.',
    });
  }
}

// =====================================================
// PUBLIC TECHNOLOGIES
// =====================================================

export async function getTechnologies(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const technologies = await listTechnologies();

    res.json({
      technologies,
    });

  } catch {
    res.status(500).json({
      error: 'Failed to load technologies.',
    });
  }
}



// =====================================================
// CONTACT & CONSULTATION SUBMISSION
// =====================================================
// =====================================================
// CONTACT & CONSULTATION SUBMISSION
// =====================================================

export async function submitContact(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const name = sanitizeString(
      req.body?.name,
      120
    );

    const email = sanitizeString(
      req.body?.email,
      254
    ).toLowerCase();

    const company = sanitizeString(
      req.body?.company,
      160
    );

    const topic = sanitizeString(
      req.body?.topic,
      120
    );

    const message = sanitizeString(
      req.body?.message,
      3000
    );

    const requestedType =
      req.body?.inquiryType;

    // Validate explicitly supplied inquiry type.
    if (
      requestedType !== undefined &&
      requestedType !== 'contact' &&
      requestedType !== 'consultation'
    ) {
      res.status(400).json({
        error: 'Invalid inquiry type.',
      });

      return;
    }

    // Retain compatibility with older frontend clients.
    const inquiryType: InquiryType =
      requestedType === undefined
        ? inferInquiryType({
            topic,
            message,
            company,
          })
        : requestedType;

    if (
      !name ||
      !isValidEmail(email) ||
      !topic ||
      !message
    ) {
      res.status(400).json({
        error:
          'Name, valid email, topic and message are required.',
      });

      return;
    }

    // Save inquiry before attempting to send email.
    const inquiry = await createContact({
      inquiryType,
      name,
      email,
      company,
      topic,
      message,
    });

    const inquiryLabel =
      inquiryType === 'consultation'
        ? 'Project Consultation'
        : 'Contact Inquiry';

    // Email failures must not cause a saved
    // inquiry to appear as a failed submission.

    const [confirmation, notification] =
      await Promise.allSettled([
        sendContactReplyEmail({
          to: inquiry.email,
          name: inquiry.name,
          topic: inquiry.topic,
        }),

        sendLeadNotification(
          'Consultation / contact',
          {
            'Inquiry Type': inquiryLabel,
            Name: inquiry.name,
            Email: inquiry.email,
            Company:
              inquiry.company || 'Not provided',
            Topic: inquiry.topic,
            Message: inquiry.message,
          }
        ),
      ]);

    const emailSent =
      confirmation.status === 'fulfilled'
        ? confirmation.value
        : false;

    const notificationSent =
      notification.status === 'fulfilled'
        ? notification.value
        : false;

    res.status(201).json({
      inquiry,
      emailSent,
      notificationSent,
    });
  } catch {
    res.status(500).json({
      error: 'Failed to submit inquiry.',
    });
  }
}// =====================================================
// QUOTATION REQUEST
// =====================================================
// =====================================================
// QUOTATION SUBMISSION
// =====================================================

export async function submitQuote(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const name = sanitizeString(
      req.body?.name,
      120
    );

    const email = sanitizeString(
      req.body?.email,
      254
    ).toLowerCase();

    const serviceCategory = sanitizeString(
      req.body?.serviceCategory,
      120
    );

    const budgetRange = sanitizeString(
      req.body?.budgetRange,
      80
    );

    const countryCode = sanitizeString(
      req.body?.countryCode,
      10
    ).toUpperCase();

    const requestedCurrency = sanitizeString(
      req.body?.currency,
      10
    ).toUpperCase();

    const country = QUOTE_COUNTRIES.find(
      (item) => item.code === countryCode
    );

    if (countryCode && !country) {
      res.status(400).json({
        error:
          'Please select a supported country or region.',
      });

      return;
    }

    if (
      requestedCurrency &&
      !QUOTE_CURRENCIES.includes(
        requestedCurrency
      )
    ) {
      res.status(400).json({
        error:
          'Please select a supported currency.',
      });

      return;
    }

    const currency =
      requestedCurrency ||
      country?.currencies[0] ||
      '';

    const timeline = sanitizeString(
      req.body?.timeline,
      80
    );

    const requirements = sanitizeString(
      req.body?.requirements,
      4000
    );

    if (
      !name ||
      !isValidEmail(email) ||
      !serviceCategory ||
      !requirements
    ) {
      res.status(400).json({
        error:
          'Please fill in all required quotation fields.',
      });

      return;
    }

    const quote = await createQuote({
      name,
      email,
      serviceCategory,

      budgetRange:
        budgetRange || 'Not specified',

      countryCode:
        country?.code || '',

      country:
        country?.name || '',

      currency,

      timeline:
        timeline || '1–3 Months',

      requirements,
    });

    const [confirmation, notification] =
      await Promise.allSettled([
        sendQuoteReplyEmail({
          to: quote.email,
          name: quote.name,

          serviceCategory:
            quote.serviceCategory,

          timeline: quote.timeline,

          country: quote.country,
          currency: quote.currency,

          budgetRange:
            quote.budgetRange,
        }),

        sendLeadNotification(
          'Quotation',
          {
            Name: quote.name,
            Email: quote.email,

            Service:
              quote.serviceCategory,

            Country:
              quote.country || 'Not specified',

            Currency:
              quote.currency || 'Not specified',

            Budget:
              quote.budgetRange,

            Timeline:
              quote.timeline,

            Requirements:
              quote.requirements,
          }
        ),
      ]);

    const emailSent =
      confirmation.status === 'fulfilled'
        ? confirmation.value
        : false;

    const notificationSent =
      notification.status === 'fulfilled'
        ? notification.value
        : false;

    res.status(201).json({
      quote,
      emailSent,
      notificationSent,
    });
  } catch {
    res.status(500).json({
      error: 'Failed to submit quotation request.',
    });
  }
}
// =====================================================
// SEND CAREER APPLICATION OTP
// =====================================================

export async function sendApplicationOtp(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const email = sanitizeString(
      req.body?.email,
      254
    ).toLowerCase();

    if (!isValidEmail(email)) {
      res.status(400).json({
        error: 'Please enter a valid email address.',
      });

      return;
    }

    const clientIp =
      req.ip ||
      req.socket.remoteAddress ||
      'unknown';

    if (
      !checkRateLimit(
        `otp-send-ip:${clientIp}`,
        12,
        10 * 60 * 1000
      ) ||
      !checkRateLimit(
        `otp-send-email:${email}`,
        5,
        10 * 60 * 1000
      )
    ) {
      res.status(429).json({
        error:
          'Too many OTP requests. Please wait a few minutes and try again.',
      });

      return;
    }

    if (
      !isMailerConfigured() ||
      !process.env.SESSION_SECRET?.trim()
    ) {
      res.status(503).json({
        error:
          'Email verification service is temporarily unavailable. Please try again later.',
      });

      return;
    }

    const created = await createAndStoreOtp(email);

    if (created.ok === false) {
      res.status(429).json({
        error:
          `Please wait ${created.retryAfterSeconds}s before requesting another code.`,

        retryAfterSeconds:
          created.retryAfterSeconds,
      });

      return;
    }

    const sent = await sendOtpEmail({
      to: email,
      code: created.code,
      expiresInMinutes: 10,
    });

    if (!sent) {
      await deleteStoredOtp(
        email,
        created.code
      );

      res.status(502).json({
        error:
          'Could not deliver the verification email. Please check your email address and try again.',
      });

      return;
    }

    res.json({
      ok: true,
      message:
        'A 6-digit verification code has been sent to your email.',

      expiresInSeconds:
        created.expiresInSeconds,
    });

  } catch {
    res.status(500).json({
      error: 'Failed to send verification code.',
    });
  }
}

// =====================================================
// VERIFY CAREER APPLICATION OTP
// =====================================================

export async function verifyApplicationOtp(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const email = sanitizeString(
      req.body?.email,
      254
    ).toLowerCase();

    const otp = sanitizeString(
      req.body?.otp,
      12
    ).replace(/\s+/g, '');

    if (!isValidEmail(email)) {
      res.status(400).json({
        error:
          'Please enter a valid email address.',
      });

      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      res.status(400).json({
        error:
          'Please enter the 6-digit numeric verification code.',
      });

      return;
    }

    const clientIp =
      req.ip ||
      req.socket.remoteAddress ||
      'unknown';

    if (
      !checkRateLimit(
        `otp-verify-ip:${clientIp}`,
        25,
        10 * 60 * 1000
      )
    ) {
      res.status(429).json({
        error:
          'Too many verification attempts. Please try again later.',
      });

      return;
    }

    const result = await verifyStoredOtp(
      email,
      otp
    );

    if (result.ok === false) {
      const messages: Record<
        typeof result.reason,
        string
      > = {
        missing:
          'No active code found for this email. Please request a new code.',

        expired:
          'Your verification code has expired. Please request a new code.',

        exhausted:
          'Too many incorrect attempts. Please request a new verification code.',

        invalid:
          result.remainingAttempts !== undefined
            ? `Invalid code. ${result.remainingAttempts} attempt(s) remaining.`
            : 'Invalid verification code.',
      };

      res.status(400).json({
        error: messages[result.reason],
      });

      return;
    }

    const signed = signEmailVerificationToken(
      email
    );

    res.json({
      ok: true,
      email,
      emailVerificationToken: signed.token,
      expiresAt: signed.expiresAt,
    });

  } catch {
    res.status(500).json({
      error: 'Failed to verify email code.',
    });
  }
}

// =====================================================
// SUBMIT CAREER APPLICATION
// =====================================================

export async function submitApplication(
  req: Request,
  res: Response
): Promise<void> {
  try {

    // -------------------------------------------------
    // Uploaded files
    // -------------------------------------------------

    const files = req.files as
      | Record<string, Express.Multer.File[]>
      | undefined;

    const resumeFile = files?.resume?.[0];

    const photoFile = files?.photo?.[0];

    const signatureFile =
      files?.signature?.[0];

    // -------------------------------------------------
    // Applicant information
    // -------------------------------------------------

    const jobId = sanitizeString(
      req.body?.jobId,
      100
    );

    const fullName = sanitizeString(
      req.body?.fullName,
      140
    );

    const email = sanitizeString(
      req.body?.email,
      254
    ).toLowerCase();

    const emailVerificationToken =
      sanitizeString(
        req.body?.emailVerificationToken,
        1024
      );

    const phone = sanitizeString(
      req.body?.phone,
      40
    );

    const linkedinUrl = sanitizeString(
      req.body?.linkedinUrl,
      400
    );

    const portfolioUrl = sanitizeString(
      req.body?.portfolioUrl,
      400
    );

    const coverNote = sanitizeString(
      req.body?.coverNote,
      2000
    );

    // -------------------------------------------------
    // Applicant validation
    // -------------------------------------------------

    if (
      !fullName ||
      !isValidEmail(email) ||
      !phone
    ) {
      res.status(400).json({
        error:
          'Full name, valid email, and phone number are required.',
      });

      return;
    }

    // -------------------------------------------------
    // Email verification
    // -------------------------------------------------

    if (
      !verifyEmailVerificationToken(
        emailVerificationToken,
        email
      )
    ) {
      res.status(400).json({
        error:
          'Please verify your email address with the OTP code before submitting your application.',
      });

      return;
    }

    // -------------------------------------------------
    // Career position validation
    // -------------------------------------------------

    const isGeneralApplication =
      !jobId || jobId === 'general';

    const matchedJob =
      isGeneralApplication
        ? null
        : await getJobById(jobId);

    // Reject invalid or deleted positions.
    if (!isGeneralApplication && !matchedJob) {
      res.status(404).json({
        error:
          'This position is no longer available. Please select another open position.',
      });

      return;
    }

    // Reject applications for closed positions.
    if (matchedJob?.vacancies === 0) {
      res.status(409).json({
        error:
          'Applications for this position are currently closed.',
      });

      return;
    }

    // Use the trusted job title from MongoDB.
    const jobTitle =
      matchedJob?.title ||
      'General Application';

    // -------------------------------------------------
    // Profile URL validation
    // -------------------------------------------------

    if (!isValidHttpUrl(linkedinUrl)) {
      res.status(400).json({
        error:
          'Please provide a valid LinkedIn URL (http/https).',
      });

      return;
    }

    if (
      portfolioUrl &&
      !isValidHttpUrl(portfolioUrl)
    ) {
      res.status(400).json({
        error:
          'Portfolio URL must start with http:// or https://.',
      });

      return;
    }

    // -------------------------------------------------
    // Resume validation
    // -------------------------------------------------

    if (
      !resumeFile ||
      !RESUME_MIMES.has(
        resumeFile.mimetype
      ) ||
      !matchesMagicBytes(
        resumeFile.buffer,
        resumeFile.mimetype
      )
    ) {
      res.status(400).json({
        error:
          'Please upload a valid resume file (PDF, DOC, or DOCX).',
      });

      return;
    }

    // -------------------------------------------------
    // Applicant photo validation
    // -------------------------------------------------

    if (
      photoFile &&
      (
        !IMAGE_MIMES.has(
          photoFile.mimetype
        ) ||
        !matchesMagicBytes(
          photoFile.buffer,
          photoFile.mimetype
        )
      )
    ) {
      res.status(400).json({
        error:
          'Applicant photo must be a valid PNG, JPG, or WEBP image.',
      });

      return;
    }

    // -------------------------------------------------
    // Digital signature validation
    // -------------------------------------------------

    if (
      !signatureFile ||
      !IMAGE_MIMES.has(
        signatureFile.mimetype
      ) ||
      !matchesMagicBytes(
        signatureFile.buffer,
        signatureFile.mimetype
      )
    ) {
      res.status(400).json({
        error:
          'Please provide a valid digital signature (PNG, JPG, or WEBP).',
      });

      return;
    }

    // -------------------------------------------------
    // Worker storage availability
    // -------------------------------------------------

    if (
      isWorkerRuntime() &&
      !isCloudinaryConfigured()
    ) {
      res.status(503).json({
        error:
          'Application file storage is temporarily unavailable. Please try again later.',
      });

      return;
    }

    // -------------------------------------------------
    // Application folder
    // -------------------------------------------------

    const applicationFolder =
      createCareerApplicationFolder(
        fullName
      );

    // -------------------------------------------------
    // Resume upload
    // -------------------------------------------------

    const uploadedResume =
      await uploadBufferToStorage({
        buffer: resumeFile.buffer,
        mimeType: resumeFile.mimetype,
        folder: 'resumes',
        applicationFolder,
        resourceType: 'raw',
      });

    // -------------------------------------------------
    // Optional applicant photo upload
    // -------------------------------------------------

    let photoUrl = '';

    if (photoFile) {
      const uploadedPhoto =
        await uploadBufferToStorage({
          buffer: photoFile.buffer,
          mimeType: photoFile.mimetype,
          folder: 'photos',
          applicationFolder,
          resourceType: 'image',
        });

      photoUrl = uploadedPhoto.url;
    }

    // -------------------------------------------------
    // Digital signature upload
    // -------------------------------------------------

    const uploadedSignature =
      await uploadBufferToStorage({
        buffer: signatureFile.buffer,
        mimeType: signatureFile.mimetype,
        folder: 'signatures',
        applicationFolder,
        resourceType: 'image',
      });

    // -------------------------------------------------
    // Sanitize resume filename
    // -------------------------------------------------

    const safeResumeName =
      sanitizeString(
        path.basename(
          resumeFile.originalname
        ),
        160
      ) || 'resume.pdf';

    // -------------------------------------------------
    // Save application to database
    // -------------------------------------------------

    const application =
      await createApplication({
        jobId: matchedJob?.id || 'general',
        jobTitle,

        fullName,
        email,
        phone,

        linkedinUrl,
        portfolioUrl,

        resumeUrl: uploadedResume.url,
        resumeName: safeResumeName,

        photoUrl,

        signatureUrl: uploadedSignature.url,

        coverNote,

        storageProvider:
          uploadedResume.provider,
      });

    // -------------------------------------------------
    // Send confirmation email
    // -------------------------------------------------

    let emailSent = false;

    try {
      emailSent =
        await sendApplicationReplyEmail({
          to: application.email,
          fullName: application.fullName,
          jobTitle: application.jobTitle,
        });

    } catch (emailError) {
      // Application is already saved.
      // Email failure must not trigger another submission.

      console.error(
        '[QUBINEX] Application confirmation email failed:',
        emailError instanceof Error
          ? emailError.name
          : 'Unknown error'
      );
    }

    // -------------------------------------------------
    // Successful submission
    // -------------------------------------------------

    res.status(201).json({
      application: {
        id: application.id,
        jobTitle: application.jobTitle,
        storageProvider:
          application.storageProvider,
        createdAt: application.createdAt,
        emailSent,
      },
    });

  } catch (error) {
    console.error(
      '[QUBINEX] Application submission error:',
      error instanceof Error
        ? error.name
        : 'Unknown error'
    );

    const uploadFailed =
      error instanceof Error &&
      /Cloudinary|storage|fetch failed|timeout/i.test(
        error.message
      );

    res.status(
      uploadFailed ? 502 : 500
    ).json({
      error: uploadFailed
        ? 'Application file upload failed. Your application was not submitted. Please try again.'
        : 'Could not submit application. Please try again.',
    });
  }
}