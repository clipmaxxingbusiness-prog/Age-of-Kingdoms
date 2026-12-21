// v43.0 — CAMPAIGN MAP SCREENS: continent tabs (Europe / America / Asia) -> campaign region map with its battles marked -> mission briefing.
(function () {
    'use strict';
    const G = window.GEO36, H = () => window.CAMP33H;
    if (!G) return;
    const LSK = 'aok_cmap36';
    let ST = { tab: null, camp: null }; try { ST = Object.assign(ST, JSON.parse(localStorage.getItem(LSK) || '{}')); } catch (e) { }
    const saveST = () => { try { localStorage.setItem(LSK, JSON.stringify(ST)); } catch (e) { } };
    const TABS = [['europe', 'Europe', '#b3261e'], ['america', 'America', '#2f8f4f'], ['asia', 'Asia', '#2b6fb8']];
    const TITLE = { europe: 'European Campaigns', america: 'Campaigns of the New World', asia: 'Campaigns of the East' };

    // ------------------------------------------------------------------ css
    const css = document.createElement('style'); css.textContent = `
.cm36{position:absolute;inset:0;overflow:hidden;font-family:'IM Fell English',Georgia,serif;color:#f6e6bc;background:
 radial-gradient(ellipse at 50% 35%,rgba(255,200,120,.10),transparent 60%),
 repeating-linear-gradient(92deg,rgba(0,0,0,.10) 0 2px,transparent 2px 11px),repeating-linear-gradient(88deg,rgba(255,220,160,.035) 0 1px,transparent 1px 17px),linear-gradient(180deg,#4b3120,#2a1a0f 70%,#1c110a)}
.cm36 .book36{position:absolute;left:50%;top:54px;transform:translateX(-50%);padding:14px;border-radius:10px;background:linear-gradient(145deg,#6d4a28,#3a2412);box-shadow:0 0 0 2px #1a0f07,0 0 0 4px #b78a34,0 24px 60px rgba(0,0,0,.75),inset 0 0 18px rgba(0,0,0,.6)}
.cm36 .map36{position:relative;overflow:hidden;border-radius:5px;box-shadow:inset 0 0 0 2px rgba(60,36,10,.8),0 0 0 1px #1a0f07;background:#d9c08a}
.cm36 canvas.bg36{position:absolute;inset:0;width:100%;height:100%;display:block}
.cm36 .plate36{position:absolute;top:8px;left:50%;transform:translateX(-50%);z-index:5;padding:7px 34px;font-family:'Texturina','Cinzel',Georgia,serif;font-weight:700;letter-spacing:.14em;font-size:19px;color:#f6dc8e;text-transform:none;background:linear-gradient(180deg,#80562c,#4a2e16);border:2px solid #cfa23f;border-radius:3px;box-shadow:0 3px 10px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,230,170,.35);text-shadow:0 1px 2px #000;white-space:nowrap}
.cm36 .plate36 small{display:block;font-size:11px;letter-spacing:.3em;color:#e6c98a;font-weight:400;text-transform:uppercase;margin-top:1px;text-align:center}
.cm36 .mk36{position:absolute;transform:translate(-50%,-100%);text-align:center;cursor:pointer;z-index:3;transition:transform .12s}
.cm36 .mk36:hover{transform:translate(-50%,-100%) scale(1.09);z-index:9}
.cm36 .mk36 img.flag34{height:46px;filter:drop-shadow(0 3px 3px rgba(0,0,0,.55));display:block;margin:0 auto}
.cm36 .mk36.soon{cursor:default}.cm36 .mk36.soon img.flag34{filter:grayscale(.85) brightness(.8) drop-shadow(0 3px 3px rgba(0,0,0,.45));opacity:.8}
.cm36 .lb36{display:inline-block;margin-top:2px;padding:2px 9px;font-family:'Texturina',Georgia,serif;font-weight:600;font-size:12.5px;letter-spacing:.02em;color:#f6e6bc;background:linear-gradient(180deg,#6d4a2a,#3b2514);border:1px solid #c9a24a;border-radius:2px;box-shadow:0 2px 4px rgba(0,0,0,.55);white-space:nowrap}
.cm36 .lb36 small{display:block;font-size:10.5px;font-weight:400;color:#d8bf86;letter-spacing:.05em;margin-top:-1px}
.cm36 .mk36.soon .lb36{opacity:.78}
.cm36 .st36{display:inline-block;width:15px;height:15px;line-height:15px;border-radius:50%;font-size:10px;background:#2e5a22;border:1px solid #bde0a6;color:#e9ffd9;margin-left:5px;vertical-align:1px}
.cm36 .st36.p{background:#7a4a14;border-color:#e8c06a;color:#ffe9b0;width:auto;padding:0 5px;border-radius:8px}
.cm36 .ms36{position:absolute;transform:translate(-50%,-50%);z-index:4;cursor:pointer;text-align:center;width:0;height:0}
.cm36 .ms36 .seal{position:absolute;left:-17px;top:-17px;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:700 16px 'Texturina',Georgia,serif;color:#fbe9b4;background:radial-gradient(circle at 35% 30%,#c4382a,#7a1710 70%);border:2px solid #e3b95a;box-shadow:0 3px 6px rgba(0,0,0,.6),inset 0 0 6px rgba(0,0,0,.45);transition:transform .12s}
.cm36 .ms36:hover .seal{transform:scale(1.18)}
.cm36 .ms36.done .seal{background:radial-gradient(circle at 35% 30%,#4f9a3c,#224d18 70%)}
.cm36 .ms36.lock{cursor:default}.cm36 .ms36.lock .seal{background:radial-gradient(circle at 35% 30%,#8a8478,#4d493f 70%);border-color:#9a917c;color:#d8d0bc}
.cm36 .ms36.next .seal{animation:pulse36 1.6s ease-in-out infinite}
@keyframes pulse36{0%,100%{box-shadow:0 0 0 0 rgba(255,216,110,.85),0 3px 6px rgba(0,0,0,.6)}50%{box-shadow:0 0 0 11px rgba(255,216,110,0),0 3px 6px rgba(0,0,0,.6)}}
.cm36 .ms36 .lb36{position:absolute;white-space:nowrap}
.cm36 .ms36.lock .lb36{opacity:.6}
.cm36 .ms36 .lb36.r{left:25px;top:-14px;text-align:left}.cm36 .ms36 .lb36.l{right:25px;top:-14px;text-align:right}.cm36 .ms36 .lb36.t{left:0;top:-52px;transform:translateX(-50%)}.cm36 .ms36 .lb36.b{left:0;top:23px;transform:translateX(-50%)}
.cm36 svg.rt36{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}
.cm36 .tabs36{position:absolute;right:0;top:120px;z-index:8;display:flex;flex-direction:column;gap:12px}
.cm36 .tab36{width:168px;padding:9px 30px 9px 22px;font-family:'Texturina',Georgia,serif;font-weight:700;font-size:15px;letter-spacing:.04em;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.7);cursor:pointer;clip-path:polygon(0 0,100% 0,90% 50%,100% 100%,0 100%);box-shadow:0 3px 8px rgba(0,0,0,.5);transform:translateX(34px);transition:transform .15s;filter:saturate(.8) brightness(.85)}
.cm36 .tab36:hover{transform:translateX(18px)}.cm36 .tab36.on{transform:translateX(-4px);filter:none}
.cm36 .btm36{position:absolute;left:18px;bottom:16px;z-index:8;display:flex;gap:10px;align-items:center;padding:8px 10px;background:linear-gradient(180deg,#7c5a38,#4b3220);border:2px solid #cfa23f;border-radius:3px;box-shadow:0 4px 12px rgba(0,0,0,.6)}
.cm36 .b36{font-family:'Texturina',Georgia,serif;font-weight:700;font-size:12.5px;letter-spacing:.1em;text-transform:uppercase;padding:7px 15px;cursor:pointer;color:#f6dc8e;background:linear-gradient(180deg,#8e2a1a,#5a160c);border:1px solid #1e0a04;border-radius:2px;box-shadow:inset 0 1px 0 rgba(255,220,160,.35)}
.cm36 .b36:hover{filter:brightness(1.2)}.cm36 .b36.alt{background:linear-gradient(180deg,#6a5334,#3d2e1a)}.cm36 .b36.go{background:linear-gradient(180deg,#2f7a2a,#17481a)}
.cm36 .x36{position:absolute;right:14px;top:10px;z-index:9;font-size:30px;line-height:24px;cursor:pointer;color:#f6dc8e;text-shadow:0 2px 4px #000}
.cm36 .tip36{position:absolute;z-index:12;pointer-events:none;max-width:250px;padding:7px 11px;font-size:13px;line-height:1.3;color:#f6e6bc;background:rgba(30,18,9,.95);border:1px solid #cfa23f;border-radius:3px;box-shadow:0 4px 12px rgba(0,0,0,.7);display:none}
.cm36 .tip36 b{font-family:'Texturina',Georgia,serif;color:#f6dc8e;display:block;font-size:14px}
@media (max-width:760px){
.cm36 .book36{top:46px;padding:7px}.cm36 .plate36{font-size:14px;padding:5px 16px;top:5px}.cm36 .plate36 small{font-size:9px}
.cm36 .tabs36{right:0;left:0;top:auto;bottom:66px;flex-direction:row;gap:6px;padding:0 10px}
.cm36 .tab36{flex:1;width:auto;padding:8px 6px;text-align:center;clip-path:none;transform:none;border-radius:3px;font-size:14px}.cm36 .tab36.on{transform:none;box-shadow:0 0 0 2px #f6dc8e}
.cm36 .btm36{left:10px;right:10px;bottom:10px;justify-content:center;flex-wrap:wrap;gap:6px;padding:6px}.cm36 .b36{padding:6px 9px;font-size:11px}
.cm36 .mk36 img.flag34{height:34px}.cm36 .lb36{font-size:11px;padding:1px 6px}.cm36 .lb36 small{font-size:9.5px}
.cm36 .ms36 .seal{left:-14px;top:-14px;width:28px;height:28px;font-size:14px}.cm36 .ms36 .lb36.r{left:20px}.cm36 .ms36 .lb36.l{right:20px}.cm36 .ms36 .lb36.b{top:19px}.cm36 .ms36 .lb36.t{top:-46px}
}
`; document.head.appendChild(css);

    // ------------------------------------------------------------------ the painter
    function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
    let grain = null;
    function grainPat(c) {
        if (!grain) { grain = document.createElement('canvas'); grain.width = grain.height = 256; const g = grain.getContext('2d'), R = rng(5); for (let i = 0; i < 2600; i++) { g.fillStyle = R() < .5 ? 'rgba(90,60,25,' + (.05 + R() * .08) + ')' : 'rgba(255,245,210,' + (.05 + R() * .1) + ')'; g.fillRect(R() * 256, R() * 256, 1 + R() * 1.6, 1 + R() * 1.6); } for (let i = 0; i < 60; i++) { g.strokeStyle = 'rgba(110,80,40,.05)'; g.lineWidth = 1; g.beginPath(); const x = R() * 256, y = R() * 256; g.moveTo(x, y); g.lineTo(x + R() * 40 - 20, y + R() * 40 - 20); g.stroke(); } }
        return c.createPattern(grain, 'repeat');
    }
    function project(view, W, Hh) {
        const sx = W / view.w, sy = sx / Math.cos(view.c[1] * Math.PI / 180);
        return { sx, sy, px: (lo, la) => [(lo - view.c[0]) * sx + W / 2, Hh / 2 - (la - view.c[1]) * sy] };
    }
    // smooth a ring of pixel points (Chaikin) and roughen it a little, so coasts look drawn by hand
    function ring(pts, closed, seed) {
        let p = pts;
        for (let it = 0; it < 2; it++) {
            const q = []; const n = p.length;
            for (let i = 0; i < (closed ? n : n - 1); i++) { const a = p[i], b = p[(i + 1) % n]; q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); }
            p = closed ? q : [pts[0]].concat(q, [pts[pts.length - 1]]);
        }
        const R = rng(seed || 3), out = []; const n = p.length;
        for (let i = 0; i < (closed ? n : n - 1); i++) {
            const a = p[i], b = p[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(d / 7));
            const nx = -(b[1] - a[1]) / (d || 1), ny = (b[0] - a[0]) / (d || 1);
            for (let j = 0; j < k; j++) { const t = j / k, j0 = (R() - .5) * 1.9; out.push([a[0] + (b[0] - a[0]) * t + nx * j0, a[1] + (b[1] - a[1]) * t + ny * j0]); }
        }
        if (!closed) out.push(p[p.length - 1]);
        return out;
    }
    const pathOf = (pts, closed) => { const P = new Path2D(); pts.forEach((p, i) => i ? P.lineTo(p[0], p[1]) : P.moveTo(p[0], p[1])); if (closed) P.closePath(); return P; };

    function paintMap(cv, view, opt) {
        opt = opt || {};
        const dpr = Math.min(1.6, window.devicePixelRatio || 1), W0 = cv.clientWidth || 1000, H0 = cv.clientHeight || 600, W = cv.width = Math.round(W0 * dpr), Hh = cv.height = Math.round(H0 * dpr);
        const c = cv.getContext('2d'), pr = project(view, W, Hh), sc = W / 1000, zoom = Math.max(.55, Math.min(2.6, pr.sx / 9.5));
        // parchment
        let g = c.createLinearGradient(0, 0, W, Hh); g.addColorStop(0, '#d8be86'); g.addColorStop(.5, '#e0c892'); g.addColorStop(1, '#cdb178'); c.fillStyle = g; c.fillRect(0, 0, W, Hh);
        const R = rng(11);
        // sea: warm sepia wash with soft stains
        c.fillStyle = '#b8ac86'; c.fillRect(0, 0, W, Hh);
        for (let i = 0; i < 26; i++) { const x = R() * W, y = R() * Hh, r = (60 + R() * 220) * sc; g = c.createRadialGradient(x, y, 0, x, y, r); const dark = R() < .55; g.addColorStop(0, dark ? 'rgba(70,78,74,.14)' : 'rgba(255,248,215,.13)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
        // land polygons, seas
        const landPaths = [], seaPaths = [];
        G.land.forEach((L, i) => { const px = L.pts.map(p => pr.px(p[0], p[1])); const xs = px.map(p => p[0]), ys = px.map(p => p[1]); if (Math.max.apply(null, xs) < -50 || Math.min.apply(null, xs) > W + 50 || Math.max.apply(null, ys) < -50 || Math.min.apply(null, ys) > Hh + 50) return; const r = ring(px, true, i + 7); landPaths.push({ r, P: pathOf(r, true), name: L.name }); });
        G.seas.forEach((L, i) => { const px = L.pts.map(p => pr.px(p[0], p[1])); const r = ring(px, true, i + 90); seaPaths.push({ r, P: pathOf(r, true), name: L.name }); });
        c.lineJoin = 'round'; c.lineCap = 'round';
        // water gets darker and calmer next to the coast
        [[26, .05], [18, .06], [11, .08], [5.5, .11]].forEach(([w, a]) => { c.strokeStyle = 'rgba(70,74,66,' + a * 1.15 + ')'; c.lineWidth = w * sc * Math.max(.7, zoom * .8); landPaths.forEach(L => c.stroke(L.P)); });
        // land
        c.fillStyle = '#f0e2b8'; landPaths.forEach(L => c.fill(L.P));
        c.save(); const all = new Path2D(); landPaths.forEach(L => all.addPath(L.P)); c.clip(all);
        c.fillStyle = grainPat(c); c.globalAlpha = .9; c.fillRect(0, 0, W, Hh); c.globalAlpha = 1;
        for (let i = 0; i < 40; i++) { const x = R() * W, y = R() * Hh, r = (40 + R() * 160) * sc; g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, R() < .5 ? 'rgba(140,170,90,.10)' : 'rgba(190,150,80,.11)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
        [[30, .10], [16, .13], [7, .16]].forEach(([w, a]) => { c.strokeStyle = 'rgba(130,92,42,' + a + ')'; c.lineWidth = w * sc * Math.max(.7, zoom * .8); landPaths.forEach(L => c.stroke(L.P)); });
        // political colours (December 1492): each realm tinted with a soft inner edge and a drawn border
        const polyList = (opt.politics && G.polities) ? G.polities : [];
        polyList.forEach((p, pi) => {
            const rings = p.polys.map((pts, k) => ring(pts.map(q => pr.px(q[0], q[1])), true, 300 + pi * 7 + k));
            const P = new Path2D(); rings.forEach(r => P.addPath(pathOf(r, true)));
            c.save(); c.globalAlpha = .46; c.fillStyle = p.col; c.fill(P); c.restore();
            c.save(); c.clip(P); c.strokeStyle = p.col; c.globalAlpha = .34; c.lineWidth = 16 * sc; c.stroke(P); c.globalAlpha = .22; c.lineWidth = 7 * sc; c.stroke(P); c.restore();
            c.save(); c.strokeStyle = 'rgba(88,44,22,.62)'; c.lineWidth = 1.7 * sc; c.setLineDash([7 * sc, 3 * sc, 1.5 * sc, 3 * sc]); c.stroke(P); c.restore();
        });
        // rivers (only on land, drawn inside the clip)
        c.strokeStyle = 'rgba(86,104,104,.9)'; c.lineWidth = Math.max(1, 1.5 * sc * Math.min(1.5, zoom)); c.lineCap = 'round';
        G.rivers.forEach((r, i) => { const px = r.pts.map(p => pr.px(p[0], p[1])); c.stroke(pathOf(ring(px, false, i + 40), false)); });
        c.restore();
        // lakes & inland seas on top of the land
        seaPaths.forEach(S => { c.fillStyle = '#b8ac86'; c.fill(S.P); c.save(); c.clip(S.P); [[16, .13], [8, .13]].forEach(([w, a]) => { c.strokeStyle = 'rgba(70,74,66,' + a + ')'; c.lineWidth = w * sc; c.stroke(S.P); }); c.restore(); });
        // a few wave ticks on the open water
        c.strokeStyle = 'rgba(70,74,66,.38)'; c.lineWidth = Math.max(1, sc * 1.1);
        for (let i = 0, n = 0; i < 900 && n < 150 * sc + 60; i++) { const x = R() * W, y = R() * Hh; if (c.isPointInPath(all, x, y) || seaPaths.some(S => false)) continue; const l = (6 + R() * 8) * sc * Math.min(1.5, zoom); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 4, y - l / 4, x + l / 2, y); c.quadraticCurveTo(x + l * .75, y + l / 4, x + l, y); c.stroke(); n++; }
        // coast lines in ink
        c.strokeStyle = '#4a3216'; c.lineWidth = Math.max(1.2, 1.7 * sc * Math.min(1.4, Math.max(.8, zoom * .8)));
        landPaths.forEach(L => c.stroke(L.P)); seaPaths.forEach(S => { c.lineWidth = Math.max(1.1, 1.5 * sc); c.stroke(S.P); });
        // mountains
        G.mountains.forEach((m, mi) => {
            const px = m.pts.map(p => pr.px(p[0], p[1])); const path = ring(px, false, mi + 200); const size = (2.8 + 2.0 * m.s) * Math.max(.8, Math.min(1.9, zoom * .8)) * sc; let acc = 0;
            for (let i = 1; i < path.length; i++) {
                const a = path[i - 1], b = path[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); acc += d; if (acc < size * 1.5) continue; acc = 0;
                const x = b[0] + (R() - .5) * size * .8, y = b[1] + (R() - .5) * size * .8, h = size * (.8 + R() * .6), w = h * .95;
                if (x < -20 || y < -20 || x > W + 20 || y > Hh + 20) continue;
                c.beginPath(); c.moveTo(x - w, y + h * .35); c.lineTo(x, y - h * .65); c.lineTo(x + w, y + h * .35); c.closePath(); c.fillStyle = '#d3b980'; c.fill();
                c.beginPath(); c.moveTo(x, y - h * .65); c.lineTo(x + w, y + h * .35); c.lineTo(x + w * .1, y + h * .35); c.closePath(); c.fillStyle = 'rgba(110,80,40,.55)'; c.fill();
                c.strokeStyle = '#4a3216'; c.lineWidth = Math.max(.9, sc * 1.1); c.beginPath(); c.moveTo(x - w, y + h * .35); c.lineTo(x, y - h * .65); c.lineTo(x + w, y + h * .35); c.stroke();
            }
        });
        // labels
        c.textAlign = 'center'; c.textBaseline = 'middle';
        const POLKEEP = { 'SAHARA': 1, 'SIBERIA': 1, 'ARABIA': 1, 'SICILY': 1, 'GREECE': 1, 'INDOCHINA': 1, 'TURKESTAN': 0 };
        const placed = []; (opt.avoid || []).forEach(a => { const q = pr.px(a[0], a[1]); placed.push(polyList.length ? [q[0] - 80 * sc, q[1] - 82 * sc, q[0] + 80 * sc, q[1] + 12 * sc] : [q[0] - 100 * sc, q[1] - 66 * sc, q[0] + 100 * sc, q[1] + 60 * sc]); });
        if (polyList.length) {
            const pk = view.pk || 1;
            polyList.forEach(p => p.labels.forEach(l => {
                const [x0, y0] = pr.px(l.lo, l.la); if (x0 < 24 || y0 < 14 || x0 > W - 24 || y0 > Hh - 14) return;
                const fs = Math.max(8.5 * sc, Math.min(34 * sc, l.s * pr.sx * pk * 1.1));
                c.save();
                c.font = '700 ' + Math.round(fs) + 'px "IM Fell English SC","Texturina",Georgia,serif';
                if (c.letterSpacing !== undefined) c.letterSpacing = (.12 * fs) + 'px';
                const w = c.measureText(l.t).width * 1.04 + 4 * sc, hh = fs * 1.1, ang = l.r * Math.PI / 180;
                const ca = Math.abs(Math.cos(ang)), sa = Math.abs(Math.sin(ang)), bw = w * ca + hh * sa, bh = w * sa + hh * ca;
                // try the spot itself, then nudge sideways / up / down to keep clear of flags and other names
                let x = x0, y = y0, box = null;
                for (const [dx, dy] of [[0, 0], [0, -1.4], [0, 1.4], [-1.2, 0], [1.2, 0], [-1.2, -1.4], [1.2, 1.4], [-1.2, 1.4], [1.2, -1.4], [0, -2.6], [0, 2.6]]) {
                    const tx = x0 + dx * bw * .5, ty = y0 + dy * Math.max(bh, hh * 1.2) * .9, bx = [tx - bw / 2, ty - bh / 2, tx + bw / 2, ty + bh / 2];
                    if (bx[0] < 14 * sc || bx[1] < 10 * sc || bx[2] > W - 14 * sc || bx[3] > Hh - 10 * sc) continue;
                    if (!placed.some(q => !(bx[2] < q[0] || bx[0] > q[2] || bx[3] < q[1] || bx[1] > q[3]))) { x = tx; y = ty; box = bx; break; }
                }
                if (!box) { c.restore(); return; } placed.push(box);
                c.translate(x, y); c.rotate(ang);
                c.lineJoin = 'round'; c.strokeStyle = 'rgba(244,232,196,.55)'; c.lineWidth = Math.max(2, fs * .14); c.strokeText(l.t, 0, 0);
                c.fillStyle = 'rgba(58,30,14,.88)'; c.fillText(l.t, 0, 0); c.restore();
            }));
            if (c.letterSpacing !== undefined) c.letterSpacing = '0px';
        }
        G.labels.forEach(l => {
            if (polyList.length && l.k !== 'sea' && !POLKEEP[l.t]) return;
            const [x, y] = pr.px(l.lo, l.la); if (x < 20 || y < 12 || x > W - 20 || y > Hh - 12) return;
            let fs = (10 + 9 * l.s) * Math.max(.85, Math.min(2.4, zoom * .9)) * sc * (l.k === 'sea' ? 1 : .96); if (opt.labelScale) fs *= opt.labelScale;
            const txt = l.t, sea = l.k === 'sea';
            c.save(); c.translate(x, y); c.rotate(l.r * Math.PI / 180);
            c.font = (sea ? 'italic ' : '600 ') + Math.round(fs) + 'px "IM Fell English SC","Texturina",Georgia,serif';
            const w = c.measureText(txt).width * (sea ? 1.08 : 1.3); const box = [x - w / 2, y - fs / 2, x + w / 2, y + fs / 2];
            if (placed.some(b => !(box[2] < b[0] || box[0] > b[2] || box[3] < b[1] || box[1] > b[3]))) { c.restore(); return; } placed.push(box);
            if (c.letterSpacing !== undefined) c.letterSpacing = (sea ? .06 : .2) * fs + 'px';
            c.fillStyle = sea ? 'rgba(70,60,80,.62)' : 'rgba(92,60,24,.66)'; c.fillText(txt, 0, 0);
            c.restore();
        });
        if (c.letterSpacing !== undefined) c.letterSpacing = '0px';
        // compass rose
        if (!opt.noRose) { const rx = W - 90 * sc, ry = Hh - 90 * sc, r0 = 46 * sc; c.save(); c.translate(rx, ry); c.strokeStyle = 'rgba(74,50,22,.8)'; c.lineWidth = 1.2 * sc; c.beginPath(); c.arc(0, 0, r0 * .62, 0, 6.3); c.stroke(); c.beginPath(); c.arc(0, 0, r0 * .5, 0, 6.3); c.stroke();
            for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 - Math.PI / 2, len = (k % 2 ? .6 : 1) * r0, w0 = (k % 2 ? .1 : .16) * r0; c.fillStyle = k % 2 ? 'rgba(130,100,56,.8)' : (k === 0 ? '#9b1d14' : 'rgba(74,50,22,.9)'); c.beginPath(); c.moveTo(Math.cos(a) * len, Math.sin(a) * len); c.lineTo(Math.cos(a + 1.57) * w0, Math.sin(a + 1.57) * w0); c.lineTo(0, 0); c.lineTo(Math.cos(a - 1.57) * w0, Math.sin(a - 1.57) * w0); c.closePath(); c.fill(); }
            c.fillStyle = 'rgba(74,50,22,.85)'; c.font = '700 ' + Math.round(11 * sc) + 'px Georgia,serif'; c.fillText('N', 0, -r0 * 1.12); c.restore(); }
        // old-paper edges and frame
        g = c.createRadialGradient(W / 2, Hh / 2, Math.min(W, Hh) * .35, W / 2, Hh / 2, Math.max(W, Hh) * .74); g.addColorStop(0, 'rgba(70,40,10,0)'); g.addColorStop(1, 'rgba(70,40,10,.55)'); c.fillStyle = g; c.fillRect(0, 0, W, Hh);
        c.strokeStyle = 'rgba(70,44,16,.85)'; c.lineWidth = 2.4 * sc; c.strokeRect(10 * sc, 10 * sc, W - 20 * sc, Hh - 20 * sc); c.lineWidth = 1 * sc; c.strokeRect(15 * sc, 15 * sc, W - 30 * sc, Hh - 30 * sc);
        return pr;
    }

    // ------------------------------------------------------------------ screens
    function esc(s) { return H().esc(s); }
    function sizeBox(book, map) {
        const vw = innerWidth, vh = innerHeight; let w, h;
        if (vw < 760) { w = vw - 28; h = Math.max(260, Math.min(vh - 205, w * 1.5)); }
        else { w = Math.min(1180, vw - 56 - (vw < 900 ? 0 : 60)); h = w * .56; const maxH = vh - 140; if (h > maxH) { h = maxH; w = Math.max(320, h / .56); } }
        map.style.width = Math.round(w) + 'px'; map.style.height = Math.round(h) + 'px';
    }
    function shell(inner, cls) {
        const h = H(); h.show(`<div class="cm36 ${cls || ''}"><div class="x36" id="cm-x" title="Close">×</div><div class="book36"><div class="map36" id="cm-map"><canvas class="bg36"></canvas></div></div>${inner}<div class="tip36" id="cm-tip"></div></div>`);
        const root = h.root, map = root.querySelector('#cm-map'), book = root.querySelector('.book36'); sizeBox(book, map);
        root.querySelector('#cm-x').onclick = () => h.hide();
        return { root, map, cv: map.querySelector('canvas'), tip: root.querySelector('#cm-tip') };
    }
    function pct(pr, view, lon, lat, W, Hh) { const p = pr.px(lon, lat); return [p[0] / W * 100, p[1] / Hh * 100]; }
    function tipAt(S, ev, html) { const b = S.root.getBoundingClientRect(); S.tip.innerHTML = html; S.tip.style.display = 'block'; let x = ev.clientX - b.left + 16, y = ev.clientY - b.top + 14; if (x + 260 > b.width) x -= 290; S.tip.style.left = x + 'px'; S.tip.style.top = y + 'px'; }
    let resizeT = null, redraw = null;
    window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { try { if (redraw && H().root.classList.contains('on') && H().root.querySelector('.cm36')) redraw(); } catch (e) { } }, 160); });

    function campaignsOn(tab) {
        const h = H(), out = [];
        Object.keys(h.CAMPAIGNS).forEach(id => { const g = G.camp[id]; if (g && g.tab === tab) out.push({ id, camp: h.CAMPAIGNS[id], at: g.at }); });
        (window.CAMPAIGNS_SOON || []).forEach(s => { const g = G.soon[s.title]; if (g && g[0] === tab) out.push({ soon: s, at: [g[1], g[2]] }); });
        return out;
    }
    const progCount = camp => { const P = H().prog(camp.id); return camp.missions.filter(m => P.done[m.id]).length; };

    function world() {
        const h = H(); ST.level = 'world'; saveST();
        const tab = ST.tab || 'europe', view = G.views[tab];
        const tabsHtml = TABS.map(t => `<div class="tab36 ${t[0] === tab ? 'on' : ''}" data-t="${t[0]}" style="background:linear-gradient(180deg,${t[2]},${t[2]}cc)">${t[1]}</div>`).join('');
        const S = shell(`<div class="plate36">${esc(TITLE[tab])}${(G.politicsTabs && G.politicsTabs[tab]) ? '<small>' + esc(G.politicsDate || '') + '</small>' : ''}</div><div class="tabs36">${tabsHtml}</div>
          <div class="btm36"><span class="b36" id="cm-menu">Main menu</span><span class="b36 alt" id="cm-save">Save / Load progress</span></div>`, 'world');
        const draw = () => {
            sizeBox(null, S.map); const pr = paintMap(S.cv, view, { avoid: campaignsOn(tab).map(o => o.at), politics: !!(G.politicsTabs && G.politicsTabs[tab]) }); const W = S.cv.width, Hh = S.cv.height;
            S.map.querySelectorAll('.mk36').forEach(e => e.remove());
            campaignsOn(tab).forEach(o => {
                const [x, y] = pct(pr, view, o.at[0], o.at[1], W, Hh), el = document.createElement('div');
                if (o.camp) {
                    const done = progCount(o.camp), tot = o.camp.missions.length; const status = done >= tot ? '<span class="st36">✓</span>' : (done ? `<span class="st36 p">${done}/${tot}</span>` : '');
                    el.className = 'mk36'; el.innerHTML = h.flagOf(o.camp.civ, 46) + `<div class="lb36">${esc(o.camp.title)}${status}<small>${esc(o.camp.years)}</small></div>`;
                    el.onclick = () => { ST.camp = o.id; ST.tab = tab; region(o.id); };
                    el.onmousemove = ev => tipAt(S, ev, `<b>${esc(o.camp.title)}</b>${esc(o.camp.years)} · ${tot} missions${done ? ' · ' + done + ' won' : ''}<br><i>Click to open the campaign map.</i>`); el.onmouseleave = () => { S.tip.style.display = 'none'; };
                } else {
                    el.className = 'mk36 soon'; el.innerHTML = (o.soon.civ ? h.flagOf(o.soon.civ, 40) : '') + `<div class="lb36">${esc(o.soon.title)}<small>${esc(o.soon.years)} · coming soon</small></div>`;
                    el.onmousemove = ev => tipAt(S, ev, `<b>${esc(o.soon.title)}</b>${esc(o.soon.years)}<br><i>This campaign is in the works.</i>`); el.onmouseleave = () => { S.tip.style.display = 'none'; };
                }
                el.style.left = x + '%'; el.style.top = y + '%'; S.map.appendChild(el);
            });
            if (!campaignsOn(tab).length) { const n = document.createElement('div'); n.className = 'lb36'; n.style.cssText = 'position:absolute;left:50%;bottom:22%;transform:translateX(-50%)'; n.textContent = 'No campaigns here yet.'; S.map.appendChild(n); }
        };
        redraw = draw; draw();
        S.root.querySelectorAll('.tab36').forEach(e => e.onclick = () => { ST.tab = e.dataset.t; saveST(); world(); });
        S.root.querySelector('#cm-menu').onclick = h.hide; S.root.querySelector('#cm-save').onclick = h.viewBackup;
    }

    function region(id) {
        const h = H(), camp = h.CAMPAIGNS[id], g = G.camp[id]; if (!camp || !g) return world();
        ST.level = 'region'; ST.camp = id; ST.tab = g.tab; saveST();
        const P = h.prog(id), view = { c: g.region.c, w: g.region.w };
        const nextIdx = Math.max(0, camp.missions.findIndex(m => !P.done[m.id])), allDone = camp.missions.every(m => P.done[m.id]);
        const S = shell(`<div class="plate36">${esc(camp.title)}<small>${esc(camp.years)}</small></div>
          <div class="btm36"><span class="b36" id="cm-back">‹ Back</span><span class="b36 alt" id="cm-about">About</span><span class="b36 alt" id="cm-save">Save / Load</span><span class="b36 go" id="cm-go">${Object.keys(P.done).length ? (allDone ? 'Replay' : 'Continue') : 'Begin'}</span></div>`, 'region');
        const draw = () => {
            sizeBox(null, S.map); const pr = paintMap(S.cv, view, { labelScale: .95, avoid: camp.missions.map(m => g.missions[m.id]).filter(Boolean) }); const W = S.cv.width, Hh = S.cv.height;
            S.map.querySelectorAll('.ms36,svg.rt36').forEach(e => e.remove());
            const pts = camp.missions.map(m => { const p = g.missions[m.id]; return p ? pct(pr, view, p[0], p[1], W, Hh) : null; });
            // dotted route in story order
            const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'rt36'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none');
            const ar = S.map.clientWidth / S.map.clientHeight; let d = '';
            for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; if (!a || !b) continue; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - Math.hypot((b[0] - a[0]), (b[1] - a[1]) / ar * ar * .0) * 0; const bend = (Math.hypot(b[0] - a[0], (b[1] - a[1]) / ar) * .18) * (i % 2 ? 1 : -1); d += `<path d="M${a[0]} ${a[1]} Q${mx - (b[1] - a[1]) / ar * .0 + bend * .0} ${my - bend * .6} ${b[0]} ${b[1]}" fill="none" stroke="rgba(110,28,16,.78)" stroke-width="2.2" stroke-dasharray="5 6" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`; }
            svg.innerHTML = d; S.map.appendChild(svg);
            camp.missions.forEach((m, i) => {
                if (!pts[i]) return; const done = !!P.done[m.id], open = i === 0 || !!P.done[camp.missions[i - 1].id] || done, next = !allDone && i === nextIdx && open;
                const side = (g.missions[m.id][2]) || 'r', el = document.createElement('div');
                el.className = 'ms36 ' + (done ? 'done' : '') + (open ? '' : ' lock') + (next ? ' next' : '');
                el.innerHTML = `<div class="seal">${done ? '✓' : (open ? i + 1 : '🔒')}</div><div class="lb36 ${side}">${i + 1}. ${esc(m.title)}<small>${esc(m.year)}</small></div>`;
                el.style.left = pts[i][0] + '%'; el.style.top = pts[i][1] + '%';
                el.onmousemove = ev => tipAt(S, ev, `<b>${esc(m.title)}</b>${esc(m.year)} — ${esc(m.place)}<br>${done ? '<i>Victory — click to replay.</i>' : (open ? '<i>Click to open the briefing.</i>' : '<i>Win the previous mission first.</i>')}`); el.onmouseleave = () => { S.tip.style.display = 'none'; };
                if (open) el.onclick = () => h.viewBrief(camp, i);
                S.map.appendChild(el);
            });
        };
        redraw = draw; draw();
        S.root.querySelector('#cm-back').onclick = world; S.root.querySelector('#cm-save').onclick = h.viewBackup;
        S.root.querySelector('#cm-go').onclick = () => h.viewBrief(camp, allDone ? 0 : nextIdx);
        S.root.querySelector('#cm-about').onclick = () => {
            const reset = Object.keys(P.done).length ? '<span class="btn alt" id="ab-reset">Restart campaign</span>' : '';
            h.show(`<div class="pg one"><div class="x" id="cs-x">×</div><div class="Rt" style="max-width:760px;margin:auto"><div class="kick">${esc(camp.years)}</div><h1>${esc(camp.title)}</h1>${h.paras(camp.blurb)}${allDone && camp.epilogue ? `<h2>Epilogue</h2><p>${camp.epilogue}</p>` : ''}<div style="margin-top:auto;padding-top:10px"><span class="btn" id="ab-back">Back to the map</span>${reset}</div></div></div>`);
            h.root.querySelector('#cs-x').onclick = region.bind(null, id); h.root.querySelector('#ab-back').onclick = () => region(id);
            const r = h.root.querySelector('#ab-reset'); if (r) r.onclick = () => { if (confirm('Erase your progress in this campaign?')) { h.reset(id); region(id); } };
        };
    }
    window.CMAP36 = {
        off: false, paintMap, world, region,
        open() {
            const h = H(), ids = Object.keys(h.CAMPAIGNS);
            if (!ST.tab) ST.tab = (G.camp[ids[0]] || {}).tab || 'europe';
            if (ST.level === 'region' && ST.camp && h.CAMPAIGNS[ST.camp] && G.camp[ST.camp]) return region(ST.camp);
            world();
        }
    };
    console.log('v43 campaign map ok');
})();
