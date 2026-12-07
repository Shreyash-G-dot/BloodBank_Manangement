import crypto from 'node:crypto';
import { Router } from 'express';

const router = Router();

const FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');
const revokedTokens = new Set();
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;

function getAuthConfig() {
  return {
    username: process.env.ADMIN_USERNAME || '',
    password: process.env.ADMIN_PASSWORD || '',
    secret: process.env.AUTH_SECRET || FALLBACK_SECRET,
  };
}

function safeEqualText(a, b) {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signToken(payload, secret) {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyToken(token) {
  if (!token || revokedTokens.has(token)) return null;
  const parts = String(token).split('.');
  if (parts.length !== 2) return null;

  const [encoded, sig] = parts;
  const { secret } = getAuthConfig();
  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  if (!safeEqualText(sig, expectedSig)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload || payload.role !== 'admin' || Date.now() > Number(payload.exp)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Admin authentication required.' });
  }
  req.admin = payload;
  return next();
}

router.post('/login', (req, res) => {
  const { username = '', password = '' } = req.body || {};
  const config = getAuthConfig();

  if (!config.username || !config.password) {
    return res.status(503).json({
      error: 'Admin credentials are not configured in server/.env.',
    });
  }

  const validUser = safeEqualText(username.trim(), config.username);
  const validPass = safeEqualText(password, config.password);

  if (!validUser || !validPass) {
    return res.status(401).json({ error: 'Invalid admin username or password.' });
  }

  const now = Date.now();
  const payload = {
    sub: config.username,
    role: 'admin',
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const token = signToken(payload, config.secret);

  return res.json({
    token,
    user: {
      username: config.username,
      role: 'admin',
    },
    expiresAt: new Date(payload.exp).toISOString(),
  });
});

router.get('/me', requireAdmin, (req, res) => {
  res.json({
    authenticated: true,
    user: {
      username: req.admin.sub,
      role: req.admin.role,
    },
    expiresAt: new Date(req.admin.exp).toISOString(),
  });
});

router.post('/logout', (req, res) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (token) {
    revokedTokens.add(token);
  }
  res.json({ ok: true });
});

export default router;
