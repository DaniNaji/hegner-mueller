import bcrypt from 'bcryptjs';
import { env } from './src/config/env.js';
import { query } from './src/db/pool.js';
import { ensureSchema } from './src/db/schema.js';

const emailArg = process.argv[2];
const passwordArg = process.argv[3];
const nameArg = process.argv[4];
const departmentArg = process.argv[5];

const email = typeof emailArg === 'string' ? emailArg.trim().toLowerCase() : '';
const password = typeof passwordArg === 'string' ? passwordArg : '';
const fullName = typeof nameArg === 'string' && nameArg.trim() ? nameArg.trim() : 'Admin';
const department =
  typeof departmentArg === 'string' && departmentArg.trim() ? departmentArg.trim() : 'Allgemein';

if (!email || !password) {
  console.error('Usage: node server/make-admin.js <email> <password> [full_name] [department]');
  process.exit(2);
}

if (!env.jwtSecret) {
  // env.js already throws, but keep message explicit if behavior changes.
  console.error('JWT_SECRET is required (set it in .env)');
  process.exit(2);
}

const run = async () => {
  await ensureSchema(query);

  const existing = await query('SELECT id FROM users WHERE email = ?', [email]);
  const userId = existing.rows?.[0]?.id;

  const passwordHash = await bcrypt.hash(password, 12);

  if (userId) {
    await query(
      'UPDATE users SET full_name = ?, password_hash = ?, role = ?, department = ? WHERE id = ?',
      [fullName, passwordHash, 'admin', department, userId]
    );
    console.log(`✅ Updated user to admin: ${email}`);
    return;
  }

  await query(
    'INSERT INTO users (email, full_name, password_hash, role, department) VALUES (?, ?, ?, ?, ?)',
    [email, fullName, passwordHash, 'admin', department]
  );
  console.log(`✅ Created admin user: ${email}`);
};

run().catch((err) => {
  console.error('❌ Failed to create/update admin:', err?.message || err);
  process.exit(1);
});

