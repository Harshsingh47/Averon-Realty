import { Router } from 'express';
import { getPublicSiteSettings } from '../services/whatsappService.js';

const router = Router();

router.get('/', async (_req, res) => {
  const settings = await getPublicSiteSettings();
  return res.json({ ok: true, ...settings });
});

export default router;
