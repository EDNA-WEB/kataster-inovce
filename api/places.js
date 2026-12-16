// Miesta v obci (obchod, obecný úrad, kostol…) – čítanie verejné, úpravy len správca
import { handler, sql, currentUser, audit, httpErr, isAdmin } from './_lib/core.js';

const CATS = ['obchod', 'urad', 'kostol', 'cintorin', 'ihrisko', 'zastavka', 'hasici', 'kultura', 'posta', 'skola', 'krcma', 'ine'];
const str = (v, n) => String(v ?? '').trim().slice(0, n);
const num = (v, lo, hi) => { const x = +v; if (!Number.isFinite(x) || x < lo || x > hi) throw httpErr(400, 'Neplatná poloha.'); return x; };
const out = r => ({ id: +r.id, cat: r.cat, name: r.name, descr: r.descr || '', lon: +r.lon, lat: +r.lat });

export default handler(async (req, res, b) => {
  if (req.method === 'GET') return { places: (await sql('SELECT id, cat, name, descr, lon, lat FROM places ORDER BY id')).map(out) };
  const u = await currentUser(req);
  if (!isAdmin(u)) throw httpErr(403, 'Miesta môže upravovať len správca.');
  const fields = () => {
    const cat = str(b.cat, 20); if (!CATS.includes(cat)) throw httpErr(400, 'Neplatná kategória.');
    const name = str(b.name, 80); if (!name) throw httpErr(400, 'Zadaj názov miesta.');
    // len okolie Inoviec
    return [cat, name, str(b.descr, 600), num(b.lon, 22.2, 22.5), num(b.lat, 48.75, 48.9)];
  };
  if (req.method === 'POST') {
    const [r] = await sql('INSERT INTO places (cat, name, descr, lon, lat, created_by) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, cat, name, descr, lon, lat', [...fields(), u.id]);
    await audit(req, u.id, 'place_add', r.name); return { place: out(r) };
  }
  if (req.method === 'PUT') {
    const id = +b.id; const [r] = await sql('UPDATE places SET cat = $1, name = $2, descr = $3, lon = $4, lat = $5, updated_at = now() WHERE id = $6 RETURNING id, cat, name, descr, lon, lat', [...fields(), id]);
    if (!r) throw httpErr(404, 'Miesto neexistuje.');
    await audit(req, u.id, 'place_edit', r.name); return { place: out(r) };
  }
  if (req.method === 'DELETE') {
    const [r] = await sql('DELETE FROM places WHERE id = $1 RETURNING name', [+b.id]);
    if (r) await audit(req, u.id, 'place_delete', r.name); return { ok: true };
  }
  throw httpErr(405, 'Nepodporovaná požiadavka.');
});
