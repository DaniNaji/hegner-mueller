import { Router } from 'express';
import { query } from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';
import { createNotification } from './notifications.js';

const router = Router();

// GET /api/calendar/events - Alle Events für User-Department
router.get('/events', requireAuth, async (req, res) => {
  try {
    const userDepartment = req.user?.department;
    
    if (!userDepartment) {
      return res.status(400).json({ error: 'USER_DEPARTMENT_REQUIRED' });
    }

    // Optional: Filter nach Datumsbereich (für Performance)
    const { start, end } = req.query;
    let sql = `
      SELECT 
        CAST(id AS CHAR) AS id,
        title,
        description,
        event_type AS eventType,
        start_date AS startDate,
        end_date AS endDate,
        all_day AS allDay,
        location,
        department,
        CAST(created_by AS CHAR) AS createdBy,
        color,
        reminder_minutes AS reminderMinutes,
        created_at AS createdAt,
        updated_at AS updatedAt
      FROM calendar_events
      WHERE department = ?
    `;
    
    const params = [userDepartment];
    
    if (start && end) {
      sql += ' AND start_date >= ? AND end_date <= ?';
      params.push(start, end);
    }
    
    sql += ' ORDER BY start_date ASC';
    
    const result = await query(sql, params);
    res.json({ events: result.rows || [] });
  } catch (err) {
    console.error('Fehler beim Laden der Calendar Events:', err);
    res.status(500).json({ error: 'INTERNAL_ERROR' });
  }
});

// GET /api/calendar/events/:id - Einzelner Event
router.get('/events/:id', requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ error: 'INVALID_ID' });
    }

    const result = await query(
      `SELECT 
        CAST(id AS CHAR) AS id,
        title,
        description,
        event_type AS eventType,
        start_date AS startDate,
        end_date AS endDate,
        all_day AS allDay,
        location,
        department,
        CAST(created_by AS CHAR) AS createdBy,
        color,
        reminder_minutes AS reminderMinutes,
        created_at AS createdAt,
        updated_at AS updatedAt
      FROM calendar_events
      WHERE id = ? AND department = ?`,
      [id, req.user.department]
    );

    const event = result.rows?.[0];
    if (!event) {
      return res.status(404).json({ error: 'EVENT_NOT_FOUND' });
    }

    res.json({ event });
  } catch (err) {
    console.error('Fehler beim Laden des Events:', err);
    res.status(500).json({ error: 'INTERNAL_ERROR' });
  }
});

// POST /api/calendar/events - Event erstellen
router.post('/events', requireAuth, async (req, res) => {
  try {
    const {
      title,
      description,
      eventType,
      startDate,
      endDate,
      allDay,
      location,
      department,
      color,
      reminderMinutes
    } = req.body;

    // Validierung
    if (!title || !startDate || !endDate || !department) {
      return res.status(400).json({ error: 'MISSING_REQUIRED_FIELDS' });
    }

    // Validiere Datum
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) {
      return res.status(400).json({ error: 'END_DATE_BEFORE_START_DATE' });
    }

    const createdBy = req.user.id;

    const result = await query(
      `INSERT INTO calendar_events 
        (title, description, event_type, start_date, end_date, all_day, location, department, created_by, color, reminder_minutes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        description || null,
        eventType || 'event',
        startDate,
        endDate,
        allDay ? 1 : 0,
        location || null,
        department,
        createdBy,
        color || '#3B82F6',
        reminderMinutes || null
      ]
    );

    const insertId = result.rows?.insertId || result.rows?.[0]?.insertId;
    
    if (insertId) {
      // Lade den erstellten Event
      const eventResult = await query(
        `SELECT 
          CAST(id AS CHAR) AS id,
          title,
          description,
          event_type AS eventType,
          start_date AS startDate,
          end_date AS endDate,
          all_day AS allDay,
          location,
          department,
          CAST(created_by AS CHAR) AS createdBy,
          color,
          reminder_minutes AS reminderMinutes,
          created_at AS createdAt,
          updated_at AS updatedAt
        FROM calendar_events
        WHERE id = ?`,
        [insertId]
      );

      // Erstelle Benachrichtigung
      await createNotification({
        type: 'calendar',
        action: 'created',
        title: 'Neues Kalenderevent',
        message: `"${title}" wurde erstellt`,
        entityId: String(insertId),
        entityName: title
      });

      return res.status(201).json({ event: eventResult.rows[0] });
    }

    return res.status(500).json({ error: 'INSERT_FAILED' });
  } catch (err) {
    console.error('Fehler beim Erstellen des Events:', err);
    res.status(500).json({ error: 'INTERNAL_ERROR' });
  }
});

// PUT /api/calendar/events/:id - Event aktualisieren
router.put('/events/:id', requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ error: 'INVALID_ID' });
    }

    // Prüfe ob Event existiert
    const checkResult = await query(
      'SELECT id, title, department FROM calendar_events WHERE id = ?',
      [id]
    );

    if (!checkResult.rows?.[0]) {
      return res.status(404).json({ error: 'EVENT_NOT_FOUND' });
    }

    const {
      title,
      description,
      eventType,
      startDate,
      endDate,
      allDay,
      location,
      department,
      color,
      reminderMinutes
    } = req.body;

    // Validiere Datum wenn beide vorhanden
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (end < start) {
        return res.status(400).json({ error: 'END_DATE_BEFORE_START_DATE' });
      }
    }

    const updateResult = await query(
      `UPDATE calendar_events
       SET 
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        event_type = COALESCE(?, event_type),
        start_date = COALESCE(?, start_date),
        end_date = COALESCE(?, end_date),
        all_day = COALESCE(?, all_day),
        location = COALESCE(?, location),
        department = COALESCE(?, department),
        color = COALESCE(?, color),
        reminder_minutes = COALESCE(?, reminder_minutes)
       WHERE id = ?`,
      [
        title || null,
        description || null,
        eventType || null,
        startDate || null,
        endDate || null,
        allDay !== undefined ? (allDay ? 1 : 0) : null,
        location || null,
        department || null,
        color || null,
        reminderMinutes !== undefined ? reminderMinutes : null,
        id
      ]
    );

    if (updateResult.rowCount === 0) {
      return res.status(404).json({ error: 'EVENT_NOT_FOUND' });
    }

    // Lade aktualisiertes Event
    const eventResult = await query(
      `SELECT 
        CAST(id AS CHAR) AS id,
        title,
        description,
        event_type AS eventType,
        start_date AS startDate,
        end_date AS endDate,
        all_day AS allDay,
        location,
        department,
        CAST(created_by AS CHAR) AS createdBy,
        color,
        reminder_minutes AS reminderMinutes,
        created_at AS createdAt,
        updated_at AS updatedAt
      FROM calendar_events
      WHERE id = ?`,
      [id]
    );

    res.json({ event: eventResult.rows[0] });
  } catch (err) {
    console.error('Fehler beim Aktualisieren des Events:', err);
    res.status(500).json({ error: 'INTERNAL_ERROR' });
  }
});

// DELETE /api/calendar/events/:id - Event löschen
router.delete('/events/:id', requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ error: 'INVALID_ID' });
    }

    // Hole Event-Infos vor dem Löschen
    const checkResult = await query(
      'SELECT CAST(id AS CHAR) AS id, title FROM calendar_events WHERE id = ? AND department = ?',
      [id, req.user.department]
    );

    if (!checkResult.rows?.[0]) {
      return res.status(404).json({ error: 'EVENT_NOT_FOUND' });
    }

    const eventTitle = checkResult.rows[0].title;

    // Lösche Event
    const deleteResult = await query(
      'DELETE FROM calendar_events WHERE id = ?',
      [id]
    );

    if (deleteResult?.rowCount === 0) {
      return res.status(500).json({ error: 'DELETE_FAILED' });
    }

    // Erstelle Benachrichtigung
    await createNotification({
      type: 'calendar',
      action: 'deleted',
      title: 'Kalenderevent gelöscht',
      message: `"${eventTitle}" wurde gelöscht`,
      entityId: String(id),
      entityName: eventTitle
    });

    res.json({ ok: true, deletedId: id });
  } catch (err) {
    console.error('Fehler beim Löschen des Events:', err);
    res.status(500).json({ error: 'INTERNAL_ERROR' });
  }
});

export default router;

