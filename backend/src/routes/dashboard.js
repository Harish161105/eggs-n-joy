// src/routes/dashboard.js
const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET /api/dashboard/stats
router.get('/stats', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const [
      todayProd,
      weekProd,
      monthProd,
      flockStats,
      pendingPayments,
      todaysSales,
    ] = await Promise.all([
      pool.query(`SELECT COALESCE(SUM(eggs_collected),0) AS eggs, COALESCE(SUM(mortality),0) AS mortality, COALESCE(SUM(feed_consumed),0) AS feed FROM daily_production WHERE date=$1`, [today]),
      pool.query(`SELECT COALESCE(SUM(eggs_collected),0) AS eggs, COALESCE(SUM(mortality),0) AS mortality FROM daily_production WHERE date >= $1`, [weekAgo]),
      pool.query(`SELECT COALESCE(SUM(eggs_collected),0) AS eggs FROM daily_production WHERE date >= $1`, [monthAgo]),
      pool.query(`SELECT COUNT(*) FILTER (WHERE status='active') AS active_flocks, COALESCE(SUM(initial_count - total_mortality) FILTER (WHERE status='active'), 0) AS total_birds FROM flocks`),
      pool.query(`SELECT COALESCE(SUM(total_amount),0) AS amount FROM egg_sales WHERE payment_status='pending'`),
      pool.query(`SELECT COALESCE(SUM(total_amount),0) AS amount FROM egg_sales WHERE sale_date=$1`, [today]),
    ]);

    res.json({
      totalEggsToday: parseInt(todayProd.rows[0].eggs),
      totalEggsWeek: parseInt(weekProd.rows[0].eggs),
      totalEggsMonth: parseInt(monthProd.rows[0].eggs),
      mortalityToday: parseInt(todayProd.rows[0].mortality),
      mortalityWeek: parseInt(weekProd.rows[0].mortality),
      feedConsumedToday: parseFloat(todayProd.rows[0].feed),
      activeFlocks: parseInt(flockStats.rows[0].active_flocks),
      totalBirds: parseInt(flockStats.rows[0].total_birds),
      pendingPayments: parseFloat(pendingPayments.rows[0].amount),
      todaysSales: parseFloat(todaysSales.rows[0].amount),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/dashboard/egg-trend?days=7
router.get('/egg-trend', async (req, res) => {
  const days = parseInt(req.query.days || '7');
  try {
    const result = await pool.query(`
      SELECT
        to_char(d.date, 'Dy') AS label,
        d.date,
        COALESCE(SUM(dp.eggs_collected), 0) AS eggs
      FROM generate_series(
        CURRENT_DATE - ($1 - 1) * INTERVAL '1 day',
        CURRENT_DATE,
        INTERVAL '1 day'
      ) AS d(date)
      LEFT JOIN daily_production dp ON dp.date = d.date::date
      GROUP BY d.date
      ORDER BY d.date
    `, [days]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/dashboard/feed-by-flock
router.get('/feed-by-flock', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT f.batch_number AS flock, COALESCE(SUM(dp.feed_consumed),0) AS feed
      FROM flocks f
      LEFT JOIN daily_production dp ON dp.flock_id = f.id
        AND dp.date >= CURRENT_DATE - INTERVAL '7 days'
      WHERE f.status = 'active'
      GROUP BY f.batch_number
      ORDER BY f.batch_number
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/dashboard/recent-activity
router.get('/recent-activity', async (req, res) => {
  try {
    const [productions, sales] = await Promise.all([
      pool.query(`
        SELECT dp.date, f.batch_number, SUM(dp.eggs_collected) AS eggs, SUM(dp.mortality) AS mortality
        FROM daily_production dp
        JOIN flocks f ON dp.flock_id = f.id
        WHERE dp.date >= CURRENT_DATE - INTERVAL '3 days'
        GROUP BY dp.date, f.batch_number
        ORDER BY dp.date DESC, f.batch_number
        LIMIT 5
      `),
      pool.query(`
        SELECT invoice_number, sale_date, total_amount, payment_status, b.name AS buyer_name
        FROM egg_sales es
        LEFT JOIN egg_buyers b ON es.buyer_id = b.id
        ORDER BY es.created_at DESC
        LIMIT 5
      `)
    ]);

    res.json({
      productions: productions.rows,
      sales: sales.rows
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/dashboard/reports?start=YYYY-MM-DD&end=YYYY-MM-DD
router.get('/reports', async (req, res) => {
  const { start, end } = req.query;
  if (!start || !end) return res.status(400).json({ error: 'start and end dates are required.' });

  try {
    const result = await pool.query(`
      SELECT
        dp.date,
        f.batch_number,
        s.name AS shed_name,
        SUM(dp.eggs_collected) AS total_eggs,
        SUM(dp.cracked_eggs) AS total_cracked,
        SUM(dp.mortality) AS total_mortality,
        SUM(dp.feed_consumed) AS total_feed,
        CASE WHEN SUM(dp.feed_consumed) > 0
          THEN ROUND(SUM(dp.eggs_collected)::numeric / SUM(dp.feed_consumed), 2)
          ELSE 0
        END AS feed_efficiency
      FROM daily_production dp
      JOIN flocks f ON dp.flock_id = f.id
      LEFT JOIN sheds s ON f.shed_id = s.id
      WHERE dp.date BETWEEN $1 AND $2
      GROUP BY dp.date, f.batch_number, s.name
      ORDER BY dp.date DESC, f.batch_number
    `, [start, end]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/dashboard/inventory
router.get('/inventory', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        s.id AS shed_id,
        s.name AS shed_name,
        COALESCE(SUM(dp.eggs_collected), 0) AS total_eggs_produced,
        COALESCE(SUM(dp.cracked_eggs), 0) AS cracked_eggs,
        COALESCE(SUM(dp.eggs_collected) - SUM(dp.cracked_eggs), 0) AS good_eggs,
        MAX(dp.date) AS last_updated
      FROM sheds s
      LEFT JOIN flocks f ON f.shed_id = s.id
      LEFT JOIN daily_production dp ON dp.flock_id = f.id
        AND dp.date >= CURRENT_DATE - INTERVAL '1 day'
      GROUP BY s.id, s.name
      ORDER BY s.name
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
