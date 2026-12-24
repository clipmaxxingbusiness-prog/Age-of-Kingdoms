// ======================================================================
// Beta 0.3.0 — Grand Campaign, part B: the painted map of the old world (Atlantic to Khorasan).
//   land, sea and relief are painted from coordinates; provinces are cut out of the land around their cities.
// ======================================================================
(function () {
    'use strict';
    const C = window.CAMP52, G = window.__GEO52; if (!C || !G) return;
    let L0 = -13, L1 = 62, LAT1 = 66.5, LAT0 = 26; const W = 1360, H = 1064; let KX = W / (L1 - L0), KY = H / (LAT1 - LAT0);
    const px = (lon, lat) => [(lon - L0) * KX, (LAT1 - lat) * KY];
    // ---- noise
    function hash(x, y, s) { let h = (Math.floor(x * 1000) * 374761393 + Math.floor(y * 1000) * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
    function hi(x, y, s) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
    function vn(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return hi(xi, yi, s) * (1 - u) * (1 - v) + hi(xi + 1, yi, s) * u * (1 - v) + hi(xi, yi + 1, s) * (1 - u) * v + hi(xi + 1, yi + 1, s) * u * v; }
    function fbm(x, y, s, o) { let t = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { t += a * vn(x * f, y * f, s + i); a *= .5; f *= 2.03; } return t; }
    const mix = (a, b, t) => a + (b - a) * t, cl = (v, a, b) => v < a ? a : v > b ? b : v, ss = (e0, e1, x) => { const t = cl((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
    let rs = 1; const rr = () => { rs = (rs * 1664525 + 1013904223) >>> 0; return rs / 4294967296; };

    // ---- a ragged coastline from the coarse polygon
    function sub(a, b, d, amp, out, k) { if (d <= 0) return; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 7) return; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, r = (hash(mx, my, k) - .5) * 2 * L * amp; const m = [mx - dy / L * r, my + dx / L * r]; sub(a, m, d - 1, amp, out, k + 1); out.push(m); sub(m, b, d - 1, amp, out, k + 1); }
    function rough(flat, k) { const p = []; for (let i = 0; i < flat.length; i += 2) p.push(px(flat[i], flat[i + 1])); const out = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; out.push(a); sub(a, b, 4, .17, out, k); } return out; }
    function path(ctx, pts) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }
    const BIO = { grn: [112, 142, 72], nth: [80, 110, 68], med: [162, 150, 92], ste: [172, 162, 100], des: [208, 184, 132], sno: [168, 182, 176] };

    const M = window.MAP52 = { W, H, KX, KY, px, Q: ((navigator.deviceMemory || 8) >= 8 && (navigator.hardwareConcurrency || 4) >= 6) ? 3 : 2, ready: false, seeds: [], idh: null, hw: W / 2, hh: H / 2, view: null };
    M.setView = v => { v = v || {}; L0 = v.L0 !== undefined ? v.L0 : -13; L1 = v.L1 !== undefined ? v.L1 : 62; LAT0 = v.LAT0 !== undefined ? v.LAT0 : 26; LAT1 = v.LAT1 !== undefined ? v.LAT1 : 66.5; KX = W / (L1 - L0); KY = H / (LAT1 - LAT0); M.KX = KX; M.KY = KY; M.view = v; M.ready = false; M.borders = null; M.terrain = null; };
    // ================================================================== smooth vector borders (0.3.2)
    // The province map is a half-resolution picture, so borders traced from its pixels look like stairs. Here the boundaries between
    // neighbouring provinces are chained into polylines and rounded off, so they can be stroked sharply at any zoom.
    M.buildBorders = function () {
        if (M.borders) return M.borders;
        const hw = M.hw, hh = M.hh, id = M.id, groups = new Map();
        const at = (x, y) => (x < 0 || y < 0 || x >= hw || y >= hh) ? 255 : id[y * hw + x];
        const add = (a, b, x1, y1, x2, y2) => { if (a >= 254) a = 254; if (b >= 254) b = 254; if (a === b) return; const k = a < b ? a * 256 + b : b * 256 + a; let g = groups.get(k); if (!g) { g = []; groups.set(k, g); } g.push([x1, y1, x2, y2]); };
        for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) { const a = id[y * hw + x]; if (a === 255) { const r = at(x + 1, y), d = at(x, y + 1); if (r < 254) add(255, r, x + 1, y, x + 1, y + 1); if (d < 254) add(255, d, x, y + 1, x + 1, y + 1); continue; } const r = at(x + 1, y), d = at(x, y + 1); if (a !== r) add(a, r, x + 1, y, x + 1, y + 1); if (a !== d) add(a, d, x, y + 1, x + 1, y + 1); }
        const key = (x, y) => x * 4096 + y, out = [];
        const smooth = pts => {
            const closed = pts.length > 3 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1];
            let p = closed ? pts.slice(0, -1) : pts.slice(); const n0 = p.length;
            for (let pass = 0; pass < 3; pass++) { const q = p.map(v => v.slice()); for (let i = 0; i < p.length; i++) { if (!closed && (i === 0 || i === p.length - 1)) continue; let sx = 0, sy = 0, c = 0; for (let d = -2; d <= 2; d++) { let j = i + d; if (closed) j = (j % p.length + p.length) % p.length; else if (j < 0 || j >= p.length) continue; sx += p[j][0]; sy += p[j][1]; c++; } q[i] = [sx / c, sy / c]; } p = q; }
            for (let it = 0; it < 2; it++) { const q = []; const n = p.length; for (let i = 0; i < (closed ? n : n - 1); i++) { const a = p[i], b = p[(i + 1) % n]; q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } if (!closed) { q.unshift(p[0]); q.push(p[n - 1]); } p = q; }
            if (closed) p.push(p[0]); return p.map(v => [v[0] * 2, v[1] * 2]);
        };
        groups.forEach((list, k) => {
            const used = new Uint8Array(list.length), vmap = new Map(); list.forEach((sg, i) => { [key(sg[0], sg[1]), key(sg[2], sg[3])].forEach(kk => { let v = vmap.get(kk); if (!v) { v = []; vmap.set(kk, v); } v.push(i); }); });
            for (let i = 0; i < list.length; i++) {
                if (used[i]) continue; const s0 = list[i], pts = [[s0[0], s0[1]], [s0[2], s0[3]]]; used[i] = 1;
                for (const dir of [1, 0]) for (;;) { const p = dir ? pts[pts.length - 1] : pts[0], c = vmap.get(key(p[0], p[1])).find(j => !used[j]); if (c === undefined) break; used[c] = 1; const t = list[c], q = (t[0] === p[0] && t[1] === p[1]) ? [t[2], t[3]] : [t[0], t[1]]; if (dir) pts.push(q); else pts.unshift(q); }
                if (pts.length >= 3) out.push({ a: k >> 8, b: k & 255, pts: smooth(pts) });
            }
        });
        return (M.borders = out);
    };
    // ================================================================== the painting
    M.paint = function () {
        const t0 = performance.now();
        const Q = M.Q; const terrain = document.createElement('canvas'); terrain.width = W * Q; terrain.height = H * Q; const T = terrain.getContext('2d'); T.scale(Q, Q);
        // ---- the land mask
        const mk = document.createElement('canvas'); mk.width = W; mk.height = H; const mc = mk.getContext('2d');
        mc.fillStyle = '#000'; mc.fillRect(0, 0, W, H); mc.fillStyle = '#fff';
        const outer = rough(G.OUTER, 1); path(mc, outer); mc.fill();
        mc.fillStyle = '#000'; const seas = Object.keys(G.SEAS).map((k, i) => rough(G.SEAS[k], 50 + i)); seas.forEach(p => { path(mc, p); mc.fill(); });
        mc.fillStyle = '#fff'; const isl = G.ISL.map((f, i) => rough(f, 20 + i)); isl.forEach(p => { path(mc, p); mc.fill(); });
        const md = mc.getImageData(0, 0, W, H).data;
        const hw = W / 2, hh = H / 2; const land = new Uint8Array(hw * hh);
        for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) land[y * hw + x] = md[((y * 2) * W + x * 2) * 4] > 127 ? 1 : 0;
        M.landFull = md; M.land = land;
        // ---- seeds and the province map (half resolution)
        const seeds = C.PR.map(r => { const p = px(r[3], r[4]); return { id: r[0], x: p[0], y: p[1], look: r[7] }; }); M.seeds = seeds;
        const id = new Uint8Array(hw * hh).fill(255), bio = new Float32Array(hw * hh * 3), dist = new Float32Array(hw * hh);
        const NS = seeds.length, RM = (((M.view && M.view.rm) || 108) ** 2) / 4;     // in half-res units squared: (108px/2)^2
        const sx = seeds.map(s => s.x / 2), sy = seeds.map(s => s.y / 2), sc = seeds.map(s => BIO[s.look]);
        for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) {
            const i = y * hw + x; if (!land[i]) continue;
            const wx = x + 11 * (vn(x * .035, y * .035, 5) - .5), wy = y + 11 * (vn(x * .035 + 9, y * .035, 6) - .5);
            let b1 = 1e9, b2 = 1e9, b3 = 1e9, i1 = 0, i2 = 0, i3 = 0;
            for (let k = 0; k < NS; k++) { const dx = wx - sx[k], dy = wy - sy[k], d = dx * dx + dy * dy; if (d < b3) { if (d < b2) { if (d < b1) { b3 = b2; i3 = i2; b2 = b1; i2 = i1; b1 = d; i1 = k; } else { b3 = b2; i3 = i2; b2 = d; i2 = k; } } else { b3 = d; i3 = k; } } }
            id[i] = b1 < RM ? i1 : 254; dist[i] = Math.sqrt(b1) * 2;
            const w1 = 1 / (b1 + 40) ** 1.6, w2 = 1 / (b2 + 40) ** 1.6, w3 = 1 / (b3 + 40) ** 1.6, ws = w1 + w2 + w3;
            for (let c = 0; c < 3; c++) bio[i * 3 + c] = (sc[i1][c] * w1 + sc[i2][c] * w2 + sc[i3][c] * w3) / ws;
        }
        { // soften the climate colours so provinces do not show as discs
            const tmp = new Float32Array(hw * hh), R = 14;
            for (let c = 0; c < 3; c++) { for (let pass = 0; pass < 2; pass++) {
                for (let y = 0; y < hh; y++) { let sum = 0, n = 0; for (let x = -R; x <= R; x++) { const xx = cl(x, 0, hw - 1); if (land[y * hw + xx]) { sum += bio[(y * hw + xx) * 3 + c]; n++; } } for (let x = 0; x < hw; x++) { tmp[y * hw + x] = n ? sum / n : 0; const a = cl(x + R + 1, 0, hw - 1), b = cl(x - R, 0, hw - 1); if (land[y * hw + a]) { sum += bio[(y * hw + a) * 3 + c]; n++; } if (land[y * hw + b]) { sum -= bio[(y * hw + b) * 3 + c]; n--; } } }
                for (let x = 0; x < hw; x++) { let sum = 0, n = 0; for (let y = -R; y <= R; y++) { const yy = cl(y, 0, hh - 1); if (land[yy * hw + x]) { sum += tmp[yy * hw + x]; n++; } } for (let y = 0; y < hh; y++) { const i = y * hw + x; if (land[i]) bio[i * 3 + c] = n ? sum / n : bio[i * 3 + c]; const a = cl(y + R + 1, 0, hh - 1), b = cl(y - R, 0, hh - 1); if (land[a * hw + x]) { sum += tmp[a * hw + x]; n++; } if (land[b * hw + x]) { sum -= tmp[b * hw + x]; n--; } } } } }
        }
        M.id = id; M.hw = hw; M.hh = hh;
        // adjacency from the picture
        const cnt = {}; for (let y = 0; y < hh - 1; y++) for (let x = 0; x < hw - 1; x++) { const a = id[y * hw + x]; if (a >= 254) continue; for (const o of [1, hw]) { const b = id[y * hw + x + o]; if (b < 254 && b !== a) { const k = a < b ? a + ',' + b : b + ',' + a; cnt[k] = (cnt[k] || 0) + 1; } } }
        const pairs = []; Object.keys(cnt).forEach(k => { if (cnt[k] >= 5) { const [a, b] = k.split(',').map(Number); pairs.push([seeds[a].id, seeds[b].id]); } });
        C.setAdj(pairs); M.pairs = pairs;
        // bounding boxes + centroids per province
        const bb = seeds.map(() => ({ x0: 1e9, y0: 1e9, x1: -1, y1: -1, n: 0, cx: 0, cy: 0 }));
        for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) { const a = id[y * hw + x]; if (a >= 254) continue; const b = bb[a]; if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x; if (y < b.y0) b.y0 = y; if (y > b.y1) b.y1 = y; b.n++; b.cx += x; b.cy += y; }
        bb.forEach(b => { if (b.n) { b.cx /= b.n; b.cy /= b.n; } }); M.bb = bb;
        // ---- height: noise + mountain ranges
        const ht = new Float32Array(hw * hh);
        for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) ht[y * hw + x] = fbm(x / 34, y / 34, 31, 5) * .62 + fbm(x / 90, y / 90, 41, 3) * .22;
        G.MOUNTS.concat((M.view && M.view.mounts) || []).forEach(m => { const pts = []; for (let i = 0; i < m.p.length; i += 2) pts.push(px(m.p[i], m.p[i + 1])); for (let s = 0; s < pts.length - 1; s++) { const a = pts[s], b = pts[s + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.floor(L / 6)); for (let q = 0; q <= n; q++) { const cx = (mix(a[0], b[0], q / n)) / 2 + (hi(s, q, 3) - .5) * 5, cy = (mix(a[1], b[1], q / n)) / 2 + (hi(s, q, 4) - .5) * 5, sg = 8 + hi(q, s, 5) * 4, R = Math.ceil(sg * 2.3); for (let yy = -R; yy <= R; yy++) for (let xx = -R; xx <= R; xx++) { const X = Math.round(cx) + xx, Y = Math.round(cy) + yy; if (X < 0 || Y < 0 || X >= hw || Y >= hh) continue; ht[Y * hw + X] += .10 * Math.exp(-(xx * xx + yy * yy) / (2 * sg * sg)) * (.5 + m.n / 40); } } } });
        // ---- sea depth from a blurred land mask
        let bl = new Float32Array(hw * hh); for (let i = 0; i < bl.length; i++) bl[i] = land[i];
        const box = (src, r) => { const out = new Float32Array(src.length), tmp = new Float32Array(src.length); for (let y = 0; y < hh; y++) { let s = 0; for (let x = -r; x <= r; x++) s += src[y * hw + cl(x, 0, hw - 1)]; for (let x = 0; x < hw; x++) { tmp[y * hw + x] = s / (2 * r + 1); s += src[y * hw + cl(x + r + 1, 0, hw - 1)] - src[y * hw + cl(x - r, 0, hw - 1)]; } } for (let x = 0; x < hw; x++) { let s = 0; for (let y = -r; y <= r; y++) s += tmp[cl(y, 0, hh - 1) * hw + x]; for (let y = 0; y < hh; y++) { out[y * hw + x] = s / (2 * r + 1); s += tmp[cl(y + r + 1, 0, hh - 1) * hw + x] - tmp[cl(y - r, 0, hh - 1) * hw + x]; } } return out; };
        bl = box(box(box(bl, 7), 7), 7);
        // ---- colour every half-resolution pixel
        const cv = document.createElement('canvas'); cv.width = hw; cv.height = hh; const cx = cv.getContext('2d'), im = cx.createImageData(hw, hh), D = im.data;
        for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) {
            const i = y * hw + x, o = i * 4; let r, g, b;
            if (land[i]) {
                const hgt = ht[i]; r = bio[i * 3]; g = bio[i * 3 + 1]; b = bio[i * 3 + 2];
                const v = fbm(x / 12, y / 12, 61, 3) - .5; const vv = 1 + v * .28; r *= vv; g *= vv * 1.02; b *= vv;
                const rock = ss(.66, .98, hgt); r = mix(r, 134, rock * .7); g = mix(g, 124, rock * .7); b = mix(b, 108, rock * .7);
                const snow = ss(1.02, 1.3, hgt) * .6; r = mix(r, 238, snow); g = mix(g, 240, snow); b = mix(b, 242, snow);
                const x1 = Math.max(0, x - 1), y1 = Math.max(0, y - 1), x2 = Math.min(hw - 1, x + 1), y2 = Math.min(hh - 1, y + 1);
                const sh = cl(1 + (ht[y1 * hw + x1] - ht[y2 * hw + x2]) * 4.2, .58, 1.4); r *= sh; g *= sh; b *= sh;
                { const wv = ss(78, 132, dist[i]); if (wv > 0) { const m = (r + g + b) / 3; r = mix(r, m, .4 * wv) * (1 - .22 * wv); g = mix(g, m, .4 * wv) * (1 - .22 * wv); b = mix(b, m, .4 * wv) * (1 - .22 * wv); } }
                // thin shore tint where land meets water
                const sea = 1 - bl[i]; if (sea > .0 && bl[i] < .78) { r = mix(r, 200, (.78 - bl[i]) * .6); g = mix(g, 190, (.78 - bl[i]) * .6); b = mix(b, 140, (.78 - bl[i]) * .6); }
            } else {
                const c = bl[i], shallow = ss(.04, .5, c), n = fbm(x / 9, y / 9, 71, 3) - .5;
                r = mix(20, 108, shallow) + n * 10; g = mix(62, 178, shallow) + n * 12; b = mix(106, 186, shallow) + n * 10;
                const lat = 1 - y / hh; r *= .92 + lat * .12; g *= .92 + lat * .1; b *= .94 + lat * .08;
            }
            D[o] = r; D[o + 1] = g; D[o + 2] = b; D[o + 3] = 255;
        }
        cx.putImageData(im, 0, 0);
        T.imageSmoothingEnabled = true; T.imageSmoothingQuality = 'high'; T.drawImage(cv, 0, 0, W, H);
        // ---- painterly strokes, following the colour underneath
        for (let i = 0; i < 34000; i++) { const x = rr() * W, y = rr() * H, k = (((y / 2) | 0) * hw + ((x / 2) | 0)) * 4, j = .92 + rr() * .16, a = vn(x / 70, y / 70, 8) * 6.28; const l = 4 + rr() * 8; T.strokeStyle = `rgba(${Math.min(255, D[k] * j) | 0},${Math.min(255, D[k + 1] * j) | 0},${Math.min(255, D[k + 2] * j) | 0},.38)`; T.lineWidth = 1.5 + rr() * 2.2; T.beginPath(); T.moveTo(x, y); T.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); T.stroke(); }
        // ---- 0.3.2: a finer layer of strokes, then a grain laid at the canvas's own resolution (so the painting stays crisp when you zoom in)
        for (let i = 0; i < 90000; i++) { const x = rr() * W, y = rr() * H, k = (((y / 2) | 0) * hw + ((x / 2) | 0)) * 4, j = .88 + rr() * .24, a = vn(x / 40, y / 40, 12) * 6.28 + (rr() - .5) * .8; const l = 1.6 + rr() * 3.6; T.strokeStyle = `rgba(${Math.min(255, D[k] * j) | 0},${Math.min(255, D[k + 1] * j) | 0},${Math.min(255, D[k + 2] * j) | 0},.5)`; T.lineWidth = .55 + rr() * .7; T.beginPath(); T.moveTo(x, y); T.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); T.stroke(); }
        { const gs = 192, gc = document.createElement('canvas'); gc.width = gc.height = gs; const g2 = gc.getContext('2d'), gi = g2.createImageData(gs, gs), gd = gi.data;
          for (let i = 0; i < gs * gs; i++) { const v = 128 + (rr() - .5) * 70 + (rr() - .5) * 30; gd[i * 4] = gd[i * 4 + 1] = gd[i * 4 + 2] = v; gd[i * 4 + 3] = 255; }
          g2.putImageData(gi, 0, 0); T.save(); T.setTransform(1, 0, 0, 1, 0, 0); T.globalCompositeOperation = 'overlay'; T.globalAlpha = .3; T.fillStyle = T.createPattern(gc, 'repeat'); T.fillRect(0, 0, terrain.width, terrain.height); T.restore(); }
        // ---- waves
        for (let i = 0; i < 2200; i++) { const x = rr() * W, y = rr() * H, hx = (x / 2) | 0, hy = (y / 2) | 0; if (land[hy * hw + hx]) continue; const deep = 1 - bl[hy * hw + hx]; if (deep < .45) continue; T.strokeStyle = `rgba(190,226,236,${.07 + rr() * .12})`; T.lineWidth = 1 + rr(); T.beginPath(); T.moveTo(x, y); T.quadraticCurveTo(x + 7, y - 2.5, x + 14 + rr() * 8, y); T.stroke(); }
        // ---- coast line
        const coast = (p) => { path(T, p); T.lineJoin = 'round'; T.strokeStyle = 'rgba(247,240,214,.55)'; T.lineWidth = 3.4; T.stroke(); T.strokeStyle = 'rgba(60,44,22,.85)'; T.lineWidth = 1.2; T.stroke(); };
        coast(outer); isl.forEach(coast); T.save(); seas.forEach(p => { path(T, p); T.strokeStyle = 'rgba(247,240,214,.5)'; T.lineWidth = 3.2; T.stroke(); T.strokeStyle = 'rgba(60,44,22,.85)'; T.lineWidth = 1.2; T.stroke(); }); T.restore();
        // ---- forests
        const isLandPx = (x, y) => { const hx = (x / 2) | 0, hy = (y / 2) | 0; return hx >= 0 && hy >= 0 && hx < hw && hy < hh && land[hy * hw + hx]; };
        for (let i = 0; i < 9000; i++) { const x = rr() * W, y = rr() * H; if (!isLandPx(x, y)) continue; const k = ((y / 2) | 0) * hw + ((x / 2) | 0); const gg = bio[k * 3 + 1], rr0 = bio[k * 3]; if (gg < 100 || rr0 > 120 || ht[k] > .62) continue; if (fbm(x / 60, y / 60, 91, 3) < .52) continue; const s = 2.2 + rr() * 2.4; T.fillStyle = `rgba(${28 + rr() * 22 | 0},${70 + rr() * 30 | 0},${34 + rr() * 16 | 0},.9)`; T.beginPath(); T.ellipse(x, y, s, s * .85, 0, 0, 7); T.fill(); T.fillStyle = 'rgba(160,200,100,.28)'; T.beginPath(); T.ellipse(x - s * .3, y - s * .3, s * .4, s * .3, 0, 0, 7); T.fill(); }
        // ---- rivers (Beta 0.4.9): drawn on the land only, thin at the spring and wider towards the sea; each one is pushed a little past its mouth so it always meets the coast
        { const RV = [], KEEP = (M.view && M.view.keep) || /^(danube|rhine|rhone|loire|seine|elbe|vistula|dnieper|don|volga|po|ebro|tagus|nile|euphrates|tigris)$/;
          try { ((window.GEO36 && window.GEO36.rivers) || []).forEach(r => { if (KEEP.test(r.name)) RV.push(r.pts); }); } catch (e) { }
          const XY = q => q.trim().split(/\s+/).map(z => z.split(',').map(Number));
          ((M.view && M.view.rivers) || [`-3.2,41.9 -5.0,41.6 -6.8,41.2 -8.8,41.15`, `-2.9,37.9 -4.5,37.95 -6.0,37.4 -6.35,36.8`, `0.7,42.8 1.2,43.6 0.5,44.4 -0.3,44.9 -0.9,45.4`, `16.9,50.2 17.0,51.0 15.5,52.3 14.5,53.5 14.3,54.1`,
            `24.0,49.2 26.0,48.6 28.0,48.1 29.9,46.3`, `13.0,47.8 15.0,47.2 17.0,45.9 19.0,45.3`, `21.0,48.2 20.6,46.9 20.3,45.6`, `6.2,48.6 6.5,50.0 7.1,50.9`, `1.5,43.0 2.2,44.0 3.0,44.9`]).forEach(q => RV.push(XY(q)));
          T.save(); T.lineCap = 'round'; T.lineJoin = 'round';
          RV.forEach((pts0, ri) => {
            if (!pts0 || pts0.length < 2) return; const pts = pts0.map(q => px(q[0], q[1]));
            { const n = pts.length, a = pts[n - 2], b = pts[n - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; pts.push([b[0] + (b[0] - a[0]) / L * 30, b[1] + (b[1] - a[1]) / L * 30]); }
            const dense = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)], steps = Math.max(4, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 4));
              for (let k = 0; k < steps; k++) { const t = k / steps, t2 = t * t, t3 = t2 * t, f = (a0, a1, a2, a3) => .5 * (2 * a1 + (-a0 + a2) * t + (2 * a0 - 5 * a1 + 4 * a2 - a3) * t2 + (-a0 + 3 * a1 - 3 * a2 + a3) * t3); dense.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]); } }
            dense.push(pts[pts.length - 1]);
            const mp = dense.map((p, i) => { const q = dense[Math.min(dense.length - 1, i + 1)], o = dense[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], L2 = Math.hypot(dx, dy) || 1, w = (vn(i * .07, ri * 3.1, 77) - .5) * 6; return [p[0] - dy / L2 * w, p[1] + dx / L2 * w]; });
            const N = mp.length;
            for (let pass = 0; pass < 2; pass++) for (let i = 0; i < N - 1; i++) { const p = mp[i], q = mp[i + 1]; if (!isLandPx(p[0], p[1]) || !isLandPx(q[0], q[1])) continue;
              const f = i / (N - 1), wd = .8 + Math.pow(f, 1.4) * 2.3, al = Math.min(1, .25 + f * 5);
              T.strokeStyle = pass === 0 ? `rgba(34,58,80,${.5 * al})` : `rgba(146,194,222,${.96 * al})`; T.lineWidth = pass === 0 ? wd + 1.4 : wd; T.beginPath(); T.moveTo(p[0], p[1]); T.lineTo(q[0], q[1]); T.stroke(); }
          });
          T.restore(); }
        // ---- painted mountains along the ranges
        G.MOUNTS.concat((M.view && M.view.mounts) || []).forEach((m, mi) => { const pts = []; for (let i = 0; i < m.p.length; i += 2) pts.push(px(m.p[i], m.p[i + 1])); let total = 0; for (let s = 0; s < pts.length - 1; s++) total += Math.hypot(pts[s + 1][0] - pts[s][0], pts[s + 1][1] - pts[s][1]); const n = Math.max(3, Math.min(60, Math.round(total / 9)));
            const list = []; for (let q = 0; q < n; q++) { let d = q / (n - 1) * total, s = 0; while (s < pts.length - 2 && d > Math.hypot(pts[s + 1][0] - pts[s][0], pts[s + 1][1] - pts[s][1])) { d -= Math.hypot(pts[s + 1][0] - pts[s][0], pts[s + 1][1] - pts[s][1]); s++; } const L = Math.hypot(pts[s + 1][0] - pts[s][0], pts[s + 1][1] - pts[s][1]) || 1, t = d / L; list.push([mix(pts[s][0], pts[s + 1][0], t) + (hi(q, mi, 1) - .5) * 12, mix(pts[s][1], pts[s + 1][1], t) + (hi(q, mi, 2) - .5) * 12, 7 + hi(q, mi, 3) * 9 + m.n * .25]); }
            list.sort((a, b) => a[1] - b[1]).forEach(([x, y, s]) => { if (!isLandPx(x, y)) return; T.fillStyle = 'rgba(40,30,20,.22)'; T.beginPath(); T.ellipse(x + s * .2, y + 1, s * 1.1, s * .3, 0, 0, 7); T.fill(); T.beginPath(); T.moveTo(x - s, y); T.lineTo(x - s * .1, y - s * 1.25); T.lineTo(x + s * .15, y - s * .9); T.lineTo(x + s * .55, y - s * 1.1); T.lineTo(x + s, y); T.closePath(); const g = T.createLinearGradient(x - s, 0, x + s, 0); g.addColorStop(0, '#d9d0b8'); g.addColorStop(.52, '#a79c82'); g.addColorStop(.53, '#6f6552'); g.addColorStop(1, '#4a4234'); T.fillStyle = g; T.fill(); T.strokeStyle = 'rgba(40,30,18,.6)'; T.lineWidth = .8; T.stroke(); T.beginPath(); T.moveTo(x - s * .35, y - s * .78); T.lineTo(x - s * .1, y - s * 1.25); T.lineTo(x + s * .15, y - s * .9); T.lineTo(x - s * .02, y - s * .72); T.closePath(); T.fillStyle = 'rgba(255,255,255,.88)'; T.fill(); }); });
        // ---- sea names
        const SEAN = (M.view && M.view.seaNames) || [['ATLANTIC OCEAN', -9, 47.5, 1.0], ['MEDITERRANEAN SEA', 16, 34.2, .55], ['BLACK SEA', 34, 43.1, .35], ['NORTH SEA', 2.5, 55.3, .4], ['BALTIC SEA', 19.5, 57.2, .3], ['CASPIAN', 51, 41.5, .25], ['RED SEA', 38.5, 27.4, .12], ['NORWEGIAN SEA', 4, 64.8, .5]];
        T.textAlign = 'center'; T.textBaseline = 'middle'; SEAN.forEach(([t, lo, la, k]) => { const p = px(lo, la); T.save(); T.translate(p[0], p[1]); T.rotate(-.06); T.font = 'italic 400 ' + (10.5 + k * 7) + 'px "IM Fell English SC", Georgia, serif'; T.fillStyle = 'rgba(214,236,242,.46)'; T.letterSpacing = (3 + k * 6) + 'px'; T.fillText(t, 0, 0); T.restore(); });
        // ---- the dim edge of the world
        const v = T.createRadialGradient(W / 2, H / 2, H * .42, W / 2, H / 2, H * .86); v.addColorStop(0, 'rgba(10,8,4,0)'); v.addColorStop(.7, 'rgba(10,8,4,.18)'); v.addColorStop(1, 'rgba(10,8,4,.7)'); T.fillStyle = v; T.fillRect(0, 0, W, H);
        M.terrain = terrain; M.ready = true; M.ms = Math.round(performance.now() - t0);
        return terrain;
    };
})();
