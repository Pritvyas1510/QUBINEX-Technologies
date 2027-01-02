import express from 'express';
import { handleAsNodeRequest } from 'cloudflare:node';

import {
  enableWorkerDatabaseMode,
  withWorkerDatabase,
} from './server/config/database.ts';

import {
  isDatabaseUnavailable,
  safeErrorDetails,
} from './server/config/workerDatabaseLifecycle.ts';

import {
  ADMIN_COOKIE_NAME,
  extractBearerToken,
  parseCookieHeader,
} from './server/services/authService.ts';

import { handleApiErrors } from './server/middleware/apiErrors.ts';
import { handleUploadErrors } from './server/middleware/uploadMiddleware.ts';

import adminRoutes from './server/routes/adminRoutes.ts';
import authRoutes from './server/routes/authRoutes.ts';
import publicRoutes from './server/routes/publicRoutes.ts';

interface Env {
  MONGODB_URI?: string;
  SESSION_SECRET?: string;

  ASSETS: {
    fetch(request: Request): Promise<Response>;
  };
}

const PORT = 3000;

enableWorkerDatabaseMode();

// Initialize Express application
const app = express();

app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(express.json({ limit: '1mb' }));

// MVC routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', publicRoutes);

// Error handling middleware
app.use(handleUploadErrors);
app.use(handleApiErrors);

// Unknown API endpoint
app.use('/api', (_req, res) => {
  res.status(404).json({
    error: 'API endpoint not found',
  });
});

// Register internal HTTP server in Workers
app.listen(PORT);

// Cloudflare Worker handler
export default {
  async fetch(
    request: Request,
    env: Env
  ): Promise<Response> {
    const url = new URL(request.url);

    // Serve React frontend
    if (
      url.pathname !== '/api' &&
      !url.pathname.startsWith('/api/')
    ) {
      return env.ASSETS.fetch(request);
    }

    const startedAt = Date.now();
    const requestId = crypto.randomUUID();

    const routeGroup =
      url.pathname.startsWith('/api/auth/')
        ? 'auth'
        : url.pathname.startsWith('/api/admin/')
          ? 'admin'
          : 'public';

    const diagnostic = {
      requestId,
      routeGroup,
    };

    // Validate backend configuration
    if (
      !env.MONGODB_URI?.trim() ||
      !env.SESSION_SECRET?.trim()
    ) {
      console.error(
        '[QUBINEX Worker] Configuration incomplete',
        {
          ...diagnostic,
          mongoConfigured: Boolean(
            env.MONGODB_URI?.trim()
          ),
          sessionConfigured: Boolean(
            env.SESSION_SECRET?.trim()
          ),
        }
      );

      return unavailable(
        requestId,
        'BACKEND_CONFIGURATION'
      );
    }

    // Avoid unnecessary MongoDB connections
    // when public visitors have no admin credentials.
    if (
      request.method === 'GET' &&
      url.pathname === '/api/auth/me' &&
      !parseCookieHeader(
        request.headers.get('cookie') ?? undefined,
        ADMIN_COOKIE_NAME
      ) &&
      !extractBearerToken(
        request.headers.get('authorization') ??
          undefined
      )
    ) {
      return Response.json(
        {
          error: 'Authentication required.',
        },
        {
          status: 401,
          headers: {
            'Cache-Control': 'no-store',
          },
        }
      );
    }

    let stage:
      | 'database-connect'
      | 'request-handler' = 'database-connect';

    try {
      const response = await withWorkerDatabase(
        env.MONGODB_URI,
        async () => {
          stage = 'request-handler';

          return handleAsNodeRequest(
            PORT,
            request
          );
        }
      );

      // Log backend errors with request tracking
      if (response.status >= 500) {
        console.error(
          '[QUBINEX Worker] API response failed',
          {
            ...diagnostic,
            stage,
            status: response.status,
            elapsedMs: Date.now() - startedAt,
          }
        );

        const headers = new Headers(
          response.headers
        );

        headers.set(
          'X-Request-ID',
          requestId
        );

        headers.set(
          'Cache-Control',
          'no-store'
        );

        if (response.status === 503) {
          headers.set('Retry-After', '3');
        }

        return new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers,
        });
      }

      return response;
    } catch (error) {
      console.error(
        '[QUBINEX Worker] Backend request failed',
        {
          ...diagnostic,
          stage,
          elapsedMs: Date.now() - startedAt,
          ...safeErrorDetails(error),
        }
      );

      if (
        stage === 'database-connect' ||
        isDatabaseUnavailable(error)
      ) {
        return unavailable(
          requestId,
          'DATABASE_UNAVAILABLE'
        );
      }

      return unavailable(
        requestId,
        'BACKEND_UNAVAILABLE'
      );
    }
  },
};

// Standard service unavailable response
function unavailable(
  requestId: string,
  code: string
): Response {
  return Response.json(
    {
      error:
        'Service temporarily unavailable. Please try again shortly.',
      code,
      requestId,
    },
    {
      status: 503,
      headers: {
        'Cache-Control': 'no-store',
        'Retry-After': '3',
        'X-Request-ID': requestId,
      },
    }
  );
}