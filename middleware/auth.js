// For API calls: respond 401 so the browser script can send the user back to login.
function requireLoginApi(req, res, next) {
  if (req.session && req.session.user) return next();
  return res.status(401).json({ error: 'Please log in.' });
}

// For protected pages: redirect straight to the login page.
function requireLoginPage(req, res, next) {
  if (req.session && req.session.user) return next();
  return res.redirect('/');
}

module.exports = { requireLoginApi, requireLoginPage };
