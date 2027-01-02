import type {
  NextFunction,
  Request,
  Response,
} from 'express';

import {
  getActiveAdminSession,
} from '../models/store.ts';

import {
  isDatabaseUnavailable,
  safeErrorDetails,
} from '../config/workerDatabaseLifecycle.ts';

import {
  ADMIN_COOKIE_NAME,
  buildClearAdminCookieHeader,
  extractBearerToken,
  parseCookieHeader,
  verifyAdminToken,
  type AdminTokenPayload,
} from '../services/authService.ts';

export interface AuthenticatedRequest extends Request {
  adminEmail?: string;
  adminTokenPayload?: AdminTokenPayload;
  adminDeviceLabel?: string;
}

const STATE_CHANGING_METHODS = new Set([
  'POST',
  'PUT',
  'PATCH',
  'DELETE',
]);

// CSRF protection for cookie-backed requests
export function passesCookieCsrfCheck(
  req: Request
): boolean {
  if (
    !STATE_CHANGING_METHODS.has(
      req.method.toUpperCase()
    )
  ) {
    return true;
  }

  if (
    req.get('x-requested-with') !==
    'XMLHttpRequest'
  ) {
    return false;
  }

  const origin = req.get('origin');

  if (origin) {
    const expectedHost = (
      req.get('x-forwarded-host') ||
      req.get('host') ||
      ''
    )
      .split(',')[0]
      .trim()
      .toLowerCase();

    if (!expectedHost) {
      return false;
    }

    try {
      const originHost = new URL(origin)
        .host.toLowerCase();

      if (originHost !== expectedHost) {
        return false;
      }
    } catch {
      return false;
    }
  }

  return true;
}

// Admin authentication middleware
export async function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const cookieToken = parseCookieHeader(
    req.headers.cookie,
    ADMIN_COOKIE_NAME
  );

  const bearerToken = extractBearerToken(
    req.headers.authorization
  );

  const token = cookieToken || bearerToken;

  // Authentication token required
  if (!token) {
    res.status(401).json({
      error: 'Authentication required.',
    });

    return;
  }

  // CSRF protection
  if (
    cookieToken &&
    !bearerToken &&
    !passesCookieCsrfCheck(req)
  ) {
    res.status(403).json({
      error: 'Blocked cross-site request.',
    });

    return;
  }

  // Validate signing configuration
  if (!process.env.SESSION_SECRET?.trim()) {
    res.status(503).json({
      error:
        'Admin authentication service is not configured.',
    });

    return;
  }

  // Verify JWT token
  const payload = verifyAdminToken(token);

  if (!payload) {
    if (cookieToken) {
      res.setHeader(
        'Set-Cookie',
        buildClearAdminCookieHeader(req)
      );
    }

    res.status(401).json({
      error:
        'Invalid or expired session. Please sign in again.',
    });

    return;
  }

  try {
    // Validate active single-device session
    const activeSession =
      await getActiveAdminSession();

    if (
      !activeSession ||
      activeSession.sessionId !== payload.sid ||
      activeSession.expiresAtMs <= Date.now()
    ) {
      if (cookieToken) {
        res.setHeader(
          'Set-Cookie',
          buildClearAdminCookieHeader(req)
        );
      }

      res.status(401).json({
        error:
          'Session ended because this account was signed in on another device or logged out.',
        code: 'SESSION_REPLACED',
      });

      return;
    }

    // Attach authenticated admin information
    req.adminEmail = payload.email;
    req.adminTokenPayload = payload;
    req.adminDeviceLabel =
      activeSession.deviceLabel;

    next();
  } catch (error) {
    console.error(
      '[QUBINEX auth] Session validation failed',
      safeErrorDetails(error)
    );

    // Temporary database failure is not
    // an invalid or expired authentication session.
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
      error:
        'Unable to validate active admin session.',
    });
  }
}