import { Router } from 'express';
import multer from 'multer';

import { query } from '../db/pool.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { createNotification } from './notifications.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

router.get('/documents', requireAuth, async (_req, res) => {
  const result = await query(
    `SELECT
      CAST(id AS CHAR) AS id,
      name,
      size,
      department,
      category,
      upload_date AS uploadDate
    FROM documents
    ORDER BY id DESC`
  );

  res.json({ documents: result.rows });
});

router.post('/documents', requireAdmin, upload.single('file'), async (req, res) => {
  const file = req.file;
  if (!file) return res.status(400).json({ error: 'FILE_REQUIRED' });

  const name = typeof req.body?.name === 'string' && req.body.name.trim() ? req.body.name.trim() : file.originalname;
  const department = typeof req.body?.department === 'string' && req.body.department.trim() ? req.body.department.trim() : 'Allgemein';
  const category = typeof req.body?.category === 'string' && req.body.category.trim() ? req.body.category.trim() : department;
  const description = typeof req.body?.description === 'string' ? req.body.description : null;
  const size = `${(file.size / 1024).toFixed(2)} KB`;
  const uploadDate = new Date().toISOString().split('T')[0];

  try {
    const result = await query(
      `INSERT INTO documents (name, size, department, category, description, upload_date, mime_type, data)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, size, department, category, description, uploadDate, file.mimetype || 'application/octet-stream', file.buffer]
    );

    const insertId = result.rows?.insertId || result.rows?.[0]?.insertId;
    if (insertId) {
      const docResult = await query(
        `SELECT
          CAST(id AS CHAR) AS id,
          name,
          size,
          department,
          category,
          upload_date AS uploadDate
        FROM documents
        WHERE id = ?`,
        [insertId]
      );
      
      // Erstelle Benachrichtigung
      await createNotification({
        type: 'document',
        action: 'created',
        title: 'Neues Dokument',
        message: `"${name}" wurde hochgeladen`,
        entityId: String(insertId),
        entityName: name
      });
      
      return res.status(201).json({ document: docResult.rows[0] });
    }
    return res.status(500).json({ error: 'INSERT_FAILED' });
  } catch (err) {
    console.error('Error uploading document:', err);
    return res.status(500).json({ error: 'INTERNAL_ERROR' });
  }
});

router.get('/documents/:id/download', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ error: 'INVALID_ID' });

  const result = await query(
    'SELECT name, mime_type, data FROM documents WHERE id = ?',
    [id]
  );

  const doc = result.rows?.[0];
  if (!doc) return res.status(404).json({ error: 'NOT_FOUND' });

  res.setHeader('content-type', doc.mime_type);
  res.setHeader('content-disposition', `attachment; filename="${doc.name}"`);
  return res.send(doc.data);
});

router.delete('/documents/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) {
    console.error('Ungültige ID beim Löschen:', req.params.id);
    return res.status(400).json({ error: 'INVALID_ID' });
  }

  try {
    console.log(`[DELETE] Versuche Dokument mit ID ${id} zu löschen...`);
    
    // Prüfe ob Dokument existiert
    const checkResult = await query(
      'SELECT id FROM documents WHERE id = ?',
      [id]
    );

    if (!checkResult.rows || checkResult.rows.length === 0) {
      console.error(`[DELETE] Dokument mit ID ${id} (Typ: ${typeof id}) nicht gefunden`);
      return res.status(404).json({ error: 'NOT_FOUND' });
    }

    // Hole Dokument-Name für Logging
    const docNameResult = await query('SELECT name FROM documents WHERE id = ?', [id]);
    const docName = docNameResult.rows?.[0]?.name || 'Unbekannt';
    console.log(`[DELETE] Dokument gefunden: "${docName}", lösche jetzt...`);
    
    // Lösche das Dokument
    const deleteResult = await query('DELETE FROM documents WHERE id = ?', [id]);
    const deletedRows = deleteResult?.rowCount || 0;
    console.log(`[DELETE] DELETE-Query ausgeführt, affectedRows: ${deletedRows}`);
    
    if (deletedRows === 0) {
      console.error(`[DELETE] WARNUNG: DELETE-Query hat 0 Zeilen betroffen!`);
      return res.status(500).json({ error: 'DELETE_FAILED', message: 'Dokument konnte nicht gelöscht werden (0 Zeilen betroffen)' });
    }
    
    // Prüfe sofort, ob das Löschen erfolgreich war
    const verifyResult = await query(
      'SELECT id FROM documents WHERE id = ?',
      [id]
    );
    
    if (verifyResult.rows && verifyResult.rows.length > 0) {
      console.error(`[DELETE] WARNUNG: Dokument mit ID ${id} wurde NICHT gelöscht! Noch vorhanden in DB.`);
      return res.status(500).json({ error: 'DELETE_FAILED', message: 'Dokument konnte nicht gelöscht werden' });
    }
    
    console.log(`[DELETE] Dokument mit ID ${id} ("${docName}") erfolgreich gelöscht und verifiziert`);
    
    // Erstelle Benachrichtigung
    await createNotification({
      type: 'document',
      action: 'deleted',
      title: 'Dokument gelöscht',
      message: `"${docName}" wurde gelöscht`,
      entityId: String(id),
      entityName: docName
    });
    
    res.json({ ok: true, deletedId: id, deletedName: docName });
  } catch (err) {
    console.error('[DELETE] Fehler beim Löschen des Dokuments:', err);
    return res.status(500).json({ error: 'INTERNAL_ERROR', message: err.message });
  }
});

export default router;
