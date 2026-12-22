import { Router } from 'express';
import { processWhatsAppWebhookPayload } from '../services/whatsappService.js';

const router = Router();

router.get('/whatsapp', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token && token === process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  return res.status(403).json({ ok: false, error: 'Webhook verification failed' });
});

router.post('/whatsapp', async (req, res) => {
  try {
    const result = await processWhatsAppWebhookPayload(req.body || {});
    return res.status(200).json({ ok: true, ...result });
  } catch (error) {
    console.error('WhatsApp webhook error:', error);
    return res.status(500).json({ ok: false });
  }
});

export default router;
