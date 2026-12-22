// ======================================================================
// Beta 0.3.1 — WILDLIFE.  Every animal is painted again, animals walk / graze / flee properly,
// each kind of land has its own animals, and there are many more of them.  Boars are calm until you hit them.
// ======================================================================
(function () {
    'use strict';
    if (typeof ANIMAL_DEFS === 'undefined') return;
    const OUT = 'rgba(38,26,16,.42)';
    // ---------------------------------------------------------------- species table (painting + game numbers)
    //  sc: size   bl/bh: half body length/height   ll: leg length   lw: leg width   nk: neck vector   hl/hh: head size   ha: head tilt
    //  game: hp, food, speed, atk (only used if it fights back)
    const SP = {
        deer: { name: 'Wild Deer', icon: '🦌', hp: 20, food: 300, speed: 58, r: 13, sc: 1.18, bl: 11, bh: 5.6, ll: 10, lw: 1.7, nk: [5, -8], hl: 6, hh: 2.7, ha: .25, col: '#9a6a3f', bel: '#d8bd8d', dk: '#5e4129', ears: 'leaf', tail: 'short', feats: ['antlers?', 'rump'] },
        hare: { name: 'Hare', icon: '🐇', hp: 6, food: 110, speed: 85, r: 8, sc: 1.05, bl: 6, bh: 3.6, ll: 3.5, lw: 1.5, nk: [3, -2.5], hl: 4.4, hh: 2.2, ha: .1, col: '#a28a68', bel: '#e8dcc4', dk: '#6c5841', ears: 'long', tail: 'puff', hop: 1 },
        boar: { name: 'Wild Boar', icon: '🐗', hp: 50, food: 600, speed: 56, atk: 8, fights: 1, r: 15, sc: 1.2, bl: 12.5, bh: 7, ll: 5.5, lw: 2.3, nk: [4, -1.5], hl: 8, hh: 4.2, ha: .35, col: '#4d3c2f', bel: '#6d5a49', dk: '#241a13', ears: 'tri', tail: 'curl', feats: ['bristle', 'tusks', 'snout'] },
        warthog: { name: 'Warthog', icon: '🐗', hp: 45, food: 520, speed: 60, atk: 8, fights: 1, r: 14, sc: 1.15, bl: 11, bh: 6.4, ll: 6.5, lw: 2.1, nk: [4, -2], hl: 8, hh: 4.6, ha: .3, col: '#7a6552', bel: '#8f7b66', dk: '#3a2d22', ears: 'tri', tail: 'up', feats: ['mane', 'tusksBig', 'snout', 'warts'] },
        peccary: { name: 'Peccary', icon: '🐗', hp: 35, food: 420, speed: 60, atk: 6, fights: 1, r: 12, sc: 1.05, bl: 10, bh: 6, ll: 5.5, lw: 2, nk: [3.5, -1.5], hl: 6.6, hh: 3.8, ha: .3, col: '#3e342d', bel: '#5a4c40', dk: '#1e1712', ears: 'tri', tail: 'none', feats: ['bristle', 'snout', 'collar'] },
        bison: { name: 'Aurochs', icon: '🐃', hp: 80, food: 850, speed: 54, atk: 10, fights: 1, r: 17, sc: 1.4, bl: 14, bh: 8.4, ll: 8, lw: 2.8, nk: [6, 1], hl: 8, hh: 5.4, ha: .55, col: '#4a3321', bel: '#3a281a', dk: '#2a1c11', ears: 'tri', tail: 'tuft', feats: ['hump', 'shaggy', 'horns:short'] },
        moose: { name: 'Elk', icon: '🦌', hp: 70, food: 750, speed: 54, atk: 11, fights: 1, r: 17, sc: 1.35, bl: 14, bh: 7.2, ll: 14, lw: 2.5, nk: [7, -5.5], hl: 10, hh: 4, ha: .6, col: '#4f3b2b', bel: '#6a5340', dk: '#8c7a63', ears: 'leaf', tail: 'short', feats: ['hump', 'antlers:palm', 'bell', 'longface'] },
        reindeer: { name: 'Reindeer', icon: '🦌', hp: 28, food: 380, speed: 58, r: 14, sc: 1.2, bl: 11.5, bh: 6.2, ll: 9, lw: 2, nk: [5.5, -7], hl: 6.6, hh: 3, ha: .3, col: '#85735f', bel: '#e8e0d0', dk: '#5a4a3a', ears: 'leaf', tail: 'short', feats: ['antlers:big', 'whiteneck'] },
        horse: { name: 'Wild Horse', icon: '🐴', hp: 40, food: 480, speed: 78, r: 16, sc: 1.3, bl: 13, bh: 6.6, ll: 11.5, lw: 2, nk: [6, -8], hl: 9, hh: 3.5, ha: .55, col: '#9b7347', bel: '#b08a5a', dk: '#3a281a', ears: 'tri', tail: 'long', feats: ['mane', 'dark'] },
        ibex: { name: 'Ibex', icon: '🐐', hp: 24, food: 340, speed: 62, r: 12, sc: 1.1, bl: 10.5, bh: 5.8, ll: 8, lw: 2, nk: [4, -6], hl: 5.8, hh: 3, ha: .3, col: '#8d7a62', bel: '#c9b99d', dk: '#4b3a2a', ears: 'tri', tail: 'short', feats: ['horns:back', 'beard'] },
        saiga: { name: 'Saiga Antelope', icon: '🦌', hp: 20, food: 280, speed: 70, r: 12, sc: 1.1, bl: 9.5, bh: 5.4, ll: 8.5, lw: 1.7, nk: [4, -5.5], hl: 6.4, hh: 3.6, ha: .45, col: '#cdb384', bel: '#efe5cf', dk: '#8b7a58', ears: 'leaf', tail: 'short', feats: ['bignose', 'horns:short'] },
        gazelle: { name: 'Gazelle', icon: '🦌', hp: 18, food: 260, speed: 76, r: 12, sc: 1.12, bl: 10, bh: 5, ll: 10.5, lw: 1.5, nk: [4.5, -7], hl: 5.6, hh: 2.5, ha: .3, col: '#c98f55', bel: '#f4e9d2', dk: '#8a5a30', ears: 'leaf', tail: 'short', feats: ['horns:lyre', 'flank', 'rump'] },
        oryx: { name: 'Oryx', icon: '🦌', hp: 40, food: 420, speed: 64, atk: 8, fights: 1, r: 14, sc: 1.25, bl: 12, bh: 6.6, ll: 10, lw: 2, nk: [5, -6.5], hl: 7.4, hh: 3.2, ha: .4, col: '#dccfb2', bel: '#f2ead8', dk: '#3a3028', ears: 'leaf', tail: 'long', feats: ['horns:straight', 'facemask'] },
        camel: { name: 'Wild Camel', icon: '🐪', hp: 55, food: 640, speed: 52, r: 17, sc: 1.35, bl: 13, bh: 7, ll: 13, lw: 2.4, nk: [8, -9], hl: 7, hh: 3.2, ha: .7, col: '#b99565', bel: '#cdb283', dk: '#8d6f45', ears: 'tri', tail: 'short', feats: ['hump', 'sneck'] },
        zebra: { name: 'Zebra', icon: '🦓', hp: 40, food: 460, speed: 74, r: 15, sc: 1.28, bl: 12.5, bh: 6.4, ll: 10.5, lw: 2, nk: [6, -7.5], hl: 8.6, hh: 3.4, ha: .55, col: '#efece4', bel: '#faf8f2', dk: '#2a2623', ears: 'tri', tail: 'tuft', feats: ['mane', 'stripes'] },
        wildebeest: { name: 'Wildebeest', icon: '🐃', hp: 55, food: 620, speed: 68, atk: 9, fights: 1, r: 16, sc: 1.28, bl: 12, bh: 7, ll: 10, lw: 2.2, nk: [5.5, -3.5], hl: 9, hh: 4.4, ha: .7, col: '#5d5851', bel: '#6a655c', dk: '#2e2a26', ears: 'tri', tail: 'long', feats: ['mane', 'beard', 'horns:curved', 'hump'] },
        giraffe: { noGraze: 1, name: 'Giraffe', icon: '🦒', hp: 70, food: 900, speed: 66, r: 18, sc: 1.2, bl: 11, bh: 6.2, ll: 19, lw: 2.2, nk: [9, -22], hl: 6.6, hh: 2.6, ha: .25, col: '#dfae55', bel: '#ecd49a', dk: '#c99a45', ears: 'leaf', tail: 'long', feats: ['spots', 'ossicones', 'slope'] },
        ostrich: { noGraze: 1, name: 'Ostrich', icon: '🦃', hp: 20, food: 300, speed: 80, r: 12, sc: 1.2, biped: 1, bl: 8, bh: 6.6, ll: 15, lw: 1.8, nk: [4, -15], hl: 4.2, hh: 1.8, ha: .05, col: '#26221e', bel: '#f0ece2', dk: '#e2b79d', ears: 'none', tail: 'none', feats: ['ostrich'] },
        turkey: { noGraze: 1, name: 'Wild Turkey', icon: '🦃', hp: 10, food: 160, speed: 64, r: 8, sc: 1.0, biped: 1, bl: 6, bh: 5, ll: 6, lw: 1.5, nk: [3, -5], hl: 3.2, hh: 1.9, ha: .1, col: '#6a4a30', bel: '#8a6a45', dk: '#b9674a', ears: 'none', tail: 'none', feats: ['turkey'] },
        elephant: { noGraze: 1, name: 'Elephant', icon: '🐘', hp: 140, food: 1100, speed: 46, atk: 16, fights: 1, r: 24, sc: 1.6, bl: 15, bh: 10.5, ll: 10, lw: 5.4, nk: [8, 0], hl: 9, hh: 7.6, ha: .1, col: '#8e8985', bel: '#7a7571', dk: '#716c68', ears: 'elephant', tail: 'thin', feats: ['trunk', 'tusksBig'] },
        hippo: { name: 'Hippopotamus', icon: '🦛', hp: 110, food: 1000, speed: 40, atk: 18, fights: 1, r: 20, sc: 1.35, bl: 15, bh: 9.5, ll: 4.6, lw: 5, nk: [5, 0], hl: 10, hh: 6.2, ha: .15, col: '#8b7681', bel: '#b79da4', dk: '#6f5c66', ears: 'small', tail: 'thin', feats: ['hippo'] },
        tapir: { name: 'Tapir', icon: '🐗', hp: 45, food: 560, speed: 54, r: 14, sc: 1.2, bl: 11.5, bh: 7, ll: 7, lw: 2.5, nk: [4, -2], hl: 8.4, hh: 4.4, ha: .35, col: '#3d352f', bel: '#4a413a', dk: '#262019', ears: 'round', tail: 'none', feats: ['tapir'] },
        capybara: { name: 'Capybara', icon: '🦫', hp: 22, food: 340, speed: 56, r: 11, sc: 1.1, bl: 9.5, bh: 5.8, ll: 4, lw: 2, nk: [3.5, -1], hl: 6.4, hh: 4.2, ha: .15, col: '#8a6a45', bel: '#a58660', dk: '#5a4430', ears: 'small', tail: 'none', feats: ['blunt'] },
        nilgai: { name: 'Nilgai', icon: '🦌', hp: 45, food: 560, speed: 64, r: 14, sc: 1.25, bl: 12, bh: 7, ll: 11, lw: 2, nk: [5.5, -6.5], hl: 7.6, hh: 3.4, ha: .5, col: '#7b838c', bel: '#c9ccd0', dk: '#4f555c', ears: 'leaf', tail: 'tuft', feats: ['horns:short', 'slope', 'throatpatch'] },
        blackbuck: { name: 'Blackbuck', icon: '🦌', hp: 20, food: 280, speed: 76, r: 12, sc: 1.1, bl: 9.5, bh: 5, ll: 9.5, lw: 1.6, nk: [4, -6.5], hl: 5.4, hh: 2.6, ha: .3, col: '#4a3a2c', bel: '#f4efe4', dk: '#2a2118', ears: 'leaf', tail: 'short', feats: ['horns:spiral', 'blackbuck'] }
    };
    Object.keys(SP).forEach(k => { const s = SP[k]; s.feats = s.feats || []; s.sc *= 1.12; const d = ANIMAL_DEFS[k] || (ANIMAL_DEFS[k] = {}); d.name = s.name; d.icon = s.icon; d.hp = s.hp; d.atk = s.atk || 0; d.speed = s.speed; d.food = s.food; d.aggressive = false; d.radius = s.r; d.color = s.col; d.fights = !!s.fights; d.sp = s; });
    ANIMAL_DEFS.boar.aggroRange = 0; ANIMAL_DEFS.boar.aggressive = false;

    // ---------------------------------------------------------------- the painter
    const sin = Math.sin, cos = Math.cos, PI = Math.PI;
    const rnd = (id, k) => { let h = (id * 374761393 + k * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    function shade(hex, f) { const n = parseInt(hex.slice(1), 16); const r = Math.max(0, Math.min(255, (n >> 16) * f)) | 0, g = Math.max(0, Math.min(255, ((n >> 8) & 255) * f)) | 0, b = Math.max(0, Math.min(255, (n & 255) * f)) | 0; return `rgb(${r},${g},${b})`; }
    function ell(x, y, rx, ry, rot, fill, line) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, 6.2832); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (line !== false) { ctx.strokeStyle = OUT; ctx.lineWidth = 1.1; ctx.stroke(); } }
    function limb(x0, y0, x1, y1, w, col, hoof) { ctx.lineCap = 'round'; ctx.strokeStyle = OUT; ctx.lineWidth = w + .9; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); if (hoof) { ctx.fillStyle = hoof; ctx.beginPath(); ctx.arc(x1, y1, w * .62, 0, 6.3); ctx.fill(); } }
    function leg(hx, hy, fx, fy, w, col, bendDir, hoof) { const mx = (hx + fx) / 2 + bendDir, my = (hy + fy) / 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = OUT; ctx.lineWidth = w + .9; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(mx, my, fx, fy); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(mx, my, fx, fy); ctx.stroke(); if (hoof) { ctx.fillStyle = hoof; ctx.beginPath(); ctx.ellipse(fx, fy, w * .6, w * .45, 0, 0, 6.3); ctx.fill(); } }
    function antler(x, y, s, dir, big, palm) {
        ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.strokeStyle = '#d9cbb0'; ctx.lineCap = 'round';
        if (palm) { ctx.fillStyle = '#cdbb98'; ctx.strokeStyle = OUT; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-3 * s, -6 * s); ctx.lineTo(-1 * s, -9 * s); ctx.lineTo(2 * s, -7 * s); ctx.lineTo(5 * s, -10 * s); ctx.lineTo(7 * s, -6 * s); ctx.lineTo(9 * s, -8 * s); ctx.lineTo(8 * s, -3 * s); ctx.lineTo(3 * s, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); }
        else { const L = big ? 1.35 : 1; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-2 * s, -7 * s * L, 2 * s, -12 * s * L); ctx.moveTo(-1 * s, -4 * s); ctx.lineTo(-5 * s, -7 * s * L); ctx.moveTo(.4 * s, -7.5 * s * L); ctx.lineTo(-2.5 * s, -11 * s * L); if (big) { ctx.moveTo(1 * s, -10 * s * L); ctx.lineTo(5 * s, -12 * s * L); ctx.moveTo(-3 * s, -5 * s); ctx.lineTo(-7 * s, -4 * s); } ctx.stroke(); }
        ctx.restore();
    }
    function horn(kind, s) {   // drawn in head space, base at (0,0), forward = +x
        ctx.strokeStyle = OUT; ctx.fillStyle = '#d8cdb4'; ctx.lineCap = 'round';
        const strokeCurve = (pts, w) => { ctx.lineWidth = w + .8; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); ctx.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); ctx.stroke(); ctx.lineWidth = w; ctx.strokeStyle = '#d8cdb4'; ctx.stroke(); };
        if (kind === 'short') strokeCurve([0, 0, -1 * s, -3.5 * s, 1.5 * s, -5 * s], 1.8);
        else if (kind === 'back') { strokeCurve([0, 0, -6 * s, -3 * s, -10 * s, 3 * s], 2.2); }
        else if (kind === 'lyre') { strokeCurve([0, 0, -3 * s, -5 * s, 0, -10 * s], 1.4); strokeCurve([0, 0, 2 * s, -4 * s, -1 * s, -9 * s], 1); }
        else if (kind === 'straight') { strokeCurve([0, 0, -4 * s, -6 * s, -9 * s, -12 * s], 1.3); }
        else if (kind === 'curved') strokeCurve([0, 0, -2 * s, -4 * s, 3 * s, -6 * s], 2.2);
        else if (kind === 'spiral') { strokeCurve([0, 0, -1 * s, -6 * s, 1.5 * s, -12 * s], 1.4); ctx.strokeStyle = 'rgba(40,30,20,.7)'; ctx.lineWidth = .8; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-1.6 * s + i * .1, -i * 2.2 * s); ctx.lineTo(1 * s, -i * 2.3 * s); ctx.stroke(); } }
    }
    function head(S, o, hasFeat) {
        // local space: origin at the base of the head, +x forward
        const col = o.col || S.col, hl = S.hl, hh = S.hh;
        if (hasFeat('trunk')) { // elephant head + trunk
            ell(hl * .35, 0, hl * .62, hh * .8, 0, col);
            const sw = sin(o.ph * 1.2) * 2.2 * (o.mv ? 1 : .5); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            const tr = (w, c) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(hl * .8, hh * .2); ctx.bezierCurveTo(hl * 1.2, hh * 1.2, hl * 1.1 + sw, hh * 2.4, hl * 1.45 + sw * 1.5, hh * 2.1 + (o.graze ? 3 : 0)); ctx.stroke(); };
            tr(4.6, OUT); tr(3, col);
            ctx.fillStyle = '#12100e'; ctx.beginPath(); ctx.arc(hl * .62, -hh * .25, .95, 0, 6.3); ctx.fill();
            return;
        }
        if (hasFeat('hippo')) {
            ell(hl * .42, 0, hl * .62, hh * .62, 0, col); ell(hl * .78, hh * .18, hl * .3, hh * .5, 0, S.bel);
            ctx.fillStyle = '#1a1210'; ctx.beginPath(); ctx.arc(hl * .95, hh * .15, .8, 0, 6.3); ctx.arc(hl * .95, hh * .45, .8, 0, 6.3); ctx.fill(); ctx.beginPath(); ctx.arc(hl * .3, -hh * .45, 1, 0, 6.3); ctx.fill(); return;
        }
        // generic head: tapered shape
        const hl2 = hasFeat('longface') ? hl * 1.05 : hl;
        ctx.beginPath(); ctx.moveTo(-hl2 * .12, -hh * .95); ctx.quadraticCurveTo(hl2 * .55, -hh * 1.0, hl2 * .96, -hh * .1); ctx.quadraticCurveTo(hl2 * 1.02, hh * .55, hl2 * .8, hh * .65); ctx.quadraticCurveTo(hl2 * .4, hh * .85, -hl2 * .1, hh * .95); ctx.closePath();
        ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.1; ctx.stroke();
        if (hasFeat('snout') || hasFeat('tapir') || hasFeat('bignose')) { const big = hasFeat('bignose') ? 1.6 : 1; ell(hl2 * .94, hh * .1, hh * .52 * big, hh * .5 * big, 0, hasFeat('tapir') ? shade(col, 1.25) : '#8a6f5d'); ctx.fillStyle = '#17110c'; ctx.beginPath(); ctx.arc(hl2 * 1.02, hh * .02, .55, 0, 6.3); ctx.arc(hl2 * 1.0, hh * .26, .55, 0, 6.3); ctx.fill(); }
        else { ell(hl2 * .95, hh * .12, hh * .4, hh * .36, 0, shade(col, .72)); }
        if (hasFeat('tapir')) { ctx.beginPath(); ctx.moveTo(hl2 * .1, -hh * .9); ctx.quadraticCurveTo(hl2 * .5, hh * .2, hl2 * .55, hh * .9); ctx.strokeStyle = 'rgba(0,0,0,0)'; ctx.stroke(); ctx.fillStyle = '#e9e5da'; ctx.beginPath(); ctx.ellipse(hl2 * .12, -hh * .9, hh * .5, hh * .22, 0, 0, 6.3); ctx.fill(); }
        if (hasFeat('facemask')) { ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.ellipse(hl2 * .55, hh * .18, hl2 * .36, hh * .3, -.1, 0, 6.3); ctx.fill(); }
        if (hasFeat('blackbuck')) { ctx.fillStyle = '#f4efe4'; ctx.beginPath(); ctx.ellipse(hl2 * .55, hh * .35, hl2 * .35, hh * .3, 0, 0, 6.3); ctx.fill(); }
        if (hasFeat('beard')) { ctx.strokeStyle = shade(S.dk, .8); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(hl2 * .7, hh * .6); ctx.lineTo(hl2 * .6, hh * 1.9); ctx.stroke(); }
        if (hasFeat('shaggy')) { ctx.fillStyle = '#2f2014'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(-hl2 * .05 + i * .1, -hh * .6 + i * hh * .38, hh * .7, hh * .32, .3, 0, 6.3); ctx.fill(); } }
        // eye, ear, horns
        ctx.fillStyle = '#120d08'; ctx.beginPath(); ctx.arc(hl2 * .5, -hh * .25, Math.max(.9, hh * .17), 0, 6.3); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(hl2 * .5 + .2, -hh * .25 - .6, .6, .6);
        const ef = Math.max(0, sin(o.t * .9 + o.id * 2.7) - .93) * 14;   // an occasional ear flick
        const ea = -ef * .35;
        if (S.ears === 'long') { ctx.save(); ctx.translate(-hl2 * .05, -hh * .8); ctx.rotate(-.5 + ea); ell(-hl2 * .2, -hl2 * .55, hh * .5, hl2 * .75, 0, col); ctx.restore(); }
        else if (S.ears === 'leaf') { ctx.save(); ctx.translate(-hl2 * .02, -hh * .85); ctx.rotate(-.7 + ea); ell(0, -hh * .8, hh * .42, hh * 1.1, 0, col); ctx.restore(); }
        else if (S.ears === 'tri') { ctx.save(); ctx.translate(0, -hh * .85); ctx.rotate(-.3 + ea); ctx.beginPath(); ctx.moveTo(-hh * .5, 0); ctx.lineTo(0, -hh * 1.4); ctx.lineTo(hh * .55, 0); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); }
        else if (S.ears === 'round' || S.ears === 'small') { ell(-hl2 * .02, -hh * .85, hh * .4, hh * .4, 0, col); }
        const hf = S.feats.find(f => f.startsWith('horns:'));
        if (hf) { ctx.save(); ctx.translate(hl2 * .1, -hh * .8); horn(hf.slice(6), Math.max(.8, hh / 3)); ctx.restore(); }
        if (S.feats.includes('ossicones')) { ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(hl2 * .1, -hh * .9); ctx.lineTo(hl2 * .02, -hh * 2.1); ctx.stroke(); ell(hl2 * .02, -hh * 2.2, .9, .9, 0, '#3a2a1a'); }
        if (hasFeat('tusks') || hasFeat('tusksBig')) { const big = hasFeat('tusksBig') ? 1.8 : 1; ctx.strokeStyle = '#f4efe2'; ctx.lineWidth = 1.7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hl2 * .82, hh * .45); ctx.quadraticCurveTo(hl2 * 1.0, hh * 1.1, hl2 * (.98 + .1 * big), hh * (.2 - .3 * big)); ctx.stroke(); }
        if (hasFeat('warts')) { ctx.fillStyle = shade(col, .8); ell(hl2 * .6, hh * .5, 1.2, 1, 0, null, false); ctx.fill(); }
    }

    function drawQuad(S, o) {
        const sc = S.sc, feats = S.feats || [], has = f => feats.includes(f) || feats.some(x => x.startsWith(f + ':')), ph = o.ph, mv = o.mv, dead = o.dead;
        const hasF = f => has(f) || S.feats.includes(f);
        const bl = S.bl, bh = S.bh, ll = S.ll, lw = S.lw, hipY = bh * .45, gy = hipY + ll, bob = o.hop ? -Math.abs(sin(ph * 2.2)) * 5 * mv : (dead ? 0 : -Math.abs(sin(ph * 2)) * mv * .9 + (o.mv ? 0 : sin(o.t * 1.6 + o.id) * .25));
        ctx.save(); ctx.scale(sc, sc);
        // ground shadow (before shifting)
        ctx.restore(); ctx.save(); ctx.scale(sc, sc); ctx.translate(0, 10 / sc - gy);
        if (!dead) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, gy + 1, bl * 1.05, 2.8 + bh * .2, 0, 0, 6.3); ctx.fill(); }
        if (dead) { ctx.translate(0, 0); }
        ctx.translate(0, bob);
        const legCol = S.dk, hoof = '#17110c';
        const swing = (S.hop ? 0 : .5) * mv + (o.mv ? 0 : 0), L = (off, x, back) => {
            const a = sin(ph + off) * swing, lift = Math.max(0, -cos(ph + off)) * mv * ll * (S.hop ? 0 : .2);
            const fx = x + sin(a) * ll * (S.hop ? .1 : 1), fy = hipY + cos(a) * ll - lift;
            if (dead) { return [x + (back ? -3 : 3), hipY - ll * 1.0, x + (back ? -6 : 6), hipY - ll * .2 + 1]; }
            return [x, hipY, fx, fy];
        };
        const fxs = bl * .62, bxs = -bl * .6;
        if (S.biped) { // two legs, a big round body
            const lg = (off) => { const a = sin(ph + off) * .6 * mv, lift = Math.max(0, -cos(ph + off)) * mv * 4; return [-bl * .1, hipY, -bl * .1 + sin(a) * ll, hipY + cos(a) * ll - lift]; };
            ctx.fillStyle = S.dk; let l = lg(PI); limb(l[0], l[1], l[2], l[3], lw, S.dk, null); l = lg(0); limb(l[0], l[1], l[2], l[3], lw, S.dk, null);
        } else {
            let l = L(PI * .5, bxs, 1); leg(l[0] - 1.2, l[1], l[2] - 1.2, l[3], lw, shade(legCol, .78), 1.2, hoof);
            l = L(PI * 1.5, fxs, 0); leg(l[0] - 1.2, l[1], l[2] - 1.2, l[3], lw, shade(legCol, .78), -1, hoof);
        }
        // tail
        const tailA = sin(o.t * 3 + o.id) * .35 * (.4 + mv);
        ctx.save(); ctx.translate(-bl * .92, -bh * .35); ctx.rotate(tailA + (S.tail === 'up' ? -1.2 : S.tail === 'long' ? .6 : .2));
        if (S.tail === 'long') { ctx.strokeStyle = OUT; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-4, 6, -3, 14); ctx.stroke(); ctx.strokeStyle = shade(S.dk, 1.15); ctx.lineWidth = 2; ctx.stroke(); }
        else if (S.tail === 'tuft' || S.tail === 'thin') { ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-2, 5, -1, 10); ctx.stroke(); ell(-1, 11, 1.6, 2.6, 0, S.tail === 'tuft' ? '#2a2018' : S.dk); }
        else if (S.tail === 'curl') { ctx.strokeStyle = OUT; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-3, -2, -4, 3, -1, 3); ctx.stroke(); }
        else if (S.tail === 'up') { ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-1, -7); ctx.stroke(); ell(-1, -8, 1.3, 1.9, 0, '#2a2018'); }
        else if (S.tail === 'puff') { ell(-1, 0, 2.4, 2.4, 0, '#f4eee2'); }
        else if (S.tail === 'short') { ell(-1.5, 0, 2.6, 1.8, .6, shade(S.col, 1.1)); }
        ctx.restore();
        // ---- body
        ctx.beginPath();
        if (hasF('slope')) { ctx.moveTo(bl, -bh * .9); ctx.quadraticCurveTo(0, -bh * 1.2, -bl * .95, -bh * .35); ctx.quadraticCurveTo(-bl * 1.1, bh * .5, -bl * .7, bh * .85); ctx.quadraticCurveTo(0, bh * 1.1, bl * .8, bh * .8); ctx.quadraticCurveTo(bl * 1.08, 0, bl, -bh * .9); }
        else if (hasF('hump')) { ctx.moveTo(-bl * .9, -bh * .5); ctx.bezierCurveTo(-bl * .5, -bh * 1.1, bl * .1, -bh * 1.9, bl * .45, -bh * 1.5); ctx.quadraticCurveTo(bl * 1.02, -bh * .9, bl * 1.0, bh * .1); ctx.quadraticCurveTo(bl * .8, bh * 1.0, 0, bh * 1.05); ctx.quadraticCurveTo(-bl * 1.0, bh * .9, -bl * 1.0, -bh * .2); ctx.closePath(); }
        else { ctx.ellipse(0, 0, bl, bh, 0, 0, 6.3); }
        const bg = ctx.createLinearGradient(0, -bh, 0, bh); bg.addColorStop(0, shade(S.col, 1.12)); bg.addColorStop(.55, S.col); bg.addColorStop(1, shade(S.col, .78));
        ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.stroke();
        // belly + markings (clipped to the body)
        ctx.save(); ctx.clip();
        ctx.fillStyle = S.bel; ctx.beginPath(); ctx.ellipse(bl * .05, bh * .95, bl * .95, bh * .52, 0, 0, 6.3); ctx.fill();
        if (hasF('stripes')) { ctx.strokeStyle = '#26221f'; ctx.lineWidth = 1.7; for (let x = -bl * .8; x < bl * .9; x += 3.1) { ctx.beginPath(); ctx.moveTo(x, -bh * 1.3); ctx.quadraticCurveTo(x + 2.4, 0, x - 1.2, bh * 1.3); ctx.stroke(); } }
        if (hasF('spots')) { ctx.fillStyle = '#7e4a1f'; for (let i = 0; i < 12; i++) { const x = (rnd(o.id, i) - .5) * bl * 1.7, y = (rnd(o.id, i + 30) - .5) * bh * 1.5; ctx.beginPath(); ctx.ellipse(x, y, 2.4, 1.9, rnd(o.id, i + 60) * 3, 0, 6.3); ctx.fill(); } }
        if (hasF('flank')) { ctx.fillStyle = '#4a2c14'; ctx.fillRect(-bl, -bh * .08, bl * 2, bh * .22); }
        if (hasF('rump')) { ctx.fillStyle = '#f6efe0'; ctx.beginPath(); ctx.ellipse(-bl * .98, -bh * .1, bl * .2, bh * .55, 0, 0, 6.3); ctx.fill(); }
        if (hasF('dark')) { ctx.strokeStyle = '#3a281a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-bl * .9, -bh * .55); ctx.lineTo(bl * .8, -bh * .6); ctx.stroke(); }
        if (hasF('shaggy')) { ctx.fillStyle = '#2f2014'; ctx.beginPath(); ctx.ellipse(bl * .6, -bh * .1, bl * .5, bh * 1.1, 0, 0, 6.3); ctx.fill(); }
        if (hasF('collar')) { ctx.strokeStyle = '#d9d2c4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bl * .5, -bh); ctx.quadraticCurveTo(bl * .7, 0, bl * .55, bh); ctx.stroke(); }
        if (hasF('throatpatch')) { ctx.fillStyle = '#f2f0ec'; ctx.beginPath(); ctx.ellipse(bl * .85, -bh * .3, 1.6, 2.4, 0, 0, 6.3); ctx.fill(); }
        if (hasF('blackbuck')) { ctx.fillStyle = '#4a3a2c'; ctx.beginPath(); ctx.ellipse(0, -bh * .6, bl, bh * .72, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#f4efe4'; ctx.beginPath(); ctx.ellipse(0, bh * .9, bl, bh * .38, 0, 0, 6.3); ctx.fill(); }
        if (hasF('whiteneck')) { /* paler fur at the front */ ctx.fillStyle = 'rgba(240,235,222,.55)'; ctx.beginPath(); ctx.ellipse(bl * .8, -bh * .2, bl * .3, bh, 0, 0, 6.3); ctx.fill(); }
        ctx.restore();
        if (hasF('bristle')) { ctx.strokeStyle = shade(S.dk, 1); ctx.lineWidth = 1.5; ctx.beginPath(); for (let x = -bl * .8; x < bl * .7; x += 2.4) { const y = -bh * (.95 + .05 * sin(x)); ctx.moveTo(x, y); ctx.lineTo(x + 1, y - 3.2); } ctx.stroke(); }
        if (hasF('mane')) { ctx.strokeStyle = S.feats.includes('stripes') ? '#26221f' : shade(S.dk, 1.05); ctx.lineWidth = 2.4; ctx.beginPath(); for (let i = 0; i < 6; i++) { const t2 = i / 5, x = bl * (.15 + .75 * t2), y = -bh * (.9 + .2 * (1 - t2)); ctx.moveTo(x, y); ctx.lineTo(x - 2, y - 3.4); } ctx.stroke(); }
        // ---- neck and head
        const sx = bl * .78, sy = -bh * .45, g = o.graze ? 1 : 0;
        const nk = S.nk, nkx = g ? nk[0] * .8 + 2 : nk[0], nky = g ? (gy - sy - S.hh * 1.2) * .85 : nk[1];
        const hb = [sx + nkx + (o.mv ? sin(ph * 2) * .6 : 0), sy + nky + (o.mv && !g ? -Math.abs(sin(ph * 2)) * .8 : 0)];
        if (hasF('sneck')) { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = OUT; ctx.lineWidth = bh * .9 + .9; ctx.beginPath(); ctx.moveTo(sx - 2, sy + 1); ctx.bezierCurveTo(sx + 3, sy - 4, sx + 9, sy + 3, hb[0], hb[1]); ctx.stroke(); ctx.strokeStyle = S.col; ctx.lineWidth = bh * .9; ctx.stroke(); }
        else { ctx.lineCap = 'round'; const nw = S.biped ? 1.6 : Math.max(2.6, bh * .72); const draw = (w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(sx - 1.5, sy + 1.5); ctx.lineTo(hb[0], hb[1]); ctx.stroke(); }; draw(nw + 1.8, OUT); draw(nw, S.col); if (hasF('bell')) { ell(hb[0] - 1, hb[1] + 4, 1.1, 3, 0, '#3a2a1c'); } if (hasF('mane') && !S.biped) { ctx.strokeStyle = shade(S.dk, 1.1); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx - 1, sy - 1); ctx.lineTo(hb[0] - 1, hb[1] - nw * .6); ctx.stroke(); } if (hasF('giraffe')) { } }
        if (S.feats.includes('spots') && !dead) { ctx.fillStyle = '#7e4a1f'; for (let i = 0; i < 5; i++) { const t2 = i / 4; ctx.beginPath(); ctx.ellipse(sx + (hb[0] - sx) * t2, sy + (hb[1] - sy) * t2, 1.5, 1.2, 0, 0, 6.3); ctx.fill(); } }
        // head
        ctx.save(); ctx.translate(hb[0], hb[1]);
        let ha = S.ha + (g ? .95 : 0) + (o.mv ? sin(ph * 2) * .05 : sin(o.t * 1.1 + o.id) * .04) + (dead ? .6 : 0);
        ctx.rotate(ha);
        // antlers on stags (drawn before the head so the ears sit in front)
        const af = S.feats.find(f => f.startsWith('antlers'));
        if (af && (af === 'antlers?' ? (o.id % 2 === 0) : true)) { const big = af === 'antlers:big', palm = af === 'antlers:palm'; antler(S.hl * .12, -S.hh * .8, palm ? 1.35 : 1, 1, big, palm); antler(S.hl * .05, -S.hh * .8, palm ? 1.2 : .85, 1, big, palm); }
        head(S, o, f => hasF(f));
        ctx.restore();
        // near legs
        if (S.biped) { /* both drawn above */ }
        else {
            let l = L(0, bxs, 1); leg(l[0], l[1], l[2], l[3], lw, legCol, 1.2, hoof);
            l = L(PI, fxs, 0); leg(l[0], l[1], l[2], l[3], lw, legCol, -1, hoof);
        }
        if (hasF('ostrich') || hasF('turkey')) { /* wings over the body */ ctx.fillStyle = hasF('turkey') ? '#4a3220' : '#1b1815'; ctx.beginPath(); ctx.ellipse(-bl * .15, -bh * .1, bl * .6, bh * .55, -.2, 0, 6.3); ctx.fill(); ctx.stroke(); if (hasF('ostrich')) { ctx.fillStyle = '#f2eee6'; ctx.beginPath(); ctx.ellipse(-bl * .75, -bh * .55, bl * .35, bh * .3, .3, 0, 6.3); ctx.fill(); } }
        if (hasF('turkey')) { ctx.fillStyle = '#7a4a28'; ctx.beginPath(); ctx.moveTo(-bl * .9, -bh * .2); for (let i = 0; i < 7; i++) { const a = -2.4 + i * .5; ctx.lineTo(-bl * .9 + cos(a) * 8, -bh * .2 + sin(a) * 8); ctx.lineTo(-bl * .9 + cos(a + .25) * 5, -bh * .2 + sin(a + .25) * 5); } ctx.closePath(); ctx.globalAlpha = .9; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke(); }
        ctx.restore();
    }
    window.drawQuad54 = drawQuad;

    // ---------------------------------------------------------------- one entry point for living animals and carcasses
    const last = new Map();
    function drawAnimal54(a) {
        const S = SP[a.type]; if (!S) return;
        const t = (typeof nowS === 'function' ? nowS() : performance.now() / 1000);
        let L = last.get(a.id); if (!L) { L = { x: a.x, y: a.y, mv: 0, t0: t, ph: (a.id * 1.7) % 6.28, face: 1, gz: 0 }; last.set(a.id, L); }
        const dx = a.x - L.x, dy = a.y - L.y, d = Math.hypot(dx, dy); L.x = a.x; L.y = a.y;
        const moving = d > .04 ? 1 : 0; L.mv += (moving - L.mv) * .25;
        const fleeing = a.state === 'flee' || a.state === 'aggro';
        L.ph += (.18 + (fleeing ? .26 : .1)) * (.35 + L.mv) * (S.hop ? 1.5 : 1);
        const dirX = Math.cos(a.facing) >= 0 ? 1 : -1; L.face += (dirX - L.face) * .35;
        const grazeCycle = sin(t * .35 + a.id * 1.9);
        const graze = (!L.mv || L.mv < .05) && !S.noGraze ? (grazeCycle > .5 ? 1 : 0) : 0; L.gz += (graze - L.gz) * .08;
        ctx.save(); ctx.translate(a.x, a.y);
        const o = { t, id: a.id, ph: L.ph, mv: Math.min(1, L.mv * (fleeing ? 1.25 : 1)), graze: L.gz > .5, hop: S.hop };
        ctx.scale(dirX, 1);
        if (a.hurt54 && t - a.hurt54 < .25) ctx.globalAlpha = .55 + .45 * Math.abs(sin(t * 40));
        drawQuad(S, o);
        ctx.restore();
        if (last.size > 900 && Math.random() < .05) { const ids = new Set(animals.map(x => x.id)); for (const k of last.keys()) if (!ids.has(k)) last.delete(k); }
    }
    drawAnimal = function (a) { drawAnimal54(a); };
    // the carcass: the same animal lying on its back, legs in the air
    const _drn = drawResourceNode;
    drawResourceNode = function (res) {
        if (res.type !== 'carcass') { _drn(res); return; }
        const kind = res.animalType || (res.maxAmount >= 450 ? 'boar' : 'deer'), S = SP[kind]; if (!S) { _drn(res); return; }
        const ratio = Math.max(.25, res.amount / (res.maxAmount || res.amount || 1)), k = .72 + .28 * ratio;
        const gy = S.bh * .45 + S.ll, cy = res.y - (gy * S.sc - 10) * .86 * k + 3;
        ctx.save(); ctx.translate(res.x, res.y + 3); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(0, 3, S.bl * S.sc * 1.05 * k, 4 + S.bh * S.sc * .3, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = 'rgba(120,14,14,.45)'; ctx.beginPath(); ctx.ellipse(2, 3, S.bl * S.sc * .8 * k, 3 + S.bh * S.sc * .25, 0, 0, 6.3); ctx.fill(); ctx.restore();
        ctx.save(); ctx.translate(res.x, cy); ctx.scale(k, -k * .86);
        drawQuad(S, { t: 0, id: res.id, ph: 0, mv: 0, graze: false, dead: true });
        ctx.restore();
        if (ratio < .85) { ctx.save(); ctx.translate(res.x, res.y); ctx.fillStyle = '#b4232a'; ctx.beginPath(); ctx.ellipse(0, 1, 7 * (1 - ratio) + 3, 3, .1, 0, 6.3); ctx.fill(); ctx.restore(); }
    };

    // ---------------------------------------------------------------- behaviour: calm until hit, herds bolt together
    const _aad = applyAnimalDamage;
    applyAnimalDamage = function (animal, dmg, hunter) {
        const def = ANIMAL_DEFS[animal.type], t = (typeof nowS === 'function' ? nowS() : 0);
        animal.hurt54 = t;
        _aad(animal, dmg, hunter);
        if (animal.hp > 0 && hunter) {
            if (def && def.fights) { animal.state = 'aggro'; animal.targetUnitId = hunter.id; }
            else { // the herd takes fright
                for (const b of animals) { if (b === animal || b.hp <= 0) continue; const d2 = Math.hypot(b.x - animal.x, b.y - animal.y); if (d2 < 260 && !(ANIMAL_DEFS[b.type] || {}).fights) { b.state = 'flee'; b.wanderTimer = 3 + Math.random() * 2; b.facing = Math.atan2(b.y - hunter.y, b.x - hunter.x) + (Math.random() - .5) * .6; } }
            }
        }
    };
    // an animal that has lost its target stops chasing (so boars do not follow forever)
    const _ua = updateAnimals;
    updateAnimals = function (dt) {
        _ua(dt);
        for (const a of animals) { if (a.state === 'aggro' && !a.targetUnitId) a.state = 'wander'; if (a.state === 'aggro' && a.aggroT === undefined) a.aggroT = 0; if (a.state === 'aggro') { a.aggroT += dt; if (a.aggroT > 14) { a.state = 'wander'; a.targetUnitId = null; a.aggroT = 0; } } else a.aggroT = 0; }
    };

    // ---------------------------------------------------------------- which animals live where
    const FAUNA = {
        temperate: { deer: 40, boar: 22, hare: 26, bison: 4 },
        woodland: { deer: 36, boar: 24, hare: 22, moose: 10, bison: 3 },
        plains: { deer: 28, bison: 16, horse: 14, hare: 22, boar: 10 },
        mountain: { ibex: 30, deer: 24, boar: 14, hare: 22 },
        steppe: { saiga: 26, horse: 22, bison: 16, hare: 20, camel: 4 },
        snow: { reindeer: 36, moose: 18, hare: 22, boar: 6 },
        oasis: { gazelle: 40, oryx: 18, camel: 14, ostrich: 12, hare: 10 },
        savanna: { zebra: 26, wildebeest: 26, gazelle: 20, giraffe: 12, ostrich: 10, warthog: 10, elephant: 4 },
        jungle: { tapir: 22, capybara: 26, peccary: 24, deer: 18, turkey: 10 },
        deccan: { nilgai: 24, blackbuck: 26, boar: 18, deer: 20, elephant: 5, hare: 12 },
        nile: { gazelle: 30, oryx: 12, warthog: 14, hippo: 6, ostrich: 8, hare: 10 },
        newworld: { deer: 36, turkey: 22, bison: 10, hare: 14, peccary: 12, capybara: 6 }
    };
    const MAPFAUNA = { river: 'temperate', lake: 'temperate', coast: 'temperate', woodland: 'woodland', plains: 'plains', mountain: 'mountain', steppe: 'steppe', snow: 'snow', oasis: 'oasis', savanna: 'savanna', jungle: 'jungle', amazon: 'jungle', deccan: 'deccan', nile: 'nile' };
    function region() {
        let m = 'river'; try { m = skirmishConfig.mapType || skirmishConfig.mapChoice29 || 'river'; } catch (e) { }
        try { const R = window.CAMP33 && CAMP33.state && CAMP33.state(); if (R && R.m && /^(col_|tai_)/.test(R.m.layout || '')) return 'newworld'; if (R && R.m && R.m.fauna) return R.m.fauna; } catch (e) { }
        return MAPFAUNA[m] || 'temperate';
    }
    function pickKind(table) { const ks = Object.keys(table); let tot = 0; ks.forEach(k => tot += table[k]); let r = Math.random() * tot; for (const k of ks) { r -= table[k]; if (r <= 0) return k; } return ks[0]; }
    function mkAnimal(type, x, y, hx, hy) { const d = ANIMAL_DEFS[type]; return { id: nextEntityId++, type, x, y, homeX: hx, homeY: hy, hp: d.hp, maxHp: d.hp, atk: d.atk, speed: d.speed, food: d.food, radius: d.radius, state: 'wander', wanderTimer: Math.random() * 3, facing: Math.random() * 6.28, attackCooldown: 0 }; }
    function populate() {
        const reg = region(), table = FAUNA[reg] || FAUNA.temperate; const kinds = Object.keys(table);
        animals = [];
        const bases = buildings.filter(b => b.type === 'town_center').map(b => [b.x, b.y]);
        const farFromBase = (x, y, r) => bases.every(b => Math.hypot(b[0] - x, b[1] - y) > r);
        const free = (x, y) => x > 120 && y > 120 && x < MAP_WIDTH - 120 && y < MAP_HEIGHT - 120 && !isWaterAt(x, y);
        const herd = (kind, cx, cy) => {
            const big = SP[kind].r >= 16, n = kind === 'elephant' || kind === 'hippo' ? 1 + (Math.random() * 2 | 0) : big ? 2 + (Math.random() * 3 | 0) : kind === 'boar' || kind === 'warthog' ? 2 + (Math.random() * 3 | 0) : 3 + (Math.random() * 5 | 0);
            let made = 0; for (let i = 0; i < n * 3 && made < n; i++) { const a = Math.random() * 6.28, d = Math.random() * 90, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; if (free(x, y)) { animals.push(mkAnimal(kind, x, y, cx, cy)); made++; } }
            return made;
        };
        // starting hunt near every town centre: deer (or the land's main prey) and boar-like animals
        bases.forEach(([bx, by]) => {
            const prey = kinds.filter(k => !SP[k].fights && SP[k].food >= 250 && k !== 'giraffe' && k !== 'elephant').sort((a, b) => table[b] - table[a])[0] || 'deer';
            const brute = kinds.filter(k => SP[k].fights && SP[k].food < 800).sort((a, b) => table[b] - table[a])[0];
            for (let k = 0; k < 40; k++) { const a = Math.random() * 6.28, d = 520 + Math.random() * 260, x = bx + Math.cos(a) * d, y = by + Math.sin(a) * d; if (free(x, y)) { herd(prey, x, y); break; } }
            if (brute) for (let k = 0; k < 40; k++) { const a = Math.random() * 6.28, d = 650 + Math.random() * 350, x = bx + Math.cos(a) * d, y = by + Math.sin(a) * d; if (free(x, y)) { herd(brute, x, y); break; } }
            for (let k = 0; k < 40; k++) { const a = Math.random() * 6.28, d = 800 + Math.random() * 500, x = bx + Math.cos(a) * d, y = by + Math.sin(a) * d; if (free(x, y)) { herd(prey, x, y); break; } }
        });
        // the wide land: herds everywhere (plenty — these lands have hardly been hunted)
        const herds = Math.max(10, Math.min(70, Math.round(MAP_WIDTH * MAP_HEIGHT / 0.62e6)));
        for (let i = 0, tries = 0; i < herds && tries < herds * 12; tries++) { const x = 160 + Math.random() * (MAP_WIDTH - 320), y = 160 + Math.random() * (MAP_HEIGHT - 320); if (!free(x, y) || !farFromBase(x, y, 480)) continue; if (herd(pickKind(table), x, y)) i++; }
        window.__fauna54 = { region: reg, n: animals.length };
    }
    window.POPULATE54 = populate;
    const _ssb = startSkirmishBattle;
    startSkirmishBattle = function () {
        _ssb.apply(this, arguments);
        try { if (window.MP38 && MP38.role === 'guest') return; populate(); } catch (e) { console.warn('fauna54', e); }
    };
})();
