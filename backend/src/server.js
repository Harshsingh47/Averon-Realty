import { createApp } from './app.js';
import { BACKEND_CONFIG } from './lib/config.js';
import { prisma } from './lib/prisma.js';

const app = createApp();

// Prune expired sessions at boot (non-blocking)
prisma.session
  .deleteMany({ where: { expiresAt: { lt: new Date() } } })
  .catch(() => {});

app.listen(BACKEND_CONFIG.port, () => {
  console.log(`AVERON backend API listening on http://localhost:${BACKEND_CONFIG.port}`);
});
