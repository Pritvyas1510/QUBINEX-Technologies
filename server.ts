
import 'dotenv/config';
import express from 'express';
import path from 'path';

import {
  connectDatabase,
  isMongoConnected,
} from './server/config/database.ts';

import { handleApiErrors } from './server/middleware/apiErrors.ts';
import { handleUploadErrors } from './server/middleware/uploadMiddleware.ts';
import adminRoutes from './server/routes/adminRoutes.ts';
import authRoutes from './server/routes/authRoutes.ts';
import publicRoutes from './server/routes/publicRoutes.ts';
import { getMailerMode } from './server/services/mailerService.ts';
import { isCloudinaryConfigured } from './server/services/cloudinaryService.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  console.log('\n🚀 Starting QUBINEX Technologies Server...\n');

  // Database connection
  await connectDatabase();

  if (isMongoConnected()) {
    console.log('✅ MongoDB Connected Successfully');
  } else {
    console.warn('⚠️ MongoDB Not Connected');
    console.warn('⚠️ Using In-Memory Database');
  }

  // Cloudinary configuration
  if (isCloudinaryConfigured()) {
    console.log('✅ Cloudinary Configured Successfully');
  } else {
    console.warn('⚠️ Cloudinary Not Configured');
    console.warn('⚠️ Using Local Media Storage');
  }

  console.log('Email provider:', getMailerMode());
  if (!process.env.SESSION_SECRET?.trim()) console.warn('SESSION_SECRET missing: admin login and OTP are unavailable.');
  if (process.env.MONGODB_URI?.trim() && !isMongoConnected()) {
    console.warn('Configured database is unavailable. Writes will be rejected instead of silently using temporary storage.');
  }
  const app = express();

  // Express configuration
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  app.use('/api', (req, res, next) => {
    if ((process.env.MONGODB_URI?.trim() || IS_PROD) && !isMongoConnected()
      && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      if (req.path === '/admin/database/retry') { next(); return; }
      res.status(503).json({ error: 'Database unavailable. Please try again later.' });
      return;
    }
    next();
  });

  // Mount MVC API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api', publicRoutes);

  console.log('✅ API Routes Initialized Successfully');

  // Multer upload error handling
  app.use(handleUploadErrors);
  app.use(handleApiErrors);

  app.use('/api', (_req, res) => { res.status(404).json({ error: 'API endpoint not found' }); });

  // Development and production configuration
  if (!IS_PROD) {
    const { createServer: createViteServer } =
      await import('vite');

    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.use(vite.middlewares);

    console.log('✅ Vite Development Server Initialized');
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');

    app.use(express.static(distDir));

    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });

    console.log('✅ Production Build Initialized');
  }

  // Start Express server
  app.listen(PORT, '0.0.0.0', () => {
    console.log('\n==========================================');
    console.log('       QUBINEX TECHNOLOGIES SERVER');
    console.log('==========================================');
    console.log('🟢 Status      : Running');
    console.log(`🌐 Server URL  : http://localhost:${PORT}`);
    console.log(`🔌 Port        : ${PORT}`);
    console.log(`⚙️  Environment : ${IS_PROD ? 'Production' : 'Development'}`);
    console.log(`🗄️  Database    : ${isMongoConnected() ? 'MongoDB' : 'In-Memory'}`);
    console.log(`☁️  Storage     : ${isCloudinaryConfigured() ? 'Cloudinary' : 'Local'}`);
    console.log('==========================================\n');
  });
}

startServer().catch((err) => {
  console.error('\n❌ Fatal Server Startup Error:', err);
  process.exit(1);
});
