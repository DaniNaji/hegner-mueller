import express from 'express';
import cors from 'cors';

import { authMiddleware } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import documentsRoutes from './routes/documents.js';
import guidesRoutes from './routes/guides.js';
import usersRoutes from './routes/users.js';
import notificationsRoutes from './routes/notifications.js';
import calendarRoutes from './routes/calendar.js';

export const createApp = () => {
  const app = express();

  app.disable('x-powered-by');
  app.use(cors({
    origin: ['http://localhost:5173', 'http://192.168.56.1:5173', 'http://172.26.80.1:5173', 'http://192.168.178.103:5173'],
    credentials: true
  }));
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.use(authMiddleware);

  app.use('/api', authRoutes);
  app.use('/api', usersRoutes);
  app.use('/api', guidesRoutes);
  app.use('/api', documentsRoutes);
  app.use('/api/notifications', notificationsRoutes);
  app.use('/api/calendar', calendarRoutes);

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'NOT_FOUND' });
  });

  return app;
};
