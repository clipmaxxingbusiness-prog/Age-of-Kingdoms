// =====================================================================
// v27 — GRAPHICS II: material textures + ambient occlusion on buildings, soft cast shadows for units,
//        and an effects engine (smoke, fire, dust, sparks, birds)
// =====================================================================
(function () {
    'use strict';
    if (typeof wallFace19 !== 'function' || !window.FX27) return;
    const lvl = () => window.FX27.level();
    const rnd = (a, b) => a + Math.random() * (b - a);
    const mkPat = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return ctx.createPattern(c, 'repeat'); };

    // ------------------------------------------------------------------ 1. material patterns
    let roofPat = null, stonePat = null, plankPat = null, plasterPat = null;
    function pats() {
        if (roofPat) return;
        roofPat = mkPat(96, 48, (x, w, h) => {
            const rh = 6;
            for (let r = 0; r < h / rh; r++) for (let c = -1; c < w / 8 + 1; c++) {
                const px = c * 8 + (r % 2 ? 4 : 0), v = hash2(c, r, 41) - 0.5;
                x.fillStyle = v > 0 ? `rgba(255,255,255,${v * 0.20})` : `rgba(0,0,0,${-v * 0.26})`; x.fillRect(px, r * rh, 8, rh);
                x.fillStyle = 'rgba(0,0,0,0.20)'; x.fillRect(px, r * rh + rh - 1.3, 8, 1.3);          // shadow under each tile
                x.fillStyle = 'rgba(255,255,255,0.10)'; x.fillRect(px, r * rh, 8, 0.8);                // lit top edge
                x.fillStyle = 'rgba(0,0,0,0.13)'; x.fillRect(px + 7.2, r * rh, 0.8, rh);
            }
        });
        stonePat = mkPat(128, 64, (x, w, h) => {
            let y = 0, r = 0;
            while (y < h) {
                const rh = 7 + Math.floor(hash2(r, 3, 51) * 3); let px = -hash2(r, 4, 52) * 10;
                while (px < w) {
                    const bw = 10 + hash2(Math.floor(px), r, 53) * 8, v = hash2(Math.floor(px), r, 54) - 0.5;
                    x.fillStyle = v > 0 ? `rgba(255,248,230,${v * 0.30})` : `rgba(0,0,0,${-v * 0.34})`; x.fillRect(px, y, bw, rh);
                    x.fillStyle = 'rgba(255,255,255,0.14)'; x.fillRect(px + 0.5, y + 0.5, bw - 1, 1);
                    x.fillStyle = 'rgba(0,0,0,0.26)'; x.fillRect(px, y + rh - 1.2, bw, 1.2); x.fillRect(px + bw - 1, y, 1, rh);
                    for (let k = 0; k < 3; k++) { x.fillStyle = hash2(r + k, Math.floor(px), 55) > 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)'; x.fillRect(px + hash2(r, k + Math.floor(px), 56) * bw, y + hash2(r, k, 57) * rh, 1.6, 1.2); }
                    px += bw;
                }
                y += rh; r++;
            }
        });
        plankPat = mkPat(48, 32, (x, w, h) => {
            for (let c = 0; c < w / 6; c++) {
                const v = hash2(c, 1, 61) - 0.5; x.fillStyle = v > 0 ? `rgba(255,235,190,${v * 0.18})` : `rgba(0,0,0,${-v * 0.24})`; x.fillRect(c * 6, 0, 6, h);
                x.fillStyle = 'rgba(0,0,0,0.30)'; x.fillRect(c * 6 + 5, 0, 1, h);
                x.strokeStyle = 'rgba(0,0,0,0.10)'; x.lineWidth = 0.8; x.beginPath(); for (let k = 0; k < 3; k++) { const gx = c * 6 + 1.5 + hash2(c, k, 62) * 3; x.moveTo(gx, 0); x.quadraticCurveTo(gx + (hash2(c, k, 63) - 0.5) * 3, h / 2, gx, h); } x.stroke();
                if (hash2(c, 2, 64) > 0.8) { x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.arc(c * 6 + 3, 6 + hash2(c, 5, 65) * 20, 1.1, 0, 6.3); x.fill(); }
            }
        });
        plasterPat = mkPat(64, 64, (x, w, h) => {
            for (let i = 0; i < 90; i++) { const v = hash2(i, 7, 71) - 0.5; x.fillStyle = v > 0 ? `rgba(255,255,255,${v * 0.22})` : `rgba(60,40,20,${-v * 0.24})`; x.fillRect(hash2(i, 8, 72) * w, hash2(i, 9, 73) * h, 1 + hash2(i, 10, 74) * 4, 1 + hash2(i, 11, 75) * 2); }
        });
    }
    function fillPat(p, seed) {
        if (p.setTransform) p.setTransform(new DOMMatrix([1, 0, 0, 1, (seed * 13) % 64, (seed * 7) % 32]));
        ctx.fillStyle = p;
    }
    const _wf = wallFace19;
    wallFace19 = function (x0, y0, w, hgt, mat, col, trim, seed) {
        _wf(x0, y0, w, hgt, mat, col, trim, seed);
        if (lvl() < 2 || w < 6 || hgt < 6) return;
        pats(); ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, hgt); ctx.clip();
        const p = (mat === 'stone' || mat === 'brick' || mat === 'fitted') ? stonePat : (mat === 'planks' || mat === 'logs') ? plankPat : plasterPat;
        fillPat(p, seed || 0); ctx.globalAlpha = mat === 'brick' || mat === 'fitted' ? 0.55 : 0.85; ctx.fillRect(x0, y0, w, hgt); ctx.globalAlpha = 1;
        // shade under the eaves, soft dark foot, lit left / shaded right
        let g = ctx.createLinearGradient(0, y0, 0, y0 + hgt);
        g.addColorStop(0, 'rgba(10,6,2,0.38)'); g.addColorStop(Math.min(0.5, 14 / hgt), 'rgba(10,6,2,0.06)'); g.addColorStop(0.8, 'rgba(10,6,2,0)'); g.addColorStop(1, 'rgba(10,6,2,0.26)');
        ctx.fillStyle = g; ctx.fillRect(x0, y0, w, hgt);
        g = ctx.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, 'rgba(255,236,190,0.12)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(10,10,40,0.20)');
        ctx.fillStyle = g; ctx.fillRect(x0, y0, w, hgt);
        ctx.restore();
    };
    function roofShade(x0, y0, x1, y1) {
        // light from the top-left: the left half of the roof catches more light
        const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, 'rgba(255,235,180,0.10)'); g.addColorStop(0.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(10,10,50,0.20)');
        ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
    const _gS = gableS19;
    gableS19 = function (cx, cy, z, w, R, c, o, tex) {
        _gS(cx, cy, z, w, R, c, o, tex);
        if (lvl() < 2) return; pats();
        const ridge = cy - z - R, fe = cy + w - z + o * 0.8, x0 = cx - w - o, x1 = cx + w + o;
        ctx.save(); ctx.beginPath(); ctx.rect(x0, ridge, x1 - x0, fe - ridge); ctx.clip();
        if (tex !== 'thatch') { fillPat(roofPat, Math.floor(cx)); ctx.globalAlpha = 0.95; ctx.fillRect(x0, ridge, x1 - x0, fe - ridge); ctx.globalAlpha = 1; }
        roofShade(x0, ridge, x1, fe); ctx.restore();
    };
    const _hip = hipAt19;
    hipAt19 = function (cx, cy, z, w, R, c, o, flick, tex) {
        _hip(cx, cy, z, w, R, c, o, flick, tex);
        if (lvl() < 2) return; pats();
        const bw = w + o, ap = cy - z - R, ft = cy + bw - z + o * 0.4;
        ctx.save(); ctx.beginPath(); ctx.moveTo(cx - bw, ft); ctx.lineTo(cx + bw, ft); ctx.lineTo(cx, ap); ctx.closePath(); ctx.clip();
        fillPat(roofPat, Math.floor(cx)); ctx.globalAlpha = 0.95; ctx.fillRect(cx - bw, ap, bw * 2, ft - ap); ctx.globalAlpha = 1; roofShade(cx - bw, ap, cx + bw, ft); ctx.restore();
    };
    const _gF = gableF19;
    gableF19 = function (cx, cy, z, w, R, c, o, tex, gableCol, trim, mat, seed) {
        _gF(cx, cy, z, w, R, c, o, tex, gableCol, trim, mat, seed);
        if (lvl() < 2) return; pats();
        const bx = cy - w - z, fy = cy + w - z, apexB = bx - R, apexF = fy - R;
        ctx.save(); ctx.beginPath();
        ctx.moveTo(cx - w - o, bx); ctx.lineTo(cx, apexB); ctx.lineTo(cx, apexF); ctx.lineTo(cx - w - o, fy + o * 0.4); ctx.closePath();
        ctx.moveTo(cx + w + o, bx); ctx.lineTo(cx, apexB); ctx.lineTo(cx, apexF); ctx.lineTo(cx + w + o, fy + o * 0.4); ctx.closePath(); ctx.clip();
        if (tex !== 'thatch') { fillPat(roofPat, Math.floor(cx)); ctx.globalAlpha = 0.9; ctx.fillRect(cx - w - o, apexB, (w + o) * 2, fy - apexB + o); ctx.globalAlpha = 1; }
        ctx.restore();
    };

    // ------------------------------------------------------------------ 2. soft cast shadows for units
    const SHADOW27 = new Map();
    function mkShadow27(key, rb) {
        const R = rb * 2.1, w = Math.ceil(R * 2 * 1.45 * .95) + 4, h = Math.ceil(R * 2 * 1.2) + 4, c = document.createElement('canvas'), n = Math.ceil(Math.hypot(w, h)) + 2; c.width = n; c.height = n;
        const x = c.getContext('2d'); x.translate(n / 2, n / 2); const g = x.createRadialGradient(0, 0, 1, 0, 0, R); g.addColorStop(0, 'rgba(6,10,4,0.34)'); g.addColorStop(0.65, 'rgba(6,10,4,0.14)'); g.addColorStop(1, 'rgba(6,10,4,0)');
        x.rotate(0.38); x.scale(1.45, 0.52); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R, 0, 6.3); x.fill(); SHADOW27.set(key, c); return c;
    }
    const _du27 = drawUnit;
    drawUnit = function (u) {
        if (lvl() >= 1 && !(UNIT_DEFS[u.type] && UNIT_DEFS[u.type].naval)) {
            const r = (u.radius || 10), big = UNIT_DEFS[u.type] && UNIT_DEFS[u.type].isCavalry ? 1.5 : 1;
            // 0.2.0: the soft shadow is painted once per size and then stamped (it was a new gradient for every person on every frame)
            const key = Math.round(r * big * 2), sp = SHADOW27.get(key) || mkShadow27(key, r * big);
            ctx.drawImage(sp, u.x + r * 0.9 - sp.width / 2, u.y + r * 0.55 - sp.height / 2);
        }
        _du27(u);
    };

    // ------------------------------------------------------------------ 3. effects engine
    const FX = []; let acc = 0, birdT = 14;
    const MAXFX = () => lvl() >= 3 ? 700 : 300;
    function add(p) { if (FX.length < MAXFX()) FX.push(p); }
    const smoke = (x, y, dark, size) => add({ t: 'smoke', x, y, vx: rnd(-4, 7), vy: rnd(-16, -26), life: rnd(1.6, 2.8), max: 2.8, s: (size || 6) * rnd(0.8, 1.2), dark: dark || 0 });
    const flame = (x, y, s) => add({ t: 'fire', x, y, vx: rnd(-3, 3), vy: rnd(-20, -38), life: rnd(0.35, 0.7), max: 0.7, s: s || 6, ph: Math.random() * 6 });
    const dust = (x, y, s, col) => add({ t: 'dust', x, y, vx: rnd(-8, 8), vy: rnd(-7, -2), life: rnd(0.5, 0.9), max: 0.9, s: s || 5, col: col || '172,148,104' });
    const spark = (x, y) => { const a = rnd(0, 6.3), sp = rnd(40, 110); add({ t: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: rnd(0.18, 0.36), max: 0.36 }); };
    window.FX27.smoke = smoke; window.FX27.flame = flame; window.FX27.dust = dust; window.FX27.spark = spark;

    function viewRect() { const w = (viewportWidth || canvas.width) / cameraZoom, h = (viewportHeight || canvas.height) / cameraZoom; return [camera.x - 100, camera.y - 100, camera.x + w + 100, camera.y + h + 160]; }
    const _us27e = updateSimulation;
    updateSimulation = function (dt) {
        _us27e(dt);
        if (lvl() < 1) { FX.length = 0; return; }
        // move & age
        for (let i = FX.length - 1; i >= 0; i--) {
            const p = FX[i]; p.life -= dt; if (p.life <= 0) { FX.splice(i, 1); continue; }
            p.x += p.vx * dt; p.y += p.vy * dt;
            if (p.t === 'smoke') { p.vx += 3 * dt; p.s += 5 * dt; } else if (p.t === 'dust') { p.s += 9 * dt; p.vy *= 0.96; } else if (p.t === 'spark') p.vy += 260 * dt; else if (p.t === 'bird') { p.x += p.vx * dt; }
        }
        acc += dt; if (acc < 0.1) return; const step = acc; acc = 0;
        const [vx0, vy0, vx1, vy1] = viewRect(), L = lvl();
        // burning / smoking buildings, construction dust
        for (const b of buildings) {
            if (b.x < vx0 - 60 || b.x > vx1 + 60 || b.y < vy0 - 60 || b.y > vy1 + 60) continue;
            const d = BUILDING_DEFS[b.type]; if (!d || d.isWall || d.isGate) continue;
            if (b.built) {
                const r = b.hp / b.maxHp; if (!(r < 0.7)) continue;
                const k = (0.7 - r) / 0.7, S = b.size * (d.isFarm ? 0.3 : 0.38);
                if (Math.random() < step * (1.5 + k * 6)) smoke(b.x + rnd(-S, S), b.y - b.size * 0.34 + rnd(-S * 0.5, S * 0.4), r < 0.35 ? 1 : 0.5, 9 + k * 10);
                if (r < 0.45 && Math.random() < step * (2 + (0.45 - r) * 20)) flame(b.x + rnd(-S, S), b.y - b.size * 0.30 + rnd(-S * 0.4, S * 0.5), 7 + (0.45 - r) * 20);
            } else if (b.buildProgress > 0) {
                let working = false; for (const u of units) { if (u.state === 'building' && u.targetEntityId === b.id && Math.hypot(u.x - b.x, u.y - b.y) < b.size) { working = true; if (Math.random() < step * 3) { spark(u.x + 7, u.y - 4); } } }
                if (working && Math.random() < step * 5) dust(b.x + rnd(-b.size * 0.45, b.size * 0.45), b.y + b.size * 0.4, 6, '190,170,130');
            }
        }
        // hoof dust and fighting sparks
        if (L >= 2) for (const u of units) {
            if (u.x < vx0 || u.x > vx1 || u.y < vy0 || u.y > vy1) continue;
            const ud = UNIT_DEFS[u.type]; if (!ud) continue;
            const px = u._fx27x, py = u._fx27y; u._fx27x = u.x; u._fx27y = u.y;
            if (ud.isCavalry && !ud.naval && px !== undefined && Math.hypot(u.x - px, u.y - py) > 4 && Math.random() < 0.55) dust(u.x - Math.cos(u.facing || 0) * 12, u.y + 12, 4.5);
            if (u.state === 'attacking' && !ud.isRanged && !ud.isSiege && Math.random() < step * 1.6) {
                const t = units.find(q => q.id === u.targetEntityId); if (t && Math.hypot(t.x - u.x, t.y - u.y) < 60) { spark((u.x + t.x) / 2, (u.y + t.y) / 2 - 6); if (Math.random() < 0.4) spark((u.x + t.x) / 2, (u.y + t.y) / 2 - 6); }
            }
        }
        // a few birds
        if (L >= 3) { birdT -= step; if (birdT <= 0) { birdT = rnd(25, 55); const n = 3 + Math.floor(Math.random() * 3), y = vy0 + 120 + Math.random() * (vy1 - vy0 - 300), dir = Math.random() < 0.5 ? 1 : -1, x = dir > 0 ? vx0 - 40 : vx1 + 40; for (let i = 0; i < n; i++) add({ t: 'bird', x: x - dir * i * 26, y: y + i * 9 + rnd(-8, 8), vx: dir * rnd(60, 76), vy: rnd(-2, 2), life: 40, max: 40, ph: Math.random() * 6, s: rnd(0.8, 1.1) }); } }
    };
    function drawFX() {
        if (!FX.length) return; const t = nowS(), [vx0, vy0, vx1, vy1] = viewRect();
        ctx.save();
        for (const p of FX) {
            if (p.x < vx0 || p.x > vx1 || p.y < vy0 - 200 || p.y > vy1) continue;
            const f = p.life / p.max;
            if (p.t === 'smoke') {
                const a = Math.min(1, (1 - f) * 5) * Math.sqrt(f) * (p.dark ? 0.62 : 0.46), c = p.dark ? '40,36,34' : '150,148,146', g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s);
                g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.3); ctx.fill();
            } else if (p.t === 'dust') {
                const a = f * 0.34, g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s); g.addColorStop(0, `rgba(${p.col},${a})`); g.addColorStop(1, `rgba(${p.col},0)`);
                ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.3); ctx.fill();
            }
        }
        ctx.globalCompositeOperation = 'lighter';
        for (const p of FX) {
            if (p.x < vx0 || p.x > vx1 || p.y < vy0 - 200 || p.y > vy1) continue;
            const f = p.life / p.max;
            if (p.t === 'fire') {
                const s = p.s * (0.5 + f), fl = 1 + 0.25 * Math.sin(t * 22 + p.ph);
                let g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, s * 2.6); g.addColorStop(0, `rgba(255,150,40,${0.34 * f})`); g.addColorStop(1, 'rgba(255,90,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, s * 2.6, 0, 6.3); ctx.fill();
                ctx.fillStyle = `rgba(255,${Math.floor(90 + 120 * f)},30,${0.85 * f + 0.1})`; ctx.beginPath(); ctx.moveTo(p.x - s * 0.55, p.y); ctx.quadraticCurveTo(p.x - s * 0.5, p.y - s * 1.1 * fl, p.x, p.y - s * 2.1 * fl); ctx.quadraticCurveTo(p.x + s * 0.5, p.y - s * 1.1 * fl, p.x + s * 0.55, p.y); ctx.closePath(); ctx.fill();
                ctx.fillStyle = `rgba(255,236,150,${0.8 * f})`; ctx.beginPath(); ctx.ellipse(p.x, p.y - s * 0.4, s * 0.22, s * 0.7 * fl, 0, 0, 6.3); ctx.fill();
            } else if (p.t === 'spark') {
                ctx.strokeStyle = `rgba(255,${Math.floor(170 + 80 * f)},90,${f})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04); ctx.stroke();
            }
        }
        ctx.globalCompositeOperation = 'source-over';
        for (const p of FX) {
            if (p.t !== 'bird') continue; if (p.x < vx0 - 80 || p.x > vx1 + 80) continue;
            const fl = Math.sin(t * 9 + p.ph) * 4 * p.s, sx = p.x + 30, sy = p.y + 120;
            ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.beginPath(); ctx.ellipse(sx, sy, 6, 2, 0, 0, 6.3); ctx.fill();   // shadow on the ground
            ctx.strokeStyle = 'rgba(30,26,24,0.85)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath();
            ctx.moveTo(p.x - 7 * p.s, p.y - fl * 0.2); ctx.quadraticCurveTo(p.x - 3 * p.s, p.y - 3 * p.s + fl * 0.4, p.x, p.y); ctx.quadraticCurveTo(p.x + 3 * p.s, p.y - 3 * p.s + fl * 0.4, p.x + 7 * p.s, p.y - fl * 0.2); ctx.stroke();
        }
        ctx.restore();
    }
    const _rg27e = renderGame;
    renderGame = function () {
        _rg27e();
        if (lvl() < 1 || !FX.length) return;
        const dpr = canvas.width / (viewportWidth || canvas.width), k = dpr * cameraZoom;
        ctx.save(); ctx.setTransform(k, 0, 0, k, -camera.x * k, -camera.y * k); try { drawFX(); } catch (e) { console.warn('fx27', e); } ctx.restore();
    };
    window.FX27.list = FX;
})();
