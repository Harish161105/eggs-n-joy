// src/routes/feed.js
const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// ============ RAW MATERIALS ============

// GET /api/feed/materials
router.get('/materials', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT rm.*, v.name AS vendor_name
      FROM raw_materials rm
      LEFT JOIN vendors v ON rm.vendor_id = v.id
      ORDER BY rm.name
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/feed/materials
router.post('/materials', async (req, res) => {
  const { name, unit, current_stock, min_stock_level, vendor_id } = req.body;
  if (!name) return res.status(400).json({ error: 'Material name is required.' });
  try {
    const result = await pool.query(
      `INSERT INTO raw_materials (name, unit, current_stock, min_stock_level, vendor_id)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [name, unit || 'kg', current_stock || 0, min_stock_level || null, vendor_id || null]
    );
    res.status(201).json({ success: true, material: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/feed/materials/:id
router.put('/materials/:id', async (req, res) => {
  const { name, unit, current_stock, min_stock_level, vendor_id } = req.body;
  try {
    const result = await pool.query(
      `UPDATE raw_materials SET name=$1, unit=$2, current_stock=$3, min_stock_level=$4, vendor_id=$5
       WHERE id=$6 RETURNING *`,
      [name, unit, current_stock, min_stock_level || null, vendor_id || null, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Material not found.' });
    res.json({ success: true, material: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/feed/materials/:id
router.delete('/materials/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM raw_materials WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Material not found.' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ FEED FORMULAS ============

// GET /api/feed/formulas
router.get('/formulas', async (req, res) => {
  try {
    const formulas = await pool.query('SELECT * FROM feed_formulas ORDER BY name');
    const ingredients = await pool.query(`
      SELECT fi.*, rm.name AS material_name
      FROM formula_ingredients fi
      JOIN raw_materials rm ON fi.material_id = rm.id
    `);

    // Attach ingredients to each formula
    const result = formulas.rows.map(f => ({
      ...f,
      ingredients: ingredients.rows.filter(i => i.formula_id === f.id)
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/feed/formulas
router.post('/formulas', async (req, res) => {
  const { name, protein_percentage, energy_kcal, is_active, ingredients } = req.body;
  if (!name) return res.status(400).json({ error: 'Formula name is required.' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const formula = await client.query(
      `INSERT INTO feed_formulas (name, protein_percentage, energy_kcal, is_active)
       VALUES ($1,$2,$3,$4) RETURNING *`,
      [name, protein_percentage || null, energy_kcal || null, is_active !== false]
    );
    const formulaId = formula.rows[0].id;

    if (ingredients && ingredients.length > 0) {
      for (const ing of ingredients) {
        await client.query(
          'INSERT INTO formula_ingredients (formula_id, material_id, percentage) VALUES ($1,$2,$3)',
          [formulaId, ing.material_id, ing.percentage]
        );
      }
    }

    await client.query('COMMIT');
    res.status(201).json({ success: true, formula: formula.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// ============ FEED PRODUCTION ============

// GET /api/feed/production
router.get('/production', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT fp.*, ff.name AS formula_name
      FROM feed_production fp
      LEFT JOIN feed_formulas ff ON fp.formula_id = ff.id
      ORDER BY fp.date DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/feed/production
router.post('/production', async (req, res) => {
  const { date, formula_id, quantity_produced, notes } = req.body;
  if (!quantity_produced) return res.status(400).json({ error: 'quantity_produced is required.' });
  try {
    const result = await pool.query(
      `INSERT INTO feed_production (date, formula_id, quantity_produced, notes)
       VALUES ($1,$2,$3,$4) RETURNING *`,
      [date || new Date().toISOString().split('T')[0], formula_id || null, quantity_produced, notes || null]
    );
    res.status(201).json({ success: true, production: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
