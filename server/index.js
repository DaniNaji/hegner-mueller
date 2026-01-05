import bcrypt from 'bcryptjs';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import pg from 'pg';
import { fileURLToPath } from 'url';

import { MOCK_GUIDES } from './mockData.js';

dotenv.config();

const { Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.disable('x-powered-by');
app.use(cors({
  origin: ['http://localhost:5173', 'http://192.168.56.1:5173'],
  credentials: true
}));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

const jwtSecret = process.env.JWT_SECRET;
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is required');
}

if (!jwtSecret) {
  throw new Error('JWT_SECRET is required');
}

const pool = new Pool({
  connectionString: databaseUrl,
  ssl: databaseUrl.includes('localhost') ? false : { rejectUnauthorized: false }
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

const query = (text, params) => pool.query(text, params);

const ensureSchema = async () => {
  await query(
    `CREATE TABLE IF NOT EXISTS users (
      id BIGSERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      department TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`
  );

  await query(
    `CREATE TABLE IF NOT EXISTS guides (
      id BIGSERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      priority TEXT NOT NULL,
      status TEXT NOT NULL,
      tags JSONB NOT NULL DEFAULT '[]'::jsonb,
      department TEXT NOT NULL,
      step_details JSONB NOT NULL DEFAULT '[]'::jsonb,
      steps INTEGER NOT NULL DEFAULT 0,
      files INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`
  );

  await query(
    `CREATE TABLE IF NOT EXISTS documents (
      id BIGSERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      size TEXT NOT NULL,
      department TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      upload_date DATE NOT NULL,
      mime_type TEXT NOT NULL,
      data BYTEA NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`
  );
};

const ensureInitialAdmin = async () => {
  const existing = await query('SELECT COUNT(*)::int AS count FROM users');
  const userCount = existing.rows?.[0]?.count || 0;
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME || 'Admin';

  if (userCount > 0) return;

  if (adminEmail && adminPassword) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await query(
      'INSERT INTO users (email, full_name, password_hash, role, department) VALUES ($1, $2, $3, $4, $5)',
      [adminEmail.toLowerCase(), adminName, passwordHash, 'admin', 'Allgemein']
    );
    return;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('No users exist yet. Set ADMIN_EMAIL and ADMIN_PASSWORD to create the initial admin.');
  }

  if (process.env.NODE_ENV !== 'production') {
    const passwordHash = await bcrypt.hash('admin123', 12);
    await query(
      'INSERT INTO users (email, full_name, password_hash, role, department) VALUES ($1, $2, $3, $4, $5)',
      ['admin@local.dev', 'Admin', passwordHash, 'admin', 'Allgemein']
    );
  }
};

const ensureInitialGuides = async () => {
  const existing = await query('SELECT COUNT(*)::int AS count FROM guides');
  const guideCount = existing.rows?.[0]?.count || 0;
  if (guideCount > 0) return;

  const shouldSeed = process.env.NODE_ENV !== 'production' || process.env.SEED_SAMPLE_DATA === 'true';
  if (!shouldSeed) return;

  for (const g of MOCK_GUIDES) {
    const title = typeof g.title === 'string' ? g.title : '';
    const description = typeof g.description === 'string' ? g.description : '';
    const category = typeof g.category === 'string' ? g.category : 'Allgemein';
    const priority = typeof g.priority === 'string' ? g.priority : 'Mittel';
    const status = typeof g.status === 'string' ? g.status : 'Veröffentlicht';
    const department = typeof g.department === 'string' ? g.department : 'Allgemein';
    const tags = Array.isArray(g.tags) ? g.tags : [];
    const stepDetails = Array.isArray(g.stepDetails) ? g.stepDetails : [];
    const steps = typeof g.steps === 'number' ? g.steps : stepDetails.length;

    if (!title || !description) continue;

    await query(
      `INSERT INTO guides (title, description, category, priority, status, tags, department, step_details, steps, files)
       VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8::jsonb,$9,$10)`,
      [
        title,
        description,
        category,
        priority,
        status,
        JSON.stringify(tags),
        department,
        JSON.stringify(stepDetails),
        steps,
        0
      ]
    );
  }
};

const signToken = (user) => {
  return jwt.sign(
    {
      sub: String(user.id),
      role: user.role,
      department: user.department || null
    },
    jwtSecret,
    { expiresIn: '7d' }
  );
};

const authMiddleware = async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next();
  }

  const token = header.slice('Bearer '.length);
  try {
    const payload = jwt.verify(token, jwtSecret);
    const userId = String(payload.sub); // Keep as string, don't convert to number
    console.log('Auth middleware - userId:', userId);
    if (!userId) return next();

    const result = await query(
      'SELECT id, email, full_name, role, department FROM users WHERE id = $1',
      [userId]
    );
    console.log('Auth middleware - query result:', result);
    const user = result.rows?.[0];
    if (!user) {
      console.log('Auth middleware - user not found');
      return next();
    }

    req.user = {
      id: String(user.id),
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      department: user.department
    };
    return next();
  } catch (err) {
    console.log('Auth middleware - JWT validation error:', err.message);
    return next();
  }
};

const requireAuth = (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'UNAUTHORIZED' });
  return next();
};

const requireAdmin = (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'UNAUTHORIZED' });
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'FORBIDDEN' });
  return next();
};

app.use(authMiddleware);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  const normalizedEmail = typeof email === 'string' ? email.toLowerCase() : '';
  const pw = typeof password === 'string' ? password : '';

  if (!normalizedEmail || !pw) {
    return res.status(400).json({ error: 'INVALID_INPUT' });
  }

  const result = await query(
    'SELECT id, email, full_name, role, department, password_hash FROM users WHERE email = $1',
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

app.get('/api/auth/me', requireAuth, async (req, res) => {
  res.json({ user: req.user });
});

app.get('/api/users', requireAdmin, async (_req, res) => {
  const result = await query(
    'SELECT id::text AS id, email, full_name, role, department, created_at FROM users ORDER BY id ASC'
  );
  res.json({ users: result.rows });
});

app.post('/api/users', requireAdmin, async (req, res) => {
  const { email, password, full_name, role, department } = req.body || {};
  const normalizedEmail = typeof email === 'string' ? email.toLowerCase() : '';
  const pw = typeof password === 'string' ? password : '';
  const name = typeof full_name === 'string' ? full_name : '';
  const r = role === 'admin' ? 'admin' : 'mitarbeiter';
  const dept = typeof department === 'string' ? department : null;

  if (!normalizedEmail || !pw || !name) {
    return res.status(400).json({ error: 'INVALID_INPUT' });
  }

  const passwordHash = await bcrypt.hash(pw, 12);

  try {
    const result = await query(
      'INSERT INTO users (email, full_name, password_hash, role, department) VALUES ($1, $2, $3, $4, $5) RETURNING id::text AS id, email, full_name, role, department, created_at',
      [normalizedEmail, name, passwordHash, r, dept]
    );
    return res.status(201).json({ user: result.rows[0] });
  } catch (_err) {
    return res.status(409).json({ error: 'EMAIL_EXISTS' });
  }
});

app.get('/api/guides', requireAuth, async (_req, res) => {
  const result = await query(
    `SELECT
      id::text AS id,
      title,
      description,
      category,
      priority,
      status,
      tags,
      department,
      step_details AS "stepDetails",
      steps,
      files
    FROM guides
    ORDER BY id ASC`
  );

  res.json({ guides: result.rows });
});

app.get('/api/guides/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ error: 'INVALID_ID' });
  const result = await query(
    `SELECT
      id::text AS id,
      title,
      description,
      category,
      priority,
      status,
      tags,
      department,
      step_details AS "stepDetails",
      steps,
      files
    FROM guides
    WHERE id = $1`,
    [id]
  );
  const guide = result.rows?.[0];
  if (!guide) return res.status(404).json({ error: 'NOT_FOUND' });
  return res.json({ guide });
});

app.post('/api/guides', requireAdmin, async (req, res) => {
  const guideData = req.body || {};
  const title = typeof guideData.title === 'string' ? guideData.title : '';
  const description = typeof guideData.description === 'string' ? guideData.description : '';
  const category = typeof guideData.category === 'string' ? guideData.category : 'Allgemein';
  const priority = typeof guideData.priority === 'string' ? guideData.priority : 'Mittel';
  const status = typeof guideData.status === 'string' ? guideData.status : 'Entwurf';
  const department = typeof guideData.department === 'string' ? guideData.department : 'Allgemein';
  const tags = Array.isArray(guideData.tags) ? guideData.tags : [];
  const stepDetails = Array.isArray(guideData.stepDetails) ? guideData.stepDetails : [];
  const steps = stepDetails.length;

  if (!title || !description) {
    return res.status(400).json({ error: 'INVALID_INPUT' });
  }

  const result = await query(
    `INSERT INTO guides (title, description, category, priority, status, tags, department, step_details, steps, files)
     VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8::jsonb,$9,$10)
     RETURNING
      id::text AS id,
      title,
      description,
      category,
      priority,
      status,
      tags,
      department,
      step_details AS "stepDetails",
      steps,
      files`,
    [
      title,
      description,
      category,
      priority,
      status,
      JSON.stringify(tags),
      department,
      JSON.stringify(stepDetails),
      steps,
      0
    ]
  );

  res.status(201).json({ guide: result.rows[0] });
});

app.put('/api/guides/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ error: 'INVALID_ID' });

  const current = await query(
    'SELECT * FROM guides WHERE id = $1',
    [id]
  );
  const existing = current.rows?.[0];
  if (!existing) return res.status(404).json({ error: 'NOT_FOUND' });

  const updates = req.body || {};
  const next = {
    title: typeof updates.title === 'string' ? updates.title : existing.title,
    description: typeof updates.description === 'string' ? updates.description : existing.description,
    category: typeof updates.category === 'string' ? updates.category : existing.category,
    priority: typeof updates.priority === 'string' ? updates.priority : existing.priority,
    status: typeof updates.status === 'string' ? updates.status : existing.status,
    tags: Array.isArray(updates.tags) ? updates.tags : existing.tags,
    department: typeof updates.department === 'string' ? updates.department : existing.department,
    stepDetails: Array.isArray(updates.stepDetails) ? updates.stepDetails : existing.step_details,
    files: Number.isFinite(updates.files) ? updates.files : existing.files
  };

  const steps = Array.isArray(next.stepDetails) ? next.stepDetails.length : 0;

  const result = await query(
    `UPDATE guides
     SET title = $1,
         description = $2,
         category = $3,
         priority = $4,
         status = $5,
         tags = $6::jsonb,
         department = $7,
         step_details = $8::jsonb,
         steps = $9,
         files = $10,
         updated_at = NOW()
     WHERE id = $11
     RETURNING
      id::text AS id,
      title,
      description,
      category,
      priority,
      status,
      tags,
      department,
      step_details AS "stepDetails",
      steps,
      files`,
    [
      next.title,
      next.description,
      next.category,
      next.priority,
      next.status,
      JSON.stringify(next.tags || []),
      next.department,
      JSON.stringify(next.stepDetails || []),
      steps,
      next.files,
      id
    ]
  );

  res.json({ guide: result.rows[0] });
});

app.delete('/api/guides/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ error: 'INVALID_ID' });

  const result = await query(
    'DELETE FROM guides WHERE id = $1 RETURNING id::text AS id',
    [id]
  );
  if (!result.rows?.[0]) return res.status(404).json({ error: 'NOT_FOUND' });
  res.json({ ok: true });
});

app.get('/api/documents', requireAuth, async (_req, res) => {
  const result = await query(
    `SELECT
      id::text AS id,
      name,
      size,
      department,
      category,
      upload_date AS "uploadDate"
    FROM documents
    ORDER BY id DESC`
  );
  res.json({ documents: result.rows });
});

app.post('/api/documents', requireAdmin, upload.single('file'), async (req, res) => {
  const file = req.file;
  if (!file) return res.status(400).json({ error: 'FILE_REQUIRED' });

  const name = typeof req.body?.name === 'string' && req.body.name.trim() ? req.body.name.trim() : file.originalname;
  const department = typeof req.body?.department === 'string' && req.body.department.trim() ? req.body.department.trim() : 'Allgemein';
  const category = typeof req.body?.category === 'string' && req.body.category.trim() ? req.body.category.trim() : department;
  const description = typeof req.body?.description === 'string' ? req.body.description : null;
  const size = `${(file.size / 1024).toFixed(2)} KB`;
  const uploadDate = new Date().toISOString().split('T')[0];

  const result = await query(
    `INSERT INTO documents (name, size, department, category, description, upload_date, mime_type, data)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     RETURNING id::text AS id, name, size, department, category, upload_date AS "uploadDate"`,
    [name, size, department, category, description, uploadDate, file.mimetype || 'application/octet-stream', file.buffer]
  );

  res.status(201).json({ document: result.rows[0] });
});

app.get('/api/documents/:id/download', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ error: 'INVALID_ID' });

  const result = await query(
    'SELECT name, mime_type, data FROM documents WHERE id = $1',
    [id]
  );
  const doc = result.rows?.[0];
  if (!doc) return res.status(404).json({ error: 'NOT_FOUND' });

  res.setHeader('content-type', doc.mime_type);
  res.setHeader('content-disposition', `attachment; filename="${doc.name}"`);
  return res.send(doc.data);
});

app.delete('/api/documents/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ error: 'INVALID_ID' });

  const result = await query(
    'DELETE FROM documents WHERE id = $1 RETURNING id::text AS id',
    [id]
  );
  if (!result.rows?.[0]) return res.status(404).json({ error: 'NOT_FOUND' });
  res.json({ ok: true });
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'NOT_FOUND' });
});

const distPath = path.resolve(__dirname, '../dist');
const indexPath = path.join(distPath, 'index.html');
if (fs.existsSync(indexPath)) {
  app.use(express.static(distPath));

  app.get('*', (_req, res) => {
    return res.sendFile(indexPath);
  });
} else {
  app.get('/', (_req, res) => {
    res.json({ ok: true });
  });
}

const start = async () => {
  await ensureSchema();
  await ensureInitialAdmin();
  await ensureInitialGuides();

  const port = process.env.PORT ? Number(process.env.PORT) : 3001;
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
};

start();
