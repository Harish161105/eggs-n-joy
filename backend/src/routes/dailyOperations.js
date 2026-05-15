// src/routes/dailyOperations.js
const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET /api/daily-operations?date=YYYY-MM-DD
router.get('/', async (req, res) => {
  const { date } = req.query;
  const targetDate = date || new Date().toISOString().split('T')[0];

  try {
    const result = await pool.query(`
      SELECT dp.*, f.batch_number, s.name AS shed_name
      FROM daily_production dp
      JOIN flocks f ON dp.flock_id = f.id
      LEFT JOIN sheds s ON f.shed_id = s.id
      WHERE dp.date = $1
      ORDER BY f.batch_number
    `, [targetDate]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/daily-operations  — upsert one flock's daily entry
router.post('/', async (req, res) => {
  const {
    date, flock_id, eggs_collected, cracked_eggs,
    mortality, birds_sold, feed_consumed, notes
  } = req.body;

  if (!date || !flock_id) {
    return res.status(400).json({ error: 'date and flock_id are required.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Upsert daily production
    const result = await client.query(`
      INSERT INTO daily_production (date, flock_id, eggs_collected, cracked_eggs, mortality, birds_sold, feed_consumed, notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (date, flock_id) DO UPDATE SET
        eggs_collected = EXCLUDED.eggs_collected,
        cracked_eggs = EXCLUDED.cracked_eggs,
        mortality = EXCLUDED.mortality,
        birds_sold = EXCLUDED.birds_sold,
        feed_consumed = EXCLUDED.feed_consumed,
        notes = EXCLUDED.notes
      RETURNING *
    `, [date, flock_id,
        eggs_collected || 0, cracked_eggs || 0,
        mortality || 0, birds_sold || 0,
        feed_consumed || 0, notes || null]);

    // Update flock aggregates
    await client.query(`
      UPDATE flocks SET
        total_eggs = (SELECT COALESCE(SUM(eggs_collected),0) FROM daily_production WHERE flock_id=$1),
        total_mortality = (SELECT COALESCE(SUM(mortality),0) FROM daily_production WHERE flock_id=$1),
        total_feed_consumed = (SELECT COALESCE(SUM(feed_consumed),0) FROM daily_production WHERE flock_id=$1)
      WHERE id=$1
    `, [flock_id]);

    await client.query('COMMIT');
    res.status(201).json({ success: true, entry: result.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// POST /api/daily-operations/bulk  — save all flocks at once (used by Daily Operations page)
router.post('/bulk', async (req, res) => {
  const { date, entries } = req.body;
  // entries: [{ flock_id, eggs_collected, cracked_eggs, mortality, birds_sold, feed_consumed, notes }]

  if (!date || !Array.isArray(entries)) {
    return res.status(400).json({ error: 'date and entries array are required.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    for (const entry of entries) {
      if (!entry.flock_id) continue;

      await client.query(`
        INSERT INTO daily_production (date, flock_id, eggs_collected, cracked_eggs, mortality, birds_sold, feed_consumed, notes)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (date, flock_id) DO UPDATE SET
          eggs_collected = EXCLUDED.eggs_collected,
          cracked_eggs = EXCLUDED.cracked_eggs,
          mortality = EXCLUDED.mortality,
          birds_sold = EXCLUDED.birds_sold,
          feed_consumed = EXCLUDED.feed_consumed,
          notes = EXCLUDED.notes
      `, [date, entry.flock_id,
          entry.eggs_collected || 0, entry.cracked_eggs || 0,
          entry.mortality || 0, entry.birds_sold || 0,
          entry.feed_consumed || 0, entry.notes || null]);

      // Update flock aggregates
      await client.query(`
        UPDATE flocks SET
          total_eggs = (SELECT COALESCE(SUM(eggs_collected),0) FROM daily_production WHERE flock_id=$1),
          total_mortality = (SELECT COALESCE(SUM(mortality),0) FROM daily_production WHERE flock_id=$1),
          total_feed_consumed = (SELECT COALESCE(SUM(feed_consumed),0) FROM daily_production WHERE flock_id=$1)
        WHERE id=$1
      `, [entry.flock_id]);
    }

    await client.query('COMMIT');
    res.json({ success: true, saved: entries.length });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

module.exports = router;
