// Správa používateľov a záznam činností – len pre správcu
import { handler, sql, safeDec, currentUser, audit, httpErr, isAdmin } from './_lib/core.js';

const ROLES = ['pending', 'reader', 'admin', 'blocked', 'rejected'];

export default handler(async (req, res, b) => {
  const u = await currentUser(req);
  if (!isAdmin(u)) throw httpErr(403, 'Len pre správcu.');

  if (req.method === 'GET') {
    const users = (await sql(`SELECT id, email, name_enc, role, created_at, approved_at, last_login FROM users ORDER BY (role = 'pending') DESC, created_at DESC`))
      .map(r => ({ id: +r.id, email: r.email, name: safeDec(r.name_enc)?.n || '', role: r.role, created: r.created_at, approved: r.approved_at, last: r.last_login }));
    const log = (await sql(`SELECT a.at, a.action, a.target, a.ip, u.email FROM audit a LEFT JOIN users u ON u.id = a.user_id ORDER BY a.at DESC LIMIT 150`))
      .map(r => ({ at: r.at, action: r.action, target: r.target, ip: r.ip, email: r.email }));
    return { users, log };
  }

  if (req.method === 'POST' && b.action === 'role') {
    const id = +b.id, role = String(b.role);
    if (!ROLES.includes(role)) throw httpErr(400, 'Neplatná rola.');
    if (id === u.id && role !== 'admin') throw httpErr(400, 'Sám sebe správcu odobrať nemôžeš.');
    const [t] = await sql(`UPDATE users SET role = $1, approved_at = CASE WHEN $1 IN ('reader','admin') THEN coalesce(approved_at, now()) ELSE approved_at END
      WHERE id = $2 RETURNING email`, [role, id]);
    if (!t) throw httpErr(404, 'Používateľ neexistuje.');
    if (role === 'blocked' || role === 'rejected') await sql('DELETE FROM sessions WHERE user_id = $1', [id]);
    await audit(req, u.id, 'role_' + role, t.email);
    return { ok: true };
  }
  if (req.method === 'POST' && b.action === 'delete') {
    const id = +b.id; if (id === u.id) throw httpErr(400, 'Vlastný účet zmazať nemôžeš.');
    const [t] = await sql('DELETE FROM users WHERE id = $1 RETURNING email', [id]);
    if (t) await audit(req, u.id, 'user_delete', t.email);
    return { ok: true };
  }
  throw httpErr(405, 'Nepodporovaná požiadavka.');
});
