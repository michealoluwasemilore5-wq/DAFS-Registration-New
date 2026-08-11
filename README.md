# Destiny Achievers Foundation School — Online Student Registration

A responsive online admission/registration website for DAFS.

## Run on a computer

1. Install Node.js.
2. Open a terminal in this folder.
3. Run:
   npm install
   npm start
4. Open:
   http://localhost:3000

Submitted applications are stored in:
`data/registrations.json`

## Important before public deployment

This starter project is suitable for development/demo use. Before putting it on a public internet domain, add:
- Admin authentication for `/api/registrations`
- HTTPS
- Database storage (MySQL/PostgreSQL/Supabase/Firebase, etc.)
- Server-side rate limiting and stronger validation
- A privacy notice and data-retention policy
- Secure backups
- Optional email/SMS confirmation

The school address already included in the site is:
16B Pipeline Way, Tajubelo Bus Stop, Iju-Ishaga, Lagos.

School name:
Destiny Achievers Foundation School

Motto:
Knowledge is Lightening


## Admin dashboard

Run `npm install` and then `npm start`. Open `http://localhost:3000/admin` to log in.

Default local credentials:
- Username: `admin`
- Password: `ChangeMe123!`

For deployment, set these environment variables before starting the server:
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `SESSION_SECRET`

Registrations are protected by the admin session. The old public `/api/registrations` endpoint now requires admin login as well.


## SQLite Version
This version stores student registrations in `data/dafs.db` using SQLite.
