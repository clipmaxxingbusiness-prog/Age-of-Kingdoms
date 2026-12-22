// ======================================================================
// v48m — NEW UNIT MODELS: every person is drawn with the "concept sketch" paper-doll painter
//        (tapered limbs, shaded cloth/steel, faces, proper helmets, shields and weapons) and baked into sprites.
// ======================================================================
(function () {
    'use strict';
    const OLK = 0.95;                          // outline thickness multiplier (the figure is drawn in ~540-unit space)
/*CORE*/
    // --- ctx proxy: scales every lineWidth so thin sketch strokes stay visible at game size
    function wrapCtx(real) {
        const cache = {};
        return new Proxy({}, {
            get(_, k) { const v = real[k]; if (typeof v === 'function') return cache[k] || (cache[k] = v.bind(real)); return v; },
            set(_, k, v) { if (k === 'strokeStyle' && typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) { const n = parseInt(v.slice(1), 16), L = ((n >> 16) + ((n >> 8) & 255) + (n & 255)) / 3; if (L < 70) v = 'rgba(46,32,22,.5)'; } real[k] = k === 'lineWidth' ? v * OLK : v; return true; }
        });
    }
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
    const mixc = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + [0, 1, 2].map(i => Math.round(A[i] + (B[i] - A[i]) * t).toString(16).padStart(2, '0')).join(''); };
    const tone = h => { const [r, g, b] = hx(h); return (r + g + b) / 3; };
    const satur = h => { const [r, g, b] = hx(h); return Math.max(r, g, b) - Math.min(r, g, b); };
    const fixHex = col => { if (!col) return '#808080'; if (col[0] === '#') return col.length === 4 ? '#' + col[1] + col[1] + col[2] + col[2] + col[3] + col[3] : col.slice(0, 7); const m = String(col).match(/\d+/g); if (m) return '#' + m.slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join(''); return '#808080'; };

    // ------------------------------------------------------------------ helmets (centre of head = x,y)
    const H2 = {};
    H2.nasal = (x, y, col) => { curve([[x - 38, y - 4], [x - 38, y - 40], [x, y - 56], [x + 38, y - 40], [x + 38, y - 4], [x + 30, y - 14], [x, y - 20], [x - 30, y - 14]], '#a9b2bc', { a: 40, b: -44 }); poly([[x - 4, y - 22], [x + 5, y - 22], [x + 6, y + 14], [x - 3, y + 14]], '#8a929a', {}); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 26, y - 36); c.quadraticCurveTo(x - 14, y - 50, x + 2, y - 52); c.stroke(); };
    H2.cap = (x, y, col) => { curve([[x - 38, y - 12], [x - 40, y - 38], [x, y - 56], [x + 40, y - 38], [x + 38, y - 12], [x, y - 22]], '#7a5530', { a: 24, b: -36 }); poly([[x - 40, y - 24], [x + 40, y - 24], [x + 40, y - 15], [x - 40, y - 15]], '#5a3d20', { w: 2 }); };
    H2.leather = H2.cap;
    H2.kettle = (x, y) => HELM.kettle(x, y, '#9aa2ac');
    H2.cone = (x, y) => { curve([[x - 38, y - 4], [x - 28, y - 44], [x, y - 82], [x + 28, y - 44], [x + 38, y - 4], [x + 30, y - 12], [x, y - 18], [x - 30, y - 12]], '#a9b2bc', { a: 44, b: -44 }); poly([[x - 4, y - 18], [x + 5, y - 18], [x + 6, y + 16], [x - 3, y + 16]], '#8a929a', {}); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 16, y - 36); c.lineTo(x - 4, y - 70); c.stroke(); };
    H2.huskhelm = (x, y) => { H2.cone(x, y); c.fillStyle = 'rgba(255,255,255,.18)'; for (let i = -3; i <= 3; i++) for (let j = 0; j < 3; j++) c.fillRect(x + i * 11 - 2, y + 8 + j * 11, 3, 3); poly([[x - 42, y - 2], [x - 34, y + 38], [x + 34, y + 38], [x + 42, y - 2], [x + 30, y + 6], [x - 30, y + 6]], '#8f98a2', { a: 20, b: -30 }); };
    H2.sallet = (x, y) => { curve([[x - 40, y - 2], [x - 42, y - 42], [x, y - 58], [x + 44, y - 40], [x + 50, y + 4], [x + 46, y + 34], [x + 30, y + 44], [x - 30, y + 44], [x - 42, y + 30]], '#a6aeb7', { a: 40, b: -48 }); c.fillStyle = '#120b06'; c.fillRect(x - 34, y - 6, 74, 9); };
    H2.coif = (x, y) => { c.save(); c.beginPath(); c.ellipse(x, y - 2, 52, 62, 0, 0, 6.3); c.ellipse(x, y + 4, 31, 38, 0, 0, 6.3); const g = c.createLinearGradient(x - 50, y - 60, x + 50, y + 60); g.addColorStop(0, '#c4ccd4'); g.addColorStop(.5, '#98a1ab'); g.addColorStop(1, '#555d66'); c.fillStyle = g; c.fill('evenodd'); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.restore(); c.fillStyle = 'rgba(255,255,255,.2)'; for (let yy = y - 56; yy < y + 56; yy += 8) for (let xx = x - 48 + ((yy / 8 | 0) % 2) * 4; xx < x + 50; xx += 8) { if (Math.pow((xx - x) / 33, 2) + Math.pow((yy - y - 4) / 40, 2) > 1) c.fillRect(xx, yy, 2.4, 2.4); } curve([[x - 44, y - 22], [x - 42, y - 48], [x, y - 62], [x + 42, y - 48], [x + 44, y - 22], [x, y - 30]], '#a9b2bc', { a: 40, b: -44 }); };
    H2.greathelm = (x, y) => HELM.greathelm(x, y, '#a8b0ba');
    H2.morion = (x, y) => { curve([[x - 36, y - 6], [x - 34, y - 36], [x - 6, y - 50], [x + 34, y - 36], [x + 36, y - 6]], '#a9b2bc', { a: 40, b: -44 }); poly([[x - 4, y - 66], [x + 6, y - 66], [x + 8, y - 36], [x - 6, y - 36]], '#8f99a3', {}); curve([[x - 62, y - 4], [x - 20, y - 14], [x + 20, y - 14], [x + 62, y - 4], [x + 40, y + 6], [x - 40, y + 6]], '#a9b2bc', { a: 40, b: -44 }); };
    H2.galea = (x, y, col) => HELM.galea(x, y, '#b9a060');
    H2.crest = (x, y, col) => { H2.galea(x, y); c.fillStyle = col || '#b3231c'; c.beginPath(); c.moveTo(x - 46, y - 40); c.quadraticCurveTo(x, y - 120, x + 46, y - 40); c.lineTo(x + 38, y - 44); c.quadraticCurveTo(x, y - 96, x - 36, y - 44); c.closePath(); c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); };
    H2.corinthian = (x, y, col) => HELM.corinthian(x, y, '#c89a4a', col || '#a32a22');
    H2.attic = (x, y, col) => { curve([[x - 40, y - 4], [x - 42, y - 38], [x, y - 54], [x + 42, y - 38], [x + 40, y - 4], [x + 34, y + 30], [x + 22, y + 34], [x + 20, y - 6], [x - 20, y - 6], [x - 22, y + 34], [x - 34, y + 30]], '#c89a4a', { a: 44, b: -46 }); c.fillStyle = col || '#a32a22'; c.beginPath(); c.moveTo(x - 36, y - 44); c.quadraticCurveTo(x, y - 100, x + 40, y - 44); c.lineTo(x + 30, y - 46); c.quadraticCurveTo(x, y - 84, x - 28, y - 46); c.closePath(); c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); };
    H2.petasos = (x, y) => { curve([[x - 92, y - 14], [x - 40, y - 24], [x - 30, y - 52], [x, y - 60], [x + 30, y - 52], [x + 40, y - 24], [x + 92, y - 14], [x + 52, y - 2], [x - 52, y - 2]], '#d6c08a', { a: 36, b: -36 }); };
    H2.punic = (x, y, col) => { curve([[x - 40, y - 2], [x - 40, y - 40], [x, y - 58], [x + 40, y - 40], [x + 40, y - 2], [x + 36, y + 22], [x + 22, y + 26], [x - 22, y + 26], [x - 36, y + 22]], '#b88a46', { a: 44, b: -46 }); c.fillStyle = '#120b06'; c.fillRect(x - 26, y - 8, 52, 9); poly([[x - 6, y - 82], [x + 6, y - 82], [x + 8, y - 54], [x - 8, y - 54]], col || '#7a2a8a', {}); };
    H2.turban = (x, y, col) => { const t = col || '#efe6cd'; curve([[x - 48, y - 8], [x - 50, y - 40], [x - 14, y - 66], [x + 24, y - 66], [x + 50, y - 40], [x + 48, y - 8], [x, y - 18]], t, { a: 30, b: -40 }); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 2.4; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x - 46, y - 14 - i * 12); c.quadraticCurveTo(x, y - 30 - i * 13, x + 46, y - 14 - i * 12); c.stroke(); } };
    H2.persian = (x, y, col) => { H2.turban(x, y, '#e6d9b0'); poly([[x - 5, y - 64], [x + 5, y - 64], [x + 1, y - 96]], '#cfd6dd', { w: 2 }); };
    H2.headwrap = (x, y, col) => { curve([[x - 40, y - 14], [x - 42, y - 42], [x, y - 58], [x + 42, y - 42], [x + 40, y - 14], [x, y - 26]], col || '#d9c9a0', { a: 30, b: -36 }); poly([[x - 40, y - 24], [x + 40, y - 24], [x + 40, y - 14], [x - 40, y - 14]], '#efe6cd', { w: 2 }); line([x - 38, y - 18], [x - 70, y + 30], 16, '#efe6cd'); };
    H2.band = (x, y, col) => { poly([[x - 40, y - 28], [x + 40, y - 28], [x + 40, y - 17], [x - 40, y - 17]], col, { w: 2.5 }); c.fillStyle = '#e8c04a'; c.beginPath(); c.arc(x, y - 22, 5, 0, 6.3); c.fill(); for (const [dx, dh, cc] of [[-14, 62, '#2a9d6a'], [0, 76, '#d63a3a'], [14, 62, '#2a7fd0']]) { c.strokeStyle = cc; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + dx, y - 28); c.quadraticCurveTo(x + dx * 1.4, y - 28 - dh * .6, x + dx * 2.2, y - 28 - dh); c.stroke(); } };
    H2.feather = H2.band;
    H2.plume = (x, y, col) => { H2.band(x, y, col); for (const [dx, cc] of [[-28, '#2a9d6a'], [28, '#e8c04a']]) { c.strokeStyle = cc; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + dx * .4, y - 16); c.quadraticCurveTo(x + dx * 1.4, y - 70, x + dx * 2, y - 56); c.stroke(); } };
    H2.jaguar = (x, y) => { curve([[x - 52, y + 4], [x - 52, y - 40], [x, y - 70], [x + 52, y - 40], [x + 52, y + 4], [x + 30, y - 14], [x - 30, y - 14]], '#d8a03a', { a: 30, b: -40 }); c.fillStyle = '#3a2410'; for (const [a, b] of [[-30, -40], [0, -54], [28, -42], [-14, -24], [16, -24]]) { c.beginPath(); c.ellipse(x + a, y + b, 7, 5, .3, 0, 6.3); c.fill(); } poly([[x - 40, y - 26], [x - 56, y - 58], [x - 22, y - 42]], '#d8a03a', { w: 2 }); poly([[x + 40, y - 26], [x + 56, y - 58], [x + 22, y - 42]], '#d8a03a', { w: 2 }); c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * 16, y - 14); c.lineTo(x + s * 22, y + 14); c.lineTo(x + s * 10, y - 10); c.fill(); } };
    H2.eagle = (x, y) => { curve([[x - 50, y + 4], [x - 52, y - 36], [x, y - 66], [x + 52, y - 36], [x + 50, y + 4], [x + 26, y - 12], [x - 26, y - 12]], '#7a5a2a', { a: 30, b: -40 }); poly([[x - 16, y - 52], [x + 16, y - 52], [x + 12, y - 12], [x, y - 2]], '#f0e4c0', { w: 2 }); poly([[x - 6, y - 34], [x + 6, y - 34], [x, y - 6]], '#e8b020', { w: 2 }); for (let i = -2; i <= 2; i++) { c.strokeStyle = i % 2 ? '#e6e0d0' : '#4a3216'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + i * 18, y - 40); c.lineTo(x + i * 26, y - 84 + Math.abs(i) * 8); c.stroke(); } };
    H2.hood = (x, y, col) => { const t = col || '#6b7a4a'; c.save(); c.beginPath(); c.moveTo(x - 56, y + 36); c.bezierCurveTo(x - 62, y - 30, x - 30, y - 70, x, y - 72); c.bezierCurveTo(x + 30, y - 70, x + 62, y - 30, x + 56, y + 36); c.lineTo(x + 40, y + 52); c.lineTo(x - 40, y + 52); c.closePath(); c.ellipse(x, y + 2, 32, 40, 0, 0, 6.3); const g = c.createLinearGradient(x - 56, y - 70, x + 56, y + 52); g.addColorStop(0, sh(t, 34)); g.addColorStop(.5, t); g.addColorStop(1, sh(t, -46)); c.fillStyle = g; c.fill('evenodd'); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.restore(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 40, y - 50); c.quadraticCurveTo(x - 50, y, x - 46, y + 40); c.stroke(); };
    H2.fur = (x, y) => { curve([[x - 52, y - 14], [x - 54, y - 46], [x, y - 68], [x + 54, y - 46], [x + 52, y - 14], [x, y - 26]], '#6a4a2c', { a: 30, b: -36 }); c.fillStyle = '#d9cdb0'; c.beginPath(); c.ellipse(x, y - 22, 56, 13, 0, 0, 6.3); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); };
    H2.steppe = (x, y) => { H2.fur(x, y); poly([[x - 5, y - 60], [x + 5, y - 60], [x + 7, y - 84], [x - 3, y - 80]], '#6a4a2c', { w: 2 }); poly([[x - 52, y - 4], [x - 64, y + 40], [x - 44, y + 40], [x - 40, y - 4]], '#6a4a2c', { w: 2 }); poly([[x + 52, y - 4], [x + 64, y + 40], [x + 44, y + 40], [x + 40, y - 4]], '#6a4a2c', { w: 2 }); };
    H2.borek = H2.steppe;
    H2.chinhat = (x, y, col) => { curve([[x - 66, y - 8], [x - 30, y - 24], [x, y - 80], [x + 30, y - 24], [x + 66, y - 8], [x + 30, y - 2], [x - 30, y - 2]], '#3a3f4a', { a: 30, b: -30 }); c.fillStyle = '#c0392b'; c.beginPath(); c.arc(x, y - 82, 7, 0, 6.3); c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); };
    H2.rattan = (x, y) => { curve([[x - 70, y - 8], [x - 30, y - 24], [x, y - 70], [x + 30, y - 24], [x + 70, y - 8], [x + 30, y - 2], [x - 30, y - 2]], '#c9a85a', { a: 30, b: -36 }); c.strokeStyle = 'rgba(80,50,10,.45)'; c.lineWidth = 2; for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(x, y - 70); c.lineTo(x + i * 13, y - 6); c.stroke(); } };
    H2.conehat = H2.rattan;
    H2.kabuto = (x, y, col) => HELM.kabuto(x, y, '#3a3f4a');
    H2.woad = (x, y) => { hair(x, y, '#b5541f', {}); };
    H2.wild = (x, y) => { hair(x, y, '#7a4a22', { long: true }); };
    H2.tricorn = (x, y, col) => { curve([[x - 80, y - 10], [x - 20, y - 44], [x, y - 20], [x + 20, y - 44], [x + 80, y - 10], [x + 50, y + 2], [x, y - 6], [x - 50, y + 2]], '#2a2420', { a: 24, b: -20 }); c.strokeStyle = '#d6b24a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 76, y - 8); c.lineTo(x - 46, y + 2); c.stroke(); };
    H2.phrygian = (x, y, col) => HELM.phrygian(x, y, col || '#b83a2a');
    H2.straw = (x, y) => HELM.straw(x, y, '#d8c070');
    H2.wool = (x, y, col) => { curve([[x - 40, y - 14], [x - 40, y - 40], [x, y - 58], [x + 40, y - 40], [x + 40, y - 14], [x, y - 24]], col || '#9a3a2a', { a: 26, b: -34 }); c.fillStyle = '#e8e0cc'; c.beginPath(); c.ellipse(x, y - 20, 44, 8, 0, 0, 6.3); c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); };
    H2.topknot = (x, y) => { hair(x, y, '#0f0c0a', {}); c.fillStyle = '#0f0c0a'; c.beginPath(); c.arc(x, y - 56, 14, 0, 6.3); c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); };
    function helm48(kind, x, y, col) { const f = H2[kind] || H2.cap; f(x, y, col); }

    // ------------------------------------------------------------------ shields (hand = grip position)
    function shield48(kind, h, col, civ) {
        const [x, y] = h; c.save(); c.translate(x - 6, y - 70);
        const rimc = '#d6b24a';
        const round = (r, base, boss, pat) => { ell(0, 0, r, r, base, { a: 30, b: -44 }); c.lineWidth = 4; c.strokeStyle = rimc; c.beginPath(); c.arc(0, 0, r - 4, 0, 6.3); c.stroke(); if (pat) pat(r); ell(0, 0, r * .2, r * .2, boss || '#d6b24a', {}); };
        switch (kind) {
            case 'kite': case 'heater': case 'almond': case 'pavise': {
                const tall = kind === 'pavise', w = tall ? 44 : 50, t = -62, b = kind === 'almond' ? 86 : tall ? 80 : 74;
                curve([[-w, t], [w, t], [w + 2, t + 40], [w * .5, b - 22], [0, b], [-w * .5, b - 22], [-w - 2, t + 40]], kind === 'pavise' ? '#8a6a3a' : col, { a: 30, b: -44, w: 4 });
                c.fillStyle = '#e9eef2'; c.fillRect(-5, t + 6, 10, b - t - 20); c.fillRect(-w * .6, -22, w * 1.2, 10);
                ell(0, -14, 10, 10, '#d6b24a', {}); break;
            }
            case 'scutum': poly([[-46, -86], [46, -86], [46, 86], [-46, 86]], col, { a: 30, b: -44, w: 4 }); c.strokeStyle = rimc; c.lineWidth = 4; c.strokeRect(-42, -82, 84, 164); ell(0, 0, 14, 14, '#d6b24a', {}); c.strokeStyle = '#d6b24a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-30, -60); c.lineTo(0, -34); c.lineTo(30, -60); c.moveTo(-30, 60); c.lineTo(0, 34); c.lineTo(30, 60); c.stroke(); break;
            case 'hoplon': round(64, '#b88a42', '#8a5a1a', r => { ell(0, 0, r * .6, r * .6, col, { a: 20, b: -30 }); c.strokeStyle = '#f4e8c0'; c.lineWidth = 5; c.beginPath(); c.moveTo(-14, 18); c.lineTo(0, -22); c.lineTo(14, 18); c.stroke(); }); break;
            case 'aztec': round(54, '#c0392b', '#e8c04a', r => { c.strokeStyle = '#2a9d6a'; c.lineWidth = 6; for (let a = 0; a < 6.28; a += .5) { c.beginPath(); c.moveTo(Math.cos(a) * (r - 4), Math.sin(a) * (r - 4)); c.lineTo(Math.cos(a) * (r + 10), Math.sin(a) * (r + 10)); c.stroke(); } ell(0, 0, r * .55, r * .55, '#f2e8c8', { a: 10, b: -20 }); }); break;
            case 'oval': case 'rattan': case 'dhal': case 'kalkan': case 'steppe': case 'buckler': case 'round': default: {
                const r = kind === 'buckler' || kind === 'kalkan' || kind === 'dhal' || kind === 'steppe' ? 40 : kind === 'oval' ? 46 : 52;
                const base = kind === 'rattan' ? '#c9a85a' : kind === 'steppe' ? '#7a5530' : kind === 'dhal' || kind === 'kalkan' ? '#8a8f96' : col;
                if (kind === 'oval') { curve([[-34, -86], [34, -86], [38, 0], [34, 86], [-34, 86], [-38, 0]], base, { a: 30, b: -44, w: 4 }); c.fillStyle = '#f2e8c8'; c.fillRect(-4, -74, 8, 148); ell(0, 0, 10, 10, '#d6b24a', {}); }
                else round(r, base, '#d6b24a', kind === 'dhal' ? rr => { c.fillStyle = '#d6b24a'; for (let a = 0; a < 6.28; a += .8) { c.beginPath(); c.arc(Math.cos(a) * rr * .7, Math.sin(a) * rr * .7, 3.4, 0, 6.3); c.fill(); } } : kind === 'rattan' ? rr => { c.strokeStyle = 'rgba(80,50,10,.5)'; c.lineWidth = 2; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 11, -rr); c.lineTo(i * 11, rr); c.moveTo(-rr, i * 11); c.lineTo(rr, i * 11); c.stroke(); } } : null);
            }
        }
        c.restore();
    }

    // ------------------------------------------------------------------ weapons (hand = grip; ang = rotation from "pointing up")
    const steelc = '#c9d0d6', wood = '#7a5530';
    function shaft(len, w, col) { limb([0, 40], [0, -len], w, w * .9, col || wood); }
    function blade(len, w, curveAmt, col) { const k = curveAmt || 0; c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(-w - k * .4, -len * .5, k * 1.2, -len); c.quadraticCurveTo(w + k * .6, -len * .5, w, 0); c.closePath(); const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#f2f5f7'); g.addColorStop(.5, col || steelc); g.addColorStop(1, '#6a727a'); c.fillStyle = g; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-w * .2, -8); c.lineTo(k * .8, -len + 14); c.stroke(); }
    function weapon48(kind, h, ang, o) {
        o = o || {}; const [x, y] = h; c.save(); c.translate(x, y); c.rotate(ang || 0);
        const gold = '#d6a82c';
        switch (kind) {
            case 'sword': case 'xiphos': case 'jian': case 'cutlass': case 'seax': case 'dao': case 'scimitar': case 'tulwar': case 'kris': case 'katana': case 'claymore': case 'shotel': case 'longsword': {
                const long = kind === 'claymore' ? 260 : kind === 'katana' ? 200 : kind === 'xiphos' || kind === 'seax' || kind === 'kris' ? 120 : 170, cv = (kind === 'scimitar' || kind === 'tulwar' || kind === 'dao' || kind === 'cutlass' || kind === 'katana') ? 22 : kind === 'shotel' ? 40 : 0;
                limb([0, 30], [0, -6], 8, 8, '#5a3a22'); ell(0, 34, 10, 10, gold, {}); poly([[-26, -8], [26, -8], [24, -16], [-24, -16]], gold, { w: 2.5 });
                c.save(); c.translate(0, -14); blade(long, kind === 'claymore' ? 12 : 9, cv, steelc); c.restore(); break;
            }
            case 'axe': case 'hatchet': case 'twoaxe': case 'daneaxe': {
                const L = kind === 'daneaxe' || kind === 'twoaxe' ? 250 : 170; shaft(L - 40, 8, wood);
                const hw = kind === 'hatchet' ? 36 : 56; poly([[0, -L + 10], [hw, -L - 26], [hw + 8, -L + 54], [0, -L + 40]], steelc, { w: 2.5 }); if (kind === 'twoaxe') poly([[0, -L + 10], [-hw, -L - 26], [-hw - 8, -L + 54], [0, -L + 40]], steelc, { w: 2.5 }); break;
            }
            case 'spear': case 'dory': case 'javelin': case 'pike': case 'bill': case 'naginata': case 'firelance': case 'halberd': {
                const L = kind === 'pike' ? 560 : kind === 'dory' ? 400 : kind === 'javelin' ? 250 : kind === 'naginata' ? 340 : 360;
                limb([0, 90], [0, -L], 9, 7.5, '#8a6238');
                if (kind === 'pike') { poly([[-9, -L], [9, -L], [0, -L - 70]], steelc, { w: 2.5 }); poly([[-12, -L + 8], [12, -L + 8], [10, -L - 8], [-10, -L - 8]], '#a9b2bc', {}); }
                else if (kind === 'bill') { poly([[-9, -L], [9, -L], [8, -L - 50], [0, -L - 70], [-8, -L - 50]], steelc, { w: 2.5 }); poly([[8, -L - 14], [44, -L - 30], [40, -L - 6], [8, -L + 10]], steelc, { w: 2.5 }); }
                else if (kind === 'naginata') { c.save(); c.translate(0, -L); blade(120, 11, 24, steelc); c.restore(); }
                else if (kind === 'firelance') { limb([-6, -L + 40], [-6, -L - 20], 12, 10, '#6a4a2a'); poly([[-9, -L - 20], [9, -L - 20], [0, -L - 80]], steelc, { w: 2.5 }); }
                else if (kind === 'javelin') { poly([[-7, -L], [7, -L], [0, -L - 46]], steelc, { w: 2 }); }
                else { poly([[-16, -L + 6], [16, -L + 6], [0, -L - 66]], steelc, { w: 2.5 }); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-3, -L - 6); c.lineTo(0, -L - 54); c.stroke(); if (kind === 'dory') { poly([[-8, 100], [8, 100], [0, 130]], '#8a929a', { w: 2 }); } }
                break;
            }
            case 'mace': case 'club': case 'macuahuitl': case 'walkstick': {
                const L = kind === 'walkstick' ? 300 : 170; limb([0, 36], [0, -L], 11, 10, kind === 'macuahuitl' ? '#8a5a2a' : wood);
                if (kind === 'mace') { ell(0, -L - 22, 28, 30, '#9aa2ac', {}); c.fillStyle = '#6a727a'; for (let a = 0; a < 6.28; a += 1) { c.beginPath(); c.arc(Math.cos(a) * 28, -L - 22 + Math.sin(a) * 30, 7, 0, 6.3); c.fill(); } }
                else if (kind === 'macuahuitl') { poly([[-20, -L + 20], [20, -L + 20], [22, -L - 60], [-22, -L - 60]], '#8a5a2a', { w: 2.5 }); c.fillStyle = '#10100c'; for (let i = 0; i < 6; i++) { poly([[-24, -L + 14 - i * 14], [-34, -L + 8 - i * 14], [-24, -L + 2 - i * 14]], '#10100c', { w: 1.5 }); poly([[24, -L + 14 - i * 14], [34, -L + 8 - i * 14], [24, -L + 2 - i * 14]], '#10100c', { w: 1.5 }); } }
                else if (kind === 'club') { ell(0, -L - 10, 22, 44, '#6a4a2a', {}); }
                else { limb([0, -L], [18, -L - 22], 9, 9, wood); }
                break;
            }
            case 'lance': { limb([0, 140], [0, -520], 11, 8, '#8a6238'); poly([[-14, -520], [14, -520], [0, -590]], steelc, { w: 2.5 }); c.fillStyle = o.pennon || '#c0392b'; c.beginPath(); c.moveTo(-3, -430); c.quadraticCurveTo(-20, -420, -46, -424); c.lineTo(-46, -388); c.quadraticCurveTo(-20, -392, -3, -400); c.closePath(); c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); break; }
            case 'pick': { limb([0, 36], [0, -170], 9, 8, wood); curve([[-52, -150], [-14, -190], [14, -190], [52, -150], [48, -140], [14, -172], [-14, -172], [-48, -140]], '#9aa4ae', { a: 30, b: -40 }); break; }
            case 'hoe': { limb([0, 36], [0, -190], 9, 8, wood); poly([[0, -190], [46, -176], [50, -150], [0, -164]], '#9aa4ae', { w: 2.5 }); break; }
            case 'hammer': { limb([0, 36], [0, -150], 9, 8, wood); poly([[-34, -150], [34, -150], [34, -190], [-34, -190]], '#8a949e', { w: 2.5 }); break; }
            case 'basket': { curve([[-34, -6], [34, -6], [40, -50], [-40, -50]], '#9b6a36', { a: 20, b: -30 }); c.fillStyle = '#d4143f'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-26 + i * 10, -54 - (i % 2) * 5, 7, 0, 6.3); c.fill(); } break; }
            case 'chakram': { limb([0, 30], [0, -30], 8, 8, wood); c.strokeStyle = steelc; c.lineWidth = 8; c.beginPath(); c.arc(0, -64, 42, 0, 6.3); c.stroke(); c.lineWidth = 3; c.strokeStyle = INK; c.beginPath(); c.arc(0, -64, 46, 0, 6.3); c.stroke(); break; }
            default: { limb([0, 30], [0, -6], 8, 8, '#5a3a22'); poly([[-22, -8], [22, -8], [20, -16], [-20, -16]], gold, { w: 2.5 }); c.save(); c.translate(0, -14); blade(160, 9, 0, steelc); c.restore(); }
        }
        c.restore();
    }
    // bows, crossbows and guns are held across the body, not swung
    function bow48(kind, h, pull, ang) {
        const [x, y] = h; c.save(); c.translate(x, y); c.rotate(ang || 0);
        if (kind === 'musket' || kind === 'crossbow' || kind === 'chukonu') {
            const gun = kind === 'musket';
            if (gun) { limb([-90, 6], [150, -8], 20, 14, '#6a4423'); limb([20, -6], [210, -16], 9, 8, '#4a4f55'); ell(160, -14, 8, 8, '#2a2d30', {}); poly([[-96, -6], [-64, -14], [-60, 30], [-100, 22]], '#5a3a1c', { w: 2 }); }
            else { limb([-60, 4], [60, -2], 22, 18, '#6a4423'); limb([46, -90], [60, -2], 12, 12, '#4a3216'); limb([60, -2], [46, 90], 12, 12, '#4a3216'); c.strokeStyle = '#e8e0c8'; c.lineWidth = 2; c.beginPath(); c.moveTo(46, -90); c.lineTo(pull ? 10 : 46, -2); c.lineTo(46, 90); c.stroke(); if (!pull) { line([0, -4], [120, -4], 5, '#d9c27a'); poly([[120, -9], [140, -4], [120, 1]], steelc, { w: 1.5 }); } }
        } else {
            const rec = kind === 'recurve', R = kind === 'longbow' ? 190 : 150;
            c.strokeStyle = kind === 'longbow' ? '#6a4a22' : '#8a5a2b'; c.lineWidth = kind === 'longbow' ? 11 : 10; c.lineCap = 'round';
            c.beginPath(); c.moveTo(-18, -R); c.bezierCurveTo(rec ? 42 : 66, -R * .6, rec ? 42 : 66, R * .6, -18, R); c.stroke();
            c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
            c.strokeStyle = '#e8e0c8'; c.lineWidth = 2; c.beginPath(); c.moveTo(-18, -R); c.lineTo(-18 - pull, 0); c.lineTo(-18, R); c.stroke();
            line([-18 - pull, 0], [80, 0], 4, '#d9c27a'); poly([[78, -8], [100, 0], [78, 8]], steelc, { w: 1.5 });
        }
        c.restore();
    }
    window.FIG48H = { H2, helm48, shield48, weapon48, bow48 };
