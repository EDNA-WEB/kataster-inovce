/* Kataster Inovce · výpis parcely a tlač mapy v mierke · Developed by Matúš Bereš */
(() => {
'use strict';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (x, d = 0) => (+x).toLocaleString('sk-SK', { maximumFractionDigits: d, minimumFractionDigits: d });
// S-JTSK (Křovák): x = na východ, y = na juh (súradnice SVG v metroch)
const P = c => { const p = proj4('WGS84', 'SJTSK', [c[0], c[1]]); return [p[0], -p[1]]; };
const INV = (x, y) => proj4('SJTSK', 'WGS84', [x, -y]);
const YX = c => { const p = proj4('WGS84', 'SJTSK', [c[0], c[1]]); return [-p[0], -p[1]]; }; // Y, X (kladné, ako v katastri)
const polys = g => g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
const lines = g => g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : g.type === 'Polygon' ? g.coordinates : g.type === 'MultiPolygon' ? g.coordinates.flat() : [];
const cache = new WeakMap();
const proj = f => { let v = cache.get(f); if (!v) { v = polys(f.geometry).map(pl => pl.map(r => r.map(P))); cache.set(f, v); } return v; };
const bboxOf = pp => { let a = [1e12, 1e12, -1e12, -1e12]; for (const pl of pp) for (const r of pl) for (const [x, y] of r) { if (x < a[0]) a[0] = x; if (y < a[1]) a[1] = y; if (x > a[2]) a[2] = x; if (y > a[3]) a[3] = y; } return a; };
const hit = (a, b, m = 0) => a[0] - m <= b[2] && b[0] - m <= a[2] && a[1] - m <= b[3] && b[1] - m <= a[3];
const pathD = pp => pp.map(pl => pl.map(r => 'M' + r.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L') + 'Z').join('')).join('');
const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy; let t = L ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const today = () => new Date().toLocaleDateString('sk-SK');
const niceLen = m => { const p = Math.pow(10, Math.floor(Math.log10(m))); for (const k of [5, 2, 1]) if (k * p <= m) return k * p; return p; };

// severka: smer zemepisného severu v súradniciach výkresu
function northDeg(c) { const a = P(c), b = P([c[0], c[1] + 0.002]); return Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI; }

const CSS = `
@page{size:A4;margin:0}
*{box-sizing:border-box}html,body{margin:0;background:#e5e7eb;font-family:Inter,system-ui,sans-serif;color:#0f172a;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.mono{font-family:'JetBrains Mono',ui-monospace,monospace}
.bar{position:sticky;top:0;z-index:5;display:flex;gap:10px;align-items:center;justify-content:center;padding:10px;background:#0b0f14;color:#e6edf3;font-size:13px}
.bar button{font:600 13px Inter,sans-serif;border:0;border-radius:8px;padding:9px 16px;background:#2dd4bf;color:#04201c;cursor:pointer}
.bar span{color:#8b949e}
.sheet{width:210mm;min-height:297mm;margin:12px auto;background:#fff;box-shadow:0 10px 40px rgba(0,0,0,.18);padding:12mm 13mm;position:relative}
@media print{html,body{background:#fff}.bar{display:none}.sheet{margin:0;box-shadow:none;page-break-after:always}}
`;
const FONTS = `<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">`;
const BAR = t => `<div class="bar"><b>${t}</b><span>V okne tlače zvoľ „Uložiť ako PDF“.</span><button onclick="print()">Uložiť PDF / Tlačiť</button></div>`;
const AUTO = `<script>addEventListener('load',()=>{(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>setTimeout(()=>{if(!/[?&]noprint/.test(location.search)&&!window.KI_NOPRINT)print()},350))})<\/script>`;

/* ======================= VÝPIS PARCELY ======================= */
function reportHTML(ctx, r, l) {
  const { S, DR, owners, user } = ctx;
  const src = r === 'C' ? S.C : S.E, f = (r === 'C' ? S.byC : S.byE).get(l), p = f.properties;
  const pp = proj(f), outer = pp[0][0], bb = bboxOf(pp);
  const n = outer.length - 1;
  // signovaná plocha -> orientácia (pre popisy smerom von)
  let sa = 0; for (let i = 0; i < n; i++) sa += outer[i][0] * outer[i + 1][1] - outer[i + 1][0] * outer[i][1];
  const geomArea = Math.abs(sa) / 2; let per = 0; for (let i = 0; i < n; i++) per += Math.hypot(outer[i + 1][0] - outer[i][0], outer[i + 1][1] - outer[i][1]);
  const cx = (bb[0] + bb[2]) / 2, cy = (bb[1] + bb[3]) / 2;
  // mierka mapky
  const MW = 184, MH = 138, need = Math.max((bb[2] - bb[0]) * 1.5 / MW, (bb[3] - bb[1]) * 1.5 / MH) * 1000;
  const scale = [100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000, 25000, 50000].find(s => s >= need) || 50000;
  const k = scale / 1000, vw = MW * k, vh = MH * k, vb = [cx - vw / 2, cy - vh / 2, cx + vw / 2, cy + vh / 2];
  // susedia (spoločná hranica)
  const nb = [];
  for (const g of S.C.features) {
    if (g === f) continue; const gp = proj(g), gb = bboxOf(gp); if (!hit(gb, bb, 1)) continue;
    const go = gp[0][0]; let touch = false;
    for (let i = 0; i < go.length - 1 && !touch; i++) for (let j = 0; j < n; j++) if (segDist(go[i], outer[j], outer[j + 1]) < 0.35) { touch = true; break; }
    if (!touch) for (let j = 0; j < n && !touch; j++) for (let i = 0; i < go.length - 1; i++) if (segDist(outer[j], go[i], go[i + 1]) < 0.35) { touch = true; break; }
    if (touch) nb.push(g);
  }
  nb.sort((a, b) => a.properties.l.localeCompare(b.properties.l, 'sk', { numeric: true }));
  // kreslenie mapky
  const tx = mm => (mm * k).toFixed(3);
  let svg = '';
  for (const g of src.features) { if (g === f) continue; const gp = proj(g); if (!hit(bboxOf(gp), vb)) continue; svg += `<path d="${pathD(gp)}" fill="${nb.includes(g) ? '#f1f5f9' : 'none'}" stroke="#64748b" stroke-width="${tx(0.18)}"/>`; }
  for (const g of S.R?.features || []) for (const ln of lines(g.geometry)) { const q = ln.map(P); svg += `<polyline points="${q.map(c => c[0].toFixed(1) + ',' + c[1].toFixed(1)).join(' ')}" fill="none" stroke="#94a3b8" stroke-width="${tx(0.7)}" stroke-opacity=".35" stroke-linecap="round"/>`; }
  for (const g of src.features) { if (g === f) continue; const gp = proj(g), q = P(g.properties.p); if (q[0] < vb[0] || q[0] > vb[2] || q[1] < vb[1] || q[1] > vb[3]) continue; if (!hit(bboxOf(gp), vb)) continue; svg += `<text x="${q[0].toFixed(2)}" y="${q[1].toFixed(2)}" font-size="${tx(2.3)}" fill="#475569" text-anchor="middle" dominant-baseline="middle" font-family="Inter">${esc(g.properties.l)}</text>`; }
  svg += `<path d="${pathD(pp)}" fill="rgba(217,70,239,.14)" stroke="#a21caf" stroke-width="${tx(0.6)}" stroke-linejoin="round"/>`;
  // dĺžky strán + čísla bodov
  const sgn = sa > 0 ? 1 : -1, many = n > 40;
  for (let i = 0; i < n && !many; i++) {
    const a = outer[i], b = outer[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 3.2 * k) continue;
    let ang = Math.atan2(dy, dx) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
    const nx = -dy / L * sgn * -1, ny = dx / L * sgn * -1, o = 1.9 * k, mx = (a[0] + b[0]) / 2 + nx * o, my = (a[1] + b[1]) / 2 + ny * o;
    svg += `<text x="${mx.toFixed(2)}" y="${my.toFixed(2)}" transform="rotate(${ang.toFixed(1)} ${mx.toFixed(2)} ${my.toFixed(2)})" font-size="${tx(2.2)}" fill="#701a75" font-weight="600" text-anchor="middle" dominant-baseline="middle" font-family="Inter">${nf(L, 2)}</text>`;
  }
  const ccx = outer.slice(0, n).reduce((s, c) => s + c[0], 0) / n, ccy = outer.slice(0, n).reduce((s, c) => s + c[1], 0) / n;
  const placed = [];
  for (let i = 0; i < n; i++) {
    const [x, y] = outer[i]; svg += `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${tx(0.8)}" fill="#fff" stroke="#a21caf" stroke-width="${tx(0.35)}"/>`;
    if (!many) { const dx = x - ccx, dy = y - ccy, L = Math.hypot(dx, dy) || 1, lx = x + dx / L * 2.6 * k, ly = y + dy / L * 2.6 * k; if (placed.some(q => Math.hypot(q[0] - lx, q[1] - ly) < 2.6 * k)) continue; placed.push([lx, ly]); svg += `<text x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" font-size="${tx(2.1)}" font-weight="700" fill="#0f172a" text-anchor="middle" dominant-baseline="middle" font-family="Inter">${i + 1}</text>`; }
  }
  const lp = P(p.p);
  svg += `<text x="${lp[0].toFixed(2)}" y="${lp[1].toFixed(2)}" font-size="${tx(3.6)}" font-weight="700" fill="#86198f" text-anchor="middle" dominant-baseline="middle" font-family="Inter" paint-order="stroke" stroke="#fff" stroke-width="${tx(0.9)}">${r} ${esc(l)}</text>`;
  const sb = niceLen(vw / 5);
  const nd = northDeg(p.p);
  const adr = S.adrByC?.get(l);
  const d = r === 'C' ? (DR[p.d] || ['—'])[0] : 'Register E (pôvodná parcela)';
  const own = owners?.owners?.filter(o => o.name) || [];
  const row = (a, b) => `<tr><th>${a}</th><td>${b}</td></tr>`;
  const coords = outer.slice(0, n).map((c, i) => { const yx = YX(f.geometry.type === 'Polygon' ? f.geometry.coordinates[0][i] : f.geometry.coordinates[0][0][i]); const b = outer[i + 1]; return `<tr><td>${i + 1}</td><td>${nf(yx[0], 2)}</td><td>${nf(yx[1], 2)}</td><td>${nf(Math.hypot(b[0] - c[0], b[1] - c[1]), 2)}</td></tr>`; }).join('');
  const DRc = g => (DR[g.properties.d] || ['—'])[0];
  return `<!DOCTYPE html><html lang="sk"><head><meta charset="utf-8"><title>Výpis parcely ${r} ${esc(l)} – k.ú. Inovce</title>${FONTS}<style>${CSS}
.hd{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #0f172a;padding-bottom:4mm}
.hd .k{font-size:8.5pt;letter-spacing:.14em;text-transform:uppercase;color:#0d9488;font-weight:700}
.hd h1{margin:1mm 0 0;font-size:22pt;letter-spacing:-.02em}.hd h1 em{font-style:normal;color:#94a3b8;font-weight:500;margin-right:2mm}
.hd .r{text-align:right;font-size:8.5pt;color:#475569;line-height:1.5}
.tag{display:inline-block;margin-top:2mm;font-size:8.5pt;font-weight:600;padding:1mm 2.5mm;border-radius:2mm;background:#fdf4ff;color:#86198f;border:1px solid #f0abfc}
.map{margin-top:5mm;border:1px solid #cbd5e1;border-radius:2mm;position:relative;overflow:hidden;height:${MH}mm}
.map svg{display:block;width:100%;height:100%}
.na{position:absolute;right:4mm;top:4mm;width:11mm;text-align:center;font-size:7pt;font-weight:700}
.sc{position:absolute;left:4mm;bottom:3.5mm;font-size:7pt;color:#334155;background:rgba(255,255,255,.85);padding:1mm 2mm;border-radius:1mm}
.sc i{display:block;height:1.6mm;width:${(sb / k).toFixed(2)}mm;border:.25mm solid #0f172a;background:linear-gradient(90deg,#0f172a 50%,#fff 50%);margin-bottom:.8mm}
.ms{position:absolute;right:4mm;bottom:3.5mm;font-size:7.5pt;font-weight:600;background:rgba(255,255,255,.85);padding:1mm 2mm;border-radius:1mm}
.g{display:grid;grid-template-columns:1fr 1fr;gap:6mm;margin-top:5mm}
h2{font-size:8.5pt;letter-spacing:.12em;text-transform:uppercase;color:#64748b;margin:0 0 2mm;font-weight:700}
table{width:100%;border-collapse:collapse;font-size:8.8pt}th,td{text-align:left;padding:1.3mm 1.5mm;border-bottom:1px solid #e2e8f0;vertical-align:top}th{color:#64748b;font-weight:500;width:42%}
.ct th,.ct td{text-align:right;font-family:'JetBrains Mono',monospace;font-size:8pt;width:auto}.ct thead th{color:#64748b;font-family:Inter;font-weight:600;border-bottom:1.5px solid #0f172a}
.ct td:first-child,.ct th:first-child{text-align:center;width:9mm}
.big{font-size:15pt;font-weight:700}.mono{font-size:8.5pt}
.nb{columns:2;column-gap:5mm;font-size:8.5pt;margin:0;padding:0;list-style:none}.nb li{padding:1.1mm 0;border-bottom:1px solid #f1f5f9;break-inside:avoid}.nb b{display:block}.nb span{display:block;color:#64748b;font-size:7.5pt}
.own td:last-child{text-align:right;font-family:'JetBrains Mono',monospace}
.ft{position:absolute;left:13mm;right:13mm;bottom:9mm;border-top:1px solid #cbd5e1;padding-top:2.5mm;font-size:7pt;color:#64748b;display:flex;justify-content:space-between;gap:8mm;line-height:1.45}
.sheet.p2{padding-top:14mm}
</style></head><body>${BAR(`Výpis parcely ${r} ${esc(l)}`)}
<div class="sheet">
  <div class="hd"><div><div class="k">Výpis parcely · informatívny</div><h1><em>${r}</em>${esc(l)}</h1><span class="tag">${esc(d)}</span></div>
    <div class="r"><b style="color:#0f172a;font-size:10pt">k.ú. Inovce</b> · 821284<br>Obec Inovce · okres Sobrance<br>Košický kraj<br>Vyhotovené ${today()}</div></div>
  <div class="map"><svg viewBox="${vb[0].toFixed(2)} ${vb[1].toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}" preserveAspectRatio="xMidYMid slice">${svg}</svg>
    <div class="na"><svg width="11mm" height="14mm" viewBox="-10 -14 20 28" style="transform:rotate(${nd.toFixed(1)}deg)"><path d="M0 -12 L6 8 L0 4 L-6 8Z" fill="#0f172a"/><path d="M0 -12 L0 4 L-6 8Z" fill="#94a3b8"/></svg><div>S</div></div>
    <div class="sc"><i></i>${nf(sb)} m</div><div class="ms">M 1 : ${nf(scale)}</div></div>
  <div class="g">
    <div><h2>Údaje o parcele</h2><table>
      ${row('Výmera (kataster)', `<span class="big">${nf(p.a ?? geomArea)} m²</span>`)}
      ${row('Obvod', nf(per, 2) + ' m')}
      ${r === 'C' ? row('Druh pozemku', esc(d)) + row('Umiestnenie', p.z ? 'v zastavanom území obce' : 'mimo zastavaného územia') : ''}
      ${adr ? row('Adresa', 'Inovce, súp. č. ' + esc(adr.join(', '))) : ''}
      ${row('Počet lomových bodov', n)}
      ${row('Definičný bod (Y; X)', `<span class="mono">${YX(p.p).map(v => nf(v, 2)).join('; ')}</span>`)}
      ${owners?.lv ? row('List vlastníctva', `<b>${esc(owners.lv)}</b>`) : ''}
    </table></div>
    <div><h2>Vlastníci</h2>${user ? (own.length ? `<table class="own">${own.map(o => `<tr><td>${esc(o.name)}</td><td>${esc(o.share)}</td></tr>`).join('')}</table>${owners.verified ? `<div style="font-size:7.5pt;color:#64748b;margin-top:1.5mm">Overené v ZBGIS: ${esc(owners.verified)}</div>` : ''}` : '<div style="font-size:9pt;color:#64748b">Zatiaľ nedoplnení.</div>') : '<div style="font-size:9pt;color:#64748b">Dostupné po prihlásení schváleného používateľa.</div>'}
      <h2 style="margin-top:5mm">Susedné parcely (${nb.length})</h2>
      <ul class="nb">${nb.slice(0, 24).map(g => `<li><b>C ${esc(g.properties.l)}</b><span>${esc(DRc(g))} · ${nf(g.properties.a || 0)} m²</span></li>`).join('') || '<li>—</li>'}</ul>${nb.length > 24 ? `<div style="font-size:7.5pt;color:#64748b">+ ďalších ${nb.length - 24}</div>` : ''}</div>
  </div>
  <div class="ft"><div>Informatívny výpis – nie je verejnou listinou ani geometrickým plánom. Súradnice v S-JTSK (EPSG:5514), dĺžky vypočítané z vektorovej katastrálnej mapy.</div><div style="text-align:right;white-space:nowrap">Zdroj: ÚGKK SR (CC BY 4.0), Register adries MV SR<br>Kataster Inovce · Developed by Matúš Bereš</div></div>
</div>
<div class="sheet p2">
  <h2>Súradnice lomových bodov · S-JTSK</h2>
  <table class="ct"><thead><tr><th>Č.</th><th>Y [m]</th><th>X [m]</th><th>Dĺžka k ďalšiemu bodu [m]</th></tr></thead><tbody>${coords}</tbody></table>
  <div class="ft"><div>Parcela ${r} ${esc(l)} · k.ú. Inovce (821284) · strana 2</div><div>Kataster Inovce · Developed by Matúš Bereš</div></div>
</div>${AUTO}</body></html>`;
}

/* ======================= VÝKRES V MIERKE ======================= */
const PAPER = { A4: [210, 297], A3: [297, 420] };
function frameSize(o) { let [w, h] = PAPER[o.format]; if (o.orient === 'land') [w, h] = [h, w]; return { pw: w, ph: h, fw: w - 20, fh: h - 20 }; }
function frameLngLat(center, o) {
  const { fw, fh } = frameSize(o), k = o.scale / 1000, c = P(center), hw = fw * k / 2, hh = fh * k / 2;
  return [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh], [-hw, -hh]].map(([dx, dy]) => INV(c[0] + dx, c[1] + dy));
}
function planHTML(ctx, center, o) {
  const { S, M } = ctx, { pw, ph, fw, fh } = frameSize(o), k = o.scale / 1000, c = P(center);
  const vw = fw * k, vh = fh * k, vb = [c[0] - vw / 2, c[1] - vh / 2, c[0] + vw / 2, c[1] + vh / 2], tx = mm => (mm * k).toFixed(3);
  let svg = '';
  const vis = [];
  for (const g of S.C.features) { const gp = proj(g); if (!hit(bboxOf(gp), vb)) continue; vis.push(g); if (g.properties.d === 9) svg += `<path d="${pathD(gp)}" fill="#ffedd5" stroke="none"/>`; }
  if (o.roads) for (const g of S.R?.features || []) for (const ln of lines(g.geometry)) { const q = ln.map(P); const main = /primary|secondary|tertiary|trunk/.test(g.properties.hw), trk = g.properties.hw === 'track';
    svg += `<polyline points="${q.map(c => c[0].toFixed(1) + ',' + c[1].toFixed(1)).join(' ')}" fill="none" stroke="${main ? '#fde68a' : trk ? '#e2e8f0' : '#e5e7eb'}" stroke-width="${tx(main ? 2.4 : trk ? 0.8 : 1.6)}" stroke-linecap="round" stroke-linejoin="round"${trk ? ` stroke-dasharray="${tx(1.5)} ${tx(1)}"` : ''}/>`; }
  for (const g of vis) svg += `<path d="${pathD(proj(g))}" fill="none" stroke="#0f172a" stroke-width="${tx(0.16)}" stroke-linejoin="round"/>`;
  if (o.e) for (const g of S.E.features) { const gp = proj(g); if (!hit(bboxOf(gp), vb)) continue; svg += `<path d="${pathD(gp)}" fill="none" stroke="#ea580c" stroke-opacity=".7" stroke-width="${tx(0.13)}" stroke-dasharray="${tx(1.2)} ${tx(0.7)}"/>`; }
  for (const g of S.KU?.features || [S.KU]) if (g?.geometry) for (const ln of lines(g.geometry)) { const q = ln.map(P); svg += `<polyline points="${q.map(c => c[0].toFixed(1) + ',' + c[1].toFixed(1)).join(' ')}" fill="none" stroke="#0d9488" stroke-width="${tx(0.7)}" stroke-dasharray="${tx(4)} ${tx(1)} ${tx(0.6)} ${tx(1)}"/>`; }
  for (const g of vis) { const q = P(g.properties.p); if (q[0] < vb[0] || q[0] > vb[2] || q[1] < vb[1] || q[1] > vb[3]) continue; svg += `<text x="${q[0].toFixed(2)}" y="${q[1].toFixed(2)}" font-size="${tx(o.scale >= 5000 ? 1.5 : 2.1)}" fill="#0f172a" text-anchor="middle" dominant-baseline="middle" font-family="Inter">${esc(g.properties.l)}</text>`; }
  if (o.adr && o.scale <= 2000) for (const a of S.AD || []) { const q = P([a.x, a.y]); if (q[0] < vb[0] || q[0] > vb[2] || q[1] < vb[1] || q[1] > vb[3]) continue; svg += `<circle cx="${q[0].toFixed(2)}" cy="${q[1].toFixed(2)}" r="${tx(1.9)}" fill="#fff" stroke="#b45309" stroke-width="${tx(0.3)}"/><text x="${q[0].toFixed(2)}" y="${q[1].toFixed(2)}" font-size="${tx(1.8)}" font-weight="700" fill="#b45309" text-anchor="middle" dominant-baseline="central" font-family="Inter">${esc(a.s)}</text>`; }
  // súradnicová sieť (krížiky) a popisy na okraji
  const step = { 500: 50, 1000: 100, 2000: 200, 5000: 500 }[o.scale] || niceLen(vw / 6);
  let grid = '', tick = '';
  for (let x = Math.ceil(vb[0] / step) * step; x < vb[2]; x += step) for (let y = Math.ceil(vb[1] / step) * step; y < vb[3]; y += step) grid += `<path d="M${x - 2 * k} ${y}h${4 * k}M${x} ${y - 2 * k}v${4 * k}" stroke="#0f172a" stroke-width="${tx(0.15)}"/>`;
  for (let x = Math.ceil(vb[0] / step) * step; x < vb[2]; x += step) tick += `<div class="tk t" style="left:${((x - vb[0]) / k + 10).toFixed(2)}mm">Y ${nf(-x, 0)}</div>`;
  for (let y = Math.ceil(vb[1] / step) * step; y < vb[3]; y += step) tick += `<div class="tk l" style="top:${((y - vb[1]) / k + 10).toFixed(2)}mm">X ${nf(y, 0)}</div>`;
  const sb = niceLen(vw / 6), nd = northDeg(center), land = o.orient === 'land';
  const sizeCss = `${pw}mm ${ph}mm`;
  return `<!DOCTYPE html><html lang="sk"><head><meta charset="utf-8"><title>Výkres ${o.format} M 1:${o.scale} – k.ú. Inovce</title>${FONTS}<style>${CSS}
@page{size:${sizeCss};margin:0}
.sheet{width:${pw}mm;height:${ph}mm;min-height:0;padding:0;overflow:hidden}
.fr{position:absolute;left:10mm;top:10mm;width:${fw}mm;height:${fh}mm;border:.5mm solid #0f172a;overflow:hidden;background:#fff}
.fr svg{display:block;width:100%;height:100%}
.tk{position:absolute;font:600 5.5pt 'JetBrains Mono',monospace;color:#334155;white-space:nowrap}
.tk.t{top:6.4mm;transform:translateX(-50%)}.tk.l{left:1.6mm;transform:translateY(-50%) rotate(-90deg);transform-origin:center;width:0;display:flex;justify-content:center}
.tb{position:absolute;right:10mm;bottom:10mm;width:${land ? 92 : 84}mm;background:#fff;border-left:.5mm solid #0f172a;border-top:.5mm solid #0f172a;font-size:7pt}
.tb .h{background:#0f172a;color:#fff;padding:2mm 3mm}.tb .h b{display:block;font-size:10.5pt;letter-spacing:.02em}.tb .h span{color:#5eead4;font-size:6.5pt;letter-spacing:.14em;text-transform:uppercase;font-weight:700}
.tb table{width:100%;border-collapse:collapse}.tb td{padding:1.1mm 3mm;border-bottom:.2mm solid #cbd5e1}.tb td:first-child{color:#64748b;width:30mm}.tb tr:last-child td{border-bottom:0}
.lg{position:absolute;left:10mm;bottom:10mm;background:#fff;border-right:.5mm solid #0f172a;border-top:.5mm solid #0f172a;padding:2.5mm 3mm;font-size:6.8pt;line-height:1.9}
.lg i{display:inline-block;width:8mm;height:0;vertical-align:middle;margin-right:2mm}
.sc{margin-top:1.5mm;font-size:6.5pt}.sc i{display:block;width:${(sb / k).toFixed(2)}mm;height:1.5mm;border:.25mm solid #0f172a;background:linear-gradient(90deg,#0f172a 25%,#fff 25%,#fff 50%,#0f172a 50%,#0f172a 75%,#fff 75%);margin:0 0 .6mm}
.na{position:absolute;right:15mm;top:15mm;width:14mm;text-align:center;font:700 8pt Inter;background:rgba(255,255,255,.9);border-radius:2mm;padding:1.5mm 0}
</style></head><body>${BAR(`Výkres ${o.format} · M 1 : ${nf(o.scale)}`)}
<div class="sheet">${tick}
  <div class="fr"><svg viewBox="${vb[0].toFixed(2)} ${vb[1].toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}">${svg}${grid}</svg></div>
  <div class="na"><svg width="10mm" height="13mm" viewBox="-10 -14 20 28" style="transform:rotate(${nd.toFixed(1)}deg)"><path d="M0 -12 L6 8 L0 4 L-6 8Z" fill="#0f172a"/><path d="M0 -12 L0 4 L-6 8Z" fill="#94a3b8"/></svg><div>S</div></div>
  <div class="lg"><div><i style="border-top:.4mm solid #0f172a"></i>hranica parcely registra C</div>
    ${o.e ? '<div><i style="border-top:.4mm dashed #ea580c"></i>parcela registra E</div>' : ''}
    <div><i style="border-top:.7mm dashed #0d9488"></i>hranica katastrálneho územia</div>
    <div><i style="height:2.5mm;background:#ffedd5;border:.2mm solid #0f172a"></i>zastavaná plocha a nádvorie</div>
    ${o.adr && o.scale <= 2000 ? '<div><i style="width:3mm;height:3mm;border-radius:50%;border:.3mm solid #b45309;margin-left:2.5mm;margin-right:4.5mm"></i>súpisné číslo domu</div>' : ''}
    ${o.roads ? '<div><i style="border-top:1.2mm solid #fde68a"></i>cesta (OpenStreetMap)</div>' : ''}
    <div class="sc"><i></i>0 &nbsp;·&nbsp; ${nf(sb / 2)} &nbsp;·&nbsp; ${nf(sb)} m</div></div>
  <div class="tb"><div class="h"><span>Informatívny výkres</span><b>Katastrálna mapa · k.ú. Inovce</b></div><table>
    <tr><td>Katastrálne územie</td><td><b>Inovce (821284)</b></td></tr>
    <tr><td>Obec / okres</td><td>Inovce · Sobrance</td></tr>
    <tr><td>Mierka</td><td><b>1 : ${nf(o.scale)}</b> · ${o.format}</td></tr>
    <tr><td>Súradnicový systém</td><td>S-JTSK (EPSG:5514)</td></tr>
    <tr><td>Stav údajov</td><td>${M?.updated ? new Date(M.updated).toLocaleDateString('sk-SK') : '—'} · ÚGKK SR (CC BY 4.0)</td></tr>
    <tr><td>Vyhotovené</td><td>${today()} · Kataster Inovce</td></tr>
    <tr><td colspan="2" style="color:#64748b;font-size:6pt">Nie je verejnou listinou ani geometrickým plánom. Developed by Matúš Bereš</td></tr></table></div>
</div>${AUTO}</body></html>`;
}

function open(html) {
  const w = window.open('', '_blank');
  if (!w) { alert('Prehliadač zablokoval nové okno. Povoľ vyskakovacie okná pre túto stránku.'); return; }
  w.document.open(); w.document.write(html); w.document.close();
}
window.KIPrint = { reportHTML, planHTML, frameLngLat, frameSize, open };
})();
