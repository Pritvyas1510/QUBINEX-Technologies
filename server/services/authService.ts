import crypto from 'crypto';
import type { Request } from 'express';

// Read the configured signing key only when a request needs it.
// Never generate a fallback key during Worker initialization.
function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret) {
    throw new Error('SESSION_SECRET is not configured');
  }
  return secret;
}
export const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const UPLOAD_URL_TTL_MS = 60 * 60 * 1000; // 1 hour
export const ADMIN_COOKIE_NAME = 'qbx_admin_session';

// Server-side revocation store for logged-out or rotated admin tokens (jti -> exp)
const revokedTokens = new Map<string, number>();

function pruneRevokedTokens() {
  if (revokedTokens.size < 200) return;
  const now = Date.now();
  for (const [jti, exp] of revokedTokens) {
    if (exp <= now) revokedTokens.delete(jti);
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const expected = Buffer.from(keyHex, 'hex');
    const derived = crypto.scryptSync(password, salt, expected.length);
    if (expected.length !== derived.length) return false;
    return crypto.timingSafeEqual(expected, derived);
  } catch {
    return false;
  }
}

export function constantTimeEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export interface AdminTokenPayload {
  sub: string;
  email: string;
  role: 'admin';
  typ: 'access';
  sid: string;
  jti: string;
  iat: number;
  exp: number;
}

export interface SignedAdminToken {
  token: string;
  email: string;
  role: 'admin';
  sessionId: string;
  issuedAt: number;
  expiresAt: number;
}

export function signAdminToken(email: string, sessionId?: string): SignedAdminToken {
  const now = Date.now();
  const expiresAt = now + TOKEN_TTL_MS;
  const sid = sessionId || crypto.randomUUID();
  const payload: AdminTokenPayload = {
    sub: email,
    email,
    role: 'admin',
    typ: 'access',
    sid,
    jti: crypto.randomUUID(),
    iat: now,
    exp: expiresAt,
  };
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' }), 'utf8').toString('base64url');
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signingInput = `${header}.${encoded}`;
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(signingInput).digest('base64url');
  return {
    token: `${signingInput}.${sig}`,
    email,
    role: 'admin',
    sessionId: sid,
    issuedAt: now,
    expiresAt,
  };
}

export function revokeAdminToken(payload: AdminTokenPayload | null): void {
  if (!payload) return;
  pruneRevokedTokens();
  revokedTokens.set(payload.jti, payload.exp);
}

export function verifyAdminToken(token: string): AdminTokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, encoded, providedSig] = parts;
  if (!header || !encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(`${header}.${encoded}`)
    .digest('base64url');

  const bufProvided = Buffer.from(providedSig, 'utf8');
  const bufExpected = Buffer.from(expectedSig, 'utf8');
  if (bufProvided.length !== bufExpected.length) return null;
  if (!crypto.timingSafeEqual(bufProvided, bufExpected)) return null;

  try {
    const parsedHeader = JSON.parse(Buffer.from(header, 'base64url').toString('utf8')) as {
      alg?: string;
      typ?: string;
    };
    if (parsedHeader.alg !== 'HS256' || parsedHeader.typ !== 'JWT') return null;

    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as AdminTokenPayload;
    if (
      !decoded ||
      typeof decoded.email !== 'string' ||
      typeof decoded.sid !== 'string' ||
      !decoded.sid ||
      typeof decoded.jti !== 'string' ||
      typeof decoded.exp !== 'number' ||
      typeof decoded.iat !== 'number' ||
      decoded.role !== 'admin' ||
      decoded.typ !== 'access'
    ) {
      return null;
    }

    const now = Date.now();
    if (decoded.exp <= now || decoded.iat > now + 60_000) return null;

    const revokedExp = revokedTokens.get(decoded.jti);
    if (revokedExp && revokedExp > now) return null;

    return decoded;
  } catch {
    return null;
  }
}

export function extractBearerToken(authHeader: string | undefined): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return token || null;
}

export function parseCookieHeader(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader || typeof cookieHeader !== 'string') return null;
  const pairs = cookieHeader.split(';');
  for (const part of pairs) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    if (key === name) {
      const rawVal = part.slice(eqIndex + 1).trim();
      try {
        return decodeURIComponent(rawVal) || null;
      } catch {
        return rawVal || null;
      }
    }
  }
  return null;
}

function isRequestHttps(req: Request): boolean {
  if (req.secure) return true;
  const proto = req.get('x-forwarded-proto');
  if (!proto) return false;
  return proto.split(',')[0].trim().toLowerCase() === 'https';
}

export function buildAdminCookieHeader(req: Request, token: string, maxAgeSeconds: number): string {
  const parts = [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/api',
    `Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`,
  ];
  if (isRequestHttps(req)) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  return parts.join('; ');
}

export function buildClearAdminCookieHeader(req: Request): string {
  return buildAdminCookieHeader(req, '', 0);
}

export function describeDeviceFromUserAgent(ua: string | undefined): string {
  const raw = typeof ua === 'string' ? ua : '';
  if (!raw) return 'Unknown Device';
  let browser = 'Browser';
  if (/Edg\//i.test(raw)) browser = 'Edge';
  else if (/Chrome\//i.test(raw) && !/Chromium/i.test(raw)) browser = 'Chrome';
  else if (/Firefox\//i.test(raw)) browser = 'Firefox';
  else if (/Safari\//i.test(raw) && !/Chrome/i.test(raw)) browser = 'Safari';

  let os = 'Desktop';
  if (/iPhone|iPad|iOS/i.test(raw)) os = 'iOS';
  else if (/Android/i.test(raw)) os = 'Android';
  else if (/Windows/i.test(raw)) os = 'Windows';
  else if (/Macintosh|Mac OS X/i.test(raw)) os = 'macOS';
  else if (/Linux/i.test(raw)) os = 'Linux';

  return `${browser} on ${os}`;
}

const OTP_TOKEN_TTL_MS = 20 * 60 * 1000; // 20 minutes to finish submitting application

interface EmailVerificationPayload {
  email: string;
  typ: 'career_otp';
  jti: string;
  iat: number;
  exp: number;
}

export function signEmailVerificationToken(email: string): { token: string; expiresAt: number } {
  const normalized = email.trim().toLowerCase();
  const now = Date.now();
  const expiresAt = now + OTP_TOKEN_TTL_MS;
  const payload: EmailVerificationPayload = {
    email: normalized,
    typ: 'career_otp',
    jti: crypto.randomUUID(),
    iat: now,
    exp: expiresAt,
  };
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' }), 'utf8').toString('base64url');
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signingInput = `${header}.${encoded}`;
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(signingInput).digest('base64url');
  return { token: `${signingInput}.${sig}`, expiresAt };
}

export function verifyEmailVerificationToken(token: string, expectedEmail: string): boolean {
  if (!token || typeof token !== 'string' || !expectedEmail) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [header, encoded, providedSig] = parts;
  if (!header || !encoded || !providedSig) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(`${header}.${encoded}`)
    .digest('base64url');
  const bufProvided = Buffer.from(providedSig, 'utf8');
  const bufExpected = Buffer.from(expectedSig, 'utf8');
  if (bufProvided.length !== bufExpected.length) return false;
  if (!crypto.timingSafeEqual(bufProvided, bufExpected)) return false;

  try {
    const parsedHeader = JSON.parse(Buffer.from(header, 'base64url').toString('utf8')) as {
      alg?: string;
      typ?: string;
    };
    if (parsedHeader.alg !== 'HS256' || parsedHeader.typ !== 'JWT') return false;
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as EmailVerificationPayload;
    const now = Date.now();
    if (
      !decoded ||
      decoded.typ !== 'career_otp' ||
      typeof decoded.email !== 'string' ||
      typeof decoded.exp !== 'number' ||
      typeof decoded.iat !== 'number' ||
      decoded.exp <= now ||
      decoded.iat > now + 60_000
    ) {
      return false;
    }
    return constantTimeEqual(decoded.email.toLowerCase(), expectedEmail.trim().toLowerCase());
  } catch {
    return false;
  }
}

export function sanitizeString(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function isValidEmail(email: string): boolean {
  if (!email || email.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function signLocalUploadUrl(url: string): string {
  if (!url.startsWith('/api/uploads/')) return url;
  const cleanPath = url.split('?')[0];
  const segments = cleanPath.split('/').filter(Boolean); // ['api', 'uploads', folder, filename]
  if (segments.length !== 4 || segments[2] === 'projects') return cleanPath;
  const exp = String(Date.now() + UPLOAD_URL_TTL_MS);
  const message = `${segments[2]}/${segments[3]}:${exp}`;
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(message).digest('base64url');
  return `${cleanPath}?exp=${encodeURIComponent(exp)}&sig=${encodeURIComponent(sig)}`;
}

export function verifyLocalUploadSignature(
  folder: string,
  filename: string,
  expRaw: unknown,
  sigRaw: unknown
): boolean {
  if (typeof expRaw !== 'string' || typeof sigRaw !== 'string') return false;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  const message = `${folder}/${filename}:${expRaw}`;
  const expected = crypto.createHmac('sha256', getSessionSecret()).update(message).digest('base64url');
  const bufProvided = Buffer.from(sigRaw, 'utf8');
  const bufExpected = Buffer.from(expected, 'utf8');
  if (bufProvided.length !== bufExpected.length) return false;
  return crypto.timingSafeEqual(bufProvided, bufExpected);
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    if (rateBuckets.size > 5000) {
      for (const [k, v] of rateBuckets) {
        if (v.resetAt <= now) rateBuckets.delete(k);
      }
    }
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) return false;
  bucket.count += 1;
  return true;
}
