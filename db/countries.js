// All SQL for the country table lives here. Every query is parameterized ($1, $2...)
// so user input can never be run as SQL.
const pool = require('./pool');

const COLUMNS = 'country_id, country_name, popular_site, capital, population, visited';

async function getAll() {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM country ORDER BY country_name`);
  return rows;
}

async function getById(id) {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM country WHERE country_id = $1`, [id]);
  return rows[0] || null;
}

async function create(c) {
  const { rows } = await pool.query(
    `INSERT INTO country (country_name, popular_site, capital, population, visited)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${COLUMNS}`,
    [c.country_name, c.popular_site, c.capital, c.population, c.visited]
  );
  return rows[0];
}

async function update(id, c) {
  const { rows } = await pool.query(
    `UPDATE country
        SET country_name = $1, popular_site = $2, capital = $3, population = $4, visited = $5
      WHERE country_id = $6
      RETURNING ${COLUMNS}`,
    [c.country_name, c.popular_site, c.capital, c.population, c.visited, id]
  );
  return rows[0] || null;
}

async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM country WHERE country_id = $1', [id]);
  return rowCount > 0;
}

module.exports = { getAll, getById, create, update, remove };
