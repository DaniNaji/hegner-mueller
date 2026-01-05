import bcrypt from 'bcryptjs';
import { Router } from 'express';

import { query } from '../db/pool.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ ok: true });
});

router.post('/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  const normalizedEmail = typeof email === 'string' ? email.toLowerCase() : '';
  const pw = typeof password === 'string' ? password : '';

  if (!normalizedEmail || !pw) {
    return res.status(400).json({ error: 'INVALID_INPUT' });
  }

  const result = await query(
    'SELECT id, email, full_name, role, department, password_hash FROM users WHERE email = ?',
    [normalizedEmail]
  );

  const user = result.rows?.[0];
  if (!user) return res.status(401).json({ error: 'INVALID_CREDENTIALS' });

  const ok = await bcrypt.compare(pw, user.password_hash);
  if (!ok) return res.status(401).json({ error: 'INVALID_CREDENTIALS' });

  const safeUser = {
    id: String(user.id),
    email: user.email,
    full_name: user.full_name,
    role: user.role,
    department: user.department
  };

  const token = signToken(safeUser);
  return res.json({ token, user: safeUser });
});

router.get('/auth/me', requireAuth, async (req, res) => {
  res.json({ user: req.user });
});

export default router;
