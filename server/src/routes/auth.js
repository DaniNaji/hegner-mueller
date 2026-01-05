import bcrypt from 'bcryptjs';
import { Router } from 'express';

import { query } from '../db/pool.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ ok: true });
});

router.post('/auth/login', async (req, res) => {
  // #region agent log
  const fs = await import('fs'); fs.appendFileSync('c:\\Users\\farah\\Documents\\GitHub\\hegner-mueller\\.cursor\\debug.log', JSON.stringify({location:'auth.js:13',message:'Login request received',data:{hasBody:!!req.body,email:req.body?.email,headers:req.headers},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'A,D'})+'\n');
  // #endregion
  
  const { email, password } = req.body || {};
  const normalizedEmail = typeof email === 'string' ? email.toLowerCase() : '';
  const pw = typeof password === 'string' ? password : '';

  if (!normalizedEmail || !pw) {
    // #region agent log
    fs.appendFileSync('c:\\Users\\farah\\Documents\\GitHub\\hegner-mueller\\.cursor\\debug.log', JSON.stringify({location:'auth.js:21',message:'Invalid input',data:{normalizedEmail,pwLength:pw.length},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'C'})+'\n');
    // #endregion
    return res.status(400).json({ error: 'INVALID_INPUT' });
  }

  const result = await query(
    'SELECT id, email, full_name, role, department, password_hash FROM users WHERE email = ?',
    [normalizedEmail]
  );

  // #region agent log
  fs.appendFileSync('c:\\Users\\farah\\Documents\\GitHub\\hegner-mueller\\.cursor\\debug.log', JSON.stringify({location:'auth.js:32',message:'User query result',data:{foundUser:!!result.rows?.[0],rowCount:result.rows?.length,email:normalizedEmail},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'B,E'})+'\n');
  // #endregion

  const user = result.rows?.[0];
  if (!user) return res.status(401).json({ error: 'INVALID_CREDENTIALS' });

  const ok = await bcrypt.compare(pw, user.password_hash);
  
  // #region agent log
  fs.appendFileSync('c:\\Users\\farah\\Documents\\GitHub\\hegner-mueller\\.cursor\\debug.log', JSON.stringify({location:'auth.js:42',message:'Password compare result',data:{passwordMatch:ok,hasHash:!!user.password_hash},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'C'})+'\n');
  // #endregion
  
  if (!ok) return res.status(401).json({ error: 'INVALID_CREDENTIALS' });

  const safeUser = {
    id: String(user.id),
    email: user.email,
    full_name: user.full_name,
    role: user.role,
    department: user.department
  };

  const token = signToken(safeUser);
  
  // #region agent log
  fs.appendFileSync('c:\\Users\\farah\\Documents\\GitHub\\hegner-mueller\\.cursor\\debug.log', JSON.stringify({location:'auth.js:59',message:'Login successful',data:{userId:safeUser.id,hasToken:!!token},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'A'})+'\n');
  // #endregion
  
  return res.json({ token, user: safeUser });
});

router.get('/auth/me', requireAuth, async (req, res) => {
  res.json({ user: req.user });
});

export default router;
