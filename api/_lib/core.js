// Kataster Inovce · serverové jadro (databáza, šifrovanie, prihlásenie)
// Developed by Matúš Bereš
import crypto from 'node:crypto';

/* ---------- databáza (Neon Postgres cez HTTP, bez knižníc) ---------- */
const DB_URL = process.env.DATABASE_URL_UNPOOLED || process.env.POSTGRES_URL_NON_POOLING || process.env.DATABASE_URL || process.env.POSTGRES_URL || '';

export async function sql(query, params = []) {
  if (!DB_URL) throw httpErr(503, 'Databáza ešte nie je pripojená.');
  const host = new URL(DB_URL).hostname;
  const r = await fetch(`https://${host}/sql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Neon-Connection-String': DB_URL, 'Neon-Raw-Text-Output': 'true', 'Neon-Array-Mode': 'false' },
    body: JSON.stringify({ query, params: params.map(p => p == null ? null : String(p)) })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { console.error('DB', r.status, j.message); throw httpErr(500, 'Chyba databázy.'); }
  return j.rows || [];
}

let ready = null;
export function ensureSchema() {
  return ready ||= (async () => {
    for (const q of [
      `CREATE TABLE IF NOT EXISTS users (id bigserial PRIMARY KEY, email text UNIQUE NOT NULL, name_enc text, pass text NOT NULL,
        role text NOT NULL DEFAULT 'pending', created_at timestamptz NOT NULL DEFAULT now(), approved_at timestamptz, last_login timestamptz)`,
      `CREATE TABLE IF NOT EXISTS sessions (id text PRIMARY KEY, user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        expires_at timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT now())`,
      `CREATE TABLE IF NOT EXISTS owners (pkey text PRIMARY KEY, data_enc text NOT NULL, updated_at timestamptz NOT NULL DEFAULT now(), updated_by bigint)`,
      `CREATE TABLE IF NOT EXISTS audit (id bigserial PRIMARY KEY, at timestamptz NOT NULL DEFAULT now(), user_id bigint, action text NOT NULL, target text, ip text)`,
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS watch_mode text NOT NULL DEFAULT 'all'`,
      `CREATE TABLE IF NOT EXISTS watches (user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE, pkey text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (user_id, pkey))`,
      `CREATE TABLE IF NOT EXISTS places (id bigserial PRIMARY KEY, cat text NOT NULL, name text NOT NULL, descr text, lon double precision NOT NULL, lat double precision NOT NULL, created_by bigint, updated_at timestamptz NOT NULL DEFAULT now())`,
      `CREATE INDEX IF NOT EXISTS audit_at ON audit(at DESC)`,
      `CREATE INDEX IF NOT EXISTS audit_act ON audit(action, at DESC)`
    ]) await sql(q);
  })().catch(e => { ready = null; throw e; });
}

/* ---------- šifrovanie (AES-256-GCM) ---------- */
function encKey() {
  const k = Buffer.from(process.env.OWNERS_KEY || '', 'base64');
  if (k.length !== 32) throw httpErr(503, 'Chýba šifrovací kľúč OWNERS_KEY.');
  return k;
}
export function enc(obj) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', encKey(), iv);
  const ct = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]);
  return ['v1', iv.toString('base64'), c.getAuthTag().toString('base64'), ct.toString('base64')].join(':');
}
export function dec(s) {
  if (!s) return null;
  const [v, iv, tag, ct] = s.split(':'); if (v !== 'v1') return null;
  const d = crypto.createDecipheriv('aes-256-gcm', encKey(), Buffer.from(iv, 'base64'));
  d.setAuthTag(Buffer.from(tag, 'base64'));
  return JSON.parse(Buffer.concat([d.update(Buffer.from(ct, 'base64')), d.final()]).toString('utf8'));
}

/* ---------- heslá (scrypt) ---------- */
export function hashPass(p) {
  const salt = crypto.randomBytes(16);
  const h = crypto.scryptSync(p, salt, 64, { N: 16384, r: 8, p: 1 });
  return `s1$${salt.toString('base64')}$${h.toString('base64')}`;
}
export function checkPass(p, stored) {
  const [v, salt, h] = String(stored).split('$'); if (v !== 's1') return false;
  const a = Buffer.from(h, 'base64'), b = crypto.scryptSync(p, Buffer.from(salt, 'base64'), 64, { N: 16384, r: 8, p: 1 });
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
export const DUMMY_HASH = hashPass(crypto.randomBytes(12).toString('hex'));

/* ---------- relácie ---------- */
const COOKIE = 'ki_s', DAYS = 30;
const sha = t => crypto.createHash('sha256').update(t).digest('hex');
export async function newSession(res, userId) {
  const t = crypto.randomBytes(32).toString('base64url');
  await sql(`INSERT INTO sessions (id, user_id, expires_at) VALUES ($1, $2, now() + interval '${DAYS} days')`, [sha(t), userId]);
  res.setHeader('Set-Cookie', `${COOKIE}=${t}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${DAYS * 86400}`);
}
export async function endSession(req, res) {
  const t = cookie(req, COOKIE); if (t) await sql('DELETE FROM sessions WHERE id = $1', [sha(t)]);
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
}
export async function currentUser(req) {
  const t = cookie(req, COOKIE); if (!t) return null;
  const [u] = await sql(`SELECT u.id, u.email, u.name_enc, u.role FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.id = $1 AND s.expires_at > now()`, [sha(t)]);
  if (!u) return null;
  return { id: +u.id, email: u.email, name: safeDec(u.name_enc)?.n || '', role: u.role };
}
export const safeDec = s => { try { return dec(s); } catch { return null; } };
function cookie(req, name) {
  const m = String(req.headers.cookie || '').match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? m[1] : null;
}

/* ---------- pomocné ---------- */
export function httpErr(status, msg) { const e = new Error(msg); e.status = status; return e; }
export const ip = req => String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || null;
export const audit = (req, userId, action, target = null) =>
  sql('INSERT INTO audit (user_id, action, target, ip) VALUES ($1, $2, $3, $4)', [userId, action, target, ip(req)]).catch(() => {});
export const isMember = u => u && (u.role === 'reader' || u.role === 'admin');
export const isAdmin = u => u && u.role === 'admin';

export function handler(fn) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      if (req.method !== 'GET' && req.headers['x-ki'] !== '1') throw httpErr(403, 'Neplatná požiadavka.');
      await ensureSchema();
      let body = req.body;
      if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
      const out = await fn(req, res, body || {});
      if (!res.headersSent) res.status(200).json(out ?? { ok: true });
    } catch (e) {
      if (!e.status) console.error(e);
      res.status(e.status || 500).json({ error: e.status ? e.message : 'Nastala chyba na serveri.' });
    }
  };
}
