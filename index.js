require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');

const authRoutes = require('./routes/auth');
const countryRoutes = require('./routes/countries');
const { requireLoginPage } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

if (isProduction) app.set('trust proxy', 1); // needed for secure cookies behind Render/Railway/AWS proxies

app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev-only-secret-change-me',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
      maxAge: 1000 * 60 * 60 * 2, // 2 hours
    },
  })
);

// Protected pages: logged-out visitors are sent back to the login page.
const pages = path.join(__dirname, 'public');
app.get(['/countries', '/countries.html'], requireLoginPage, (req, res) =>
  res.sendFile(path.join(pages, 'countries.html'))
);
app.get(['/country-form', '/country-form.html'], requireLoginPage, (req, res) =>
  res.sendFile(path.join(pages, 'country-form.html'))
);

// API
app.use('/api', authRoutes);
app.use('/api/countries', countryRoutes);

// Public browser files (landing page, CSS, JS, images)
app.use(express.static(pages));

// Anything else
app.use((req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found.' });
  res.redirect('/');
});

// Error handler: log the details, send a generic message
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

app.listen(PORT, () => console.log(`Country Catalog running on http://localhost:${PORT}`));
