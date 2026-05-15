// src/routes/sales.js
const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// ============ BUYERS ============

// GET /api/sales/buyers
router.get('/buyers', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM egg_buyers ORDER BY name');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/sales/buyers
router.post('/buyers', async (req, res) => {
  const { name, contact, address, rate_per_egg, payment_terms } = req.body;
  if (!name) return res.status(400).json({ error: 'Buyer name is required.' });

  try {
    const result = await pool.query(
      `INSERT INTO egg_buyers (name, contact, address, rate_per_egg, payment_terms)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [name, contact || null, address || null, rate_per_egg || null, payment_terms || null]
    );
    res.status(201).json({ success: true, buyer: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/sales/buyers/:id
router.put('/buyers/:id', async (req, res) => {
  const { name, contact, address, rate_per_egg, payment_terms } = req.body;
  try {
    const result = await pool.query(
      `UPDATE egg_buyers SET name=$1, contact=$2, address=$3, rate_per_egg=$4, payment_terms=$5
       WHERE id=$6 RETURNING *`,
      [name, contact || null, address || null, rate_per_egg || null, payment_terms || null, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Buyer not found.' });
    res.json({ success: true, buyer: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/sales/buyers/:id
router.delete('/buyers/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM egg_buyers WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Buyer not found.' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ EGG SALES ============

// GET /api/sales?start=YYYY-MM-DD&end=YYYY-MM-DD
router.get('/', async (req, res) => {
  const { start, end } = req.query;
  try {
    let query = `
      SELECT es.*, b.name AS buyer_name
      FROM egg_sales es
      LEFT JOIN egg_buyers b ON es.buyer_id = b.id
    `;
    const params = [];

    if (start && end) {
      query += ' WHERE es.sale_date BETWEEN $1 AND $2';
      params.push(start, end);
    } else if (start) {
      query += ' WHERE es.sale_date >= $1';
      params.push(start);
    }

    query += ' ORDER BY es.sale_date DESC, es.created_at DESC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/sales
router.post('/', async (req, res) => {
  const {
    buyer_id, sale_date, total_eggs, cracked_eggs,
    rate_per_egg, payment_status, notes
  } = req.body;

  if (!total_eggs || !rate_per_egg) {
    return res.status(400).json({ error: 'total_eggs and rate_per_egg are required.' });
  }

  try {
    // Generate invoice number: INV-YYYYMMDD-XXXX
    const dateStr = (sale_date || new Date().toISOString().split('T')[0]).replace(/-/g, '');
    const countResult = await pool.query('SELECT COUNT(*) FROM egg_sales');
    const count = parseInt(countResult.rows[0].count) + 1;
    const invoice_number = `INV-${dateStr}-${String(count).padStart(4, '0')}`;

    const total_amount = (total_eggs - (cracked_eggs || 0)) * rate_per_egg;

    const result = await pool.query(`
      INSERT INTO egg_sales (invoice_number, sale_date, buyer_id, total_eggs, cracked_eggs, rate_per_egg, total_amount, payment_status, notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *
    `, [invoice_number, sale_date || new Date().toISOString().split('T')[0],
        buyer_id || null, total_eggs, cracked_eggs || 0,
        rate_per_egg, total_amount,
        payment_status || 'pending', notes || null]);

    res.status(201).json({
      success: true,
      sale: result.rows[0],
      invoice_number
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/sales/:id/payment  — update payment status
router.patch('/:id/payment', async (req, res) => {
  const { payment_status } = req.body;
  try {
    const result = await pool.query(
      'UPDATE egg_sales SET payment_status=$1 WHERE id=$2 RETURNING *',
      [payment_status, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Sale not found.' });
    res.json({ success: true, sale: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
