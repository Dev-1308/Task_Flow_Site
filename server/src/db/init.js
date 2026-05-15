/**
 * Auto-initializes the database schema on server startup.
 * Checks if the 'users' table exists, and if not, runs schema.sql.
 * This means no manual SQL pasting on Railway — schema is applied automatically.
 */
const fs = require('fs');
const path = require('path');
const db = require('./index');

async function initSchema() {
  if (!process.env.DATABASE_URL) {
    console.warn('DATABASE_URL not set — skipping schema init');
    return;
  }
  try {
    const check = await db.query(`SELECT to_regclass('public.users') AS exists`);
    if (check.rows[0].exists) {
      console.log('Database schema already initialized');
      return;
    }
    console.log('Running schema.sql for first-time setup...');
    const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
    await db.query(sql);
    console.log('Schema applied successfully');
  } catch (err) {
    console.error('Schema init failed:', err.message);
    // Don't crash — let the server start so health checks work.
    // The error will surface on the first DB query if needed.
  }
}

module.exports = initSchema;
