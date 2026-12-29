import crypto from 'node:crypto';
import { getScopedModel, isMongoConnected } from '../config/database.ts';
import { CareerOtpModel } from '../models/schemas.ts';

const TTL = 10 * 60 * 1000;
const COOLDOWN = 45_000;
const MAX_ATTEMPTS = 5;
const MAX_SENDS = 5;
interface RecordData {
  hash: string;
  expiresAt: Date;
  lastSentAt: number;
  windowStart: number;
  sends: number;
  attempts: number;
  consumed: boolean;
}
const memory = new Map<string, RecordData>();
const keyFor = (email: string) => email.trim().toLowerCase();
function hashOtp(email: string, code: string) {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret) throw new Error('SESSION_SECRET is required for OTP verification');
  return crypto.createHmac('sha256', secret).update('career-otp:' + email + ':' + code).digest('hex');
}
function pruneMemory(now: number) {
  for (const [key, record] of memory) if (+record.expiresAt <= now) memory.delete(key);
}
export type CreateOtpResult =
  | { ok: true; code: string; expiresInSeconds: number }
  | { ok: false; reason: 'cooldown'; retryAfterSeconds: number };

export async function createAndStoreOtp(rawEmail: string): Promise<CreateOtpResult> {
  const email = keyFor(rawEmail);
  const now = Date.now();
  const model = isMongoConnected() ? getScopedModel(CareerOtpModel) : null;
  if (!model) pruneMemory(now);
  // _id is unique even when Worker autoIndex is disabled. Compare-and-set prevents
  // parallel requests from replacing each other's code or bypassing cooldown.
  for (let i = 0; i < 5; i++) {
    const current = model ? await model.findById(email).lean<RecordData | null>() : memory.get(email);
    const activeWindow = current && now - current.windowStart < TTL;
    const retry = current ? Math.max(current.lastSentAt + COOLDOWN - now,
      activeWindow && current.sends >= MAX_SENDS ? current.windowStart + TTL - now : 0) : 0;
    if (retry > 0) return { ok: false, reason: 'cooldown', retryAfterSeconds: Math.ceil(retry / 1000) };
    const code = String(crypto.randomInt(100000, 1000000));
    const next: RecordData = {
      hash: hashOtp(email, code), expiresAt: new Date(now + TTL), lastSentAt: now,
      windowStart: activeWindow ? current!.windowStart : now,
      sends: activeWindow ? current!.sends + 1 : 1, attempts: 0, consumed: false,
    };
    if (!model) memory.set(email, next);
    else if (current) {
      const write = await model.updateOne({ _id: email, hash: current.hash, lastSentAt: current.lastSentAt }, { $set: next });
      if (!write.modifiedCount) continue;
    } else {
      try { await model.create({ _id: email, ...next }); }
      catch (error) { if ((error as { code?: number }).code === 11000) continue; throw error; }
    }
    return { ok: true, code, expiresInSeconds: TTL / 1000 };
  }
  return { ok: false, reason: 'cooldown', retryAfterSeconds: 45 };
}

// Invalidate only this delivery's code; keep the resend throttle.
export async function deleteStoredOtp(rawEmail: string, code: string): Promise<void> {
  const email = keyFor(rawEmail), hash = hashOtp(email, code);
  if (isMongoConnected()) {
    await getScopedModel(CareerOtpModel).updateOne({ _id: email, hash }, { $set: { consumed: true } });
  } else {
    const record = memory.get(email);
    if (record?.hash === hash) record.consumed = true;
  }
}
export type VerifyOtpResult =
  | { ok: true }
  | { ok: false; reason: 'missing' | 'expired' | 'exhausted' | 'invalid'; remainingAttempts?: number };

export async function verifyStoredOtp(rawEmail: string, rawCode: string): Promise<VerifyOtpResult> {
  const email = keyFor(rawEmail), hash = hashOtp(email, rawCode.trim());
  const model = isMongoConnected() ? getScopedModel(CareerOtpModel) : null;
  const now = new Date();
  if (model) {
    const valid = { _id: email, consumed: false, expiresAt: { $gt: now }, attempts: { $lt: MAX_ATTEMPTS } };
    const correct = await model.findOneAndUpdate({ ...valid, hash }, { $set: { consumed: true } });
    if (correct) return { ok: true };
    const wrong = await model.findOneAndUpdate({ ...valid, hash: { $ne: hash } }, { $inc: { attempts: 1 } }, { returnDocument: 'after' }).lean<RecordData | null>();
    if (wrong) {
      const remainingAttempts = MAX_ATTEMPTS - wrong.attempts;
      return remainingAttempts ? { ok: false, reason: 'invalid', remainingAttempts } : { ok: false, reason: 'exhausted' };
    }
    const record = await model.findById(email).lean<RecordData | null>();
    if (!record || record.consumed) return { ok: false, reason: 'missing' };
    return { ok: false, reason: +record.expiresAt <= +now ? 'expired' : 'exhausted' };
  }
  const record = memory.get(email);
  if (!record || record.consumed) return { ok: false, reason: 'missing' };
  if (+record.expiresAt <= +now) return { ok: false, reason: 'expired' };
  if (record.attempts >= MAX_ATTEMPTS) return { ok: false, reason: 'exhausted' };
  if (crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(record.hash))) {
    record.consumed = true;
    return { ok: true };
  }
  const remainingAttempts = MAX_ATTEMPTS - ++record.attempts;
  return remainingAttempts ? { ok: false, reason: 'invalid', remainingAttempts } : { ok: false, reason: 'exhausted' };
}
