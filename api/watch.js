// Sledovanie zmien: všetky parcely alebo len vybrané (hviezdička)
import { handler, sql, currentUser, httpErr } from './_lib/core.js';

const KEY = /^[CE] [0-9A-Za-z/.\-]{1,24}$/;

export default handler(async (req, res, b) => {
  const u = await currentUser(req);
  if (!u) throw httpErr(401, 'Prihlás sa.');
  const state = async () => {
    const [m] = await sql('SELECT watch_mode FROM users WHERE id = $1', [u.id]);
    const keys = (await sql('SELECT pkey FROM watches WHERE user_id = $1 ORDER BY created_at', [u.id])).map(r => r.pkey);
    return { mode: m?.watch_mode === 'some' ? 'some' : 'all', keys };
  };
  if (req.method === 'GET') return state();
  if (req.method !== 'POST') throw httpErr(405, 'Nepodporovaná požiadavka.');
  if (b.action === 'mode') {
    if (!['all', 'some'].includes(b.mode)) throw httpErr(400, 'Neplatná voľba.');
    await sql('UPDATE users SET watch_mode = $1 WHERE id = $2', [b.mode, u.id]);
  } else if (b.action === 'add' || b.action === 'remove') {
    const ks = (Array.isArray(b.keys) ? b.keys : [b.k]).map(k => String(k || '').trim()).filter(k => KEY.test(k)).slice(0, 500);
    if (!ks.length) throw httpErr(400, 'Neplatná parcela.');
    for (const k of ks) {
      if (b.action === 'add') await sql('INSERT INTO watches (user_id, pkey) VALUES ($1, $2) ON CONFLICT DO NOTHING', [u.id, k]);
      else await sql('DELETE FROM watches WHERE user_id = $1 AND pkey = $2', [u.id, k]);
    }
    const [{ n }] = await sql('SELECT count(*) n FROM watches WHERE user_id = $1', [u.id]);
    if (+n > 2000) throw httpErr(400, 'Príliš veľa sledovaných parciel.');
  } else throw httpErr(400, 'Neznáma akcia.');
  return state();
});
