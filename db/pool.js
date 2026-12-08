// Single shared connection pool for the whole app.
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Hosted databases (Render external URL, Supabase, Neon, AWS RDS) usually require SSL.
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

module.exports = pool;
