# DAFS Registration — Render PostgreSQL

This version uses PostgreSQL instead of SQLite.

## Render Web Service
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`

## Required environment variables
- `DATABASE_URL` — Render PostgreSQL connection string
- `ADMIN_USERNAME` — choose your admin username
- `ADMIN_PASSWORD` — choose a strong admin password
- `SESSION_SECRET` — use a long random secret

Do not commit production secrets or a `.env` file.

The app creates the `registrations` table automatically when it starts.
Existing SQLite records are not included in this ZIP. If you have an existing
`dafs.db` containing real student records, migrate/export those records into
PostgreSQL before switching the live site to this version.
