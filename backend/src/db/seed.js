// src/db/seed.js
// Run with: npm run db:seed
// Creates the initial admin user
require('dotenv').config();
const { Client } = require('pg');
const bcrypt = require('bcryptjs');

async function seed() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'eggsnjoy',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
  });

  try {
    await client.connect();
    console.log('🔗 Connected to database');

    const username = process.env.ADMIN_USERNAME || 'admin';
    const password = process.env.ADMIN_PASSWORD || 'admin123';

    // Check if admin already exists
    const existing = await client.query(
      'SELECT id FROM admin_users WHERE username = $1',
      [username]
    );

    if (existing.rows.length > 0) {
      console.log('ℹ️  Admin user already exists, skipping seed.');
      return;
    }

    const hash = await bcrypt.hash(password, 10);
    await client.query(
      'INSERT INTO admin_users (username, password_hash) VALUES ($1, $2)',
      [username, hash]
    );

    console.log('✅ Admin user created successfully!');
    console.log(`   Username: ${username}`);
    console.log(`   Password: ${password}`);
    console.log('   ⚠️  Change the password after first login!');
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seed();
