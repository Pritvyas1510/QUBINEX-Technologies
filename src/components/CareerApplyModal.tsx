import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { ApiError, sendApplicationOtp, submitApplication, verifyApplicationOtp } from '../lib/api';
import { useAppDispatch } from '../store/hooks';
import { addToast } from '../store/slices/toastSlice';
import type { JobItem } from '../types';

interface CareerApplyModalProps {
  job: JobItem;
  onClose: () => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function CareerApplyModal({ job, onClose }: CareerApplyModalProps) {
  const dispatch = useAppDispatch();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailVerificationToken, setEmailVerificationToken] = useState('');
  const [verificationExpiresAt, setVerificationExpiresAt] = useState(0);
  const [otpError, setOtpError] = useState('');
  const [otpNotice, setOtpNotice] = useState('');
  const otpInputRef = useRef<HTMLInputElement>(null);

  const [phone, setPhone] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');

  const [signatureMode, setSignatureMode] = useState<'draw' | 'upload'>('draw');
  const [hasDrawnSignature, setHasDrawnSignature] = useState(false);
  const [signatureUploadFile, setSignatureUploadFile] = useState<File | null>(null);
  const [signatureUploadPreview, setSignatureUploadPreview] = useState<string>('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successInfo, setSuccessInfo] = useState<{
    id: string;
    jobTitle: string;
    storageProvider: 'cloudinary' | 'local';
    emailSent?: boolean;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = window.setTimeout(() => setOtpCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [otpCooldown]);

  const isEmailFormatValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  useEffect(() => {
    if (!emailVerified || !verificationExpiresAt) return;
    const timer = window.setTimeout(() => {
      setEmailVerified(false); setEmailVerificationToken(''); setOtpSent(false); setOtpCode('');
      setOtpError('Verification expired. Please request a new code.');
    }, Math.max(0, verificationExpiresAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [emailVerified, verificationExpiresAt]);

  const handleSendOtp = async () => {
    if (otpSending || otpVerifying || otpCooldown > 0) return;
    const normalized = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      const msg = 'Please enter a valid email address first.';
      setOtpError(msg);
      dispatch(addToast({ type: 'warning', title: 'Invalid Email', message: msg }));
      return;
    }
    setOtpError('');
    setOtpSending(true);
    try {
      const res = await sendApplicationOtp(normalized);
      setOtpSent(true);
      setOtpCode('');
      setOtpCooldown(45);
      setOtpNotice(res.message || 'Check your inbox and spam folder for the six-digit code.');
      window.setTimeout(() => otpInputRef.current?.focus(), 0);
      dispatch(
        addToast({
          type: 'info',
          title: 'Verification Code Sent',
          message: res.message || 'Check your inbox for the 6-digit OTP code.',
        })
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send verification code.';
      setOtpError(msg);
      if (err instanceof ApiError && typeof err.data?.retryAfterSeconds === 'number') setOtpCooldown(err.data.retryAfterSeconds);
      dispatch(addToast({ type: 'error', title: 'OTP Send Failed', message: msg }));
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otpSending || otpVerifying) return;
    const normalized = email.trim().toLowerCase();
    const cleanedOtp = otpCode.replace(/\D/g, '').slice(0, 6);
    if (cleanedOtp.length !== 6) {
      const msg = 'Please enter the 6-digit numeric verification code.';
      setOtpError(msg);
      dispatch(addToast({ type: 'warning', title: 'Incomplete Code', message: msg }));
      return;
    }
    setOtpError('');
    setOtpVerifying(true);
    try {
      const res = await verifyApplicationOtp(normalized, cleanedOtp);
      setEmailVerified(true);
      setEmailVerificationToken(res.emailVerificationToken);
      setVerificationExpiresAt(res.expiresAt);
      setOtpNotice('');
      setEmail(res.email);
      dispatch(
        addToast({
          type: 'success',
          title: 'Email Verified',
          message: `${res.email} has been verified. You can now submit your application.`,
        })
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Verification failed.';
      setOtpError(msg);
      dispatch(addToast({ type: 'error', title: 'Invalid OTP', message: msg }));
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleResetEmail = () => {
    setEmailVerified(false);
    setEmailVerificationToken('');
    setVerificationExpiresAt(0);
    setOtpNotice('');
    setOtpSent(false);
    setOtpCode('');
    setOtpError('');
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting && !otpSending && !otpVerifying) onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose, submitting, otpSending, otpVerifying]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, []);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);
  useEffect(() => () => {
    if (signatureUploadPreview) URL.revokeObjectURL(signatureUploadPreview);
  }, [signatureUploadPreview]);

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

  const getCanvasPoint = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const ctx = initCanvasContext();
    if (!ctx) return;
    const pt = getCanvasPoint(e);
    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = initCanvasContext();
    if (!ctx) return;
    const pt = getCanvasPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    if (!hasDrawnSignature) setHasDrawnSignature(true);
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawnSignature(false);
  };

  const handleResumeChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Resume file must be 5 MB or smaller.');
      return;
    }
    setError('');
    setResumeFile(file);
  };

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Photo must be 5 MB or smaller.');
      return;
    }
    setError('');
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSignatureFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Signature image must be 5 MB or smaller.');
      return;
    }
    setError('');
    setSignatureUploadFile(file);
    setSignatureUploadPreview(URL.createObjectURL(file));
  };

  const exportCanvasBlob = (): Promise<Blob | null> => {
    return new Promise((resolve) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        resolve(null);
        return;
      }
      // Paint clean white backdrop into exported PNG so dark/light viewers render clearly
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = canvas.width;
      exportCanvas.height = canvas.height;
      const ectx = exportCanvas.getContext('2d');
      if (!ectx) {
        resolve(null);
        return;
      }
      ectx.fillStyle = '#FFFFFF';
      ectx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
      ectx.drawImage(canvas, 0, 0);
      exportCanvas.toBlob((blob) => resolve(blob), 'image/png');
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting || otpSending || otpVerifying) return;
    setError('');
    const fail = (message: string) => {
      setError(message);
      dispatch(addToast({ type: 'warning', title: 'Check Application', message }));
    };
    const validUrl = (value: string) => {
      try { return ['http:', 'https:'].includes(new URL(value.trim()).protocol); } catch { return false; }
    };
    if (!fullName.trim() || !phone.trim() || !isEmailFormatValid) return fail('Enter your full name, valid email and phone number.');
    if (!validUrl(linkedinUrl)) return fail('Enter a valid LinkedIn URL beginning with https://.');
    if (portfolioUrl.trim() && !validUrl(portfolioUrl)) return fail('Enter a valid portfolio URL beginning with https://.');
    if (!emailVerified || !emailVerificationToken || verificationExpiresAt <= Date.now()) {
      handleResetEmail();
      return fail('Verify your email with a new OTP before submitting.');
    }

    if (!emailVerified || !emailVerificationToken) {
      const msg = 'Please verify your email address with the OTP code before submitting.';
      setError(msg);
      dispatch(addToast({ type: 'warning', title: 'Email Verification Required', message: msg }));
      return;
    }

    if (!resumeFile) {
      const msg = 'Please upload your resume (PDF, DOC, or DOCX).';
      setError(msg);
      dispatch(addToast({ type: 'warning', title: 'Resume Required', message: msg }));
      return;
    }

    let signatureBlob: Blob | File | null = null;
    if (signatureMode === 'draw') {
      if (!hasDrawnSignature) {
        const msg = 'Please draw your digital signature inside the signature box.';
        setError(msg);
        dispatch(addToast({ type: 'warning', title: 'Signature Required', message: msg }));
        return;
      }
      signatureBlob = await exportCanvasBlob();
      if (!signatureBlob) {
        setError('Unable to export digital signature. Please try again.');
        return;
      }
    } else {
      if (!signatureUploadFile) {
        const msg = 'Please upload an image of your signature.';
        setError(msg);
        dispatch(addToast({ type: 'warning', title: 'Signature Required', message: msg }));
        return;
      }
      signatureBlob = signatureUploadFile;
    }

    const formData = new FormData();
    formData.append('jobId', job.id);
    formData.append('jobTitle', job.title);
    formData.append('fullName', fullName.trim());
    formData.append('email', email.trim().toLowerCase());
    formData.append('emailVerificationToken', emailVerificationToken);
    formData.append('phone', phone.trim());
    formData.append('linkedinUrl', linkedinUrl.trim());
    formData.append('portfolioUrl', portfolioUrl.trim());
    formData.append('coverNote', coverNote.trim());
    formData.append('resume', resumeFile);
    if (photoFile) {
      formData.append('photo', photoFile);
    }
    if (signatureBlob instanceof File) {
      formData.append('signature', signatureBlob);
    } else {
      formData.append('signature', signatureBlob, 'signature.png');
    }

    setSubmitting(true);
    try {
      const result = await submitApplication(formData);
      setSuccessInfo(result);
      dispatch(
        addToast({
          type: 'success',
          title: 'Application Submitted',
          message: result.emailSent
            ? `Your application for ${result.jobTitle} was received and confirmed by email.`
            : `Your application for ${result.jobTitle} has been received.`,
        })
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Submission failed. Please try again.';
      setError(msg);
      dispatch(addToast({ type: 'error', title: 'Submission Failed', message: msg }));
    } finally {
      setSubmitting(false);
    }
  };

  const busy = submitting || otpSending || otpVerifying;
  const close = () => { if (!busy) onClose(); };
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-brand-navy/65 backdrop-blur-xs"
      onClick={close}
    >
      <div
        className="w-full max-w-3xl max-h-[90dvh] overflow-y-auto rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-xl p-6 lg:p-8 flex flex-col gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-light-outline-variant">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-mono-md text-light-primary">{job.employmentType}</span>
            <h2
              id="apply-modal-title"
              className="font-headline text-headline-md text-light-on-surface text-balance"
            >
              Apply for {job.title}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">{job.location}</p>
          </div>
          <button
            type="button"
            aria-label="Close application modal"
            onClick={close}
            className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {successInfo ? (
          <div className="py-8 flex flex-col items-center text-center gap-4">
            <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-success/10 text-success">
              <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                check_circle
              </span>
            </span>
            <h3 className="font-headline text-headline-md text-light-on-surface">
              Application Submitted
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
              Thank you for applying for <strong>{successInfo.jobTitle}</strong>. Your verified email, resume, profile details, and digital signature have been saved securely. Our hiring team will review your profile and connect with you shortly.
              {successInfo.emailSent ? ' A confirmation email has been sent to your inbox.' : ' Your application was saved, but the confirmation email could not be sent.'}
            </p>
            <button
              type="button"
              onClick={close}
              className="mt-2 inline-flex items-center justify-center px-6 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
            >
              Back to Careers
            </button>
          </div>
        ) : (
          <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
            {job.summary && (
              <div className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant font-body text-body-sm flex flex-col gap-1.5">
                <p>{job.summary}</p>
                {job.requirements && (
                  <p className="text-light-on-surface">
                    <span className="font-label">Key skills:</span> {job.requirements}
                  </p>
                )}
              </div>
            )}

            {/* Personal Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Full Name *</span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-light-on-surface">
                    Email Address (OTP Verified) *
                  </span>
                  {emailVerified && (
                    <span className="inline-flex items-center gap-1 font-label text-[11px] text-success">
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        verified
                      </span>
                      Verified
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="email"
                    required
                    disabled={emailVerified || busy}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      handleResetEmail();
                      setOtpCooldown(0);
                    }}
                    placeholder="you@domain.com"
                    className="flex-1 min-w-0 rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md disabled:bg-light-surface-container-low disabled:text-light-on-surface-variant"
                  />
                  {emailVerified ? (
                    <button
                      type="button"
                      onClick={handleResetEmail}
                      disabled={busy}
                      className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant font-label text-label-sm hover:text-light-primary hover:border-light-primary whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Change
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy || otpCooldown > 0 || !isEmailFormatValid}
                      onClick={handleSendOtp}
                      className="px-3.5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer transition-colors"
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
            </div>

            {(otpSent || otpSending || otpError) && !emailVerified && (
              <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 sm:p-5 flex flex-col gap-3" aria-label="Email verification">
                <div className="flex gap-3 items-start">
                  <span className="material-symbols-outlined text-light-primary text-2xl" aria-hidden="true">mail_lock</span>
                  <div className="min-w-0">
                    <h3 className="font-label text-light-on-surface">Verify your email</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant break-all" aria-live="polite">
                      {otpSending ? 'Sending your verification code…' : otpNotice ? `Code sent to ${email}. Check your inbox or spam folder.` : 'Request a six-digit verification code to continue.'}
                    </p>
                  </div>
                </div>
                {otpSent && (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      ref={otpInputRef}
                      type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6}
                      aria-label="6-digit email verification code"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void handleVerifyOtp(); } }}
                      disabled={busy}
                      placeholder="000000"
                      className="flex-1 min-w-0 rounded bg-light-surface-container-lowest text-light-on-surface font-mono text-lg tracking-[0.5em] text-center"
                    />
                    <button type="button" disabled={busy || otpCode.length !== 6} onClick={handleVerifyOtp}
                      className="px-5 py-3 rounded bg-light-primary text-light-on-primary font-label disabled:opacity-50 cursor-pointer">
                      {otpVerifying ? 'Verifying…' : 'Verify Email'}
                    </button>
                  </div>
                )}
                {otpError && <p role="alert" className="text-light-error text-body-sm break-words">{otpError}</p>}
                {otpSent && <p className="text-body-sm text-light-on-surface-variant">The code expires in 10 minutes. {otpCooldown > 0 ? `Resend available in ${otpCooldown}s.` : 'Use Resend OTP above if needed.'}</p>}
              </section>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Phone Number *</span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (512) 555-0148"
                  className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  LinkedIn Profile URL *
                </span>
                <input
                  type="url"
                  required
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Portfolio / GitHub URL
              </span>
              <input
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://github.com/username or https://yourportfolio.com"
                className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
              />
            </label>

            {/* Uploads: Resume & Photo */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Resume Upload (PDF / DOC / DOCX) *
                </span>
                <label className="flex flex-col items-center justify-center gap-2 p-4 rounded-md border border-dashed border-light-outline bg-light-surface-container-low/60 hover:border-light-primary transition-colors cursor-pointer text-center min-h-28">
                  <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
                    upload_file
                  </span>
                  {resumeFile ? (
                    <div className="flex flex-col gap-0.5">
                      <span className="font-label text-label-sm text-light-on-surface break-all">
                        {resumeFile.name}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {formatFileSize(resumeFile.size)}
                      </span>
                    </div>
                  ) : (
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      Click to attach resume (max 5 MB)
                    </span>
                  )}
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleResumeChange}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Applicant Photo (PNG / JPG / WEBP)
                </span>
                <label className="flex items-center justify-center gap-4 p-4 rounded-md border border-dashed border-light-outline bg-light-surface-container-low/60 hover:border-light-primary transition-colors cursor-pointer min-h-28">
                  {photoPreview ? (
                    <img
                      src={photoPreview}
                      alt="Applicant photo preview"
                      className="w-16 h-16 rounded-md object-cover border border-light-outline-variant shrink-0"
                    />
                  ) : (
                    <span className="material-symbols-outlined text-headline-md text-light-primary shrink-0" aria-hidden="true">
                      add_a_photo
                    </span>
                  )}
                  <span className="flex flex-col gap-0.5 text-left">
                    <span className="font-label text-label-sm text-light-on-surface">
                      {photoFile ? photoFile.name : 'Upload headshot'}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {photoFile ? formatFileSize(photoFile.size) : 'Optional, max 5 MB'}
                    </span>
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoChange}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            {/* Digital Signature Section */}
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label text-label-md text-light-on-surface">
                  Digital Signature *
                </span>
                <div className="inline-flex rounded bg-light-surface-container-low p-1 border border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => { if (signatureMode !== 'draw') setHasDrawnSignature(false); setSignatureMode('draw'); }}
                    className={`px-3 py-1 rounded font-label text-label-sm cursor-pointer transition-colors ${
                      signatureMode === 'draw'
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    Draw Signature
                  </button>
                  <button
                    type="button"
                    onClick={() => setSignatureMode('upload')}
                    className={`px-3 py-1 rounded font-label text-label-sm cursor-pointer transition-colors ${
                      signatureMode === 'upload'
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    Upload Image
                  </button>
                </div>
              </div>

              {signatureMode === 'draw' ? (
                <div className="flex flex-col gap-2">
                  <div className="relative rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden">
                    <canvas
                      ref={canvasRef}
                      width={640}
                      height={160}
                      onPointerDown={handlePointerDown}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      onPointerCancel={handlePointerUp}
                      className="w-full h-32 touch-none cursor-crosshair block"
                    />
                    {!hasDrawnSignature && (
                      <span className="pointer-events-none absolute inset-0 flex items-center justify-center font-body text-body-sm text-light-outline">
                        Sign here using mouse or touch
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      By signing, I confirm the information provided is accurate.
                    </span>
                    <button
                      type="button"
                      onClick={clearCanvas}
                      className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                    >
                      Clear Signature
                    </button>
                  </div>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-4 p-4 rounded-md border border-dashed border-light-outline bg-light-surface-container-low/60 hover:border-light-primary transition-colors cursor-pointer min-h-28">
                  {signatureUploadPreview ? (
                    <img
                      src={signatureUploadPreview}
                      alt="Uploaded signature preview"
                      className="h-16 max-w-48 object-contain rounded border border-light-outline-variant bg-white px-2"
                    />
                  ) : (
                    <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
                      draw
                    </span>
                  )}
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {signatureUploadFile
                      ? `${signatureUploadFile.name} (${formatFileSize(signatureUploadFile.size)})`
                      : 'Upload PNG, JPG, or WEBP of your signature'}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleSignatureFileChange}
                    className="sr-only"
                  />
                </label>
              )}
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Cover Note / Additional Details
              </span>
              <textarea
                rows={3}
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
                placeholder="Share relevant architecture highlights, notice period, or questions..."
                className="rounded bg-light-surface-container-lowest text-light-on-surface font-body text-body-md"
              />
            </label>

            {error && (
              <p role="alert" className="font-body text-body-sm text-light-error bg-light-error-container/50 px-4 py-2.5 rounded border border-light-error/30">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={close}
                className="px-5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                title={!emailVerified ? 'Email verification is required before submission' : undefined}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                {submitting ? 'Submitting Application...' : 'Submit Application'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>, document.body
  );
}
