// src/routes/flocks.js
const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET /api/flocks
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT f.*, s.name AS shed_name
      FROM flocks f
      LEFT JOIN sheds s ON f.shed_id = s.id
      ORDER BY f.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/flocks/active
router.get('/active', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT f.*, s.name AS shed_name,
        (f.initial_count - f.total_mortality) AS current_birds
      FROM flocks f
      LEFT JOIN sheds s ON f.shed_id = s.id
      WHERE f.status = 'active'
      ORDER BY f.batch_number
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/flocks
router.post('/', async (req, res) => {
  const {
    shed_id, batch_number, bird_type, breed,
    initial_count, arrival_date, expected_lay_start, notes
  } = req.body;

  if (!batch_number || !initial_count) {
    return res.status(400).json({ error: 'Batch number and initial count are required.' });
  }

  try {
    const result = await pool.query(`
      INSERT INTO flocks (shed_id, batch_number, bird_type, breed, initial_count, arrival_date, expected_lay_start, notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [shed_id || null, batch_number, bird_type || 'Layer', breed || null,
        initial_count, arrival_date || null, expected_lay_start || null, notes || null]);

    res.status(201).json({ success: true, flock: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Batch number already exists.' });
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/flocks/:id
router.put('/:id', async (req, res) => {
  const {
    shed_id, batch_number, bird_type, breed,
    initial_count, arrival_date, expected_lay_start, status, notes
  } = req.body;

  try {
    const result = await pool.query(`
      UPDATE flocks
      SET shed_id=$1, batch_number=$2, bird_type=$3, breed=$4,
          initial_count=$5, arrival_date=$6, expected_lay_start=$7,
          status=$8, notes=$9
      WHERE id=$10 RETURNING *
    `, [shed_id || null, batch_number, bird_type, breed || null,
        initial_count, arrival_date || null, expected_lay_start || null,
        status || 'active', notes || null, req.params.id]);

    if (result.rows.length === 0) return res.status(404).json({ error: 'Flock not found.' });
    res.json({ success: true, flock: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
