// Nočná aktualizácia dát k.ú. Inovce (821284).
// Zámerne VEĽMI POMALÁ: celá kontrola je rozložená na ~10 hodín (cca 1 dopyt za 45 s),
// vždy len jeden dopyt naraz, pri chybe 5 minút pauza. Spúšťa sa na počítači na Slovensku
// (scripts/aktualizuj.ps1). Ak sa beh preruší (vypnutý počítač), pokračuje tam, kde skončil.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const KU = '821284';
const DIR = new URL('../data/', import.meta.url);
const TARGET_HOURS = +(process.env.KATASTER_HODINY || 10); // na koľko hodín rozložiť kontrolu
const MIN_PAUSE_MS = 30000;   // nikdy rýchlejšie ako 1 dopyt za 30 s
const ERROR_PAUSE_MS = 300000; // pri chybe 5 minút pauza
const MAX_ERRORS_IN_ROW = 10;  // pri 10 chybách za sebou beh zastaví a pokračuje nabudúce
const PROGRESS = new URL('./.priebeh.json', import.meta.url);
const UA = 'KatasterInovce/1.0 (nocna aktualizacia, 1 dopyt naraz)';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

async function getJSON(url, opts = {}, tries = 3) {
  for (let i = 1; i <= tries; i++) {
    try {
      const r = await fetch(url, { ...opts, headers: { 'User-Agent': UA, ...(opts.headers || {}) } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch (e) {
      log(`chyba (${i}/${tries}) ${e.message} – ${url.slice(0, 90)}`);
      if (i === tries) throw e;
      await sleep(ERROR_PAUSE_MS);
    }
  }
}

const wfs = (ws, type) =>
  `https://inspirews.skgeodesy.sk/geoserver/${ws}/ows?service=WFS&version=2.0.0&request=GetFeature&typeNames=${type}` +
  `&outputFormat=application/json&srsName=EPSG:4326&CQL_FILTER=` +
  encodeURIComponent(`nationalCadastralReference LIKE '${KU}_%'`);

const IDENTIFY = 'https://kataster.skgeodesy.sk/eskn/rest/services/VRM/identify/MapServer/identify?f=json' +
  '&geometryType=esriGeometryPoint&returnGeometry=false&tolerance=0&sr=4326&layers=all:0' +
  '&mapExtent=0,0,0,0&imageDisplay=1,1,1&geometry=';

const round = c => Array.isArray(c[0]) ? c.map(round) : [Math.round(c[0] * 1e7) / 1e7, Math.round(c[1] * 1e7) / 1e7];

function slim(fc, reg) {
  return {
    type: 'FeatureCollection',
    features: fc.features.map(f => ({
      type: 'Feature',
      geometry: { type: f.geometry.type, coordinates: round(f.geometry.coordinates) },
      properties: {
        reg,
        l: f.properties.label,
        a: f.properties.areaValue?.value ?? null,
        p: f.properties.referencePoint.coordinates.map(v => Math.round(v * 1e7) / 1e7),
        v: f.properties.inspireId?.versionId ?? null
      }
    }))
  };
}

async function readOld(name) {
  const u = new URL(name, DIR);
  return existsSync(u) ? JSON.parse(await readFile(u, 'utf8')) : null;
}
const save = (name, obj) => writeFile(new URL(name, DIR), JSON.stringify(obj));

async function main() {
  await mkdir(DIR, { recursive: true });
  const today = new Date().toISOString().slice(0, 10);

  // priebeh z prerušeného behu (platí 24 h)
  let prog = existsSync(PROGRESS) ? JSON.parse(await readFile(PROGRESS, 'utf8')) : null;
  if (prog && Date.now() - prog.started > 24 * 3600e3) prog = null;
  prog ||= { started: Date.now(), attrs: {} };
  const saveProg = () => writeFile(PROGRESS, JSON.stringify(prog));

  log('Parcely C …');
  const C = slim(await getJSON(wfs('cp', 'cp:CP.CadastralParcel')), 'C');
  await sleep(MIN_PAUSE_MS * 2);
  log('Parcely E …');
  const E = slim(await getJSON(wfs('cp_uo', 'cp_uo:CP.CadastralParcelUO')), 'E');
  await sleep(MIN_PAUSE_MS * 2);
  log('Hranica k.ú. …');
  const kuRaw = await getJSON('https://inspirews.skgeodesy.sk/geoserver/cp/ows?service=WFS&version=2.0.0&request=GetFeature' +
    '&typeNames=cp:CP.CadastralZoning&outputFormat=application/json&srsName=EPSG:4326&count=1&CQL_FILTER=' +
    encodeURIComponent(`nationalCadastalZoningReference LIKE '${KU}%'`));
  const KUfc = { type: 'FeatureCollection', features: kuRaw.features.map(f => ({ type: 'Feature', properties: { name: f.properties.label }, geometry: { type: f.geometry.type, coordinates: round(f.geometry.coordinates) } })) };

  log('Cesty (OpenStreetMap) …');
  let roads = await readOld('roads.json');
  try {
    const q = '[out:json][timeout:25];way["highway"](48.805,22.320,48.844,22.388);out geom;';
    const j = await getJSON('https://overpass-api.de/api/interpreter', { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }, 2);
    roads = { type: 'FeatureCollection', features: j.elements.filter(e => e.geometry).map(e => ({ type: 'Feature', properties: { hw: e.tags.highway }, geometry: { type: 'LineString', coordinates: e.geometry.map(p => [Math.round(p.lon * 1e6) / 1e6, Math.round(p.lat * 1e6) / 1e6]) } })) };
  } catch (e) { log('cesty sa nepodarilo obnoviť, ostávajú staré'); }

  // Atribúty parciel C – veľmi pomaly, po jednej, rozložené na celú noc.
  const todo = C.features.filter(f => !prog.attrs[f.properties.l]);
  const pause = Math.max(MIN_PAUSE_MS, Math.round(TARGET_HOURS * 3600e3 / Math.max(1, todo.length)));
  log(`Druh pozemku a LV: ${todo.length} parciel, 1 dopyt každých ${Math.round(pause / 1000)} s (~${(todo.length * pause / 3600e3).toFixed(1)} h)`);
  let inRow = 0;
  for (const [i, f] of todo.entries()) {
    const [x, y] = f.properties.p;
    try {
      const j = await getJSON(IDENTIFY + encodeURIComponent(JSON.stringify({ x, y })), {}, 1);
      const rs = (j.results || []).map(r => r.attributes);
      const a = rs.find(r => r.PARCEL_NUMBER_LABEL == f.properties.l) || rs[0] || {};
      prog.attrs[f.properties.l] = { d: +a.NATURE_OF_LAND_USE_ID || 0, z: a.PLOT_LOCALIZATION_ID == 1 ? 1 : 0, lv: a.FOLIO_ID || null };
      inRow = 0;
      if (i % 10 === 0) await saveProg();
    } catch {
      inRow++;
      await saveProg();
      if (inRow >= MAX_ERRORS_IN_ROW) { log('Server neodpovedá, končím a pokračujem pri ďalšom behu.'); process.exit(2); }
      await sleep(ERROR_PAUSE_MS);
    }
    if (i % 50 === 0) log(`  ${i}/${todo.length}`);
    await sleep(pause);
  }
  await saveProg();
  const attrs = prog.attrs;
  const errs = C.features.filter(f => !attrs[f.properties.l]).length;
  if (errs > C.features.length * 0.05) throw new Error(`Chýba ${errs} parciel, dáta neukladám.`);

  // Porovnanie s predchádzajúcim dňom
  const oldC = await readOld('parcels-c.json'), oldE = await readOld('parcels-e.json'), oldA = await readOld('attrs.json');
  const changes = (await readOld('changes.json')) || [];
  const fresh = [];
  if (oldC && oldA) {
    const idx = fc => new Map(fc.features.map(f => [f.properties.l, f.properties]));
    const [oc, nc, oe, ne] = [idx(oldC), idx(C), idx(oldE || { features: [] }), idx(E)];
    for (const [l, p] of nc) {
      const o = oc.get(l);
      if (!o) { fresh.push({ t: 'new', r: 'C', l, to: p.a }); continue; }
      if (o.a !== p.a) fresh.push({ t: 'area', r: 'C', l, from: o.a, to: p.a });
      const a0 = oldA[l], a1 = attrs[l];
      if (a0 && a1 && a0.lv && a1.lv && a0.lv !== a1.lv) fresh.push({ t: 'lv', r: 'C', l });
      if (a0 && a1 && a0.d && a1.d && a0.d !== a1.d) fresh.push({ t: 'druh', r: 'C', l, from: a0.d, to: a1.d });
    }
    for (const l of oc.keys()) if (!nc.has(l)) fresh.push({ t: 'gone', r: 'C', l });
    if (oldE) {
      for (const [l, p] of ne) { const o = oe.get(l); if (!o) fresh.push({ t: 'new', r: 'E', l, to: p.a }); else if (o.a !== p.a) fresh.push({ t: 'area', r: 'E', l, from: o.a, to: p.a }); }
      for (const l of oe.keys()) if (!ne.has(l)) fresh.push({ t: 'gone', r: 'E', l });
    }
    // ochrana pred falošným poplachom (napr. výpadok služby)
    if (fresh.length > 300) throw new Error(`Podozrivo veľa zmien (${fresh.length}), dáta neukladám.`);
  }
  const all = [...fresh.map(c => ({ ...c, date: today })), ...changes].slice(0, 1000);

  // LV ID sa nezobrazuje, slúži len na porovnanie
  await save('parcels-c.json', C);
  await save('parcels-e.json', E);
  await save('ku.json', KUfc);
  if (roads) await save('roads.json', roads);
  await save('attrs.json', attrs);
  await save('changes.json', all);
  await save('meta.json', { updated: new Date().toISOString(), c: C.features.length, e: E.features.length, newChanges: fresh.length, firstRun: !oldC });
  await writeFile(PROGRESS, '{}');
  log(`Hotovo. C=${C.features.length} E=${E.features.length} nových zmien=${fresh.length} chyby=${errs}`);
}

main().catch(e => { console.error(e); process.exit(1); });
