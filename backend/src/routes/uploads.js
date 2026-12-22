import fs from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { prisma } from '../lib/prisma.js';
import {
  ALLOWED_DOC_MIME,
  ALLOWED_IMAGE_MIME,
  ALLOWED_VIDEO_MIME,
  MAX_DOC_BYTES,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  PRIVATE_DOCS_DIR,
  PUBLIC_MEDIA_DIR,
  buildSafeFilename,
  ensureStorageDirectories,
} from '../lib/storage.js';
import { attachAuthOptional, rateLimit, requireAuth } from '../middleware/authMiddleware.js';

const router = Router();
const uploadLimiter = rateLimit({ windowMs: 60000, max: 25, keyPrefix: 'media_upload' });
ensureStorageDirectories();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_VIDEO_BYTES,
    files: 12,
  },
});

router.post('/submission-media', uploadLimiter, attachAuthOptional, upload.array('files', 12), async (req, res) => {
  try {
    const kind = req.body?.kind || 'IMAGE'; // IMAGE | VIDEO | DRONE | DOCUMENT
    const files = req.files || [];

    if (!files.length) {
      return res.status(400).json({ ok: false, error: 'No files uploaded' });
    }

    const saved = [];
    for (const file of files) {
      if (kind === 'DOCUMENT') {
        if (!ALLOWED_DOC_MIME.includes(file.mimetype)) {
          return res.status(400).json({
            ok: false,
            error: `Invalid document format (${file.originalname}). Allowed: PDF, JPG, PNG.`,
          });
        }
        if (file.size > MAX_DOC_BYTES) {
          return res.status(400).json({
            ok: false,
            error: `Document ${file.originalname} exceeds 10 MB limit.`,
          });
        }

        const safeName = buildSafeFilename(file.originalname);
        await fs.writeFile(path.join(PRIVATE_DOCS_DIR, safeName), file.buffer);
        saved.push({
          kind: 'DOCUMENT',
          storageKey: safeName,
          originalFileName: file.originalname,
          mimeType: file.mimetype,
          fileSize: file.size,
          isPublic: false,
        });
      } else if (kind === 'VIDEO' || kind === 'DRONE') {
        if (!ALLOWED_VIDEO_MIME.includes(file.mimetype)) {
          return res.status(400).json({
            ok: false,
            error: `Invalid video format (${file.originalname}). Allowed: MP4, MOV.`,
          });
        }
        if (file.size > MAX_VIDEO_BYTES) {
          return res.status(400).json({
            ok: false,
            error: `Video ${file.originalname} exceeds 50 MB limit.`,
          });
        }

        const safeName = buildSafeFilename(file.originalname);
        await fs.writeFile(path.join(PUBLIC_MEDIA_DIR, safeName), file.buffer);
        saved.push({
          kind,
          mediaType: kind,
          storageKey: safeName,
          url: `/media/submissions/${safeName}`,
          originalFileName: file.originalname,
        });
      } else {
        if (!ALLOWED_IMAGE_MIME.includes(file.mimetype)) {
          return res.status(400).json({
            ok: false,
            error: `Invalid image format (${file.originalname}). Allowed: JPG, PNG, WebP.`,
          });
        }
        if (file.size > MAX_IMAGE_BYTES) {
          return res.status(400).json({
            ok: false,
            error: `Image ${file.originalname} exceeds 8 MB limit.`,
          });
        }

        const safeName = buildSafeFilename(file.originalname);
        await fs.writeFile(path.join(PUBLIC_MEDIA_DIR, safeName), file.buffer);
        saved.push({
          kind: 'IMAGE',
          mediaType: 'IMAGE',
          storageKey: safeName,
          url: `/media/submissions/${safeName}`,
          originalFileName: file.originalname,
        });
      }
    }

    return res.status(201).json({ ok: true, files: saved });
  } catch (error) {
    console.error('Upload error:', error);
    return res.status(500).json({ ok: false, error: 'Upload failed' });
  }
});

router.get('/private/:docId', requireAuth, async (req, res) => {
  try {
    const doc = await prisma.propertyDocument.findUnique({
      where: { id: req.params.docId },
      include: {
        submission: { select: { submitterUserId: true } },
      },
    });

    if (!doc) {
      return res.status(404).json({ ok: false, error: 'Document not found' });
    }

    const isOwner = doc.uploadedById === req.auth.user.id || doc.submission?.submitterUserId === req.auth.user.id;
    const isAdmin = req.auth.user.role === 'ADMIN';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ ok: false, error: 'Access denied' });
    }

    const targetPath = path.join(PRIVATE_DOCS_DIR, path.basename(doc.storageKey));
    return res.sendFile(targetPath);
  } catch (error) {
    console.error('Private doc read error:', error);
    return res.status(500).json({ ok: false, error: 'Unable to retrieve document' });
  }
});

export default router;
