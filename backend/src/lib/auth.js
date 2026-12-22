import crypto from 'node:crypto';
import { prisma } from './prisma.js';

export const AUTH_COOKIE_NAME = process.env.AUTH_COOKIE_NAME || 'averon_session';
const SESSION_TTL_DAYS = 7;

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function parseCookies(cookieHeader = '') {
  const cookies = {};
  if (!cookieHeader) return cookies;
  cookieHeader.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      cookies[k] = decodeURIComponent(v);
    }
  });
  return cookies;
}

function getCookieOptions(expiresAt) {
  const isDeployed = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  return {
    httpOnly: true,
    sameSite: isDeployed ? 'none' : 'lax',
    secure: isDeployed,
    path: '/',
    ...(expiresAt ? { expires: expiresAt } : {}),
  };
}

export function setSessionCookie(res, rawToken, expiresAt) {
  res.cookie(AUTH_COOKIE_NAME, rawToken, getCookieOptions(expiresAt));
}

export function clearSessionCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, getCookieOptions());
}

export async function createUserSession(userId, req) {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await prisma.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
      ipAddress: req?.ip || null,
      userAgent: req?.get?.('user-agent')?.slice(0, 250) || null,
    },
  });

  return { rawToken, expiresAt };
}

export async function getSessionUserFromRequest(req) {
  const cookies = parseCookies(req.headers.cookie || '');
  const bearer = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.slice(7).trim()
    : null;
  const rawToken = cookies[AUTH_COOKIE_NAME] || bearer;
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          status: true,
          deletedAt: true,
          role: { select: { code: true, name: true } },
          profile: true,
          agentProfile: true,
        },
      },
    },
  });

  if (!session || session.expiresAt < new Date()) {
    if (session) {
      await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    }
    return null;
  }

  if (!session.user || session.user.deletedAt || session.user.status === 'SUSPENDED') {
    return null;
  }

  return {
    sessionId: session.id,
    user: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      phone: session.user.phone,
      status: session.user.status,
      role: session.user.role.code,
      roleName: session.user.role.name,
      profile: session.user.profile,
      agentProfile: session.user.agentProfile,
    },
  };
}
