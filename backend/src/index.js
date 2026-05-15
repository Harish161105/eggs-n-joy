// src/index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authMiddleware = require('./middleware/auth');

const authRoutes = require('./routes/auth');
const shedsRoutes = require('./routes/sheds');
const flocksRoutes = require('./routes/flocks');
const dailyOpsRoutes = require('./routes/dailyOperations');
const salesRoutes = require('./routes/sales');
const vendorsRoutes = require('./routes/vendors');
const expensesRoutes = require('./routes/expenses');
const feedRoutes = require('./routes/feed');
const dashboardRoutes = require('./routes/dashboard');

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ──────────────────────────────────────────────
app.use(cors({
  origin: 'http://localhost:8080', // Vite default port
  credentials: true,
}));
app.use(express.json());

// ── Public routes (no auth required) ───────────────────────
app.use('/api/auth', authRoutes);

// ── Health check ────────────────────────────────────────────
app.get('/api/ping', (req, res) => res.json({ message: 'pong', timestamp: new Date() }));

// ── Protected routes (require valid JWT) ────────────────────
app.use('/api/sheds', authMiddleware, shedsRoutes);
app.use('/api/flocks', authMiddleware, flocksRoutes);
app.use('/api/daily-operations', authMiddleware, dailyOpsRoutes);
app.use('/api/sales', authMiddleware, salesRoutes);
app.use('/api/vendors', authMiddleware, vendorsRoutes);
app.use('/api/expenses', authMiddleware, expensesRoutes);
app.use('/api/feed', authMiddleware, feedRoutes);
app.use('/api/dashboard', authMiddleware, dashboardRoutes);

// ── 404 handler ─────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found.` });
});

// ── Global error handler ────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`\n🐔 Eggs n Joy API running on http://localhost:${PORT}`);
  console.log(`   Auth:       POST /api/auth/login`);
  console.log(`   Dashboard:  GET  /api/dashboard/stats`);
  console.log(`   Sheds:      GET  /api/sheds`);
  console.log(`   Flocks:     GET  /api/flocks\n`);
});
