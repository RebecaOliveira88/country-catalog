const express = require('express');
const { verifyLogin } = require('../db/users');

const router = express.Router();

// POST /api/login  { username, password }
router.post('/login', async (req, res, next) => {
  try {
    const username = typeof req.body.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    if (!username || !password) {
      return res.status(400).json({ error: 'Enter a username and password.' });
    }

    const user = await verifyLogin(username, password);
    if (!user) return res.status(401).json({ error: 'Incorrect username or password.' });

    // New session id on login (prevents session fixation).
    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.user = user;
      res.json({ username: user.username });
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/logout
router.post('/logout', (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('connect.sid');
    res.json({ ok: true });
  });
});

// GET /api/me  -> who is logged in (used by the landing page)
router.get('/me', (req, res) => {
  if (req.session.user) return res.json({ username: req.session.user.username });
  res.status(401).json({ error: 'Not logged in.' });
});

module.exports = router;
