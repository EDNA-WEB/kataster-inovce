// Registrácia, prihlásenie, odhlásenie, aktuálny používateľ
import { handler, sql, enc, hashPass, checkPass, DUMMY_HASH, newSession, endSession, currentUser, audit, httpErr, ip, safeDec } from './_lib/core.js';

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;

export default handler(async (req, res, b) => {
  if (req.method === 'GET') {
    const u = await currentUser(req);
    return { user: u && { email: u.email, name: u.name, role: u.role } };
  }
  const action = b.action;

  if (action === 'logout') { await endSession(req, res); return { ok: true }; }

  const email = String(b.email || '').trim().toLowerCase(), pass = String(b.password || '');

  if (action === 'register') {
    const name = String(b.name || '').trim().slice(0, 120);
    if (!EMAIL.test(email)) throw httpErr(400, 'Zadaj platný e-mail.');
    if (name.length < 3) throw httpErr(400, 'Zadaj meno a priezvisko.');
    if (pass.length < 10) throw httpErr(400, 'Heslo musí mať aspoň 10 znakov.');
    if (pass.length > 200) throw httpErr(400, 'Heslo je príliš dlhé.');
    const [{ n }] = await sql(`SELECT count(*) n FROM audit WHERE action = 'register' AND ip = $1 AND at > now() - interval '1 hour'`, [ip(req)]);
    if (+n >= 5) throw httpErr(429, 'Príliš veľa registrácií. Skús to neskôr.');
    const [ex] = await sql('SELECT id FROM users WHERE email = $1', [email]);
    if (ex) throw httpErr(409, 'Tento e-mail je už zaregistrovaný.');
    // Prvý admin: e-mail z nastavení ADMIN_EMAIL, len kým žiadny admin neexistuje
    const [{ admins }] = await sql(`SELECT count(*) admins FROM users WHERE role = 'admin'`);
    const isBoot = +admins === 0 && email === String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const role = isBoot ? 'admin' : 'pending';
    const [u] = await sql(`INSERT INTO users (email, name_enc, pass, role, approved_at) VALUES ($1, $2, $3, $4, ${isBoot ? 'now()' : 'NULL'}) RETURNING id`,
      [email, enc({ n: name }), hashPass(pass), role]);
    await audit(req, +u.id, 'register', email);
    await newSession(res, +u.id);
    return { user: { email, name, role } };
  }

  if (action === 'login') {
    const [{ n }] = await sql(`SELECT count(*) n FROM audit WHERE action = 'login_fail' AND target = $1 AND at > now() - interval '15 minutes'`, [email]);
    if (+n >= 6) throw httpErr(429, 'Príliš veľa neúspešných pokusov. Skús to o 15 minút.');
    const [u] = await sql('SELECT id, pass, role, name_enc FROM users WHERE email = $1', [email]);
    const ok = checkPass(pass, u ? u.pass : DUMMY_HASH) && !!u;
    if (!ok) { await audit(req, u ? +u.id : null, 'login_fail', email); throw httpErr(401, 'Nesprávny e-mail alebo heslo.'); }
    if (u.role === 'blocked' || u.role === 'rejected') throw httpErr(403, 'Tento účet nemá prístup.');
    await sql('UPDATE users SET last_login = now() WHERE id = $1', [u.id]);
    await audit(req, +u.id, 'login', email);
    await newSession(res, +u.id);
    return { user: { email, name: safeDec(u.name_enc)?.n || '', role: u.role } };
  }

  throw httpErr(400, 'Neznáma akcia.');
});
