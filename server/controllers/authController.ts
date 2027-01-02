import type {
  Request,
  Response,
} from 'express';

import {
  isMongoConnected,
} from '../config/database.ts';

import {
  isDatabaseUnavailable,
  safeErrorDetails,
} from '../config/workerDatabaseLifecycle.ts';

import {
  passesCookieCsrfCheck,
  type AuthenticatedRequest,
} from '../middleware/authMiddleware.ts';

import {
  claimAdminConfig,
  clearActiveAdminSession,
  getActiveAdminSession,
  getAdminConfig,
  setActiveAdminSession,
} from '../models/store.ts';

import {
  ADMIN_COOKIE_NAME,
  TOKEN_TTL_MS,
  buildAdminCookieHeader,
  buildClearAdminCookieHeader,
  checkRateLimit,
  constantTimeEqual,
  describeDeviceFromUserAgent,
  hashPassword,
  isValidEmail,
  parseCookieHeader,
  revokeAdminToken,
  sanitizeString,
  signAdminToken,
  verifyAdminToken,
  verifyPassword,
} from '../services/authService.ts';

import {
  isCloudinaryConfigured,
} from '../services/cloudinaryService.ts';

// Centralized authentication error handling
function authFailure(
  res: Response,
  error: unknown,
  stage: string,
  fallback: string
): void {
  console.error(
    '[QUBINEX auth] Request failed',
    {
      stage,
      ...safeErrorDetails(error),
    }
  );

  if (isDatabaseUnavailable(error)) {
    res.setHeader('Retry-After', '3');

    res.setHeader(
      'Cache-Control',
      'no-store'
    );

    res.status(503).json({
      error:
        'Database temporarily unavailable. Please try again shortly.',
      code: 'DATABASE_UNAVAILABLE',
    });

    return;
  }

  res.status(500).json({
    error: fallback,
  });
}

// Environment-based admin configuration
function hasEnvAdminPasscode(): boolean {
  return Boolean(
    process.env.ADMIN_PASSWORD?.trim()
  );
}

// Issue single-device cookie session
async function issueSingleDeviceCookieSession(
  req: Request,
  res: Response,
  email: string
) {
  const signed = signAdminToken(email);

  const deviceLabel =
    describeDeviceFromUserAgent(
      req.get('user-agent')
    );

  await setActiveAdminSession({
    sessionId: signed.sessionId,
    email: signed.email,
    deviceLabel,
    createdAtMs: signed.issuedAt,
    expiresAtMs: signed.expiresAt,
  });

  res.setHeader(
    'Set-Cookie',
    buildAdminCookieHeader(
      req,
      signed.token,
      Math.floor(TOKEN_TTL_MS / 1000)
    )
  );

  return {
    authenticated: true as const,
    email: signed.email,
    role: signed.role,
    deviceLabel,
    issuedAt: signed.issuedAt,
    expiresAt: signed.expiresAt,
  };
}

// Get authentication system status
export async function getAuthStatus(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const envConfigured =
      hasEnvAdminPasscode();

    const storedConfig =
      await getAdminConfig();

    res.json({
      setupRequired:
        !envConfigured && !storedConfig,

      envConfigured,

      database: isMongoConnected()
        ? 'mongodb'
        : 'memory',

      media: isCloudinaryConfigured()
        ? 'cloudinary'
        : 'local',
    });
  } catch (error) {
    authFailure(
      res,
      error,
      'status',
      'Unable to check authentication status.'
    );
  }
}

// Initial admin account setup
export async function setupAdmin(
  req: Request,
  res: Response
): Promise<void> {
  if (!process.env.SESSION_SECRET?.trim()) {
    res.status(503).json({
      error:
        'Admin authentication service is not configured.',
    });

    return;
  }

  const clientIp =
    req.ip ||
    req.socket.remoteAddress ||
    'unknown';

  if (
    !checkRateLimit(
      `setup:${clientIp}`,
      10,
      15 * 60 * 1000
    )
  ) {
    res.status(429).json({
      error:
        'Too many setup attempts. Please try again later.',
    });

    return;
  }

  try {
    if (hasEnvAdminPasscode()) {
      res.status(409).json({
        error:
          'Admin password is already configured via environment variables.',
      });

      return;
    }

    const existing = await getAdminConfig();

    if (existing) {
      res.status(409).json({
        error:
          'Admin account has already been claimed.',
      });

      return;
    }

    const email = sanitizeString(
      req.body?.email,
      254
    ).toLowerCase();

    const password =
      typeof req.body?.password === 'string'
        ? req.body.password
        : '';

    if (!isValidEmail(email)) {
      res.status(400).json({
        error:
          'Please enter a valid admin email address.',
      });

      return;
    }

    if (
      password.length < 8 ||
      password.length > 128
    ) {
      res.status(400).json({
        error:
          'Password must be between 8 and 128 characters.',
      });

      return;
    }

    const passwordHash =
      hashPassword(password);

    const claimed = await claimAdminConfig(
      email,
      passwordHash
    );

    if (!claimed) {
      res.status(409).json({
        error:
          'Admin account has already been claimed.',
      });

      return;
    }

    const sessionPayload =
      await issueSingleDeviceCookieSession(
        req,
        res,
        email
      );

    res.status(201).json(sessionPayload);
  } catch (error) {
    authFailure(
      res,
      error,
      'setup',
      'Failed to complete admin setup.'
    );
  }
}

// Admin login
export async function loginAdmin(
  req: Request,
  res: Response
): Promise<void> {
  if (!process.env.SESSION_SECRET?.trim()) {
    res.status(503).json({
      error:
        'Admin authentication service is not configured.',
    });

    return;
  }

  const clientIp =
    req.ip ||
    req.socket.remoteAddress ||
    'unknown';

  if (
    !checkRateLimit(
      `login:${clientIp}`,
      15,
      15 * 60 * 1000
    )
  ) {
    res.status(429).json({
      error:
        'Too many sign-in attempts. Please wait a few minutes.',
    });

    return;
  }

  try {
    const email = sanitizeString(
      req.body?.email,
      254
    ).toLowerCase();

    const password =
      typeof req.body?.password === 'string'
        ? req.body.password
        : '';

    const forceTakeover =
      req.body?.forceTakeover === true;

    if (!email || !password) {
      res.status(400).json({
        error:
          'Email and password are required.',
      });

      return;
    }

    let verifiedEmail: string | null = null;

    const envPassword =
      process.env.ADMIN_PASSWORD?.trim();

    const envEmail = (
      process.env.ADMIN_EMAIL?.trim() ||
      'qubinextechnologies@gmail.com'
    ).toLowerCase();

    // Environment-based credentials
    if (envPassword) {
      const emailOk = constantTimeEqual(
        email,
        envEmail
      );

      const passOk = constantTimeEqual(
        password,
        envPassword
      );

      if (emailOk && passOk) {
        verifiedEmail = envEmail;
      }
    } else {
      // MongoDB-based credentials
      const stored = await getAdminConfig();

      if (!stored) {
        res.status(400).json({
          error:
            'No admin account configured yet. Complete setup first.',
        });

        return;
      }

      const emailOk = constantTimeEqual(
        email,
        stored.email.toLowerCase()
      );

      const passOk = verifyPassword(
        password,
        stored.passwordHash
      );

      if (emailOk && passOk) {
        verifiedEmail = stored.email;
      }
    }

    if (!verifiedEmail) {
      res.status(401).json({
        error: 'Invalid admin credentials.',
      });

      return;
    }

    // Enforce one active device session
    const existingSession =
      await getActiveAdminSession();

    const currentCookieToken =
      parseCookieHeader(
        req.headers.cookie,
        ADMIN_COOKIE_NAME
      );

    const currentPayload = currentCookieToken
      ? verifyAdminToken(currentCookieToken)
      : null;

    const isSameDevice =
      Boolean(existingSession) &&
      Boolean(currentPayload) &&
      currentPayload?.sid ===
        existingSession?.sessionId;

    if (
      existingSession &&
      existingSession.expiresAtMs > Date.now() &&
      !isSameDevice &&
      !forceTakeover
    ) {
      res.status(409).json({
        error:
          `Admin account is already logged in on ${existingSession.deviceLabel}. Only one device session is allowed at a time.`,

        code: 'ACTIVE_SESSION_EXISTS',

        activeDevice:
          existingSession.deviceLabel,

        activeSince:
          existingSession.createdAtMs,
      });

      return;
    }

    // Revoke previous token on the current device
    if (currentPayload) {
      revokeAdminToken(currentPayload);
    }

    const sessionPayload =
      await issueSingleDeviceCookieSession(
        req,
        res,
        verifiedEmail
      );

    res.json(sessionPayload);
  } catch (error) {
    authFailure(
      res,
      error,
      'login',
      'Sign-in failed. Please try again.'
    );
  }
}

// Get authenticated admin profile
export function getMe(
  req: AuthenticatedRequest,
  res: Response
): void {
  const payload = req.adminTokenPayload;

  res.json({
    authenticated: true,
    email: req.adminEmail,
    role: payload?.role ?? 'admin',

    deviceLabel:
      req.adminDeviceLabel ??
      'Current Device',

    issuedAt: payload?.iat ?? null,
    expiresAt: payload?.exp ?? null,
  });
}

// Refresh admin session
export async function refreshSession(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  const clientIp =
    req.ip ||
    req.socket.remoteAddress ||
    'unknown';

  if (
    !checkRateLimit(
      `refresh:${clientIp}`,
      30,
      15 * 60 * 1000
    )
  ) {
    res.status(429).json({
      error:
        'Too many refresh attempts. Please wait a moment.',
    });

    return;
  }

  const email = req.adminEmail;
  const payload = req.adminTokenPayload;

  if (!email || !payload) {
    res.status(401).json({
      error: 'Authentication required.',
    });

    return;
  }

  try {
    // Rotate JWT while preserving the
    // single-device session ID.
    revokeAdminToken(payload);

    const signed = signAdminToken(
      email,
      payload.sid
    );

    const deviceLabel =
      req.adminDeviceLabel ||
      describeDeviceFromUserAgent(
        req.get('user-agent')
      );

    await setActiveAdminSession({
      sessionId: signed.sessionId,
      email: signed.email,
      deviceLabel,
      createdAtMs: signed.issuedAt,
      expiresAtMs: signed.expiresAt,
    });

    res.setHeader(
      'Set-Cookie',
      buildAdminCookieHeader(
        req,
        signed.token,
        Math.floor(TOKEN_TTL_MS / 1000)
      )
    );

    res.json({
      authenticated: true,
      email: signed.email,
      role: signed.role,
      deviceLabel,
      issuedAt: signed.issuedAt,
      expiresAt: signed.expiresAt,
    });
  } catch (error) {
    authFailure(
      res,
      error,
      'refresh',
      'Failed to extend admin session.'
    );
  }
}

// Admin logout
export async function logoutAdmin(
  req: Request,
  res: Response
): Promise<void> {
  const cookieToken = parseCookieHeader(
    req.headers.cookie,
    ADMIN_COOKIE_NAME
  );

  if (
    cookieToken &&
    !passesCookieCsrfCheck(req)
  ) {
    res.status(403).json({
      error: 'Blocked cross-site logout request.',
    });

    return;
  }

  const payload = cookieToken
    ? verifyAdminToken(cookieToken)
    : null;

  if (payload) {
    revokeAdminToken(payload);

    await clearActiveAdminSession(
      payload.sid
    ).catch(() => {});
  }

  res.setHeader(
    'Set-Cookie',
    buildClearAdminCookieHeader(req)
  );

  res.json({
    ok: true,
  });
}