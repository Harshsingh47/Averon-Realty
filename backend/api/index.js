import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';

const app = createApp();

// Prune expired sessions lazily without blocking serverless cold starts
prisma.session
  .deleteMany({ where: { expiresAt: { lt: new Date() } } })
  .catch(() => {});

export default app;
