import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type PointerEvent,
} from 'react';

import { createPortal } from 'react-dom';

import {
  ApiError,
  sendApplicationOtp,
  submitApplication,
  verifyApplicationOtp,
} from '../lib/api';

import { useAppDispatch } from '../store/hooks';
import { addToast } from '../store/slices/toastSlice';
import type { JobItem } from '../types';

// =====================================================
// TYPES & CONSTANTS
// =====================================================

interface CareerApplyModalProps {
  job: JobItem;
  onClose: () => void;
}

type Operation =
  | 'sending'
  | 'verifying'
  | 'submitting'
  | null;

type SuccessInfo = Awaited<
  ReturnType<typeof submitApplication>
>;

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const DEPARTMENT_LABELS: Record<string, string> = {
  frontend: 'Frontend Development',
  backend: 'Backend Development',
  'full-stack': 'Full-Stack Development',
  mobile: 'Mobile App Development',
  'ai-data': 'AI & Data Science',
  design: 'UI/UX Design',
  qa: 'Software Testing & QA',
  security: 'Cybersecurity',
  cloud: 'Cloud & DevOps',
  'business-development': 'Business Development',
  hr: 'Human Resources',

  // Legacy department compatibility
  engineering: 'Software Development',
  internship: 'Internships',
};

const RESUME_EXTENSIONS = ['pdf', 'doc', 'docx'];

const IMAGE_EXTENSIONS = [
  'png',
  'jpg',
  'jpeg',
  'webp',
];

const RESUME_ACCEPT =
  '.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const IMAGE_ACCEPT =
  'image/png,image/jpeg,image/webp';

const INPUT_CLASS =
  'w-full rounded-lg bg-light-surface-container-lowest text-light-on-surface font-body text-sm border border-light-outline-variant focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/10 disabled:opacity-60';

const LABEL_CLASS =
  'font-label text-[13px] font-medium text-light-on-surface';

const PRIMARY_BUTTON =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-light-primary text-light-on-primary font-label text-sm hover:bg-light-primary-container transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

const SECONDARY_BUTTON =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-sm hover:border-light-primary hover:text-light-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

// =====================================================
// HELPERS
// =====================================================

function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    value.trim()
  );
}

function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());

    return (
      url.protocol === 'http:' ||
      url.protocol === 'https:'
    );
  } catch {
    return false;
  }
}

function validateFile(
  file: File,
  extensions: string[],
  label: string
): string | null {
  if (file.size === 0) {
    return `${label} cannot be empty.`;
  }

  if (file.size > MAX_FILE_SIZE) {
    return `${label} must be 5 MB or smaller.`;
  }

  const extension =
    file.name.split('.').pop()?.toLowerCase() || '';

  if (!extensions.includes(extension)) {
    return `Invalid ${label.toLowerCase()} format. Allowed: ${extensions.join(', ').toUpperCase()}.`;
  }

  return null;
}

// =====================================================
// REUSABLE JOB DETAIL
// =====================================================

function JobDetail({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value?: string | number;
}) {
  if (value === undefined || value === '') {
    return null;
  }

  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <span
        className="w-9 h-9 rounded-lg bg-light-primary/10 text-light-primary inline-flex items-center justify-center shrink-0"
      >
        <span
          className="material-symbols-outlined text-[19px]"
          aria-hidden="true"
        >
          {icon}
        </span>
      </span>

      <div className="min-w-0 flex flex-col gap-0.5">
        <span className="font-label text-[10px] uppercase tracking-wide text-light-on-surface-variant">
          {label}
        </span>

        <span className="font-body text-[13px] font-semibold text-light-on-surface break-words">
          {value}
        </span>
      </div>
    </div>
  );
}

// =====================================================
// REUSABLE FILE UPLOAD
// =====================================================

interface FileUploadProps {
  label: string;
  icon: string;
  description: string;
  accept: string;
  file: File | null;
  preview?: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
}

function FileUpload({
  label,
  icon,
  description,
  accept,
  file,
  preview,
  onChange,
  onRemove,
}: FileUploadProps) {
  return (
    <div className="flex flex-col gap-2 min-w-0">
      <span className={LABEL_CLASS}>
        {label}
      </span>

      <label className="relative flex items-center justify-center gap-3 min-h-28 p-4 rounded-xl border border-dashed border-light-outline bg-light-surface-container-low/60 hover:border-light-primary hover:bg-light-primary/5 focus-within:ring-2 focus-within:ring-light-primary transition-all cursor-pointer">
        {preview ? (
          <img
            src={preview}
            alt={`${label} preview`}
            className="w-16 h-16 object-contain rounded-lg border border-light-outline-variant bg-white shrink-0"
          />
        ) : (
          <span
            className="material-symbols-outlined text-[30px] text-light-primary shrink-0"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}

        <div className="flex flex-col gap-1 min-w-0">
          <span className="font-label text-[13px] text-light-on-surface break-all">
            {file ? file.name : 'Choose File'}
          </span>

          <span className="font-body text-xs text-light-on-surface-variant">
            {file
              ? formatFileSize(file.size)
              : description}
          </span>
        </div>

        <input
          type="file"
          accept={accept}
          aria-label={label}
          onChange={onChange}
          className="sr-only"
        />
      </label>

      {file && (
        <button
          type="button"
          onClick={onRemove}
          className="self-end inline-flex items-center gap-1 text-xs font-label text-light-error hover:underline cursor-pointer"
        >
          <span
            className="material-symbols-outlined text-[15px]"
            aria-hidden="true"
          >
            delete
          </span>

          Remove File
        </button>
      )}
    </div>
  );
}

// =====================================================
// CAREER APPLICATION MODAL
// =====================================================

export function CareerApplyModal({
  job,
  onClose,
}: CareerApplyModalProps) {
  const dispatch = useAppDispatch();

  // ===================================================
  // PERSONAL DETAILS
  // ===================================================

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');

  // ===================================================
  // EMAIL VERIFICATION
  // ===================================================

  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [otpExpiresAt, setOtpExpiresAt] = useState(0);

  const [emailVerified, setEmailVerified] =
    useState(false);

  const [
    emailVerificationToken,
    setEmailVerificationToken,
  ] = useState('');

  const [
    verificationExpiresAt,
    setVerificationExpiresAt,
  ] = useState(0);

  const [otpError, setOtpError] = useState('');
  const [otpNotice, setOtpNotice] = useState('');

  const otpInputRef =
    useRef<HTMLInputElement>(null);

  // ===================================================
  // UPLOADED DOCUMENTS
  // ===================================================

  const [resumeFile, setResumeFile] =
    useState<File | null>(null);

  const [photoFile, setPhotoFile] =
    useState<File | null>(null);

  const [photoPreview, setPhotoPreview] =
    useState('');

  const [signatureMode, setSignatureMode] =
    useState<'draw' | 'upload'>('draw');

  const [hasDrawnSignature, setHasDrawnSignature] =
    useState(false);

  const [
    signatureUploadFile,
    setSignatureUploadFile,
  ] = useState<File | null>(null);

  const [
    signatureUploadPreview,
    setSignatureUploadPreview,
  ] = useState('');

  // ===================================================
  // UI STATE
  // ===================================================

  const [operation, setOperation] =
    useState<Operation>(null);

  const operationRef = useRef<Operation>(null);

  const [error, setError] = useState('');

  const [successInfo, setSuccessInfo] =
    useState<SuccessInfo | null>(null);

  const modalRef =
    useRef<HTMLDivElement | null>(null);

  const canvasRef =
    useRef<HTMLCanvasElement | null>(null);

  const drawingRef = useRef(false);

  const busy = operation !== null;

  const otpSending = operation === 'sending';

  const otpVerifying = operation === 'verifying';

  const submitting = operation === 'submitting';

  const isClosed = job.vacancies === 0;

  const isInternship =
    job.employmentType.trim().toLowerCase() ===
      'internship' ||
    job.department === 'internship';

  const departmentLabel =
    DEPARTMENT_LABELS[job.department] ??
    job.department;

  const employmentLabel = isInternship
    ? 'Internship'
    : job.employmentType;

  // ===================================================
  // PREVENT CONCURRENT REQUESTS
  // ===================================================

  const startOperation = (
    next: Exclude<Operation, null>
  ): boolean => {
    if (operationRef.current !== null) {
      return false;
    }

    operationRef.current = next;
    setOperation(next);

    return true;
  };

  const finishOperation = () => {
    operationRef.current = null;
    setOperation(null);
  };

  // ===================================================
  // OTP COUNTDOWN
  // ===================================================

  useEffect(() => {
    if (otpCooldown <= 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      setOtpCooldown((previous) =>
        Math.max(0, previous - 1)
      );
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [otpCooldown]);

  // OTP expires before verification
  useEffect(() => {
    if (
      !otpSent ||
      emailVerified ||
      !otpExpiresAt
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      setOtpSent(false);
      setOtpCode('');
      setOtpNotice('');
      setOtpExpiresAt(0);

      setOtpError(
        'Verification code expired. Please request a new OTP.'
      );
    }, Math.max(0, otpExpiresAt - Date.now()));

    return () => window.clearTimeout(timer);
  }, [otpSent, emailVerified, otpExpiresAt]);

  // Verified email token expiry
  useEffect(() => {
    if (
      !emailVerified ||
      !verificationExpiresAt ||
      successInfo
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      setEmailVerified(false);
      setEmailVerificationToken('');
      setVerificationExpiresAt(0);
      setOtpSent(false);
      setOtpCode('');
      setOtpNotice('');

      setOtpError(
        'Email verification expired. Please verify your email again.'
      );
    }, Math.max(
      0,
      verificationExpiresAt - Date.now()
    ));

    return () => window.clearTimeout(timer);
  }, [
    emailVerified,
    verificationExpiresAt,
    successInfo,
  ]);

  // ===================================================
  // MODAL ACCESSIBILITY & SCROLL LOCK
  // ===================================================

  useEffect(() => {
    const previousOverflow =
      document.body.style.overflow;

    const previousFocus =
      document.activeElement as HTMLElement | null;

    document.body.style.overflow = 'hidden';

    modalRef.current?.focus();

    return () => {
      document.body.style.overflow =
        previousOverflow;

      previousFocus?.focus();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'Escape' &&
        operationRef.current === null
      ) {
        onClose();
        return;
      }

      if (e.key !== 'Tab') {
        return;
      }

      const modal = modalRef.current;

      if (!modal) {
        return;
      }

      const focusable = Array.from(
        modal.querySelectorAll<HTMLElement>(
          'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), a[href], [tabindex="0"]'
        )
      ).filter(
        (element) =>
          !element.matches(':disabled') &&
          element.getClientRects().length > 0
      );

      if (focusable.length === 0) {
        e.preventDefault();
        modal.focus();
        return;
      }

      const first = focusable[0];

      const last =
        focusable[focusable.length - 1];

      if (
        e.shiftKey &&
        (
          document.activeElement === first ||
          document.activeElement === modal ||
          !modal.contains(document.activeElement)
        )
      ) {
        e.preventDefault();
        last.focus();
      } else if (
        !e.shiftKey &&
        (
          document.activeElement === last ||
          !modal.contains(document.activeElement)
        )
      ) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener(
      'keydown',
      onKeyDown
    );

    return () => {
      document.removeEventListener(
        'keydown',
        onKeyDown
      );
    };
  }, [onClose]);

  // Release uploaded image previews
  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  useEffect(() => {
    return () => {
      if (signatureUploadPreview) {
        URL.revokeObjectURL(
          signatureUploadPreview
        );
      }
    };
  }, [signatureUploadPreview]);

  useEffect(() => {
    if (
      otpSent &&
      !busy &&
      !emailVerified
    ) {
      otpInputRef.current?.focus();
    }
  }, [otpSent, busy, emailVerified]);

  // ===================================================
  // RESET EMAIL VERIFICATION
  // ===================================================

  const resetEmailVerification = () => {
    setEmailVerified(false);
    setEmailVerificationToken('');
    setVerificationExpiresAt(0);
    setOtpExpiresAt(0);
    setOtpSent(false);
    setOtpCode('');
    setOtpError('');
    setOtpNotice('');
  };

  // ===================================================
  // SEND EMAIL OTP
  // ===================================================

  const handleSendOtp = async () => {
    if (
      busy ||
      otpCooldown > 0 ||
      emailVerified ||
      isClosed
    ) {
      return;
    }

    const normalizedEmail =
      email.trim().toLowerCase();

    if (!isValidEmail(normalizedEmail)) {
      const message =
        'Please enter a valid email address.';

      setOtpError(message);

      dispatch(
        addToast({
          type: 'warning',
          title: 'Invalid Email',
          message,
        })
      );

      return;
    }

    if (!startOperation('sending')) {
      return;
    }

    setOtpError('');
    setOtpNotice('');

    try {
      const response =
        await sendApplicationOtp(
          normalizedEmail
        );

      if (!response.ok) {
        throw new Error(
          response.message ||
          'Unable to send verification code.'
        );
      }

      setEmail(normalizedEmail);
      setOtpSent(true);
      setOtpCode('');
      setOtpCooldown(45);

      const expiresInSeconds =
        response.expiresInSeconds > 0
          ? response.expiresInSeconds
          : 600;

      setOtpExpiresAt(
        Date.now() + expiresInSeconds * 1000
      );

      const message =
        response.message ||
        'Check your inbox or spam folder.';

      setOtpNotice(message);

      dispatch(
        addToast({
          type: 'info',
          title: 'Verification Code Sent',
          message,
        })
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to send verification code.';

      setOtpError(message);

      if (
        err instanceof ApiError &&
        typeof err.data?.retryAfterSeconds ===
          'number' &&
        err.data.retryAfterSeconds > 0
      ) {
        setOtpCooldown(
          Math.ceil(err.data.retryAfterSeconds)
        );
      }

      dispatch(
        addToast({
          type: 'error',
          title: 'OTP Send Failed',
          message,
        })
      );
    } finally {
      finishOperation();
    }
  };

  // ===================================================
  // VERIFY EMAIL OTP
  // ===================================================

  const handleVerifyOtp = async () => {
    if (busy || !otpSent || isClosed) {
      return;
    }

    const normalizedEmail =
      email.trim().toLowerCase();

    const cleanedOtp =
      otpCode.replace(/\D/g, '').slice(0, 6);

    if (cleanedOtp.length !== 6) {
      setOtpError(
        'Enter the six-digit verification code.'
      );

      return;
    }

    if (otpExpiresAt <= Date.now()) {
      setOtpSent(false);

      setOtpError(
        'OTP expired. Please request a new code.'
      );

      return;
    }

    if (!startOperation('verifying')) {
      return;
    }

    setOtpError('');

    try {
      const response =
        await verifyApplicationOtp(
          normalizedEmail,
          cleanedOtp
        );

      if (
        !response.ok ||
        !response.emailVerificationToken ||
        response.expiresAt <= Date.now() ||
        response.email.trim().toLowerCase() !==
          normalizedEmail
      ) {
        throw new Error(
          'Invalid verification response. Please try again.'
        );
      }

      setEmailVerified(true);

      setEmailVerificationToken(
        response.emailVerificationToken
      );

      setVerificationExpiresAt(
        response.expiresAt
      );

      setEmail(response.email);
      setOtpSent(false);
      setOtpCode('');
      setOtpNotice('');
      setOtpExpiresAt(0);
      setError('');

      dispatch(
        addToast({
          type: 'success',
          title: 'Email Verified',
          message:
            'Your email address has been verified successfully.',
        })
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Email verification failed.';

      setOtpError(message);

      dispatch(
        addToast({
          type: 'error',
          title: 'Verification Failed',
          message,
        })
      );
    } finally {
      finishOperation();
    }
  };

  // ===================================================
  // FILE VALIDATION & UPLOAD SELECTION
  // ===================================================

  const handleResumeChange = (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    e.target.value = '';

    if (!file || busy) {
      return;
    }

    const validationError = validateFile(
      file,
      RESUME_EXTENSIONS,
      'Resume'
    );

    if (validationError) {
      setError(validationError);
      return;
    }

    setResumeFile(file);
    setError('');
  };

  const handlePhotoChange = (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    e.target.value = '';

    if (!file || busy) {
      return;
    }

    const validationError = validateFile(
      file,
      IMAGE_EXTENSIONS,
      'Applicant photo'
    );

    if (validationError) {
      setError(validationError);
      return;
    }

    setPhotoFile(file);
    setPhotoPreview(
      URL.createObjectURL(file)
    );

    setError('');
  };

  const handleSignatureFileChange = (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    e.target.value = '';

    if (!file || busy) {
      return;
    }

    const validationError = validateFile(
      file,
      IMAGE_EXTENSIONS,
      'Signature image'
    );

    if (validationError) {
      setError(validationError);
      return;
    }

    setSignatureUploadFile(file);

    setSignatureUploadPreview(
      URL.createObjectURL(file)
    );

    setError('');
  };

  // ===================================================
  // DIGITAL SIGNATURE CANVAS
  // ===================================================

  const initCanvasContext = () => {
    const canvas = canvasRef.current;

    if (!canvas) return null;

    const ctx = canvas.getContext('2d');

    if (!ctx) return null;

    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#061438';

    return ctx;
  };

  const getCanvasPoint = (
    e: PointerEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return { x: 0, y: 0 };
    }

    const rect =
      canvas.getBoundingClientRect();

    return {
      x:
        (e.clientX - rect.left) *
        (canvas.width / rect.width),

      y:
        (e.clientY - rect.top) *
        (canvas.height / rect.height),
    };
  };

  const handlePointerDown = (
    e: PointerEvent<HTMLCanvasElement>
  ) => {
    if (busy || !e.isPrimary) return;

    if (e.pointerType === 'mouse' && e.button !== 0) {
      return;
    }

    const ctx = initCanvasContext();

    if (!ctx) return;

    e.currentTarget.setPointerCapture(
      e.pointerId
    );

    const point = getCanvasPoint(e);

    drawingRef.current = true;

    ctx.beginPath();

    ctx.moveTo(point.x, point.y);
  };

  const handlePointerMove = (
    e: PointerEvent<HTMLCanvasElement>
  ) => {
    if (
      busy ||
      !drawingRef.current ||
      !e.isPrimary
    ) {
      return;
    }

    const ctx = initCanvasContext();

    if (!ctx) return;

    const point = getCanvasPoint(e);

    ctx.lineTo(point.x, point.y);
    ctx.stroke();

    if (!hasDrawnSignature) {
      setHasDrawnSignature(true);
    }
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const clearCanvas = () => {
    if (busy) return;

    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    ctx.clearRect(
      0,
      0,
      canvas.width,
      canvas.height
    );

    drawingRef.current = false;
    setHasDrawnSignature(false);
  };

  const exportCanvasBlob =
    (): Promise<Blob | null> => {
      return new Promise((resolve) => {
        const canvas = canvasRef.current;

        if (!canvas) {
          resolve(null);
          return;
        }

        const exportCanvas =
          document.createElement('canvas');

        exportCanvas.width = canvas.width;
        exportCanvas.height = canvas.height;

        const ctx =
          exportCanvas.getContext('2d');

        if (!ctx) {
          resolve(null);
          return;
        }

        // Export signature on a white background
        ctx.fillStyle = '#FFFFFF';

        ctx.fillRect(
          0,
          0,
          exportCanvas.width,
          exportCanvas.height
        );

        ctx.drawImage(canvas, 0, 0);

        exportCanvas.toBlob(
          (blob) => resolve(blob),
          'image/png'
        );
      });
    };

  // ===================================================
  // SUBMIT APPLICATION
  // ===================================================

  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (busy || successInfo) {
      return;
    }

    setError('');

    const fail = (message: string) => {
      setError(message);

      dispatch(
        addToast({
          type: 'warning',
          title: 'Check Application',
          message,
        })
      );
    };

    if (isClosed) {
      return fail(
        'Applications for this position are closed.'
      );
    }

    if (
      !fullName.trim() ||
      !phone.trim() ||
      !isValidEmail(email)
    ) {
      return fail(
        'Enter your full name, valid email and phone number.'
      );
    }

    if (!isValidUrl(linkedinUrl)) {
      return fail(
        'Enter a valid LinkedIn profile URL.'
      );
    }

    if (
      portfolioUrl.trim() &&
      !isValidUrl(portfolioUrl)
    ) {
      return fail(
        'Enter a valid portfolio or GitHub URL.'
      );
    }

    if (
      !emailVerified ||
      !emailVerificationToken ||
      verificationExpiresAt <= Date.now()
    ) {
      resetEmailVerification();

      return fail(
        'Verify your email with an OTP before submitting.'
      );
    }

    if (!resumeFile) {
      return fail(
        'Please upload your resume.'
      );
    }

    if (
      signatureMode === 'draw' &&
      !hasDrawnSignature
    ) {
      return fail(
        'Please draw your digital signature.'
      );
    }

    if (
      signatureMode === 'upload' &&
      !signatureUploadFile
    ) {
      return fail(
        'Please upload your signature image.'
      );
    }

    // Lock before asynchronous signature export
    if (!startOperation('submitting')) {
      return;
    }

    try {
      let signatureBlob: Blob | File | null;

      if (signatureMode === 'draw') {
        signatureBlob =
          await exportCanvasBlob();
      } else {
        signatureBlob =
          signatureUploadFile;
      }

      if (!signatureBlob) {
        throw new Error(
          'Unable to prepare your digital signature.'
        );
      }

      if (
        verificationExpiresAt <= Date.now()
      ) {
        resetEmailVerification();

        throw new Error(
          'Email verification expired. Please verify again.'
        );
      }

      // Preserve existing backend API contract
      const formData = new FormData();

      formData.append('jobId', job.id);

      formData.append('jobTitle', job.title);

      formData.append(
        'fullName',
        fullName.trim()
      );

      formData.append(
        'email',
        email.trim().toLowerCase()
      );

      formData.append(
        'emailVerificationToken',
        emailVerificationToken
      );

      formData.append(
        'phone',
        phone.trim()
      );

      formData.append(
        'linkedinUrl',
        linkedinUrl.trim()
      );

      formData.append(
        'portfolioUrl',
        portfolioUrl.trim()
      );

      formData.append(
        'coverNote',
        coverNote.trim()
      );

      formData.append(
        'resume',
        resumeFile
      );

      if (photoFile) {
        formData.append(
          'photo',
          photoFile
        );
      }

      if (signatureBlob instanceof File) {
        formData.append(
          'signature',
          signatureBlob
        );
      } else {
        formData.append(
          'signature',
          signatureBlob,
          'signature.png'
        );
      }

      const result =
        await submitApplication(formData);

      setSuccessInfo(result);

      dispatch(
        addToast({
          type: 'success',
          title: 'Application Submitted',
          message: result.emailSent
            ? 'Your application has been received and confirmed by email.'
            : 'Your application has been received successfully.',
        })
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Application submission failed.';

      setError(message);

      dispatch(
        addToast({
          type: 'error',
          title: 'Submission Failed',
          message,
        })
      );
    } finally {
      finishOperation();
    }
  };

  const close = () => {
    if (operationRef.current === null) {
      onClose();
    }
  };

  // ===================================================
  // MODAL UI
  // ===================================================

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-brand-navy/65 backdrop-blur-sm"
      onClick={close}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="apply-modal-title"
        aria-busy={busy}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[92dvh] overflow-y-auto rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant shadow-2xl outline-none"
      >
        {/* Modal Header */}

        <header className="sticky top-0 z-20 px-5 sm:px-7 py-5 bg-light-surface-container-lowest border-b border-light-outline-variant">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <div className="hidden sm:flex w-11 h-11 rounded-xl bg-light-primary/10 text-light-primary items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-[24px]"
                  aria-hidden="true"
                >
                  work
                </span>
              </div>

              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-label text-xs text-light-primary font-semibold">
                  QUBINEX Technologies · Careers
                </span>

                <h2
                  id="apply-modal-title"
                  className="font-headline text-[19px] sm:text-[22px] font-semibold leading-snug text-brand-navy"
                >
                  Apply for {job.title}
                </h2>

                <span className="font-body text-xs text-light-on-surface-variant">
                  {departmentLabel}
                </span>
              </div>
            </div>

            <button
              type="button"
              aria-label="Close application"
              disabled={busy}
              onClick={close}
              className="w-9 h-9 rounded-lg border border-light-outline-variant inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-primary hover:border-light-primary cursor-pointer disabled:opacity-50 shrink-0"
            >
              <span
                className="material-symbols-outlined text-[20px]"
                aria-hidden="true"
              >
                close
              </span>
            </button>
          </div>
        </header>

        <div className="p-5 sm:p-7">

          {/* Successful Application */}

          {successInfo ? (
            <div
              role="status"
              className="py-8 flex flex-col items-center text-center gap-4"
            >
              <div className="w-20 h-20 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <span
                  className="material-symbols-outlined text-[42px]"
                  aria-hidden="true"
                >
                  check_circle
                </span>
              </div>

              <h3 className="font-headline text-xl font-semibold text-brand-navy">
                Application Submitted Successfully
              </h3>

              <p className="font-body text-sm leading-relaxed text-light-on-surface-variant max-w-md">
                Thank you for applying for{' '}
                <strong className="text-light-on-surface">
                  {successInfo.jobTitle}
                </strong>
                . Our hiring team will review your
                application and contact you regarding
                the next steps.
              </p>

              <div className="w-full max-w-md p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 text-sm">
                {successInfo.emailSent
                  ? 'A confirmation email has been sent to your registered email address.'
                  : 'Your application has been saved. However, the confirmation email could not be sent.'}
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-xs text-light-on-surface-variant">
                  Application Reference
                </span>

                <span className="font-mono text-xs text-light-primary break-all">
                  {successInfo.id}
                </span>
              </div>

              <button
                type="button"
                onClick={close}
                className={PRIMARY_BUTTON}
              >
                Back to Careers

                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </button>
            </div>
          ) : isClosed ? (

            /* Closed Position */

            <div className="py-8 flex flex-col items-center text-center gap-4">
              <span
                className="material-symbols-outlined text-[42px] text-amber-500"
                aria-hidden="true"
              >
                event_busy
              </span>

              <h3 className="font-title text-lg text-brand-navy">
                Applications Closed
              </h3>

              <p className="text-sm text-light-on-surface-variant max-w-md">
                Applications are no longer being accepted
                for this position. Please explore our
                other career opportunities.
              </p>

              <button
                type="button"
                onClick={close}
                className={PRIMARY_BUTTON}
              >
                Explore Other Roles
              </button>
            </div>
          ) : (
            <form
              noValidate
              onSubmit={handleSubmit}
              className="flex flex-col gap-6"
            >

              {/* Job Information */}

              <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-low/70 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <h3 className="font-label text-sm font-semibold text-brand-navy">
                    Position Details
                  </h3>

                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-label text-[11px] font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Applications Open
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  <JobDetail
                    icon="groups"
                    label="Department"
                    value={departmentLabel}
                  />

                  <JobDetail
                    icon="work"
                    label="Employment Type"
                    value={employmentLabel}
                  />

                  <JobDetail
                    icon="computer"
                    label="Work Mode"
                    value={job.workMode}
                  />

                  <JobDetail
                    icon="location_on"
                    label="Location"
                    value={job.location}
                  />

                  <JobDetail
                    icon="schedule"
                    label="Work Schedule"
                    value={job.schedule}
                  />

                  <JobDetail
                    icon="calendar_month"
                    label="Duration"
                    value={job.duration}
                  />

                  {isInternship && (
                    <JobDetail
                      icon="payments"
                      label="Stipend"
                      value={job.stipendType}
                    />
                  )}

                  <JobDetail
                    icon="person_add"
                    label="Available Positions"
                    value={job.vacancies}
                  />

                </div>

                {(job.summary || job.requirements) && (
                  <div className="mt-4 pt-4 border-t border-light-outline-variant flex flex-col gap-3">
                    {job.summary && (
                      <div>
                        <h4 className="font-label text-xs font-semibold text-brand-navy mb-1">
                          About the Role
                        </h4>

                        <p className="font-body text-[13px] leading-relaxed text-light-on-surface-variant whitespace-pre-line">
                          {job.summary}
                        </p>
                      </div>
                    )}

                    {job.requirements && (
                      <div>
                        <h4 className="font-label text-xs font-semibold text-brand-navy mb-1">
                          Key Requirements
                        </h4>

                        <p className="font-body text-[13px] leading-relaxed text-light-on-surface-variant whitespace-pre-line">
                          {job.requirements}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </section>

              <fieldset
                disabled={busy}
                className="min-w-0 flex flex-col gap-6 border-0 p-0"
              >

                {/* Personal Information */}

                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-light-outline-variant">
                    <span
                      className="material-symbols-outlined text-light-primary text-[20px]"
                      aria-hidden="true"
                    >
                      person
                    </span>

                    <h3 className="font-title text-base font-semibold text-brand-navy">
                      Personal Information
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <label className="flex flex-col gap-1.5">
                      <span className={LABEL_CLASS}>
                        Full Name *
                      </span>

                      <input
                        type="text"
                        autoComplete="name"
                        required
                        value={fullName}
                        onChange={(e) =>
                          setFullName(e.target.value)
                        }
                        placeholder="Enter your full name"
                        className={INPUT_CLASS}
                      />
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className={LABEL_CLASS}>
                        Phone Number *
                      </span>

                      <input
                        type="tel"
                        autoComplete="tel"
                        required
                        value={phone}
                        onChange={(e) =>
                          setPhone(e.target.value)
                        }
                        placeholder="+91 XXXXX XXXXX"
                        className={INPUT_CLASS}
                      />
                    </label>

                  </div>

                  {/* Email Verification */}

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="career-email"
                        className={LABEL_CLASS}
                      >
                        Email Address *
                      </label>

                      {emailVerified && (
                        <span className="inline-flex items-center gap-1 rounded-full px-2 py-1 bg-emerald-50 text-emerald-700 text-[11px] font-medium">
                          <span
                            className="material-symbols-outlined text-[15px]"
                            aria-hidden="true"
                          >
                            verified
                          </span>

                          Verified
                        </span>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <input
                        id="career-email"
                        type="email"
                        autoComplete="email"
                        required
                        disabled={emailVerified}
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);

                          resetEmailVerification();
                        }}
                        placeholder="you@example.com"
                        className={`${INPUT_CLASS} flex-1 min-w-0`}
                      />

                      {emailVerified ? (
                        <button
                          type="button"
                          onClick={
                            resetEmailVerification
                          }
                          className={`${SECONDARY_BUTTON} shrink-0`}
                        >
                          Change
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={
                            busy ||
                            otpCooldown > 0 ||
                            !isValidEmail(email)
                          }
                          onClick={handleSendOtp}
                          className={`${PRIMARY_BUTTON} shrink-0 whitespace-nowrap`}
                        >
                          {otpSending
                            ? 'Sending...'
                            : otpCooldown > 0
                            ? `Resend (${otpCooldown}s)`
                            : otpSent
                            ? 'Resend OTP'
                            : 'Send OTP'}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* OTP Verification Card */}

                  {(otpSent ||
                    otpSending ||
                    otpError) &&
                    !emailVerified && (
                      <div className="p-4 sm:p-5 rounded-xl border border-blue-200 bg-blue-50/60 flex flex-col gap-3">
                        <div className="flex gap-3 items-start">
                          <div className="w-10 h-10 rounded-xl bg-blue-100 text-light-primary flex items-center justify-center shrink-0">
                            <span
                              className="material-symbols-outlined text-[22px]"
                              aria-hidden="true"
                            >
                              mail_lock
                            </span>
                          </div>

                          <div className="flex flex-col gap-1 min-w-0">
                            <h4 className="font-title text-sm font-semibold text-brand-navy">
                              Verify Your Email
                            </h4>

                            <p
                              aria-live="polite"
                              className="font-body text-xs text-light-on-surface-variant break-words"
                            >
                              {otpSending
                                ? 'Sending your verification code...'
                                : otpNotice ||
                                  'Request a six-digit verification code to continue.'}
                            </p>

                            {otpSent && (
                              <span className="font-label text-xs text-light-primary break-all">
                                {email}
                              </span>
                            )}
                          </div>
                        </div>

                        {otpSent && (
                          <div className="flex flex-col sm:flex-row gap-3">
                            <input
                              ref={otpInputRef}
                              type="text"
                              inputMode="numeric"
                              autoComplete="one-time-code"
                              maxLength={6}
                              aria-label="Six-digit verification code"
                              value={otpCode}
                              onChange={(e) => {
                                setOtpCode(
                                  e.target.value
                                    .replace(/\D/g, '')
                                    .slice(0, 6)
                                );
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  void handleVerifyOtp();
                                }
                              }}
                              placeholder="000000"
                              className={`${INPUT_CLASS} flex-1 min-w-0 font-mono text-lg tracking-[0.45em] text-center`}
                            />

                            <button
                              type="button"
                              disabled={
                                busy ||
                                otpCode.length !== 6
                              }
                              onClick={handleVerifyOtp}
                              className={PRIMARY_BUTTON}
                            >
                              <span
                                className="material-symbols-outlined text-[18px]"
                                aria-hidden="true"
                              >
                                verified_user
                              </span>

                              {otpVerifying
                                ? 'Verifying...'
                                : 'Verify Email'}
                            </button>
                          </div>
                        )}

                        {otpError && (
                          <p
                            role="alert"
                            className="font-body text-xs text-light-error"
                          >
                            {otpError}
                          </p>
                        )}

                        {otpSent && (
                          <p className="text-xs text-light-on-surface-variant">
                            Check your inbox and spam folder.
                            {otpCooldown > 0
                              ? ` You can resend the OTP in ${otpCooldown} seconds.`
                              : ' Request a new OTP if needed.'}
                          </p>
                        )}
                      </div>
                    )}

                </section>

                {/* Professional Profiles */}

                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-light-outline-variant">
                    <span
                      className="material-symbols-outlined text-light-primary text-[20px]"
                      aria-hidden="true"
                    >
                      badge
                    </span>

                    <h3 className="font-title text-base font-semibold text-brand-navy">
                      Professional Profiles
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <label className="flex flex-col gap-1.5">
                      <span className={LABEL_CLASS}>
                        LinkedIn Profile *
                      </span>

                      <input
                        type="url"
                        required
                        value={linkedinUrl}
                        onChange={(e) =>
                          setLinkedinUrl(e.target.value)
                        }
                        placeholder="https://linkedin.com/in/username"
                        className={INPUT_CLASS}
                      />
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className={LABEL_CLASS}>
                        Portfolio / GitHub
                      </span>

                      <input
                        type="url"
                        value={portfolioUrl}
                        onChange={(e) =>
                          setPortfolioUrl(e.target.value)
                        }
                        placeholder="https://github.com/username"
                        className={INPUT_CLASS}
                      />
                    </label>

                  </div>
                </section>

                {/* Document Uploads */}

                <section className="flex flex-col gap-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-light-outline-variant">
                    <span
                      className="material-symbols-outlined text-light-primary text-[20px]"
                      aria-hidden="true"
                    >
                      folder_open
                    </span>

                    <h3 className="font-title text-base font-semibold text-brand-navy">
                      Application Documents
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FileUpload
                      label="Resume / CV *"
                      icon="description"
                      description="PDF, DOC, DOCX · Max 5 MB"
                      accept={RESUME_ACCEPT}
                      file={resumeFile}
                      onChange={handleResumeChange}
                      onRemove={() =>
                        setResumeFile(null)
                      }
                    />

                    <FileUpload
                      label="Applicant Photo (Optional)"
                      icon="add_a_photo"
                      description="PNG, JPG, WEBP · Max 5 MB"
                      accept={IMAGE_ACCEPT}
                      file={photoFile}
                      preview={photoPreview}
                      onChange={handlePhotoChange}
                      onRemove={() => {
                        setPhotoFile(null);
                        setPhotoPreview('');
                      }}
                    />
                  </div>
                </section>

                {/* Digital Signature */}

                <section className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-light-outline-variant">
                    <div className="flex items-center gap-2">
                      <span
                        className="material-symbols-outlined text-light-primary text-[20px]"
                        aria-hidden="true"
                      >
                        draw
                      </span>

                      <h3 className="font-title text-base font-semibold text-brand-navy">
                        Digital Signature *
                      </h3>
                    </div>

                    <div className="inline-flex p-1 rounded-lg bg-light-surface-container-low border border-light-outline-variant">

                      <button
                        type="button"
                        aria-pressed={
                          signatureMode === 'draw'
                        }
                        onClick={() => {
                          if (
                            signatureMode !== 'draw'
                          ) {
                            setHasDrawnSignature(false);
                          }

                          setSignatureMode('draw');
                        }}
                        className={`px-3 py-1.5 rounded-md font-label text-xs cursor-pointer transition-colors ${
                          signatureMode === 'draw'
                            ? 'bg-light-primary text-light-on-primary'
                            : 'text-light-on-surface-variant hover:text-light-primary'
                        }`}
                      >
                        Draw Signature
                      </button>

                      <button
                        type="button"
                        aria-pressed={
                          signatureMode === 'upload'
                        }
                        onClick={() => {
                          drawingRef.current = false;
                          setSignatureMode('upload');
                        }}
                        className={`px-3 py-1.5 rounded-md font-label text-xs cursor-pointer transition-colors ${
                          signatureMode === 'upload'
                            ? 'bg-light-primary text-light-on-primary'
                            : 'text-light-on-surface-variant hover:text-light-primary'
                        }`}
                      >
                        Upload Image
                      </button>

                    </div>
                  </div>

                  {signatureMode === 'draw' ? (
                    <div className="flex flex-col gap-2">
                      <div className="relative rounded-xl overflow-hidden border border-dashed border-light-outline bg-light-surface-container-lowest">
                        <canvas
                          ref={canvasRef}
                          width={640}
                          height={180}
                          aria-label="Draw your signature using mouse or touch, or select Upload Image"
                          onPointerDown={
                            handlePointerDown
                          }
                          onPointerMove={
                            handlePointerMove
                          }
                          onPointerUp={
                            handlePointerUp
                          }
                          onPointerCancel={
                            handlePointerUp
                          }
                          onLostPointerCapture={
                            handlePointerUp
                          }
                          className="block w-full h-36 touch-none cursor-crosshair"
                        />

                        {!hasDrawnSignature && (
                          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center gap-2 text-light-on-surface-variant">
                            <span
                              className="material-symbols-outlined text-[25px]"
                              aria-hidden="true"
                            >
                              gesture
                            </span>

                            <span className="text-xs">
                              Sign here using mouse or touch
                            </span>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={clearCanvas}
                        className="self-end inline-flex items-center gap-1 text-xs font-label text-light-primary hover:underline cursor-pointer"
                      >
                        <span
                          className="material-symbols-outlined text-[16px]"
                          aria-hidden="true"
                        >
                          restart_alt
                        </span>

                        Clear Signature
                      </button>
                    </div>
                  ) : (
                    <FileUpload
                      label="Signature Image *"
                      icon="draw"
                      description="PNG, JPG, WEBP · Max 5 MB"
                      accept={IMAGE_ACCEPT}
                      file={signatureUploadFile}
                      preview={signatureUploadPreview}
                      onChange={
                        handleSignatureFileChange
                      }
                      onRemove={() => {
                        setSignatureUploadFile(null);
                        setSignatureUploadPreview('');
                      }}
                    />
                  )}

                  <p className="text-xs leading-relaxed text-light-on-surface-variant">
                    By providing your signature, you
                    confirm that the information submitted
                    in this application is accurate.
                  </p>
                </section>

                {/* Additional Information */}

                <section className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-light-outline-variant">
                    <span
                      className="material-symbols-outlined text-light-primary text-[20px]"
                      aria-hidden="true"
                    >
                      edit_note
                    </span>

                    <h3 className="font-title text-base font-semibold text-brand-navy">
                      Additional Information
                    </h3>
                  </div>

                  <label className="flex flex-col gap-1.5">
                    <span className={LABEL_CLASS}>
                      Cover Note (Optional)
                    </span>

                    <textarea
                      rows={3}
                      value={coverNote}
                      onChange={(e) =>
                        setCoverNote(e.target.value)
                      }
                      placeholder="Tell us about your skills, experience, interests and availability..."
                      className={`${INPUT_CLASS} resize-y`}
                    />
                  </label>
                </section>

              </fieldset>

              {/* Validation Error */}

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-4 rounded-xl border border-red-200 bg-red-50 text-red-700"
                >
                  <span
                    className="material-symbols-outlined text-[20px] shrink-0"
                    aria-hidden="true"
                  >
                    error
                  </span>

                  <p className="font-body text-sm">
                    {error}
                  </p>
                </div>
              )}

              {/* Submission Footer */}

              <footer className="sticky bottom-0 -mx-5 sm:-mx-7 -mb-5 sm:-mb-7 px-5 sm:px-7 py-4 bg-light-surface-container-lowest border-t border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3 z-10">

                <div className="flex items-center gap-2">
                  <span
                    className={`material-symbols-outlined text-[20px] ${
                      emailVerified
                        ? 'text-emerald-600'
                        : 'text-light-on-surface-variant'
                    }`}
                    aria-hidden="true"
                  >
                    {emailVerified
                      ? 'verified_user'
                      : 'lock'}
                  </span>

                  <span className="font-body text-xs text-light-on-surface-variant">
                    {emailVerified
                      ? 'Email verified'
                      : 'Email verification required'}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={close}
                    className={SECONDARY_BUTTON}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={
                      busy ||
                      !emailVerified ||
                      isClosed
                    }
                    className={`${PRIMARY_BUTTON} flex-1 sm:flex-none`}
                  >
                    <span
                      className={`material-symbols-outlined text-[19px] ${
                        submitting
                          ? 'motion-safe:animate-spin'
                          : ''
                      }`}
                      aria-hidden="true"
                    >
                      {submitting
                        ? 'progress_activity'
                        : 'send'}
                    </span>

                    {submitting
                      ? 'Submitting...'
                      : 'Submit Application'}
                  </button>
                </div>
              </footer>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}