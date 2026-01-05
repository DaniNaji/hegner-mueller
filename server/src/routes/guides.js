import { Router } from 'express';

import { query } from '../db/pool.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { createNotification } from './notifications.js';

const router = Router();

router.get('/guides', requireAuth, async (_req, res) => {
  const result = await query(
    `SELECT
      CAST(id AS CHAR) AS id,
      title,
      description,
      category,
      priority,
      status,
      tags,
      department,
      step_details AS stepDetails,
      steps,
      files
    FROM guides
    ORDER BY id ASC`
  );

  res.json({ guides: result.rows });
});

router.get('/guides/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ error: 'INVALID_ID' });

  const result = await query(
    `SELECT
      CAST(id AS CHAR) AS id,
      title,
      description,
      category,
      priority,
      status,
      tags,
      department,
      step_details AS stepDetails,
      steps,
      files
    FROM guides
    WHERE id = ?`,
    [id]
  );

  const guide = result.rows?.[0];
  if (!guide) return res.status(404).json({ error: 'NOT_FOUND' });
  return res.json({ guide });
});

router.post('/guides', requireAdmin, async (req, res) => {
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

  try {
    const result = await query(
      `INSERT INTO guides (title, description, category, priority, status, tags, department, step_details, steps, files)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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

    const insertId = result.rows?.insertId || result.rows?.[0]?.insertId;
    if (insertId) {
      const guideResult = await query(
        `SELECT
          CAST(id AS CHAR) AS id,
          title,
          description,
          category,
          priority,
          status,
          tags,
          department,
          step_details AS stepDetails,
          steps,
          files
        FROM guides
        WHERE id = ?`,
        [insertId]
      );
      
      // Erstelle Benachrichtigung
      await createNotification({
        type: 'guide',
        action: 'created',
        title: 'Neuer Guide',
        message: `"${title}" wurde erstellt`,
        entityId: String(insertId),
        entityName: title
      });
      
      return res.status(201).json({ guide: guideResult.rows[0] });
    }
    return res.status(500).json({ error: 'INSERT_FAILED' });
  } catch (err) {
    console.error('Error creating guide:', err);
    return res.status(500).json({ error: 'INTERNAL_ERROR' });
  }
});

router.put('/guides/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ error: 'INVALID_ID' });

  const current = await query(
    'SELECT * FROM guides WHERE id = ?',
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
    tags: Array.isArray(updates.tags) ? updates.tags : (typeof existing.tags === 'string' ? JSON.parse(existing.tags) : existing.tags),
    department: typeof updates.department === 'string' ? updates.department : existing.department,
    stepDetails: Array.isArray(updates.stepDetails) ? updates.stepDetails : (typeof existing.step_details === 'string' ? JSON.parse(existing.step_details) : existing.step_details),
    files: Number.isFinite(updates.files) ? updates.files : existing.files
  };

  const steps = Array.isArray(next.stepDetails) ? next.stepDetails.length : 0;

  const result = await query(
    `UPDATE guides
     SET title = ?,
         description = ?,
         category = ?,
         priority = ?,
         status = ?,
         tags = ?,
         department = ?,
         step_details = ?,
         steps = ?,
         files = ?
     WHERE id = ?`,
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

  if (result.rowCount === 0) return res.status(404).json({ error: 'NOT_FOUND' });

  const guideResult = await query(
    `SELECT
      CAST(id AS CHAR) AS id,
      title,
      description,
      category,
      priority,
      status,
      tags,
      department,
      step_details AS stepDetails,
      steps,
      files
    FROM guides
    WHERE id = ?`,
    [id]
  );

  res.json({ guide: guideResult.rows[0] });
});

router.delete('/guides/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ error: 'INVALID_ID' });

  try {
    console.log(`[DELETE Guide] Versuche Guide mit ID ${id} zu löschen...`);
    
    const checkResult = await query(
      'SELECT CAST(id AS CHAR) AS id, title FROM guides WHERE id = ?',
      [id]
    );

    if (!checkResult.rows?.[0]) {
      console.error(`[DELETE Guide] Guide mit ID ${id} nicht gefunden`);
      return res.status(404).json({ error: 'NOT_FOUND' });
    }

    const guideTitle = checkResult.rows[0]?.title || 'Unbekannt';
    console.log(`[DELETE Guide] Guide gefunden: "${guideTitle}", lösche jetzt...`);

    const deleteResult = await query('DELETE FROM guides WHERE id = ?', [id]);
    console.log(`[DELETE Guide] DELETE-Query ausgeführt, rowCount: ${deleteResult?.rowCount || 0}`);
    
    if (deleteResult?.rowCount === 0) {
      console.error(`[DELETE Guide] WARNUNG: DELETE-Query hat 0 Zeilen betroffen!`);
      return res.status(500).json({ error: 'DELETE_FAILED', message: 'Guide konnte nicht gelöscht werden (0 Zeilen betroffen)' });
    }

    // Verifiziere, dass das Löschen erfolgreich war
    const verifyResult = await query('SELECT id FROM guides WHERE id = ?', [id]);
    
    if (verifyResult.rows && verifyResult.rows.length > 0) {
      console.error(`[DELETE Guide] WARNUNG: Guide mit ID ${id} wurde NICHT gelöscht!`);
      return res.status(500).json({ error: 'DELETE_FAILED', message: 'Guide konnte nicht gelöscht werden' });
    }
    
    console.log(`[DELETE Guide] Guide mit ID ${id} ("${guideTitle}") erfolgreich gelöscht und verifiziert`);
    
    // Erstelle Benachrichtigung
    await createNotification({
      type: 'guide',
      action: 'deleted',
      title: 'Guide gelöscht',
      message: `"${guideTitle}" wurde gelöscht`,
      entityId: String(id),
      entityName: guideTitle
    });
    
    res.json({ ok: true, deletedId: id, deletedTitle: guideTitle });
  } catch (err) {
    console.error('[DELETE Guide] Fehler:', err);
    return res.status(500).json({ error: 'INTERNAL_ERROR', message: err.message });
  }
});

export default router;
