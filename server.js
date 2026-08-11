const express = require('express');
const path = require('path');
const crypto = require('crypto');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'Destiny';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Destiny_123';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
});

const sessions = new Map();

async function initDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS registrations (
      id SERIAL PRIMARY KEY,
      "applicationId" TEXT UNIQUE,
      "firstName" TEXT,
      "lastName" TEXT,
      "otherName" TEXT,
      "dateOfBirth" TEXT,
      gender TEXT,
      "classApplying" TEXT,
      "guardianName" TEXT,
      phone TEXT,
      email TEXT,
      relationship TEXT,
      address TEXT,
      "previousSchool" TEXT,
      "previousClass" TEXT,
      "additionalInfo" TEXT,
      "submittedAt" TEXT
    )
  `);
}

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

function clean(value) {
  return String(value ?? '').trim();
}

function safeEqual(a, b) {
  const aa = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return aa.length === bb.length && crypto.timingSafeEqual(aa, bb);
}

function createSession(username) {
  const raw = `${username}:${Date.now()}:${crypto.randomBytes(24).toString('hex')}`;
  const token = crypto.createHmac('sha256', SESSION_SECRET).update(raw).digest('hex');
  sessions.set(token, { username, expiresAt: Date.now() + 8 * 60 * 60 * 1000 });
  return token;
}

function getSession(req) {
  const header = req.headers.cookie || '';
  const match = header.match(/(?:^|; )dafs_admin_session=([^;]+)/);
  if (!match) return null;

  const session = sessions.get(match[1]);
  if (!session) return null;

  if (Date.now() > session.expiresAt) {
    sessions.delete(match[1]);
    return null;
  }

  return { token: match[1], ...session };
}

function requireAdmin(req, res, next) {
  const session = getSession(req);
  if (!session) {
    return res.status(401).json({ message: 'Admin login required.' });
  }
  req.admin = session;
  next();
}

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.post('/api/admin/login', (req, res) => {
  const username = clean(req.body.username);
  const password = clean(req.body.password);

  if (!safeEqual(username, ADMIN_USERNAME) || !safeEqual(password, ADMIN_PASSWORD)) {
    return res.status(401).json({ message: 'Incorrect username or password.' });
  }

  const token = createSession(username);

  res.setHeader(
    'Set-Cookie',
    `dafs_admin_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800`
  );

  res.json({ message: 'Login successful.' });
});

app.post('/api/admin/logout', (req, res) => {
  const session = getSession(req);

  if (session) sessions.delete(session.token);

  res.setHeader(
    'Set-Cookie',
    'dafs_admin_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'
  );

  res.json({ message: 'Logged out.' });
});

app.get('/api/admin/me', requireAdmin, (req, res) => {
  res.json({ username: req.admin.username });
});

app.post('/api/register', async (req, res) => {
  try {
    const required = [
      'firstName','lastName','dateOfBirth','gender','classApplying',
      'guardianName','phone','relationship','address'
    ];

    const missing = required.filter((key) => !clean(req.body[key]));
    if (missing.length) {
      return res.status(400).json({ message: 'Please complete all required fields.' });
    }

    const applicationId = 'DAFS-' + Date.now().toString().slice(-8);

    const record = {
      applicationId,
      firstName: clean(req.body.firstName),
      lastName: clean(req.body.lastName),
      otherName: clean(req.body.otherName),
      dateOfBirth: clean(req.body.dateOfBirth),
      gender: clean(req.body.gender),
      classApplying: clean(req.body.classApplying),
      guardianName: clean(req.body.guardianName),
      phone: clean(req.body.phone),
      email: clean(req.body.email),
      relationship: clean(req.body.relationship),
      address: clean(req.body.address),
      previousSchool: clean(req.body.previousSchool),
      previousClass: clean(req.body.previousClass),
      additionalInfo: clean(req.body.additionalInfo),
      submittedAt: new Date().toISOString()
    };

    await pool.query(`
      INSERT INTO registrations (
        "applicationId","firstName","lastName","otherName","dateOfBirth",
        gender,"classApplying","guardianName",phone,email,relationship,address,
        "previousSchool","previousClass","additionalInfo","submittedAt"
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
    `, [
      record.applicationId, record.firstName, record.lastName, record.otherName,
      record.dateOfBirth, record.gender, record.classApplying, record.guardianName,
      record.phone, record.email, record.relationship, record.address,
      record.previousSchool, record.previousClass, record.additionalInfo,
      record.submittedAt
    ]);

    res.status(201).json({ message: 'Registration submitted.', applicationId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not save registration.' });
  }
});

app.get('/api/registrations', requireAdmin, async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM registrations ORDER BY "submittedAt" DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load registrations.' });
  }
});

async function start() {
  try {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL is not configured. Add the Render PostgreSQL connection string.');
    }
    await initDatabase();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`DAFS registration website running on port ${PORT}`);
      console.log(`Admin dashboard: /admin`);
    });
  } catch (err) {
    console.error('Startup failed:', err);
    process.exit(1);
  }
}

start();
