// src/routes/expenses.js
const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET /api/expenses?category=medicine&start=YYYY-MM-DD&end=YYYY-MM-DD
router.get('/', async (req, res) => {
  const { category, start, end } = req.query;
  try {
    let conditions = [];
    const params = [];

    if (category && category !== 'all') {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }
    if (start) {
      params.push(start);
      conditions.push(`date >= $${params.length}`);
    }
    if (end) {
      params.push(end);
      conditions.push(`date <= $${params.length}`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await pool.query(
      `SELECT * FROM expenses ${where} ORDER BY date DESC, created_at DESC`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/expenses
router.post('/', async (req, res) => {
  const { date, category, amount, description, receipt_number } = req.body;
  if (!category || !amount) return res.status(400).json({ error: 'Category and amount are required.' });

  try {
    const result = await pool.query(
      `INSERT INTO expenses (date, category, amount, description, receipt_number)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [date || new Date().toISOString().split('T')[0], category, amount, description || null, receipt_number || null]
    );
    res.status(201).json({ success: true, expense: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/expenses/:id
router.put('/:id', async (req, res) => {
  const { date, category, amount, description, receipt_number } = req.body;
  try {
    const result = await pool.query(
      `UPDATE expenses SET date=$1, category=$2, amount=$3, description=$4, receipt_number=$5
       WHERE id=$6 RETURNING *`,
      [date, category, amount, description || null, receipt_number || null, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Expense not found.' });
    res.json({ success: true, expense: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/expenses/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM expenses WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Expense not found.' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
