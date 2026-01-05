import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';

import { createApp } from './src/createApp.js';
import { env } from './src/config/env.js';
import { query } from './src/db/pool.js';
import { ensureSchema } from './src/db/schema.js';
import { ensureInitialAdmin, ensureInitialGuides } from './src/services/seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = createApp();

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
  await ensureSchema(query);
  
  // #region agent log
  fs.appendFileSync('c:\\Users\\farah\\Documents\\GitHub\\hegner-mueller\\.cursor\\debug.log', JSON.stringify({location:'start.js:34',message:'Schema ensured',data:{},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'E'})+'\n');
  // #endregion
  
  await ensureInitialAdmin(query);
  
  // #region agent log
  const userCheck = await query('SELECT COUNT(*) as count FROM users');
  fs.appendFileSync('c:\\Users\\farah\\Documents\\GitHub\\hegner-mueller\\.cursor\\debug.log', JSON.stringify({location:'start.js:39',message:'Admin user check',data:{userCount:userCheck.rows?.[0]?.count,adminEmail:env.adminEmail},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'B'})+'\n');
  // #endregion
  
  await ensureInitialGuides(query);

  app.listen(env.port, () => {
    console.log(`Server listening on port ${env.port}`);
  });
};

start();
