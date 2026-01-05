import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';
import { query } from '../db/pool.js';

export const signToken = (user) => {
  return jwt.sign(
    {
      sub: String(user.id),
      role: user.role,
      department: user.department || null
    },
    env.jwtSecret,
    { expiresIn: '7d' }
  );
};

export const authMiddleware = async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next();
  }

  const token = header.slice('Bearer '.length);

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const userId = String(payload.sub);
    if (!userId) return next();

    const result = await query(
      'SELECT id, email, full_name, role, department FROM users WHERE id = ?',
      [userId]
    );

    const user = result.rows?.[0];
    if (!user) return next();

    req.user = {
      id: String(user.id),
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      department: user.department
    };

    return next();
  } catch (_err) {
    return next();
  }
};

export const requireAuth = (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'UNAUTHORIZED' });
  return next();
};

export const requireAdmin = (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'UNAUTHORIZED' });
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'FORBIDDEN' });
  return next();
};
