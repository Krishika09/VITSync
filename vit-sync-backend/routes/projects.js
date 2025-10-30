import express from 'express';
import { db } from '../db.js';
const router = express.Router();

// GET /api/projects -> list all projects
router.get('/', (req, res) => {
  db.query(
    'SELECT p.*, u.first_name, u.last_name FROM projects p JOIN users u ON p.owner_id = u.id ORDER BY p.created_at DESC',
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});

// GET /api/projects/:id -> single project
router.get('/:id', (req, res) => {
  db.query(
    'SELECT p.*, u.first_name, u.last_name FROM projects p JOIN users u ON p.owner_id = u.id WHERE p.id = ?',
    [req.params.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!results.length) return res.status(404).json({ error: 'Not found' });
      res.json(results[0]);
    }
  );
});

// POST /api/projects -> create new project (now includes image_url)
router.post('/', (req, res) => {
  const { owner_id, title, category, project_type, difficulty, description, location, phone, image_url } = req.body;
  const sql = `
    INSERT INTO projects (owner_id, title, category, project_type, difficulty, description, location, phone, image_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  db.query(sql, [owner_id, title, category, project_type, difficulty, description, location, phone, image_url], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    db.query('SELECT * FROM projects WHERE id = ?', [result.insertId], (err2, rows) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.status(201).json(rows[0]);
    });
  });
});

export default router;
