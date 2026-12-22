import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { queueAndSendEmail } from '../services/emailService.js';
import { getPublicSiteSettings } from '../services/whatsappService.js';
import {
  clearSessionCookie,
  createUserSession,
  hashPassword,
  setSessionCookie,
  verifyPassword,
} from '../lib/auth.js';
import { cleanString, isValidEmail, isValidPhone, normalizePhone } from '../lib/validation.js';
import { rateLimit, requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

function formatAuthUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    status: user.status,
    role: user.role?.code || user.role,
    roleName: user.role?.name || user.roleName,
    profile: user.profile || null,
    agentProfile: user.agentProfile || null,
  };
}

router.post('/register', rateLimit({ windowMs: 60000, max: 12, keyPrefix: 'register' }), async (req, res) => {
  try {
    const body = req.body || {};
    const name = cleanString(body.name, 120);
    const email = cleanString(body.email, 150).toLowerCase();
    const phone = normalizePhone(body.phone || '');
    const password = typeof body.password === 'string' ? body.password : '';
    const accountType = body.accountType === 'AGENT_BROKER' ? 'AGENT_BROKER' : 'PROPERTY_OWNER';

    if (!name || !isValidEmail(email) || !isValidPhone(phone) || password.length < 8) {
      return res.status(400).json({
        ok: false,
        error: 'Provide valid name, email, phone number, and a password of at least 8 characters.',
      });
    }

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { phone }] },
    });
    if (existing) {
      return res.status(409).json({
        ok: false,
        error: 'An account with this email or mobile number already exists.',
      });
    }

    const role = await prisma.role.findUnique({ where: { code: accountType } });
    if (!role) {
      return res.status(500).json({ ok: false, error: 'Account role configuration missing' });
    }

    const districts = Array.isArray(body.operatingDistricts)
      ? body.operatingDistricts.map((d) => cleanString(d, 60)).filter(Boolean)
      : cleanString(body.operatingDistricts || '', 250)
          .split(',')
          .map((d) => d.trim())
          .filter(Boolean);

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          roleId: role.id,
          name,
          email,
          phone,
          passwordHash: hashPassword(password),
          status: 'ACTIVE',
          profile: {
            create: {
              whatsappNumber: normalizePhone(body.whatsappNumber || '') || phone,
              preferredContactMethod: cleanString(body.preferredContactMethod || 'WhatsApp', 40),
              city: cleanString(body.city || '', 80) || null,
              state: cleanString(body.state || '', 80) || null,
            },
          },
          agentProfile:
            accountType === 'AGENT_BROKER'
              ? {
                  create: {
                    agencyName: cleanString(body.agencyName || '', 150) || null,
                    reraNumber: cleanString(body.reraNumber || '', 80) || null,
                    operatingDistricts: districts,
                    approvalStatus: 'PENDING',
                  },
                }
              : undefined,
        },
        include: {
          role: { select: { code: true, name: true } },
          profile: true,
          agentProfile: true,
        },
      });

      await tx.auditLog.create({
        data: {
          actorUserId: created.id,
          actorRole: accountType,
          action: 'USER_REGISTERED',
          entityType: 'User',
          entityId: created.id,
          metadataJson: { role: accountType },
        },
      });

      return created;
    });

    if (accountType === 'AGENT_BROKER') {
      const settings = await getPublicSiteSettings();
      await queueAndSendEmail({
        recipientEmail: settings.officialEmail,
        templateKey: 'NEW_AGENT_REGISTRATION',
        subject: `New Agent Registration: ${name}`,
        payload: { userId: user.id, name, email, phone, agencyName: body.agencyName || null },
      });
    }

    const { rawToken, expiresAt } = await createUserSession(user.id, req);
    setSessionCookie(res, rawToken, expiresAt);

    return res.status(201).json({
      ok: true,
      user: formatAuthUser(user),
    });
  } catch (error) {
    console.error('POST /api/auth/register error:', error);
    return res.status(500).json({ ok: false, error: 'Registration failed' });
  }
});

router.post('/login', rateLimit({ windowMs: 60000, max: 15, keyPrefix: 'login' }), async (req, res) => {
  try {
    const email = cleanString(req.body?.email || '', 150).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ ok: false, error: 'Email and password are required.' });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        role: { select: { code: true, name: true } },
        profile: true,
        agentProfile: true,
      },
    });

    if (!user || user.deletedAt || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ ok: false, error: 'Invalid email or password.' });
    }

    if (user.status === 'SUSPENDED') {
      return res.status(403).json({ ok: false, error: 'Account is suspended. Contact AVERON administration.' });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const { rawToken, expiresAt } = await createUserSession(user.id, req);
    setSessionCookie(res, rawToken, expiresAt);

    await prisma.auditLog.create({
      data: {
        actorUserId: user.id,
        actorRole: user.role.code,
        action: 'USER_LOGIN',
        entityType: 'User',
        entityId: user.id,
        ipAddress: req.ip || null,
      },
    });

    return res.json({
      ok: true,
      user: formatAuthUser(user),
    });
  } catch (error) {
    console.error('POST /api/auth/login error:', error);
    return res.status(500).json({ ok: false, error: 'Login failed' });
  }
});

router.post('/logout', async (req, res) => {
  try {
    const cookieHeader = req.headers.cookie || '';
    const match = cookieHeader.match(new RegExp(`${process.env.AUTH_COOKIE_NAME || 'averon_session'}=([^;]+)`));
    if (match?.[1]) {
      const { hashToken } = await import('../lib/auth.js');
      await prisma.session.deleteMany({
        where: { tokenHash: hashToken(decodeURIComponent(match[1])) },
      });
    }
  } catch {
    // ignore cleanup error
  }
  clearSessionCookie(res);
  return res.json({ ok: true });
});

router.get('/me', requireAuth, async (req, res) => {
  return res.json({ ok: true, user: req.auth.user });
});

router.patch('/profile', requireAuth, async (req, res) => {
  try {
    const body = req.body || {};
    const name = cleanString(body.name || req.auth.user.name, 120);
    const phone = body.phone ? normalizePhone(body.phone) : req.auth.user.phone;

    if (!name || (phone && !isValidPhone(phone))) {
      return res.status(400).json({ ok: false, error: 'Please provide a valid name and phone number.' });
    }

    const updated = await prisma.user.update({
      where: { id: req.auth.user.id },
      data: {
        name,
        phone,
        profile: {
          upsert: {
            create: {
              whatsappNumber: normalizePhone(body.whatsappNumber || '') || phone,
              preferredContactMethod: cleanString(body.preferredContactMethod || 'WhatsApp', 40),
              city: cleanString(body.city || '', 80) || null,
              state: cleanString(body.state || '', 80) || null,
              address: cleanString(body.address || '', 250) || null,
            },
            update: {
              whatsappNumber: body.whatsappNumber ? normalizePhone(body.whatsappNumber) : undefined,
              preferredContactMethod: body.preferredContactMethod
                ? cleanString(body.preferredContactMethod, 40)
                : undefined,
              city: body.city !== undefined ? cleanString(body.city, 80) || null : undefined,
              state: body.state !== undefined ? cleanString(body.state, 80) || null : undefined,
              address: body.address !== undefined ? cleanString(body.address, 250) || null : undefined,
            },
          },
        },
        agentProfile:
          req.auth.user.role === 'AGENT_BROKER'
            ? {
                upsert: {
                  create: {
                    agencyName: cleanString(body.agencyName || '', 150) || null,
                    reraNumber: cleanString(body.reraNumber || '', 80) || null,
                  },
                  update: {
                    agencyName: body.agencyName !== undefined ? cleanString(body.agencyName, 150) || null : undefined,
                    reraNumber: body.reraNumber !== undefined ? cleanString(body.reraNumber, 80) || null : undefined,
                  },
                },
              }
            : undefined,
      },
      include: {
        role: { select: { code: true, name: true } },
        profile: true,
        agentProfile: true,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorUserId: updated.id,
        actorRole: updated.role.code,
        action: 'PROFILE_UPDATED',
        entityType: 'User',
        entityId: updated.id,
      },
    });

    return res.json({ ok: true, user: formatAuthUser(updated) });
  } catch (error) {
    console.error('PATCH /api/auth/profile error:', error);
    return res.status(500).json({ ok: false, error: 'Unable to update profile' });
  }
});

export default router;
