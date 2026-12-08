# Country Catalog

A small full-stack website for keeping a country catalog.
Node.js + Express server, PostgreSQL database, plain HTML/CSS/JS in the browser.

## Features
- Landing page with an image and a login form (works for anyone)
- After a correct login: a **Maintain Country Records** button
- Country page: table of all countries with **Edit**, **Delete** (with a confirm box) and **Map** (on-page map) buttons, and an **Add Country** button at the bottom
- Add/Edit form for every field except `country_id` (the database creates it)
- Validation in the browser **and** on the server
- Logout ends the session; logged-out users who open the country page or call the API are sent back to login
- Responsive: the table turns into cards on phones

## Project structure
```
server.js              Express app: sessions, page protection, routes, error handling
routes/
  auth.js              POST /api/login, POST /api/logout, GET /api/me
  countries.js         GET/POST /api/countries, GET/PUT/DELETE /api/countries/:id
  validateCountry.js   Server-side validation rules
middleware/auth.js     "Must be logged in" checks for pages and API calls
db/
  schema.sql           CREATE TABLE statements
  pool.js              PostgreSQL connection pool
  countries.js         All SQL for the country table (parameterized queries)
  users.js             Login check with bcrypt-hashed passwords
  setup.js             Creates tables, login user, and sample data
public/                Browser files
  index.html           Landing + login
  countries.html       Country table + map
  country-form.html    Add / edit form
  css/, js/, images/
```

## Country table
| Column | Definition | Rules |
|---|---|---|
| country_id | INTEGER GENERATED ALWAYS AS IDENTITY, PK | Created by the database |
| country_name | VARCHAR(30) NOT NULL | max 30 |
| popular_site | VARCHAR(50) NOT NULL | max 50 |
| capital | VARCHAR(30) NOT NULL | max 30 |
| population | INTEGER NOT NULL | whole number ≥ 0 |
| visited | VARCHAR(1) | Y, N, or null |

## Run it locally
1. Install Node.js 18+ and PostgreSQL. Create a database (e.g. in pgAdmin): `country_catalog`
2. In this folder:
   ```bash
   npm install
   cp .env.example .env      # then edit DATABASE_URL with your postgres password
   npm run db:setup          # creates tables, login user, sample countries
   npm start
   ```
3. Open http://localhost:3000 and log in with `admin` / `admin123` (or whatever you set in `.env`).

## Deploy (Render, free tier)
1. Push this folder to a GitHub repo (`.env` and `node_modules` are already ignored).
2. On https://render.com → **New → Postgres** (free). When it's ready, copy its **Internal Database URL**.
3. **New → Web Service** → connect your repo.
   - Build command: `npm install`
   - Start command: `npm run db:setup && npm start`
   - Environment variables:
     - `DATABASE_URL` = the Internal Database URL
     - `NODE_ENV` = `production`
     - `SESSION_SECRET` = any long random string
     - `ADMIN_USERNAME` / `ADMIN_PASSWORD` = the login you want
4. Deploy, then open the `https://….onrender.com` URL. That's the URL to submit.

Notes:
- `db:setup` is safe to run on every start: it only creates tables if missing and only adds sample countries when the table is empty.
- If you use an *external* database URL instead (Supabase, Neon, AWS RDS, or Render's External URL), also set `DATABASE_SSL=true`.
- Render's free web service sleeps when idle, so the first visit can take ~30–60 seconds to wake up.
