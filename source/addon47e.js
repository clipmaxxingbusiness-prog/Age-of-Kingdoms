// ======================================================================
// v47.0 — UNIT SPRITES: slimmer figures, painted look (rim light, weathered speckle, soft contact shadow),
//         baked at 1.5x resolution so they stay crisp when zoomed in.
// ======================================================================
(function () {
    const K = 1.5, W = Math.round(SW21 * K);
    function rngS(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
    function hashS(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]];
    window.SLIM47 = { foot: 0.86, rider: 0.93, tall: 1.035 };
    bakeSprite21 = function (fn, u, args) {
        const def = args[0] || {}, H = (typeof HORSE !== 'undefined') ? HORSE[u.type] : null;
        let sx = 1, sy = 1;
        if (def.isSiege || def.naval || (H && H.mount)) { sx = sy = 1; }
        else if (H) { sx = window.SLIM47.rider; sy = 1.0; }
        else { sx = window.SLIM47.foot; sy = window.SLIM47.tall; }
        const cv = document.createElement('canvas'); cv.width = cv.height = W; const c = cv.getContext('2d');
        const saved = ctx; ctx = c; c.setTransform(SC21 * K * sx, 0, 0, SC21 * K * sy, OX21 * K, OY21 * K);
        try { fn(u, ...args); } finally { ctx = saved; }
        const out = document.createElement('canvas'); out.width = out.height = W; const o = out.getContext('2d');
        const ow = 1.45 * K;
        for (const [dx, dy] of dirs) o.drawImage(cv, dx * ow, dy * ow);
        o.globalCompositeOperation = 'source-in'; o.fillStyle = 'rgba(16,10,6,0.92)'; o.fillRect(0, 0, W, W);
        o.globalCompositeOperation = 'source-over'; o.drawImage(cv, 0, 0);
        o.globalCompositeOperation = 'source-atop';
        const oy = OY21 * K, ox = OX21 * K;
        // light from the upper left: warm top, cool shadowed feet
        let g = o.createLinearGradient(0, oy - 62 * K, 0, oy + 30 * K); g.addColorStop(0, 'rgba(255,240,205,0.24)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(24,14,44,0.30)');
        o.fillStyle = g; o.fillRect(0, 0, W, W);
        g = o.createLinearGradient(ox - 34 * K, 0, ox + 34 * K, 0); g.addColorStop(0, 'rgba(255,250,225,0.14)'); g.addColorStop(0.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,40,0.18)');
        o.fillStyle = g; o.fillRect(0, 0, W, W);
        // weathered speckle (stable per unit type + civ so it does not shimmer between frames)
        const rnd = rngS(hashS(u.type + '|' + args[3]));
        for (let i = 0; i < 170; i++) {
            const x = ox + (rnd() - 0.5) * 36 * K, y = oy + (rnd() * 62 - 52) * K, r = (0.35 + rnd() * 0.7) * K;
            o.fillStyle = rnd() < 0.5 ? 'rgba(20,12,6,0.16)' : 'rgba(255,245,220,0.13)'; o.fillRect(x, y, r, r);
        }
        // rim light (upper-left edge) and shade (lower-right edge)
        const edge = document.createElement('canvas'); edge.width = edge.height = W; const e = edge.getContext('2d');
        e.drawImage(cv, 0, 0); e.globalCompositeOperation = 'destination-out'; e.drawImage(cv, 1.4 * K, 1.4 * K);
        e.globalCompositeOperation = 'source-in'; e.fillStyle = 'rgba(255,246,222,0.55)'; e.fillRect(0, 0, W, W);
        o.globalCompositeOperation = 'source-atop'; o.drawImage(edge, 0, 0);
        const sh = document.createElement('canvas'); sh.width = sh.height = W; const s2 = sh.getContext('2d');
        s2.drawImage(cv, 0, 0); s2.globalCompositeOperation = 'destination-out'; s2.drawImage(cv, -1.5 * K, -1.5 * K);
        s2.globalCompositeOperation = 'source-in'; s2.fillStyle = 'rgba(10,6,30,0.38)'; s2.fillRect(0, 0, W, W);
        o.drawImage(sh, 0, 0);
        o.globalCompositeOperation = 'source-over';
        return out;
    };
})();
