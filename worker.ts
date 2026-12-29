
import express from 'express';
import { handleAsNodeRequest } from 'cloudflare:node';

import {
  enableWorkerDatabaseMode,
  withWorkerDatabase,
} from './server/config/database.ts';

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

// Initialize existing Express application
const app = express();

app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(express.json({ limit: '1mb' }));

// Existing MVC routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', publicRoutes);

// Upload error handling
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

    // Validate backend configuration
    if (!env.MONGODB_URI || !env.SESSION_SECRET) {
      return Response.json(
        {
          error: 'Backend configuration is incomplete',
        },
        { status: 503 }
      );
    }

    try {
      return await withWorkerDatabase(
        env.MONGODB_URI,
        async () => {
          return await handleAsNodeRequest(
            PORT,
            request
          );
        }
      );
    } catch {
      console.error(
        '[QUBINEX Worker] Backend request failed'
      );

      return Response.json(
        { error: 'Backend server unavailable' },
        { status: 503 }
      );
    }
  },
};
