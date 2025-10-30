// routes/users.js
import express from 'express';
import { db } from '../db.js'; // your MySQL connection
const router = express.Router();

// GET /api/users -> list all users (for testing)
router.get('/', (req, res) => {
  db.query('SELECT id, first_name, last_name, email, created_at FROM users', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// POST /api/users -> create a new user (no password hashing for now)
router.post('/', (req, res) => {
  const { first_name, last_name, email, password } = req.body;
  const sql = 'INSERT INTO users (first_name, last_name, email, password_hash) VALUES (?, ?, ?, ?)';
  db.query(sql, [first_name, last_name, email, password], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    db.query('SELECT id, first_name, last_name, email, created_at FROM users WHERE id = ?', [result.insertId], (err2, rows) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.status(201).json(rows[0]);
    });
  });
});

// POST /api/users/login -> basic login check (for testing)
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  db.query('SELECT id, first_name, last_name, email FROM users WHERE email = ? AND password_hash = ?', [email, password], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!results.length) return res.status(401).json({ error: 'Invalid credentials' });
    res.json({ message: 'Login successful', user: results[0] });
  });
});

export default router;
