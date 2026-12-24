// =====================================================================
// v27 — GRAPHICS I: terrain relief, ground detail, trampled paths, forest floor,
//        dirt under buildings, drifting cloud shadows, vignette
//        (all of it can be switched in  Settings > Graphics > "Visual effects")
// =====================================================================
(function () {
    'use strict';
    if (typeof bakeChunk21 !== 'function' || typeof S22 !== 'object') return;
    if (S22.fx27 === undefined) S22.fx27 = 'high';
    const FXN = { off: 0, low: 1, medium: 2, high: 3 };
    const fx = () => FXN[S22.fx27] === undefined ? 3 : FXN[S22.fx27];
    window.FX27 = { level: fx };
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

    // ------------------------------------------------------------------ 1. terrain relief + ground detail (baked into the terrain chunks)
    const RP = { bias: 146, amp: 40, gain: 110, w1: 0.62, w2: 0.30, w3: 0.08, f1: 0.0013, f2: 0.0036, f3: 0.011 };
    window.FX27.RP = RP;
    function H27(x, y) { return RP.w1 * vn21(x * RP.f1 + 7.3, y * RP.f1 + 2.1) + RP.w2 * vn21(x * RP.f2 + 31, y * RP.f2 + 9) + RP.w3 * vn21(x * RP.f3 + 3, y * RP.f3 + 55); }
    const LX = -0.58, LY = -0.66, LZ = 0.48;                 // light comes from the top-left
    function reliefChunk(cv, cx, cy) {
        const lv = fx(); if (lv < 1) return;
        const n = CH21 / BS21, oasis = isOasisMap20(), AMP = oasis ? RP.amp * 0.7 : RP.amp;
        const sm = document.createElement('canvas'); sm.width = sm.height = n; const sx = sm.getContext('2d'), img = sx.createImageData(n, n), d = img.data;
        const tn = document.createElement('canvas'); tn.width = tn.height = n; const tx = tn.getContext('2d'), timg = tx.createImageData(n, n), td = timg.data;
        const e = 6, flat = LZ;
        for (let by = 0; by < n; by++) for (let bx = 0; bx < n; bx++) {
            const wx = cx * CH21 + (bx + 0.5) * BS21, wy = cy * CH21 + (by + 0.5) * BS21;
            // water weight from the four nearest tiles (relief fades out over water)
            const fx0 = wx / TILE_SIZE - 0.5, fy0 = wy / TILE_SIZE - 0.5, i0 = Math.floor(fx0), j0 = Math.floor(fy0), fu = fx0 - i0, fv = fy0 - j0;
            let W = 0, S = 0;
            for (let k = 0; k < 4; k++) { const di = k & 1, dj = k >> 1, w = (di ? fu : 1 - fu) * (dj ? fv : 1 - fv), t = tileT21(i0 + di, j0 + dj); if (t === TERRAIN.WATER) W += w; else if (t === TERRAIN.SAND) S += w; }
            const hx = (H27(wx + e, wy) - H27(wx - e, wy)) / (2 * e) * AMP, hy = (H27(wx, wy + e) - H27(wx, wy - e)) / (2 * e) * AMP;
            const nl = 1 / Math.sqrt(hx * hx + hy * hy + 1), lam = (-hx * LX - hy * LY + LZ) * nl;
            let dl = (lam - flat) * 1.9;
            const land = 1 - clamp(W * 2.2, 0, 1);
            dl *= land * (S > 0.5 ? 0.6 : 1);
            const g = clamp(RP.bias + dl * RP.gain, 0, 255), o = (by * n + bx) * 4;
            d[o] = d[o + 1] = d[o + 2] = g; d[o + 3] = 255;
            // broad colour drift: lush / dry patches
            const lush = vn21(wx * 0.0042 + 90, wy * 0.0042 + 40), dry = vn21(wx * 0.011 + 5, wy * 0.011 + 77);
            const a = (0.05 + 0.04 * Math.abs(lush - 0.5) * 2) * land;
            if (lush > 0.55) { td[o] = 40; td[o + 1] = 105; td[o + 2] = 40; td[o + 3] = (lush - 0.55) * 2.2 * 255 * a * 3; }
            else if (dry > 0.62) { td[o] = 200; td[o + 1] = 175; td[o + 2] = 80; td[o + 3] = (dry - 0.62) * 2.6 * 255 * a * 3; }
            else td[o + 3] = 0;
        }
        sx.putImageData(img, 0, 0); tx.putImageData(timg, 0, 0);
        const c2 = cv.getContext('2d'); c2.save(); c2.imageSmoothingEnabled = true; c2.imageSmoothingQuality = 'high';
        c2.globalCompositeOperation = 'overlay'; c2.globalAlpha = 0.95; c2.drawImage(sm, 0, 0, CH21, CH21);
        c2.globalCompositeOperation = 'soft-light'; c2.globalAlpha = 0.9; c2.drawImage(tn, 0, 0, CH21, CH21);
        c2.restore();
    }
    function decalChunk(cv, cx, cy) {
        if (fx() < 1) return;
        const c2 = cv.getContext('2d'), ox = cx * CH21, oy = cy * CH21, oasis = isOasisMap20();
        const ok = (x, y) => { const wx = ox + x, wy = oy + y; if (wx < 8 || wy < 8 || wx > MAP_WIDTH - 8 || wy > MAP_HEIGHT - 8) return -1; const t = tileT21(Math.floor(wx / TILE_SIZE), Math.floor(wy / TILE_SIZE)); return t; };
        const near = (x, y, r) => { for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (ok(x + dx, y + dy) === TERRAIN.WATER) return false; return true; };
        c2.save(); c2.lineCap = 'round';
        // grass tufts: 2-tone blades fanning out of one root
        const tufts = fx() >= 3 ? 70 : 36;
        for (let i = 0; i < tufts; i++) {
            const x = 6 + hash2(cx * 733 + i, cy, 71) * (CH21 - 12), y = 6 + hash2(cx, cy * 719 + i, 72) * (CH21 - 12);
            if (ok(x, y) !== TERRAIN.GRASS || !near(x, y, 10)) continue;
            const nb = 4 + Math.floor(hash2(i, cx + cy, 73) * 4), sz = 0.8 + hash2(i, cx, cy + 74) * 0.8;
            for (let k = 0; k < nb; k++) {
                const a = -Math.PI / 2 + (k - (nb - 1) / 2) * 0.34 + (hash2(i, k, 75) - 0.5) * 0.25, L = (5 + hash2(i, k, 76) * 5) * sz, bend = (hash2(i, k, 77) - 0.5) * 4;
                c2.strokeStyle = k % 2 ? 'rgba(168,196,92,0.55)' : 'rgba(40,70,22,0.55)'; c2.lineWidth = 1.1;
                c2.beginPath(); c2.moveTo(x, y); c2.quadraticCurveTo(x + Math.cos(a) * L * 0.5 + bend, y + Math.sin(a) * L * 0.5, x + Math.cos(a) * L + bend * 1.4, y + Math.sin(a) * L); c2.stroke();
            }
            c2.fillStyle = 'rgba(15,28,8,0.18)'; c2.beginPath(); c2.ellipse(x + 1, y + 1, 4 * sz, 1.6, 0, 0, 6.3); c2.fill();
        }
        // flower clusters
        if (!oasis) {
            const cols = ['#f4a6c8', '#ffe082', '#ffffff', '#b9a6f2', '#ff9e7a'];
            for (let i = 0; i < (fx() >= 3 ? 16 : 8); i++) {
                const x = 12 + hash2(cx * 421 + i, cy, 81) * (CH21 - 24), y = 12 + hash2(cx, cy * 397 + i, 82) * (CH21 - 24);
                if (ok(x, y) !== TERRAIN.GRASS || !near(x, y, 14) || hash2(i, cx, cy + 83) < 0.35) continue;
                const col = cols[Math.floor(hash2(i, cy, cx + 84) * cols.length)], m = 4 + Math.floor(hash2(i, cx + 3, cy + 85) * 6);
                for (let k = 0; k < m; k++) {
                    const fxp = x + (hash2(i, k, 86) - 0.5) * 20, fyp = y + (hash2(i, k, 87) - 0.5) * 14;
                    c2.strokeStyle = 'rgba(40,80,25,0.6)'; c2.lineWidth = 1; c2.beginPath(); c2.moveTo(fxp, fyp + 3); c2.lineTo(fxp, fyp); c2.stroke();
                    c2.fillStyle = col; c2.beginPath(); c2.arc(fxp, fyp - 0.5, 1.6, 0, 6.3); c2.fill();
                    c2.fillStyle = 'rgba(255,240,120,0.9)'; c2.beginPath(); c2.arc(fxp, fyp - 0.5, 0.6, 0, 6.3); c2.fill();
                }
            }
        }
        // pebbles & little rocks with a shadow
        for (let i = 0; i < (fx() >= 3 ? 14 : 6); i++) {
            const x = 8 + hash2(cx * 211 + i, cy, 91) * (CH21 - 16), y = 8 + hash2(cx, cy * 223 + i, 92) * (CH21 - 16), t = ok(x, y);
            if ((t !== TERRAIN.GRASS && t !== TERRAIN.DIRT && t !== TERRAIN.SAND) || !near(x, y, 10)) continue;
            const r = 1.6 + hash2(i, cx, cy + 93) * 2.6;
            c2.fillStyle = 'rgba(10,8,4,0.28)'; c2.beginPath(); c2.ellipse(x + 1.6, y + 1.6, r * 1.1, r * 0.6, 0, 0, 6.3); c2.fill();
            const g = c2.createRadialGradient(x - r * 0.35, y - r * 0.4, 0.2, x, y, r * 1.1); g.addColorStop(0, '#d9d4c6'); g.addColorStop(1, '#6f6a5e');
            c2.fillStyle = g; c2.beginPath(); c2.ellipse(x, y, r, r * 0.72, 0, 0, 6.3); c2.fill();
        }
        // bare earth patches
        for (let i = 0; i < 4; i++) {
            const x = 30 + hash2(cx * 59 + i, cy, 101) * (CH21 - 60), y = 30 + hash2(cx, cy * 61 + i, 102) * (CH21 - 60);
            if (ok(x, y) !== TERRAIN.GRASS || !near(x, y, 26) || hash2(i, cx + cy, 103) < 0.45) continue;
            const r = 14 + hash2(i, cx, cy + 104) * 22, g = c2.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, 'rgba(120,92,56,0.30)'); g.addColorStop(0.6, 'rgba(120,92,56,0.14)'); g.addColorStop(1, 'rgba(120,92,56,0)');
            c2.fillStyle = g; c2.beginPath(); c2.ellipse(x, y, r * 1.3, r * 0.8, hash2(i, cx, 105) * 3, 0, 6.3); c2.fill();
        }
        c2.restore();
    }
    const _bc27 = bakeChunk21;
    bakeChunk21 = function (cx, cy) {
        const cv = _bc27(cx, cy);
        try { reliefChunk(cv, cx, cy); if (!(window.GROUND57 && window.GROUND57.on)) decalChunk(cv, cx, cy); } catch (e) { console.warn('terrain27', e); }
        return cv;
    };
    window.FX27.rebake = function () { try { tcache21.clear(); } catch (e) { } };

    // ------------------------------------------------------------------ 2. ground under things (drawn with the terrain)
    const dirtCache = new Map();
    function dirtSprite(size, built) {
        const key = Math.round(size / 6) * 6 + (built ? 'b' : 'u'); let c = dirtCache.get(key); if (c) return c;
        const W = Math.round(size * 2.1), H = Math.round(size * 1.7); c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
        x.translate(W / 2, H / 2); x.scale(1, H / W);
        const R = W / 2, g = x.createRadialGradient(0, 0, R * 0.25, 0, 0, R);
        const col = built ? '112,86,52' : '90,66,38';
        g.addColorStop(0, `rgba(${col},0.62)`); g.addColorStop(0.55, `rgba(${col},0.38)`); g.addColorStop(1, `rgba(${col},0)`);
        x.fillStyle = g; x.beginPath(); x.arc(0, 0, R, 0, 6.3); x.fill();
        for (let i = 0; i < 70; i++) { const a = Math.random() * 6.3, r = Math.sqrt(Math.random()) * R * 0.85; x.fillStyle = Math.random() < 0.5 ? 'rgba(235,220,185,0.35)' : 'rgba(55,38,20,0.35)'; x.fillRect(Math.cos(a) * r, Math.sin(a) * r, 2.4, 2.4 * (W / H)); }
        dirtCache.set(key, c); return c;
    }
    const leafCache = new Map();
    function floorSprite(R) {
        const key = Math.round(R / 3) * 3; let c = leafCache.get(key); if (c) return c;
        const D = Math.round(key * 4.4); c = document.createElement('canvas'); c.width = D; c.height = Math.round(D * 0.8); const x = c.getContext('2d');
        x.translate(D / 2, c.height / 2); x.scale(1, 0.8);
        const g = x.createRadialGradient(0, 0, key * 0.3, 0, 0, key * 2.1); g.addColorStop(0, 'rgba(18,36,12,0.55)'); g.addColorStop(0.6, 'rgba(24,44,14,0.30)'); g.addColorStop(1, 'rgba(24,44,14,0)');
        x.fillStyle = g; x.beginPath(); x.arc(0, 0, key * 2.1, 0, 6.3); x.fill();
        for (let i = 0; i < 26; i++) { const a = Math.random() * 6.3, r = Math.sqrt(Math.random()) * key * 1.7; x.fillStyle = ['rgba(170,120,40,0.5)', 'rgba(120,70,25,0.5)', 'rgba(90,110,30,0.5)'][i % 3]; x.beginPath(); x.ellipse(Math.cos(a) * r, Math.sin(a) * r, 2.2, 1.2, a, 0, 6.3); x.fill(); }
        leafCache.set(key, c); return c;
    }
    // trampled earth: villagers wear paths into the grass
    const WC = 20; let wear = null, wearCols = 0;
    function wearInit() { wearCols = Math.ceil(MAP_WIDTH / WC); wear = new Float32Array(wearCols * Math.ceil(MAP_HEIGHT / WC)); }
    let wearMap = null;
    const pathSprite = (() => { const c = document.createElement('canvas'); c.width = c.height = 44; const x = c.getContext('2d'); const g = x.createRadialGradient(22, 22, 2, 22, 22, 21); g.addColorStop(0, 'rgba(118,90,56,0.9)'); g.addColorStop(0.6, 'rgba(118,90,56,0.45)'); g.addColorStop(1, 'rgba(118,90,56,0)'); x.fillStyle = g; x.fillRect(0, 0, 44, 44); return c; })();
    let wearT = 0;
    const _us27 = updateSimulation;
    updateSimulation = function (dt) {
        _us27(dt);
        if (fx() < 2) return;
        if (wearMap !== mapGrid) { wearMap = mapGrid; wearInit(); }
        wearT += dt; if (wearT < 0.25) return; const step = wearT; wearT = 0;
        for (const u of units) {
            if (u.type !== 'villager' || (u.state !== 'returning' && u.state !== 'gathering' && u.state !== 'moving' && u.state !== 'building')) continue;
            if (u.state === 'gathering' && Math.hypot((u._nodePos ? u._nodePos.x : 1e9) - u.x, (u._nodePos ? u._nodePos.y : 1e9) - u.y) < 40) continue;
            const i = Math.floor(u.x / WC) + Math.floor(u.y / WC) * wearCols; if (i >= 0 && i < wear.length) wear[i] = Math.min(60, wear[i] + step * 1.2);
        }
        if (Math.random() < 0.02) for (let i = 0; i < wear.length; i++) if (wear[i] > 0) wear[i] = Math.max(0, wear[i] - 0.06);   // very slow regrowth
    };
    const _dtl27 = drawTerrainLayer;
    drawTerrainLayer = function (r0, r1, c0, c1) {
        _dtl27(r0, r1, c0, c1);
        const lv = fx(); if (lv < 2) return;
        const x0 = c0 * TILE_SIZE - 120, x1 = (c1 + 1) * TILE_SIZE + 120, y0 = r0 * TILE_SIZE - 120, y1 = (r1 + 1) * TILE_SIZE + 160;
        // paths
        if (wear && wearMap === mapGrid) {
            const cc0 = Math.max(0, Math.floor(x0 / WC)), cc1 = Math.min(wearCols - 1, Math.floor(x1 / WC)), rr0 = Math.max(0, Math.floor(y0 / WC)), rr1 = Math.min(Math.ceil(MAP_HEIGHT / WC) - 1, Math.floor(y1 / WC));
            for (let r = rr0; r <= rr1; r++) for (let c = cc0; c <= cc1; c++) {
                const w = wear[c + r * wearCols]; if (w < 1.5) continue;
                const px = c * WC + WC / 2, py = r * WC + WC / 2;
                if (mapGrid[Math.floor(py / TILE_SIZE)] && mapGrid[Math.floor(py / TILE_SIZE)][Math.floor(px / TILE_SIZE)] !== TERRAIN.GRASS) continue;
                ctx.globalAlpha = Math.min(0.85, w / 22); ctx.drawImage(pathSprite, px - 20, py - 20, 40, 40);
            }
            ctx.globalAlpha = 1;
        }
        // earth under buildings
        for (const b of buildings) {
            if (b.x < x0 || b.x > x1 || b.y < y0 || b.y > y1) continue;
            const d = BUILDING_DEFS[b.type]; if (!d || d.isFarm || d.isWall || d.isGate || b.type === 'dock') continue;
            const s = dirtSprite(b.size, b.built); ctx.globalAlpha = b.built ? 1 : 0.85;
            ctx.drawImage(s, b.x - s.width / 2, b.y + b.size * 0.06 - s.height / 2);
        }
        ctx.globalAlpha = 1;
        // dark forest floor under the trees
        for (const r of resourcesList) {
            if (r.type !== 'wood' || r.x < x0 || r.x > x1 || r.y < y0 || r.y > y1) continue;
            const s = floorSprite(r.radius || 16); ctx.drawImage(s, r.x - s.width / 2 + 2, r.y - s.height / 2 + 6);
        }
    };

    // ------------------------------------------------------------------ 3. drifting cloud shadows, vignette
    let cloudPat = null, vigC = null, vigW = 0, vigH = 0;
    function cloudTile() {
        const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d');
        for (let i = 0; i < 26; i++) {
            const bx = hash2(i, 5, 301) * N, by = hash2(i, 6, 302) * N, r = 38 + hash2(i, 7, 303) * 62, a = 0.10 + hash2(i, 8, 304) * 0.13;
            for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) {
                const g = x.createRadialGradient(bx + ox, by + oy, r * 0.1, bx + ox, by + oy, r); g.addColorStop(0, `rgba(18,30,52,${a})`); g.addColorStop(1, 'rgba(18,30,52,0)');
                x.fillStyle = g; x.beginPath(); x.ellipse(bx + ox, by + oy, r * 1.35, r * 0.85, 0.4, 0, 6.3); x.fill();
            }
        }
        return c;
    }
    const _rg27 = renderGame;
    renderGame = function () {
        _rg27();
        const lv = fx(); if (lv < 2 || typeof gameStarted !== 'undefined' && !gameStarted) return;
        const W = canvas.width, H = canvas.height, dpr = W / (viewportWidth || W), k = dpr * cameraZoom, t = nowS();
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
        if (lv >= 3) {
            if (!cloudPat) cloudPat = ctx.createPattern(cloudTile(), 'repeat');
            const sc = 7, dx = t * 11, dy = t * 4;
            if (cloudPat.setTransform) cloudPat.setTransform(new DOMMatrix([sc * k, 0, 0, sc * k, (dx - camera.x) * k, (dy - camera.y) * k]));
            ctx.fillStyle = cloudPat; ctx.globalAlpha = 0.42; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
        }
        if (!vigC || vigW !== W || vigH !== H) {
            vigW = W; vigH = H; vigC = document.createElement('canvas'); vigC.width = W; vigC.height = H; const x = vigC.getContext('2d');
            const g = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.hypot(W, H) * 0.56); g.addColorStop(0, 'rgba(8,10,20,0)'); g.addColorStop(1, 'rgba(8,10,20,0.22)');
            x.fillStyle = g; x.fillRect(0, 0, W, H);
        }
        ctx.drawImage(vigC, 0, 0);
        ctx.restore();
    };

    // ------------------------------------------------------------------ 4. settings entry (Settings > Graphics)
    function addRow() {
        const modal = document.getElementById('settings-modal') || document.querySelector('[id*="settings"][class*="fixed"]');
        const pages = document.querySelectorAll('.s22-page'); if (!pages.length) return false;
        const page = pages[3] || pages[pages.length - 1]; if (page.querySelector('#fx27row')) return true;
        const r = document.createElement('div'); r.className = 's22-row'; r.id = 'fx27row';
        r.innerHTML = '<div class="s22-lab"><b>Visual effects</b><small>Terrain relief, cloud shadows, ground detail, paths, vignette, fire &amp; smoke. Lower it if the game feels slow.</small></div><div class="s22-ctl"></div>';
        const s = document.createElement('select'); [['high', 'High'], ['medium', 'Medium'], ['low', 'Low'], ['off', 'Off']].forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; s.appendChild(o); });
        s.value = S22.fx27; s.onchange = () => { S22.fx27 = s.value; save22(); window.FX27.rebake(); };
        r.lastChild.appendChild(s); page.insertBefore(r, page.firstChild.nextSibling || null); return true;
    }
    let tries = 0; const iv = setInterval(() => { if (addRow() || ++tries > 40) clearInterval(iv); }, 500);

    // ------------------------------------------------------------------ 5. automatic fallback when the computer struggles
    let slow = 0, last = performance.now(), cnt = 0;
    const _rg27b = renderGame;
    renderGame = function () {
        const t0 = performance.now(); _rg27b(); const dt = performance.now() - t0;
        if (!navigator.webdriver && FXN[S22.fx27] >= 2 && gameStarted) { slow = slow * 0.97 + dt * 0.03; if (++cnt > 240 && slow > 34) { S22.fx27 = FXN[S22.fx27] >= 3 ? 'medium' : 'low'; cnt = 0; slow = 0; save22(); try { showToast('Game was running slowly - visual effects lowered (Settings > Graphics to change)', 'amber'); } catch (e) { } window.FX27.rebake(); } }
    };
})();
