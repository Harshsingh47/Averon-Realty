import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { parseAllowedOrigins } from './lib/config.js';
import { PUBLIC_MEDIA_DIR, ensureStorageDirectories } from './lib/storage.js';
import { csrfOriginGuard } from './middleware/securityMiddleware.js';
import healthRoutes from './routes/health.js';
import authRoutes from './routes/auth.js';
import propertiesRoutes from './routes/properties.js';
import enquiriesRoutes from './routes/enquiries.js';
import submissionsRoutes from './routes/submissions.js';
import uploadsRoutes from './routes/uploads.js';
import portalRoutes from './routes/portal.js';
import adminRoutes from './routes/admin.js';
import salesRoutes from './routes/sales.js';
import siteConfigRoutes from './routes/siteConfig.js';
import webhooksRoutes from './routes/webhooks.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  ensureStorageDirectories();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        const allowed = parseAllowedOrigins();
        if (allowed.has(origin)) return callback(null, true);
        return callback(null, false);
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(csrfOriginGuard);

  // Serve ONLY public submission media (never private documents)
  app.use('/media/submissions', express.static(PUBLIC_MEDIA_DIR, { maxAge: '7d', immutable: true }));

  app.get('/', (_req, res) => {
    res.status(200).json({
      ok: true,
      service: 'averon-backend',
      message: 'AVERON Property Consultants REST API is running.',
      health: '/api/health',
    });
  });

  app.use('/api/health', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/properties', propertiesRoutes);
  app.use('/api/enquiries', enquiriesRoutes);
  app.use('/api/submissions', submissionsRoutes);
  app.use('/api/uploads', uploadsRoutes);
  app.use('/api/portal', portalRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/sales', salesRoutes);
  app.use('/api/site-config', siteConfigRoutes);
  app.use('/api/webhooks', webhooksRoutes);

  app.use((err, _req, res, next) => {
    if (err?.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ ok: false, error: 'Uploaded file exceeds maximum allowed size.' });
    }
    return next(err);
  });

  app.use((_req, res) => {
    res.status(404).json({ ok: false, error: 'Endpoint not found' });
  });

  return app;
}

const app = createApp();
export default app;
