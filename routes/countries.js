const express = require('express');
const countries = require('../db/countries');
const validateCountry = require('./validateCountry');
const { requireLoginApi } = require('../middleware/auth');

const router = express.Router();

// Every country route requires a logged-in user.
router.use(requireLoginApi);

function parseId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: 'Invalid country id.' });
    return null;
  }
  return id;
}

// GET /api/countries
router.get('/', async (req, res, next) => {
  try {
    res.json(await countries.getAll());
  } catch (err) {
    next(err);
  }
});

// GET /api/countries/:id
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseId(req, res);
    if (id === null) return;
    const country = await countries.getById(id);
    if (!country) return res.status(404).json({ error: 'Country not found.' });
    res.json(country);
  } catch (err) {
    next(err);
  }
});

// POST /api/countries   (country_id is created by the database)
router.post('/', async (req, res, next) => {
  try {
    const { errors, country } = validateCountry(req.body);
    if (errors.length) return res.status(400).json({ errors });
    res.status(201).json(await countries.create(country));
  } catch (err) {
    next(err);
  }
});

// PUT /api/countries/:id
router.put('/:id', async (req, res, next) => {
  try {
    const id = parseId(req, res);
    if (id === null) return;
    const { errors, country } = validateCountry(req.body);
    if (errors.length) return res.status(400).json({ errors });
    const updated = await countries.update(id, country);
    if (!updated) return res.status(404).json({ error: 'Country not found.' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/countries/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseId(req, res);
    if (id === null) return;
    const removed = await countries.remove(id);
    if (!removed) return res.status(404).json({ error: 'Country not found.' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
