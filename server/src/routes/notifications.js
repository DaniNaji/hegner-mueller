import { Router } from 'express';
import { query } from '../db/pool.js';

const router = Router();

// Benachrichtigung erstellen (intern verwendet)
export async function createNotification({ type, action, title, message, entityId, entityName }) {
  try {
    await query(
      `INSERT INTO notifications (type, action, title, message, entity_id, entity_name) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [type, action, title, message, entityId || null, entityName || null]
    );
  } catch (err) {
    console.error('Fehler beim Erstellen der Benachrichtigung:', err);
  }
}

// GET /api/notifications - Alle Benachrichtigungen für aktuellen User
router.get('/', async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Nicht authentifiziert' });
    }

    // Lade alle Benachrichtigungen der letzten 30 Tage
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const result = await query(
      `SELECT 
        n.id,
        n.type,
        n.action,
        n.title,
        n.message,
        n.entity_id,
        n.entity_name,
        n.created_at,
        CASE WHEN unr.notification_id IS NOT NULL THEN 1 ELSE 0 END as is_read
       FROM notifications n
       LEFT JOIN user_notifications_read unr ON n.id = unr.notification_id AND unr.user_id = ?
       WHERE n.created_at >= ?
       ORDER BY n.created_at DESC`,
      [userId, thirtyDaysAgo.toISOString().slice(0, 19).replace('T', ' ')]
    );

    const notifications = result.map(row => ({
      id: String(row.id),
      type: row.type,
      action: row.action,
      title: row.title,
      message: row.message,
      entityId: row.entity_id,
      entityName: row.entity_name,
      timestamp: row.created_at,
      read: Boolean(row.is_read)
    }));

    res.json({ notifications });
  } catch (err) {
    console.error('Fehler beim Laden der Benachrichtigungen:', err);
    res.status(500).json({ error: 'Fehler beim Laden der Benachrichtigungen' });
  }
});

// POST /api/notifications/mark-read/:id - Benachrichtigung als gelesen markieren
router.post('/mark-read/:id', async (req, res) => {
  try {
    const userId = req.user?.id;
    const notificationId = req.params.id;

    if (!userId) {
      return res.status(401).json({ error: 'Nicht authentifiziert' });
    }

    // Prüfe ob Benachrichtigung existiert
    const notifResult = await query(
      'SELECT id FROM notifications WHERE id = ?',
      [notificationId]
    );

    if (notifResult.length === 0) {
      return res.status(404).json({ error: 'Benachrichtigung nicht gefunden' });
    }

    // Markiere als gelesen (INSERT IGNORE verhindert Duplikate)
    await query(
      `INSERT IGNORE INTO user_notifications_read (user_id, notification_id) 
       VALUES (?, ?)`,
      [userId, notificationId]
    );

    res.json({ success: true });
  } catch (err) {
    console.error('Fehler beim Markieren der Benachrichtigung:', err);
    res.status(500).json({ error: 'Fehler beim Markieren der Benachrichtigung' });
  }
});

// POST /api/notifications/mark-all-read - Alle Benachrichtigungen als gelesen markieren
router.post('/mark-all-read', async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Nicht authentifiziert' });
    }

    // Lade alle Benachrichtigungs-IDs
    const notifications = await query('SELECT id FROM notifications');
    
    // Markiere alle als gelesen
    if (notifications.length > 0) {
      const values = notifications.map(n => `(${userId}, ${n.id})`).join(',');
      await query(
        `INSERT IGNORE INTO user_notifications_read (user_id, notification_id) VALUES ${values}`
      );
    }

    res.json({ success: true });
  } catch (err) {
    console.error('Fehler beim Markieren aller Benachrichtigungen:', err);
    res.status(500).json({ error: 'Fehler beim Markieren aller Benachrichtigungen' });
  }
});

export default router;

