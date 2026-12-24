// ======================================================================
// v21.0 — SMOOTH WORLD: continuous baked ground (no tile blocks), soft fog,
//         grid only while placing buildings (G toggles it), warm light + ambient
//         shadows, painterly trees/bushes/rocks, baked & outlined unit sprites.
// ======================================================================
pixel19 = false;            // pixel mode is now opt-in (press P)
let showGrid21 = false;     // press G for a permanent grid (the grid itself is still in the code)

// ------------------------------------------------------------ small helpers
function vn21(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash2(xi, yi, 11), b = hash2(xi + 1, yi, 11), c = hash2(xi, yi + 1, 11), d = hash2(xi + 1, yi + 1, 11);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const hex21 = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix21 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const sstep21 = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const PALS21 = {
    grassA: hex21('#4f6a2a'), grassB: hex21('#74923f'), grassC: hex21('#5c7a31'),
    dirtA: hex21('#7e633d'), dirtB: hex21('#96795a'),
    sandA: hex21('#c9b383'), sandB: hex21('#d9c796'),
    shallow: hex21('#55b0cc'), deep: hex21('#1f6a9c'), foam: hex21('#ecf8fb'),
    oGrassA: hex21('#587a2e'), oGrassB: hex21('#7f9f48'),
    duneA: hex21('#e6cd92'), duneB: hex21('#c3a161'),
    oShallow: hex21('#46bdb6'), oDeep: hex21('#1b8794')
};

// ------------------------------------------------------------ continuous terrain, baked in chunks
const CH21 = 480, BS21 = 4;
let tcache21 = new Map(), tgrid21 = null;
function tileT21(i, j) { i = i < 0 ? 0 : i >= MAP_COLS ? MAP_COLS - 1 : i; j = j < 0 ? 0 : j >= MAP_ROWS ? MAP_ROWS - 1 : j; return mapGrid[j][i]; }
function bakeChunk21(cx, cy) {
    const oasis = isOasisMap20(), n = CH21 / BS21, cv = document.createElement('canvas'); cv.width = cv.height = CH21;
    const small = document.createElement('canvas'); small.width = small.height = n; const sx = small.getContext('2d'), img = sx.createImageData(n, n), d = img.data;
    const gA = oasis ? PALS21.oGrassA : PALS21.grassA, gB = oasis ? PALS21.oGrassB : PALS21.grassB;
    const T = TERRAIN;
    for (let by = 0; by < n; by++) for (let bx = 0; bx < n; bx++) {
        const wx = cx * CH21 + (bx + 0.5) * BS21, wy = cy * CH21 + (by + 0.5) * BS21;
        const tx = wx / TILE_SIZE - 0.5 + (vn21(wx * 0.02, wy * 0.02) - 0.5) * 0.55, ty = wy / TILE_SIZE - 0.5 + (vn21(wx * 0.02 + 50, wy * 0.02 + 50) - 0.5) * 0.55;
        const i0 = Math.floor(tx), j0 = Math.floor(ty), fx = tx - i0, fy = ty - j0;
        let W = 0, G = 0, D = 0, S = 0;
        for (let k = 0; k < 4; k++) {
            const di = k & 1, dj = k >> 1, w = (di ? fx : 1 - fx) * (dj ? fy : 1 - fy), t = tileT21(i0 + di, j0 + dj);
            if (t === T.WATER) W += w; else if (t === T.GRASS) G += w; else if (t === T.DIRT) D += w; else S += w;
        }
        if (W < 0.999 && G < 0.999 && D < 0.999 && S < 0.999) {   // crisper edges between ground types (a narrow blend instead of a full-tile smear)
            const sh = v => { const q = v < 0.24 ? 0 : v > 0.76 ? 1 : (v - 0.24) / 0.52; return q * q * (3 - 2 * q); };
            W = sh(W); G = sh(G); D = sh(D); S = sh(S); const tt = W + G + D + S || 1; W /= tt; G /= tt; D /= tt; S /= tt;
        }
        const nl = vn21(wx * 0.012, wy * 0.012), nm = vn21(wx * 0.05, wy * 0.05), nf = vn21(wx * 0.18, wy * 0.18);
        const lw = G + D + S;
        let col;
        if (lw > 0.001) {
            const cg = mix21(gA, gB, 0.22 + 0.5 * Math.min(1, nl * 0.5 + nm * 0.3 + nf * 0.2)), cd = mix21(PALS21.dirtA, PALS21.dirtB, nl);
            let cs;
            if (oasis) { const ds = Math.sin(wx / 40 * 0.16 + Math.sin(wy / 40 * 0.1) * 2.2) * 0.5 + Math.sin(wy / 40 * 0.21 + wx / 40 * 0.05 + Math.sin(wx / 40 * 0.07) * 1.5) * 0.5; cs = mix21(PALS21.duneA, PALS21.duneB, Math.max(0, Math.min(1, (ds + 1) / 2 * 0.75 + nm * 0.25))); }
            else cs = mix21(PALS21.sandA, PALS21.sandB, nl * 0.6 + nm * 0.4);
            col = [(cg[0] * G + cd[0] * D + cs[0] * S) / lw, (cg[1] * G + cd[1] * D + cs[1] * S) / lw, (cg[2] * G + cd[2] * D + cs[2] * S) / lw];
            const wet = sstep21(0.12, 0.45, W); col = [col[0] * (1 - 0.18 * wet), col[1] * (1 - 0.16 * wet), col[2] * (1 - 0.1 * wet)];
        } else col = [120, 120, 100];
        if (W > 0.3) {
            const depth = Math.max(0, Math.min(1, (W - 0.5) * 2.6 + (nm - 0.5) * 0.3));
            let cw = mix21(oasis ? PALS21.oShallow : PALS21.shallow, oasis ? PALS21.oDeep : PALS21.deep, depth); const rip = 0.94 + 0.12 * nf; cw = [cw[0] * rip, cw[1] * rip, cw[2] * rip];
            const a = sstep21(0.46, 0.55, W); col = mix21(col, cw, a);
            const fo = sstep21(0.36, 0.47, W) * (1 - sstep21(0.51, 0.6, W)); col = mix21(col, PALS21.foam, fo * 0.5);
        }
        const shade = 0.92 + 0.16 * nm + 0.03 * (nf - 0.5), o = (by * n + bx) * 4;
        d[o] = Math.min(255, col[0] * shade); d[o + 1] = Math.min(255, col[1] * shade); d[o + 2] = Math.min(255, col[2] * shade); d[o + 3] = 255;
    }
    sx.putImageData(img, 0, 0);
    const c2 = cv.getContext('2d'); c2.imageSmoothingEnabled = true; c2.imageSmoothingQuality = 'high'; c2.drawImage(small, 0, 0, CH21, CH21);
    // fine detail: grain, tufts, ripples, pebbles
    const ox = cx * CH21, oy = cy * CH21;
    for (let i = 0; i < 700; i++) { const x = hash2(cx * 977 + i, cy, 21) * CH21, y = hash2(cx, cy * 911 + i, 22) * CH21, h = hash2(i, cx + cy, 23); c2.fillStyle = h > 0.5 ? 'rgba(255,255,230,0.07)' : 'rgba(0,0,0,0.08)'; c2.fillRect(x, y, 1 + (h * 7 | 0) % 2, 1); }
    const tc0 = cx * (CH21 / TILE_SIZE), tr0 = cy * (CH21 / TILE_SIZE), tn = CH21 / TILE_SIZE;
    for (let j = tr0; j < tr0 + tn; j++) for (let i = tc0; i < tc0 + tn; i++) {
        if (i < 0 || j < 0 || i >= MAP_COLS || j >= MAP_ROWS) continue;
        const t = mapGrid[j][i], h = hash2(i, j), px0 = i * TILE_SIZE - ox, py0 = j * TILE_SIZE - oy;
        if (t === T.GRASS) {
            if (h > 0.3) { c2.lineWidth = 1.2; for (let k = 0; k < 4; k++) { const x = px0 + 4 + hash2(i, j, k + 1) * 32, y = py0 + 8 + hash2(i, j, k + 9) * 28, lean = (hash2(i, j, k + 17) - 0.5) * 4; c2.strokeStyle = k % 2 ? 'rgba(20,40,10,0.30)' : 'rgba(180,210,100,0.28)'; c2.beginPath(); c2.moveTo(x, y); c2.lineTo(x + lean, y - 5); c2.moveTo(x + 1.5, y); c2.lineTo(x + 1.5 + lean * 0.6, y - 4); c2.stroke(); } }
            if (h > 0.965) { c2.fillStyle = ['#f9a8d4', '#fde68a', '#ffffff', '#c4b5fd'][Math.floor(h * 1000) % 4]; c2.beginPath(); c2.arc(px0 + 10 + h * 20, py0 + 12 + h * 14, 1.7, 0, 6.3); c2.fill(); }
        } else if (t === T.SAND) {
            if (h > 0.4) { c2.strokeStyle = oasis ? 'rgba(120,85,40,0.22)' : 'rgba(120,95,50,0.18)'; c2.lineWidth = 1.1; const yy = py0 + 12 + h * 18; c2.beginPath(); c2.moveTo(px0 + 2, yy); c2.quadraticCurveTo(px0 + 14, yy - 3.5, px0 + 26, yy); c2.quadraticCurveTo(px0 + 33, yy + 2, px0 + 40, yy - 1); c2.stroke(); }
            if (h > 0.86) { c2.strokeStyle = 'rgba(255,248,215,0.30)'; c2.beginPath(); c2.moveTo(px0 + 4, py0 + 6 + h * 10); c2.quadraticCurveTo(px0 + 18, py0 + 3 + h * 10, px0 + 34, py0 + 7 + h * 10); c2.stroke(); }
            if (h < 0.07) { c2.fillStyle = 'rgba(110,90,60,0.5)'; c2.fillRect(px0 + 8 + h * 200, py0 + 10 + h * 300, 2.5, 1.8); }
        } else if (t === T.DIRT && h > 0.5) { c2.fillStyle = 'rgba(50,30,15,0.28)'; c2.fillRect(px0 + h * 30, py0 + 8 + h * 20, 3, 2); }
    }
    return cv;
}
drawTerrainLayer = function (r0, r1, c0, c1) {
    const key = mapGrid; if (tgrid21 !== key) { tcache21.clear(); tgrid21 = key; }
    const cx0 = Math.floor(c0 * TILE_SIZE / CH21), cx1 = Math.floor((c1 + 1) * TILE_SIZE / CH21), cy0 = Math.floor(r0 * TILE_SIZE / CH21), cy1 = Math.floor((r1 + 1) * TILE_SIZE / CH21);
    if (tcache21.size > 70) tcache21.clear();
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
        if (cx * CH21 >= MAP_WIDTH || cy * CH21 >= MAP_HEIGHT) continue;
        const k = cx + ',' + cy; let ch = tcache21.get(k); if (!ch) { ch = bakeChunk21(cx, cy); tcache21.set(k, ch); }
        ctx.drawImage(ch, cx * CH21 - 0.4, cy * CH21 - 0.4, CH21 + 0.8, CH21 + 0.8);
    }
    // moving water glints
    const t = nowS(), oasis = isOasisMap20();
    ctx.lineCap = 'round';
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        if (mapGrid[r][c] !== TERRAIN.WATER) continue; const h = hash2(c, r, 31); if (h > 0.5) continue;
        const x = c * TILE_SIZE, y = r * TILE_SIZE, ox = ((t * 9 + h * 80) % 56) - 8, a = 0.16 + 0.12 * Math.sin(t * 2 + h * 30);
        ctx.strokeStyle = `rgba(${oasis ? '225,255,250' : '215,240,255'},${a})`; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(x + ox, y + 8 + h * 50); ctx.lineTo(x + ox + 7 + h * 6, y + 8 + h * 50); ctx.stroke();
    }
};

// ------------------------------------------------------------ soft fog of war (a smoothed overlay instead of dark squares)
let fogCv21 = null, fogCx21 = null;
function drawFog21(r0, r1, c0, c1) {
    const w = c1 - c0 + 1, h = r1 - r0 + 1; if (w < 1 || h < 1) return;
    if (!fogCv21) { fogCv21 = document.createElement('canvas'); fogCx21 = fogCv21.getContext('2d'); }
    if (fogCv21.width !== w || fogCv21.height !== h) { fogCv21.width = w; fogCv21.height = h; }
    const img = fogCx21.createImageData(w, h), d = img.data; let any = false;
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        const f = fogGrid[r][c], o = ((r - r0) * w + (c - c0)) * 4; d[o] = 9; d[o + 1] = 9; d[o + 2] = 11; d[o + 3] = f === 0 ? 255 : (f === 1 ? 128 : 0); if (f < 2) any = true;
    }
    if (!any) return;
    fogCx21.putImageData(img, 0, 0);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    // overscan by a tile so the outer edge stays solid
    ctx.drawImage(fogCv21, c0 * TILE_SIZE, r0 * TILE_SIZE, w * TILE_SIZE, h * TILE_SIZE);
    ctx.restore();
}

// ------------------------------------------------------------ building grid + warm light, drawn after the world
const _rg21 = renderGame;
renderGame = function () {
    _rg21();
    const dpr = canvas.width / (viewportWidth || canvas.width), k = dpr * cameraZoom;
    if (buildPlacementType || showGrid21) {
        ctx.save(); ctx.setTransform(k, 0, 0, k, -camera.x * k, -camera.y * k);
        const mc = Math.round(mouseWorld.x / TILE_SIZE), mr = Math.round(mouseWorld.y / TILE_SIZE), R = showGrid21 && !buildPlacementType ? 60 : 8;
        const c0 = Math.max(0, showGrid21 && !buildPlacementType ? Math.floor(camera.x / TILE_SIZE) : mc - R), c1 = Math.min(MAP_COLS, showGrid21 && !buildPlacementType ? Math.ceil((camera.x + (viewportWidth || 1500) / cameraZoom) / TILE_SIZE) : mc + R);
        const r0 = Math.max(0, showGrid21 && !buildPlacementType ? Math.floor(camera.y / TILE_SIZE) : mr - R), r1 = Math.min(MAP_ROWS, showGrid21 && !buildPlacementType ? Math.ceil((camera.y + (viewportHeight || 900) / cameraZoom) / TILE_SIZE) : mr + R);
        ctx.lineWidth = 1 / cameraZoom;
        for (let c = c0; c <= c1; c++) for (let r = r0; r < r1; r++) { const a = showGrid21 && !buildPlacementType ? 0.16 : Math.max(0, 0.5 - Math.hypot(c - mc, r + 0.5 - mr) / R * 0.5); if (a < 0.02) continue; ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.moveTo(c * TILE_SIZE, r * TILE_SIZE); ctx.lineTo(c * TILE_SIZE, (r + 1) * TILE_SIZE); ctx.stroke(); }
        for (let r = r0; r <= r1; r++) for (let c = c0; c < c1; c++) { const a = showGrid21 && !buildPlacementType ? 0.16 : Math.max(0, 0.5 - Math.hypot(c + 0.5 - mc, r - mr) / R * 0.5); if (a < 0.02) continue; ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.moveTo(c * TILE_SIZE, r * TILE_SIZE); ctx.lineTo((c + 1) * TILE_SIZE, r * TILE_SIZE); ctx.stroke(); }
        ctx.restore();
    }
    // sun light: warm from the top-left, cool shade bottom-right
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'soft-light';
    const W = canvas.width, H = canvas.height, g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, isOasisMap20() ? 'rgba(255,214,150,0.30)' : 'rgba(255,236,190,0.26)'); g.addColorStop(0.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(70,80,130,0.22)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
};
window.addEventListener('keydown', e => { if ((e.key === 'g' || e.key === 'G') && !(e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName))) { showGrid21 = !showGrid21; try { showToast(showGrid21 ? 'Grid shown (press G to hide)' : 'Grid hidden', 'amber'); } catch (er) { } } });

// ------------------------------------------------------------ ambient shadow under buildings
const _db21 = drawBuilding;
drawBuilding = function (b) {
    const def = BUILDING_DEFS[b.type];
    if (!(def.isFarm || def.isWall || def.isGate)) {
        const h = b.size / 2, g = ctx.createRadialGradient(b.x + 5, b.y + 9, h * 0.35, b.x + 5, b.y + 9, h * 1.55);
        g.addColorStop(0, 'rgba(10,8,4,0.42)'); g.addColorStop(1, 'rgba(10,8,4,0)');
        ctx.fillStyle = g; ctx.fillRect(b.x - h * 1.7, b.y - h * 1.6, h * 3.6, h * 3.5);
    }
    _db21(b);
};

// ------------------------------------------------------------ painterly resources (river maps; the oasis map keeps its desert art)
function shadowEll21(R, k) { ctx.fillStyle = 'rgba(8,10,4,0.30)'; ctx.beginPath(); ctx.ellipse(R * 0.45, R * 0.62, R * (k || 1.25), R * 0.46, 0.12, 0, 6.3); ctx.fill(); }
function leafBlob21(cx, cy, r, id, col, lit, dark) {
    const g = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.45, r * 0.1, cx, cy, r * 1.05); g.addColorStop(0, lit); g.addColorStop(0.55, col); g.addColorStop(1, dark);
    ctx.fillStyle = g; blob(cx, cy, r, id, 11, 0.16); ctx.fill(); ctx.strokeStyle = 'rgba(10,25,8,0.55)'; ctx.lineWidth = 1.1; ctx.stroke();
}
const _drn21 = drawResourceNode;
drawResourceNode = function (res) {
    if (isOasisMap20() || !['wood', 'food', 'gold', 'stone'].includes(res.type)) { _drn21(res); return; }
    const ratio = Math.max(0.15, res.amount / (res.maxAmount || res.amount || 1)), R = res.radius * (0.72 + 0.28 * ratio), t = nowS(), id = res.id;
    ctx.save(); ctx.translate(res.x, res.y);
    if (res.type === 'wood') {
        const pine = hash2(Math.floor(res.x / 260), Math.floor(res.y / 260), 5) > 0.55 ? (hash2(id, 1, 2) > 0.2) : (hash2(id, 1, 2) > 0.85);
        const sway = Math.sin(t * 1.3 + id) * 1.3, hv = hash2(id, 3, 4), tone = hv > 0.9 ? ['#8a7a2a', '#c9b24a', '#5a4a14'] : (hv > 0.5 ? ['#2f6a2a', '#5fa24a', '#1b3f19'] : ['#38752f', '#6db256', '#224d1f']);
        shadowEll21(R, 1.5);
        const tr = ctx.createLinearGradient(-3, 0, 3, 0); tr.addColorStop(0, '#6a4a2a'); tr.addColorStop(1, '#3a2614'); ctx.fillStyle = tr; ctx.beginPath(); ctx.moveTo(-3.4, R * 0.95); ctx.lineTo(-2, -R * 0.2); ctx.lineTo(2, -R * 0.2); ctx.lineTo(3.8, R * 0.95); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(10,6,2,0.7)'; ctx.lineWidth = 1; ctx.stroke();
        if (pine) {
            const g = ['#1f5a38', '#2f7a4a', '#154329'];
            for (let k = 0; k < 4; k++) {
                const y = R * 0.55 - k * R * 0.55, w = R * (1.15 - k * 0.22), sw = sway * (0.3 + k * 0.25);
                const gr = ctx.createLinearGradient(-w, 0, w, 0); gr.addColorStop(0, g[1]); gr.addColorStop(0.5, g[0]); gr.addColorStop(1, g[2]);
                ctx.fillStyle = gr; ctx.strokeStyle = 'rgba(8,24,14,0.7)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(sw, y - R * 0.95);
                for (let s = 1; s <= 4; s++) { ctx.lineTo(sw * (1 - s / 5) + w * (s / 4) * (s % 2 ? 0.88 : 1), y - R * 0.95 + (R * 1.0) * (s / 4)); }
                ctx.lineTo(sw * 0.2, y + R * 0.1); for (let s = 4; s >= 1; s--) ctx.lineTo(sw * (1 - s / 5) - w * (s / 4) * (s % 2 ? 0.88 : 1), y - R * 0.95 + (R * 1.0) * (s / 4)); ctx.closePath(); ctx.fill(); ctx.stroke();
            }
        } else {
            [[-R * 0.5, R * 0.1, R * 0.75], [R * 0.5, R * 0.05, R * 0.72], [0, -R * 0.15, R * 0.95], [-R * 0.3, -R * 0.78, R * 0.66], [R * 0.34, -R * 0.82, R * 0.62]].forEach(([x, y, r], i) => leafBlob21(x + sway * (0.3 + i * 0.12), y - R * 0.25, r, id * 7 + i, tone[0] === '#8a7a2a' ? '#a8923a' : tone[0], tone[1], tone[2]));
            ctx.fillStyle = 'rgba(255,255,220,0.22)'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(-R * 0.5 + hash2(id, k, 8) * R * 0.7, -R * 1.0 + hash2(id, k, 9) * R * 0.7, 1.6, 0, 6.3); ctx.fill(); }
        }
    } else if (res.type === 'food') {
        shadowEll21(R, 1.15);
        [[-R * 0.55, R * 0.1, R * 0.62], [R * 0.5, R * 0.18, R * 0.6], [0, -R * 0.18, R * 0.78], [-R * 0.2, R * 0.28, R * 0.55]].forEach(([x, y, r], i) => leafBlob21(x, y - R * 0.1, r, id * 5 + i, '#3f8a2e', '#6fb84e', '#1f5518'));
        for (let i = 0; i < 9; i++) { const bx = (hash2(id, i, 8) - 0.5) * R * 1.5, by = (hash2(id, i, 9) - 0.5) * R * 1.05 - R * 0.1; ctx.fillStyle = i % 3 ? '#d4143f' : '#f0506e'; ctx.strokeStyle = '#5a0a1e'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(bx, by, 2.5, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(bx - 1, by - 1.4, 1, 1); }
    } else { // faceted rocks
        const gold = res.type === 'gold'; shadowEll21(R, 1.2);
        const n = 8, pts = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + hash2(id, i, 1) * 0.3, rr = R * (0.82 + hash2(id, i, 2) * 0.3); pts.push([Math.cos(a) * rr, Math.sin(a) * rr * 0.86 - R * 0.1]); }
        const apex = [-R * 0.12, -R * 0.55];
        const base = gold ? ['#9b8a66', '#6a5a3c', '#3e3424'] : ['#b9bdc2', '#8a9096', '#555a61'];
        ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(10,8,6,0.8)'; ctx.lineWidth = 1.4;
        for (let i = 0; i < n; i++) { const a = pts[i], b2 = pts[(i + 1) % n]; const ang = Math.atan2((a[1] + b2[1]) / 2 - apex[1], (a[0] + b2[0]) / 2 - apex[0]); const lit = Math.cos(ang - (-2.3)); ctx.fillStyle = lit > 0.35 ? base[0] : (lit > -0.35 ? base[1] : base[2]); ctx.beginPath(); ctx.moveTo(apex[0], apex[1]); ctx.lineTo(a[0], a[1]); ctx.lineTo(b2[0], b2[1]); ctx.closePath(); ctx.fill(); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pts[5][0], pts[5][1]); ctx.lineTo(apex[0], apex[1]); ctx.lineTo(pts[7][0], pts[7][1]); ctx.stroke();
        if (gold) for (let i = 0; i < 6; i++) { const nx = (hash2(id, i, 5) - 0.5) * R * 1.2, ny = (hash2(id, i, 6) - 0.5) * R * 0.9 - R * 0.1; const gg = ctx.createLinearGradient(nx - 3, ny - 3, nx + 3, ny + 3); gg.addColorStop(0, '#fff1a0'); gg.addColorStop(1, '#d99a0a'); ctx.fillStyle = gg; ctx.strokeStyle = '#6a4a00'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(nx, ny - 4); ctx.lineTo(nx + 3.4, ny - 1); ctx.lineTo(nx + 2.2, ny + 3); ctx.lineTo(nx - 2.4, ny + 3); ctx.lineTo(nx - 3.4, ny - 1); ctx.closePath(); ctx.fill(); ctx.stroke(); if (Math.sin(t * 3 + id + i * 2) > 0.93) { ctx.fillStyle = '#fff'; ctx.fillRect(nx - 0.7, ny - 5, 1.4, 10); ctx.fillRect(nx - 5, ny - 0.7, 10, 1.4); } }
        else { ctx.strokeStyle = 'rgba(20,20,24,0.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pts[1][0] * 0.3, pts[1][1] * 0.3); ctx.lineTo(pts[2][0] * 0.7, pts[2][1] * 0.7); ctx.moveTo(pts[4][0] * 0.2, pts[4][1] * 0.2); ctx.lineTo(pts[5][0] * 0.65, pts[5][1] * 0.65); ctx.stroke(); }
    }
    ctx.restore();
};

// ------------------------------------------------------------ units baked into outlined, lit sprites
const SPR21 = new Map(), SC21 = 1.7, SW21 = 168, OX21 = 84, OY21 = 104;
let sprOn21 = true;
function bakeSprite21(fn, u, args) {
    const cv = document.createElement('canvas'); cv.width = cv.height = SW21; const sx = cv.getContext('2d');
    const saved = ctx; ctx = sx; sx.setTransform(SC21, 0, 0, SC21, OX21, OY21);
    try { fn(u, ...args); } finally { ctx = saved; }
    const out = document.createElement('canvas'); out.width = out.height = SW21; const ox = out.getContext('2d');
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) ox.drawImage(cv, dx * 1.7, dy * 1.7);
    ox.globalCompositeOperation = 'source-in'; ox.fillStyle = 'rgba(14,9,5,0.9)'; ox.fillRect(0, 0, SW21, SW21);
    ox.globalCompositeOperation = 'source-over'; ox.drawImage(cv, 0, 0);
    ox.globalCompositeOperation = 'source-atop';
    const g = ox.createLinearGradient(0, OY21 - 60, 0, OY21 + 28); g.addColorStop(0, 'rgba(255,244,214,0.20)'); g.addColorStop(0.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(25,15,45,0.22)');
    ox.fillStyle = g; ox.fillRect(0, 0, SW21, SW21);
    const g2 = ox.createLinearGradient(OX21 - 30, 0, OX21 + 30, 0); g2.addColorStop(0, 'rgba(255,255,230,0.10)'); g2.addColorStop(1, 'rgba(0,0,30,0.10)'); ox.fillStyle = g2; ox.fillRect(0, 0, SW21, SW21);
    return out;
}
function wrapBody21(orig) {
    return function (u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
        if (!sprOn21) return orig(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t);
        const ib = u.id % 3; let pk = 0, tk, phq = 0, tq, swq = 0, bobq;
        if (moving) { pk = Math.round(((ph % 6.2832) + 6.2832) % 6.2832 / 6.2832 * 8) % 8; phq = pk * 6.2832 / 8; tk = Math.floor(t * 3) % 3; tq = tk / 3; bobq = Math.sin(phq) * 1.4; }
        else if (attacking) { tk = Math.floor(t * 10) % 10; tq = tk / 10; swq = Math.sin(tq * 16 + ib * 2); bobq = 0.2; }
        else { tk = Math.floor(t * 4) % 8; tq = tk / 4; bobq = Math.sin(tq * 2 + ib) * 0.35; }
        const key = u.type + '|' + civ + '|' + col + '|' + (moving ? 'm' : attacking ? 'a' : 'i') + pk + '|' + tk + '|' + ib;
        let spr = SPR21.get(key);
        if (!spr) {
            const proxy = Object.create(u); proxy.id = ib * 5 + 1;
            try { spr = bakeSprite21(orig, proxy, [def, fac, col, civ, moving, phq, bobq, swq, attacking, 1000 + tq]); } catch (e) { sprOn21 = false; console.warn('sprite bake off', e); return orig(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t); }
            if (SPR21.size > 1100) SPR21.delete(SPR21.keys().next().value);
            SPR21.set(key, spr);
        }
        ctx.imageSmoothingEnabled = true; ctx.drawImage(spr, -OX21 / SC21, -OY21 / SC21, SW21 / SC21, SW21 / SC21);
    };
}
drawFoot9 = wrapBody21(drawFoot9);
drawRider9 = wrapBody21(drawRider9);
