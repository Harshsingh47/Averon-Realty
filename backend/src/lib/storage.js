import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const STORAGE_ROOT = process.env.VERCEL
  ? '/tmp/averon-storage'
  : path.resolve(__dirname, '../../storage');
export const PUBLIC_MEDIA_DIR = path.join(STORAGE_ROOT, 'public', 'submissions');
export const PRIVATE_DOCS_DIR = path.join(STORAGE_ROOT, 'private', 'documents');

export function ensureStorageDirectories() {
  fs.mkdirSync(PUBLIC_MEDIA_DIR, { recursive: true });
  fs.mkdirSync(PRIVATE_DOCS_DIR, { recursive: true });
}

export const ALLOWED_IMAGE_MIME = ['image/jpeg', 'image/png', 'image/webp'];
export const ALLOWED_VIDEO_MIME = ['video/mp4', 'video/quicktime'];
export const ALLOWED_DOC_MIME = ['application/pdf', 'image/jpeg', 'image/png'];

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
export const MAX_DOC_BYTES = 10 * 1024 * 1024;

export function buildSafeFilename(originalName = 'file') {
  const ext = path.extname(originalName).toLowerCase().replace(/[^a-z0-9.]/g, '') || '.bin';
  const unique = crypto.randomBytes(10).toString('hex');
  return `${Date.now()}-${unique}${ext}`;
}
