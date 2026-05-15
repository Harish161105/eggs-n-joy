// src/db/migrate.js
// Run with: npm run db:migrate
require('dotenv').config();
const { Client } = require('pg');

const schema = `
-- Admin user table
CREATE TABLE IF NOT EXISTS admin_users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Sheds
CREATE TABLE IF NOT EXISTS sheds (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  capacity INTEGER,
  location VARCHAR(255),
  created_date DATE DEFAULT CURRENT_DATE
);

-- Flocks
CREATE TABLE IF NOT EXISTS flocks (
  id SERIAL PRIMARY KEY,
  shed_id INTEGER REFERENCES sheds(id) ON DELETE SET NULL,
  batch_number VARCHAR(50) UNIQUE NOT NULL,
  bird_type VARCHAR(50) DEFAULT 'Layer',
  breed VARCHAR(100),
  initial_count INTEGER NOT NULL,
  arrival_date DATE,
  expected_lay_start DATE,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'sold', 'depleted')),
  notes TEXT,
  total_eggs INTEGER DEFAULT 0,
  total_mortality INTEGER DEFAULT 0,
  total_feed_consumed NUMERIC(10,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Daily Production
CREATE TABLE IF NOT EXISTS daily_production (
  id SERIAL PRIMARY KEY,
  date DATE NOT NULL,
  flock_id INTEGER NOT NULL REFERENCES flocks(id) ON DELETE CASCADE,
  eggs_collected INTEGER DEFAULT 0,
  cracked_eggs INTEGER DEFAULT 0,
  mortality INTEGER DEFAULT 0,
  birds_sold INTEGER DEFAULT 0,
  feed_consumed NUMERIC(10,2) DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(date, flock_id)
);

-- Vendors
CREATE TABLE IF NOT EXISTS vendors (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  contact VARCHAR(50),
  address TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Raw Materials (feed ingredients)
CREATE TABLE IF NOT EXISTS raw_materials (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  unit VARCHAR(20) DEFAULT 'kg',
  current_stock NUMERIC(10,2) DEFAULT 0,
  min_stock_level NUMERIC(10,2),
  vendor_id INTEGER REFERENCES vendors(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Feed Formulas
CREATE TABLE IF NOT EXISTS feed_formulas (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  protein_percentage NUMERIC(5,2),
  energy_kcal NUMERIC(8,2),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Feed Formula Ingredients (junction table)
CREATE TABLE IF NOT EXISTS formula_ingredients (
  id SERIAL PRIMARY KEY,
  formula_id INTEGER NOT NULL REFERENCES feed_formulas(id) ON DELETE CASCADE,
  material_id INTEGER NOT NULL REFERENCES raw_materials(id) ON DELETE CASCADE,
  percentage NUMERIC(5,2) NOT NULL,
  UNIQUE(formula_id, material_id)
);

-- Feed Production Runs
CREATE TABLE IF NOT EXISTS feed_production (
  id SERIAL PRIMARY KEY,
  date DATE NOT NULL,
  formula_id INTEGER REFERENCES feed_formulas(id) ON DELETE SET NULL,
  quantity_produced NUMERIC(10,2) NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Egg Buyers
CREATE TABLE IF NOT EXISTS egg_buyers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  contact VARCHAR(50),
  address TEXT,
  rate_per_egg NUMERIC(8,4),
  payment_terms VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Egg Sales
CREATE TABLE IF NOT EXISTS egg_sales (
  id SERIAL PRIMARY KEY,
  invoice_number VARCHAR(50) UNIQUE NOT NULL,
  sale_date DATE DEFAULT CURRENT_DATE,
  buyer_id INTEGER REFERENCES egg_buyers(id) ON DELETE SET NULL,
  total_eggs INTEGER NOT NULL,
  cracked_eggs INTEGER DEFAULT 0,
  rate_per_egg NUMERIC(8,4) NOT NULL,
  total_amount NUMERIC(12,2) NOT NULL,
  payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('paid', 'pending')),
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Expenses
CREATE TABLE IF NOT EXISTS expenses (
  id SERIAL PRIMARY KEY,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  category VARCHAR(50) NOT NULL CHECK (category IN ('medicine','vaccine','labor','electricity','transport','misc','feed','other')),
  amount NUMERIC(12,2) NOT NULL,
  description TEXT,
  receipt_number VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);
`;

async function migrate() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'eggsnjoy',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
  });

  try {
    await client.connect();
    console.log('🔗 Connected to database:', process.env.DB_NAME);
    await client.query(schema);
    console.log('✅ Migration complete — all tables created successfully.');
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

migrate();
