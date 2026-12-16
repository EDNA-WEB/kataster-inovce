/* Kataster Inovce · Developed by Matúš Bereš */
(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const KU = '821284', BOUNDS = [22.3235, 48.8075, 22.385, 48.841];
const mobile = () => innerWidth <= 760;

/* ---------- ikony ---------- */
const IC = {
  layers:'<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  bell:'<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 21h4"/>',star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9L12 3Z"/>',
  share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',nav:'<path d="m12 2 7 19-7-4-7 4 7-19Z"/>',loc:'<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  ruler:'<path d="M3 17 17 3l4 4L7 21z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>',ext:'<path d="M14 3h7v7M10 14 21 3M21 14v7H3V3h7"/>',edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z"/>',
  img:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',grid:'<path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18"/>',
  dash:'<path d="M3 12h3M10 12h4M18 12h3"/>',bound:'<path d="M4 6 9 3l7 3 4 5-3 8-8 2-5-6Z"/>',tag:'<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',road:'<path d="M4 20 10 4M20 20 14 4M12 6v2M12 11v2M12 16v2"/>',trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
  swap:'<path d="M7 7h13l-3-3M17 17H4l3 3"/>',split:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',sq:'<rect x="4" y="4" width="16" height="16" rx="2"/>',
  obchod:'<circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M3 4h2l2.4 11h10.2L20 8H6.2"/>',urad:'<path d="M3 21h18M5 21V10l7-5 7 5v11M9.5 21v-5h5v5"/>',kostol:'<path d="M12 2v6M9.5 4.5h5M6 21v-9l6-4 6 4v9M3 21h18M10.2 21v-3.5a1.8 1.8 0 0 1 3.6 0V21"/>',cintorin:'<path d="M7.5 21V9.5a4.5 4.5 0 0 1 9 0V21M4 21h16M12 10v6M9.7 12.3h4.6"/>',ihrisko:'<circle cx="12" cy="12" r="8.5"/><path d="m12 7.5 3.8 2.8-1.4 4.4H9.6l-1.4-4.4z"/>',zastavka:'<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M8 17v3M16 17v3"/>',hasici:'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 2 1.3 3 2.5 3.5C12 9.5 11 6.5 12 3z"/>',kultura:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',posta:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',skola:'<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',krcma:'<path d="M5 8h11v9a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM16 10h2a2 2 0 0 1 0 4h-2M7.5 4v1.5M10.5 3v2.5M13.5 4v1.5"/>',ine:'<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',move:'<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',chev:'<path d="m15 6-6 6 6 6"/>',shield:'<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',print:'<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',file:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>'
};
const I = (n, s = 17, c = 'currentColor') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`;
$$('[data-ico]').forEach(e => e.insertAdjacentHTML('afterbegin', I(e.dataset.ico, +(e.dataset.s || 17), e.dataset.c || 'currentColor')));
// popisy tlačidiel ako moderné bublinky
$$('.rail [title], .ctl .b[title]').forEach(e => { e.dataset.tip = e.title; e.removeAttribute('title'); });

/* ---------- pomocné ---------- */
const DR = {7:['Lesný pozemok','#2f8f5f'],6:['Trvalý trávny porast','#5fb87a'],9:['Zastavaná plocha a nádvorie','#ef7b5b'],1:['Orná pôda','#e3b341'],10:['Ostatná plocha','#8b97a3'],4:['Záhrada','#a3d977'],8:['Vodná plocha','#3ea6f0'],2:['Chmeľnica','#b5c95a'],3:['Vinica','#9b6bd6'],5:['Ovocný sad','#c4e06a']};
const nf = (x, d = 0) => (+x).toLocaleString('sk-SK', { maximumFractionDigits: d, minimumFractionDigits: d });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const key = (r, l) => `${r} ${l}`;
const toast = (t, ms = 2200) => { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(e._t); e._t = setTimeout(() => e.hidden = true, ms); };
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { toast('Uloženie sa nepodarilo'); } }
};
let notes = {}, stars = store.get('ki-stars', []), watchMode = store.get('ki-watch', 'all');
const localNotes = () => store.get('ki-notes', {});
const api = async (p, method = 'GET', body) => {
  const r = await fetch('/api/' + p, { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-KI': '1' }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || 'Server je nedostupný.'), { status: r.status });
  return j;
};
const isMember = () => S.user && (S.user.role === 'reader' || S.user.role === 'admin');
const isAdmin = () => S.user?.role === 'admin';
const ROLE = { admin: 'Správca', reader: 'Čítanie', pending: 'Čaká na schválenie', blocked: 'Zablokovaný', rejected: 'Zamietnutý' };
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ring = g => g.type === 'Polygon' ? g.coordinates[0] : g.coordinates[0][0];
const pip = (pt, r) => { let ins = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if (((yi > pt[1]) !== (yj > pt[1])) && (pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi)) ins = !ins; } return ins; };
const K = lat => ({ kx: 111320 * Math.cos(lat * Math.PI / 180), ky: 110540 });
const perim = r => { const { kx, ky } = K(r[0][1]); let p = 0; for (let i = 1; i < r.length; i++) p += Math.hypot((r[i][0] - r[i - 1][0]) * kx, (r[i][1] - r[i - 1][1]) * ky); return p; };
const areaM = r => { const { kx, ky } = K(r[0][1]); let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] * kx) * (r[i][1] * ky) - (r[i][0] * kx) * (r[j][1] * ky); return Math.abs(a / 2); };
proj4.defs('SJTSK', '+proj=krovak +lat_0=49.5 +lon_0=24.8333333333333 +alpha=30.2881397527778 +k=0.9999 +x_0=0 +y_0=0 +ellps=bessel +towgs84=485.021,169.465,483.839,7.786342,4.397554,4.102655,0 +units=m +no_defs');
const sj = (lon, lat) => { const p = proj4('WGS84', 'SJTSK', [lon, lat]); return `${nf(-p[1], 2)}  ${nf(-p[0], 2)}`; };

/* ---------- dáta ---------- */
const get = async n => { const r = await fetch('data/' + n, { cache: 'no-cache' }); if (!r.ok) throw new Error(n); return r.json(); };
const S = { off: new Set(), layers: { c: true, e: true, roads: true, ku: true, lab: true }, sel: null, hov: null, meas: null };

async function boot() {
  let C, E, A, KUfc, R, CH, M, AD;
  try {
    [C, E, A, KUfc] = await Promise.all([get('parcels-c.json'), get('parcels-e.json'), get('attrs.json'), get('ku.json')]);
    [R, CH, M, AD] = await Promise.all([get('roads.json').catch(() => ({ type: 'FeatureCollection', features: [] })), get('changes.json').catch(() => []), get('meta.json').catch(() => ({})), get('adresy.json').catch(() => [])]);
  } catch (e) {
    $('#ld').innerHTML = '<span>Dáta katastra sa ešte pripravujú.<br>Prvé pomalé stiahnutie trvá asi 20 minút – skús to neskôr.</span>';
    return;
  }
  C.features.forEach((f, i) => { f.id = i; const a = A[f.properties.l] || {}; f.properties.d = a.d || 0; f.properties.z = a.z || 0; });
  E.features.forEach((f, i) => { f.id = i; });
  Object.assign(S, { C, E, A, KU: KUfc, R, CH, M });
  S.byC = new Map(C.features.map(f => [f.properties.l, f]));
  S.AD = AD; S.adrByC = new Map(); AD.forEach(x => { if (x.c) S.adrByC.set(x.c, [...(S.adrByC.get(x.c) || []), x.s]); }); S.byE = new Map(E.features.map(f => [f.properties.l, f]));
  $('#upd').textContent = M.updated ? new Date(M.updated).toLocaleDateString('sk-SK') : '—';
  initMap();
}

/* ---------- mapa ---------- */
let map;
const tiles = s => [`https://zbgis.skgeodesy.sk/zbgis/rest/services/${s}/MapServer/tile/{z}/{y}/{x}`];
function initMap() {
  const holes = S.KU.features.flatMap(f => (f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [f.geometry.coordinates]).map(p => p[0]));
  const mask = { type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[-180,-85],[180,-85],[180,85],[-180,85],[-180,-85]], ...holes] } };
  map = window.KI_MAP = new maplibregl.Map({
    container: 'map', attributionControl: false, maxZoom: 20.5, minZoom: 11, maxPitch: 75, dragRotate: true, pitchWithRotate: false,
    style: { version: 8, glyphs: 'https://fonts.openmaptiles.org/{fontstack}/{range}.pbf',
      sources: {
        // šetrne k serveru ZBGIS: dlaždice len pre okolie Inoviec, nad zoom 19 sa len zväčšujú
        orto: { type: 'raster', tiles: tiles('Ortofoto'), tileSize: 256, maxzoom: 19, bounds: [BOUNDS[0] - 0.02, BOUNDS[1] - 0.015, BOUNDS[2] + 0.02, BOUNDS[3] + 0.015] },
        mapa: { type: 'raster', tiles: tiles('ZBGIS'), tileSize: 256, maxzoom: 19, bounds: [BOUNDS[0] - 0.02, BOUNDS[1] - 0.015, BOUNDS[2] + 0.02, BOUNDS[3] + 0.015] },
        c: { type: 'geojson', data: S.C }, e: { type: 'geojson', data: S.E }, ku: { type: 'geojson', data: S.KU },
        dem: { type: 'raster-dem', tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], encoding: 'terrarium', tileSize: 256, maxzoom: 15 },
        mask: { type: 'geojson', data: mask }, roads: { type: 'geojson', data: S.R }, meas: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } }
      },
      layers: [
        { id: 'bg', type: 'background', paint: { 'background-color': '#07090c' } },
        { id: 'orto', type: 'raster', source: 'orto', paint: { 'raster-saturation': -0.78, 'raster-brightness-max': 0.4, 'raster-contrast': 0.12 } },
        { id: 'mapa', type: 'raster', source: 'mapa', layout: { visibility: 'none' }, paint: { 'raster-saturation': -0.9, 'raster-brightness-max': 0.35, 'raster-contrast': 0.2 } }
      ] },
    bounds: BOUNDS, fitBoundsOptions: { padding: pad() }
  });
  const col = S.COL = ['match', ['get', 'd']]; for (const k in DR) col.push(+k, DR[k][1]); col.push('#8b97a3');
  const hov = ['boolean', ['feature-state', 'hov'], false], sel = ['boolean', ['feature-state', 'sel'], false];
  const main = ['in', ['get', 'hw'], ['literal', ['secondary', 'tertiary', 'primary', 'trunk']]], loc = ['in', ['get', 'hw'], ['literal', ['residential', 'unclassified', 'service', 'living_street']]];
  const rz = (a1, a2, b1, b2) => ['interpolate', ['linear'], ['zoom'], 12, ['case', main, a1, b1], 18, ['case', main, a2, b2]];
  const rcol = ['match', ['get', 'hw'], ['secondary', 'tertiary', 'primary', 'trunk'], '#facc15', ['residential', 'unclassified', 'service', 'living_street'], '#4ade80', '#22c55e'];
  map.on('load', () => {
    const add = l => map.addLayer(l);
    add({ id: 'cfill', type: 'fill', source: 'c', paint: { 'fill-color': col, 'fill-opacity': ['case', sel, 0.32, hov, 0.28, 0.13] } });
    add({ id: 'admline', type: 'line', source: 'c', layout: { visibility: 'none' }, paint: { 'line-color': ['case', ['boolean', ['feature-state', 'own'], false], '#4ade80', '#f87171'], 'line-width': ['interpolate', ['linear'], ['zoom'], 13, .6, 17, 1.6], 'line-opacity': .9 } });
    add({ id: 'efill', type: 'fill', source: 'e', minzoom: 15, paint: { 'fill-color': '#fb923c', 'fill-opacity': ['case', sel, 0.22, 0] } });
    add({ id: 'cline', type: 'line', source: 'c', paint: { 'line-color': ['case', hov, '#fde68a', '#e2e8f0'], 'line-opacity': ['interpolate', ['linear'], ['zoom'], 13, .45, 16, .9], 'line-width': ['interpolate', ['linear'], ['zoom'], 13, ['case', hov, 2, .5], 16, ['case', hov, 2.6, 1.1], 18, ['case', hov, 3, 1.7]] } });
    add({ id: 'eline', type: 'line', source: 'e', minzoom: 15, paint: { 'line-color': ['case', hov, '#fed7aa', '#fb923c'], 'line-opacity': ['interpolate', ['linear'], ['zoom'], 15, 0, 16, .6], 'line-width': ['case', hov, 2.2, .9], 'line-dasharray': [3, 2] } });
    add({ id: 'rtrack', type: 'line', source: 'roads', filter: ['==', ['get', 'hw'], 'track'], layout: { 'line-cap': 'round' }, paint: { 'line-color': '#22c55e', 'line-opacity': .55, 'line-width': ['interpolate', ['linear'], ['zoom'], 12, .6, 18, 2], 'line-dasharray': [2, 1.5] } });
    add({ id: 'rglow', type: 'line', source: 'roads', filter: ['any', main, loc], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': rcol, 'line-width': rz(5, 22, 3, 14), 'line-blur': rz(4, 14, 3, 10), 'line-opacity': .5 } });
    add({ id: 'rcore', type: 'line', source: 'roads', filter: ['any', main, loc], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': rcol, 'line-width': rz(1.6, 5, 1, 3.2), 'line-opacity': .95 } });
    add({ id: 'mask', type: 'fill', source: 'mask', paint: { 'fill-color': '#05070a', 'fill-opacity': 0.62 } });
    add({ id: 'kuglow', type: 'line', source: 'ku', paint: { 'line-color': '#2dd4bf', 'line-width': 10, 'line-blur': 8, 'line-opacity': .45 } });
    add({ id: 'kuline', type: 'line', source: 'ku', paint: { 'line-color': '#5eead4', 'line-width': 1.6 } });
    map.addSource('ownhl', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    add({ id: 'ownfill', type: 'fill', source: 'ownhl', paint: { 'fill-color': ['get', 'col'], 'fill-opacity': 0.42 } });
    add({ id: 'ownline', type: 'line', source: 'ownhl', paint: { 'line-color': ['get', 'col'], 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 1.2, 17, 2.6] } });
    for (const id of ['spot', 'segs', 'verts', 'plab']) map.addSource(id, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    add({ id: 'spot', type: 'fill', source: 'spot', paint: { 'fill-color': '#04060a', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 14, 0.35, 17, 0.6] } });
    for (const s of ['c', 'e']) {
      add({ id: s + 'selglow', type: 'line', source: s, paint: { 'line-color': '#f0abfc', 'line-width': 14, 'line-blur': 9, 'line-opacity': ['case', sel, .85, 0] } });
      add({ id: s + 'selline', type: 'line', source: s, paint: { 'line-color': '#e879f9', 'line-width': 3, 'line-opacity': ['case', sel, 1, 0] } });
    }
    map.addSource('adr', { type: 'geojson', data: { type: 'FeatureCollection', features: (S.AD || []).map(x => ({ type: 'Feature', properties: { s: x.s }, geometry: { type: 'Point', coordinates: [x.x, x.y] } })) } });
    add({ id: 'adrdot', type: 'circle', source: 'adr', minzoom: 15.5, paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 15.5, 7, 18, 11], 'circle-color': '#111827', 'circle-stroke-color': '#facc15', 'circle-stroke-width': 1.6, 'circle-opacity': ['interpolate', ['linear'], ['zoom'], 15.5, 0, 15.9, 1], 'circle-stroke-opacity': ['interpolate', ['linear'], ['zoom'], 15.5, 0, 15.9, 1] } });
    add({ id: 'adrlab', type: 'symbol', source: 'adr', minzoom: 15.5, layout: { 'text-field': ['get', 's'], 'text-font': ['Open Sans Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 15.5, 8, 18, 11], 'text-allow-overlap': true }, paint: { 'text-color': '#fde68a', 'text-opacity': ['interpolate', ['linear'], ['zoom'], 15.5, 0, 15.9, 1] } });
    add({ id: 'verts', type: 'circle', source: 'verts', minzoom: 15.5, paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 15.5, 2.2, 18, 3.8], 'circle-color': '#ffffff', 'circle-stroke-color': '#c026d3', 'circle-stroke-width': 2 } });
    add({ id: 'segs', type: 'symbol', source: 'segs', minzoom: 16, layout: { 'symbol-placement': 'line-center', 'text-field': ['get', 't'], 'text-font': ['Open Sans Semibold'], 'text-size': 12, 'text-offset': [0, -0.9], 'text-keep-upright': true }, paint: { 'text-color': '#fae8ff', 'text-halo-color': 'rgba(59,7,100,.92)', 'text-halo-width': 3 } });
    add({ id: 'plab', type: 'symbol', source: 'plab', minzoom: 15, layout: { 'text-field': ['get', 't'], 'text-font': ['Open Sans Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 15, 12, 18, 15], 'text-line-height': 1.25, 'text-allow-overlap': true }, paint: { 'text-color': '#ffffff', 'text-halo-color': 'rgba(134,25,143,.95)', 'text-halo-width': 4 } });
    map.addSource('vill', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [22.3568, 48.8236] } } });
    add({ id: 'vill', type: 'symbol', source: 'vill', maxzoom: 15.3, layout: { 'text-field': 'INOVCE', 'text-font': ['Open Sans Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 11, 15, 15, 30], 'text-letter-spacing': 0.6, 'text-offset': [0, -2.2], 'text-allow-overlap': true, 'text-ignore-placement': true },
      paint: { 'text-color': '#ecfeff', 'text-halo-color': 'rgba(45,212,191,.55)', 'text-halo-width': 2, 'text-halo-blur': 2, 'text-opacity': ['interpolate', ['linear'], ['zoom'], 13.4, 0.95, 15.2, 0] } });
    add({ id: 'clab', type: 'symbol', source: 'c', minzoom: 15.5, layout: { 'text-field': ['get', 'l'], 'text-font': ['Open Sans Semibold'], 'text-size': 11.5 }, paint: { 'text-color': '#f0f6fc', 'text-halo-color': 'rgba(5,7,10,.85)', 'text-halo-width': 1.5 } });
    add({ id: 'elab', type: 'symbol', source: 'e', minzoom: 17, layout: { 'text-field': ['concat', 'E ', ['get', 'l']], 'text-font': ['Open Sans Semibold'], 'text-size': 10.5, 'text-offset': [0, 1.25] }, paint: { 'text-color': '#fdba74', 'text-halo-color': 'rgba(5,7,10,.9)', 'text-halo-width': 1.4 } });
    add({ id: 'measfill', type: 'fill', source: 'meas', filter: ['==', '$type', 'Polygon'], paint: { 'fill-color': '#e879f9', 'fill-opacity': .15 } });
    add({ id: 'measline', type: 'line', source: 'meas', filter: ['!=', '$type', 'Point'], paint: { 'line-color': '#e879f9', 'line-width': 2, 'line-dasharray': [2, 1] } });
    add({ id: 'measpt', type: 'circle', source: 'meas', filter: ['==', '$type', 'Point'], paint: { 'circle-radius': 4.5, 'circle-color': '#07090c', 'circle-stroke-color': '#e879f9', 'circle-stroke-width': 2 } });
    const ld = $('#ld'); ld.style.opacity = 0; setTimeout(() => ld.remove(), 400);
    S.ready = true; placesInit(); fromHash(); loadUser();
  });
  map.on('move', () => upd(map.getCenter()));
  map.on('mousemove', e => upd(e.lngLat));
  map.once('idle', () => upd(map.getCenter()));
  map.on('mousemove', e => { if (S.meas) return; const f = hit(e.point); setHov(f, e.point); });
  map.on('mouseout', () => setHov(null));
  map.on('click', e => {
    if (S.meas) return measAdd(e.lngLat);
    if (S.plMode) return placeMapClick(e.lngLat);
    const pf = map.getLayer('poi') && map.queryRenderedFeatures([[e.point.x - 4, e.point.y - 4], [e.point.x + 4, e.point.y + 4]], { layers: ['poi'] })[0];
    if (pf) return placePopup(+pf.properties.id);
    const f = hit(e.point);
    if (f) select(f.source === 'c' ? 'C' : 'E', f.properties.l, false); else if (mobile()) { closeInsp(); document.body.classList.remove('panel'); }
  });
  map.on('rotate', () => { $('#north svg').style.transform = `rotate(${-map.getBearing()}deg)`; });
  buildUI();
}
const pad = () => mobile() ? { left: 20, right: 20, top: 120, bottom: 40 } : { left: 420, right: 40, top: 80, bottom: 70 };
function hit(pt) {
  const box = [[pt.x - 2, pt.y - 2], [pt.x + 2, pt.y + 2]];
  const layers = [S.layers.c && 'cfill', S.layers.e && map.getZoom() >= 15 && 'efill'].filter(Boolean);
  const fs = map.queryRenderedFeatures(box, { layers });
  // pri zapnutých oboch vrstvách má prednosť C, E len ak C nie je
  return fs.find(f => f.source === 'c') || fs.find(f => f.source === 'e') || null;
}
function setHov(f, pt) {
  const tip = $('#tip');
  if (S.hov) map.setFeatureState(S.hov, { hov: false });
  if (!f) { S.hov = null; tip.style.display = 'none'; map.getCanvas().style.cursor = S.meas ? 'crosshair' : ''; return; }
  S.hov = { source: f.source, id: f.id }; map.setFeatureState(S.hov, { hov: true }); map.getCanvas().style.cursor = 'pointer';
  if (mobile()) return;
  const p = f.properties, d = f.source === 'c' ? (DR[p.d] || ['—', '#888']) : ['Register E', '#fb923c'];
  tip.innerHTML = `<span class="mono" style="font-weight:600">${f.source === 'c' ? 'C' : 'E'} ${esc(p.l)}</span> <span style="color:#8b949e">·</span> <span style="color:${d[1]}">●</span> ${d[0]} <span style="color:#8b949e">·</span> <span class="mono">${p.a ? nf(p.a) + ' m²' : '—'}</span>`;
  tip.style.display = 'block';
  const w = tip.offsetWidth, x = pt.x + 14 + w > innerWidth - (document.body.classList.contains('has-insp') ? 380 : 20) ? pt.x - w - 14 : pt.x + 14;
  tip.style.left = x + 'px'; tip.style.top = pt.y + 14 + 'px';
}
function upd(ll) {
  $('#sj').textContent = sj(ll.lng, ll.lat); $('#wg').textContent = `${ll.lat.toFixed(6)}° ${ll.lng.toFixed(6)}°`; $('#zm').textContent = map.getZoom().toFixed(1);
  const mpp = 156543.03 * Math.cos(map.getCenter().lat * Math.PI / 180) / 2 ** map.getZoom();
  const m = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find(n => n / mpp >= 60) || 5000;
  $('#sc').innerHTML = `<span style="display:inline-block;width:${Math.round(m / mpp)}px;height:6px;border:1.5px solid #8b949e;border-top:0"></span><b>${m >= 1000 ? m / 1000 + ' km' : m + ' m'}</b>`;
}

/* ---------- 3D ---------- */
function set3d(on) {
  S.t3d = on; $('#t3d').classList.toggle('on', on); $('#demattr').hidden = !on;
  if (on) {
    if (!map.getLayer('hills')) map.addLayer({ id: 'hills', type: 'hillshade', source: 'dem', paint: { 'hillshade-exaggeration': 0.35, 'hillshade-shadow-color': '#000000', 'hillshade-highlight-color': 'rgba(255,255,255,.08)', 'hillshade-accent-color': '#0b1a14' } }, 'cfill');
    map.setTerrain({ source: 'dem', exaggeration: 1.3 });
    try { map.setSky({ 'sky-color': '#0b1220', 'horizon-color': '#132033', 'fog-color': '#07090c', 'sky-horizon-blend': 0.6, 'horizon-fog-blend': 0.5, 'fog-ground-blend': 0.4 }); } catch {}
    const z = map.getZoom(), c = z < 13.8 ? [22.3568, 48.8232] : map.getCenter();
    map.easeTo({ center: c, zoom: Math.min(Math.max(z, 14.6), 16.2), pitch: 60, bearing: map.getBearing() || -25, duration: 1400 });
    map.once('idle', () => { if (!S.t3d) return; const pt = map.project(c), cv = map.getCanvas();
      map.panBy([pt.x - cv.clientWidth / 2, pt.y - cv.clientHeight / 2], { duration: 700 }); });
  } else {
    map.setTerrain(null); if (map.getLayer('hills')) map.removeLayer('hills');
    map.easeTo({ pitch: 0, bearing: 0, duration: 900 });
  }
}

/* ---------- UI ---------- */
function buildUI() {
  $$('.rail [data-tab]').forEach(b => b.onclick = () => { if (b.dataset.tab === S.tab && !document.body.classList.contains('lcol')) return collapse(true); collapse(false); tab(b.dataset.tab); });
  $$('#base span').forEach(s => s.onclick = () => base(s.dataset.b));
  $('#zin').onclick = () => map.zoomIn(); $('#zout').onclick = () => map.zoomOut();
  $('#north').onclick = () => map.easeTo({ bearing: 0, pitch: S.t3d ? 60 : 0 });
  $('#t3d').onclick = () => set3d(!S.t3d);
  $('#fit').onclick = () => map.fitBounds(BOUNDS, { padding: pad() });
  $('#admbtn').onclick = () => admMode(!S.admMode);
  $('#prt').onclick = () => S.prt ? prtStop() : prtStart();
  $('#geo').onclick = geo; $('#meas').onclick = () => S.meas ? measStop() : measStart();
  initSearch();
  // mobilné čipy
  $('#chips').innerHTML = [['p', 'Prehľad', I('layers', 14)], ['roads', 'Cesty', '<span style="width:8px;height:8px;border-radius:50%;background:#facc15"></span>'], ['e', 'Parcely E', '<span style="width:8px;height:8px;border-radius:2px;border:1.5px dashed #fb923c"></span>'], ['z', 'Zmeny', ''], ['m', 'Moje', I('star', 13)], ['o', 'Vlastníci', I('users', 13)], ['u', 'Účet', I('user', 13)]]
    .map(([k, t, i]) => `<span class="chp gl${(k === 'roads' || k === 'e') ? ' on' : ''}" data-k="${k}">${i}${t}${k === 'z' ? ` <span class="cz" style="background:#f97316;color:#fff;border-radius:999px;font-size:10px;padding:0 6px">${recentCount()}</span>` : ''}</span>`).join('');
  $$('#chips .chp').forEach(c => c.onclick = () => {
    const k = c.dataset.k;
    if (k === 'roads' || k === 'e') { toggleLayer(k); c.classList.toggle('on', S.layers[k]); return; }
    closeInsp(); tab(k); document.body.classList.add('panel');
  });
  addEventListener('keydown', e => {
    if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') { e.preventDefault(); $('#q').focus(); }
    if (e.key === 'Escape') { if (S.plMode) { placeMode(null); toast('Zrušené'); } else if (S.prt) prtStop(); else if (S.meas) measStop(); else closeInsp(); }
  });
  addEventListener('hashchange', fromHash);
  addEventListener('resize', () => map.resize());
  refreshBadges();
  tab('p');
}
const myChanges = () => (S.CH || []).filter(c => watchMode === 'all' || stars.includes(key(c.r, c.l)));
const recentCount = () => myChanges().filter(c => (Date.now() - new Date(c.date)) < 7 * 864e5).length;
function refreshBadges() { $('#dotz').hidden = !recentCount(); const cz = $('#chips .cz'); if (cz) cz.textContent = recentCount(); }
async function setWatchMode(m) {
  watchMode = m; store.set('ki-watch', m);
  if (S.user) { try { const j = await api('watch', 'POST', { action: 'mode', mode: m }); watchMode = j.mode; } catch (e) { toast(e.message, 3500); } }
  refreshBadges(); if (S.tab === 'z' || S.tab === 'u') tab(S.tab);
  toast(m === 'all' ? 'Sleduješ zmeny na všetkých parcelách' : `Sleduješ len vybrané parcely (${stars.length})`);
}
async function toggleStar(k) {
  const on = !stars.includes(k);
  stars = on ? [...stars, k] : stars.filter(x => x !== k); store.set('ki-stars', stars);
  if (S.user) { try { const j = await api('watch', 'POST', { action: on ? 'add' : 'remove', k }); stars = j.keys; store.set('ki-stars', stars); } catch (e) { toast(e.message, 3500); } }
  refreshBadges(); return on;
}
const watchSeg = () => `<div class="wseg"><span data-w="all" class="${watchMode === 'all' ? 'on' : ''}">${I('layers', 14)}Všetky parcely</span><span data-w="some" class="${watchMode === 'some' ? 'on' : ''}">${I('star', 14)}Len vybrané <b class="mono">${stars.length}</b></span></div>`;
const bindWatchSeg = () => $$('#left .wseg span').forEach(s => s.onclick = () => s.dataset.w !== watchMode && setWatchMode(s.dataset.w));

/* ---------- herný vzhľad „Hra“ ---------- */
const GTA_DR = { 7: '#5d8a5c', 6: '#8fb27e', 4: '#a9c88c', 1: '#cbbd8c', 9: '#b4b8ba', 8: '#86ab8c', 10: '#9eac9f' };
const GTA = {
  bg: ['bg', 'background-color', '#2f3a33'],
  cfill: [['fill-color', ['match', ['get', 'd'], ...Object.entries(GTA_DR).flatMap(([k, v]) => [+k, v]), '#9eac9f']], ['fill-opacity', ['case', ['boolean', ['feature-state', 'sel'], false], 1, ['boolean', ['feature-state', 'hov'], false], .86, 1]]],
  cline: [['line-color', ['case', ['boolean', ['feature-state', 'hov'], false], '#fde68a', '#ffffff']], ['line-opacity', ['interpolate', ['linear'], ['zoom'], 13, .18, 16, .5]]],
  rglow: [['line-color', '#ffffff'], ['line-blur', 0], ['line-opacity', 1], ['line-width', ['interpolate', ['exponential', 1.6], ['zoom'], 12, 2.2, 15, 5, 18, 18]]],
  rcore: [['line-color', ['case', ['match', ['get', 'hw'], ['primary', 'secondary', 'tertiary', 'trunk'], true, false], '#f3e7b6', '#d9dde2']], ['line-width', ['interpolate', ['exponential', 1.6], ['zoom'], 12, 1.2, 15, 3.4, 18, 14]]],
  rtrack: [['line-color', '#efe8cf'], ['line-opacity', .9]],
  mask: [['fill-color', '#2f3a33'], ['fill-opacity', .88]],
  kuglow: [['line-opacity', 0]], kuline: [['line-color', '#f8fafc'], ['line-width', 2.4]],
  clab: [['text-color', '#ffffff'], ['text-halo-color', 'rgba(31,41,55,.85)'], ['text-halo-width', 1.6]],
  vill: [['text-opacity', 0]]
};
function gtaMode(on) {
  if (!!S.gta === on) return; S.gta = on;
  S.gtaSaved ||= {};
  for (const [id, props] of Object.entries(GTA)) {
    if (id === 'bg') { const [lid, p, v] = props; if (on) S.gtaSaved.bg ??= map.getPaintProperty(lid, p); map.setPaintProperty(lid, p, on ? v : S.gtaSaved.bg); continue; }
    if (!map.getLayer(id)) continue;
    for (const [p, v] of props) { const k = id + '|' + p; if (on) { if (!(k in S.gtaSaved)) S.gtaSaved[k] = map.getPaintProperty(id, p) ?? null; map.setPaintProperty(id, p, v); } else map.setPaintProperty(id, p, S.gtaSaved[k] ?? undefined); }
  }
  if (map.getLayer('poi')) map.setLayoutProperty('poi', 'icon-image', ['concat', on ? 'poig-' : 'poi-', ['get', 'cat']]);
  if (on && !S.gtaLab) { const el = document.createElement('div'); el.innerHTML = '<div class="gtalab">INOVCE</div>'; S.gtaLab = new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, -30] }).setLngLat([22.3568, 48.8236]); map.on('move', gtaLabFade); }
  if (on) { S.gtaLab.addTo(map); gtaLabFade(); } else S.gtaLab?.remove();
}
function gtaLabFade() { if (!S.gtaLab) return; const z = map.getZoom(), o = z < 13.4 ? 1 : z > 15.2 ? 0 : 1 - (z - 13.4) / 1.8; const el = S.gtaLab.getElement().firstChild; el.style.opacity = o; el.style.fontSize = (34 + Math.min(Math.max(z - 12, 0), 3) * 6) + 'px'; }

function base(b) {
  if (!S.ready) return;
  $$('#base span').forEach(s => s.classList.toggle('on', s.dataset.b === b));
  gtaMode(b === 'hra');
  map.setLayoutProperty('orto', 'visibility', b === 'orto' ? 'visible' : 'none');
  map.setLayoutProperty('mapa', 'visibility', b === 'mapa' ? 'visible' : 'none');
}
function toggleLayer(k) {
  S.layers[k] = !S.layers[k]; const v = S.layers[k] ? 'visible' : 'none';
  const ids = { c: ['cfill', 'cline', 'clab', 'cselglow', 'cselline'], e: ['efill', 'eline', 'elab', 'eselglow', 'eselline'], roads: ['rtrack', 'rglow', 'rcore'], ku: ['kuglow', 'kuline', 'mask'], lab: ['clab', 'elab', 'adrdot', 'adrlab'], orto: ['orto'] }[k];
  ids.forEach(id => map.getLayer(id) && map.setLayoutProperty(id, 'visibility', v));
  $$(`[data-ly="${k}"] .tg`).forEach(t => t.classList.toggle('on', S.layers[k]));
}
function druhFilter() {
  const f = S.off.size ? ['!', ['in', ['get', 'd'], ['literal', [...S.off]]]] : null;
  ['cfill', 'cline', 'clab'].forEach(l => map.setFilter(l, f));
}

function collapse(on) { document.body.classList.toggle('lcol', on); $$('.rail [data-tab]').forEach(b => b.classList.toggle('on', !on && b.dataset.tab === S.tab)); }
const OCOL = ['#f472b6', '#38bdf8', '#facc15', '#a78bfa', '#fb923c', '#34d399', '#f87171', '#60a5fa', '#e879f9', '#a3e635'];
function ownerIndex() {
  const m = new Map();
  for (const [k, d] of Object.entries(notes)) for (const o of d.owners || []) {
    if (!o.name) continue; const id = norm(o.name).replace(/\s+/g, ' ').trim();
    const f = (k[0] === 'C' ? S.byC : S.byE).get(k.slice(2)); if (!f) continue;
    const e = m.get(id) || { id, name: o.name, items: [], area: 0, lv: new Set() };
    e.items.push({ k, f, share: o.share }); if (k[0] === 'C') e.area += f.properties.a || 0; if (d.lv) e.lv.add(d.lv); m.set(id, e);
  }
  return [...m.values()];
}
function ownHL() {
  const idx = new Map(ownerIndex().map(e => [e.id, e])), feats = [];
  (S.ownOn || []).forEach((id, i) => { const e = idx.get(id); if (e) for (const it of e.items) feats.push({ type: 'Feature', properties: { col: OCOL[i % OCOL.length] }, geometry: it.f.geometry }); });
  map.getSource('ownhl')?.setData({ type: 'FeatureCollection', features: feats });
}
function ownersTab(L) {
  S.ownOn ||= []; S.ownSort ||= 'area';
  const head = `<div class="ph">${I('users', 16, '#2dd4bf')}<h3>Vlastníci</h3><button class="pcol" title="Zbaliť panel">${I('chev', 15)}</button></div>`;
  if (!isMember()) { L.innerHTML = head + `<div class="lscroll"><div class="sec"><div class="empty">${I('users', 26, '#6e7681')}<b>Len pre schválených používateľov</b>Prihlás sa v záložke Účet.</div></div></div>`; $('#left .pcol').onclick = () => collapse(true); return; }
  const q = norm(S.ownQ || ''), all = ownerIndex();
  let list = all.filter(e => !q || norm(e.name).includes(q) || [...e.lv].some(v => v.includes(q)));
  list.sort(S.ownSort === 'name' ? (a, b) => a.name.localeCompare(b.name, 'sk') : S.ownSort === 'n' ? (a, b) => b.items.length - a.items.length || b.area - a.area : (a, b) => b.area - a.area);
  const on = id => S.ownOn.indexOf(id);
  L.innerHTML = head + `<div class="lscroll">
    <div class="sec"><div class="osrch">${I('search', 14)}<input id="oq" placeholder="Hľadať meno alebo LV" value="${esc(S.ownQ || '')}"></div>
      <div class="osort"><span>${nf(all.length)} vlastníkov</span><select class="in" id="osrt"><option value="area"${S.ownSort === 'area' ? ' selected' : ''}>Podľa výmery</option><option value="n"${S.ownSort === 'n' ? ' selected' : ''}>Podľa počtu parciel</option><option value="name"${S.ownSort === 'name' ? ' selected' : ''}>Podľa mena</option></select></div>
      ${S.ownOn.length ? `<button class="btn" id="ooff" style="width:100%;height:32px;margin-top:10px">Skryť všetkých z mapy (${S.ownOn.length})</button>` : ''}</div>
    <div class="sec" style="padding-top:6px">${list.length ? list.slice(0, 300).map(e => { const i = on(e.id); return `<div class="orw${i >= 0 ? ' act' : ''}" data-id="${esc(e.id)}">
      <div class="oh2"><span class="osw" style="background:${i >= 0 ? OCOL[i % OCOL.length] : 'transparent'};border-color:${i >= 0 ? OCOL[i % OCOL.length] : 'var(--bd2)'}"></span>
        <div class="on2"><b>${esc(e.name)}</b><small>${e.items.length} ${e.items.length === 1 ? 'parcela' : e.items.length < 5 ? 'parcely' : 'parciel'} · ${nf(e.area)} m²${e.lv.size ? ' · LV ' + esc([...e.lv].join(', ')) : ''}</small></div>
        <span class="tg${i >= 0 ? ' on' : ''}" title="Na mape"></span></div>
      ${S.ownOpen === e.id ? `<div class="opl">${e.items.map(it => `<span class="eb${it.k[0] === 'C' ? ' c' : ''}" data-k="${esc(it.k)}">${esc(it.k)}${it.share ? ` <em>${esc(it.share)}</em>` : ''}</span>`).join('')}<button class="btn" data-fit="${esc(e.id)}" style="width:100%;height:30px;margin-top:8px">Ukázať všetky na mape</button></div>` : ''}</div>`; }).join('')
      : `<div class="empty">${I('users', 26, '#6e7681')}<b>${all.length ? 'Nič sa nenašlo' : 'Zatiaľ žiadni vlastníci'}</b>${all.length ? '' : 'Vlastníci sa objavia, keď ich doplníš k parcelám.'}</div>`}</div></div>`;
  $('#left .pcol').onclick = () => collapse(true);
  const oq = $('#oq'); oq.oninput = () => { S.ownQ = oq.value; const p = oq.selectionStart; ownersTab(L); const n = $('#oq'); n.focus(); n.setSelectionRange(p, p); };
  $('#osrt').onchange = e => { S.ownSort = e.target.value; ownersTab(L); };
  $('#ooff') && ($('#ooff').onclick = () => { S.ownOn = []; ownHL(); ownersTab(L); });
  const fitIds = id => { const e = ownerIndex().find(x => x.id === id); if (!e) return; const b = new maplibregl.LngLatBounds(); e.items.forEach(it => ring(it.f.geometry).forEach(q => b.extend(q))); map.fitBounds(b, { padding: mobile() ? 60 : { left: 460, right: 80, top: 120, bottom: 120 }, maxZoom: 18, duration: 900 }); };
  $$('#left .orw').forEach(r => {
    const id = r.dataset.id;
    r.querySelector('.tg').onclick = ev => { ev.stopPropagation(); const i = S.ownOn.indexOf(id); if (i >= 0) S.ownOn.splice(i, 1); else { S.ownOn.push(id); fitIds(id); } ownHL(); ownersTab(L); };
    r.querySelector('.oh2').onclick = () => { S.ownOpen = S.ownOpen === id ? null : id; ownersTab(L); };
    r.querySelectorAll('.eb').forEach(b => b.onclick = () => select(b.dataset.k[0], b.dataset.k.slice(2), true));
    r.querySelector('[data-fit]') && (r.querySelector('[data-fit]').onclick = () => fitIds(id));
  });
}
function tab(t) {
  S.tab = t;
  $$('.rail [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  const L = $('#left');
  if (t === 'p') {
    const st = {}; let tot = 0;
    for (const f of S.C.features) { const d = f.properties.d; (st[d] ||= { n: 0, a: 0 }); st[d].n++; st[d].a += f.properties.a || 0; tot += f.properties.a || 0; }
    const ord = Object.keys(st).filter(k => DR[k]).sort((a, b) => st[b].a - st[a].a);
    S.layers.orto ??= true;
    const ly = (k, ic, t, sub, on) => `<div class="ly" data-ly="${k}">${ic}<div>${t}<div class="sub mono">${sub}</div></div><span class="tg${on ? ' on' : ''}"></span></div>`;
    L.innerHTML = `<div class="ph">${I('layers', 16, '#2dd4bf')}<h3>Prehľad územia</h3><span class="chip mono">C · E</span></div><div class="lscroll">
      <div class="sec"><div class="kp">
        <div class="k"><div class="v">${nf(S.C.features.length)}</div><div class="l">Parcely registra C</div></div>
        <div class="k"><div class="v">${nf(S.E.features.length)}</div><div class="l">Parcely registra E</div></div>
        <div class="k"><div class="v">${nf(tot / 1e6, 2)}<small>km²</small></div><div class="l">Výmera parciel C</div></div>
        <div class="k"><div class="v">${nf((st[9]?.a || 0) / 1e4, 1)}<small>ha</small></div><div class="l">Zastavané plochy</div></div></div></div>
      <div class="sec"><div class="cap"><span>Druh pozemku</span><span class="mono">% plochy</span></div>
        <div class="stk">${ord.map(k => `<i style="flex:${st[k].a};background:${DR[k][1]}"></i>`).join('')}</div>
        ${ord.map(k => `<div class="lu${S.off.has(+k) ? ' off' : ''}" data-d="${k}"><span class="s" style="background:${DR[k][1]}"></span>${k == 9 ? 'Zastavaná plocha' : DR[k][0]}<span class="n">${st[k].n}</span><span class="p">${nf(st[k].a / tot * 100, 1)}</span></div>`).join('')}</div>
      ${placesSection()}
      <div class="sec"><div class="cap"><span>Vrstvy</span><span>6</span></div>
        ${ly('orto', `<span class="ic">${I('img', 14)}</span>`, 'Ortofoto', 'GKÚ · NLC · stlmené', S.layers.orto)}
        ${ly('ku', `<span class="ic" style="border-color:rgba(45,212,191,.5)">${I('bound', 14, '#2dd4bf')}</span>`, 'Hranica k.ú.', 'ÚGKK · CadastralZoning', S.layers.ku)}
        ${ly('roads', `<span class="ic" style="border-color:rgba(250,204,21,.5)">${I('road', 14, '#facc15')}</span>`, 'Cesty', 'OSM · hlavné · miestne · poľné', S.layers.roads)}
        ${ly('c', `<span class="ic">${I('grid', 14)}</span>`, 'Parcely C', `${S.C.features.length} prvkov · druh pozemku`, S.layers.c)}
        ${ly('e', `<span class="ic" style="border-style:dashed;border-color:rgba(251,146,60,.6)">${I('dash', 14, '#fb923c')}</span>`, 'Parcely E', `${nf(S.E.features.length)} prvkov · od priblíženia`, S.layers.e)}
        ${ly('lab', `<span class="ic">${I('tag', 14)}</span>`, 'Popisky parciel', 'čísla parciel', S.layers.lab)}</div></div>`;
    bindPlacesSection();
    $$('#left .lu').forEach(r => r.onclick = () => { const d = +r.dataset.d; S.off.has(d) ? S.off.delete(d) : S.off.add(d); r.classList.toggle('off'); druhFilter(); });
    $$('#left [data-ly]').forEach(r => r.onclick = () => { S.layers[r.dataset.ly] ??= true; toggleLayer(r.dataset.ly); $$(`#chips [data-k="${r.dataset.ly}"]`).forEach(c => c.classList.toggle('on', S.layers[r.dataset.ly])); });
  }
  if (t === 'z') {
    const T = { lv: ['⇄', '#fee2e2', '#b91c1c', 'Zmena na liste vlastníctva'], new: ['＋', '#dcfce7', '#15803d', 'Nová parcela'], gone: ['–', '#e5e7eb', '#374151', 'Parcela zanikla'], area: ['▣', '#fef3c7', '#a16207', 'Zmena výmery'], druh: ['◐', '#e0f2fe', '#0369a1', 'Zmena druhu pozemku'] };
    const list = myChanges().slice(0, 200), off = S.M.firstRun;
    L.innerHTML = `<div class="ph">${I('bell', 16, '#2dd4bf')}<h3>Zmeny v katastri</h3><span class="chip mono">${list.length}</span></div><div class="lscroll">
      <div class="sec"><div class="cap"><span>Čo sledujem</span></div>${watchSeg()}
        <div class="wnote">${watchMode === 'all' ? `Zobrazujú sa zmeny na všetkých ${nf(S.C.features.length)} parcelách C a ${nf(S.E.features.length)} parcelách E.` : stars.length ? `Zobrazujú sa len zmeny na ${stars.length} parcelách, ktoré si označil hviezdičkou ☆.` : 'Zatiaľ nesleduješ žiadnu parcelu. Klikni na parcelu a označ ju hviezdičkou ☆.'}${S.user ? '' : '<br><span style="color:#6e7681">Výber sa ukladá v tomto zariadení. Po prihlásení sa zapamätá k účtu.</span>'}</div></div>
      <div class="sec" style="padding-top:0;border:0"><div class="note${off ? ' warn' : ''}">${off ? '<b>Nočná kontrola zatiaľ nebeží.</b> Zmeny sa tu začnú objavovať po jej spustení.' : `<b>Kontrola je zapnutá.</b> Každú noc pomaly porovnám kataster s predchádzajúcim dňom.<br>Posledná kontrola: <span class="mono">${new Date(S.M.updated).toLocaleString('sk-SK')}</span>`}</div></div>
      <div class="sec">${list.length ? list.map(c => { const t = T[c.t] || ['•', '#eee', '#333', c.t]; const det = c.t === 'area' ? `${nf(c.from)} → ${nf(c.to)} m²` : c.t === 'druh' ? `${(DR[c.from] || ['?'])[0]} → ${(DR[c.to] || ['?'])[0]}` : c.t === 'lv' ? 'Over nového vlastníka v ZBGIS' : c.t === 'new' && c.to ? nf(c.to) + ' m²' : '';
        return `<div class="chg" data-r="${c.r}" data-l="${esc(c.l)}"><div class="ic" style="background:${t[1]};color:${t[2]}">${t[0]}</div><div><b class="mono">${c.r} ${esc(c.l)}</b> · ${t[3]}<br><span style="color:#8b949e">${esc(det)}</span></div><span class="d">${new Date(c.date).toLocaleDateString('sk-SK')}</span></div>`; }).join('')
        : `<div class="empty">${I('bell', 26, '#6e7681')}<b>Zatiaľ žiadne zmeny</b>${watchMode === 'some' ? 'Na sledovaných parcelách sa nič nezmenilo.' : 'Nové zmeny sa objavia tu a na mape.'}</div>`}</div></div>`;
    $$('#left .chg').forEach(c => c.onclick = () => select(c.dataset.r, c.dataset.l, true));
    bindWatchSeg();
  }
  if (t === 'u') return accountTab(L);
  if (t === 'o') return ownersTab(L);
  if (t === 'm') {
    const ks = [...new Set([...stars, ...Object.keys(notes)])];
    L.innerHTML = `<div class="ph">${I('star', 16, '#2dd4bf')}<h3>Moje parcely</h3><span class="chip mono">${ks.length}</span></div><div class="lscroll"><div class="sec">
      ${ks.length ? ks.map(k => { const [r, l] = [k.slice(0, 1), k.slice(2)]; const n = notes[k]; const own = n?.owners?.filter(o => o.name).map(o => o.name).join(', ');
        return `<div class="myp" data-r="${r}" data-l="${esc(l)}"><span class="mono">${r} ${esc(l)}</span><div><span>${stars.includes(k) ? '★ ' : ''}${own ? esc(own) : '<span style="color:#8b949e">bez vlastníkov</span>'}</span><small>${esc(n?.note || '')}</small></div></div>`; }).join('')
        : `<div class="empty">${I('star', 26, '#6e7681')}<b>Zatiaľ žiadne parcely</b>Klikni na parcelu na mape a daj ☆ Sledovať.</div>`}
      <div style="font-size:11.5px;color:#6e7681;margin-top:12px;line-height:1.5">${isMember() ? 'Vlastníci sú uložení šifrovane v zabezpečenej databáze.' : 'Vlastníkov uvidíš po prihlásení a schválení účtu.'}</div></div></div>`;
    $$('#left .myp').forEach(c => c.onclick = () => select(c.dataset.r, c.dataset.l, true));
  }
}

/* ---------- výber parcely ---------- */
function select(r, l, fly = true, edit = false) {
  const f = (r === 'C' ? S.byC : S.byE).get(l); if (!f) return toast(`Parcela ${r} ${l} neexistuje`);
  if (S.sel) map.setFeatureState(S.sel, { sel: false });
  S.sel = { source: r.toLowerCase(), id: f.id }; map.setFeatureState(S.sel, { sel: true });
  S.cur = { r, l, f };
  document.body.classList.remove('panel');
  if (location.hash !== `#${r}-${encodeURIComponent(l)}`) history.replaceState(null, '', `#${r}-${encodeURIComponent(l)}`);
  if (r === 'E' && !S.layers.e) toggleLayer('e');
  renderInsp(edit || (S.admMode && r === 'C' && !hasOwners(key(r, l))));
  highlight(r, l, f);
  if (fly) {
    const b = new maplibregl.LngLatBounds(); ring(f.geometry).forEach(q => b.extend(q));
    map.fitBounds(b, { padding: mobile() ? { left: 40, right: 40, top: 130, bottom: innerHeight * 0.58 } : { left: 440, right: 420, top: 140, bottom: 120 }, maxZoom: 18.2, duration: 1300, essential: true, easing: t => 1 - Math.pow(1 - t, 3) });
  }
}
function closeInsp() {
  highlight(null);
  if (S.sel) map.setFeatureState(S.sel, { sel: false }); S.sel = null; S.cur = null;
  $('#insp').hidden = true; document.body.classList.remove('has-insp');
  if (location.hash) history.replaceState(null, '', location.pathname);
}
const EMPTY_FC = { type: 'FeatureCollection', features: [] };
function highlight(r, l, f) {
  const set = (id, d) => map.getSource(id)?.setData(d);
  cancelAnimationFrame(S.pulse);
  if (!f) { ['spot', 'segs', 'verts', 'plab'].forEach(id => set(id, EMPTY_FC)); return; }
  const rg = ring(f.geometry), { kx, ky } = K(rg[0][1]);
  const W = [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]];
  set('spot', { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [W, [...rg].reverse()] } });
  const segs = [];
  for (let i = 1; i < rg.length; i++) { const a = rg[i - 1], b = rg[i], d = Math.hypot((b[0] - a[0]) * kx, (b[1] - a[1]) * ky); if (d >= 2) segs.push({ type: 'Feature', properties: { t: nf(d, 2) + ' m' }, geometry: { type: 'LineString', coordinates: [a, b] } }); }
  set('segs', { type: 'FeatureCollection', features: segs.length <= 60 ? segs : [] });
  set('verts', { type: 'FeatureCollection', features: rg.slice(0, -1).map(c => ({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: c } })) });
  const ar = f.properties.a ?? Math.round(areaM(rg));
  set('plab', { type: 'Feature', properties: { t: `${r} ${l}\n${nf(ar)} m²` }, geometry: { type: 'Point', coordinates: f.properties.p } });
  // jemné pulzovanie žiary
  const g = r === 'C' ? 'cselglow' : 'eselglow', t0 = performance.now(); let last = 0;
  const tick = now => { if (now - last > 50) { last = now; const k = (Math.sin((now - t0) / 520) + 1) / 2; map.setPaintProperty(g, 'line-width', 11 + k * 9); map.setPaintProperty(g, 'line-blur', 7 + k * 5); } S.pulse = requestAnimationFrame(tick); };
  S.pulse = requestAnimationFrame(tick);
}
function fromHash() { const m = decodeURIComponent(location.hash.slice(1)).match(/^([CE])-(.+)$/); if (m && S.ready) select(m[1], m[2], true); }

function renderInsp(edit) {
  const { r, l, f } = S.cur, p = f.properties, k = key(r, l), n = notes[k];
  const d = r === 'C' ? (DR[p.d] || ['Druh neznámy', '#8b97a3']) : ['Register E · pôvodná parcela', '#fb923c'];
  const rg = ring(f.geometry), per = perim(rg), area = p.a ?? Math.round(areaM(rg));
  const { kx, ky } = K(rg[0][1]); const xs = rg.map(q => q[0] * kx), ys = rg.map(q => q[1] * ky);
  const mnx = Math.min(...xs), mxx = Math.max(...xs), mny = Math.min(...ys), mxy = Math.max(...ys), w = mxx - mnx, h = mxy - mny, sc = Math.min(280 / w, 84 / h);
  const pts = rg.map((q, i) => `${(162 + (xs[i] - (mnx + mxx) / 2) * sc).toFixed(1)},${(52 - (ys[i] - (mny + mxy) / 2) * sc).toFixed(1)}`).join(' ');
  // prekryv C ↔ E
  const other = r === 'C' ? S.E.features.filter(x => pip(x.properties.p, rg) || pip(p.p, ring(x.geometry))) : S.C.features.filter(x => pip(x.properties.p, rg) || pip(p.p, ring(x.geometry)));
  const lastCh = (S.CH || []).find(c => c.r === r && c.l === l);
  const zb = `https://zbgis.skgeodesy.sk/mapka/sk/kataster/identification/point/${p.p[1].toFixed(6)},${p.p[0].toFixed(6)}?pos=${p.p[1].toFixed(6)},${p.p[0].toFixed(6)},19`;
  const zbBtn = `<a class="btn" href="${zb}" target="_blank" rel="noopener">${I('ext', 14)}Overiť v ZBGIS</a>`;
  const lockView = !S.user
    ? `<div class="em">Vlastníci sú dostupní po prihlásení a schválení účtu.</div><div class="bt"><button class="btn p" id="ologin">${I('user', 14, '#04201c')}Prihlásiť sa</button>${zbBtn}</div>`
    : `<div class="em">${S.user.role === 'pending' ? 'Tvoj účet čaká na schválenie správcom. Potom tu uvidíš vlastníkov.' : 'Tento účet nemá prístup k vlastníkom.'}</div><div class="bt" style="grid-template-columns:1fr">${zbBtn}</div>`;
  const ownView = !isMember() ? lockView : n && (n.owners?.some(o => o.name) || n.note || n.contact || n.lv)
    ? `${(n.owners || []).filter(o => o.name).map(o => `<div class="orow"><b>${esc(o.name)}</b><span class="mono">${esc(o.share || '')}</span></div>`).join('')}
       ${n.lv ? `<div class="orow"><span>List vlastníctva</span><b class="mono">${esc(n.lv)}</b></div>` : ''}${n.contact ? `<div class="orow"><span>Kontakt</span><b>${esc(n.contact)}</b></div>` : ''}
       ${n.note ? `<div class="onote">${esc(n.note)}</div>` : ''}${n.verified ? `<div class="orow"><span>Overené v ZBGIS</span><span class="mono">${esc(n.verified)}</span></div>` : ''}
       ${lastCh?.t === 'lv' && n.saved && lastCh.date > n.saved ? `<div class="orow" style="color:#fdba74">⚠ Od zápisu sa zmenil list vlastníctva – over vlastníkov.</div>` : ''}
       <div class="bt"${isAdmin() ? '' : ' style="grid-template-columns:1fr"'}>${isAdmin() ? `<button class="btn" id="oedit">${I('edit', 14)}Upraviť</button>` : ''}${zbBtn}</div>`
    : `<div class="em">Zatiaľ nedoplnené.${isAdmin() ? ' Over vlastníkov v ZBGIS a zapíš ich sem – uložia sa šifrovane.' : ''}</div>
       <div class="bt"${isAdmin() ? '' : ' style="grid-template-columns:1fr"'}>${isAdmin() ? `<button class="btn p" id="oedit">${I('edit', 14, '#04201c')}Doplniť</button>` : ''}${zbBtn}</div>`;
  const owners = (n?.owners?.length ? n.owners : [{ name: '', share: '' }]);
  const ownEdit = `<div class="f" id="oform">
      <label>Vlastníci a podiely</label><div id="orows">${owners.map(o => `<div class="two"><input class="in on" placeholder="Meno a priezvisko / firma" value="${esc(o.name)}"><input class="in os mono" placeholder="1/1" value="${esc(o.share)}"><button class="x" title="Odstrániť">×</button></div>`).join('')}</div>
      <a href="#" class="add" id="oadd">＋ Pridať spoluvlastníka</a>
      <label>Číslo listu vlastníctva</label><input class="in mono" id="olv" placeholder="napr. 412" value="${esc(n?.lv)}">
      <label>Kontakt</label><input class="in" id="ocontact" placeholder="Telefón alebo e-mail" value="${esc(n?.contact)}">
      <label>Poznámka</label><textarea class="in" id="onote" placeholder="Napr. zákazka – zateplenie, dohodnuté na jar">${esc(n?.note)}</textarea>
      <label>Overené v ZBGIS dňa</label><input class="in mono" id="over" value="${esc(n?.verified || new Date().toLocaleDateString('sk-SK'))}"></div>
      <div class="bt"><button class="btn" id="ocancel">Zrušiť</button><button class="btn p" id="osave">Uložiť</button></div>
      ${n ? `<div class="bt" style="padding-top:0;grid-template-columns:1fr"><button class="btn dg" id="odel">${I('trash', 14)}Vymazať zápis</button></div>` : ''}`;
  const starred = stars.includes(k);
  const insp = $('#insp');
  insp.innerHTML = `<div class="ih"><div><div class="t">Parcela registra ${r}</div><div class="id"><em>${r}</em> ${esc(l)}</div><span class="tagx" style="color:${d[1]};border-color:${d[1]}55;background:${d[1]}14"><span style="width:7px;height:7px;border-radius:2px;background:${d[1]}"></span>${d[0]}</span></div>
    <div class="ib"><button id="istar" class="${starred ? 'on' : ''}" title="${starred ? 'Nesledovať' : 'Sledovať zmeny parcely'}">${I('star', 15, starred ? '#facc15' : 'currentColor')}</button><button id="ishare" title="Kopírovať odkaz">${I('share', 15)}</button><button id="iclose" title="Zavrieť">${I('x', 15)}</button></div></div>
    <div class="shape"><svg width="324" height="104" style="position:absolute;inset:0"><polygon points="${pts}" fill="${d[1]}33" stroke="#e879f9" stroke-width="1.6"/></svg><span class="lbl" style="left:10px;top:8px">${nf(w, 1)} × ${nf(h, 1)} m</span><span class="lbl" style="right:10px;bottom:8px">${rg.length - 1} lomových bodov</span></div>
    <div class="grid"><div><div class="l">Výmera</div><div class="v">${nf(area)} m²</div></div><div><div class="l">Obvod</div><div class="v">${nf(per, 1)} m</div></div>
      ${r === 'C' ? `<div><div class="l">Umiestnenie</div><div class="v sans">${p.z ? 'Intravilán' : 'Extravilán'}</div></div><div><div class="l">K.ú.</div><div class="v sans">Inovce</div></div>${S.adrByC?.get(l) ? `<div class="w"><div class="l">Adresa · súpisné číslo</div><div class="v sans">Inovce ${S.adrByC.get(l).join(', ')}</div></div>` : ''}` : ''}
      <div class="w sj"><div class="l">Definičný bod · S-JTSK (X Y)</div><div class="v">${sj(p.p[0], p.p[1])}</div></div>
      <div class="w"><div class="l">${r === 'C' ? 'Pôvodné parcely E pod parcelou' : 'Parcely C na tejto parcele'}</div><div>${other.length ? other.slice(0, 24).map(x => `<span class="eb${r === 'E' ? ' c' : ''}" data-r="${r === 'C' ? 'E' : 'C'}" data-l="${esc(x.properties.l)}">${r === 'C' ? 'E' : 'C'} ${esc(x.properties.l)}</span>`).join('') + (other.length > 24 ? ` <span class="mono" style="color:#6e7681">+${other.length - 24}</span>` : '') : '<span class="v" style="color:#6e7681">žiadne</span>'}</div></div></div>
    <div class="bt" style="grid-template-columns:1fr;padding:12px 16px 0"><button class="btn" id="ipdf">${I('file', 15)}Výpis parcely (PDF)</button></div>
    <div class="own"><div class="oh">${I('user', 15)}Vlastníci<span class="chip">${isMember() ? '🔒 šifrované' : '🔒 po prihlásení'}</span></div>${edit && isAdmin() ? ownEdit : ownView}</div>
    <div class="tl"><span class="d${lastCh ? ' w' : ''}"></span>${lastCh ? `Posledná zmena: ${({ lv: 'list vlastníctva', new: 'nová parcela', area: 'výmera', druh: 'druh pozemku', gone: 'zánik' })[lastCh.t] || lastCh.t}` : 'Sledované · bez zmeny od spustenia'}<span class="mono" style="margin-left:auto;color:#6e7681">${lastCh ? new Date(lastCh.date).toLocaleDateString('sk-SK') : (S.M.updated ? new Date(S.M.updated).toLocaleDateString('sk-SK') : '')}</span></div>`;
  insp.hidden = false; document.body.classList.add('has-insp'); if (!edit) insp.scrollTop = 0;
  $('#iclose').onclick = closeInsp;
  $('#ipdf').onclick = () => KIPrint.open(KIPrint.reportHTML(printCtx(k), r, l));
  $('#istar').onclick = async () => { const on = await toggleStar(k); renderInsp(false); if (S.tab === 'm' || S.tab === 'z') tab(S.tab); toast(on ? (watchMode === 'some' ? 'Parcela je sledovaná – uvidíš jej zmeny' : 'Parcela pridaná do Moje parcely') : 'Parcela už nie je sledovaná'); };
  $('#ishare').onclick = async () => { const u = location.origin + location.pathname + `#${r}-${encodeURIComponent(l)}`; try { await navigator.clipboard.writeText(u); toast('Odkaz skopírovaný'); } catch { prompt('Odkaz na parcelu:', u); } };
  $$('#insp .eb').forEach(b => b.onclick = () => select(b.dataset.r, b.dataset.l, true));
  $('#ologin') && ($('#ologin').onclick = () => { closeInsp(); tab('u'); document.body.classList.add('panel'); });
  $('#oedit') && ($('#oedit').onclick = () => { renderInsp(true); setTimeout(() => $('#oform .on')?.focus(), 50); });
  if (edit) {
    const bindX = () => $$('#orows .x').forEach(x => x.onclick = () => { if ($$('#orows .two').length > 1) x.parentElement.remove(); else x.parentElement.querySelectorAll('input').forEach(i => i.value = ''); });
    bindX();
    $('#oadd').onclick = e => { e.preventDefault(); $('#orows').insertAdjacentHTML('beforeend', `<div class="two"><input class="in on" placeholder="Ďalší spoluvlastník"><input class="in os mono" placeholder="1/2"><button class="x">×</button></div>`); bindX(); };
    $('#ocancel').onclick = () => renderInsp(false);
    $('#osave').onclick = async () => {
      const owners = $$('#orows .two').map(r => ({ name: r.querySelector('.on').value.trim(), share: r.querySelector('.os').value.trim() })).filter(o => o.name || o.share);
      const data = { owners, lv: $('#olv').value.trim(), contact: $('#ocontact').value.trim(), note: $('#onote').value.trim(), verified: $('#over').value.trim() };
      $('#osave').disabled = true;
      try { const j = await api('owners', 'PUT', { k, data }); if (j.data) notes[k] = j.data; else delete notes[k]; markOwned(); ownHL(); renderInsp(false); if (S.admMode && j.data) toast('Uložené · parcela je teraz zelená'); if (S.tab === 'm') tab('m'); toast('Uložené šifrovane'); }
      catch (e) { toast(e.message, 3500); $('#osave').disabled = false; }
    };
    $('#odel') && ($('#odel').onclick = async () => { if (!confirm('Vymazať zápis vlastníkov k tejto parcele?')) return;
      try { await api('owners', 'DELETE', { k }); delete notes[k]; markOwned(); renderInsp(false); if (S.tab === 'm') tab('m'); toast('Vymazané'); } catch (e) { toast(e.message, 3500); } });
  }
}

/* ---------- miesta v obci ---------- */
const PCAT = { obchod: ['Obchod', '#f59e0b'], urad: ['Obecný úrad', '#3b82f6'], kostol: ['Kostol', '#8b5cf6'], cintorin: ['Cintorín', '#64748b'], ihrisko: ['Ihrisko a šport', '#22c55e'], zastavka: ['Zastávka', '#0ea5e9'],
  hasici: ['Hasičská zbrojnica', '#ef4444'], kultura: ['Kultúrny dom', '#ec4899'], posta: ['Pošta', '#eab308'], skola: ['Škola a škôlka', '#14b8a6'], krcma: ['Pohostinstvo', '#f97316'], ine: ['Iné miesto', '#94a3b8'] };
async function placesInit() {
  S.PL = []; S.plOff = new Set(store.get('ki-ploff', []));
  // ikony ako okrúhle farebné odznaky s bielym piktogramom
  await Promise.all(Object.entries(PCAT).flatMap(([k, [, col]]) => [0, 1].map(gm => new Promise(res => {
    const R = 2, W = 34 * R, cv = document.createElement('canvas'); cv.width = cv.height = W; const g = cv.getContext('2d');
    g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 5 * R; g.shadowOffsetY = 1.5 * R;
    g.beginPath(); if (gm) g.roundRect(W / 2 - 12 * R, W / 2 - 12 * R, 24 * R, 24 * R, 5 * R); else g.arc(W / 2, W / 2, 13 * R, 0, Math.PI * 2);
    g.fillStyle = gm ? '#1b1626' : col; g.fill(); g.shadowColor = 'transparent';
    g.lineWidth = 2.2 * R; g.strokeStyle = gm ? col : '#fff'; g.stroke();
    const im = new Image(); im.onload = () => { g.drawImage(im, W / 2 - 8 * R, W / 2 - 8 * R, 16 * R, 16 * R); const nm = (gm ? 'poig-' : 'poi-') + k; if (!map.hasImage(nm)) map.addImage(nm, g.getImageData(0, 0, W, W), { pixelRatio: R }); res(); }; im.onerror = res;
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`);
  }))));
  map.addSource('poi', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addLayer({ id: 'poi', type: 'symbol', source: 'poi', minzoom: 13.5, layout: { 'icon-image': ['concat', S.gta ? 'poig-' : 'poi-', ['get', 'cat']], 'icon-size': ['interpolate', ['linear'], ['zoom'], 13.5, .72, 16, .92, 18, 1.1], 'icon-allow-overlap': true,
    'text-field': ['step', ['zoom'], '', 16.2, ['get', 'name']], 'text-font': ['Open Sans Semibold'], 'text-size': 11.5, 'text-offset': [0, 1.55], 'text-anchor': 'top', 'text-optional': true, 'symbol-sort-key': ['get', 'o'] },
    paint: { 'text-color': '#f8fafc', 'text-halo-color': 'rgba(5,7,10,.92)', 'text-halo-width': 1.6 } });
  map.on('mouseenter', 'poi', () => { if (!S.plMode) map.getCanvas().style.cursor = 'pointer'; });
  map.on('mouseleave', 'poi', () => { if (!S.plMode) map.getCanvas().style.cursor = ''; });
  try { S.PL = (await api('places')).places || []; } catch { S.PL = []; }
  placesDraw();
}
function placesDraw() {
  map.getSource('poi')?.setData({ type: 'FeatureCollection', features: (S.PL || []).filter(p => !S.plOff.has(p.cat)).map((p, i) => ({ type: 'Feature', properties: { id: p.id, cat: p.cat, name: p.name, o: i }, geometry: { type: 'Point', coordinates: [p.lon, p.lat] } })) });
  if (S.tab === 'p' && !document.body.classList.contains('lcol')) { const s = $('#plsec'); if (s) { s.outerHTML = placesSection(); bindPlacesSection(); } }
}
function placesSection() {
  const cnt = {}; (S.PL || []).forEach(p => cnt[p.cat] = (cnt[p.cat] || 0) + 1);
  const cats = Object.keys(PCAT).filter(k => cnt[k]);
  return `<div class="sec" id="plsec"><div class="cap"><span>Miesta v obci</span><span class="mono">${(S.PL || []).length}</span></div>
    ${cats.length ? `<div class="plall"><span data-pa="1">Zobraziť všetko</span><span data-pa="0">Skryť všetko</span></div>
      <div class="plgrid">${cats.map(k => `<div class="plc${S.plOff.has(k) ? ' off' : ''}" data-pc="${k}"><span class="pdot" style="background:${PCAT[k][1]}">${I(k, 13, '#fff')}</span><span class="pn">${PCAT[k][0]}</span><span class="n">${cnt[k]}</span></div>`).join('')}</div>`
    : `<div style="font-size:12px;color:#8b949e;line-height:1.5">${isAdmin() ? 'Zatiaľ žiadne miesta. Pridaj obchod, obecný úrad, kostol…' : 'Zatiaľ žiadne miesta.'}</div>`}
    ${isAdmin() ? `<button class="btn" id="pladd" style="width:100%;height:34px;margin-top:10px">${I('plus', 14)}Pridať miesto</button>` : ''}</div>`;
}
function bindPlacesSection() {
  $$('#plsec [data-pc]').forEach(r => r.onclick = () => { const k = r.dataset.pc; S.plOff.has(k) ? S.plOff.delete(k) : S.plOff.add(k); store.set('ki-ploff', [...S.plOff]); placesDraw(); });
  $$('#plsec [data-pa]').forEach(r => r.onclick = () => { S.plOff = r.dataset.pa === '1' ? new Set() : new Set(Object.keys(PCAT)); store.set('ki-ploff', [...S.plOff]); placesDraw(); });
  $('#pladd') && ($('#pladd').onclick = () => placeMode('add'));
}
function placeMode(m, id) {
  S.plMode = m; S.plMoveId = id; closeInsp(); S.popup?.remove();
  map.getCanvas().style.cursor = m ? 'crosshair' : '';
  if (m) toast(m === 'add' ? 'Klikni na mapu, kde je nové miesto (Esc = zrušiť)' : 'Klikni na novú polohu miesta (Esc = zrušiť)', 4000);
}
async function placeMapClick(ll) {
  const m = S.plMode; placeMode(null);
  if (m === 'add') return placeForm(null, ll);
  const p = S.PL.find(x => x.id === S.plMoveId); if (!p) return;
  try { const j = await api('places', 'PUT', { ...p, lon: ll.lng, lat: ll.lat }); Object.assign(p, j.place); placesDraw(); toast('Miesto presunuté'); placePopup(p.id); } catch (e) { toast(e.message, 3500); }
}
function placeParcel(p) {
  const pt = [p.lon, p.lat], inR = (r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) c = !c; } return c; };
  return S.C.features.find(f => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).some(pl => inR(pl[0])));
}
function placePopup(id) {
  const p = S.PL.find(x => x.id === id); if (!p) return; S.popup?.remove();
  const f = placeParcel(p), c = PCAT[p.cat] || PCAT.ine;
  const el = document.createElement('div');
  el.innerHTML = `<div class="pph"><span class="pdot big" style="background:${c[1]}">${I(p.cat, 16, '#fff')}</span><div><b>${esc(p.name)}</b><small>${c[0]}</small></div></div>
    ${p.descr ? `<div class="ppd">${esc(p.descr).replace(/\n/g, '<br>')}</div>` : ''}
    <div class="ppa">${f ? `<span class="eb c" data-pk="${esc(f.properties.l)}">C ${esc(f.properties.l)}</span>` : ''}<a href="https://www.google.com/maps/dir/?api=1&destination=${p.lat.toFixed(6)},${p.lon.toFixed(6)}" target="_blank" rel="noopener">Navigovať ↗</a></div>
    ${isAdmin() ? `<div class="ppb"><button class="btn" data-a="edit">${I('edit', 13)}Upraviť</button><button class="btn" data-a="move">${I('move', 13)}Presunúť</button><button class="btn dg" data-a="del" title="Zmazať">${I('trash', 13)}</button></div>` : ''}`;
  S.popup = new maplibregl.Popup({ closeButton: true, className: 'kpop', offset: 18, maxWidth: '300px' }).setLngLat([p.lon, p.lat]).setDOMContent(el).addTo(map);
  el.querySelector('[data-pk]') && (el.querySelector('[data-pk]').onclick = () => { S.popup.remove(); select('C', f.properties.l, true); });
  el.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => {
    if (b.dataset.a === 'edit') { S.popup.remove(); placeForm(p); }
    if (b.dataset.a === 'move') placeMode('move', p.id);
    if (b.dataset.a === 'del' && confirm(`Zmazať miesto „${p.name}“?`)) { try { await api('places', 'DELETE', { id: p.id }); S.PL = S.PL.filter(x => x.id !== p.id); S.popup.remove(); placesDraw(); toast('Miesto zmazané'); } catch (e) { toast(e.message, 3500); } }
  });
}
function placeForm(p, ll) {
  const cur = p?.cat || S.plLastCat || 'obchod';
  const box = document.createElement('div'); box.className = 'pmod'; box.innerHTML = `<div class="pmw gl"><div class="ph">${I(p ? 'edit' : 'plus', 16, '#2dd4bf')}<h3>${p ? 'Upraviť miesto' : 'Nové miesto'}</h3><button class="pcol" data-x title="Zavrieť">${I('x', 14)}</button></div>
    <div class="f" style="padding:14px 18px 16px"><label>Kategória</label>
      <div class="pcats">${Object.entries(PCAT).map(([k, [t, col]]) => `<span class="pci${k === cur ? ' on' : ''}" data-c="${k}" style="--c:${col}"><span class="pdot" style="background:${col}">${I(k, 13, '#fff')}</span>${t}</span>`).join('')}</div>
      <label>Názov</label><input class="in" id="pnm" maxlength="80" placeholder="napr. Potraviny Jednota" value="${esc(p?.name || '')}">
      <label>Popis (nepovinné)</label><textarea class="in" id="pds" maxlength="600" placeholder="otváracie hodiny, telefón, poznámka…">${esc(p?.descr || '')}</textarea>
      <div class="bt" style="padding:4px 0 0"><button class="btn" data-x>Zrušiť</button><button class="btn p" id="psv">Uložiť miesto</button></div></div></div>`;
  document.body.appendChild(box);
  let cat = cur; const close = () => box.remove();
  box.querySelectorAll('[data-x]').forEach(b => b.onclick = close); box.onclick = e => { if (e.target === box) close(); };
  box.querySelectorAll('.pci').forEach(s => s.onclick = () => { cat = s.dataset.c; box.querySelectorAll('.pci').forEach(x => x.classList.toggle('on', x === s)); const n = $('#pnm'); if (!n.value.trim() || Object.values(PCAT).some(v => v[0] === n.value)) n.value = PCAT[cat][0]; });
  $('#pnm').focus(); if (!p && !$('#pnm').value) $('#pnm').value = PCAT[cat][0];
  $('#psv').onclick = async () => {
    const body = { id: p?.id, cat, name: $('#pnm').value.trim(), descr: $('#pds').value.trim(), lon: p ? p.lon : ll.lng, lat: p ? p.lat : ll.lat };
    $('#psv').disabled = true;
    try { const j = await api('places', p ? 'PUT' : 'POST', body); S.plLastCat = cat;
      if (p) Object.assign(p, j.place); else S.PL.push(j.place); S.plOff.delete(cat); placesDraw(); close(); toast(p ? 'Miesto upravené' : 'Miesto pridané'); placePopup(j.place.id);
    } catch (e) { toast(e.message, 3500); $('#psv').disabled = false; }
  };
}

/* ---------- admin režim ---------- */
const hasOwners = k => !!notes[k]?.owners?.some(o => o.name);
function markOwned() {
  if (!map?.getSource('c')) return;
  for (const f of S.C.features) map.setFeatureState({ source: 'c', id: f.id }, { own: hasOwners(key('C', f.properties.l)) });
  if (S.admMode) admBar();
}
function admBar() {
  const tot = S.C.features.length, done = S.C.features.filter(f => hasOwners(key('C', f.properties.l))).length, z = S.C.features.filter(f => f.properties.d === 9), zd = z.filter(f => hasOwners(key('C', f.properties.l))).length;
  $('#admbar').innerHTML = `<span class="ab">${I('shield', 14, '#04201c')}ADMIN REŽIM</span>
    <span class="lg2i"><i style="background:#22c55e"></i>vyplnené <b class="mono">${done}</b></span><span class="lg2i"><i style="background:#ef4444"></i>nevyplnené <b class="mono">${tot - done}</b></span>
    <span class="pg" title="Domy (zastavané plochy)"><span style="width:${(zd / Math.max(1, z.length) * 100).toFixed(1)}%"></span></span><span class="mono pgt" style="color:#8b949e">domy ${zd}/${z.length}</span>
    <button class="btn p" id="admnext">Ďalšia nevyplnená →</button><button class="btn" id="admoff" title="Vypnúť admin režim">${I('x', 14)}</button>`;
  $('#admoff').onclick = () => admMode(false);
  $('#admnext').onclick = () => {
    const cmp = (a, b) => (b.properties.d === 9) - (a.properties.d === 9) || a.properties.l.localeCompare(b.properties.l, 'sk', { numeric: true });
    const list = S.C.features.filter(f => !hasOwners(key('C', f.properties.l))).sort(cmp);
    const cur = S.cur?.r === 'C' ? S.cur.f : null, nx = (cur && list.find(f => cmp(f, cur) > 0)) || list[0];
    if (nx) select('C', nx.properties.l, true, true); else toast('Všetko je vyplnené 🎉');
  };
}
function admMode(on) {
  if (on && !isAdmin()) return;
  S.admMode = on; $('#admbtn').classList.toggle('on', on); $('#admbar').hidden = !on; document.body.classList.toggle('adm', on);
  map.setPaintProperty('cfill', 'fill-color', on ? ['case', ['boolean', ['feature-state', 'own'], false], '#22c55e', '#ef4444'] : S.COL);
  map.setPaintProperty('cfill', 'fill-opacity', on ? ['case', ['boolean', ['feature-state', 'sel'], false], 0.6, ['boolean', ['feature-state', 'hov'], false], 0.55, 0.38] : ['case', ['boolean', ['feature-state', 'sel'], false], 0.32, ['boolean', ['feature-state', 'hov'], false], 0.28, 0.13]);
  map.setLayoutProperty('admline', 'visibility', on ? 'visible' : 'none');
  if (on) { markOwned(); toast('Admin režim: klikni na červenú parcelu a doplň vlastníkov'); }
}

/* ---------- účet ---------- */
async function loadUser() {
  try { S.user = (await api('auth')).user; } catch (e) { S.user = null; S.apiErr = e.status === 503 ? e.message : null; }
  if (S.user) {
    try {
      let w = await api('watch'); const loc = store.get('ki-stars', []).filter(k => !w.keys.includes(k));
      if (loc.length) w = await api('watch', 'POST', { action: 'add', keys: loc });
      stars = w.keys; watchMode = w.mode; store.set('ki-stars', stars); store.set('ki-watch', watchMode);
    } catch {}
  }
  refreshBadges();
  notes = {};
  if (isMember()) { try { notes = (await api('owners')).owners || {}; } catch (e) { toast(e.message, 3500); } }
  if (isAdmin()) { try { S.adm = await api('admin'); } catch { S.adm = null; } } else S.adm = null;
  const pend = S.adm ? S.adm.users.filter(u => u.role === 'pending').length : 0;
  $('#dotu').hidden = !pend;
  $('.rail .av').textContent = S.user ? (S.user.name || S.user.email).split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase() : 'MB';
  $('#otab').hidden = !isMember(); $$('#chips [data-k="o"]').forEach(c => c.hidden = !isMember()); if (!isMember()) S.ownOn = []; ownHL();
  markOwned(); if (!isAdmin() && S.admMode) admMode(false); $('#admbtn').hidden = !isAdmin();
  if (S.cur) renderInsp(false);
  if (S.tab === 'm' || S.tab === 'u' || S.tab === 'o' || S.tab === 'p') tab(S.tab);
}

function accountTab(L) {
  const u = S.user;
  const head = `<div class="ph">${I('user', 16, '#2dd4bf')}<h3>${u ? 'Môj účet' : 'Prihlásenie'}</h3>${u ? `<span class="chip">${ROLE[u.role] || u.role}</span>` : '<span class="chip">🔒 šifrované</span>'}</div>`;
  if (!u) {
    const reg = S.authMode === 'reg';
    L.innerHTML = `${head}<div class="lscroll"><div class="sec">
      ${S.apiErr ? `<div class="note" style="margin-bottom:12px;border-color:#f59e0b66;background:#f59e0b14;color:#fde68a">${esc(S.apiErr)}</div>` : ''}
      <div class="seg2"><span class="${reg ? '' : 'on'}" data-m="in">Prihlásiť sa</span><span class="${reg ? 'on' : ''}" data-m="reg">Registrácia</span></div>
      <form class="f" id="af" style="padding:12px 0 0" autocomplete="on">
        ${reg ? `<label>Meno a priezvisko</label><input class="in" name="name" autocomplete="name" required minlength="3">` : ''}
        <label>E-mail</label><input class="in" name="email" type="email" autocomplete="email" required>
        <label>Heslo${reg ? ' (aspoň 10 znakov)' : ''}</label><input class="in" name="password" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" required minlength="${reg ? 10 : 1}">
        <div class="aerr" id="aerr" hidden></div>
        <button class="btn p" style="width:100%;margin-top:4px" type="submit">${reg ? 'Vytvoriť účet' : 'Prihlásiť sa'}</button>
      </form>
      <div style="font-size:11.5px;color:#6e7681;margin-top:14px;line-height:1.55">${reg ? 'Nový účet najprv schváli správca. Potom uvidíš vlastníkov parciel.' : 'Vlastníci parciel sú uložení šifrovane a vidia ich len schválení používatelia.'}</div></div></div>`;
    $$('#left .seg2 span').forEach(s => s.onclick = () => { S.authMode = s.dataset.m; tab('u'); });
    $('#af').onsubmit = async e => {
      e.preventDefault(); const fd = Object.fromEntries(new FormData(e.target)); const btn = e.target.querySelector('button'); btn.disabled = true;
      try { await api('auth', 'POST', { action: reg ? 'register' : 'login', ...fd }); toast(reg ? 'Účet vytvorený' : 'Prihlásený'); await loadUser(); }
      catch (er) { $('#aerr').textContent = er.message; $('#aerr').hidden = false; btn.disabled = false; }
    };
    return;
  }
  const A = S.adm, pend = A ? A.users.filter(x => x.role === 'pending') : [], loc = localNotes(), locN = Object.keys(loc).length;
  const d = s => s ? new Date(String(s).replace(' ', 'T').replace(/\+(\d\d)$/, '+$1:00')).toLocaleString('sk-SK', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
  const ACT = { register: 'registrácia', login: 'prihlásenie', login_fail: 'zlé heslo', owners_read: 'čítanie vlastníkov', owner_save: 'uložené vlastníci', owner_delete: 'vymazaní vlastníci', owner_import: 'import vlastníkov', role_reader: 'schválený', role_admin: 'nastavený správca', role_blocked: 'zablokovaný', role_rejected: 'zamietnutý', role_pending: 'vrátený na schválenie', user_delete: 'zmazaný účet' };
  L.innerHTML = `${head}<div class="lscroll">
    <div class="sec"><div class="acc"><div class="av2">${esc((u.name || u.email).split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase())}</div><div><b>${esc(u.name)}</b><small>${esc(u.email)}</small></div></div>
      ${u.role === 'pending' ? '<div class="note" style="margin-top:12px">Účet čaká na schválenie správcom. Po schválení uvidíš vlastníkov parciel.</div>' : ''}
      <button class="btn" id="alog" style="width:100%;margin-top:12px">Odhlásiť sa</button></div>
    <div class="sec"><div class="cap"><span>Sledovanie zmien v katastri</span></div>${watchSeg()}
      <div class="wnote">${watchMode === 'all' ? 'Dostávaš prehľad zmien na celom katastrálnom území.' : `Sleduješ ${stars.length} ${stars.length === 1 ? 'parcelu' : stars.length >= 2 && stars.length <= 4 ? 'parcely' : 'parciel'}. Ďalšie pridáš hviezdičkou ☆ v paneli parcely.`}</div></div>
    ${A ? `
    <div class="sec"><div class="cap"><span>Čakajú na schválenie</span><span class="mono">${pend.length}</span></div>
      ${pend.length ? pend.map(x => `<div class="usr"><div><b>${esc(x.name)}</b><small>${esc(x.email)} · ${d(x.created)}</small></div><div class="ua"><button class="btn p" data-ok="${x.id}">Schváliť</button><button class="btn dg" data-no="${x.id}">Zamietnuť</button></div></div>`).join('') : '<div style="color:#6e7681;font-size:12.5px">Nikto nečaká.</div>'}</div>
    <div class="sec"><div class="cap"><span>Používatelia</span><span class="mono">${A.users.length}</span></div>
      ${A.users.filter(x => x.role !== 'pending').map(x => `<div class="usr"><div><b>${esc(x.name)}${x.email === u.email ? ' (ty)' : ''}</b><small>${esc(x.email)} · naposledy ${d(x.last)}</small></div>
        ${x.email === u.email ? `<span class="chip">${ROLE[x.role]}</span>` : `<select class="in rsel" data-id="${x.id}">${['reader', 'admin', 'blocked', 'rejected'].map(r => `<option value="${r}"${r === x.role ? ' selected' : ''}>${ROLE[r]}</option>`).join('')}</select>`}</div>`).join('')}</div>
    <div class="sec"><div class="cap"><span>Hromadný import vlastníkov</span></div>
      <div style="font-size:12px;color:#8b949e;line-height:1.55;margin-bottom:8px">Jeden riadok = jeden vlastník. Formát: <span class="mono">dom alebo parcela; meno; podiel; LV</span><br>
        <span class="mono" style="color:#c9d1d9">43; Ján Novák; 1/2; 412</span> · <span class="mono" style="color:#c9d1d9">C 307; Mária Nováková; 1/2</span><br>Samotné číslo = číslo domu. Parcelu píš s C alebo E.</div>
      <textarea class="in mono" id="imp" style="height:110px;font-size:12px" placeholder="43; Ján Novák; 1/2; 412"></textarea>
      <div id="impv"></div>
      <div style="display:flex;gap:8px"><button class="btn" id="impp" style="flex:1">Náhľad</button><button class="btn p" id="imps" style="flex:1" disabled>Uložiť šifrovane</button></div></div>
    ${locN ? `<div class="sec"><div class="cap"><span>Zápisy v tomto zariadení</span><span class="mono">${locN}</span></div><div style="font-size:12px;color:#8b949e;margin-bottom:8px">Staré ručné zápisy uložené len v prehliadači. Presuň ich do šifrovanej databázy.</div><button class="btn" id="mig" style="width:100%">Presunúť do databázy</button></div>` : ''}
    <div class="sec"><div class="cap"><span>Posledné činnosti</span><span class="mono">${A.log.length}</span></div>
      ${A.log.slice(0, 40).map(x => `<div class="lg2"><span class="mono">${d(x.at)}</span><span>${esc(x.email || '—')} · ${esc(ACT[x.action] || x.action)}${x.target && !/^(register|login|login_fail|owners_read)$/.test(x.action) ? ' · ' + esc(x.target) : ''}</span></div>`).join('')}</div>` : ''}
  </div>`;
  bindWatchSeg();
  $('#alog').onclick = async () => { try { await api('auth', 'POST', { action: 'logout' }); } catch {} S.user = null; toast('Odhlásený'); loadUser(); };
  if (!A) return;
  const role = async (id, r) => { try { await api('admin', 'POST', { action: 'role', id: +id, role: r }); toast('Uložené'); await loadUser(); } catch (e) { toast(e.message, 3500); } };
  $$('#left [data-ok]').forEach(b => b.onclick = () => role(b.dataset.ok, 'reader'));
  $$('#left [data-no]').forEach(b => b.onclick = () => confirm('Zamietnuť túto registráciu?') && role(b.dataset.no, 'rejected'));
  $$('#left .rsel').forEach(s => s.onchange = () => role(s.dataset.id, s.value));
  let plan = null;
  $('#impp').onclick = () => {
    const by = {}, bad = [];
    $('#imp').value.split(/\r?\n/).map(l => l.trim()).filter(Boolean).forEach((line, i) => {
      const c = (line.includes(';') ? line.split(';') : line.includes('\t') ? line.split('\t') : line.split(',')).map(x => x.trim());
      const id = c[0].toUpperCase().replace(/^(DOM|Č\.?|SČ\.?|INOVCE)\s*/, '');
      let k = null;
      const pm = id.match(/^([CE])\s*(.+)$/);
      if (pm) { if ((pm[1] === 'C' ? S.byC : S.byE).has(pm[2])) k = `${pm[1]} ${pm[2]}`; }
      else { const a = (S.AD || []).find(x => x.s === id); if (a?.c) k = `C ${a.c}`; }
      if (!k || !c[1]) { bad.push(`${i + 1}. ${line}`); return; }
      (by[k] ||= { owners: [], lv: '' }).owners.push({ name: c[1], share: c[2] || '' }); if (c[3]) by[k].lv = c[3];
    });
    plan = Object.entries(by).map(([k, v]) => ({ k, data: { ...(notes[k] || {}), owners: v.owners, lv: v.lv || notes[k]?.lv || '' } }));
    $('#impv').innerHTML = `<div class="impv">${plan.map(p => `<div><span class="mono">${esc(p.k)}</span>${esc(p.data.owners.map(o => o.name + (o.share ? ' ' + o.share : '')).join(', '))}${notes[p.k]?.owners?.length ? ' <em>nahradí pôvodných</em>' : ''}</div>`).join('')}
      ${bad.length ? `<div class="bad">Nerozpoznané riadky (${bad.length}):<br>${bad.slice(0, 8).map(esc).join('<br>')}</div>` : ''}</div>`;
    $('#imps').disabled = !plan.length; $('#imps').textContent = plan.length ? `Uložiť ${plan.length} parciel` : 'Uložiť šifrovane';
  };
  $('#imps').onclick = async () => { if (!plan?.length) return; $('#imps').disabled = true;
    try { const j = await api('owners', 'POST', { action: 'import', items: plan }); toast(`Uložené: ${j.saved} parciel`); $('#imp').value = ''; await loadUser(); } catch (e) { toast(e.message, 3500); $('#imps').disabled = false; } };
  $('#mig') && ($('#mig').onclick = async () => {
    const items = Object.entries(loc).map(([k, data]) => ({ k, data }));
    try { const j = await api('owners', 'POST', { action: 'import', items }); localStorage.removeItem('ki-notes'); toast(`Presunuté: ${j.saved}`); await loadUser(); } catch (e) { toast(e.message, 3500); } });
}

/* ---------- vyhľadávanie ---------- */
function initSearch() {
  const q = $('#q'), box = $('#sres'); let res = [], ix = 0;
  const run = () => {
    const v = q.value.trim().toUpperCase().replace(/\s+/g, ' '); if (!v) { box.hidden = true; return; }
    const m = v.match(/^([CE])\s*(.*)$/); const reg = m ? [m[1]] : ['C', 'E']; const t = (m ? m[2] : v).trim();
    res = [];
    const hm = v.match(/^(?:INOVCE|DOM|Č\.?|SČ\.?|SÚP\.?\s*Č\.?)\s*(\d+)$/), hn = hm ? hm[1] : (/^\d+$/.test(v) ? v : null);
    if (hn && S.AD) S.AD.filter(x => hm ? x.s.startsWith(hn) : x.s === hn).sort((a, b) => a.s.length - b.s.length || +a.s - +b.s).slice(0, hm ? 8 : 1).forEach(x => { const f = S.byC.get(x.c); if (f) res.push({ r: 'C', l: x.c, f, h: x.s }); });
    if (!hm && /\p{L}{2,}/u.test(v) && !/\d/.test(v)) { const nv = norm(v); (S.PL || []).filter(p => norm(p.name).includes(nv) || norm(PCAT[p.cat]?.[0]).includes(nv)).slice(0, 6).forEach(p => res.push({ pl: p })); }
    if (!hm && isMember() && /\p{L}{3,}/u.test(v) && !/\d/.test(v)) {
      const nv = norm(v);
      for (const [kk, d] of Object.entries(notes)) for (const o of d.owners || []) if (norm(o.name).includes(nv)) { const [r, l] = [kk[0], kk.slice(2)]; const f = (r === 'C' ? S.byC : S.byE).get(l); if (f) res.push({ r, l, f, o: o.name }); }
      res = res.slice(0, 12);
    } else if (!hm) for (const r of reg) for (const [l, f] of (r === 'C' ? S.byC : S.byE)) if (!t || l.toUpperCase().startsWith(t)) res.push({ r, l, f });
    if (!res.some(x => x.o || x.pl)) res.sort((a, b) => (b.h ? 1 : 0) - (a.h ? 1 : 0) || (a.l === t ? -1 : 0) - (b.l === t ? -1 : 0) || a.l.length - b.l.length || a.l.localeCompare(b.l, 'sk', { numeric: true }));
    res = res.slice(0, 12); ix = 0;
    box.innerHTML = res.length ? res.map((x, i) => x.pl ? `<div class="${i === ix ? 'on' : ''}" data-i="${i}"><span class="pdot" style="background:${PCAT[x.pl.cat][1]}">${I(x.pl.cat, 11, '#fff')}</span>${esc(x.pl.name)}<small>${esc(PCAT[x.pl.cat][0])}</small></div>` : x.o ? `<div class="${i === ix ? 'on' : ''}" data-i="${i}"><span class="mono" style="color:#c4b5fd">${x.r} ${esc(x.l)}</span>${esc(x.o)}<small>vlastník</small></div>` : x.h ? `<div class="${i === ix ? 'on' : ''}" data-i="${i}"><span class="mono" style="color:#fde68a">Dom č. ${esc(x.h)}</span>parcela C ${esc(x.l)}<small>Inovce ${esc(x.h)}</small></div>` : `<div class="${i === ix ? 'on' : ''}" data-i="${i}"><span class="mono">${x.r} ${esc(x.l)}</span>${x.r === 'C' ? (DR[x.f.properties.d] || ['—'])[0] : 'Register E'}<small>${x.f.properties.a ? nf(x.f.properties.a) + ' m²' : ''}</small></div>`).join('') : '<div style="color:#8b949e;cursor:default">Nič sa nenašlo</div>';
    box.hidden = false;
    $$('#sres [data-i]').forEach(d => d.onmousedown = e => { e.preventDefault(); pick(+d.dataset.i); });
  };
  const pick = i => { const x = res[i]; if (!x) return; box.hidden = true; if (x.pl) { q.value = x.pl.name; q.blur(); map.flyTo({ center: [x.pl.lon, x.pl.lat], zoom: Math.max(map.getZoom(), 17.5), duration: 1100 }); return setTimeout(() => placePopup(x.pl.id), 600); } q.value = x.h ? `Inovce ${x.h}` : `${x.r} ${x.l}`; q.blur(); select(x.r, x.l, true); };
  q.oninput = run; q.onfocus = run; q.onblur = () => setTimeout(() => box.hidden = true, 120);
  q.onkeydown = e => {
    if (e.key === 'Enter') { e.preventDefault(); pick(ix); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); ix = Math.max(0, Math.min(res.length - 1, ix + (e.key === 'ArrowDown' ? 1 : -1))); $$('#sres [data-i]').forEach((d, i) => d.classList.toggle('on', i === ix)); }
    if (e.key === 'Escape') { q.value = ''; box.hidden = true; q.blur(); }
  };
}

/* ---------- poloha ---------- */
let geoMk;
function geo() {
  if (!navigator.geolocation) return toast('Poloha nie je dostupná');
  toast('Zisťujem polohu…');
  navigator.geolocation.getCurrentPosition(p => {
    const ll = [p.coords.longitude, p.coords.latitude];
    if (!geoMk) { const el = document.createElement('div'); el.style.cssText = 'width:16px;height:16px;border-radius:50%;background:#38bdf8;border:3px solid #fff;box-shadow:0 0 0 8px rgba(56,189,248,.25),0 0 20px rgba(56,189,248,.8)'; geoMk = new maplibregl.Marker({ element: el }).setLngLat(ll).addTo(map); }
    else geoMk.setLngLat(ll);
    map.flyTo({ center: ll, zoom: Math.max(map.getZoom(), 17) });
    $('#toast').hidden = true;
  }, () => toast('Polohu sa nepodarilo zistiť'), { enableHighAccuracy: true, timeout: 12000 });
}

/* ---------- meranie ---------- */
/* ---------- tlač mapy v mierke ---------- */
const printCtx = k => ({ S, DR, M: S.M, user: isMember() ? S.user : null, owners: isMember() && k ? notes[k] : null });
const PRT = { format: 'A4', orient: 'land', scale: 1000, e: false, adr: true, roads: true };
function prtFrame() {
  if (!S.prt) return; const c = map.getCenter();
  const ring = KIPrint.frameLngLat([c.lng, c.lat], PRT), W = [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]];
  map.getSource('pframe').setData({ type: 'FeatureCollection', features: [{ type: 'Feature', properties: { m: 1 }, geometry: { type: 'Polygon', coordinates: [W, [...ring].reverse()] } }, { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: ring } }] });
  return ring;
}
function prtFit() { const ring = prtFrame(); const b = new maplibregl.LngLatBounds(); ring.forEach(q => b.extend(q)); map.fitBounds(b, { padding: mobile() ? { top: 120, bottom: 260, left: 20, right: 20 } : { top: 90, bottom: 320, left: 110, right: 110 }, duration: 600 }); }
function prtStart() {
  if (S.meas) measStop(); closeInsp(); S.prt = true; $('#prt').classList.add('on');
  if (!map.getSource('pframe')) {
    map.addSource('pframe', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({ id: 'pmask', type: 'fill', source: 'pframe', filter: ['==', '$type', 'Polygon'], paint: { 'fill-color': '#04060a', 'fill-opacity': .55 } });
    map.addLayer({ id: 'pline', type: 'line', source: 'pframe', filter: ['==', '$type', 'LineString'], paint: { 'line-color': '#2dd4bf', 'line-width': 2, 'line-dasharray': [3, 2] } });
    map.on('move', prtFrame);
  }
  const seg = (id, opts, cur) => `<div class="pseg" data-k="${id}">${opts.map(([v, t]) => `<span data-v="${v}" class="${String(cur) === String(v) ? 'on' : ''}">${t}</span>`).join('')}</div>`;
  const ck = (id, t) => `<label class="pck"><input type="checkbox" data-c="${id}"${PRT[id] ? ' checked' : ''}><span></span>${t}</label>`;
  const box = $('#prtbox');
  box.innerHTML = `<div class="ph">${I('print', 16, '#2dd4bf')}<h3>Tlač mapy v mierke</h3><span class="chip mono">S-JTSK</span></div>
    <div class="prow"><label>Formát</label>${seg('format', [['A4', 'A4'], ['A3', 'A3']], PRT.format)}${seg('orient', [['port', 'Na výšku'], ['land', 'Na šírku']], PRT.orient)}</div>
    <div class="prow"><label>Mierka</label>${seg('scale', [[500, '1:500'], [1000, '1:1 000'], [2000, '1:2 000'], [5000, '1:5 000']], PRT.scale)}</div>
    <div class="prow"><label>Obsah</label><div class="pcks">${ck('adr', 'Čísla domov')}${ck('roads', 'Cesty')}${ck('e', 'Parcely E')}</div></div>
    <div class="pnote" id="pnote"></div>
    <div class="bt" style="padding:4px 0 0"><button class="btn" id="pcancel">Zrušiť</button><button class="btn p" id="pgo">${I('print', 14, '#04201c')}Vytvoriť výkres</button></div>`;
  const note = () => { const { fw, fh } = KIPrint.frameSize(PRT), k = PRT.scale / 1000; $('#pnote').innerHTML = `Rám zobrazuje výrez <b>${nf(fw * k)} × ${nf(fh * k)} m</b>. Posuň mapu, aby bolo v ráme to, čo chceš vytlačiť.`; };
  $$('#prtbox .pseg span').forEach(s => s.onclick = () => { const kk = s.parentElement.dataset.k; PRT[kk] = kk === 'scale' ? +s.dataset.v : s.dataset.v; s.parentElement.querySelectorAll('span').forEach(x => x.classList.toggle('on', x === s)); note(); prtFit(); });
  $$('#prtbox [data-c]').forEach(c => c.onchange = () => PRT[c.dataset.c] = c.checked);
  $('#pcancel').onclick = prtStop;
  $('#pgo').onclick = () => { const c = map.getCenter(); KIPrint.open(KIPrint.planHTML(printCtx(), [c.lng, c.lat], PRT)); };
  box.hidden = false; document.body.classList.add('printing'); note(); prtFit();
}
function prtStop() { S.prt = false; $('#prt').classList.remove('on'); $('#prtbox').hidden = true; document.body.classList.remove('printing'); map.getSource('pframe')?.setData({ type: 'FeatureCollection', features: [] }); }

function measStart() { S.meas = []; $('#meas').classList.add('on'); map.getCanvas().style.cursor = 'crosshair'; setHov(null); measDraw(); toast('Klikaj body na mape · Esc ukončí'); }
function measStop() { S.meas = null; $('#meas').classList.remove('on'); $('#measbox').hidden = true; map.getSource('meas').setData({ type: 'FeatureCollection', features: [] }); map.getCanvas().style.cursor = ''; }
function measAdd(ll) { S.meas.push([ll.lng, ll.lat]); measDraw(); }
function measDraw() {
  const p = S.meas, fs = p.map(c => ({ type: 'Feature', geometry: { type: 'Point', coordinates: c } }));
  if (p.length > 1) fs.push({ type: 'Feature', geometry: { type: 'LineString', coordinates: p } });
  if (p.length > 2) fs.push({ type: 'Feature', geometry: { type: 'Polygon', coordinates: [[...p, p[0]]] } });
  map.getSource('meas').setData({ type: 'FeatureCollection', features: fs });
  const box = $('#measbox');
  if (!p.length) { box.hidden = false; box.innerHTML = '<span class="sans" style="color:#8b949e">Meranie: klikni na prvý bod</span><button id="mx">Ukončiť</button>'; }
  else { const len = p.length > 1 ? perim(p) : 0, ar = p.length > 2 ? areaM([...p, p[0]]) : 0; box.hidden = false;
    box.innerHTML = `<span>Dĺžka <b>${nf(len, 1)} m</b></span>${ar ? `<span>Plocha <b>${nf(ar, 0)} m²</b></span>` : ''}<button id="mu">Späť</button><button id="mx">Ukončiť</button>`; }
  $('#mx').onclick = measStop; $('#mu') && ($('#mu').onclick = () => { S.meas.pop(); measDraw(); });
}

boot();
})();
