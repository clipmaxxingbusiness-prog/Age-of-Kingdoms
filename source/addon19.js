// ======================================================================
// v19.0 — GRAPHICS OVERHAUL: per-civ architecture (23 families, 40 civs),
//         pixel-art render mode (toggle with P), outlined resources
// ======================================================================
const O19 = '#1a120c', sh19 = shadeHexColor;

// ------------------------------------------------------------ per-civ architecture specs
// fam = which family of shapes. mat = wall material. wall/roof/trim/acc = colours. door/win = openings. sym = holy symbol.
const CIV19 = {
    franks:      { fam: 'gothic',  mat: 'stone',  wall: '#a8a298', roof: '#3f5f94', trim: '#3b3a36', acc: '#e8c34a', door: 'point', win: 'point', sym: 'cross' },
    britons:     { fam: 'timber',  mat: 'frame',  wall: '#e6e0cc', roof: '#8a6a3a', trim: '#3a2514', acc: '#9aa84a', door: 'rect', win: 'lat', sym: 'cross', thatch: true },
    burgundians: { fam: 'gothic',  mat: 'stone',  wall: '#cfc8b4', roof: '#b8442e', trim: '#4a3a2a', acc: '#e0b04a', door: 'point', win: 'point', sym: 'cross', diamond: true },
    lithuanians: { fam: 'gothic',  mat: 'brick',  wall: '#a9573e', roof: '#3d3a3a', trim: '#2b1d17', acc: '#d9c9a0', door: 'point', win: 'slit', sym: 'cross' },
    teutons:     { fam: 'timber',  mat: 'frame',  wall: '#d8cfba', roof: '#8a3b24', trim: '#3d2314', acc: '#c9a24a', door: 'rect', win: 'lat', sym: 'cross', steep: 1.3 },
    bohemians:   { fam: 'timber',  mat: 'frame',  wall: '#d9d2bd', roof: '#5a7a6a', trim: '#4a2a1a', acc: '#c9b04a', door: 'point', win: 'lat', sym: 'cross', steep: 1.5 },
    poles:       { fam: 'timber',  mat: 'plaster',wall: '#dfd2b4', roof: '#9a3b2a', trim: '#7a2a20', acc: '#d9c28a', door: 'arch', win: 'arch', sym: 'cross', steep: 1.1 },
    vikings:     { fam: 'norse',   mat: 'logs',   wall: '#7a5a38', roof: '#43403a', trim: '#2f2216', acc: '#c9a24a', door: 'rect', win: 'slit', sym: 'none' },
    goths:       { fam: 'norse',   mat: 'planks', wall: '#85705a', roof: '#6a4a30', trim: '#4a1a1a', acc: '#b8a060', door: 'rect', win: 'slit', sym: 'cross', turf: true },
    slavs:       { fam: 'slavic',  mat: 'logs',   wall: '#8e6137', roof: '#5a3d26', trim: '#1d5c3a', acc: '#2a8f84', door: 'arch', win: 'lat', sym: 'onion' },
    magyars:     { fam: 'slavic',  mat: 'planks', wall: '#b09a72', roof: '#7a2a24', trim: '#5a1a1a', acc: '#d9b84a', door: 'arch', win: 'lat', sym: 'cross', noOnion: true },
    byzantines:  { fam: 'terra',   mat: 'brick',  wall: '#d4bc90', roof: '#b4452e', trim: '#8a6a2a', acc: '#e0b83a', door: 'arch', win: 'arch', sym: 'cross', domeCivic: true },
    spanish:     { fam: 'terra',   mat: 'plaster',wall: '#f1e8d3', roof: '#b9542d', trim: '#8a4a2a', acc: '#d9a84a', door: 'arch', win: 'arch', sym: 'cross', bellgable: true },
    italians:    { fam: 'terra',   mat: 'plaster',wall: '#e3c79a', roof: '#c04a2e', trim: '#8a5a3a', acc: '#e8d9a8', door: 'arch', win: 'arch', sym: 'cross', campanile: true },
    portuguese:  { fam: 'terra',   mat: 'plaster',wall: '#f4efe0', roof: '#cc5535', trim: '#2a5ea8', acc: '#2a5ea8', door: 'arch', win: 'arch', sym: 'cross', tiles: true },
    sicilians:   { fam: 'terra',   mat: 'stone',  wall: '#d8c08a', roof: '#b0372a', trim: '#6a5a2a', acc: '#c0372a', door: 'point', win: 'arch', sym: 'cross', domeCivic: true, redDome: true },
    turks:       { fam: 'dome',    mat: 'plaster',wall: '#ebe0c8', roof: '#6f8c9a', trim: '#0f766e', acc: '#c9a24a', door: 'point', win: 'point', sym: 'crescent', minaret: true },
    persians:    { fam: 'dome',    mat: 'plaster',wall: '#e8dcc0', roof: '#2a9d9a', trim: '#1e5aa8', acc: '#e0c050', door: 'point', win: 'point', sym: 'crescent', iwan: true },
    saracens:    { fam: 'dome',    mat: 'stone',  wall: '#dcc791', roof: '#2a8a62', trim: '#1f6a4a', acc: '#e0c050', door: 'horse', win: 'horse', sym: 'crescent', minaret: true },
    berbers:     { fam: 'kasbah',  mat: 'mud',    wall: '#c4a070', roof: '#a8855a', trim: '#6a4326', acc: '#3a7a8a', door: 'horse', win: 'slit', sym: 'crescent' },
    malians:     { fam: 'mud',     mat: 'mud',    wall: '#b98a5c', roof: '#a8784a', trim: '#4a2e1a', acc: '#e8dcc0', door: 'trap', win: 'slit', sym: 'crescent' },
    ethiopians:  { fam: 'tukul',   mat: 'stone',  wall: '#b09266', roof: '#c4a24e', trim: '#4a2a1a', acc: '#a8322a', door: 'rect', win: 'cross', sym: 'ethcross' },
    celts:       { fam: 'celt',    mat: 'stone',  wall: '#8a937e', roof: '#b39a52', trim: '#2f5d34', acc: '#4a8a4a', door: 'rect', win: 'slit', sym: 'celtic' },
    chinese:     { fam: 'pagoda',  mat: 'plaster',wall: '#a63330', roof: '#3d6a58', trim: '#d9b24a', acc: '#d9b24a', door: 'moon', win: 'lat', sym: 'none', tiers: 3 },
    japanese:    { fam: 'pagoda',  mat: 'frame',  wall: '#efe9de', roof: '#3a3e48', trim: '#1c1a1a', acc: '#a8322a', door: 'rect', win: 'lat', sym: 'none', tiers: 3, plain: true },
    koreans:     { fam: 'pagoda',  mat: 'plaster',wall: '#f1eee2', roof: '#4a5058', trim: '#2a6f6a', acc: '#c04a3a', door: 'rect', win: 'lat', sym: 'none', tiers: 2, wide: true },
    vietnamese:  { fam: 'pagoda',  mat: 'planks', wall: '#8a5a3a', roof: '#9a4a30', trim: '#4a2a14', acc: '#d9b24a', door: 'arch', win: 'lat', sym: 'none', tiers: 2, wide: true },
    burmese:     { fam: 'burma',   mat: 'planks', wall: '#8a5a30', roof: '#a33a2c', trim: '#e0b83a', acc: '#e0b83a', door: 'arch', win: 'lat', sym: 'stupa' },
    khmer:       { fam: 'khmer',   mat: 'fitted', wall: '#9a7a5a', roof: '#8a6e50', trim: '#5a4430', acc: '#b9a074', door: 'rect', win: 'slit', sym: 'lotus' },
    malay:       { fam: 'malay',   mat: 'planks', wall: '#a2713f', roof: '#7a5a2a', trim: '#4a2a14', acc: '#d9b24a', door: 'arch', win: 'lat', sym: 'crescent' },
    mongols:     { fam: 'yurt',    mat: 'felt',   wall: '#ebe4d2', roof: '#d9ceb0', trim: '#2b5aa0', acc: '#a8322a', door: 'rect', win: 'none', sym: 'none' },
    cumans:      { fam: 'yurt',    mat: 'felt',   wall: '#c9b48a', roof: '#a8905e', trim: '#7a2a24', acc: '#d9b24a', door: 'rect', win: 'none', sym: 'none', banner: true },
    tatars:      { fam: 'yurt',    mat: 'felt',   wall: '#e6e8e0', roof: '#4aa0a8', trim: '#1e5a6a', acc: '#d9b24a', door: 'rect', win: 'none', sym: 'crescent' },
    huns:        { fam: 'tent',    mat: 'hide',   wall: '#8e7248', roof: '#6a5230', trim: '#3a2a18', acc: '#d9d2bd', door: 'rect', win: 'none', sym: 'none' },
    aztecs:      { fam: 'meso',    mat: 'stone',  wall: '#c7b48c', roof: '#a8322a', trim: '#5a3a24', acc: '#2a8a7a', door: 'trap', win: 'none', sym: 'sun' },
    mayans:      { fam: 'maya',    mat: 'stone',  wall: '#aeb49e', roof: '#7a8068', trim: '#2f6b4a', acc: '#2a8a5a', door: 'corbel', win: 'none', sym: 'sun' },
    incas:       { fam: 'inca',    mat: 'fitted', wall: '#9d968a', roof: '#c9ae5c', trim: '#6b4a2a', acc: '#b8322a', door: 'trap', win: 'trap', sym: 'sun' },
    indians:     { fam: 'indian',  mat: 'stone',  wall: '#d99f84', roof: '#f0e6d0', trim: '#b45309', acc: '#f0e6d0', door: 'scallop', win: 'scallop', sym: 'wheel' },
    bengalis:    { fam: 'bengal',  mat: 'mud',    wall: '#c28a5a', roof: '#d2b05a', trim: '#6a3a1a', acc: '#d9b24a', door: 'arch', win: 'lat', sym: 'wheel' },
    dravidians:  { fam: 'gopuram', mat: 'stone',  wall: '#d9b88f', roof: '#c9a67a', trim: '#a8322a', acc: '#f0e6d0', door: 'rect', win: 'niche', sym: 'wheel' }
};
Object.keys(CIV_DEFS).forEach(k => { if (!CIV19[k]) CIV19[k] = CIV19.franks; });

// building class
const TCLS19 = { house: 'house', town_center: 'civic', castle: 'civic', university: 'civic', barracks: 'hall', archery_range: 'hall', stable: 'hall', blacksmith: 'hall', market: 'hall', siege_workshop: 'hall', monastery: 'holy', watch_tower: 'tower', mill: 'mill', lumber_camp: 'camp', mining_camp: 'camp' };
// which roof shape each family puts on each class of building
const ROOFS19 = {
    gothic:  { house: 'gableF', hall: 'gableS', civic: 'gableS', holy: 'gableS', tower: 'cone' },
    timber:  { house: 'gableF', hall: 'gableS', civic: 'gableF', holy: 'gableS', tower: 'cone' },
    norse:   { house: 'gableF', hall: 'gableS', civic: 'gableS', holy: 'gableS', tower: 'gableF' },
    slavic:  { house: 'gableF', hall: 'gableS', civic: 'gableS', holy: 'gableS', tower: 'cone' },
    terra:   { house: 'hip',    hall: 'gableS', civic: 'hip',    holy: 'gableS', tower: 'hip' },
    dome:    { house: 'dome',   hall: 'dome',   civic: 'dome',   holy: 'dome',   tower: 'dome' },
    kasbah:  { house: 'flat',   hall: 'flat',   civic: 'flat',   holy: 'dome',   tower: 'flat' },
    mud:     { house: 'flat',   hall: 'flat',   civic: 'flat',   holy: 'flat',   tower: 'flat' },
    tukul:   { house: 'cone',   hall: 'hip',    civic: 'hip',    holy: 'flat',   tower: 'cone' },
    celt:    { house: 'cone',   hall: 'gableS', civic: 'cone',   holy: 'cone',   tower: 'cone' },
    pagoda:  { house: 'pagoda', hall: 'pagoda', civic: 'pagoda', holy: 'pagoda', tower: 'pagoda' },
    burma:   { house: 'pagoda', hall: 'pagoda', civic: 'pagoda', holy: 'pagoda', tower: 'pagoda' },
    khmer:   { house: 'gableF', hall: 'gableS', civic: 'tiers',  holy: 'tiers',  tower: 'tiers' },
    malay:   { house: 'horn',   hall: 'horn',   civic: 'horn',   holy: 'dome',   tower: 'horn' },
    yurt:    { house: 'cone',   hall: 'cone',   civic: 'cone',   holy: 'cone',   tower: 'cone' },
    tent:    { house: 'cone',   hall: 'cone',   civic: 'cone',   holy: 'cone',   tower: 'cone' },
    meso:    { house: 'gableS', hall: 'steps',  civic: 'steps',  holy: 'steps',  tower: 'steps' },
    maya:    { house: 'gableS', hall: 'steps',  civic: 'steps',  holy: 'steps',  tower: 'steps' },
    inca:    { house: 'gableF', hall: 'gableS', civic: 'gableS', holy: 'gableS', tower: 'gableF' },
    indian:  { house: 'flat',   hall: 'flat',   civic: 'dome',   holy: 'dome',   tower: 'dome' },
    bengal:  { house: 'bengal', hall: 'bengal', civic: 'bengal', holy: 'tiers',  tower: 'bengal' },
    gopuram: { house: 'flat',   hall: 'flat',   civic: 'tiers',  holy: 'tiers',  tower: 'tiers' }
};

// ------------------------------------------------------------ drawing primitives (oblique view: z maps straight up the screen)
function path19(pts, fill, lw, stroke) {
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (lw !== 0) { ctx.strokeStyle = stroke || O19; ctx.lineWidth = lw || 1.4; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function line19(x1, y1, x2, y2, col, w) { ctx.strokeStyle = col; ctx.lineWidth = w || 1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function disc19(x, y, r, fill, lw) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw !== 0) { ctx.strokeStyle = O19; ctx.lineWidth = lw || 1.2; ctx.stroke(); } }
function hgrad19(x0, x1, c0, c1, c2) { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, c0); g.addColorStop(0.5, c1); g.addColorStop(1, c2); return g; }

// textured front wall face
function wallFace19(x0, y0, w, hgt, mat, col, trim, seed) {
    const g = ctx.createLinearGradient(0, y0, 0, y0 + hgt); g.addColorStop(0, sh19(col, 4)); g.addColorStop(1, sh19(col, -32));
    ctx.fillStyle = g; ctx.fillRect(x0, y0, w, hgt);
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, hgt); ctx.clip();
    const dk = 'rgba(0,0,0,0.24)', lt = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1;
    if (mat === 'stone' || mat === 'brick' || mat === 'fitted') {
        const rh = mat === 'brick' ? 4 : (mat === 'fitted' ? 7 : 8), bw = mat === 'brick' ? 9 : (mat === 'fitted' ? 15 : 13);
        ctx.strokeStyle = dk; ctx.beginPath();
        for (let y = y0 + rh, r = 0; y < y0 + hgt; y += rh, r++) {
            ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y);
            for (let x = x0 + (r % 2 ? bw / 2 : 0) + (mat === 'fitted' ? hash2(r, seed, 1) * 5 : 0); x < x0 + w; x += bw) { ctx.moveTo(x, y - rh); ctx.lineTo(x, y); }
        }
        ctx.stroke();
        ctx.strokeStyle = lt; ctx.beginPath(); for (let y = y0 + rh + 1; y < y0 + hgt; y += rh) { ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); } ctx.stroke();
    } else if (mat === 'planks') {
        ctx.strokeStyle = dk; ctx.beginPath(); for (let x = x0 + 5; x < x0 + w; x += 6) { ctx.moveTo(x, y0); ctx.lineTo(x, y0 + hgt); } ctx.stroke();
        ctx.strokeStyle = lt; ctx.beginPath(); for (let x = x0 + 6; x < x0 + w; x += 6) { ctx.moveTo(x, y0); ctx.lineTo(x, y0 + hgt); } ctx.stroke();
    } else if (mat === 'logs') {
        for (let y = y0 + 5; y < y0 + hgt + 5; y += 6) { ctx.strokeStyle = 'rgba(0,0,0,0.38)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke(); ctx.strokeStyle = lt; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, y - 2.4); ctx.lineTo(x0 + w, y - 2.4); ctx.stroke(); }
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; for (let y = y0 + 3; y < y0 + hgt; y += 6) { ctx.fillRect(x0, y, 2, 2); ctx.fillRect(x0 + w - 2, y, 2, 2); }
    } else if (mat === 'frame') {
        ctx.strokeStyle = trim; ctx.lineWidth = 2;
        const cols = Math.max(2, Math.round(w / 22)), cw = w / cols;
        for (let i = 0; i <= cols; i++) { ctx.beginPath(); ctx.moveTo(x0 + i * cw, y0); ctx.lineTo(x0 + i * cw, y0 + hgt); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(x0, y0 + hgt * 0.42); ctx.lineTo(x0 + w, y0 + hgt * 0.42); ctx.stroke();
        ctx.lineWidth = 1.4; for (let i = 0; i < cols; i++) { ctx.beginPath(); if (i % 2) { ctx.moveTo(x0 + i * cw, y0 + hgt * 0.42); ctx.lineTo(x0 + (i + 1) * cw, y0); } else { ctx.moveTo(x0 + i * cw, y0); ctx.lineTo(x0 + (i + 1) * cw, y0 + hgt * 0.42); } ctx.stroke(); }
    } else if (mat === 'mud') {
        for (let i = 0; i < 14; i++) { ctx.fillStyle = hash2(seed, i, 3) > 0.5 ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.10)'; ctx.fillRect(x0 + hash2(seed, i, 4) * w, y0 + hash2(seed, i, 5) * hgt, 5 + hash2(seed, i, 6) * 9, 3); }
        ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 2; for (let k = 1; k <= 2; k++) for (let x = x0 + 6; x < x0 + w - 3; x += 12) { const yy = y0 + hgt * k / 3; ctx.beginPath(); ctx.moveTo(x, yy - 2); ctx.lineTo(x, yy + 1); ctx.stroke(); }
    } else if (mat === 'felt') {
        ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); for (let x = x0 + 7; x < x0 + w; x += 9) { ctx.moveTo(x, y0); ctx.lineTo(x + 3, y0 + hgt); } ctx.stroke();
    } else {   // plaster
        for (let i = 0; i < 9; i++) { ctx.fillStyle = hash2(seed, i, 3) > 0.5 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.08)'; ctx.fillRect(x0 + hash2(seed, i, 4) * w, y0 + hash2(seed, i, 5) * hgt, 4 + hash2(seed, i, 6) * 8, 3); }
        ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.fillRect(x0, y0 + hgt - 4, w, 4);
    }
    ctx.restore();
    ctx.strokeStyle = O19; ctx.lineWidth = 1.5; ctx.strokeRect(x0, y0, w, hgt);
}
// a box on the ground: footprint centre (cx,cy), half-width w, rises from z to z+hgt
function box19(cx, cy, z, w, hgt, mat, col, trim, seed, topCol) {
    const fy = cy + w - z - hgt;
    if (topCol) path19([[cx - w, cy - w - z - hgt], [cx + w, cy - w - z - hgt], [cx + w, fy], [cx - w, fy]], topCol, 1.3);
    wallFace19(cx - w, fy, w * 2, hgt, mat, col, trim, seed);
}
function door19(cx, by, wd, ht, style, trim) {
    ctx.fillStyle = '#17100b'; ctx.strokeStyle = trim; ctx.lineWidth = 1.5; ctx.beginPath();
    const w = wd / 2;
    if (style === 'moon') { ctx.arc(cx, by - ht / 2, ht / 2, 0, 6.3); }
    else if (style === 'point') { ctx.moveTo(cx - w, by); ctx.lineTo(cx - w, by - ht * 0.55); ctx.quadraticCurveTo(cx - w, by - ht * 0.85, cx, by - ht); ctx.quadraticCurveTo(cx + w, by - ht * 0.85, cx + w, by - ht * 0.55); ctx.lineTo(cx + w, by); }
    else if (style === 'horse') { ctx.moveTo(cx - w * 0.85, by); ctx.lineTo(cx - w * 0.85, by - ht * 0.45); ctx.bezierCurveTo(cx - w * 1.5, by - ht * 0.75, cx - w * 0.5, by - ht * 1.05, cx, by - ht); ctx.bezierCurveTo(cx + w * 0.5, by - ht * 1.05, cx + w * 1.5, by - ht * 0.75, cx + w * 0.85, by - ht * 0.45); ctx.lineTo(cx + w * 0.85, by); }
    else if (style === 'trap' || style === 'corbel') { ctx.moveTo(cx - w, by); ctx.lineTo(cx - w * 0.6, by - ht); ctx.lineTo(cx + w * 0.6, by - ht); ctx.lineTo(cx + w, by); }
    else if (style === 'scallop') { ctx.moveTo(cx - w, by); ctx.lineTo(cx - w, by - ht * 0.6); for (let i = 0; i < 4; i++) { const x1 = cx - w + (i + 0.5) * w / 2; ctx.quadraticCurveTo(x1, by - ht * (i === 0 || i === 3 ? 0.75 : 1.05), cx - w + (i + 1) * w / 2, by - ht * 0.65 - (i === 1 ? ht * 0.28 : i === 2 ? ht * 0.28 : 0) * 0); } ctx.lineTo(cx + w, by); }
    else if (style === 'rect') { ctx.rect(cx - w, by - ht, wd, ht); }
    else { ctx.moveTo(cx - w, by); ctx.lineTo(cx - w, by - ht + w); ctx.arc(cx, by - ht + w, w, Math.PI, 0); ctx.lineTo(cx + w, by); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
}
function window19(cx, cy, style, lit, trim) {
    ctx.fillStyle = lit ? '#f2c14e' : '#2a2018'; ctx.strokeStyle = trim; ctx.lineWidth = 1.2; ctx.beginPath();
    if (style === 'none') return;
    if (style === 'slit') { ctx.rect(cx - 1.4, cy - 5, 2.8, 10); }
    else if (style === 'point') { ctx.moveTo(cx - 3, cy + 5); ctx.lineTo(cx - 3, cy - 1); ctx.lineTo(cx, cy - 6); ctx.lineTo(cx + 3, cy - 1); ctx.lineTo(cx + 3, cy + 5); }
    else if (style === 'arch' || style === 'horse' || style === 'scallop') { ctx.moveTo(cx - 3, cy + 5); ctx.lineTo(cx - 3, cy - 2); ctx.arc(cx, cy - 2, 3, Math.PI, 0); ctx.lineTo(cx + 3, cy + 5); }
    else if (style === 'trap') { ctx.moveTo(cx - 3.5, cy + 5); ctx.lineTo(cx - 2, cy - 5); ctx.lineTo(cx + 2, cy - 5); ctx.lineTo(cx + 3.5, cy + 5); }
    else if (style === 'niche') { ctx.rect(cx - 3, cy - 4, 6, 9); }
    else { ctx.rect(cx - 3.5, cy - 4.5, 7, 9); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (style === 'lat' || style === 'cross') { ctx.beginPath(); ctx.moveTo(cx, cy - 4.5); ctx.lineTo(cx, cy + 4.5); ctx.moveTo(cx - 3.5, cy); ctx.lineTo(cx + 3.5, cy); ctx.stroke(); }
}
// ---- roofs: all take the footprint centre (cx,cy), base height z and half-width w
function gableS19(cx, cy, z, w, R, c, o, tex) {
    const ridge = cy - z - R, be = cy - w - z - o * 0.5, fe = cy + w - z + o * 0.8, x0 = cx - w - o, x1 = cx + w + o;
    path19([[x0, be], [x1, be], [x1, ridge], [x0, ridge]], sh19(c, -16), 1.3);
    path19([[x0, ridge], [x1, ridge], [x1, fe], [x0, fe]], sh19(c, 6), 1.5);
    ctx.save(); ctx.beginPath(); ctx.rect(x0, ridge, x1 - x0, fe - ridge); ctx.clip();
    const rows = Math.max(3, Math.round((fe - ridge) / 4.5));
    ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 1; i < rows; i++) { const y = ridge + (fe - ridge) * i / rows; ctx.moveTo(x0, y); ctx.lineTo(x1, y); if (tex !== 'thatch') for (let x = x0 + (i % 2 ? 3 : 0); x < x1; x += 7) { ctx.moveTo(x, y - (fe - ridge) / rows); ctx.lineTo(x, y); } }
    ctx.stroke();
    if (tex === 'diamond') { ctx.fillStyle = 'rgba(224,176,74,0.55)'; for (let i = 0; i < rows; i += 2) for (let x = x0 + 5 + (i % 4 ? 7 : 0); x < x1; x += 14) { const y = ridge + (fe - ridge) * (i + 0.5) / rows; ctx.beginPath(); ctx.moveTo(x, y - 3); ctx.lineTo(x + 3.5, y); ctx.lineTo(x, y + 3); ctx.lineTo(x - 3.5, y); ctx.fill(); } }
    if (tex === 'thatch') { ctx.strokeStyle = 'rgba(255,240,170,0.28)'; ctx.beginPath(); for (let x = x0 + 2; x < x1; x += 4) { ctx.moveTo(x, ridge); ctx.lineTo(x + 1.5, fe); } ctx.stroke(); }
    ctx.restore();
    const gg = ctx.createLinearGradient(0, ridge, 0, fe); gg.addColorStop(0, 'rgba(255,255,255,0.14)'); gg.addColorStop(1, 'rgba(0,0,0,0.18)'); ctx.fillStyle = gg; ctx.fillRect(x0, ridge, x1 - x0, fe - ridge);
    line19(x0, ridge, x1, ridge, sh19(c, 24), 2.4); line19(x0, fe, x1, fe, 'rgba(0,0,0,0.55)', 2);
    const es = ctx.createLinearGradient(0, fe, 0, fe + 9); es.addColorStop(0, 'rgba(0,0,0,0.38)'); es.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = es; ctx.fillRect(cx - w, fe, w * 2, 9);
}
function gableF19(cx, cy, z, w, R, c, o, tex, gableCol, trim, mat, seed) {
    const bx = cy - w - z, fy = cy + w - z, apexB = bx - R, apexF = fy - R;
    path19([[cx - w - o, bx], [cx, apexB], [cx, apexF], [cx - w - o, fy + o * 0.4]], sh19(c, -14), 1.5);
    path19([[cx + w + o, bx], [cx, apexB], [cx, apexF], [cx + w + o, fy + o * 0.4]], sh19(c, 10), 1.5);
    ctx.save(); ctx.beginPath(); ctx.moveTo(cx - w - o, bx); ctx.lineTo(cx, apexB); ctx.lineTo(cx, apexF); ctx.lineTo(cx - w - o, fy + o * 0.4); ctx.closePath(); ctx.moveTo(cx + w + o, bx); ctx.lineTo(cx, apexB); ctx.lineTo(cx, apexF); ctx.lineTo(cx + w + o, fy + o * 0.4); ctx.closePath(); ctx.clip();
    ctx.strokeStyle = tex === 'thatch' ? 'rgba(255,240,170,0.25)' : 'rgba(0,0,0,0.22)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let d = -w - o; d <= w + o; d += 5) { ctx.moveTo(cx + d, bx - R * (1 - Math.abs(d) / (w + o))); ctx.lineTo(cx + d, fy + o * 0.4 - R * (1 - Math.abs(d) / (w + o)) + 40); }
    ctx.stroke(); ctx.restore();
    line19(cx, apexB, cx, apexF, sh19(c, 22), 2);
    // front gable wall
    path19([[cx - w, fy], [cx + w, fy], [cx, fy - R]], null, 0);
    ctx.save(); ctx.beginPath(); ctx.moveTo(cx - w, fy); ctx.lineTo(cx + w, fy); ctx.lineTo(cx, fy - R); ctx.closePath(); ctx.clip(); wallFace19(cx - w, fy - R, w * 2, R, mat || 'plaster', gableCol, trim, seed); ctx.restore();
    path19([[cx - w, fy], [cx + w, fy], [cx, fy - R]], null, 1.5);
    line19(cx - w - o * 0.6, fy + o * 0.3, cx, fy - R - 1, sh19(c, -20), 3); line19(cx + w + o * 0.6, fy + o * 0.3, cx, fy - R - 1, sh19(c, -20), 3);
}
function hipAt19(cx, cy, z, w, R, c, o, flick, tex) {
    const bw = w + o, a = [cx, cy - z - R], bk = cy - bw - z, ft = cy + bw - z + o * 0.4;
    const fl = flick || 0;
    path19([[cx - bw, bk], [cx + bw, bk], a], sh19(c, -16), 1.3);
    path19([[cx - bw, bk - fl], [a[0], a[1]], [cx - bw, ft - fl * 0.2]], sh19(c, -7), 1.3);
    path19([[cx + bw, bk - fl], [a[0], a[1]], [cx + bw, ft - fl * 0.2]], sh19(c, 6), 1.3);
    // front face with optionally upturned eaves
    ctx.beginPath(); ctx.moveTo(cx - bw, ft - fl); if (fl) ctx.quadraticCurveTo(cx - bw * 0.55, ft + fl * 0.5, cx, ft); else ctx.lineTo(cx, ft);
    if (fl) ctx.quadraticCurveTo(cx + bw * 0.55, ft + fl * 0.5, cx + bw, ft - fl); else ctx.lineTo(cx + bw, ft);
    ctx.lineTo(a[0], a[1]); ctx.closePath(); ctx.fillStyle = sh19(c, 14); ctx.fill(); ctx.strokeStyle = O19; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 1; ctx.beginPath();
    const rows = Math.max(3, Math.round((ft - a[1]) / 4.5));
    for (let i = 1; i < rows; i++) { const y = a[1] + (ft - a[1]) * i / rows; ctx.moveTo(cx - bw, y); ctx.lineTo(cx + bw, y); }
    ctx.stroke(); ctx.restore();
    const es = ctx.createLinearGradient(0, ft, 0, ft + 9); es.addColorStop(0, 'rgba(0,0,0,0.38)'); es.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = es; ctx.fillRect(cx - w, ft, w * 2, 9);
    ctx.strokeStyle = sh19(c, 26); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(cx - bw, bk - fl); ctx.lineTo(a[0], a[1]); ctx.lineTo(cx + bw, bk - fl); ctx.moveTo(a[0], a[1]); ctx.lineTo(cx, ft); ctx.stroke();
}
function domeAt19(cx, cy, z, r, R, c, acc, fin) {
    const y = cy - z;
    cyl19(cx, cy, z, r * 0.94, 5, sh19(c, 6), 'plain', acc);
    const yc = y - 5 - R * 0.42;
    const g = ctx.createRadialGradient(cx - r * 0.4, yc - R * 0.5, r * 0.08, cx, yc, r * 1.25); g.addColorStop(0, sh19(c, 38)); g.addColorStop(0.5, c); g.addColorStop(1, sh19(c, -30));
    ctx.beginPath(); ctx.ellipse(cx, yc, r, R * 0.95, 0, 0, 6.3); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = O19; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 1; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(cx + i * r * 0.3, yc + R); ctx.quadraticCurveTo(cx + i * r * 0.55, yc, cx, yc - R); ctx.stroke(); } ctx.restore();
    if (fin !== false) { line19(cx, yc - R * 0.95, cx, yc - R * 0.95 - 8, acc, 1.8); disc19(cx, yc - R * 0.95 - 8, 2, acc, 0.8); }
}
function coneAt19(cx, cy, z, r, R, c, ribs, thatch) {
    const y = cy - z, g = hgrad19(cx - r, cx + r, sh19(c, -30), sh19(c, 10), sh19(c, 22));
    ctx.beginPath(); ctx.moveTo(cx, y - R); ctx.lineTo(cx - r, y); ctx.arc(cx, y, r, Math.PI, 0, true); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = O19; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.strokeStyle = thatch ? 'rgba(255,240,170,0.22)' : 'rgba(0,0,0,0.2)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = -4; i <= 4; i++) { ctx.moveTo(cx, y - R); ctx.lineTo(cx + i * r / 4, y + r); }
    ctx.stroke();
    if (thatch) { ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); for (let k = 1; k < 5; k++) { ctx.ellipse(cx, y - R + (R + r * 0.2) * k / 5, r * k / 5.2, r * 0.1 * k / 3, 0, 0, Math.PI); } ctx.stroke(); }
    ctx.restore();
}
function cyl19(cx, cy, z, r, hgt, c, mat, band) {
    const y = cy - z;
    ctx.fillStyle = sh19(c, -30); ctx.beginPath(); ctx.arc(cx, y, r, 0, Math.PI); ctx.fill();
    ctx.fillStyle = hgrad19(cx - r, cx + r, sh19(c, -28), sh19(c, 8), sh19(c, 16)); ctx.fillRect(cx - r, y - hgt, r * 2, hgt);
    ctx.fillStyle = hgrad19(cx - r, cx + r, sh19(c, -28), sh19(c, 6), sh19(c, 12)); ctx.beginPath(); ctx.arc(cx, y, r, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = O19; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx - r, y - hgt); ctx.lineTo(cx - r, y); ctx.arc(cx, y, r, Math.PI, 0, true); ctx.lineTo(cx + r, y - hgt); ctx.stroke();
    if (mat === 'stone' || mat === 'fitted' || mat === 'brick') { ctx.save(); ctx.beginPath(); ctx.rect(cx - r, y - hgt, r * 2, hgt + r); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); for (let yy = y - hgt + 6; yy < y + r; yy += 6) { ctx.moveTo(cx - r, yy); ctx.lineTo(cx + r, yy); } ctx.stroke(); ctx.restore(); }
    if (band) { ctx.fillStyle = band; ctx.fillRect(cx - r, y - hgt * 0.5 - 2, r * 2, 3.5); }
    disc19(cx, y - hgt, r, sh19(c, 14), 1.5);
}
function crenel19(cx, cy, z, w, hgt, c, n) {
    const y = cy + w - z - hgt, k = n || Math.max(4, Math.round(w / 5));
    ctx.fillStyle = sh19(c, 12); ctx.strokeStyle = O19; ctx.lineWidth = 1.2;
    for (let i = 0; i < k; i++) { const x = cx - w + (i + 0.15) * (2 * w) / k, ww = (2 * w) / k * 0.62; ctx.fillRect(x, y - 4, ww, 5); ctx.strokeRect(x, y - 4, ww, 5); }
}
function finial19(cx, y, sym, acc, s) {
    s = s || 1;
    if (sym === 'cross') { line19(cx, y, cx, y - 9 * s, '#1a120c', 3); line19(cx - 3.5 * s, y - 6 * s, cx + 3.5 * s, y - 6 * s, '#1a120c', 3); line19(cx, y, cx, y - 9 * s, acc, 1.5); line19(cx - 3.5 * s, y - 6 * s, cx + 3.5 * s, y - 6 * s, acc, 1.5); }
    else if (sym === 'ethcross') { line19(cx, y, cx, y - 10 * s, acc, 2); disc19(cx, y - 11 * s, 3 * s, null, 0); ctx.strokeStyle = acc; ctx.lineWidth = 1.6; ctx.strokeRect(cx - 3 * s, y - 14 * s, 6 * s, 6 * s); }
    else if (sym === 'crescent') { line19(cx, y, cx, y - 5 * s, acc, 1.5); ctx.strokeStyle = acc; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, y - 9 * s, 3.4 * s, 0.6, 5.7); ctx.stroke(); disc19(cx + 1, y - 9 * s, 1, acc, 0); }
    else if (sym === 'sun') { disc19(cx, y - 5 * s, 3.4 * s, acc, 1); }
    else if (sym === 'wheel') { line19(cx, y, cx, y - 6 * s, acc, 1.5); ctx.strokeStyle = acc; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, y - 9 * s, 3 * s, 0, 6.3); ctx.stroke(); line19(cx - 3 * s, y - 9 * s, cx + 3 * s, y - 9 * s, acc, 1); }
    else if (sym === 'celtic') { ctx.strokeStyle = acc; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(cx, y - 7 * s, 3.6 * s, 0, 6.3); ctx.stroke(); line19(cx, y, cx, y - 14 * s, acc, 1.8); line19(cx - 5 * s, y - 7 * s, cx + 5 * s, y - 7 * s, acc, 1.8); }
    else if (sym === 'stupa' || sym === 'lotus') { line19(cx, y, cx, y - 10 * s, acc, 1.4); for (let i = 0; i < 3; i++) { ctx.fillStyle = acc; ctx.fillRect(cx - (3 - i) * s, y - (2 + i * 3) * s, (6 - i * 2) * s, 1.8 * s); } disc19(cx, y - 11 * s, 1.5 * s, acc, 0.6); }
    else if (sym === 'onion') { ctx.fillStyle = acc; ctx.strokeStyle = O19; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cx - 4 * s, y); ctx.bezierCurveTo(cx - 8 * s, y - 6 * s, cx - 2 * s, y - 9 * s, cx, y - 14 * s); ctx.bezierCurveTo(cx + 2 * s, y - 9 * s, cx + 8 * s, y - 6 * s, cx + 4 * s, y); ctx.closePath(); ctx.fill(); ctx.stroke(); line19(cx, y - 14 * s, cx, y - 19 * s, '#e0b83a', 1.5); line19(cx - 2 * s, y - 17 * s, cx + 2 * s, y - 17 * s, '#e0b83a', 1.4); }
    else if (sym !== 'none') { line19(cx, y, cx, y - 8 * s, acc, 1.6); }
}
function pennant19(x, y, col, id) {
    const wv = Math.sin(nowS() * 3 + id) * 2.4; line19(x, y, x, y - 18, '#3b2a1a', 1.8);
    ctx.fillStyle = col; ctx.strokeStyle = O19; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.quadraticCurveTo(x + 7, y - 18 + wv, x + 14, y - 15); ctx.quadraticCurveTo(x + 7, y - 9 + wv, x, y - 9); ctx.closePath(); ctx.fill(); ctx.stroke();
}
// stacked tiers (pyramids, prangs, gopurams)
function tiers19(cx, cy, w0, z0, n, th, shrink, c, acc, mat, seed, style) {
    let w = w0, z = z0;
    for (let i = 0; i < n; i++) {
        box19(cx, cy, z, w, th, mat, sh19(c, -i * 3), O19, seed + i, sh19(c, 12 + i * 4));
        // staircase / niches
        const fy = cy + w - z - th;
        if (style === 'stairs') {
            ctx.fillStyle = sh19(c, 22); ctx.fillRect(cx - w * 0.22, fy, w * 0.44, th); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); for (let y = fy + 2; y < fy + th; y += 2.6) { ctx.moveTo(cx - w * 0.22, y); ctx.lineTo(cx + w * 0.22, y); } ctx.stroke();
        } else if (style === 'khmer' || style === 'gopuram') {
            ctx.fillStyle = '#2a1d12'; for (let k = -2; k <= 2; k++) { if (style === 'khmer' && k !== 0 && i > 0) continue; ctx.fillRect(cx + k * w * 0.36 - 2, fy + th * 0.3, 4, th * 0.55); }
            ctx.fillStyle = acc; ctx.fillRect(cx - w, fy - 1, w * 2, 2);
        }
        z += th; w *= shrink;
    }
    return { z, w };
}

// ------------------------------------------------------------ the painter
function paint19(b) {
    const def = BUILDING_DEFS[b.type], fac = factions[b.owner] || factions.player, civKey = fac.civ, S = CIV19[civKey] || CIV19.franks;
    const cls = TCLS19[b.type] || 'hall', h = b.size / 2, fam = S.fam, t = nowS();
    const roofKind = (ROOFS19[fam] || ROOFS19.gothic)[cls];
    const sel = selectedEntities.some(e => e.id === b.id);
    let H = BH[b.type] * ({ yurt: 0.55, tent: 0.55, meso: 1, maya: 1, tukul: 0.9, celt: 0.9, malay: 1.1, pagoda: 1.35, burma: 1.35, gothic: 1.55, timber: 1.5, norse: 1.4, slavic: 1.4, terra: 1.45, inca: 1.3, bengal: 1.2, dome: 1.2, indian: 1.2 }[fam] || 1);
    if (cls === 'civic' && b.type !== 'castle') H *= 1.05;
    const seed = b.id, civic = cls === 'civic', holy = cls === 'holy';
    const stepK = (S.steep || 1) * ({ norse: 1.15, slavic: 1.1, terra: 0.72, inca: 1.25, celt: 1.2, tukul: 1.2, gothic: 1.0 }[fam] || 1);
    const Rk = { house: 0.5, hall: 0.34, civic: 0.4, holy: 0.5, tower: 0.7 }[cls] || 0.5;
    const R = h * Rk * stepK, o = fam === 'pagoda' || fam === 'burma' || fam === 'malay' ? 7 : (fam === 'terra' || fam === 'timber' || fam === 'gothic' ? 4 : 3);
    const tex = S.thatch ? 'thatch' : (S.diamond ? 'diamond' : (S.turf ? 'thatch' : ''));
    ctx.save(); ctx.translate(b.x, b.y);
    if (sel) { ctx.strokeStyle = isAllied(b.owner, 'player') ? '#4ade80' : '#ef4444'; ctx.lineWidth = 2.5; ctx.strokeRect(-h - 4, -h - 4, b.size + 8, b.size + 8); }
    // soft shadow
    ctx.fillStyle = 'rgba(0,0,0,0.30)'; ctx.beginPath(); ctx.moveTo(-h + 3, h); ctx.lineTo(h + 4, h); ctx.lineTo(h + H * 0.85 + 4, h + 8); ctx.lineTo(-h + H * 0.7, h + 11); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.20)'; ctx.fillRect(-h - 3, -h + 4, b.size + 8, b.size + 6);
    // construction: the building rises with progress
    const prog = b.built ? 1 : Math.max(0.08, b.buildProgress / b.buildTime);
    if (!b.built) { ctx.save(); const top = -(H + R + 34), bot = h + 14; ctx.beginPath(); ctx.rect(-h - 60, bot - (bot - top) * prog, b.size + 120, (bot - top) * prog + 30); ctx.clip(); ctx.globalAlpha = 0.82; }
    const lit = b.built, ctx2 = ctx;
    const wallCol = S.wall, trim = S.trim, mat = S.mat;
    // ---------------- special families: whole-building shapes
    if (fam === 'yurt' || fam === 'tent') {
        const big = civic ? 1 : 0.85, rr = h * (house19(cls) ? 0.7 : 0.86) * big;
        const yurts = civic ? [[-h * 0.55, h * 0.38, 0.5], [h * 0.55, h * 0.4, 0.5], [0, -h * 0.25, 1]] : (cls === 'hall' || holy ? [[-h * 0.4, h * 0.12, 0.62], [h * 0.45, h * 0.1, 0.62], [0, -h * 0.28, 0.9]] : [[0, 0, 1]]);
        yurts.sort((a, c2) => a[1] - c2[1]).forEach(([x, y, k], i) => {
            const r = rr * k * (civic ? 1.15 : 1), hw = H * 0.9 * (k > 0.8 ? 1 : 0.8) + 4;
            if (fam === 'tent') { // hide war-tent: poles crossing at the top
                coneAt19(x, y, 0, r * 1.0, hw + r * 0.9, S.wall, true); ctx.strokeStyle = S.trim; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - 3, y - hw - r * 0.9 - 8); ctx.lineTo(x + 3, y - hw - r * 0.9 + 4); ctx.moveTo(x + 3, y - hw - r * 0.9 - 8); ctx.lineTo(x - 3, y - hw - r * 0.9 + 4); ctx.stroke();
                ctx.fillStyle = '#1a120c'; ctx.beginPath(); ctx.moveTo(x - r * 0.28, y + r * 0.95); ctx.lineTo(x, y + r * 0.2); ctx.lineTo(x + r * 0.28, y + r * 0.95); ctx.fill();
                if (k > 0.8) { line19(x + r * 1.1, y + r * 0.7, x + r * 1.1, y - 4, '#3a2a18', 2); disc19(x + r * 1.1, y - 6, 3.5, '#e8e0cc', 1); }
            } else {
                cyl19(x, y, 0, r, hw, S.wall, 'felt', S.trim);
                coneAt19(x, y, hw, r * 1.12, r * 0.85, S.roof);
                ctx.fillStyle = S.acc; ctx.fillRect(x - r * 0.3, y + r - hw * 0.55 - 1, r * 0.6, hw * 0.55 + 1); ctx.strokeStyle = O19; ctx.lineWidth = 1.2; ctx.strokeRect(x - r * 0.3, y + r - hw * 0.55 - 1, r * 0.6, hw * 0.55 + 1);
                disc19(x, y - hw - r * 0.85 - 1, 2, S.trim, 0.8);
            }
        });
        if (fam === 'yurt' && S.banner) { line19(h * 0.8, h * 0.8, h * 0.8, -h * 0.2, '#3a2a18', 2); for (let i = 0; i < 3; i++) path19([[h * 0.8, -h * 0.2 + i * 5], [h * 0.8 + 11, -h * 0.2 + 2 + i * 5 + Math.sin(t * 3 + i) * 2], [h * 0.8, -h * 0.2 + 4 + i * 5]], S.trim, 0.6); }
        if (S.sym === 'crescent') finial19(0, -hOf(rr, H) - 4, 'crescent', S.acc, 1);
        propsFor19(b, h, H * 0.9, S, cls);
        pennant19(-h * 0.8, h * 0.5, fac.color, b.id);
        finishBuilding19(b, h, H, R, fac, prog, t); return;
    }
    if (fam === 'meso' || fam === 'maya') {
        const maya = fam === 'maya', n = civic ? (maya ? 5 : 4) : (cls === 'hall' ? 3 : (holy ? 4 : (cls === 'tower' ? 4 : 2))), w0 = h * (cls === 'tower' ? 0.7 : 1), th = (maya ? 1.15 : 0.95) * H / (n * 0.62 + 0.4) * (n > 2 ? 1 : 1.1);
        const top = tiers19(0, 0, w0, 0, n, th * 0.85, maya ? 0.8 : 0.82, wallCol, S.acc, mat, seed, 'stairs');
        // temple on the summit
        const tw = top.w * 0.9, tz = top.z;
        if (b.type === 'house' || cls === 'camp') { }
        box19(0, 0, tz, tw, 12, mat, sh19(wallCol, 8), S.trim, seed + 9, null);
        door19(0, tw - tz, 8, 9, 'corbel', S.trim);
        if (maya) { // roof comb
            box19(0, 0, tz + 12, tw * 1.05, 4, mat, sh19(S.roof, 12), S.trim, 5, sh19(S.roof, 22)); box19(0, 0, tz + 16, tw * 0.55, 12, mat, sh19(S.roof, 6), S.trim, 6, sh19(S.roof, 24));
            ctx.fillStyle = S.acc; ctx.fillRect(-tw * 0.5, tw - tz - 17, tw, 2);
        } else { gableS19(0, 0, tz + 12, tw, 8, S.roof, 2, 'thatch'); ctx.fillStyle = S.acc; ctx.fillRect(-tw, tw - tz - 13, tw * 2, 2); }
        if (civic) { for (const sx of [-1, 1]) { line19(sx * w0 * 0.9, h * 0.1, sx * w0 * 0.9, -H * 0.5 - 6, '#3a2a18', 2); finial19(sx * w0 * 0.9, -H * 0.5 - 6, 'sun', S.acc, 0.7); } }
        finial19(0, -(tz + 24) + (maya ? 0 : 8), S.sym, S.acc, 0.9);
        propsFor19(b, h, H, S, cls); pennant19(-w0 * 0.88, h * 0.5, fac.color, b.id);
        finishBuilding19(b, h, H, R, fac, prog, t); return;
    }
    if (fam === 'khmer' || fam === 'gopuram') {
        const kh = fam === 'khmer', n = civic ? 5 : (holy ? 5 : (cls === 'tower' ? 4 : 0));
        if (n) {
            const top = tiers19(0, 0, h * 0.98, 0, n, (H * 0.75 + 6) / n * 1.15, kh ? 0.76 : 0.8, wallCol, S.acc, mat, seed, kh ? 'khmer' : 'gopuram');
            if (kh) { // corn-cob prang
                for (let i = 0; i < 4; i++) { const w = top.w * (1 - i * 0.22); box19(0, 0, top.z + i * 7, w, 7, 'stone', sh19(S.roof, i * 4), S.trim, 4 + i, sh19(S.roof, 14)); }
                line19(0, -(top.z + 28), 0, -(top.z + 40), S.acc, 2); disc19(0, -(top.z + 41), 2.2, S.acc, 0.8);
            } else { // gopuram barrel vault with finials
                box19(0, 0, top.z, top.w, 7, 'stone', S.roof, S.trim, 9, sh19(S.roof, 14)); path19([[-top.w, -top.z - 7 + top.w], [-top.w * 0.6, -top.z - 17], [top.w * 0.6, -top.z - 17], [top.w, -top.z - 7 + top.w]], S.acc, 1.4);
                for (let k = -1; k <= 1; k += 2) finial19(k * top.w * 0.8, -top.z - 17, 'wheel', S.acc, 0.7); finial19(0, -top.z - 17, 'wheel', S.acc, 0.9);
            }
            pennant19(-h * 0.85, h * 0.5, fac.color, b.id);
            propsFor19(b, h, H, S, cls);
            // front doorway
            door19(0, h, 14, 18, S.door, S.trim);
            finishBuilding19(b, h, H, R, fac, prog, t); return;
        }
    }
    // ---------------- generic: walls + roof (+ extras)
    const bodyW = (fam === 'malay' ? h * 0.9 : cls === 'tower' ? h * 0.72 : (cls === 'mill' ? h * 0.62 : (cls === 'camp' ? h : h)));
    let by = 0;
    if (fam === 'malay' && cls !== 'camp') { // stilts
        ctx.fillStyle = '#3a2412'; for (let x = -bodyW; x <= bodyW; x += bodyW * 0.5) ctx.fillRect(x - 2, h - 8, 4, 8);
        by = 7;
    }
    if ((fam === 'tukul' || fam === 'celt') && (cls === 'house' || cls === 'civic' || cls === 'holy' || cls === 'tower')) {
        // round houses with conical thatch
        const rr = h * (civic ? 0.86 : 0.74), hw = H * 0.95 + 4;
        if (civic || holy) {
            [[-h * 0.55, h * 0.45, 0.5], [h * 0.55, h * 0.45, 0.5]].forEach(([x, y, k]) => { cyl19(x, y, 0, rr * k, hw * 0.8, wallCol, mat, null); coneAt19(x, y, hw * 0.8, rr * k * 1.2, rr * k * 1.1, S.roof, true, true); });
        }
        cyl19(0, 0, 0, rr, hw, wallCol, mat, null);
        door19(0, rr, 9, 11, S.door, trim);
        coneAt19(0, 0, hw, rr * 1.18, rr * (fam === 'celt' ? 1.35 : 1.15) + (civic ? 8 : 0), S.roof, true, true);
        finial19(0, -hw - rr * (fam === 'celt' ? 1.35 : 1.15) - (civic ? 8 : 0) + 2, civic || holy ? S.sym : 'none', S.acc, 0.9);
        propsFor19(b, h, H, S, cls); pennant19(-h * 0.85, h * 0.55, fac.color, b.id);
        finishBuilding19(b, h, H, R, fac, prog, t); return;
    }
    if (cls === 'mill') {
        cyl19(0, 0, 0, h * 0.55, H * 1.5, wallCol, mat, S.trim);
        coneAt19(0, 0, H * 1.5, h * 0.66, h * 0.55, S.roof, true, false);
        const sx = 0, sy = -H * 1.2, ang = t * 0.9 + b.id;
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(ang);
        for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2); line19(0, 0, 0, -h * 0.95, '#4a3320', 2.2); ctx.fillStyle = 'rgba(245,235,200,0.92)'; ctx.strokeStyle = '#6a5a3a'; ctx.lineWidth = 1; ctx.fillRect(1.5, -h * 0.95, 8, h * 0.62); ctx.strokeRect(1.5, -h * 0.95, 8, h * 0.62); ctx.restore(); }
        ctx.restore(); disc19(sx, sy, 3, '#3a2a18', 1);
        door19(0, h * 0.55, 9, 12, S.door, trim);
        pennant19(-h * 0.8, h * 0.6, fac.color, b.id);
        finishBuilding19(b, h, H, R, fac, prog, t); return;
    }
    if (cls === 'camp') {
        // open shed: posts, sloped awning, goods
        const lc = b.type === 'lumber_camp', hh = H + 4;
        ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-h, -h * 0.4, b.size, h * 1.4);
        for (const x of [-h * 0.85, h * 0.85]) { ctx.fillStyle = '#4a3220'; ctx.fillRect(x - 2.5, h * 0.6 - hh, 5, hh); ctx.strokeStyle = O19; ctx.strokeRect(x - 2.5, h * 0.6 - hh, 5, hh); }
        if (lc) { for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const x = -h * 0.55 + i * 9 + r * 4.5, y = h * 0.62 - r * 6; disc19(x, y, 4.6, '#8a5a2a', 1); disc19(x, y, 2.4, '#e0b878', 0.6); } line19(-h * 0.1, h * 0.7, h * 0.55, h * 0.4, '#8a5a2a', 5); }
        else { for (let i = 0; i < 4; i++) { const x = -h * 0.55 + i * 11, y = h * 0.6; path19([[x - 5, y], [x - 3, y - 7], [x + 3, y - 8], [x + 6, y]], i % 2 ? '#8e949b' : '#c9a227', 1.2); } path19([[h * 0.3, h * 0.65], [h * 0.35, h * 0.2], [h * 0.8, h * 0.2], [h * 0.85, h * 0.65]], '#5a4630', 1.4); disc19(h * 0.45, h * 0.7, 3.4, '#2a2018', 1); disc19(h * 0.78, h * 0.7, 3.4, '#2a2018', 1); }
        const rc = lc ? S.roof : sh19(S.roof, -8);
        if (fam === 'terra' || fam === 'gothic' || fam === 'timber' || fam === 'norse' || fam === 'slavic' || fam === 'inca') gableS19(0, h * 0.05, hh, h * 0.62, 9, rc, 6, S.thatch ? 'thatch' : '');
        else if (fam === 'pagoda' || fam === 'burma' || fam === 'malay') hipAt19(0, h * 0.05, hh, h * 0.7, 10, rc, 5, 3, '');
        else path19([[-h - 4, h * 0.6 - hh + 2], [h + 4, h * 0.6 - hh + 2], [h + 6, h * 0.6 - hh - 14], [-h - 6, h * 0.6 - hh - 14]], rc, 1.5);
        pennant19(h * 0.9, h * 0.55 - hh, fac.color, b.id);
        finishBuilding19(b, h, H, R, fac, prog, t); return;
    }
    // back turrets (civic)
    const turrets = civic && (b.type === 'town_center' || b.type === 'castle' || b.type === 'university');
    const tr = b.type === 'castle' ? h * 0.2 : h * 0.14, tH = b.type === 'castle' ? H * 1.35 : H * 1.2;
    const tcap = (x, cy2, z) => {
        const k = roofKind;
        if (k === 'dome' || fam === 'indian') domeAt19(x, cy2, z, tr * 1.15, tr * 1.3, S.roof, S.acc, true);
        else if (k === 'pagoda') hipAt19(x, cy2, z, tr * 1.25, 9, S.roof, 3, 2.5, '');
        else if (k === 'flat') { crenel19(x, cy2, z, tr, 0, wallCol, 3); }
        else if (k === 'steps') { }
        else coneAt19(x, cy2, z, tr * 1.25, tr * 2.4, S.roof, true, !!S.thatch);
    };
    const tpos = b.type === 'castle' ? [[-h + tr, -h + tr], [h - tr, -h + tr], [-h + tr, h - tr], [h - tr, h - tr]] : [[-h + tr + 1, -h + tr + 1], [h - tr - 1, -h + tr + 1], [-h + tr + 1, h - tr - 1], [h - tr - 1, h - tr - 1]];
    const doTurret = ([x, y], front) => {
        const w = tr; box19(x, y, 0, w, tH, mat, sh19(wallCol, -6), trim, seed + x, S.roof ? sh19(wallCol, 14) : null);
        if (roofKind === 'dome' || fam === 'indian') tcap(x, y, tH); else tcap(x, y, tH);
        window19(x, y + w - tH * 0.65, S.win === 'none' ? 'slit' : 'slit', lit, trim);
    };
    if (turrets) tpos.filter(p => p[1] < 0).forEach(p => doTurret(p));
    // main body
    const hb = fam === 'timber' && cls === 'house' ? H * 0.9 : H, bw = bodyW;
    box19(0, by * 0, 0, bw, hb, mat, wallCol, trim, seed, sh19(wallCol, 18));
    // fam-specific wall adornment
    if (S.tiles || S.trim && fam === 'terra' && S.tiles) { ctx.fillStyle = S.acc; ctx.fillRect(-bw, bw - hb * 0.45, bw * 2, 3); }
    if (fam === 'norse' || fam === 'slavic') { ctx.fillStyle = S.trim; ctx.fillRect(-bw, bw - hb, bw * 2, 2.5); }
    if (S.fam === 'pagoda' || S.fam === 'burma') { // pillars
        ctx.fillStyle = S.fam === 'burma' ? '#e0b83a' : '#8a2a20'; for (const x of [-bw, -bw * 0.5, 0, bw * 0.5, bw]) ctx.fillRect(x - 1.6, bw - hb, 3.2, hb); ctx.fillRect(-bw, bw - hb - 1, bw * 2, 3);
    }
    if (fam === 'mud' || fam === 'kasbah') { // wooden beams sticking out of the walls at the top
        ctx.fillStyle = '#3a2412'; for (let x = -bw + 6; x < bw - 3; x += 11) ctx.fillRect(x - 1, bw - hb - 3, 2.4, 4);
    }
    // openings
    const dw = civic ? 15 : 11, dh = Math.min(hb - 4, civic ? 22 : 17);
    if (S.fam === 'dome' && S.iwan && (civic || holy)) { ctx.fillStyle = S.trim; ctx.fillRect(-dw, bw - dh - 7, dw * 2, dh + 7); ctx.strokeStyle = O19; ctx.strokeRect(-dw, bw - dh - 7, dw * 2, dh + 7); }
    door19(0, bw, dw, dh, S.door, trim);
    if (hb >= 24 && cls !== 'house') for (const wx of (civic ? [-bw * 0.68, -bw * 0.4, bw * 0.4, bw * 0.68] : [-bw * 0.62, bw * 0.62])) window19(wx, bw - hb * 0.68, S.win, lit, trim);
    else if (cls === 'house') window19(bw * 0.55, bw - hb * 0.55, S.win, lit, trim);
    // team colour banner on the wall
    ctx.fillStyle = fac.color; ctx.strokeStyle = O19; ctx.lineWidth = 1; ctx.fillRect(bw * 0.58, bw - hb + 2, 7, Math.min(hb * 0.45, 14)); ctx.strokeRect(bw * 0.58, bw - hb + 2, 7, Math.min(hb * 0.45, 14));
    ctx.fillStyle = fac.color; ctx.fillRect(-bw, bw - 3, bw * 2, 3);
    emblem19(b.type, 0, bw - hb * 0.5 - (civic ? 5 : 0), S);
    // roof
    const rw = bw, cyR = 0;
    const rk = roofKind;
    if (rk === 'gableS') gableS19(0, cyR, hb, rw, R, S.roof, o, tex);
    else if (rk === 'gableF') gableF19(0, cyR, hb, rw, R, S.roof, o, tex, sh19(wallCol, 6), trim, mat === 'logs' || mat === 'planks' ? mat : 'plaster', seed);
    else if (rk === 'hip') hipAt19(0, cyR, hb, rw, R * 0.9, S.roof, o, 0, tex);
    else if (rk === 'pagoda') {
        const nt = civic ? S.tiers || 3 : (holy ? Math.max(2, (S.tiers || 3)) : (cls === 'tower' ? 2 : 1)), fl = 4.5;
        let z = hb, w = rw + o, Rt = R * 0.48;
        hipAt19(0, cyR, z, w, Rt, S.roof, 5, fl, ''); z += Rt * 0.55;
        for (let i = 1; i < nt; i++) { const wb = w * 0.55; box19(0, cyR, z, wb, 9, 'frame', i % 2 ? S.wall : S.wall, S.trim, seed + i, null); ctx.fillStyle = fam === 'burma' ? S.acc : S.trim; ctx.fillRect(-wb, wb - z - 9, wb * 2, 2); z += 9; w *= 0.72; hipAt19(0, cyR, z, w, Rt * 0.78, S.roof, 5, fl * 0.85, ''); z += Rt * 0.45; }
        if (civic || holy) { line19(0, -z - Rt * 0.3, 0, -z - Rt * 0.3 - 11, S.acc, 2); disc19(0, -z - Rt * 0.3 - 12, 2, S.acc, 0.8); }
        else { ctx.fillStyle = S.acc; ctx.fillRect(-2, -z - Rt * 0.4 - 2, 4, 4); }
    } else if (rk === 'dome') {
        const big = civic || holy ? 1 : 0.7;
        ctx.fillStyle = sh19(wallCol, -6); ctx.fillRect(-rw, -rw - hb - 0, rw * 2, 0);
        path19([[-rw, -rw - hb], [rw, -rw - hb], [rw, rw - hb], [-rw, rw - hb]], sh19(wallCol, -4), 1.4);
        ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 7; i++) ctx.fillRect(-rw + hash2(seed, i, 1) * rw * 1.8, -rw - hb + 3 + hash2(seed, i, 2) * rw * 1.8, 6, 2);
        crenel19(0, 0, hb, rw, 0, wallCol, 6);
        if (S.minaret && (civic || holy)) { for (const sx of [-1, 1]) { cyl19(sx * (rw - 3), -rw + 6, hb, 3.4, 22, S.wall, 'plaster', S.trim); cyl19(sx * (rw - 3), -rw + 6, hb + 22, 4.6, 2, S.trim, 'plaster'); coneAt19(sx * (rw - 3), -rw + 6, hb + 24, 3.8, 11, S.acc); finial19(sx * (rw - 3), -(-rw + 6) * 0 + (-rw + 6) - hb - 35, 'crescent', S.acc, 0.7); } }
        const dr = rw * (0.62 * big + 0.04), DR = dr * (S.redDome ? 1.0 : 1.12);
        domeAt19(0, 0, hb, dr, DR, S.roof, S.acc, true);
        if (civic || holy) finial19(0, -hb - DR - 8, S.sym, S.acc, 0.9);
    } else if (rk === 'flat') {
        path19([[-rw, -rw - hb], [rw, -rw - hb], [rw, rw - hb], [-rw, rw - hb]], sh19(S.fam === 'mud' || S.fam === 'kasbah' ? S.roof : wallCol, -8), 1.4);
        ctx.fillStyle = 'rgba(0,0,0,0.10)'; for (let i = 0; i < 6; i++) ctx.fillRect(-rw + 4 + hash2(seed, i, 7) * rw * 1.7, -rw - hb + 4 + hash2(seed, i, 8) * rw * 1.7, 7, 2);
        // parapet + roof clutter
        ctx.strokeStyle = sh19(wallCol, -20); ctx.lineWidth = 2.2; ctx.strokeRect(-rw + 2, -rw - hb + 2, rw * 2 - 4, rw * 2 - 4);
        crenel19(0, 0, hb, rw, 0, wallCol, S.fam === 'mud' ? 5 : 7);
        if (fam === 'mud') { for (const [x, y] of [[-rw + 4, -rw + 4], [rw - 4, -rw + 4], [-rw + 4, rw - 6], [rw - 4, rw - 6], [0, -rw + 5]]) { path19([[x - 3.2, y - hb + 2], [x, y - hb - 12], [x + 3.2, y - hb + 2]], sh19(wallCol, 4), 1.1); line19(x, y - hb - 12, x, y - hb - 16, '#3a2412', 1.3); disc19(x, y - hb - 17, 1.8, '#f0e8d0', 0.6); } }
        else if (fam === 'kasbah') { for (const [x, y] of [[-rw + 5, -rw + 5], [rw - 5, -rw + 5]]) { box19(x, y, hb, 5, 10, 'mud', sh19(wallCol, -4), trim, seed + x, sh19(wallCol, 18)); crenel19(x, y, hb + 10, 5, 0, wallCol, 3); } disc19(rw * 0.4, rw * 0.2 - hb, 3, S.acc, 0.8); }
        else if (fam === 'indian') { for (const x of [-rw * 0.6, rw * 0.6]) { for (const px of [x - 3, x + 3]) ctx.fillRect(px - 0.8, -hb + 4 - 8, 1.6, 8); domeAt19(x, rw * 0.15, hb + 8, 5, 5, S.roof, S.acc, true); } }
        else if (fam === 'gopuram') { box19(0, 0, hb, rw * 0.5, 9, 'stone', S.roof, S.trim, 1, sh19(S.roof, 14)); finial19(0, -hb - 9, 'wheel', S.acc, 0.8); }
        else if (fam === 'tukul') {}
        else { ctx.fillStyle = sh19(wallCol, -12); ctx.fillRect(-rw * 0.3, -rw - hb + 8, rw * 0.6, 8); }
        if (holy) finial19(0, -hb - 4, S.sym, S.acc, 1);
    } else if (rk === 'tiers') {
        const nt = civic ? 4 : (holy ? 4 : 3);
        const top = tiers19(0, 0, rw * 0.92, hb, nt, 8, 0.78, S.roof, S.acc, 'stone', seed, 'gopuram');
        finial19(0, -top.z - 2, S.sym, S.acc, 0.9);
    } else if (rk === 'horn') {   // minangkabau swooping gable
        const ridge = -hb - R * 1.15, fe = rw - hb + 5, be = -rw - hb - 3, x0 = -rw - o, x1 = rw + o;
        ctx.beginPath(); ctx.moveTo(x0 - 5, be - 8); ctx.quadraticCurveTo(x0 + rw * 0.5, ridge + 10, 0, ridge + 3); ctx.quadraticCurveTo(x1 - rw * 0.5, ridge + 10, x1 + 5, be - 8); ctx.lineTo(x1, fe); ctx.lineTo(x0, fe); ctx.closePath();
        ctx.fillStyle = sh19(S.roof, 4); ctx.fill(); ctx.strokeStyle = O19; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,240,170,0.25)'; for (let x = x0; x < x1; x += 4) { ctx.beginPath(); ctx.moveTo(x, ridge); ctx.lineTo(x + 1, fe); ctx.stroke(); } ctx.restore();
        line19(x0 - 5, be - 8, x0 - 5, be - 14, S.acc, 2.2); line19(x1 + 5, be - 8, x1 + 5, be - 14, S.acc, 2.2);
    } else if (rk === 'bengal') {   // curved do-chala hut roof
        const ridge = -hb - R * 0.95, fe = rw - hb + 6, be = -rw - hb - 4, x0 = -rw - o, x1 = rw + o;
        ctx.beginPath(); ctx.moveTo(x0, be); ctx.lineTo(x1, be); ctx.quadraticCurveTo(x1 + 4, ridge - 2, x1 - 2, ridge - 5); ctx.lineTo(x0 + 2, ridge - 5); ctx.quadraticCurveTo(x0 - 4, ridge - 2, x0, be); ctx.closePath(); ctx.fillStyle = sh19(S.roof, -26); ctx.fill(); ctx.strokeStyle = O19; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x0 + 2, ridge - 5); ctx.lineTo(x1 - 2, ridge - 5); ctx.quadraticCurveTo(x1 + 3, ridge + 2, x1, ridge + (fe - ridge) * 0.5); ctx.quadraticCurveTo(x1, fe - 2, x1 + 1, fe + 1); ctx.lineTo(x0 - 1, fe + 1); ctx.quadraticCurveTo(x0, fe - 2, x0, ridge + (fe - ridge) * 0.5); ctx.quadraticCurveTo(x0 - 3, ridge + 2, x0 + 2, ridge - 5); ctx.closePath(); ctx.fillStyle = sh19(S.roof, 8); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(80,50,10,0.3)'; ctx.lineWidth = 1; for (let x = x0; x < x1; x += 4) { ctx.beginPath(); ctx.moveTo(x, ridge - 5); ctx.lineTo(x + 0.5, fe); ctx.stroke(); } ctx.restore();
    } else if (rk === 'cone') {
        const rr = rw * 0.95; coneAt19(0, cyR + rw * 0.0, hb, rr, R * 1.2, S.roof, true, !!S.thatch);
    } else if (rk === 'steps') {
        tiers19(0, 0, rw * 0.9, hb, 2, 6, 0.8, wallCol, S.acc, mat, seed, 'stairs');
    }
    // finials for gabled civic/holy buildings
    if (['gableS', 'gableF', 'hip'].includes(rk) && (holy || b.type === 'town_center' || b.type === 'castle')) {
        const topY = -hb - R - (rk === 'gableF' ? rw : 0) * 0 - 1;
        if (holy) {
            if (fam === 'slavic' && !S.noOnion) { for (const x of [-rw * 0.45, 0, rw * 0.45]) finial19(x, topY + (x ? 4 : 0), 'onion', x ? S.acc : sh19(S.acc, 12), x ? 0.8 : 1.05); }
            else if (S.campanile) { box19(rw * 0.7, -rw * 0.3, 0, 6, hb + 26, mat, wallCol, trim, 4, sh19(wallCol, 16)); hipAt19(rw * 0.7, -rw * 0.3, hb + 26, 7, 12, S.roof, 1, 0, ''); finial19(rw * 0.7, -(-rw * 0.3) * 0 + (-rw * 0.3) - hb - 38, 'cross', S.acc, 0.7); finial19(0, topY, S.sym, S.acc, 1); }
            else finial19(0, topY, S.sym, S.acc, 1);
        } else if (S.campanile) { box19(rw * 0.72, -rw * 0.32, 0, 6, hb + 22, mat, wallCol, trim, 4, sh19(wallCol, 16)); hipAt19(rw * 0.72, -rw * 0.32, hb + 22, 7, 11, S.roof, 1, 0, ''); }
        else if (S.bellgable) { path19([[-5, -hb - R + 3], [-5, -hb - R - 9], [0, -hb - R - 14], [5, -hb - R - 9], [5, -hb - R + 3]], S.wall, 1.3); disc19(0, -hb - R - 5, 1.8, '#2a2018', 0.5); }
    }
    // chimney
    if (['gothic', 'timber', 'norse', 'slavic', 'terra'].includes(fam) && (b.type === 'house' || b.type === 'blacksmith' || b.type === 'town_center' || b.type === 'barracks')) {
        const cx2 = rw * 0.5, cyp = -hb - R * 0.55 - rw * 0.22; box19(cx2, 0, hb + R * 0.35, 3.4, 11, 'brick', '#7a4a3a', '#2a1a10', seed, '#4a2a20');
    }
    // front turrets
    if (turrets) tpos.filter(p => p[1] > 0).forEach(p => doTurret(p));
    propsFor19(b, h, hb, S, cls);
    if (!(rk === 'dome' && (civic || holy))) pennant19(-rw * 0.9, -hb - R * (rk === 'flat' ? 0 : 0.9) + (rk === 'flat' ? 0 : rw * 0), fac.color, b.id);
    else pennant19(-rw * 0.85, rw * 0.0 - hb, fac.color, b.id);
    finishBuilding19(b, h, hb, R, fac, prog, t);
}
const house19 = cls => cls === 'house';
const hOf = (rr, H) => H * 0.9 + rr * 1.5;
function emblem19(type, x, y, S) {
    ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round';
    if (type === 'barracks') { ctx.strokeStyle = '#d6dce2'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-5, 4); ctx.lineTo(5, -5); ctx.moveTo(5, 4); ctx.lineTo(-5, -5); ctx.stroke(); ctx.strokeStyle = O19; ctx.lineWidth = 0.6; ctx.stroke(); }
    else if (type === 'archery_range') { disc19(0, 0, 5, '#f5f0e0', 1); disc19(0, 0, 3.2, '#c0392b', 0); disc19(0, 0, 1.4, '#f5f0e0', 0); }
    else if (type === 'stable') { ctx.fillStyle = '#6b3f1d'; ctx.strokeStyle = O19; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-5, 5); ctx.lineTo(-4, -2); ctx.lineTo(-1, -6); ctx.lineTo(3, -5); ctx.lineTo(6, 0); ctx.lineTo(3, 2); ctx.lineTo(1, 1); ctx.lineTo(0, 5); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    else if (type === 'blacksmith') { ctx.fillStyle = '#3a4048'; ctx.strokeStyle = O19; ctx.lineWidth = 0.9; ctx.fillRect(-5, -2, 10, 3); ctx.strokeRect(-5, -2, 10, 3); ctx.fillRect(-2, 1, 4, 4); ctx.fillStyle = '#f97316'; ctx.fillRect(-4, -3.4, 8, 1.4); }
    else if (type === 'market') { disc19(0, 0, 5, '#facc15', 1); ctx.fillStyle = '#78350f'; ctx.font = 'bold 8px serif'; ctx.textAlign = 'center'; ctx.fillText('$', 0, 3); }
    else if (type === 'university') { ctx.fillStyle = '#f5ecc8'; ctx.strokeStyle = '#7a1f1f'; ctx.lineWidth = 1.2; ctx.fillRect(-5, -4, 10, 8); ctx.strokeRect(-5, -4, 10, 8); line19(0, -4, 0, 4, '#7a1f1f', 1); }
    else if (type === 'siege_workshop') { disc19(0, 0, 5, '#6a7480', 1); disc19(0, 0, 2, '#2a2f36', 0.8); for (let k = 0; k < 6; k++) { const a = k * 1.047 + nowS() * 0.5; line19(Math.cos(a) * 5, Math.sin(a) * 5, Math.cos(a) * 7, Math.sin(a) * 7, '#6a7480', 2); } }
    else if (type === 'monastery') { finial19(0, 5, S.sym === 'none' ? 'wheel' : S.sym, S.acc, 0.75); }
    ctx.restore();
}
function propsFor19(b, h, H, S, cls) {
    ctx.save();
    if (b.type === 'barracks') { // weapon rack and shield at the front
        line19(-h - 4, h + 3, -h - 4, h - 12, '#4a3220', 2); line19(-h - 9, h + 3, -h - 9, h - 14, '#4a3220', 2); line19(-h - 14, h + 2, -h - 14, h - 12, '#4a3220', 2);
        for (const x of [-h - 4, -h - 9, -h - 14]) path19([[x - 1.2, h - 12], [x, h - 17], [x + 1.2, h - 12]], '#cfd6dd', 0.7);
        disc19(h + 5, h - 2, 5, '#a8322a', 1.1); disc19(h + 5, h - 2, 1.8, '#d9c28a', 0.6);
    } else if (b.type === 'archery_range') {
        for (const sx of [-1, 1]) { const x = sx * (h + 8); line19(x - 4, h + 5, x, h - 8, '#4a3220', 2); line19(x + 4, h + 5, x, h - 8, '#4a3220', 2); disc19(x, h - 11, 6.5, '#f5f0e0', 1.2); disc19(x, h - 11, 4.4, '#2a5ea8', 0); disc19(x, h - 11, 2.8, '#c0392b', 0); disc19(x, h - 11, 1.2, '#f5d94a', 0); if (b.id % 2) line19(x - 1, h - 12, x - 9, h - 17, '#8a6a44', 1.1); }
    } else if (b.type === 'stable') {
        ctx.fillStyle = '#d9b44a'; ctx.strokeStyle = O19; ctx.lineWidth = 1; ctx.fillRect(h + 2, h - 8, 12, 8); ctx.strokeRect(h + 2, h - 8, 12, 8); line19(h + 3, h - 4, h + 13, h - 4, '#a8822a', 1);
        line19(-h - 3, h + 2, -h - 3, h - 8, '#4a3220', 2); line19(-h - 14, h + 2, -h - 14, h - 8, '#4a3220', 2); line19(-h - 16, h - 5, -h - 1, h - 5, '#6b4a2a', 1.8);
    } else if (b.type === 'blacksmith') {
        ctx.fillStyle = '#3a4048'; ctx.strokeStyle = O19; ctx.lineWidth = 1; ctx.fillRect(h + 2, h - 6, 10, 4); ctx.strokeRect(h + 2, h - 6, 10, 4); ctx.fillRect(h + 5, h - 2, 4, 4);
        if (b.built) { const f = 0.6 + 0.4 * Math.sin(nowS() * 9 + b.id); ctx.fillStyle = `rgba(255,${120 + 60 * f | 0},30,${0.35 + 0.3 * f})`; ctx.beginPath(); ctx.arc(-h * 0.55, h - H * 0.3, 8, 0, 6.3); ctx.fill(); }
    } else if (b.type === 'monastery') {
        ctx.fillStyle = '#4f7a3a'; for (const [x, y] of [[-h - 6, h - 2], [h + 6, h - 2]]) { disc19(x, y, 4.2, '#3f6a2e', 1); }
    } else if (b.type === 'market') {
        // striped awnings and crates
        for (let k = 0; k < 3; k++) { const x0 = -h + 4 + k * (b.size - 8) / 3, w = (b.size - 8) / 3 - 2; for (let s = 0; s < 4; s++) { ctx.fillStyle = s % 2 ? '#f5f0e0' : b.owner ? (factions[b.owner] || {}).color || '#c0392b' : '#c0392b'; ctx.fillRect(x0 + s * w / 4, h - H - 2, w / 4 + 0.5, 8); } ctx.strokeStyle = O19; ctx.lineWidth = 1; ctx.strokeRect(x0, h - H - 2, w, 8); ctx.fillStyle = ['#c0842d', '#7a9a3a', '#b84a3a'][k]; ctx.fillRect(x0 + 3, h - 5, w - 6, 5); ctx.strokeRect(x0 + 3, h - 5, w - 6, 5); }
    } else if (b.type === 'siege_workshop') {
        ctx.fillStyle = '#6b4a2a'; ctx.strokeStyle = O19; ctx.lineWidth = 0.9; for (let k = 0; k < 3; k++) { ctx.fillRect(h + 2, h - 4 - k * 5, 18, 4.5); ctx.strokeRect(h + 2, h - 4 - k * 5, 18, 4.5); }
        disc19(-h - 6, h - 4, 6, '#8a6238', 1.2); disc19(-h - 6, h - 4, 1.6, '#3a2a18', 0.6);
    } else if (b.type === 'castle' || b.type === 'town_center') {
        // sandbags / banners
        for (const sx of [-1, 1]) { line19(sx * (h * 0.3), h + 2, sx * (h * 0.3), h - 14, '#3b2a1a', 1.8); ctx.fillStyle = factions[b.owner]?.color || '#fff'; ctx.fillRect(sx * h * 0.3 - (sx > 0 ? 0 : 6), h - 14, 6, 11); ctx.strokeStyle = O19; ctx.strokeRect(sx * h * 0.3 - (sx > 0 ? 0 : 6), h - 14, 6, 11); }
    }
    ctx.restore();
}
function finishBuilding19(b, h, H, R, fac, prog, t) {
    if (!b.built) {
        ctx.restore();   // end construction clip
        // scaffolding
        ctx.strokeStyle = 'rgba(190,140,60,0.9)'; ctx.lineWidth = 1.6;
        for (const x of [-h - 3, h + 3]) { ctx.beginPath(); ctx.moveTo(x, h + 2); ctx.lineTo(x, h - (H + R * 0.7) * Math.min(1, prog + 0.2)); ctx.stroke(); }
        for (let y = h - 8; y > h - (H + R * 0.7) * Math.min(1, prog + 0.2); y -= 10) { ctx.beginPath(); ctx.moveTo(-h - 3, y); ctx.lineTo(h + 3, y); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(-h - 3, h); ctx.lineTo(h + 3, h - H * 0.6); ctx.stroke();
    } else {
        if (b.type === 'town_center' || b.type === 'blacksmith' || (b.type === 'house' && b.id % 3 === 0)) {
            for (let i = 0; i < 3; i++) { const ph = (t * 0.35 + i / 3 + b.id * 0.13) % 1; ctx.fillStyle = `rgba(225,225,225,${(1 - ph) * 0.32})`; ctx.beginPath(); ctx.arc(h * 0.5 + Math.sin(ph * 6 + i) * 4 + ph * 10, -H - R * 0.6 - ph * 30, 3 + ph * 7, 0, 6.3); ctx.fill(); }
        }
        const ratio = b.hp / b.maxHp;
        if (ratio < 0.5) {
            const n = ratio < 0.25 ? 4 : 2;
            for (let i = 0; i < n; i++) {
                const fx = (hash2(b.id, i, 2) - 0.5) * b.size * 0.7, fy = (hash2(b.id, i, 3) - 0.5) * b.size * 0.4 - H * 0.6;
                const fh = 9 + 6 * Math.sin(t * 12 + i * 2 + b.id);
                ctx.fillStyle = 'rgba(255,110,20,0.92)'; ctx.beginPath(); ctx.moveTo(fx - 5, fy); ctx.quadraticCurveTo(fx, fy - fh * 1.3, fx + 5, fy); ctx.fill();
                ctx.fillStyle = 'rgba(255,220,80,0.95)'; ctx.beginPath(); ctx.moveTo(fx - 2.5, fy); ctx.quadraticCurveTo(fx, fy - fh * 0.7, fx + 2.5, fy); ctx.fill();
                const ph = (t * 0.6 + i * 0.3) % 1; ctx.fillStyle = `rgba(30,30,30,${(1 - ph) * 0.4})`; ctx.beginPath(); ctx.arc(fx, fy - fh - ph * 30, 4 + ph * 8, 0, 6.3); ctx.fill();
            }
        }
    }
    ctx.restore();
    // hp bar
    if (b.hp < b.maxHp || !b.built) {
        const barW = Math.max(36, b.size * 0.85), bx = b.x - barW / 2, by = b.y - h - H - R - 12;
        ctx.fillStyle = '#09090b'; ctx.fillRect(bx - 1, by - 1, barW + 2, 7);
        ctx.fillStyle = !b.built ? '#facc15' : (isAllied(b.owner, 'player') ? '#22c55e' : '#ef4444');
        const ratio = !b.built ? (b.buildProgress / b.buildTime) : (b.hp / b.maxHp); ctx.fillRect(bx, by, barW * Math.max(0, ratio), 5);
    }
}
const _db19 = drawBuilding;
drawBuilding = function (b) {
    const def = BUILDING_DEFS[b.type];
    if (def.isFarm || def.isWall || def.isGate || !TCLS19[b.type]) { _db19(b); return; }
    // keep the original soft ground shadow
    paint19(b);
};

// ------------------------------------------------------------ pixel-art mode (press P)
let pixel19 = true, px19c = null, px19x = null;
window.addEventListener('keydown', e => { if (e.key === 'p' || e.key === 'P') { if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; pixel19 = !pixel19; try { showToast(pixel19 ? 'Pixel-art mode ON (press P to turn off)' : 'Pixel-art mode OFF', 'amber'); } catch (er) { } } });
const _rg19 = renderGame;
renderGame = function () {
    _rg19();
    if (!pixel19) return;
    const w = canvas.width, h = canvas.height, k = 0.5, pw = Math.max(1, Math.floor(w * k)), ph = Math.max(1, Math.floor(h * k));
    if (!px19c) { px19c = document.createElement('canvas'); px19x = px19c.getContext('2d'); }
    if (px19c.width !== pw || px19c.height !== ph) { px19c.width = pw; px19c.height = ph; }
    px19x.imageSmoothingEnabled = true; px19x.clearRect(0, 0, pw, ph); px19x.drawImage(canvas, 0, 0, w, h, 0, 0, pw, ph);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, w, h);
    ctx.filter = 'contrast(1.1) saturate(1.18)'; ctx.drawImage(px19c, 0, 0, pw, ph, 0, 0, w, h); ctx.filter = 'none'; ctx.restore();
};
