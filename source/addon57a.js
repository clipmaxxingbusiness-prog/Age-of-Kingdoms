// ======================================================================
// Beta 0.4.8 — pre-rendered 3D trees, mines, berries, relics, animals, plus painted water and ground texture.
// Sprite sets live in window.SPR55_DATA under "props/..." (sprites57.js); anything missing falls back to the old drawing.
// ======================================================================
(function () {
    'use strict';
    const S = window.SPR55; if (!S || !S.getSet) { console.warn('props57: sprite system missing'); return; }
    const hash = (a, b) => { let h = (a * 374761393 + (b || 0) * 668265263) >>> 0; h = ((h ^ (h >>> 13)) * 1274126177) >>> 0; return (h ^ (h >>> 16)) / 4294967296; };
    const pal = () => { try { const P = window.MAP29 && MAP29.TYPES[skirmishConfig.mapType]; return (P && P.pal) || 'euro'; } catch (e) { return 'euro'; } };
    const set = k => { const s = S.getSet('props/' + k); return s && s.ready ? s : null; };
    function blit(s, fi, x, y, k, flip, ycoef) {
        const fr = s.meta.fr[fi]; if (!fr) return false;
        ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -1 : 1, ycoef || 1);
        ctx.drawImage(s.base, fr[0], fr[1], fr[2], fr[3], -fr[4] * k, -fr[5] * k, fr[2] * k, fr[3] * k); ctx.restore(); return true;
    }
    function shadow(x, y, rx, ry, a) { ctx.fillStyle = 'rgba(0,0,0,' + (a || 0.26) + ')'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.3); ctx.fill(); }

    // ------------------------------------------------------------------ trees, mines, berries
    function drawTree(res) {
        const T = window.TREES29; if (!T) return false;
        const kind = T.treeKind(res), v = (res.treeV29 | 0) % 3, s = set('tree_' + kind + '_' + v); if (!s) return false;
        const ratio = Math.max(0.15, res.amount / (res.maxAmount || res.amount || 1)), R = res.radius, ppu = 7.6 * (R / 16) * (0.72 + 0.28 * ratio), k = ppu / s.meta.ppm;
        shadow(res.x + 5, res.y + R * 0.6, R * 1.1 * (0.8 + 0.2 * ratio), R * 0.42);
        const sway = (kind === 'palm' ? 0.03 : 0.015) * Math.sin(performance.now() / 1000 * 1.3 + res.id);
        ctx.save(); ctx.translate(res.x, res.y + R * 0.55); ctx.rotate(sway); const r = blit(s, 0, 0, 0, k, res.id % 2 === 1); ctx.restore(); return r;
    }
    const GOLD = { euro: [0, 1, 2, 4], alpine: [1, 2, 0, 4], oasis: [3, 3, 0, 4], steppe: [3, 0, 1, 4], snow: [1, 0, 2, 4], jungle: [0, 2, 4, 1], deccan: [3, 0, 2, 4] };
    const STONE = { euro: [0, 1, 2, 0], alpine: [1, 1, 0, 4], oasis: [3, 3, 2, 0], steppe: [0, 3, 1, 2], snow: [1, 0, 4, 1], jungle: [0, 4, 1, 2], deccan: [3, 0, 3, 2] };
    function drawMine(res) {
        const gold = res.type === 'gold', tab = (gold ? GOLD : STONE)[pal()] || (gold ? GOLD : STONE).euro;
        const cell = hash(Math.floor(res.x / 170), Math.floor(res.y / 170)), idx = tab[Math.floor(cell * 4) % 4];
        const s = set((gold ? 'gold_' : 'stone_') + idx); if (!s) return false;
        const ratio = Math.max(0.15, res.amount / (res.maxAmount || res.amount || 1)), R = res.radius * (0.7 + 0.3 * ratio), k = (R * (gold ? 1.22 : 1.12)) / (s.meta.fp * s.meta.ppm);
        shadow(res.x + 3, res.y + R * 0.55, R * 1.15, R * 0.48, 0.3);
        const t = performance.now() / 1000; const r = blit(s, 0, res.x, res.y + R * 0.35, k, res.id % 2 === 1);
        if (gold && r) { const i = res.id % 5; if (Math.sin(t * 2.6 + res.id * 1.7 + i) > 0.94) { const nx = res.x + (hash(res.id, i) - 0.5) * R * 1.1, ny = res.y - R * 0.1 + (hash(res.id, i + 7) - 0.5) * R * 0.7; ctx.fillStyle = '#fff'; ctx.fillRect(nx - 0.8, ny - 4.5, 1.6, 9); ctx.fillRect(nx - 4.5, ny - 0.8, 9, 1.6); } }
        return r;
    }
    const STRAW = { euro: 'food_apple', alpine: 'food_apple', steppe: 'food_grape', oasis: 'food_grape', deccan: 'food_grape', snow: 'food_mush', jungle: 'food_mush' };
    const FSZ = { food_red: 1.0, food_blue: 1.0, food_apple: 1.35, food_grape: 1.15, food_mush: 0.95 };
    function drawFood(res) {
        const T = window.TREES29; if (!T) return false; const kind = T.berryKind(res);
        const key = kind === 'raspberry' ? 'food_red' : kind === 'blueberry' ? 'food_blue' : (STRAW[pal()] || 'food_apple'), s = set(key); if (!s) return false;
        const ratio = Math.max(0.15, res.amount / (res.maxAmount || res.amount || 1)), R = res.radius * (0.78 + 0.22 * ratio), k = (R * 1.15 * FSZ[key]) / (s.meta.fp * s.meta.ppm);
        shadow(res.x + R * 0.45, res.y + R * 0.78, R * 1.45 * (FSZ[key] > 1.2 ? 1.1 : 1), R * 0.55, 0.34);
        return blit(s, 0, res.x, res.y + R * 0.4, k, res.id % 2 === 1);
    }

    // ------------------------------------------------------------------ animals
    const ASC = JSON.parse('{"deer":1.18,"hare":1.05,"boar":1.2,"warthog":1.15,"peccary":1.05,"bison":1.4,"moose":1.35,"reindeer":1.2,"horse":1.3,"ibex":1.1,"saiga":1.1,"gazelle":1.12,"oryx":1.25,"camel":1.35,"zebra":1.28,"wildebeest":1.28,"giraffe":1.2,"elephant":1.6,"hippo":1.35,"tapir":1.2,"capybara":1.1,"nilgai":1.25,"blackbuck":1.1,"ostrich":1.2,"turkey":1.0}');
    function dirOf(f) { let yaw = Math.PI / 2 - f; while (yaw > Math.PI) yaw -= 2 * Math.PI; while (yaw <= -Math.PI) yaw += 2 * Math.PI; const n = Math.min(4, Math.round(Math.abs(yaw) / (Math.PI / 4))); return [n, yaw < -0.01 && n > 0 && n < 4]; }
    const L57 = new Map();
    function animalK(type, s) { return (ASC[type] || 1.2) * 16.5 / s.meta.ppm; }
    function drawAnimal57(a) {
        const s = set('an_' + a.type); if (!s) return false;
        const t = performance.now() / 1000; let L = L57.get(a.id); if (!L) { L = { x: a.x, y: a.y, mv: 0, ph: (a.id * 1.7) % 6.28 }; L57.set(a.id, L); }
        const d = Math.hypot(a.x - L.x, a.y - L.y); L.x = a.x; L.y = a.y; L.mv += ((d > 0.04 ? 1 : 0) - L.mv) * 0.25;
        const fleeing = a.state === 'flee' || a.state === 'aggro'; L.ph += (0.2 + (fleeing ? 0.3 : 0.12)) * L.mv;
        const [dir, mir] = dirOf(a.facing || 0), A = s.meta.anims; let fi;
        if (L.mv > 0.15 && A.walk) fi = A.walk[Math.floor(((L.ph / 6.2832) % 1 + 1) % 1 * A.walk.length) % A.walk.length][dir]; else fi = A.stand[0][dir];
        const k = animalK(a.type, s), bob = L.mv > 0.15 ? Math.abs(Math.sin(L.ph)) * -1.2 : 0, rr = (ANIMAL_DEFS[a.type] || {}).radius || 12;
        shadow(a.x, a.y + 3, rr * 1.05, rr * 0.4, 0.24);
        ctx.save(); if (a.hurt54 && t - a.hurt54 < 0.25) ctx.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(t * 40));
        blit(s, fi, a.x, a.y + 4 + bob, k, mir); ctx.restore();
        if (L57.size > 900 && Math.random() < 0.05) { const ids = new Set(animals.map(x => x.id)); for (const q of L57.keys()) if (!ids.has(q)) L57.delete(q); }
        return true;
    }
    function drawCarcass57(res) {
        const kind = res.animalType || (res.maxAmount >= 450 ? 'boar' : 'deer'), s = set('an_' + kind); if (!s) return false;
        const ratio = Math.max(0.25, res.amount / (res.maxAmount || res.amount || 1)), k = animalK(kind, s) * (0.72 + 0.28 * ratio), fr = s.meta.fr[s.meta.anims.stand[0][2]];
        shadow(res.x, res.y + 5, fr[2] * k * 0.4, fr[3] * k * 0.16, 0.3);
        // lying on its side: the side view turned over, legs pointing at the viewer
        ctx.save(); ctx.translate(res.x, res.y + 2); ctx.rotate((res.id % 2 ? 1 : -1) * 1.48); ctx.translate(-(fr[2] * 0.5 - fr[4]) * k, -(fr[3] * 0.5 - fr[5]) * k); ctx.globalAlpha = 0.97; blit(s, s.meta.anims.stand[0][2], 0, 0, k, false); ctx.restore();
        if (ratio < 0.85) { ctx.fillStyle = '#b4232a'; ctx.beginPath(); ctx.ellipse(res.x, res.y + 3, 7 * (1 - ratio) + 3, 3, 0.1, 0, 6.3); ctx.fill(); }
        return true;
    }
    // ------------------------------------------------------------------ relics
    function drawRelic57(rl) {
        const s = set('relic_idol'); if (!s) return false;
        const t = performance.now() / 1000, pulse = 0.65 + 0.35 * Math.sin(t * 3.5);
        ctx.save(); ctx.translate(rl.x, rl.y);
        const g = ctx.createRadialGradient(0, -4, 2, 0, -4, 28); g.addColorStop(0, 'rgba(250,204,21,' + (0.34 * pulse) + ')'); g.addColorStop(1, 'rgba(250,204,21,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 30, 20, 0, 0, 6.3); ctx.fill();
        ctx.restore(); blit(s, 0, rl.x, rl.y + 6, 15 / s.meta.ppm, false);
        const tw = Math.sin(t * 2.2 + rl.id * 3); if (tw > 0.9) { ctx.fillStyle = '#fff'; ctx.fillRect(rl.x - 0.8, rl.y - 20, 1.6, 8); ctx.fillRect(rl.x - 4, rl.y - 16.8, 8, 1.6); }
        return true;
    }
    const _drn = drawResourceNode;
    drawResourceNode = function (res) {
        try {
            if (res.type === 'wood') { if (drawTree(res)) return; }
            else if (res.type === 'gold' || res.type === 'stone') { if (drawMine(res)) return; }
            else if (res.type === 'food') { if (drawFood(res)) return; }
            else if (res.type === 'carcass') { if (drawCarcass57(res)) return; }
        } catch (e) { if (!window.__p57e) { window.__p57e = 1; console.warn('props57', e); } }
        _drn(res);
    };
    const _da = drawAnimal; drawAnimal = function (a) { try { if (drawAnimal57(a)) return; } catch (e) { if (!window.__p57e) { window.__p57e = 1; console.warn('props57a', e); } } _da(a); };
    const _dr = drawRelic; drawRelic = function (rl) { try { if (drawRelic57(rl)) return; } catch (e) { } _dr(rl); };

    // ------------------------------------------------------------------ water and ground
    const TX = window.TEX57 || {}, imgs = {};
    function img(k, mime) { if (imgs[k]) return imgs[k]; const i = new Image(); i.onload = () => { i.ok = 1; }; i.src = 'data:' + mime + ';base64,' + TX[k]; return imgs[k] = i; }
    const pats = {};
    function pat(k, mime) { if (pats[k]) return pats[k]; const i = img(k, mime); if (!i.ok) return null; return pats[k] = ctx.createPattern(i, 'repeat'); }
    const WSTYLE = { euro: 'classic', alpine: 'classic', steppe: 'sunlit', snow: 'classic', oasis: 'lagoon', jungle: 'pond', deccan: 'lagoon' };
    S.waterStyle = null;
    function viewTiles() {
        const m = ctx.getTransform(), inv = m.inverse(), W = ctx.canvas.width, H = ctx.canvas.height;
        const pts = [[0, 0], [W, 0], [0, H], [W, H]].map(p => inv.transformPoint(new DOMPoint(p[0], p[1])));
        const x0 = Math.min(...pts.map(p => p.x)), x1 = Math.max(...pts.map(p => p.x)), y0 = Math.min(...pts.map(p => p.y)), y1 = Math.max(...pts.map(p => p.y)), Z = TILE_SIZE;
        return [Math.max(0, Math.floor(y0 / Z)), Math.min(MAP_ROWS - 1, Math.floor(y1 / Z)), Math.max(0, Math.floor(x0 / Z)), Math.min(MAP_COLS - 1, Math.floor(x1 / Z))];
    }
    function paintTerrain57() {
        if (!TX.ground) return; const [r0, r1, c0, c1] = viewTiles(), Z = TILE_SIZE, t = performance.now() / 1000, st = S.waterStyle || WSTYLE[pal()] || 'classic';
        const wb = pat('w_' + st, 'image/webp'), wf = pat('f_' + st, 'image/png');
        const wp = new Path2D(), lp = new Path2D(); let nw = 0, nl = 0;
        for (let r = r0; r <= r1; r++) { const row = mapGrid[r], fog = fogGrid[r]; for (let c = c0; c <= c1; c++) { if (fog[c] === 0) continue; if (row[c] === TERRAIN.WATER) { wp.rect(c * Z, r * Z, Z + 0.5, Z + 0.5); nw++; } else { lp.rect(c * Z, r * Z, Z + 0.5, Z + 0.5); nl++; } } }
        if (nw && wb) {
            ctx.save(); wb.setTransform(new DOMMatrix().translate(t * 5, t * 2)); ctx.fillStyle = wb; ctx.fill(wp);
            if (wf) { wf.setTransform(new DOMMatrix().translate(-t * 9, t * 3)); ctx.fillStyle = wf; ctx.fill(wp); wf.setTransform(new DOMMatrix().translate(t * 6, -t * 4).scale(1.3)); ctx.globalAlpha = 0.5; ctx.fill(wp); }
            ctx.restore();
            // shore foam
            const land = (rr, cc) => rr >= 0 && cc >= 0 && rr < MAP_ROWS && cc < MAP_COLS && mapGrid[rr][cc] !== TERRAIN.WATER;
            ctx.save();
            for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
                if (fogGrid[r][c] === 0 || mapGrid[r][c] !== TERRAIN.WATER) continue; const x = c * Z, y = r * Z, h = hash(c, r), a = 0.5 + 0.25 * Math.sin(t * 2 + c * 0.9 + r * 1.3);
                const edge = (x0, y0, w, hh, horiz) => { ctx.fillStyle = 'rgba(244,252,255,' + a + ')'; ctx.fillRect(x0, y0, w, hh); ctx.fillStyle = 'rgba(244,252,255,' + (a * 0.5) + ')'; if (horiz) { for (let i = 0; i < 4; i++) { const px = x0 + 4 + i * 9 + h * 4; ctx.beginPath(); ctx.ellipse(px, y0 + hh + 2 + Math.sin(t * 2 + i + h * 9) * 1.5, 3.2, 1.6, 0, 0, 6.3); ctx.fill(); } } };
                if (land(r - 1, c)) edge(x, y, Z, 4, true); if (land(r + 1, c)) edge(x, y + Z - 4, Z, 4, true);
                if (land(r, c - 1)) { ctx.fillStyle = 'rgba(244,252,255,' + a + ')'; ctx.fillRect(x, y, 4, Z); } if (land(r, c + 1)) { ctx.fillStyle = 'rgba(244,252,255,' + a + ')'; ctx.fillRect(x + Z - 4, y, 4, Z); }
            }
            ctx.restore();
        }
    }

    // ------------------------------------------------------------------ ground (replaces the old painted grass inside every baked chunk)
    const GMAP = { euro: ['meadow', 'dirt', 'sand'], alpine: ['alpine', 'dirt', 'sand'], steppe: ['steppe', 'dirt', 'sand'], snow: ['snow', 'dirt', 'snow'], oasis: ['meadow', 'dirt', 'sand'], jungle: ['jungle', 'dirt', 'sand'], deccan: ['deccan', 'dirt', 'sand'] };
    const GNAMES = ['meadow', 'alpine', 'steppe', 'jungle', 'deccan', 'snow', 'sand', 'dirt'], gdat = {}; let gcount = 0, gready = false, gtmp = null;
    GNAMES.forEach(nm => {
        if (!TX['g_' + nm]) { gcount++; return; }
        const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.drawImage(im, 0, 0); gdat[nm] = x.getImageData(0, 0, 512, 512).data; if (++gcount === GNAMES.length) { gready = GNAMES.every(k => gdat[k]); window.GROUND57.on = gready; try { tcache21.clear(); } catch (e) { } } };
        im.src = 'data:image/webp;base64,' + TX['g_' + nm];
    });
    const sst = (a, b, v) => { const q = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return q * q * (3 - 2 * q); };
    window.GROUND57 = { on: false, bake(cv, cx, cy) {
        if (!gready) return cv;
        const nm = GMAP[pal()] || GMAP.euro, TG = gdat[nm[0]], TD = gdat[nm[1]], TS = gdat[nm[2]], CH = CH21, BS = BS21, n = CH / BS, T = TERRAIN;
        const Wl = new Float32Array(n * n), Gl = new Float32Array(n * n), Dl = new Float32Array(n * n), Sl = new Float32Array(n * n), Ml = new Float32Array(n * n);
        for (let by = 0; by < n; by++) for (let bx = 0; bx < n; bx++) {
            const wx = cx * CH + (bx + 0.5) * BS, wy = cy * CH + (by + 0.5) * BS;
            const tx = wx / TILE_SIZE - 0.5 + (vn21(wx * 0.02, wy * 0.02) - 0.5) * 0.55, ty = wy / TILE_SIZE - 0.5 + (vn21(wx * 0.02 + 50, wy * 0.02 + 50) - 0.5) * 0.55;
            const i0 = Math.floor(tx), j0 = Math.floor(ty), fx = tx - i0, fy = ty - j0; let W = 0, G = 0, D = 0, S = 0;
            for (let k = 0; k < 4; k++) { const di = k & 1, dj = k >> 1, w = (di ? fx : 1 - fx) * (dj ? fy : 1 - fy), t = tileT21(i0 + di, j0 + dj); if (t === T.WATER) W += w; else if (t === T.GRASS) G += w; else if (t === T.DIRT) D += w; else S += w; }
            if (W < 0.999 && G < 0.999 && D < 0.999 && S < 0.999) { W = sst(0.24, 0.76, W); G = sst(0.24, 0.76, G); D = sst(0.24, 0.76, D); S = sst(0.24, 0.76, S); const tt = W + G + D + S || 1; W /= tt; G /= tt; D /= tt; S /= tt; }
            const o = by * n + bx; Wl[o] = W; Gl[o] = G; Dl[o] = D; Sl[o] = S; Ml[o] = 0.55 * vn21(wx * 0.0065 + 11, wy * 0.0065 + 7) + 0.45 * vn21(wx * 0.028, wy * 0.028 + 3);
        }
        if (!gtmp) { gtmp = document.createElement('canvas'); gtmp.width = gtmp.height = CH; } const gx = gtmp.getContext('2d'), img = gx.createImageData(CH, CH), d = img.data;
        const xi0 = new Int16Array(CH), xi1 = new Int16Array(CH), xt = new Float32Array(CH);
        for (let x = 0; x < CH; x++) { const f = (x + 0.5) / BS - 0.5, i0 = Math.floor(f); xt[x] = f - i0; xi0[x] = Math.max(0, Math.min(n - 1, i0)); xi1[x] = Math.max(0, Math.min(n - 1, i0 + 1)); }
        for (let y = 0; y < CH; y++) {
            const f = (y + 0.5) / BS - 0.5, j0 = Math.floor(f), ty = f - j0, r0 = Math.max(0, Math.min(n - 1, j0)) * n, r1 = Math.max(0, Math.min(n - 1, j0 + 1)) * n, wy = (cy * CH + y) & 511;
            for (let x = 0; x < CH; x++) {
                const a0 = r0 + xi0[x], a1 = r0 + xi1[x], b0 = r1 + xi0[x], b1 = r1 + xi1[x], tx = xt[x], w00 = (1 - tx) * (1 - ty), w10 = tx * (1 - ty), w01 = (1 - tx) * ty, w11 = tx * ty;
                const W = Wl[a0] * w00 + Wl[a1] * w10 + Wl[b0] * w01 + Wl[b1] * w11; if (W > 0.55) continue;
                const G = Gl[a0] * w00 + Gl[a1] * w10 + Gl[b0] * w01 + Gl[b1] * w11, D = Dl[a0] * w00 + Dl[a1] * w10 + Dl[b0] * w01 + Dl[b1] * w11, Sx = Sl[a0] * w00 + Sl[a1] * w10 + Sl[b0] * w01 + Sl[b1] * w11, M = Ml[a0] * w00 + Ml[a1] * w10 + Ml[b0] * w01 + Ml[b1] * w11;
                const lw = G + D + Sx; if (lw < 0.001) continue; const p = ((wy << 9) | ((cx * CH + x) & 511)) << 2, iw = 1 / lw;
                const sh = (0.86 + 0.28 * M) * (1 - 0.2 * sst(0.12, 0.45, W)), al = 1 - sst(0.42, 0.55, W), o = (y * CH + x) << 2;
                d[o] = (TG[p] * G + TD[p] * D + TS[p] * Sx) * iw * sh; d[o + 1] = (TG[p + 1] * G + TD[p + 1] * D + TS[p + 1] * Sx) * iw * sh; d[o + 2] = (TG[p + 2] * G + TD[p + 2] * D + TS[p + 2] * Sx) * iw * sh; d[o + 3] = al * 255;
            }
        }
        gx.putImageData(img, 0, 0); cv.getContext('2d').drawImage(gtmp, 0, 0); return cv;
    } };
    const _dtl = drawTerrainLayer;
    drawTerrainLayer = function () { _dtl.apply(this, arguments); try { paintTerrain57(); } catch (e) { if (!window.__p57t) { window.__p57t = 1; console.warn('terrain57', e); } } };
    window.PROPS57 = { ok: true, setWater(s) { S.waterStyle = s; } };
    console.log('props57 ok');
})();
