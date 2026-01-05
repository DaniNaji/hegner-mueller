import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';

import { createApp } from './src/createApp.js';
import { env } from './src/config/env.js';
import { query } from './src/db/pool.js';
import { ensureSchema } from './src/db/schema.js';
import { ensureInitialAdmin, ensureInitialGuides } from './src/services/seed.js';
import { startReminderService } from './src/services/reminderService.js';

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
  await ensureInitialAdmin(query);
  await ensureInitialGuides(query);

  app.listen(env.port, () => {
    console.log(`Server listening on port ${env.port}`);
  });

  // Starte Erinnerungs-Service
  startReminderService();
};

start();
