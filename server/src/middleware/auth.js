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
    // #region agent log
    const fs = await import('fs'); fs.appendFileSync('c:\\Users\\farah\\Documents\\GitHub\\hegner-mueller\\.cursor\\debug.log', JSON.stringify({location:'auth.js:20',message:'authMiddleware: no bearer token',data:{hasHeader:!!header},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'G'})+'\\n');
    // #endregion
    return next();
  }

  const token = header.slice('Bearer '.length);

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const userId = String(payload.sub); // Keep as string, don't convert to number
    if (!userId) return next();

    // #region agent log
    const fs = await import('fs'); fs.appendFileSync('c:\\Users\\farah\\Documents\\GitHub\\hegner-mueller\\.cursor\\debug.log', JSON.stringify({location:'auth.js:35',message:'authMiddleware: token verified, querying user',data:{userId},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'G,H'})+'\\n');
    // #endregion

    const result = await query(
      'SELECT id, email, full_name, role, department FROM users WHERE id = ?',
      [userId]
    );

    // #region agent log
    fs.appendFileSync('c:\\Users\\farah\\Documents\\GitHub\\hegner-mueller\\.cursor\\debug.log', JSON.stringify({location:'auth.js:43',message:'authMiddleware: user query result',data:{foundUser:!!result.rows?.[0],rowCount:result.rows?.length},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H'})+'\\n');
    // #endregion

    const user = result.rows?.[0];
    if (!user) return next();

    req.user = {
      id: String(user.id),
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      department: user.department
    };

    // #region agent log
    fs.appendFileSync('c:\\Users\\farah\\Documents\\GitHub\\hegner-mueller\\.cursor\\debug.log', JSON.stringify({location:'auth.js:58',message:'authMiddleware: user authenticated',data:{userId:req.user.id,userRole:req.user.role},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'F'})+'\\n');
    // #endregion

    return next();
  } catch (_err) {
    // #region agent log
    const fs = await import('fs'); fs.appendFileSync('c:\\Users\\farah\\Documents\\GitHub\\hegner-mueller\\.cursor\\debug.log', JSON.stringify({location:'auth.js:65',message:'authMiddleware: exception',data:{error:_err.message,errorType:_err.constructor.name},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'G,H'})+'\\n');
    // #endregion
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
