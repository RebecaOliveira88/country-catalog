// Run once (and safely again any time) with:  npm run db:setup
// Creates the tables, creates/updates the login user, and adds sample countries if the table is empty.
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('./pool');
const { upsertUser } = require('./users');

const SAMPLE_COUNTRIES = [
  ['Japan', 'Fushimi Inari Shrine', 'Tokyo', 124500000, 'N'],
  ['Italy', 'Colosseum', 'Rome', 58900000, 'Y'],
  ['Peru', 'Machu Picchu', 'Lima', 34300000, 'N'],
  ['Canada', 'Banff National Park', 'Ottawa', 40100000, 'Y'],
];

async function main() {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(schema);
  console.log('Tables ready.');

  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  await upsertUser(username, password);
  console.log(`Login user ready: ${username}`);

  const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM country');
  if (rows[0].n === 0) {
    for (const c of SAMPLE_COUNTRIES) {
      await pool.query(
        'INSERT INTO country (country_name, popular_site, capital, population, visited) VALUES ($1,$2,$3,$4,$5)',
        c
      );
    }
    console.log(`Added ${SAMPLE_COUNTRIES.length} sample countries.`);
  }
}

main()
  .catch((err) => {
    console.error('Setup failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
