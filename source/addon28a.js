// ======================================================================
// v28.0 — PAINTED ICONS (units = real portraits, buildings = real art, techs = painted glyphs)
// ======================================================================
(function () {
    if (typeof drawUnit !== 'function' || typeof drawBuilding !== 'function' || typeof UNIT_DEFS === 'undefined') return;
    const SZ = 112, cache = {};
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; };
    function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }

    // --------------------------------------------------------------- frame
    const THEMES = {
        unit:  ['#8fb0c8', '#4c6a82', '#26384a'],
        bld:   ['#c9b98a', '#7f7650', '#3f3b26'],
        tech:  ['#6b5a9a', '#3c2f66', '#1b1433'],
        eco:   ['#9bbf6a', '#58773a', '#2b3d1c'],
        mil:   ['#b86a52', '#7a3a2c', '#3a1a14'],
        sea:   ['#5fa3c9', '#2f6488', '#14324a'],
        holy:  ['#e2cf8a', '#9c8240', '#4a3c18'],
    };
    function backdrop(x, th, ground) {
        const g = x.createRadialGradient(SZ * 0.5, SZ * 0.38, 4, SZ * 0.5, SZ * 0.5, SZ * 0.78);
        g.addColorStop(0, th[0]); g.addColorStop(0.6, th[1]); g.addColorStop(1, th[2]);
        x.fillStyle = g; x.fillRect(0, 0, SZ, SZ);
        if (ground) {
            const gg = x.createLinearGradient(0, SZ * 0.62, 0, SZ);
            gg.addColorStop(0, 'rgba(70,92,40,0)'); gg.addColorStop(0.25, 'rgba(76,100,44,0.85)'); gg.addColorStop(1, 'rgba(34,48,20,0.95)');
            x.fillStyle = gg; x.fillRect(0, SZ * 0.62, SZ, SZ * 0.4);
            x.save(); x.globalAlpha = 0.07; x.fillStyle = '#fff';
            for (let i = 0; i < 40; i++) { x.fillRect((i * 37) % SZ, SZ * 0.66 + ((i * 53) % 40), 2, 1); }
            x.restore();
        }
        // sky light from upper-left
        const l = x.createLinearGradient(0, 0, SZ, SZ); l.addColorStop(0, 'rgba(255,248,220,0.22)'); l.addColorStop(0.5, 'rgba(255,248,220,0)'); l.addColorStop(1, 'rgba(0,0,0,0.25)');
        x.fillStyle = l; x.fillRect(0, 0, SZ, SZ);
    }
    function frame(x) {
        const R = 15;
        // inner shadow
        x.save(); rr(x, 5, 5, SZ - 10, SZ - 10, R - 3); x.clip();
        const iv = x.createRadialGradient(SZ / 2, SZ / 2, SZ * 0.36, SZ / 2, SZ / 2, SZ * 0.74); iv.addColorStop(0, 'rgba(0,0,0,0)'); iv.addColorStop(1, 'rgba(10,6,2,0.5)');
        x.fillStyle = iv; x.fillRect(0, 0, SZ, SZ); x.restore();
        // gold bevel
        const gb = x.createLinearGradient(0, 0, SZ, SZ); gb.addColorStop(0, '#fff1b8'); gb.addColorStop(0.3, '#e0b04a'); gb.addColorStop(0.6, '#8a5c1c'); gb.addColorStop(1, '#d9a63c');
        x.lineWidth = 5; x.strokeStyle = gb; rr(x, 3.5, 3.5, SZ - 7, SZ - 7, R); x.stroke();
        x.lineWidth = 1.6; x.strokeStyle = 'rgba(20,10,2,0.9)'; rr(x, 1, 1, SZ - 2, SZ - 2, R + 2.5); x.stroke();
        x.lineWidth = 1.4; x.strokeStyle = 'rgba(20,10,2,0.8)'; rr(x, 6.6, 6.6, SZ - 13.2, SZ - 13.2, R - 4); x.stroke();
        // corner studs
        for (const [px, py] of [[10, 10], [SZ - 10, 10], [10, SZ - 10], [SZ - 10, SZ - 10]]) { const g = x.createRadialGradient(px - 1, py - 1, 0.5, px, py, 3.2); g.addColorStop(0, '#fff6c8'); g.addColorStop(1, '#a8741f'); x.fillStyle = g; x.beginPath(); x.arc(px, py, 2.6, 0, 7); x.fill(); }
    }
    function newIcon(themeKey, ground) { const c = mk(SZ), x = c.getContext('2d'); x.save(); rr(x, 3, 3, SZ - 6, SZ - 6, 15); x.clip(); backdrop(x, THEMES[themeKey] || THEMES.unit, ground); return { c, x }; }
    function finish(o) { o.x.restore(); frame(o.x); return o.c.toDataURL('image/png'); }
    function softShadow(x, cx, cy, rx, ry, a) { x.save(); x.translate(cx, cy); x.scale(1, ry / rx); const g = x.createRadialGradient(0, 0, 1, 0, 0, rx); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rx, 0, 7); x.fill(); x.restore(); }

    // --------------------------------------------------------------- live game art -> icon
    function withCtx(oc, fn) { const saved = ctx; ctx = oc; try { fn(); } finally { ctx = saved; } }
    // draw live art into a scratch canvas, measure its real outline, then fit it into the frame
    function fitArt(draw, box, maxScale) {
        const T = 420, tc = mk(T), tx = tc.getContext('2d'); tx.save(); tx.translate(T / 2, T * 0.66); withCtx(tx, draw); tx.restore();
        const d = tx.getImageData(0, 0, T, T).data; let x0 = T, y0 = T, x1 = 0, y1 = 0;
        for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) if (d[(y * T + x) * 4 + 3] > 140) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        if (x1 <= x0) return null;
        const w = x1 - x0 + 1, h = y1 - y0 + 1, sc = Math.min(box.w / w, box.h / h, maxScale || 9);
        return { c: tc, sx: x0, sy: y0, w, h, sc, dx: box.cx - w * sc / 2, dy: box.by - h * sc };
    }
    function place(o, art, soft) {
        if (!art) return;
        o.x.imageSmoothingEnabled = true; o.x.imageSmoothingQuality = 'high';
        o.x.drawImage(art.c, art.sx, art.sy, art.w, art.h, art.dx, art.dy, art.w * art.sc, art.h * art.sc);
    }
    function unitPortrait(key) {
        const E = window.EAW3D, def = UNIT_DEFS[key]; let src = null;
        try { src = E && E.iconReady && E.iconReady() ? E.iconCanvas('unit', key, {}) : null; } catch (e) { src = null; }
        if (!src) return '';
        const o = newIcon(def && def.naval ? 'sea' : 'unit', !(def && def.naval));
        const art = fitCanvas(src, { cx: SZ * 0.5, by: SZ * 0.9, w: 96, h: 96 }, 1.0);
        if (art) softShadow(o.x, SZ * 0.5, SZ * 0.88, art.w * art.sc * 0.4, 6, 0.55);
        place(o, art);
        return finish(o);
    }
    function fitCanvas(src, box, maxScale) {
        const T = src.width, d = src.getContext('2d').getImageData(0, 0, T, T).data; let x0 = T, y0 = T, x1 = 0, y1 = 0;
        for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) if (d[(y * T + x) * 4 + 3] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        if (x1 <= x0) return null;
        const w = x1 - x0 + 1, h = y1 - y0 + 1, sc = Math.min(box.w / w, box.h / h, maxScale || 9);
        return { c: src, sx: x0, sy: y0, w, h, sc, dx: box.cx - w * sc / 2, dy: box.by - h * sc };
    }
    function buildingPortrait(key) {
        const E = window.EAW3D, src = E && E.iconReady && E.iconReady() ? E.iconCanvas('bld', key, { tint: (function () { try { return factions.player.color; } catch (e) { return null; } })() }) : null;
        if (!src) return '';
        const o = newIcon('bld', true);
        const art = fitCanvas(src, { cx: SZ * 0.5, by: SZ * 0.88, w: 92, h: 86 }, 1.0);
        if (art) softShadow(o.x, SZ * 0.5, SZ * 0.86, art.w * art.sc * 0.5, 6, 0.5);
        place(o, art);
        return finish(o);
    }

    // --------------------------------------------------------------- painted glyphs (for techs & commands)
    const metal = (x, x0, y0, x1, y1, c) => { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, c[0]); g.addColorStop(0.5, c[1]); g.addColorStop(1, c[2]); return g; };
    const STEEL = ['#f4f7fb', '#aab6c4', '#5d6978'], GOLD = ['#fff0a8', '#e2b345', '#8a5a18'], WOOD = ['#c58b52', '#8c5a2b', '#4d2f14'], RED = ['#ff9a8a', '#d1432f', '#6e1b12'], GREEN = ['#c6e87a', '#74a73a', '#3a5d1c'], BLUE = ['#9cc6ff', '#3f78c8', '#1b3f7a'];
    function outline(x, w) { x.lineWidth = w || 2; x.strokeStyle = 'rgba(18,10,4,0.92)'; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(); }
    function sword(x, ang, sc) { x.save(); x.translate(56, 56); x.rotate(ang); x.scale(sc || 1, sc || 1);
        x.beginPath(); x.moveTo(0, -46); x.lineTo(5.5, -36); x.lineTo(4.5, 14); x.lineTo(-4.5, 14); x.lineTo(-5.5, -36); x.closePath(); x.fillStyle = metal(x, -6, 0, 6, 0, STEEL); x.fill(); outline(x, 2);
        x.beginPath(); x.moveTo(0, -42); x.lineTo(0, 12); x.strokeStyle = 'rgba(70,84,100,0.55)'; x.lineWidth = 1.3; x.stroke();
        x.beginPath(); x.moveTo(-17, 15); x.quadraticCurveTo(0, 8, 17, 15); x.lineTo(17, 21); x.quadraticCurveTo(0, 15, -17, 21); x.closePath(); x.fillStyle = metal(x, -17, 0, 17, 0, GOLD); x.fill(); outline(x, 2);
        x.fillStyle = metal(x, -3, 0, 3, 0, WOOD); x.fillRect(-3.2, 21, 6.4, 15); outline(x, 1.6); x.strokeRect(-3.2, 21, 6.4, 15);
        x.beginPath(); x.arc(0, 40, 5, 0, 7); x.fillStyle = metal(x, -5, 36, 5, 44, GOLD); x.fill(); outline(x, 2); x.restore(); }
    function axe(x, ang) { x.save(); x.translate(56, 56); x.rotate(ang || 0.5);
        x.fillStyle = metal(x, -3, 0, 3, 0, WOOD); x.beginPath(); x.roundRect ? x.roundRect(-3.2, -38, 6.4, 84, 3) : x.rect(-3.2, -38, 6.4, 84); x.fill(); outline(x, 2);
        x.beginPath(); x.moveTo(3, -36); x.bezierCurveTo(30, -46, 40, -16, 28, 4); x.bezierCurveTo(20, -4, 12, -2, 3, 0); x.closePath(); x.fillStyle = metal(x, 3, -40, 38, 4, STEEL); x.fill(); outline(x, 2.2);
        x.beginPath(); x.moveTo(30, -34); x.bezierCurveTo(38, -18, 36, -6, 28, 3); x.strokeStyle = 'rgba(255,255,255,0.8)'; x.lineWidth = 2; x.stroke(); x.restore(); }
    function bow(x) { x.save(); x.translate(56, 56);
        x.beginPath(); x.moveTo(-12, -46); x.bezierCurveTo(30, -26, 30, 26, -12, 46); x.strokeStyle = 'rgba(18,10,4,0.95)'; x.lineWidth = 9; x.lineCap = 'round'; x.stroke();
        x.strokeStyle = metal(x, -10, -40, 34, 40, WOOD); x.lineWidth = 5.4; x.stroke();
        x.beginPath(); x.moveTo(-12, -46); x.lineTo(-12, 46); x.strokeStyle = '#efe3c2'; x.lineWidth = 1.5; x.stroke();
        x.beginPath(); x.moveTo(-34, 0); x.lineTo(38, 0); x.strokeStyle = 'rgba(18,10,4,0.95)'; x.lineWidth = 5; x.stroke(); x.strokeStyle = '#b07a42'; x.lineWidth = 2.4; x.stroke();
        x.beginPath(); x.moveTo(44, 0); x.lineTo(32, -7); x.lineTo(32, 7); x.closePath(); x.fillStyle = metal(x, 32, 0, 44, 0, STEEL); x.fill(); outline(x, 1.8);
        for (const d of [-5, 5]) { x.beginPath(); x.moveTo(-34, 0); x.lineTo(-44, d * 1.6 - 2); x.lineTo(-30, d); x.closePath(); x.fillStyle = '#e8e2d0'; x.fill(); outline(x, 1.3); }
        x.restore(); }
    function target(x) { x.save(); x.translate(56, 58); const cols = ['#f3ead0', '#c8372c', '#f3ead0', '#c8372c', '#f5c542']; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(0, 0, 34 - i * 7, 0, 7); x.fillStyle = cols[i]; x.fill(); if (i < 4) outline(x, 1.3); }
        x.beginPath(); x.moveTo(40, -40); x.lineTo(2, -2); x.strokeStyle = 'rgba(18,10,4,0.95)'; x.lineWidth = 5; x.stroke(); x.strokeStyle = '#b07a42'; x.lineWidth = 2.6; x.stroke();
        x.beginPath(); x.moveTo(46, -46); x.lineTo(36, -42); x.lineTo(42, -36); x.closePath(); x.fillStyle = '#e8e2d0'; x.fill(); outline(x, 1.2); x.restore(); }
    function shield(x, col) { x.save(); x.translate(56, 56); col = col || BLUE;
        x.beginPath(); x.moveTo(-32, -38); x.lineTo(32, -38); x.lineTo(32, -6); x.bezierCurveTo(32, 22, 14, 38, 0, 46); x.bezierCurveTo(-14, 38, -32, 22, -32, -6); x.closePath(); x.fillStyle = metal(x, -32, -38, 32, 46, col); x.fill(); outline(x, 3);
        x.beginPath(); x.moveTo(-26, -32); x.lineTo(26, -32); x.lineTo(26, -6); x.bezierCurveTo(26, 18, 12, 32, 0, 40); x.bezierCurveTo(-12, 32, -26, 18, -26, -6); x.closePath(); x.strokeStyle = 'rgba(255,240,180,0.9)'; x.lineWidth = 2.4; x.stroke();
        x.fillStyle = metal(x, -4, -30, 4, 36, GOLD); x.fillRect(-4.5, -32, 9, 70); x.fillRect(-24, -12, 48, 9); x.strokeStyle = 'rgba(18,10,4,0.7)'; x.lineWidth = 1.2; x.strokeRect(-4.5, -32, 9, 70);
        x.beginPath(); x.arc(0, -8, 6, 0, 7); x.fillStyle = metal(x, -6, -14, 6, -2, STEEL); x.fill(); outline(x, 1.6); x.restore(); }
    function horse(x) { x.save(); x.translate(54, 56);
        const body = metal(x, -30, -44, 36, 44, ['#d9a066', '#9a5f2e', '#4d2c12']);
        x.beginPath(); x.moveTo(-26, 44); x.bezierCurveTo(-30, 10, -24, -18, -6, -34); x.lineTo(-4, -50); x.lineTo(6, -38); x.lineTo(10, -50); x.lineTo(16, -34);
        x.bezierCurveTo(24, -26, 36, -4, 44, 10); x.bezierCurveTo(48, 18, 40, 24, 34, 20); x.bezierCurveTo(28, 14, 22, 2, 14, -2); x.bezierCurveTo(10, 10, 12, 30, 16, 44); x.closePath();
        x.fillStyle = body; x.fill(); outline(x, 2.6);
        x.beginPath(); x.moveTo(-6, -36); x.bezierCurveTo(-36, -26, -38, 10, -34, 38); x.bezierCurveTo(-24, 14, -18, -10, 2, -24); x.closePath(); x.fillStyle = '#26170b'; x.fill(); outline(x, 1.6);
        x.beginPath(); x.arc(16, -16, 3.6, 0, 7); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.arc(17, -15.6, 1.9, 0, 7); x.fillStyle = '#111'; x.fill();
        x.beginPath(); x.ellipse(40, 16, 2.4, 3.2, 0.5, 0, 7); x.fillStyle = '#26170b'; x.fill();
        x.beginPath(); x.moveTo(14, -4); x.lineTo(30, 8); x.strokeStyle = '#a02a20'; x.lineWidth = 3; x.stroke(); x.restore(); }
    function fleur(x) { x.save(); x.translate(56, 54); x.fillStyle = metal(x, -30, -40, 30, 40, GOLD);
        const petal = (dx, dy, r, rot) => { x.save(); x.translate(dx, dy); x.rotate(rot); x.beginPath(); x.moveTo(0, 22); x.bezierCurveTo(-26, 6, -16, -26, 0, -40); x.bezierCurveTo(16, -26, 26, 6, 0, 22); x.fill(); outline(x, 2.2); x.restore(); };
        petal(-22, 4, 0, -0.75); petal(22, 4, 0, 0.75); petal(0, -4, 0, 0);
        x.fillRect(-20, 22, 40, 8); outline(x, 2); x.strokeRect(-20, 22, 40, 8);
        x.beginPath(); x.moveTo(-10, 30); x.quadraticCurveTo(0, 50, 10, 30); x.fill(); outline(x, 2); x.restore(); }
    function crown(x) { x.save(); x.translate(56, 58); x.beginPath(); x.moveTo(-36, 26); x.lineTo(-40, -26); x.lineTo(-18, -4); x.lineTo(0, -38); x.lineTo(18, -4); x.lineTo(40, -26); x.lineTo(36, 26); x.closePath(); x.fillStyle = metal(x, -40, -38, 40, 26, GOLD); x.fill(); outline(x, 3);
        x.fillStyle = 'rgba(120,70,10,0.45)'; x.fillRect(-36, 14, 72, 12);
        for (const [px, py, c] of [[-40, -28, RED], [0, -42, BLUE], [40, -28, RED]]) { x.beginPath(); x.arc(px, py, 5, 0, 7); x.fillStyle = metal(x, px - 5, py - 5, px + 5, py + 5, c); x.fill(); outline(x, 1.6); }
        for (const px of [-20, 0, 20]) { x.beginPath(); x.arc(px, 20, 4.2, 0, 7); x.fillStyle = metal(x, px - 4, 16, px + 4, 24, px === 0 ? RED : GREEN); x.fill(); outline(x, 1.4); } x.restore(); }
    function hammer(x) { x.save(); x.translate(56, 58);
        x.save(); x.rotate(-0.7); x.fillStyle = metal(x, -3, 0, 3, 0, WOOD); x.fillRect(-3.4, -34, 6.8, 80); outline(x, 1.8); x.strokeRect(-3.4, -34, 6.8, 80);
        x.fillStyle = metal(x, -22, -44, 22, -22, STEEL); x.beginPath(); x.rect(-24, -46, 48, 22); x.fill(); outline(x, 2.6); x.fillStyle = 'rgba(255,255,255,0.6)'; x.fillRect(-22, -44, 44, 4); x.restore();
        x.beginPath(); x.moveTo(-34, 30); x.lineTo(34, 30); x.lineTo(28, 20); x.lineTo(40, 14); x.lineTo(40, 6); x.lineTo(-18, 6); x.lineTo(-14, 16); x.lineTo(-24, 22); x.closePath(); x.fillStyle = metal(x, -34, 6, 34, 36, ['#8a97a8', '#4b5666', '#1f2631']); x.fill(); outline(x, 2.6); x.restore(); }
    function pick(x) { x.save(); x.translate(56, 56); x.rotate(0.6); x.fillStyle = metal(x, -3, 0, 3, 0, WOOD); x.fillRect(-3.4, -30, 6.8, 78); outline(x, 1.8); x.strokeRect(-3.4, -30, 6.8, 78);
        x.beginPath(); x.moveTo(-40, -10); x.bezierCurveTo(-26, -34, 26, -34, 40, -10); x.lineTo(34, -8); x.bezierCurveTo(22, -24, -22, -24, -34, -8); x.closePath(); x.fillStyle = metal(x, -40, -34, 40, -8, STEEL); x.fill(); outline(x, 2.6); x.restore(); }
    function wheat(x) { x.save(); x.translate(56, 60);
        for (const a of [-0.45, 0, 0.45]) { x.save(); x.rotate(a); x.beginPath(); x.moveTo(0, 42); x.lineTo(0, -28); x.strokeStyle = '#7a8f3a'; x.lineWidth = 3; x.stroke();
            for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) { x.save(); x.translate(sd * 3, -34 + i * 8 + (sd > 0 ? 3 : 0)); x.rotate(sd * 0.55); x.beginPath(); x.ellipse(0, -5, 3.6, 8, 0, 0, 7); x.fillStyle = metal(x, -3, -12, 3, 2, GOLD); x.fill(); outline(x, 1.2); x.restore(); }
            x.restore(); } x.restore(); }
    function flame(x) { x.save(); x.translate(56, 60);
        const f = (sc, c) => { x.beginPath(); x.moveTo(0, 42 * sc); x.bezierCurveTo(-34 * sc, 30 * sc, -30 * sc, -6 * sc, -8 * sc, -20 * sc); x.bezierCurveTo(-8 * sc, -4 * sc, 0, -2 * sc, 2 * sc, -8 * sc); x.bezierCurveTo(4 * sc, -26 * sc, 16 * sc, -34 * sc, 14 * sc, -48 * sc); x.bezierCurveTo(38 * sc, -26 * sc, 40 * sc, 22 * sc, 0, 42 * sc); x.closePath(); x.fillStyle = c; x.fill(); };
        f(1, metal(x, 0, -48, 0, 42, ['#ffd24a', '#f0742a', '#a8230f'])); outline(x, 2.4); f(0.62, metal(x, 0, -30, 0, 30, ['#fff6b8', '#ffc83d', '#f07a20'])); x.restore(); }
    function bomb(x) { x.save(); x.translate(52, 62); x.beginPath(); x.arc(0, 0, 30, 0, 7); x.fillStyle = metal(x, -22, -22, 26, 26, ['#6b7380', '#262b34', '#08090c']); x.fill(); outline(x, 3);
        x.beginPath(); x.arc(-10, -11, 7, 0, 7); x.fillStyle = 'rgba(255,255,255,0.5)'; x.fill();
        x.fillStyle = metal(x, 0, 0, 0, 0, STEEL); x.fillRect(10, -40, 14, 14); outline(x, 1.6); x.strokeRect(10, -40, 14, 14);
        x.beginPath(); x.moveTo(18, -40); x.quadraticCurveTo(24, -52, 34, -48); x.strokeStyle = '#6b5236'; x.lineWidth = 3; x.stroke();
        x.beginPath(); x.arc(36, -48, 6, 0, 7); x.fillStyle = '#ffd24a'; x.fill(); x.beginPath(); x.arc(36, -48, 3, 0, 7); x.fillStyle = '#fff'; x.fill(); x.restore(); }
    function gun(x) { x.save(); x.translate(56, 58); x.rotate(-0.18); x.fillStyle = metal(x, 0, -10, 0, 10, STEEL); x.beginPath(); x.rect(-34, -12, 74, 11); x.fill(); outline(x, 2.4);
        x.fillStyle = metal(x, 0, 0, 0, 20, WOOD); x.beginPath(); x.moveTo(-38, -6); x.lineTo(-10, -6); x.lineTo(-4, 14); x.lineTo(-46, 24); x.lineTo(-50, 8); x.closePath(); x.fill(); outline(x, 2.4);
        x.beginPath(); x.arc(-8, -16, 4, 0, 7); x.fillStyle = '#f2b63a'; x.fill(); outline(x, 1.2);
        x.beginPath(); x.arc(46, -7, 5, 0, 7); x.fillStyle = 'rgba(255,200,90,0.9)'; x.fill(); x.restore(); }
    function tower(x, wide) { x.save(); x.translate(56, 58); const w = wide ? 40 : 26;
        x.beginPath(); x.moveTo(-w, 40); x.lineTo(-w + 3, -18); x.lineTo(-w - 4, -18); x.lineTo(-w - 4, -36); x.lineTo(-w + 6, -36); x.lineTo(-w + 6, -28); x.lineTo(-w + 14, -28); x.lineTo(-w + 14, -36); x.lineTo(-4, -36); x.lineTo(-4, -28); x.lineTo(4, -28); x.lineTo(4, -36); x.lineTo(w - 14, -36); x.lineTo(w - 14, -28); x.lineTo(w - 6, -28); x.lineTo(w - 6, -36); x.lineTo(w + 4, -36); x.lineTo(w + 4, -18); x.lineTo(w - 3, -18); x.lineTo(w, 40); x.closePath();
        x.fillStyle = metal(x, -w, 0, w, 0, ['#cfc8b6', '#9b9482', '#5a5446']); x.fill(); outline(x, 2.6);
        x.strokeStyle = 'rgba(40,34,24,0.45)'; x.lineWidth = 1; for (let y = -10; y < 40; y += 12) { x.beginPath(); x.moveTo(-w + 2, y); x.lineTo(w - 2, y); x.stroke(); }
        x.beginPath(); x.moveTo(-9, 40); x.lineTo(-9, 14); x.arc(0, 14, 9, Math.PI, 0); x.lineTo(9, 40); x.closePath(); x.fillStyle = '#2a1b0e'; x.fill(); outline(x, 1.8);
        x.fillStyle = '#1a120a'; x.fillRect(-3, -8, 6, 14); x.restore(); }
    function cross(x) { x.save(); x.translate(56, 56); x.beginPath(); x.rect(-9, -44, 18, 88); x.rect(-26, -22, 52, 18); x.fillStyle = metal(x, -26, -44, 26, 44, GOLD); x.fill(); outline(x, 3); x.beginPath(); x.arc(0, -13, 5, 0, 7); x.fillStyle = metal(x, -4, -18, 4, -8, RED); x.fill(); outline(x, 1.4); x.restore(); }
    function crescent(x) { x.save(); x.translate(54, 58); x.beginPath(); x.arc(0, 0, 36, 0, 7); x.arc(14, -4, 29, 0, 7, true); x.fillStyle = metal(x, -36, -36, 36, 36, GOLD); x.fill('evenodd'); outline(x, 2.8);
        x.translate(26, -6); x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 : 12, a = i * Math.PI / 5 - Math.PI / 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fillStyle = metal(x, -12, -12, 12, 12, GOLD); x.fill(); outline(x, 1.8); x.restore(); }
    function wall(x) { x.save(); x.translate(56, 58); const bw = 24, bh = 14;
        for (let r = 0; r < 4; r++) for (let c = -2; c < 3; c++) { const px = c * bw + (r % 2 ? bw / 2 : 0) - 12, py = -26 + r * bh; if (px < -42 || px + bw > 46) continue; x.fillStyle = metal(x, px, py, px + bw, py + bh, ['#d6cfbd', '#a39b86', '#6f6858']); x.fillRect(px, py, bw - 1.5, bh - 1.5); x.strokeStyle = 'rgba(30,24,16,0.85)'; x.lineWidth = 1.6; x.strokeRect(px, py, bw - 1.5, bh - 1.5); }
        x.fillStyle = metal(x, 0, 0, 0, 10, ['#cfc8b6', '#9b9482', '#6f6858']); for (const px of [-40, -16, 8, 32]) { x.fillRect(px, -42, 14, 14); x.strokeRect(px, -42, 14, 14); } x.restore(); }
    function logs(x) { x.save(); x.translate(56, 60); for (const [px, py] of [[-20, 12], [20, 12], [0, -10]]) { x.beginPath(); x.rect(px - 30, py - 11, 60, 22); x.fillStyle = metal(x, 0, py - 11, 0, py + 11, WOOD); x.fill(); outline(x, 2.4); x.beginPath(); x.ellipse(px + 30, py, 7, 11, 0, 0, 7); x.fillStyle = '#d9b27a'; x.fill(); outline(x, 2); x.beginPath(); x.ellipse(px + 30, py, 3, 5, 0, 0, 7); x.strokeStyle = '#8a5a2b'; x.lineWidth = 1.4; x.stroke(); } x.restore(); }
    function ship(x) { x.save(); x.translate(56, 60);
        x.beginPath(); x.moveTo(-44, 6); x.quadraticCurveTo(0, 34, 44, 6); x.lineTo(34, 24); x.quadraticCurveTo(0, 42, -34, 24); x.closePath(); x.fillStyle = metal(x, 0, 6, 0, 40, WOOD); x.fill(); outline(x, 2.6);
        x.beginPath(); x.moveTo(0, 6); x.lineTo(0, -44); x.strokeStyle = '#3b2412'; x.lineWidth = 4; x.stroke();
        x.beginPath(); x.moveTo(3, -42); x.bezierCurveTo(34, -30, 34, -8, 3, 2); x.closePath(); x.fillStyle = metal(x, 3, -42, 34, 2, ['#ffffff', '#efe6cf', '#c9bb98']); x.fill(); outline(x, 2);
        x.beginPath(); x.moveTo(-3, -34); x.bezierCurveTo(-28, -22, -28, -6, -3, 2); x.closePath(); x.fillStyle = '#e8dcbc'; x.fill(); outline(x, 2); x.restore(); }
    function anchor(x) { x.save(); x.translate(56, 56); x.strokeStyle = 'rgba(18,10,4,0.95)'; x.lineCap = 'round'; const strokeBoth = f => { x.lineWidth = 10; x.strokeStyle = 'rgba(18,10,4,0.95)'; f(); x.lineWidth = 5.6; x.strokeStyle = metal(x, -30, -40, 30, 40, STEEL); f(); };
        strokeBoth(() => { x.beginPath(); x.moveTo(0, -26); x.lineTo(0, 34); x.moveTo(-14, -12); x.lineTo(14, -12); x.moveTo(-32, 12); x.quadraticCurveTo(-26, 38, 0, 38); x.quadraticCurveTo(26, 38, 32, 12); x.stroke(); }); x.beginPath(); x.arc(0, -34, 8, 0, 7); x.lineWidth = 10; x.strokeStyle = 'rgba(18,10,4,0.95)'; x.stroke(); x.lineWidth = 5; x.strokeStyle = metal(x, -8, -42, 8, -26, STEEL); x.stroke(); x.restore(); }
    function scroll(x) { x.save(); x.translate(56, 58); x.beginPath(); x.rect(-30, -30, 60, 60); x.fillStyle = metal(x, -30, -30, 30, 30, ['#fbf1d3', '#e8d6a2', '#c2a566']); x.fill(); outline(x, 2.6);
        for (const sy of [-30, 30]) { x.beginPath(); x.roundRect ? x.roundRect(-38, sy - 7, 76, 14, 7) : x.rect(-38, sy - 7, 76, 14); x.fillStyle = metal(x, 0, sy - 7, 0, sy + 7, WOOD); x.fill(); outline(x, 2.4); }
        x.strokeStyle = 'rgba(60,40,20,0.7)'; x.lineWidth = 2.2; for (let y = -16; y <= 18; y += 9) { x.beginPath(); x.moveTo(-20, y); x.lineTo(20 - (y % 2 ? 8 : 0), y); x.stroke(); } x.restore(); }
    function feather(x) { x.save(); x.translate(56, 58); x.rotate(0.7); x.beginPath(); x.moveTo(0, -46); x.bezierCurveTo(30, -26, 26, 22, 0, 40); x.bezierCurveTo(-26, 22, -30, -26, 0, -46); x.fillStyle = metal(x, -26, -40, 26, 40, ['#ffffff', '#cfe8ff', '#6fa8d8']); x.fill(); outline(x, 2.6); x.beginPath(); x.moveTo(0, -46); x.lineTo(0, 52); x.strokeStyle = '#8a6a3a'; x.lineWidth = 2.6; x.stroke(); x.strokeStyle = 'rgba(70,110,150,0.55)'; x.lineWidth = 1.3; for (let y = -34; y < 30; y += 8) { x.beginPath(); x.moveTo(0, y + 6); x.lineTo(14, y - 2); x.moveTo(0, y + 6); x.lineTo(-14, y - 2); x.stroke(); } x.restore(); }
    function gear(x) { x.save(); x.translate(56, 56); x.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 30 : 40; x.lineTo(Math.cos(a - 0.1) * r, Math.sin(a - 0.1) * r); x.lineTo(Math.cos(a + 0.1) * r, Math.sin(a + 0.1) * r); } x.closePath(); x.fillStyle = metal(x, -40, -40, 40, 40, STEEL); x.fill(); outline(x, 2.8); x.beginPath(); x.arc(0, 0, 13, 0, 7); x.fillStyle = '#2b2118'; x.fill(); outline(x, 2); x.restore(); }
    function trident(x) { x.save(); x.translate(56, 56); const st = f => { x.lineWidth = 9; x.strokeStyle = 'rgba(18,10,4,0.95)'; f(); x.lineWidth = 4.6; x.strokeStyle = metal(x, -20, -40, 20, 40, GOLD); f(); };
        st(() => { x.beginPath(); x.moveTo(0, -30); x.lineTo(0, 46); x.moveTo(-20, -40); x.lineTo(-20, -14); x.quadraticCurveTo(-20, -2, 0, -2); x.quadraticCurveTo(20, -2, 20, -14); x.lineTo(20, -40); x.stroke(); }); x.restore(); }
    function coin(x) { x.save(); x.translate(56, 56); x.beginPath(); x.arc(0, 0, 36, 0, 7); x.fillStyle = metal(x, -30, -30, 30, 30, GOLD); x.fill(); outline(x, 3); x.beginPath(); x.arc(0, 0, 27, 0, 7); x.strokeStyle = 'rgba(120,70,10,0.7)'; x.lineWidth = 2.4; x.stroke(); x.fillStyle = 'rgba(120,70,10,0.8)'; x.font = 'bold 38px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', 0, 2); x.restore(); }
    function tent(x) { x.save(); x.translate(56, 60); x.beginPath(); x.moveTo(-42, 36); x.lineTo(0, -38); x.lineTo(42, 36); x.closePath(); x.fillStyle = metal(x, -42, -38, 42, 36, ['#f4ead2', '#d3bf8e', '#9a8450']); x.fill(); outline(x, 2.8); x.beginPath(); x.moveTo(0, -38); x.lineTo(-10, 36); x.lineTo(10, 36); x.closePath(); x.fillStyle = '#3a2614'; x.fill(); outline(x, 1.8); x.beginPath(); x.moveTo(0, -38); x.lineTo(0, -50); x.strokeStyle = '#3b2412'; x.lineWidth = 3; x.stroke(); x.restore(); }
    function house(x) { x.save(); x.translate(56, 60); x.fillStyle = metal(x, -30, 0, 30, 36, ['#e8dcc0', '#c4b48e', '#8b7b57']); x.fillRect(-30, -4, 60, 40); outline(x, 2.6); x.strokeRect(-30, -4, 60, 40); x.beginPath(); x.moveTo(-40, -2); x.lineTo(0, -40); x.lineTo(40, -2); x.closePath(); x.fillStyle = metal(x, -40, -40, 40, 0, RED); x.fill(); outline(x, 2.8); x.fillStyle = '#3a2614'; x.fillRect(-8, 14, 16, 22); x.restore(); }
    function pot(x) { x.save(); x.translate(56, 60); x.beginPath(); x.moveTo(-14, -38); x.lineTo(14, -38); x.lineTo(12, -28); x.bezierCurveTo(40, -16, 38, 30, 14, 40); x.lineTo(-14, 40); x.bezierCurveTo(-38, 30, -40, -16, -12, -28); x.closePath(); x.fillStyle = metal(x, -36, -30, 36, 40, ['#e8a068', '#b3622f', '#6a3115']); x.fill(); outline(x, 2.8); x.beginPath(); x.moveTo(-30, -2); x.quadraticCurveTo(0, 8, 30, -2); x.moveTo(-28, 14); x.quadraticCurveTo(0, 24, 28, 14); x.strokeStyle = '#f2d9a0'; x.lineWidth = 2.6; x.stroke(); x.restore(); }

    const GL = { sword: [x => sword(x, 0.55, 1.0), 'mil'], swords: [x => { sword(x, 0.8, 0.92); sword(x, -0.8, 0.92); }, 'mil'], axe: [axe, 'mil'], bow: [bow, 'mil'], target: [target, 'mil'], shield: [shield, 'mil'], horse: [horse, 'mil'], fleur: [fleur, 'holy'], crown: [crown, 'holy'], hammer: [hammer, 'eco'], pick: [pick, 'eco'], wheat: [wheat, 'eco'], flame: [flame, 'mil'], bomb: [bomb, 'mil'], gun: [gun, 'mil'], tower: [x => tower(x, false), 'bld'], castle: [x => tower(x, true), 'bld'], cross: [cross, 'holy'], crescent: [crescent, 'holy'], wall: [wall, 'bld'], logs: [logs, 'eco'], ship: [ship, 'sea'], anchor: [anchor, 'sea'], scroll: [scroll, 'tech'], feather: [feather, 'tech'], gear: [gear, 'tech'], trident: [trident, 'mil'], coin: [coin, 'holy'], tent: [tent, 'eco'], house: [house, 'bld'], pot: [pot, 'eco'] };
    const EMAP = { '⚔️': 'swords', '🗡️': 'sword', '🔪': 'sword', '🪓': 'axe', '🏹': 'bow', '🎯': 'target', '🛡️': 'shield', '🐎': 'horse', '🐴': 'horse', '🏇': 'horse', '🐫': 'horse', '🐪': 'horse', '🐘': 'horse', '⚜️': 'fleur', '👑': 'crown', '⚒️': 'hammer', '⛏️': 'pick', '🌾': 'wheat', '🌻': 'wheat', '🍇': 'wheat', '🔥': 'flame', '💥': 'flame', '🧨': 'flame', '💣': 'bomb', '🔫': 'gun', '🗼': 'tower', '🏰': 'castle', '🏯': 'castle', '🏛️': 'castle', '⛪': 'cross', '✝️': 'cross', '⚕️': 'cross', '🌙': 'crescent', '☪️': 'crescent', '🧱': 'wall', '🪵': 'logs', '⛵': 'ship', '🚢': 'ship', '🛶': 'ship', '🛥️': 'ship', '🎣': 'ship', '⚓': 'anchor', '📜': 'scroll', '🎓': 'scroll', '⚖️': 'scroll', '🪶': 'feather', '🪽': 'feather', '⚙️': 'gear', '🔱': 'trident', '⛺': 'tent', '🏠': 'house', '🏺': 'pot', '🛒': 'gear', '💰': 'coin' };
    function glyphIcon(emoji) {
        const em = String(emoji || '').replace(/\uFE0F/g, '').trim(), key = Object.keys(EMAP).find(k => k.replace(/\uFE0F/g, '') === em);
        const g = key ? GL[EMAP[key]] : null;
        const o = newIcon(g ? g[1] === 'bld' ? 'tech' : g[1] : 'tech', false);
        // soft spotlight
        const sp = o.x.createRadialGradient(SZ * 0.5, SZ * 0.45, 2, SZ * 0.5, SZ * 0.5, SZ * 0.5); sp.addColorStop(0, 'rgba(255,245,210,0.38)'); sp.addColorStop(1, 'rgba(255,245,210,0)'); o.x.fillStyle = sp; o.x.fillRect(0, 0, SZ, SZ);
        o.x.save(); o.x.translate(56, 56); o.x.scale(0.86, 0.86); o.x.translate(-56, -56);
        o.x.shadowColor = 'rgba(0,0,0,0.55)'; o.x.shadowBlur = 5; o.x.shadowOffsetY = 3;
        if (g) { try { g[0](o.x); } catch (e) { console.warn('icon28 glyph', emoji, e); } }
        else { o.x.shadowBlur = 8; o.x.font = '58px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; o.x.textAlign = 'center'; o.x.textBaseline = 'middle'; o.x.fillText(String(emoji), 56, 60); }
        o.x.restore();
        return finish(o);
    }
    window.GLYPH28 = { glyphIcon, EMAP, GL, H: { metal, outline, STEEL, GOLD, WOOD, RED, GREEN, BLUE, newIcon, finish, softShadow, sword, axe, bow, shield, horse, gun, bomb, ship, flame, feather, tower, cross, SZ } };
    window.ICON28 = { unitPortrait, buildingPortrait, newIcon, finish, mk, rr, SZ, softShadow, THEMES, cache };

    // --------------------------------------------------------------- bare (unframed) glyphs for the resource bar
    function meat(x) { x.save(); x.translate(56, 58); x.rotate(-0.5);
        x.beginPath(); x.rect(-6, 20, 12, 30); x.fillStyle = '#f1e6c8'; x.fill(); outline(x, 2.4);
        for (const dx of [-8, 8]) { x.beginPath(); x.arc(dx, 52, 7, 0, 7); x.fillStyle = '#f1e6c8'; x.fill(); outline(x, 2.2); }
        x.beginPath(); x.moveTo(0, 26); x.bezierCurveTo(-44, 26, -48, -34, -4, -40); x.bezierCurveTo(40, -44, 46, 22, 0, 26); x.closePath(); x.fillStyle = metal(x, -40, -40, 40, 26, ['#e8957a', '#b5472c', '#6e2112']); x.fill(); outline(x, 3);
        x.beginPath(); x.ellipse(-12, -16, 10, 14, -0.5, 0, 7); x.fillStyle = 'rgba(255,225,200,0.45)'; x.fill(); x.restore(); }
    function nuggets(x) { x.save(); x.translate(56, 62); const n = (cx, cy, r, rot) => { x.save(); x.translate(cx, cy); x.rotate(rot); x.beginPath(); for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7, rr2 = r * (i % 2 ? 0.82 : 1.05); x.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2 * 0.86); } x.closePath(); x.fillStyle = metal(x, -r, -r, r, r, ['#fff3a0', '#f0b92e', '#9a5f10']); x.fill(); outline(x, 2.6); x.beginPath(); x.moveTo(-r * 0.5, -r * 0.1); x.lineTo(-r * 0.1, -r * 0.55); x.lineTo(r * 0.3, -r * 0.35); x.strokeStyle = 'rgba(255,255,255,0.85)'; x.lineWidth = 2.4; x.stroke(); x.restore(); };
        n(-18, 14, 22, 0.2); n(20, 16, 20, -0.3); n(2, -14, 24, 0.5); x.restore(); }
    function rocks(x) { x.save(); x.translate(56, 62); const r = (cx, cy, rx, ry, c) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fillStyle = metal(x, cx - rx, cy - ry, cx + rx, cy + ry, c); x.fill(); outline(x, 2.8); x.beginPath(); x.ellipse(cx - rx * 0.3, cy - ry * 0.35, rx * 0.35, ry * 0.2, -0.4, 0, 7); x.fillStyle = 'rgba(255,255,255,0.45)'; x.fill(); };
        r(-4, 22, 40, 20, ['#d8dde4', '#9aa3ae', '#5b6470']); r(-16, 0, 26, 18, ['#e6eaef', '#aab3be', '#666f7b']); r(18, 2, 22, 16, ['#d0d6de', '#8f98a4', '#545c68']); x.restore(); }
    function bare(fn) { const c = mk(96), x = c.getContext('2d'); x.save(); x.scale(96 / 112, 96 / 112); x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 4; x.shadowOffsetY = 2; try { fn(x); } catch (e) { console.warn('icon28 bare', e); } x.restore(); return c.toDataURL('image/png'); }
    function bareImg(fn, px) { return `<img class="rs28" width="${px || 20}" height="${px || 20}" src="${bare(fn)}" alt="" style="display:inline-block;vertical-align:middle">`; }

    // --------------------------------------------------------------- install: icons become painted images
    const CK = { stamp: '', map: {} };
    const ready = () => { try { return gameStarted && factions && factions.player; } catch (e) { return false; } };
    function stampNow() { try { return factions.player.civ + '|' + (factions.player.color || factions.player.colorHex || ''); } catch (e) { return ''; } }
    function artFor(kind, key, emoji) {
        if (!ready()) return null;
        const st = stampNow(); if (st !== CK.stamp) { CK.stamp = st; CK.map = {}; }
        const ck = kind + '|' + key + '|' + emoji + '|' + ((window.UNITTOOL28 && window.UNITTOOL28.tier) ? window.UNITTOOL28.tier(kind === 'elite' ? key : key) : '') + '|' + (kind === 'unit' && window.EAW3D && window.EAW3D.eraOf ? window.EAW3D.eraOf('player') : ''); let u = CK.map[ck];
        if (u === undefined) {
            try {
                if (kind === 'unit') { u = unitPortrait(key); if (!u) { const fb = (window.UNITTOOL28 && window.UNITTOOL28.has(key)) ? window.UNITTOOL28.icon(key) : glyphIcon(emoji); return fb || null; } }
                else if (kind === 'bld') u = buildingPortrait(key);
                else if (kind === 'elite') u = eliteIcon(key);
                else u = glyphIcon(emoji);
            } catch (e) { console.warn('icon28 art', kind, key, e); u = ''; }
            if (u) CK.map[ck] = u; else return null;
        }
        return u || null;
    }
    function eliteIcon(unitKey) {
        if (window.UNITTOOL28 && window.UNITTOOL28.has(unitKey)) return window.UNITTOOL28.icon(unitKey, true);
        const base = unitPortrait(unitKey), c = mk(SZ), x = c.getContext('2d'); const im = new Image(); im.src = base;
        // image decode is async; paint synchronously from a fresh render instead
        const o = newIcon(UNIT_DEFS[unitKey].naval ? 'sea' : 'unit', !UNIT_DEFS[unitKey].naval);
        const u = createUnit(unitKey, 'player', 0, 0); u.facing = 0; u.state = 'idle';
        const art = fitArt(() => drawUnit(u), { cx: SZ * 0.5, by: SZ * 0.84, w: 86, h: 80 }, 4.6);
        if (art) softShadow(o.x, art.dx + art.w * art.sc * 0.5, SZ * 0.82, art.w * art.sc * 0.42, 6, 0.55);
        place(o, art);
        // gold star badge
        o.x.save(); o.x.translate(SZ - 24, 26); o.x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 6.5 : 15, a = i * Math.PI / 5 - Math.PI / 2; o.x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } o.x.closePath();
        o.x.fillStyle = metal(o.x, -15, -15, 15, 15, GOLD); o.x.shadowColor = 'rgba(0,0,0,0.7)'; o.x.shadowBlur = 4; o.x.fill(); o.x.shadowBlur = 0; outline(o.x, 2); o.x.restore();
        return finish(o);
    }
    const imgHtml = (u) => `<img class="ic28" src="${u}" alt="">`;
    function hook(def, kind, key, dyn) {
        if (!def) return; const d = Object.getOwnPropertyDescriptor(def, 'icon'); let emoji = d ? d.value : undefined;
        const orig = d && d.get;
        if (orig) { /* dynamic emoji (e.g. palisade/stone wall) */ }
        else if (typeof emoji !== 'string') return;
        Object.defineProperty(def, 'icon', { configurable: true, enumerable: true,
            get() { const e = orig ? orig.call(def) : emoji; const k = kind === 'tech' && /^elite_/.test(key) && UNIT_DEFS[key.slice(6)] ? 'elite' : kind; const kk = k === 'elite' ? key.slice(6) : key; const u = artFor(k === 'tech' ? 'glyph' : k, kk, e); return u ? imgHtml(u) : e; },
            set(v) { emoji = v; } });
    }
    window.__hook28 = hook;
    Object.keys(UNIT_DEFS).forEach(k => hook(UNIT_DEFS[k], 'unit', k));
    Object.keys(BUILDING_DEFS).forEach(k => hook(BUILDING_DEFS[k], 'bld', k));
    Object.keys(RESEARCH_DEFS).forEach(k => hook(RESEARCH_DEFS[k], 'tech', k));
    try { Object.keys(ANIMAL_DEFS).forEach(k => hook(ANIMAL_DEFS[k], 'animal', k)); } catch (e) { }
    // animals / unknown kinds use glyph icons too
    const _art = artFor; // eslint-disable-line

    // selection portrait box: accept <img> markup through textContent
    function patchSel() {
        const el = document.getElementById('sel-icon'); if (!el || el._p28) return; el._p28 = 1;
        const setText = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
        Object.defineProperty(el, 'textContent', { configurable: true, get() { return setText.get.call(el); }, set(v) { if (typeof v === 'string' && v.startsWith('<img')) el.innerHTML = v; else setText.set.call(el, v); } });
    }
    patchSel();

    // static HUD bits
    function patchHud() {
        try {
            const food = document.querySelector('.res-pill[title="Food"] > span:first-child'); if (food && !food.dataset.p28) { food.dataset.p28 = 1; food.innerHTML = bareImg(meat, 20); }
            const pop = document.querySelector('.res-pill[title^="Population"] > span:first-child'); if (pop && !pop.dataset.p28) { pop.dataset.p28 = 1; pop.innerHTML = bareImg(house, 20); }
            const crown28 = document.querySelector('header .fa-crown, header span.text-amber-400'); if (crown28 && !crown28.dataset.p28) { crown28.dataset.p28 = 1; crown28.innerHTML = bareImg(crown, 18); }
            const st = document.getElementById('res-strip22');
            if (st) st.querySelectorAll('.rs22 .ic').forEach(ic => { if (!ic.dataset.p28 && ic.textContent.trim() === '🥩') { ic.dataset.p28 = 1; ic.innerHTML = bareImg(meat, 22); } });
            if (st) st.querySelectorAll('.rs22.pop .ic').forEach(ic => { if (!ic.dataset.p28) { ic.dataset.p28 = 1; ic.innerHTML = bareImg(house, 22); } });
        } catch (e) { }
    }
    const BARE = { wood: bareImg(logs, 20), gold: bareImg(nuggets, 20), stone: bareImg(rocks, 20), food: bareImg(meat, 20) };
    RES_SVGS.wood = bareImg(logs, 20); RES_SVGS.gold = bareImg(nuggets, 20); RES_SVGS.stone = bareImg(rocks, 20);
    try { injectHudResourceIcons(); } catch (e) { }
    setInterval(() => { patchSel(); patchHud(); }, 700); patchHud();

    // command-card extras
    const _cc = createCommandButton;
    createCommandButton = function (icon, label, sublabel, disabled, onClick, onHover) {
        /* halt icon: see addon52a */
        return _cc(icon, label, sublabel, disabled, onClick, onHover);
    };

    // CSS
    const st = document.createElement('style');
    st.textContent = `.ic28{width:30px;height:30px;display:inline-block;vertical-align:middle;filter:drop-shadow(0 1px 1px rgba(0,0,0,.55))}
.medieval-btn .ic28{width:34px;height:34px}
#sel-icon{padding:0 !important;overflow:hidden}
#sel-icon .ic28{width:100%;height:100%;max-width:56px;max-height:56px;filter:none}
#multi-grid .ic28{width:26px;height:26px}
#queue-list .ic28{width:22px;height:22px}
.rs28{filter:drop-shadow(0 1px 1px rgba(0,0,0,.6))}`;
    document.head.appendChild(st);
    window.ICON28.artFor = artFor; window.ICON28.bareImg = bareImg; window.ICON28.glyphs = { meat, nuggets, rocks, logs, house, crown };
})();
