// ======================================================================
// Beta 0.3.0 — the title picture: a painted scene (original artwork drawn in code).
// A weathered stone arch frames a harbour city on the sea; a cobbled road runs down to it; two men-at-arms look out.
// ======================================================================
(function () {
    'use strict';
    // ---- seeded random + value noise
    let seed = 7;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const rr = (a, b) => a + (b - a) * rnd();
    function hash(x, y, s) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
    function vn(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return hash(xi, yi, s) * (1 - u) * (1 - v) + hash(xi + 1, yi, s) * u * (1 - v) + hash(xi, yi + 1, s) * (1 - u) * v + hash(xi + 1, yi + 1, s) * u * v; }
    function fbm(x, y, s, o) { let t = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { t += a * vn(x * f, y * f, s + i); a *= .5; f *= 2.03; } return t; }
    const mix = (a, b, t) => a + (b - a) * t;
    const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
    const rgb = (c, k) => `rgb(${Math.max(0, Math.min(255, c[0] * k)) | 0},${Math.max(0, Math.min(255, c[1] * k)) | 0},${Math.max(0, Math.min(255, c[2] * k)) | 0})`;
    const lerpc = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

    function paint(cv) {
        seed = 7;
        const W = cv.width, H = cv.height, x = cv.getContext('2d'), U = W / 1600;
        const HZ = H * 0.45;                     // horizon
        // ================================================================ sky
        let g = x.createLinearGradient(0, 0, 0, HZ + 10);
        g.addColorStop(0, '#2f7fd0'); g.addColorStop(.45, '#69aee6'); g.addColorStop(.8, '#b9dcf0'); g.addColorStop(1, '#f2ead0');
        x.fillStyle = g; x.fillRect(0, 0, W, HZ + 10);
        // clouds: noise at low resolution, stretched
        { const cw = 200, ch = 64, c2 = document.createElement('canvas'); c2.width = cw; c2.height = ch; const cx2 = c2.getContext('2d'), im = cx2.createImageData(cw, ch);
            for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const nx = i / cw * 5.5, ny = j / ch * 2.2; let n = fbm(nx + 3, ny * 1.6, 11, 5); n = (n - .46) * 3.1; n *= Math.min(1, .35 + j / ch * 1.2) * Math.max(0, 1 - j / ch * .35); n = Math.max(0, Math.min(1, n)); const k = (j * cw + i) * 4; const warm = j / ch; im.data[k] = 255; im.data[k + 1] = 250 - warm * 14; im.data[k + 2] = 240 - warm * 36; im.data[k + 3] = n * 235; }
            cx2.putImageData(im, 0, 0); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.globalAlpha = .96; x.drawImage(c2, 0, 0, W, HZ + 10); x.globalAlpha = 1; }
        // sun glow from the upper right
        g = x.createRadialGradient(W * .72, HZ * .22, 10, W * .72, HZ * .22, W * .5); g.addColorStop(0, 'rgba(255,244,205,.65)'); g.addColorStop(1, 'rgba(255,244,205,0)'); x.fillStyle = g; x.fillRect(0, 0, W, HZ + 10);

        // ================================================================ sea
        g = x.createLinearGradient(0, HZ, 0, H * .78); g.addColorStop(0, '#9bd0e2'); g.addColorStop(.12, '#2f9fcb'); g.addColorStop(.55, '#1c70a8'); g.addColorStop(1, '#0f4a7a');
        x.fillStyle = g; x.fillRect(0, HZ, W, H - HZ);
        for (let i = 0; i < 2600; i++) { const t = Math.pow(rnd(), 1.6), yy = HZ + 3 + t * (H * .36), px = rnd() * W, len = (6 + t * 70) * U, a = .05 + rnd() * .16;
            x.strokeStyle = rnd() < .62 ? `rgba(215,242,250,${a})` : `rgba(8,52,92,${a * 1.1})`; x.lineWidth = (.8 + t * 2.6) * U; x.beginPath(); x.moveTo(px, yy); x.lineTo(px + len, yy + rr(-.6, .6)); x.stroke(); }
        g = x.createLinearGradient(0, HZ - 4, 0, HZ + 26); g.addColorStop(0, 'rgba(255,248,224,.85)'); g.addColorStop(1, 'rgba(255,248,224,0)'); x.fillStyle = g; x.fillRect(0, HZ - 4, W, 30);
        // sun path
        for (let i = 0; i < 160; i++) { const t = Math.pow(rnd(), 1.3), yy = HZ + 6 + t * H * .22, px = W * .72 + (rnd() - .5) * (30 + t * 220) * U; x.fillStyle = `rgba(255,246,214,${.18 + rnd() * .32})`; x.fillRect(px, yy, (10 + t * 40) * U * rnd(), (1 + t * 2) * U); }

        // ================================================================ far hills
        const ridge = (base, amp, fq, s, col, a) => { x.beginPath(); x.moveTo(0, HZ + 6); for (let i = 0; i <= W; i += 8) x.lineTo(i, base - amp * (fbm(i / W * fq, 0.5, s, 4) - .25)); x.lineTo(W, HZ + 6); x.closePath(); x.fillStyle = col; x.globalAlpha = a; x.fill(); x.globalAlpha = 1; };
        ridge(HZ - 6, 70 * U, 3, 21, '#9db8cf', .75); ridge(HZ + 2, 46 * U, 5, 33, '#7f9fbd', .8);
        // headland where the city stands (right of centre)
        const HX = W * .56, HY = H * .60;
        x.beginPath(); x.moveTo(W * .33, HZ + 70 * U); x.bezierCurveTo(W * .38, HZ + 52 * U, W * .43, HZ + 34 * U, W * .53, HZ + 28 * U); x.bezierCurveTo(W * .60, HZ + 24 * U, W * .66, HZ + 30 * U, W * .72, HZ + 36 * U); x.lineTo(W * .78, HZ + 50 * U); x.lineTo(W * .80, H * .66); x.lineTo(W * .26, H * .66); x.closePath();
        g = x.createLinearGradient(0, HZ + 20 * U, 0, H * .66); g.addColorStop(0, '#6f8a52'); g.addColorStop(.5, '#4e7138'); g.addColorStop(1, '#324a24'); x.fillStyle = g; x.fill();
        // rocky shore band
        x.beginPath(); x.moveTo(W * .26, H * .62); x.bezierCurveTo(W * .40, H * .575, W * .55, H * .60, W * .80, H * .575); x.lineTo(W * .80, H * .66); x.lineTo(W * .26, H * .66); x.closePath(); g = x.createLinearGradient(0, H * .56, 0, H * .66); g.addColorStop(0, '#b9a98a'); g.addColorStop(1, '#6f6046'); x.fillStyle = g; x.fill();

        // ================================================================ harbour city (small, so every shape stays crisp)
        const stone = hex('#d9c9a4'), stoneD = hex('#a8946a'), roof = hex('#c4623a'), roofD = hex('#8a3f26'), dome = hex('#e1bf62');
        const bx = (px, py, w, h, c, lit) => { x.fillStyle = rgb(c, 1.04); x.fillRect(px, py - h, w, h); x.fillStyle = rgb(c, .78); x.fillRect(px + w * (lit ? .64 : .0), py - h, w * .36 * (lit ? 1 : .55), h); x.fillStyle = 'rgba(60,40,20,.35)'; x.fillRect(px, py - 1, w, 1.4 * U); };
        const gable = (px, py, w, h, c) => { x.fillStyle = rgb(c, 1); x.beginPath(); x.moveTo(px - 1.5 * U, py); x.lineTo(px + w / 2, py - h); x.lineTo(px + w + 1.5 * U, py); x.closePath(); x.fill(); x.fillStyle = rgb(c, .72); x.beginPath(); x.moveTo(px + w / 2, py - h); x.lineTo(px + w + 1.5 * U, py); x.lineTo(px + w / 2, py); x.closePath(); x.fill(); };
        const base = H * .605;
        // terraced houses climbing the hill
        const hs = []; for (let row = 0; row < 6; row++) { const y0 = base - row * 13 * U, n = 22 - row * 2; for (let i = 0; i < n; i++) { const px = W * .36 + i * (W * .36 / n) + rr(-4, 4) * U + row * 6 * U; hs.push([px, y0 + rr(-2, 2) * U, rr(11, 19) * U, rr(9, 16) * U, row]); } }
        hs.sort((a, b) => a[4] - b[4]).reverse();
        hs.forEach(([px, py, w, h, row]) => { const c = lerpc(stone, hex('#efe0b8'), rnd() * .6), rc = rnd() < .8 ? roof : hex('#b2804a'); bx(px, py, w, h, c, rnd() < .5); gable(px, py - h, w, w * .38, rc); if (rnd() < .6) { x.fillStyle = 'rgba(40,24,12,.75)'; x.fillRect(px + w * .3, py - h * .62, 2 * U, 3.2 * U); } });
        // walls along the shore with towers
        x.fillStyle = rgb(stone, .96); x.fillRect(W * .335, base + 1, W * .43, 8 * U); x.fillStyle = rgb(stoneD, .9); x.fillRect(W * .335, base + 6 * U, W * .43, 3.4 * U);
        for (let i = 0; i < 70; i++) { x.fillStyle = rgb(stone, 1); x.fillRect(W * .335 + i * (W * .43 / 70), base - 1.5 * U, 4 * U, 3.4 * U); }
        const tower = (px, h, w, rc) => { bx(px, base + 8 * U, w, h, stone, true); for (let i = 0; i < 4; i++) { x.fillStyle = rgb(stone, 1.02); x.fillRect(px + i * w / 4 + .4, base + 8 * U - h - 3 * U, w / 5, 3 * U); } if (rc) { x.fillStyle = rgb(roof, 1); x.beginPath(); x.moveTo(px - 2 * U, base + 8 * U - h - 3 * U); x.lineTo(px + w / 2, base + 8 * U - h - w * 1.2); x.lineTo(px + w + 2 * U, base + 8 * U - h - 3 * U); x.closePath(); x.fill(); x.fillStyle = rgb(roofD, 1); x.beginPath(); x.moveTo(px + w / 2, base + 8 * U - h - w * 1.2); x.lineTo(px + w + 2 * U, base + 8 * U - h - 3 * U); x.lineTo(px + w / 2, base + 8 * U - h - 3 * U); x.closePath(); x.fill(); } };
        tower(W * .335, 34 * U, 14 * U, true); tower(W * .765, 30 * U, 13 * U, true); tower(W * .56, 26 * U, 12 * U, true);
        // lighthouse on the mole
        x.fillStyle = rgb(stoneD, 1); x.fillRect(W * .79, base - 10 * U, 34 * U, 18 * U); tower(W * .797, 56 * U, 14 * U, false); x.fillStyle = '#ffd36a'; x.fillRect(W * .797 + 3 * U, base + 8 * U - 56 * U - 9 * U, 8 * U, 7 * U);
        x.fillStyle = rgb(roof, 1); x.beginPath(); x.moveTo(W * .797 - 1 * U, base + 8 * U - 56 * U - 9 * U); x.lineTo(W * .797 + 7 * U, base + 8 * U - 56 * U - 24 * U); x.lineTo(W * .797 + 15 * U, base + 8 * U - 56 * U - 9 * U); x.closePath(); x.fill();
        // the great church on the crest: nave + transept + central dome + two bell towers
        { const cx = W * .545, cb = base - 66 * U, cw = 96 * U;
            bx(cx - cw / 2, cb, cw, 38 * U, lerpc(stone, [255, 246, 220], .4), true); gable(cx - cw / 2 - 3 * U, cb - 38 * U, cw + 6 * U, 16 * U, roof);
            bx(cx - 17 * U, cb - 38 * U, 34 * U, 34 * U, lerpc(stone, [255, 246, 220], .5), true);   // drum
            for (let i = 0; i < 5; i++) { x.fillStyle = 'rgba(50,34,20,.8)'; x.fillRect(cx - 14 * U + i * 6.4 * U, cb - 66 * U, 2.4 * U, 8 * U); }
            x.beginPath(); x.moveTo(cx - 20 * U, cb - 72 * U); x.bezierCurveTo(cx - 20 * U, cb - 106 * U, cx + 20 * U, cb - 106 * U, cx + 20 * U, cb - 72 * U); x.closePath(); g = x.createLinearGradient(cx - 20 * U, 0, cx + 20 * U, 0); g.addColorStop(0, '#f6dd8a'); g.addColorStop(.6, '#d9ad45'); g.addColorStop(1, '#a67a22'); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(90,60,10,.5)'; x.lineWidth = 1 * U; x.stroke();
            x.fillStyle = '#e8c35c'; x.fillRect(cx - 1 * U, cb - 122 * U, 2 * U, 18 * U); x.fillRect(cx - 5 * U, cb - 117 * U, 10 * U, 2 * U);
            for (const s of [-1, 1]) { const tx = cx + s * 66 * U - 9 * U; bx(tx, cb + 4 * U, 18 * U, 64 * U, stone, true); x.fillStyle = 'rgba(50,34,20,.8)'; x.fillRect(tx + 6 * U, cb - 44 * U, 6 * U, 10 * U); x.fillStyle = rgb(roof, 1); x.beginPath(); x.moveTo(tx - 2 * U, cb - 60 * U); x.lineTo(tx + 9 * U, cb - 88 * U); x.lineTo(tx + 20 * U, cb - 60 * U); x.closePath(); x.fill(); x.fillStyle = rgb(roofD, 1); x.beginPath(); x.moveTo(tx + 9 * U, cb - 88 * U); x.lineTo(tx + 20 * U, cb - 60 * U); x.lineTo(tx + 9 * U, cb - 60 * U); x.closePath(); x.fill(); } }
        // cypress and olive trees among the houses
        for (let i = 0; i < 46; i++) { const px = W * .33 + rnd() * W * .46, py = base - rnd() * 70 * U, h = rr(16, 30) * U; if (rnd() < .5) { x.fillStyle = '#213a22'; x.beginPath(); x.ellipse(px, py - h / 2, 3.4 * U, h / 2, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(120,160,90,.4)'; x.beginPath(); x.ellipse(px + 1 * U, py - h / 2, 1.4 * U, h / 2.4, 0, 0, 7); x.fill(); } else { x.fillStyle = '#6e8a4a'; x.beginPath(); x.ellipse(px, py - 5 * U, rr(6, 10) * U, rr(4, 6) * U, 0, 0, 7); x.fill(); } }
        // quay with moored ships and a few sailing in the bay
        x.fillStyle = rgb(stoneD, 1); x.fillRect(W * .30, base + 8 * U, W * .50, 5 * U);
        const ship = (px, py, s, face) => { x.save(); x.translate(px, py); x.scale(s * face, s);
            x.fillStyle = 'rgba(5,40,70,.35)'; x.beginPath(); x.ellipse(0, 3, 34, 3, 0, 0, 7); x.fill();
            x.beginPath(); x.moveTo(-32, -6); x.quadraticCurveTo(-6, 6, 30, -8); x.lineTo(26, 1); x.quadraticCurveTo(-4, 10, -28, 2); x.closePath(); x.fillStyle = '#6b4424'; x.fill(); x.fillStyle = '#e9d9a8'; x.fillRect(-28, -5, 55, 1.6);
            x.fillStyle = '#4a2f18'; x.fillRect(-12, -52, 1.6, 48); x.fillRect(8, -44, 1.6, 40);
            const sail = (sx, sy, w, h) => { x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo(sx + w * 1.15, sy + h * .5, sx, sy + h); x.closePath(); g = x.createLinearGradient(sx, 0, sx + w, 0); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#d8c8a0'); x.fillStyle = g; x.fill(); };
            sail(-11, -50, 22, 26); sail(-11, -23, 24, 17); sail(9, -42, 16, 22);
            x.fillStyle = '#c4302b'; x.fillRect(-12, -56, 7, 4); x.restore(); };
        [[W * .33, H * .5, .30, 1], [W * .43, H * .535, .46, 1], [W * .60, H * .52, .38, -1], [W * .69, H * .50, .27, 1], [W * .77, H * .535, .42, -1], [W * .51, H * .50, .24, 1]].forEach(a => ship(a[0] * 1, a[1], a[2] * U * 1.6, a[3]));
        // surf along the rocks
        for (let i = 0; i < 260; i++) { const px = W * .27 + rnd() * W * .55, py = H * .625 + rnd() * 12 * U; x.fillStyle = `rgba(255,255,255,${.25 + rnd() * .4})`; x.beginPath(); x.ellipse(px, py, rr(4, 14) * U, rr(1, 2.4) * U, 0, 0, 7); x.fill(); }
        // atmospheric haze over everything distant
        g = x.createLinearGradient(0, HZ - 60 * U, 0, H * .66); g.addColorStop(0, 'rgba(230,238,244,.28)'); g.addColorStop(.7, 'rgba(230,238,244,.06)'); g.addColorStop(1, 'rgba(230,238,244,0)'); x.fillStyle = g; x.fillRect(0, HZ - 60 * U, W, H * .66 - HZ + 60 * U);

        // ================================================================ middle slope (green terraces + road down to the quay)
        x.beginPath(); x.moveTo(0, H * .62); x.bezierCurveTo(W * .15, H * .60, W * .3, H * .66, W * .5, H * .66); x.bezierCurveTo(W * .7, H * .66, W * .85, H * .62, W, H * .64); x.lineTo(W, H); x.lineTo(0, H); x.closePath();
        g = x.createLinearGradient(0, H * .6, 0, H); g.addColorStop(0, '#5d7d3c'); g.addColorStop(.5, '#46692f'); g.addColorStop(1, '#2a4220'); x.fillStyle = g; x.fill();
        for (let i = 0; i < 700; i++) { const px = rnd() * W, py = H * (.64 + rnd() * .36), s = rr(3, 9) * U * (.4 + (py / H - .6) * 2); x.fillStyle = rnd() < .5 ? 'rgba(150,190,90,.35)' : 'rgba(30,60,26,.45)'; x.beginPath(); x.ellipse(px, py, s * 2, s, 0, 0, 7); x.fill(); }

        // ================================================================ the cobbled road
        const road = t => { // centre line x at depth t (0 far .. 1 near)
            return W * (.54 + (1 - t) * 0.04 - Math.sin(t * 3.0) * .08 - t * t * .06); };
        const ry0 = H * .655, ry1 = H * 1.04;
        x.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, yy = mix(ry0, ry1, t * t * .8 + t * .2), w = (14 + t * t * 430) * U; i ? x.lineTo(road(t) - w, yy) : x.moveTo(road(t) - w, yy); }
        for (let i = 40; i >= 0; i--) { const t = i / 40, yy = mix(ry0, ry1, t * t * .8 + t * .2), w = (14 + t * t * 430) * U; x.lineTo(road(t) + w, yy); } x.closePath();
        g = x.createLinearGradient(0, ry0, 0, ry1); g.addColorStop(0, '#b8a584'); g.addColorStop(.5, '#c9ad7a'); g.addColorStop(1, '#dcb872'); x.fillStyle = g; x.fill();
        x.save(); x.clip();
        for (let r = 0; r < 120; r++) { const t = Math.pow(r / 120, 1.35), yy = mix(ry0, ry1, t * t * .8 + t * .2), w = (14 + t * t * 430) * U, sz = (3 + t * 30) * U, n = Math.ceil(w * 2 / sz) + 2;
            for (let i = 0; i < n; i++) { const px = road(t) - w + i * sz + (r % 2 ? sz / 2 : 0) + rr(-.12, .12) * sz, lit = .82 + rnd() * .36, shade = fbm(px / 80, yy / 60, 5, 2);
                const c = lerpc(hex('#a99274'), hex('#e6cf9c'), rnd() * rnd() * 1.6 > 1 ? 1 : rnd()), k = lit * (.72 + shade * .45) * (.8 + .35 * t); x.fillStyle = rgb(c, k); x.beginPath(); if (x.roundRect) x.roundRect(px, yy, sz * .9, sz * .66, sz * .22); else x.rect(px, yy, sz * .94, sz * .6); x.fill(); x.strokeStyle = 'rgba(45,30,14,.6)'; x.lineWidth = Math.max(.7, sz * .09); x.stroke(); } }
        // grass creeping over the edges, and a shadow thrown by the arch
        x.restore();
        // ================================================================ foreground: the stone arch, wall, ivy
        const stoneLayer = document.createElement('canvas'); stoneLayer.width = W; stoneLayer.height = H; const s = stoneLayer.getContext('2d');
        // arch geometry: the opening is a tall round arch left of centre; a pier + second arch at the right
        const acx = W * .445, acy = H * .58, ar = W * .285, th = W * .075;             // inner radius ar, ring thickness th
        // wall mass
        s.fillStyle = '#6d6048'; s.fillRect(0, 0, W, H);
        // stones: courses of blocks with warm/cool variation
        for (let row = -1; row < 40; row++) { const bh = (24 + row * 0.55) * U, yy = row * bh * 1.02; for (let px = -rnd() * 60; px < W; ) { const bw = rr(50, 130) * U; const k = .6 + rnd() * .5, wv = fbm(px / 200, yy / 160, 9, 3); const c = lerpc(hex('#8a7a5a'), hex('#d7bd8c'), rnd() * .7 + wv * .3); s.fillStyle = rgb(c, k); s.beginPath(); if (s.roundRect) s.roundRect(px + 1, yy + 1, bw - 2, bh - 2, 5 * U); else s.rect(px + 1, yy + 1, bw - 2, bh - 2); s.fill(); s.fillStyle = 'rgba(255,240,200,.18)'; s.fillRect(px + 3, yy + 2, bw - 6, 2 * U); s.fillStyle = 'rgba(30,20,8,.22)'; s.fillRect(px + 3, yy + bh - 4 * U, bw - 6, 3 * U); px += bw; } }
        // arch ring (voussoirs)
        const N = 26; for (let i = 0; i < N; i++) { const a0 = Math.PI + i / N * Math.PI, a1 = Math.PI + (i + 1) / N * Math.PI, ro = ar + th * (.9 + .2 * (i % 2 ? 1 : 0)); const c = lerpc(hex('#bf9a62'), hex('#e6c186'), (i % 3) / 2 * .6 + rnd() * .4); s.beginPath(); s.moveTo(acx + Math.cos(a0) * ar, acy + Math.sin(a0) * ar); s.lineTo(acx + Math.cos(a0) * ro, acy + Math.sin(a0) * ro); s.lineTo(acx + Math.cos(a1) * ro, acy + Math.sin(a1) * ro); s.lineTo(acx + Math.cos(a1) * ar, acy + Math.sin(a1) * ar); s.closePath(); g = s.createLinearGradient(acx - ar, acy - ar, acx + ar, acy); g.addColorStop(0, rgb(c, 1.1)); g.addColorStop(1, rgb(c, .72)); s.fillStyle = g; s.fill(); s.strokeStyle = 'rgba(50,30,10,.55)'; s.lineWidth = 2.2 * U; s.stroke(); }
        // piers below the springing line
        for (const side of [-1, 1]) { const px0 = side < 0 ? acx - ar - th * 1.05 : acx + ar; s.fillStyle = '#9a8460'; for (let yy = acy; yy < H; yy += 26 * U) { for (let q = 0; q < 2; q++) { const c = lerpc(hex('#aa9366'), hex('#d8bb88'), rnd()); s.fillStyle = rgb(c, .7 + rnd() * .4); s.fillRect(px0 + q * th * .52 + 1, yy + 1, th * .52 - 2, 25 * U - 2); } } }
        // cut the opening
        s.globalCompositeOperation = 'destination-out'; s.beginPath(); s.moveTo(acx - ar, H + 10); s.lineTo(acx - ar, acy); s.arc(acx, acy, ar, Math.PI, 0); s.lineTo(acx + ar, H + 10); s.closePath(); s.fill(); s.globalCompositeOperation = 'source-over';
        // light and shade on the masonry (sun from the right, pier on the right throws shadow across the road)
        g = s.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(10,18,8,.62)'); g.addColorStop(.30, 'rgba(10,18,8,.28)'); g.addColorStop(.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(255,224,150,.10)'); s.globalCompositeOperation = 'source-atop'; s.fillStyle = g; s.fillRect(0, 0, W, H);
        // moss & stains
        for (let i = 0; i < 1600; i++) { const px = rnd() * W, py = rnd() * H, n = fbm(px / 120, py / 120, 3, 3); if (n > .52) { s.fillStyle = `rgba(${60 + rnd() * 40 | 0},${96 + rnd() * 50 | 0},${34 + rnd() * 20 | 0},${.16 + rnd() * .3})`; s.beginPath(); s.ellipse(px, py, rr(4, 18) * U, rr(3, 9) * U, rnd() * 3, 0, 7); s.fill(); } }
        s.globalCompositeOperation = 'source-over';
        // inner edge shadow of the opening
        s.save(); s.beginPath(); s.moveTo(acx - ar, H + 10); s.lineTo(acx - ar, acy); s.arc(acx, acy, ar, Math.PI, 0); s.lineTo(acx + ar, H + 10); s.strokeStyle = 'rgba(20,10,0,.5)'; s.lineWidth = 8 * U; s.stroke(); s.restore();
        x.drawImage(stoneLayer, 0, 0);
        // shadow of the right pier across the road
        x.save(); x.beginPath(); x.moveTo(acx + ar - 10 * U, H * .70); x.lineTo(acx + ar + 120 * U, H * .70); x.lineTo(acx + ar - 90 * U, H); x.lineTo(acx + ar - 330 * U, H); x.closePath(); x.fillStyle = 'rgba(30,20,40,.30)'; x.fill(); x.restore();

        // ================================================================ ivy, vines, flowers, grass
        const leaf = (px, py, sz, a, c) => { x.save(); x.translate(px, py); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(sz * .6, -sz * .5, sz * 1.1, 0); x.quadraticCurveTo(sz * .6, sz * .5, 0, 0); x.fillStyle = c; x.fill(); x.restore(); };
        const GREENS = ['#2f5a24', '#3f7430', '#58922f', '#79ab3d', '#244a1d', '#8cba4a'];
        const vine = (px, py, len, dir) => { let cx0 = px, cy0 = py, a = dir; x.strokeStyle = 'rgba(40,60,20,.8)'; x.lineWidth = 1.6 * U; x.beginPath(); x.moveTo(cx0, cy0); const pts = []; for (let i = 0; i < len; i++) { a += rr(-.3, .3) + .04; cx0 += Math.cos(a) * 6 * U; cy0 += Math.sin(a) * 6 * U; x.lineTo(cx0, cy0); pts.push([cx0, cy0, a]); } x.stroke(); pts.forEach(([a1, b1, an]) => { for (let k = 0; k < 3; k++) leaf(a1 + rr(-4, 4) * U, b1 + rr(-4, 4) * U, rr(8, 16) * U, an + rr(-2, 2), GREENS[Math.floor(rnd() * 6)]); }); };
        for (let i = 0; i < 26; i++) { const ang = Math.PI + rnd() * Math.PI; vine(acx + Math.cos(ang) * (ar + th * .98), acy + Math.sin(ang) * (ar + th * .98), 5 + Math.floor(rnd() * 12), ang + Math.PI / 2 * (rnd() < .5 ? 1 : -1) + .6); }
        for (let i = 0; i < 40; i++) vine(rnd() * W * .22, rnd() * H * .6, 8 + Math.floor(rnd() * 14), rnd() * 6.28);
        for (let i = 0; i < 30; i++) vine(W * (.80 + rnd() * .2), rnd() * H * .5, 6 + Math.floor(rnd() * 12), rnd() * 6.28);
        // big foliage mass lower left and lower right
        const bush = (px, py, r, n) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * r; leaf(px + Math.cos(a) * d, py + Math.sin(a) * d * .7, rr(9, 20) * U, rnd() * 6.28, GREENS[Math.floor(rnd() * 6)]); } };
        bush(W * .03, H * .80, W * .12, 900); bush(W * .15, H * .96, W * .10, 600); bush(W * .93, H * .90, W * .11, 700); bush(W * .74, H * 1.0, W * .09, 400); bush(W * .06, H * .55, W * .06, 400);
        // flowers (yellow / purple / red / white)
        const FL = ['#ffd21f', '#ffe45c', '#b46ad8', '#e8474a', '#fff6e0', '#ff9d2e'];
        for (let i = 0; i < 420; i++) { const side = rnd(); const px = side < .62 ? rnd() * W * .26 : W * (.74 + rnd() * .26), py = H * (.70 + rnd() * .30), s2 = rr(2.5, 6) * U * (.6 + (py / H - .6)); const c = FL[Math.floor(rnd() * FL.length)]; x.fillStyle = c; for (let k = 0; k < 5; k++) { const a = k * 1.2566; x.beginPath(); x.ellipse(px + Math.cos(a) * s2, py + Math.sin(a) * s2, s2 * .8, s2 * .55, a, 0, 7); x.fill(); } x.fillStyle = '#7a4a10'; x.beginPath(); x.arc(px, py, s2 * .35, 0, 7); x.fill(); }
        // grass blades
        for (let i = 0; i < 2400; i++) { const px = rnd() < .6 ? rnd() * W * .3 : W * (.7 + rnd() * .3), py = H * (.74 + rnd() * .27), h = rr(10, 38) * U * (.6 + (py / H - .6)); x.strokeStyle = GREENS[Math.floor(rnd() * 6)]; x.lineWidth = rr(1, 2.2) * U; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + rr(-8, 8) * U, py - h * .6, px + rr(-14, 14) * U, py - h); x.stroke(); }

        // ================================================================ two men-at-arms seen from behind, at the edge of the road
        const man = (px, py, k, cloak, plume) => { x.save(); x.translate(px, py); x.scale(k, k);
            x.fillStyle = 'rgba(15,10,5,.35)'; x.beginPath(); x.ellipse(8, 2, 34, 8, 0, 0, 7); x.fill();
            // legs
            x.fillStyle = '#3b2a1e'; x.fillRect(-13, -52, 12, 52); x.fillRect(3, -52, 12, 52); x.fillStyle = '#6b6f76'; x.fillRect(-13, -34, 12, 5); x.fillRect(3, -34, 12, 5); x.fillStyle = '#1f150e'; x.beginPath(); x.ellipse(-8, -3, 10, 6, 0, 0, 7); x.ellipse(10, -3, 10, 6, 0, 0, 7); x.fill();
            // cloak and body
            x.beginPath(); x.moveTo(-24, -150); x.quadraticCurveTo(-30, -100, -32, -30); x.lineTo(32, -30); x.quadraticCurveTo(30, -100, 24, -150); x.closePath(); g = x.createLinearGradient(-26, 0, 26, 0); g.addColorStop(0, rgb(cloak, .6)); g.addColorStop(.5, rgb(cloak, 1)); g.addColorStop(1, rgb(cloak, .7)); x.fillStyle = g; x.fill();
            x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(-4, -148); x.lineTo(-6, -60); x.moveTo(10, -146); x.lineTo(14, -60); x.stroke();
            // mail shoulders
            x.fillStyle = '#9aa0a6'; x.beginPath(); x.ellipse(-25, -148, 12, 9, .3, 0, 7); x.ellipse(25, -148, 12, 9, -.3, 0, 7); x.fill();
            // round shield slung on the back
            x.beginPath(); x.arc(0, -108, 33, 0, 7); g = x.createRadialGradient(-10, -122, 4, 0, -108, 34); g.addColorStop(0, '#d8d2c6'); g.addColorStop(1, '#8b8478'); x.fillStyle = g; x.fill(); x.strokeStyle = '#33291e'; x.lineWidth = 3; x.stroke();
            x.save(); x.beginPath(); x.arc(0, -108, 31, 0, 7); x.clip(); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#a02d24' : '#e8e0cc'; x.beginPath(); x.moveTo(0, -108); x.arc(0, -108, 40, i * .7854, (i + 1) * .7854); x.closePath(); x.fill(); } x.restore(); x.beginPath(); x.arc(0, -108, 33, 0, 7); x.strokeStyle = '#4a3320'; x.lineWidth = 3.5; x.stroke(); x.beginPath(); x.arc(0, -108, 7, 0, 7); x.fillStyle = '#c9a24a'; x.fill(); x.strokeStyle = '#3a2808'; x.lineWidth = 1.4; x.stroke();
            // head and helmet
            x.fillStyle = '#c99a74'; x.beginPath(); x.ellipse(0, -164, 9, 10, 0, 0, 7); x.fill();
            x.beginPath(); x.moveTo(-13, -163); x.quadraticCurveTo(-14, -188, 0, -190); x.quadraticCurveTo(14, -188, 13, -163); x.lineTo(10, -158); x.lineTo(-10, -158); x.closePath(); g = x.createLinearGradient(-13, 0, 13, 0); g.addColorStop(0, '#b8a050'); g.addColorStop(.5, '#f0d878'); g.addColorStop(1, '#a8903e'); x.fillStyle = g; x.fill(); x.strokeStyle = '#4a3408'; x.lineWidth = 1.8; x.stroke(); x.fillStyle = '#8f9aa4'; x.fillRect(-13, -164, 26, 3.4);
            if (plume) { x.fillStyle = plume; x.beginPath(); x.moveTo(0, -190); x.quadraticCurveTo(14, -204, 20, -186); x.quadraticCurveTo(8, -192, 0, -186); x.fill(); }
            x.restore(); };
        man(W * .675, H * .875, 1.1 * U * 1.18, hex('#6d4a2a'), null);
        man(W * .74, H * .915, 1.0 * U * 1.3, hex('#7a3a28'), null);
        // axe & spear for the first man
        x.strokeStyle = '#4a3018'; x.lineWidth = 5 * U; x.beginPath(); x.moveTo(W * .655, H * .87); x.lineTo(W * .64, H * .52 + 10 * U); x.stroke(); x.fillStyle = '#c8ccd2'; x.beginPath(); x.moveTo(W * .64, H * .50); x.lineTo(W * .632, H * .54); x.lineTo(W * .648, H * .54); x.closePath(); x.fill();

        // ================================================================ light, grade and a painterly pass
        g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(10,22,40,.20)'); g.addColorStop(.5, 'rgba(255,230,170,0)'); g.addColorStop(1, 'rgba(255,200,110,.16)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        g = x.createRadialGradient(W * .55, H * .52, H * .35, W * .55, H * .52, H * 1.05); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,10,6,.5)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        { // brush strokes follow the colour underneath
            const d = x.getImageData(0, 0, W, H).data; const nS = Math.round(W * H / 90);
            for (let i = 0; i < nS; i++) { const px = rnd() * W | 0, py = rnd() * H | 0, k = (py * W + px) * 4, a = fbm(px / 260, py / 260, 2, 2) * 2.2 + .3, l = rr(4, 9) * U; const j = rr(.97, 1.04);
                x.strokeStyle = `rgba(${Math.min(255, d[k] * j) | 0},${Math.min(255, d[k + 1] * j) | 0},${Math.min(255, d[k + 2] * j) | 0},.26)`; x.lineWidth = rr(1.6, 3.2) * U; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); } }
        // fine canvas grain
        for (let i = 0; i < 9000; i++) { x.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.04)'; x.fillRect(rnd() * W, rnd() * H, 1.5 * U, 1.5 * U); }
    }
    window.SCENE52 = paint;
})();
