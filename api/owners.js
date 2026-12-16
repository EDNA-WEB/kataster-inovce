// Vlastníci parciel – uložené zašifrované (AES-256-GCM)
import { handler, sql, enc, safeDec, currentUser, audit, httpErr, isMember, isAdmin } from './_lib/core.js';

const KEY = /^[CE] [0-9A-Za-z/.\-]{1,24}$/;
const str = (v, n) => String(v ?? '').trim().slice(0, n);
function clean(d) {
  const owners = (Array.isArray(d?.owners) ? d.owners : []).slice(0, 40)
    .map(o => ({ name: str(o?.name, 160), share: str(o?.share, 24) })).filter(o => o.name || o.share);
  return { owners, lv: str(d?.lv, 20), contact: str(d?.contact, 160), note: str(d?.note, 2000), verified: str(d?.verified, 24) };
}
const empty = d => !d.owners.length && !d.lv && !d.contact && !d.note;

export default handler(async (req, res, b) => {
  const u = await currentUser(req);
  if (!u) throw httpErr(401, 'Prihlás sa.');
  if (!isMember(u)) throw httpErr(403, 'Účet čaká na schválenie.');

  if (req.method === 'GET') {
    const rows = await sql('SELECT pkey, data_enc, updated_at FROM owners');
    const out = {};
    for (const r of rows) { const d = safeDec(r.data_enc); if (d) out[r.pkey] = { ...d, saved: String(r.updated_at).slice(0, 10) }; }
    await audit(req, u.id, 'owners_read', String(rows.length));
    return { owners: out };
  }

  if (!isAdmin(u)) throw httpErr(403, 'Upravovať vlastníkov môže len správca.');

  const save = async (k, d) => {
    if (!KEY.test(k)) throw httpErr(400, `Neplatná parcela: ${k}`);
    const c = clean(d);
    if (empty(c)) { await sql('DELETE FROM owners WHERE pkey = $1', [k]); return null; }
    await sql(`INSERT INTO owners (pkey, data_enc, updated_at, updated_by) VALUES ($1, $2, now(), $3)
      ON CONFLICT (pkey) DO UPDATE SET data_enc = EXCLUDED.data_enc, updated_at = now(), updated_by = EXCLUDED.updated_by`, [k, enc(c), u.id]);
    return c;
  };

  if (req.method === 'PUT') {
    const k = str(b.k, 30), d = await save(k, b.data);
    await audit(req, u.id, d ? 'owner_save' : 'owner_delete', k);
    return { ok: true, data: d && { ...d, saved: new Date().toISOString().slice(0, 10) } };
  }
  if (req.method === 'DELETE') {
    const k = str(b.k, 30); if (!KEY.test(k)) throw httpErr(400, 'Neplatná parcela.');
    await sql('DELETE FROM owners WHERE pkey = $1', [k]);
    await audit(req, u.id, 'owner_delete', k);
    return { ok: true };
  }
  if (req.method === 'POST' && b.action === 'import') {
    const items = Array.isArray(b.items) ? b.items.slice(0, 2000) : [];
    for (const it of items) if (!KEY.test(str(it?.k, 30))) throw httpErr(400, `Neplatná parcela: ${it?.k}`);
    let n = 0; for (const it of items) { await save(str(it.k, 30), it.data); n++; }
    await audit(req, u.id, 'owner_import', String(n));
    return { ok: true, saved: n };
  }
  throw httpErr(405, 'Nepodporovaná požiadavka.');
});
