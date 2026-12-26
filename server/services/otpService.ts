import crypto from 'crypto';
import { constantTimeEqual } from './authService.ts';

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const OTP_RESEND_COOLDOWN_MS = 45 * 1000; // 45 seconds
const OTP_MAX_ATTEMPTS = 5;

interface StoredOtpRecord {
  hash: string;
  expiresAt: number;
  lastSentAt: number;
  attempts: number;
}

const otpStore = new Map<string, StoredOtpRecord>();

function hashOtp(email: string, code: string): string {
  return crypto
    .createHash('sha256')
    .update(`${email.trim().toLowerCase()}:${code.trim()}`)
    .digest('hex');
}

function pruneExpiredOtps(): void {
  if (otpStore.size < 250) return;
  const now = Date.now();
  for (const [key, record] of otpStore) {
    if (record.expiresAt <= now) otpStore.delete(key);
  }
}

export type CreateOtpResult =
  | { ok: true; code: string; expiresInSeconds: number }
  | { ok: false; reason: 'cooldown'; retryAfterSeconds: number };

export function createAndStoreOtp(rawEmail: string): CreateOtpResult {
  pruneExpiredOtps();
  const email = rawEmail.trim().toLowerCase();
  const now = Date.now();
  const existing = otpStore.get(email);

  if (existing && now - existing.lastSentAt < OTP_RESEND_COOLDOWN_MS) {
    const retryAfterSeconds = Math.ceil((OTP_RESEND_COOLDOWN_MS - (now - existing.lastSentAt)) / 1000);
    return { ok: false, reason: 'cooldown', retryAfterSeconds };
  }

  const code = String(crypto.randomInt(100000, 1000000));
  otpStore.set(email, {
    hash: hashOtp(email, code),
    expiresAt: now + OTP_TTL_MS,
    lastSentAt: now,
    attempts: 0,
  });

  return { ok: true, code, expiresInSeconds: Math.floor(OTP_TTL_MS / 1000) };
}

export function deleteStoredOtp(rawEmail: string): void {
  otpStore.delete(rawEmail.trim().toLowerCase());
}

export type VerifyOtpResult =
  | { ok: true }
  | { ok: false; reason: 'missing' | 'expired' | 'exhausted' | 'invalid'; remainingAttempts?: number };

export function verifyStoredOtp(rawEmail: string, rawCode: string): VerifyOtpResult {
  const email = rawEmail.trim().toLowerCase();
  const code = rawCode.trim();
  const record = otpStore.get(email);

  if (!record) return { ok: false, reason: 'missing' };

  if (Date.now() > record.expiresAt) {
    otpStore.delete(email);
    return { ok: false, reason: 'expired' };
  }

  if (record.attempts >= OTP_MAX_ATTEMPTS) {
    otpStore.delete(email);
    return { ok: false, reason: 'exhausted' };
  }

  const candidateHash = hashOtp(email, code);
  if (constantTimeEqual(candidateHash, record.hash)) {
    otpStore.delete(email);
    return { ok: true };
  }

  record.attempts += 1;
  const remainingAttempts = Math.max(0, OTP_MAX_ATTEMPTS - record.attempts);
  if (remainingAttempts === 0) {
    otpStore.delete(email);
    return { ok: false, reason: 'exhausted' };
  }
  return { ok: false, reason: 'invalid', remainingAttempts };
}
