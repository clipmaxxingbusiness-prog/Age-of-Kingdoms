// ======================================================================
// 0.3.2 — crisper ground: a fine, tiling grain laid over every baked ground chunk (it keeps the grass looking sharp instead of smeary)
// ======================================================================
(function () {
    'use strict';
    if (typeof bakeChunk21 !== 'function' || typeof CH21 === 'undefined') return;
    const N = CH21 / 2;                                   // 240: two tiles per chunk, so the grain joins across chunk edges
    let pat = null;
    function makePattern(ctx0) {
        const cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d'), img = c.createImageData(N, N), d = img.data;
        let s = 90210; const R = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
        // value-noise lattice that wraps, so the tile has no seam
        const G = 30, lat = []; for (let i = 0; i < G * G; i++) lat.push(R());
        const L = (x, y) => lat[((y % G + G) % G) * G + ((x % G + G) % G)];
        const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return L(xi, yi) * (1 - u) * (1 - v) + L(xi + 1, yi) * u * (1 - v) + L(xi, yi + 1) * (1 - u) * v + L(xi + 1, yi + 1) * u * v; };
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
            const a = vn(x / 8, y / 8), b = vn(x / 3, y / 3), cc = R();
            let g = 128 + (a - 0.5) * 52 + (b - 0.5) * 46 + (cc - 0.5) * 38;
            const o = (y * N + x) * 4; d[o] = d[o + 1] = d[o + 2] = Math.max(0, Math.min(255, g)); d[o + 3] = 255;
        }
        c.putImageData(img, 0, 0);
        // little blade flecks, light and dark
        for (let i = 0; i < 900; i++) { const x = R() * N, y = R() * N, l = 2 + R() * 3, a = -1.9 + (R() - .5) * .9; c.strokeStyle = R() < .5 ? 'rgba(255,255,255,0.20)' : 'rgba(0,0,0,0.22)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
        return ctx0.createPattern(cv, 'repeat');
    }
    const _bk = bakeChunk21;
    bakeChunk21 = function (cx, cy) {
        const cv = _bk(cx, cy);
        if (window.GROUND57 && window.GROUND57.on) return cv;
        try {
            const g = cv.getContext('2d'); if (!pat) pat = makePattern(g);
            g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.30; g.fillStyle = pat; g.fillRect(0, 0, cv.width, cv.height); g.restore();
        } catch (e) { }
        return cv;
    };
    console.log('v54f ground grain ok');
})();
