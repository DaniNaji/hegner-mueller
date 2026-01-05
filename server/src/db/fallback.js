import { MOCK_GUIDES, MOCK_DOCUMENTS, MOCK_USER } from '../../mockData.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, '../../../data.json');

let users = [MOCK_USER];
let guides = [...MOCK_GUIDES];
let documents = [...MOCK_DOCUMENTS];
let nextUserId = 2;
let nextGuideId = 1000;
let nextDocId = 100;

const loadData = () => {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      users = data.users || [MOCK_USER];
      guides = data.guides || [...MOCK_GUIDES];
      documents = data.documents || [...MOCK_DOCUMENTS];
      nextUserId = data.nextUserId || 2;
      nextGuideId = data.nextGuideId || 1000;
      nextDocId = data.nextDocId || 100;
      console.log('Fallback DB - Loaded data from file');
    }
  } catch (err) {
    console.error('Fallback DB - Error loading data:', err);
  }
};

const saveData = () => {
  try {
    const data = {
      users,
      guides,
      documents,
      nextUserId,
      nextGuideId,
      nextDocId
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    console.log('Fallback DB - Saved data to file');
  } catch (err) {
    console.error('Fallback DB - Error saving data:', err);
  }
};

loadData();

export const queryFallback = async (text, params = []) => {
  const trimmed = text.trim().toLowerCase();
  console.log('Fallback DB - Query:', trimmed);
  console.log('Fallback DB - Params:', params);

  // Users
  if (trimmed.startsWith('select count(*) as count from users')) {
    return { rows: [{ count: users.length }], rowCount: 1 };
  }

  // INSERT INTO users (MySQL style, no RETURNING)
  if (trimmed.includes('insert into users') && !trimmed.includes('returning')) {
    const [email, full_name, password_hash, role, department] = params;
    const id = nextUserId++;
    const created_at = new Date().toISOString();
    const user = { id, email, full_name, role, department, created_at, password_hash };
    users.push(user);
    saveData();
    // MySQL returns insertId
    return { rows: [{ insertId: id }], rowCount: 1 };
  }

  if (trimmed.includes('select id, email, full_name, role, department, password_hash from users where email')) {
    const user = users.find(u => u.email === params[0]);
    return { rows: user ? [user] : [], rowCount: user ? 1 : 0 };
  }

  if (trimmed.includes('select id, email, full_name, role, department from users where id')) {
    const user = users.find(u => Number(u.id) === Number(params[0]) || String(u.id) === String(params[0]));
    if (user) {
      const { password_hash, ...userWithoutPassword } = user;
      return { rows: [userWithoutPassword], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // SELECT CAST(id AS CHAR) AS id, ... (MySQL style)
  if (trimmed.includes('select cast(id as char) as id') && trimmed.includes('from users')) {
    return { rows: users.map(u => ({ ...u, id: String(u.id) })), rowCount: users.length };
  }

  if (trimmed.includes('update users set email') && trimmed.includes('where id')) {
    const [email, full_name, role, department, id] = params;
    const idToUpdate = Number(id) || String(id);
    const userIndex = users.findIndex(u => Number(u.id) === Number(idToUpdate) || String(u.id) === String(idToUpdate));
    if (userIndex >= 0) {
      users[userIndex] = {
        ...users[userIndex],
        email,
        full_name,
        role,
        department
      };
      saveData();
      return { rows: [{ ...users[userIndex], id: String(users[userIndex].id) }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // DELETE FROM users WHERE id = ? (MySQL style)
  if (trimmed.includes('delete from users') && trimmed.includes('where id')) {
    const idToDelete = Number(params[0]);
    const idToDeleteStr = String(params[0]);

    const userToDelete = users.find(u => Number(u.id) === idToDelete || String(u.id) === idToDeleteStr);

    if (userToDelete && userToDelete.role === 'admin') {
      const adminCount = users.filter(u => u.role === 'admin').length;
      if (adminCount <= 1) {
        console.warn(`Fallback: Löschen von Admin-User mit ID ${idToDelete} verhindert: Letzter Admin.`);
        return { rows: [], rowCount: 0 };
      }
    }

    const idx = users.findIndex(u => Number(u.id) === idToDelete || String(u.id) === idToDeleteStr);
    if (idx >= 0) {
      const [removed] = users.splice(idx, 1);
      console.log(`Fallback: User gelöscht: ID=${removed.id}, verbleibend: ${users.length}`);
      saveData();
      return { rows: [{ id: String(removed.id) }], rowCount: 1 };
    }
    console.log(`Fallback: User mit ID ${params[0]} nicht gefunden zum Löschen`);
    return { rows: [], rowCount: 0 };
  }

  // Guides
  if (trimmed.startsWith('select count(*) as count from guides')) {
    return { rows: [{ count: guides.length }], rowCount: 1 };
  }

  // INSERT INTO guides (MySQL style, no RETURNING)
  if (trimmed.includes('insert into guides') && !trimmed.includes('returning')) {
    const [title, description, category, priority, status, tags, department, stepDetails, steps, files] = params;
    const id = nextGuideId++;
    const guide = {
      id,
      title,
      description,
      category,
      priority,
      status,
      tags: typeof tags === 'string' ? JSON.parse(tags || '[]') : tags,
      department,
      stepDetails: typeof stepDetails === 'string' ? JSON.parse(stepDetails || '[]') : stepDetails,
      steps,
      files,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    guides.push(guide);
    saveData();
    return { rows: [{ insertId: id }], rowCount: 1 };
  }

  // SELECT CAST(id AS CHAR) AS id, ... (MySQL style)
  if (trimmed.includes('select') && trimmed.includes('cast(id as char)') && trimmed.includes('from guides') && !trimmed.includes('where')) {
    return {
      rows: guides.map(g => ({
        id: String(g.id),
        title: g.title,
        description: g.description,
        category: g.category,
        priority: g.priority,
        status: g.status,
        tags: g.tags,
        department: g.department,
        stepDetails: g.stepDetails,
        steps: g.steps,
        files: g.files
      })),
      rowCount: guides.length
    };
  }

  if (trimmed.includes('select') && trimmed.includes('cast(id as char)') && trimmed.includes('from guides') && trimmed.includes('where id')) {
    const guide = guides.find(g => Number(g.id) === Number(params[0]) || String(g.id) === String(params[0]));
    if (guide) {
      return {
        rows: [{
          id: String(guide.id),
          title: guide.title,
          description: guide.description,
          category: guide.category,
          priority: guide.priority,
          status: guide.status,
          tags: guide.tags,
          department: guide.department,
          stepDetails: guide.stepDetails,
          steps: guide.steps,
          files: guide.files
        }],
        rowCount: 1
      };
    }
    return { rows: [], rowCount: 0 };
  }

  if (trimmed.includes('select') && trimmed.includes('from guides') && trimmed.includes('where id') && !trimmed.includes('cast')) {
    const guide = guides.find(g => Number(g.id) === Number(params[0]) || String(g.id) === String(params[0]));
    return guide ? { rows: [guide], rowCount: 1 } : { rows: [], rowCount: 0 };
  }

  if (trimmed.includes('update guides set') && trimmed.includes('where id')) {
    const [title, description, category, priority, status, tags, department, stepDetails, steps, files, id] = params;
    const idToUpdate = Number(id) || String(id);
    const idx = guides.findIndex(g => Number(g.id) === Number(idToUpdate) || String(g.id) === String(idToUpdate));
    if (idx >= 0) {
      guides[idx] = {
        ...guides[idx],
        title,
        description,
        category,
        priority,
        status,
        tags: typeof tags === 'string' ? JSON.parse(tags || '[]') : tags,
        department,
        stepDetails: typeof stepDetails === 'string' ? JSON.parse(stepDetails || '[]') : stepDetails,
        steps,
        files,
        updated_at: new Date().toISOString()
      };
      saveData();
      return { rows: [guides[idx]], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // DELETE FROM guides WHERE id = ? (MySQL style)
  if (trimmed.includes('delete from guides') && trimmed.includes('where id')) {
    const idToDelete = Number(params[0]);
    const idToDeleteStr = String(params[0]);
    const idx = guides.findIndex(g => Number(g.id) === idToDelete || String(g.id) === idToDeleteStr);
    if (idx >= 0) {
      const [removed] = guides.splice(idx, 1);
      console.log(`Fallback: Guide gelöscht: ID=${removed.id}, verbleibend: ${guides.length}`);
      saveData();
      return { rows: [{ id: String(removed.id) }], rowCount: 1 };
    }
    console.log(`Fallback: Guide mit ID ${params[0]} nicht gefunden zum Löschen`);
    return { rows: [], rowCount: 0 };
  }

  // Documents
  if (trimmed.startsWith('select count(*) as count from documents')) {
    return { rows: [{ count: documents.length }], rowCount: 1 };
  }

  // INSERT INTO documents (MySQL style, no RETURNING)
  if (trimmed.includes('insert into documents') && !trimmed.includes('returning')) {
    const [name, size, department, category, description, uploadDate, mimeType, data] = params;
    const id = nextDocId++;
    const doc = {
      id,
      name,
      size,
      department,
      category,
      description,
      uploadDate,
      mimeType,
      data,
      created_at: new Date().toISOString()
    };
    documents.push(doc);
    saveData();
    return { rows: [{ insertId: id }], rowCount: 1 };
  }

  // SELECT CAST(id AS CHAR) AS id, ... (MySQL style)
  if (trimmed.includes('select') && trimmed.includes('cast(id as char)') && trimmed.includes('from documents') && !trimmed.includes('where')) {
    return {
      rows: documents.map(d => ({
        id: String(d.id),
        name: d.name,
        size: d.size,
        department: d.department,
        category: d.category,
        uploadDate: d.uploadDate
      })),
      rowCount: documents.length
    };
  }

  if (trimmed.includes('select name, mime_type, data from documents') && trimmed.includes('where id')) {
    const doc = documents.find(d => Number(d.id) === Number(params[0]) || String(d.id) === String(params[0]));
    return doc ? { rows: [doc], rowCount: 1 } : { rows: [], rowCount: 0 };
  }

  // DELETE FROM documents WHERE id = ? (MySQL style)
  if (trimmed.includes('delete from documents') && trimmed.includes('where id')) {
    const idToDelete = Number(params[0]);
    const idToDeleteStr = String(params[0]);
    const idx = documents.findIndex(d => Number(d.id) === idToDelete || String(d.id) === idToDeleteStr);
    if (idx >= 0) {
      const [removed] = documents.splice(idx, 1);
      console.log(`Fallback: Dokument gelöscht: ID=${removed.id}, verbleibend: ${documents.length}`);
      saveData();
      return { rows: [{ id: String(removed.id) }], rowCount: 1 };
    }
    console.log(`Fallback: Dokument mit ID ${params[0]} nicht gefunden zum Löschen`);
    return { rows: [], rowCount: 0 };
  }

  // Schema creation (no-op)
  if (trimmed.includes('create table if not exists')) {
    return { rows: [], rowCount: 0 };
  }

  // No-op fallback
  return { rows: [], rowCount: 0 };
};
