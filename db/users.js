const bcrypt = require('bcryptjs');
const pool = require('./pool');

// Returns the user if the username/password pair is valid, otherwise null.
async function verifyLogin(username, password) {
  const { rows } = await pool.query(
    'SELECT user_id, username, password_hash FROM app_user WHERE username = $1',
    [username]
  );
  const user = rows[0];
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.password_hash);
  return ok ? { user_id: user.user_id, username: user.username } : null;
}

async function upsertUser(username, password) {
  const hash = await bcrypt.hash(password, 10);
  await pool.query(
    `INSERT INTO app_user (username, password_hash) VALUES ($1, $2)
     ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
    [username, hash]
  );
}

module.exports = { verifyLogin, upsertUser };
