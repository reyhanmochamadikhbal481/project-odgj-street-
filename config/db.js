const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT) || 5432,
  database: process.env.PGDATABASE || 'odgj_street_coffee',
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
  max: Number(process.env.DB_POOL_MAX) || 20,
  idleTimeoutMillis: Number(process.env.DB_POOL_IDLE_TIMEOUT_MS) || 30000,
  connectionTimeoutMillis: Number(process.env.DB_CONNECTION_TIMEOUT_MS) || 2000,
  // Statement timeout untuk mencegah query lama
  statement_timeout: 10000,
  // Query timeout
  query_timeout: 10000,
});

pool.on('error', (err) => {
  console.error('[db] ⚠️  Error tak terduga pada pool PostgreSQL:', err.message);
  // Jangan exit, biarkan reconnect otomatis
});

pool.on('connect', (client) => {
  // Log koneksi baru untuk monitoring
  if (process.env.DEBUG_DB === 'true') {
    console.log('[db] ✓ New client connected');
  }
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('[db] Closing database pool...');
  await pool.end();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('[db] Closing database pool...');
  await pool.end();
  process.exit(0);
});

module.exports = pool;