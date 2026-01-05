import { Router } from 'express';
import bcrypt from 'bcryptjs';

import { query } from '../db/pool.js';
import { requireAdmin } from '../middleware/auth.js';
import { createNotification } from './notifications.js';

const router = Router();

router.get('/users', requireAdmin, async (_req, res) => {
  const result = await query(
    'SELECT CAST(id AS CHAR) AS id, email, full_name, role, department, created_at FROM users ORDER BY id ASC'
  );
  res.json({ users: result.rows });
});

router.post('/users', requireAdmin, async (req, res) => {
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
      'INSERT INTO users (email, full_name, password_hash, role, department) VALUES (?, ?, ?, ?, ?)',
      [normalizedEmail, name, passwordHash, r, dept]
    );
    
    // MySQL doesn't support RETURNING, so fetch the inserted row
    const insertId = result.rows?.insertId || result.rows?.[0]?.insertId;
    if (insertId) {
      const userResult = await query(
        'SELECT CAST(id AS CHAR) AS id, email, full_name, role, department, created_at FROM users WHERE id = ?',
        [insertId]
      );
      
      // Erstelle Benachrichtigung
      await createNotification({
        type: 'user',
        action: 'created',
        title: 'Neuer Mitarbeiter',
        message: `"${name}" wurde hinzugefügt`,
        entityId: String(insertId),
        entityName: name
      });
      
      return res.status(201).json({ user: userResult.rows[0] });
    }
    return res.status(500).json({ error: 'INSERT_FAILED' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'EMAIL_EXISTS' });
    }
    console.error('Error creating user:', err);
    return res.status(500).json({ error: 'INTERNAL_ERROR' });
  }
});

router.put('/users/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ error: 'INVALID_ID' });
  
  const { email, full_name, role, department } = req.body || {};
  const normalizedEmail = typeof email === 'string' ? email.toLowerCase() : '';
  const name = typeof full_name === 'string' ? full_name : '';
  const r = role === 'admin' ? 'admin' : 'mitarbeiter';
  const dept = typeof department === 'string' ? department : null;

  if (!normalizedEmail || !name) {
    return res.status(400).json({ error: 'INVALID_INPUT' });
  }

  const result = await query(
    'UPDATE users SET email = ?, full_name = ?, role = ?, department = ? WHERE id = ?',
    [normalizedEmail, name, r, dept, id]
  );

  if (result.rowCount === 0) return res.status(404).json({ error: 'NOT_FOUND' });
  
  const userResult = await query(
    'SELECT CAST(id AS CHAR) AS id, email, full_name, role, department, created_at FROM users WHERE id = ?',
    [id]
  );
  
  res.json({ user: userResult.rows[0] });
});

router.delete('/users/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ error: 'INVALID_ID' });

  try {
    console.log(`[DELETE User] Versuche User mit ID ${id} zu löschen...`);

    const checkResult = await query(
      'SELECT id, role FROM users WHERE id = ?',
      [id]
    );

    if (!checkResult.rows?.[0]) {
      console.error(`[DELETE User] User mit ID ${id} nicht gefunden`);
      return res.status(404).json({ error: 'NOT_FOUND' });
    }

    const userToDelete = checkResult.rows[0];

    // Zusätzliche Prüfung: Verhindere Löschen des letzten Admins
    if (userToDelete.role === 'admin') {
      const adminCountResult = await query(
        'SELECT COUNT(*) AS count FROM users WHERE role = ?',
        ['admin']
      );
      const adminCount = adminCountResult.rows?.[0]?.count || 0;

      if (adminCount <= 1) {
        console.warn(`[DELETE User] Löschen von Admin-User mit ID ${id} verhindert: Letzter Admin.`);
        return res.status(403).json({ error: 'LAST_ADMIN_DELETE_FORBIDDEN' });
      }
    }

    const deleteResult = await query('DELETE FROM users WHERE id = ?', [id]);
    const deletedRows = deleteResult?.rowCount || 0;
    console.log(`[DELETE User] DELETE-Query ausgeführt, affectedRows: ${deletedRows}`);

    if (deletedRows === 0) {
      console.error(`[DELETE User] WARNUNG: DELETE-Query hat 0 Zeilen betroffen!`);
      return res.status(500).json({ error: 'DELETE_FAILED', message: 'User konnte nicht gelöscht werden (0 Zeilen betroffen)' });
    }

    const verifyResult = await query('SELECT id FROM users WHERE id = ?', [id]);
    if (verifyResult.rows && verifyResult.rows.length > 0) {
      console.error(`[DELETE User] WARNUNG: User mit ID ${id} wurde NICHT gelöscht!`);
      return res.status(500).json({ error: 'DELETE_FAILED', message: 'User konnte nicht gelöscht werden' });
    }

    console.log(`[DELETE User] User mit ID ${id} erfolgreich gelöscht und verifiziert`);
    
    // Erstelle Benachrichtigung
    const userName = userToDelete.full_name || userToDelete.email;
    await createNotification({
      type: 'user',
      action: 'deleted',
      title: 'Mitarbeiter gelöscht',
      message: `"${userName}" wurde entfernt`,
      entityId: String(id),
      entityName: userName
    });
    
    res.json({ ok: true, deletedId: id });
  } catch (err) {
    console.error('[DELETE User] Fehler:', err);
    return res.status(500).json({ error: 'INTERNAL_ERROR', message: err.message });
  }
});

export default router;
