// src/routes/sheds.js
const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET /api/sheds
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM sheds ORDER BY name');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/sheds
router.post('/', async (req, res) => {
  const { name, capacity, location } = req.body;
  if (!name) return res.status(400).json({ error: 'Shed name is required.' });

  try {
    const result = await pool.query(
      'INSERT INTO sheds (name, capacity, location) VALUES ($1, $2, $3) RETURNING *',
      [name, capacity || null, location || null]
    );
    res.status(201).json({ success: true, shed: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/sheds/:id
router.put('/:id', async (req, res) => {
  const { name, capacity, location } = req.body;
  try {
    const result = await pool.query(
      'UPDATE sheds SET name=$1, capacity=$2, location=$3 WHERE id=$4 RETURNING *',
      [name, capacity || null, location || null, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Shed not found.' });
    res.json({ success: true, shed: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/sheds/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM sheds WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Shed not found.' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
