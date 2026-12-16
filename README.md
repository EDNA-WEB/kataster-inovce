# Kataster Inovce

Profesionálna katastrálna mapa k.ú. Inovce (821284) – parcely C a E, druh pozemku, cesty, sledovanie zmien a ručne doplnení vlastníci.

- Web: statické súbory (`index.html`, `app.js`, `style.css`), nasadené na Vercel.
- Dáta: `data/` – každú noc ich pomaly obnoví GitHub Actions (`scripts/update-data.mjs`), jeden dopyt naraz s pauzou.
- Zdroje: ÚGKK SR (INSPIRE WFS, CC BY 4.0), ortofoto GKÚ/NLC (ZBGIS), cesty © OpenStreetMap prispievatelia (ODbL).

Developed by Matúš Bereš

## Adresy (súpisné čísla)
`data/adresy.json` – 97 adries obce Inovce z otvorených dát **Registra adries** (MV SR, dataset „Adresy podľa krajov“, Košický kraj, stiahnuté 16. 12. 2026). Každý adresný bod je priradený k parcele C, na ktorej leží.
