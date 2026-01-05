import bcrypt from 'bcryptjs';

import { env } from '../config/env.js';
import { MOCK_GUIDES } from '../../mockData.js';

export const ensureInitialAdmin = async (query) => {
  const existing = await query('SELECT COUNT(*) AS count FROM users');
  const userCount = existing.rows?.[0]?.count || 0;

  if (userCount > 0) return;

  if (env.adminEmail && env.adminPassword) {
    const passwordHash = await bcrypt.hash(env.adminPassword, 12);
    await query(
      'INSERT INTO users (email, full_name, password_hash, role, department) VALUES (?, ?, ?, ?, ?)',
      [env.adminEmail.toLowerCase(), env.adminName, passwordHash, 'admin', 'Allgemein']
    );
    return;
  }

  if (env.nodeEnv === 'production') {
    throw new Error('No users exist yet. Set ADMIN_EMAIL and ADMIN_PASSWORD to create the initial admin.');
  }

  const passwordHash = await bcrypt.hash('admin123', 12);
  await query(
    'INSERT INTO users (email, full_name, password_hash, role, department) VALUES (?, ?, ?, ?, ?)',
    ['admin@local.dev', 'Admin', passwordHash, 'admin', 'Allgemein']
  );
};

export const ensureInitialGuides = async (query) => {
  const existing = await query('SELECT COUNT(*) AS count FROM guides');
  const guideCount = existing.rows?.[0]?.count || 0;
  if (guideCount > 0) return;

  const shouldSeed = env.nodeEnv !== 'production' || env.seedSampleData;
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
      `INSERT INTO guides (title, description, category, priority, status, tags, department, step_details, steps, files, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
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
