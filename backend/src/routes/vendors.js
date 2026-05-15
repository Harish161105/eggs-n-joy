// src/routes/vendors.js
const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET /api/vendors
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM vendors ORDER BY name');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/vendors
router.post('/', async (req, res) => {
  const { name, contact, address, notes } = req.body;
  if (!name) return res.status(400).json({ error: 'Vendor name is required.' });
  try {
    const result = await pool.query(
      'INSERT INTO vendors (name, contact, address, notes) VALUES ($1,$2,$3,$4) RETURNING *',
      [name, contact || null, address || null, notes || null]
    );
    res.status(201).json({ success: true, vendor: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/vendors/:id
router.put('/:id', async (req, res) => {
  const { name, contact, address, notes } = req.body;
  try {
    const result = await pool.query(
      'UPDATE vendors SET name=$1, contact=$2, address=$3, notes=$4 WHERE id=$5 RETURNING *',
      [name, contact || null, address || null, notes || null, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Vendor not found.' });
    res.json({ success: true, vendor: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/vendors/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM vendors WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Vendor not found.' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
