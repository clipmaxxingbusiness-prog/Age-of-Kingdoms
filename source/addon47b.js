// v47b — new map generator: every map type has its own shape (not "a river + mountain walls + a colour"),
//        mountains are optional (lobby setting), and the land holds a lot more berries, stone and gold.
(function () {
    'use strict';
    const X = window.MAPX33, M = window.MAP29;
    if (!X || !M || typeof skirmishConfig === 'undefined') { console.warn('v47b: needs MAPX33 + MAP29'); return; }
    const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    // ------------------------------------------------------------------ the map list
    // mt = default mountains (0 none, 1 few, 2 many);  food/gold/stone = how generous the land is (1 = normal)
    const TYPES = {
        river:    { label: 'River Valley (Europe)',           reg: 'eu', pal: 'euro',   rock: 'grey',   wood: 1,    deer: 1,   hills: 12, mt: 0, food: 1,   gold: 1,   stone: 1,   toast: 'River Valley: a winding river with fords between you and the enemy.' },
        lake:     { label: 'Lake Country (Europe)',           reg: 'eu', pal: 'euro',   rock: 'grey',   wood: 1,    deer: 1,   hills: 10, mt: 0, food: 1.1, gold: 1,   stone: 1,   toast: 'Lake Country: a big lake in the middle. Build a Dock, fish, and fight on the water!' },
        plains:   { label: 'Heartland Plains (Europe)',       reg: 'eu', pal: 'euro',   rock: 'grey',   wood: 1,    deer: 1.3, hills: 22, mt: 0, food: 1.2, gold: 1,   stone: 1,   toast: 'Heartland: open rolling farmland, orchards and groves. Wide-open fighting.' },
        mountain: { label: 'Highlands (Europe, mountains)',   reg: 'eu', pal: 'alpine', rock: 'alpine', wood: 1.1,  deer: 1,   hills: 12, mt: 2, food: 1,   gold: 1.1, stone: 1.2, toast: 'Highlands: a green basin ringed by mountains. Watch the passes!' },
        coast:    { label: 'Mediterranean Coast',             reg: 'eu', pal: 'med',    rock: 'lime',   wood: 0.8,  deer: 0.8, hills: 14, mt: 0, food: 1.1, gold: 1,   stone: 1.2, toast: 'Coast: a sea along one side with beaches and bays. Docks and ships are open to you.' },
        oasis:    { label: 'Oasis (Africa, desert)',          reg: 'af', pal: 'oasis',  rock: 'sand',   wood: 1,    deer: 1,   hills: 4,  mt: 0, food: 0.9, gold: 1.1, stone: 1.3, toast: 'Oasis: desert with water holes. Dunes, not mountains.' },
        steppe:   { label: 'Steppe (Asia, open plains)',      reg: 'as', pal: 'steppe', rock: 'dry',    wood: 0.28, deer: 2.2, hills: 28, mt: 0, food: 1,   gold: 1,   stone: 1,   toast: 'Steppe: wide open grassland, few trees, lots of game. Horse country!' },
        snow:     { label: 'Snowlands (north)',               reg: 'eu', pal: 'snow',   rock: 'ice',    wood: 0.7,  deer: 1,   hills: 12, mt: 1, food: 1,   gold: 1,   stone: 1.1, toast: 'Snowlands: frozen lakes, pine groves and ice ridges.' },
        jungle:   { label: 'Jungle (south-east Asia)',        reg: 'as', pal: 'jungle', rock: 'mossy',  wood: 1,    deer: 0.8, hills: 14, mt: 0, food: 1.8, gold: 1,   stone: 0.9, toast: 'Jungle: thickets with winding trails, swamps and streams. Fruit is everywhere; open ground is not.' },
        deccan:   { label: 'Deccan Plateau (India)',          reg: 'as', pal: 'deccan', rock: 'red',    wood: 0.5,  deer: 1.2, hills: 14, mt: 1, food: 1,   gold: 1.1, stone: 1.1, toast: 'Deccan Plateau: red earth, a dry riverbed and flat-topped mesas.' },
        savanna:  { label: 'Savanna (Africa, grassland)',    reg: 'af', like: 'steppe', pal: 'savanna',  rock: 'dry',    wood: 0.5,  deer: 1.8, hills: 16, mt: 0, food: 1.1, gold: 1.1, stone: 1,   toast: 'Savanna: golden grassland with scattered trees and plenty of game.' },
        amazon:   { label: 'Rainforest (South America)',     reg: 'sa', like: 'jungle', pal: 'amazon',   rock: 'mossy',  wood: 1.2,  deer: 0.9, hills: 14, mt: 0, food: 1.4, gold: 1,   stone: 0.9, toast: 'Rainforest: thick green jungle along slow rivers.' },
        nile:     { label: 'Nile Valley (Africa, great river)', reg: 'af', like: 'river', pal: 'nile', rock: 'sand', wood: 0.4, deer: 1.2, hills: 8, mt: 0, food: 1.3, gold: 1.1, stone: 1.2, toast: 'Nile Valley: a great river winding through the desert. Farm its green banks and fight over the crossings.' },
        woodland: { label: 'Eastern Woodlands (North America)', reg: 'na', like: 'plains', pal: 'woodland', rock: 'grey', wood: 1.5,  deer: 1.4, hills: 12, mt: 0, food: 1.1, gold: 1,   stone: 1,   toast: 'Eastern Woodlands: deep forests, lakes and streams.' },
    };
    const ORDER = ['river', 'lake', 'plains', 'mountain', 'coast', 'oasis', 'steppe', 'snow', 'jungle', 'deccan', 'savanna', 'amazon', 'woodland', 'nile'];
    for (const k of Object.keys(M.TYPES)) delete M.TYPES[k];
    for (const k of ORDER) M.TYPES[k] = Object.assign({ rng: {}, ponds: 0, river: false }, TYPES[k]);
    M.ORDER.length = 0; ORDER.forEach(k => M.ORDER.push(k));
    skirmishConfig.mountains47 = skirmishConfig.mountains47 || 'auto';

    // ------------------------------------------------------------------ lobby: map list + mountains
    function lobby() {
        const sel = document.getElementById('select-map-type'); if (!sel) return;
        const keep = (skirmishConfig.mapChoice29 && (TYPES[skirmishConfig.mapChoice29] || skirmishConfig.mapChoice29 === 'random')) ? skirmishConfig.mapChoice29 : 'river';
        sel.innerHTML = ORDER.map(k => `<option value="${k}">${TYPES[k].label}</option>`).join('') + '<option value="random">Random map</option>';
        sel.value = keep; skirmishConfig.mapChoice29 = sel.value;
        if (!document.getElementById('select-mount47')) {
            const box = sel.closest('div') || sel.parentElement, wrap = document.createElement('div');
            wrap.style.cssText = 'margin-top:8px'; wrap.innerHTML = '<label style="display:block;font-size:12px;opacity:.85;margin-bottom:3px">Mountains</label>' + sel.outerHTML.replace('select-map-type', 'select-mount47');
            box.parentElement.insertBefore(wrap, box.nextSibling);
            const ms = wrap.querySelector('select'); ms.id = 'select-mount47'; ms.removeAttribute('name');
            ms.innerHTML = '<option value="auto">Map default</option><option value="none">None</option><option value="few">A few</option><option value="many">Many</option>';
            ms.value = skirmishConfig.mountains47; ms.addEventListener('change', () => { skirmishConfig.mountains47 = ms.value; });
        }
    }
    try { lobby(); } catch (e) { console.warn('v47b lobby', e); }

    // ------------------------------------------------------------------ layout generator
    function oriFor(type) { return Math.floor(Math.random() * 8); }
    function frame(ori) {
        const sw = ori & 1, fu = ori & 2, fv = ori & 4;
        return (u, v) => { const a = fu ? 1 - u : u, b = fv ? 1 - v : v; return sw ? [b, a] : [a, b]; };
    }
    function spawns(n, ori) {
        const T = frame(ori), out = {}, ids = ['player']; for (let i = 1; i < n; i++) ids.push('bot_' + i);
        if (n <= 2) { const dv = pick([0, 0.2, -0.2]); out.player = T(0.14, 0.5 + dv); if (n > 1) out.bot_1 = T(0.86, 0.5 - dv); }
        else {
            const a0 = rnd(0, 6.283), rx = n <= 4 ? 0.34 : 0.37;
            ids.forEach((id, i) => { const a = a0 + i * 6.2832 / n; out[id] = [clamp(0.5 + Math.cos(a) * rx, 0.12, 0.88), clamp(0.5 + Math.sin(a) * rx, 0.12, 0.88)]; });
        }
        return out;
    }

    function mountains(g, lev, T, big) {
        if (!lev) return;
        const C = g.C, s = Math.max(0.7, C / 90), edge = lev >= 2 ? [7, 7, 6, 6] : [3.2, 3.2, 2.6, 2.6];
        const th = { n: edge[0] * s * (big ? 1.2 : 1), s: edge[1] * s * (big ? 1.2 : 1), w: edge[2] * s, e: edge[3] * s };
        const gaps = []; for (const side of ['n', 's', 'w', 'e']) { const k = lev >= 2 ? 2 : 1 + (Math.random() < 0.5 ? 1 : 0); for (let i = 0; i < k; i++) gaps.push([side, 0.2 + (i + Math.random() * 0.6) * 0.6 / k, rnd(0.13, 0.2)]); }
        if (lev === 1) { for (const side of ['n', 's', 'w', 'e']) if (Math.random() < 0.45) th[side] = 0; }
        g.edgeWalls(th, 'cliff', gaps);
        const n = lev >= 2 ? 5 : 3;
        for (let i = 0; i < n; i++) { const p = [rnd(0.28, 0.72), rnd(0.2, 0.8)]; g.blob(p[0], p[1], rnd(3, 5.5) * s, rnd(3, 6) * s, 'cliff', { wob: 0.35, seed: 3 + i }); }
    }

    const GEN = {
        river(g, o) {
            const s = o.s, amp = rnd(0.05, 0.1), ph = rnd(0, 6.28), k = rnd(1.4, 2.4), w = 3.2 * Math.sqrt(s), pts = [], U = t => 0.5 + amp * Math.sin(t * k * 6.2832 + ph);
            for (let i = 0; i <= 28; i++) pts.push([U(i / 28), i / 28]);
            o.bnd(pts, w, 'water', { wob: 1 });
            const nf = Math.max(3, Math.round(g.R / 20));
            for (let i = 0; i < nf; i++) { const t = clamp((i + 0.5) / nf + rnd(-0.03, 0.03), 0.03, 0.97); o.frd(U(t), t, w + 3, 4); }
            if (Math.random() < 0.8) { const side = pick([-1, 1]), t0 = pick([rnd(0.12, 0.3), rnd(0.7, 0.88)]), u0 = U(t0); const tr = []; for (let i = 0; i <= 8; i++) { const q = i / 8; tr.push([u0 + side * 0.26 * q, t0 + (Math.random() < .5 ? 1 : -1) * 0 + 0.07 * Math.sin(q * 5 + ph) * q]); } o.bnd(tr, 1.6 * Math.sqrt(s), 'water', { wob: .6 }); }
            for (let i = 0; i < 2; i++) { const t = rnd(0.1, 0.9), side = pick([-1, 1]); o.blb(U(t) + side * rnd(0.15, 0.25), t, rnd(2.6, 4) * s, rnd(2, 3.4) * s, 'water'); }
            g.shore(1, 'sand');
            for (let i = 0; i < 6; i++) o.hil(rnd(0.1, 0.9), rnd(0.05, 0.95), rnd(5, 9) * s, rnd(0.5, 0.9));
        },
        lake(g, o) {   // the big lake is carved by the game itself; here: coves, rolling hills, no walls
            const s = o.s; for (let i = 0; i < 8; i++) o.hil(rnd(0.08, 0.92), rnd(0.05, 0.95), rnd(5, 9) * s, rnd(0.5, 0.9));
            for (let i = 0; i < 2; i++) o.blb(rnd(0.3, 0.7), pick([rnd(0.04, 0.12), rnd(0.88, 0.96)]), rnd(2.5, 4) * s, rnd(1.8, 2.6) * s, 'water');
            g.shore(1, 'sand');
        },
        plains(g, o) {
            const s = o.s; for (let i = 0; i < 16; i++) o.hil(rnd(0.05, 0.95), rnd(0.05, 0.95), rnd(7, 13) * s, rnd(0.35, 0.8));
            for (let i = 0; i < 2; i++) { const p = [rnd(0.3, 0.7), rnd(0.2, 0.8)]; o.blb(p[0], p[1], rnd(2.6, 4.2) * s, rnd(2, 3.2) * s, 'water'); }
            const t0 = rnd(0.2, 0.8), pts = []; for (let i = 0; i <= 10; i++) pts.push([0.5 + 0.09 * Math.sin(i * .7 + t0 * 9), 0.2 + i * 0.06]); // a brook, mostly ford
            o.bnd(pts, 1.4, 'water', { wob: .5 }); for (let i = 2; i < 10; i += 4) o.frd(0.5 + 0.09 * Math.sin(i * .7 + t0 * 9), 0.2 + i * 0.06, 3.5, 3.5);
            g.shore(1, 'sand');
        },
        mountain(g, o) {
            const s = o.s; for (let i = 0; i < 9; i++) o.hil(rnd(0.1, 0.9), rnd(0.08, 0.92), rnd(5, 9) * s, rnd(0.5, 0.95));
            for (let i = 0; i < 3; i++) o.blb(rnd(0.3, 0.7), rnd(0.25, 0.75), rnd(2.6, 4) * s, rnd(2, 3.4) * s, 'water');
            g.shore(1, 'sand');
        },
        coast(g, o) {   // sea along one side with bays, headlands, and islands; a short river reaches it
            const s = o.s, side = o.coastSide, base = 0.84 - rnd(0, 0.04), ph = rnd(0, 6.28);
            const Tc = o.T, edge = t => base + 0.03 * Math.sin(t * 9 + ph) + 0.02 * Math.sin(t * 23 + ph * 2) + 0.05 * Math.exp(-Math.pow((t - o.bay) / 0.09, 2));
            g.where((fx, fy) => { const p = o.invCoast(fx, fy); return p[1] > edge(p[0]); }, 'water');
            for (let i = 0; i < 3; i++) { const u = rnd(0.12, 0.88), v = rnd(0.9, 0.97); o.blbRaw(u, v, rnd(1.5, 3) * s, rnd(1, 1.8) * s, 'dirt'); }
            g.shore(2, 'sand');
            const ru = rnd(0.35, 0.65), pts = []; for (let i = 0; i <= 8; i++) pts.push([ru + 0.04 * Math.sin(i + ph), 0.84 - i * 0.1]); o.bndRaw(pts, 1.8, 'water', { wob: .5 });
            for (let i = 1; i < 8; i += 2) o.frdRaw(ru + 0.04 * Math.sin(i + ph), 0.84 - i * 0.1, 4, 4);
            g.shore(1, 'sand');
            for (let i = 0; i < 10; i++) o.hil(rnd(0.06, 0.94), rnd(0.05, 0.8), rnd(5, 9) * s, rnd(0.5, 0.9));
        },
        oasis(g, o) {   // the game carves the water holes; dunes + a few rocks
            const s = o.s; for (let i = 0; i < 14; i++) o.hil(rnd(0.05, 0.95), rnd(0.05, 0.95), rnd(5, 10) * s, rnd(0.45, 0.9));
            if (Math.random() < 0.6) { const p = [rnd(0.3, 0.7), rnd(0.2, 0.8)]; o.blb(p[0], p[1], 1.6 * s, 1.2 * s, 'cliff', { wob: .4 }); }
        },
        steppe(g, o) {
            const s = o.s; for (let i = 0; i < 22; i++) o.hil(rnd(0.04, 0.96), rnd(0.04, 0.96), rnd(8, 15) * s, rnd(0.3, 0.8));
            const t0 = rnd(0, 6), pts = []; for (let i = 0; i <= 14; i++) pts.push([0.5 + 0.18 * Math.sin(i * .45 + t0), i / 14]);
            o.bnd(pts, 1.3, 'water', { wob: .6 }); for (let i = 2; i < 14; i += 4) o.frd(0.5 + 0.18 * Math.sin(i * .45 + t0), i / 14, 3.5, 3.5);
            for (let i = 0; i < 3; i++) o.blb(rnd(0.25, 0.75), rnd(0.1, 0.9), rnd(1.8, 3) * s, rnd(1.4, 2.2) * s, 'water');
            g.shore(1, 'sand');
        },
        snow(g, o) {   // frozen lakes, ice ridges
            const s = o.s, n = 3 + (Math.random() < 0.5 ? 1 : 0);
            for (let i = 0; i < n; i++) o.blb(rnd(0.28, 0.72), (i + 0.5) / n * 0.8 + 0.1, rnd(3.5, 6.5) * s, rnd(3, 5) * s, 'water', { wob: .3, seed: 7 + i });
            o.blb(0.5, 0.5, 5 * s, 5 * s, 'water', { wob: .3 }); g.shore(1, 'sand');
            for (let i = 0; i < 12; i++) o.hil(rnd(0.05, 0.95), rnd(0.05, 0.95), rnd(5, 10) * s, rnd(0.4, 0.9));
            o.ford(0.5, 0.5, 4, 4);
        },
        jungle(g, o) {   // winding streams, swamps; the thickets are planted afterwards
            const s = o.s, ph = rnd(0, 6.28);
            const stream = (u0, a, k) => { const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push([u0 + a * Math.sin(t * k * 6.2832 + ph + u0 * 9), t]); } o.bnd(pts, 2.4 * Math.sqrt(s), 'water', { wob: 1.4 }); for (let i = 0; i < Math.max(3, Math.round(g.R / 20)); i++) { const t = (i + 0.5) / Math.max(3, Math.round(g.R / 20)); o.frd(u0 + a * Math.sin(t * k * 6.2832 + ph + u0 * 9), t, 5.5, 5); } };
            stream(rnd(0.3, 0.42), rnd(0.04, 0.08), rnd(1.2, 2)); if (Math.random() < 0.75) stream(rnd(0.6, 0.72), rnd(0.04, 0.08), rnd(1.2, 2));
            for (let i = 0; i < 5; i++) { const q = [rnd(0.18, 0.82), rnd(0.08, 0.92)]; o.blb(q[0], q[1], rnd(2, 3.8) * s, rnd(1.6, 3) * s, 'water', { wob: .5 }); }
            g.shore(1, 'dirt');   // mud around the swamps
            for (let i = 0; i < 16; i++) o.hil(rnd(0.05, 0.95), rnd(0.05, 0.95), rnd(4, 8) * s, rnd(0.5, 0.95));
        },
        deccan(g, o) {   // a wide dry riverbed with a thin stream, and flat-topped mesas
            const s = o.s, ph = rnd(0, 6.28), pts = [], U = t => 0.5 + 0.07 * Math.sin(t * 8 + ph);
            for (let i = 0; i <= 26; i++) pts.push([U(i / 26), i / 26]);
            o.bnd(pts, 7 * Math.sqrt(s), 'dirt', { wob: 1.6 }); o.bnd(pts, 1.8, 'water', { wob: .6 });
            for (let i = 0; i < Math.max(4, Math.round(g.R / 14)); i++) { const t = (i + .5) / Math.max(4, Math.round(g.R / 14)); o.frd(U(t), t, 5, 4); }
            for (let i = 0; i < 12; i++) o.hil(rnd(0.05, 0.95), rnd(0.05, 0.95), rnd(5, 10) * s, rnd(0.45, 0.9));
            g.shore(1, 'sand');
        }
    };

    function layout(type, n) {
        const ori = oriFor(type), T = frame(ori), P = TYPES[type], sp = spawns(n, ori);
        const mode = skirmishConfig.mountains47 || 'auto', lev = mode === 'auto' ? P.mt : ({ none: 0, few: 1, many: 2 })[mode];
        const COAST = {};
        if (type === 'coast') {   // the sea lies on one chosen side; every start is pulled to the land half
            COAST.cs = pick(['n', 's', 'w', 'e']); COAST.bay = rnd(0.25, 0.75);
            for (const id of Object.keys(sp)) {
                const q = sp[id], cs = COAST.cs, depth = cs === 's' ? q[1] : cs === 'n' ? 1 - q[1] : cs === 'w' ? 1 - q[0] : q[0];
                if (depth > 0.58) { const d = 0.58 - depth; if (cs === 's') q[1] += d; else if (cs === 'n') q[1] -= d; else if (cs === 'w') q[0] -= d; else q[0] += d; }
            }
        }
        return {
            params: { label: P.label, pal: P.pal, rock: P.rock, rng: {}, hills: 0, ponds: 0, river: false, wood: P.wood, deer: P.deer },
            spawn: sp, forests: [], type47: type,
            paint(g) {
                const sw = ori & 1, s = Math.max(0.7, g.C / 90);
                const o = {
                    s, T, ori,
                    bnd: (pts, w, ty, op) => g.band(pts.map(p => T(p[0], p[1])), w, ty, op),
                    blb: (u, v, a, b, ty, op) => { const p = T(u, v); g.blob(p[0], p[1], sw ? b : a, sw ? a : b, ty, op); },
                    hil: (u, v, r, h) => { const p = T(u, v); g.hill(p[0], p[1], r, h); },
                    frd: (u, v, w, h) => { const p = T(u, v); g.ford(p[0], p[1], sw ? h : w, sw ? w : h); },
                    ford: (u, v, w, h) => { const p = T(u, v); g.ford(p[0], p[1], w, h); }
                };
                if (type === 'coast') {
                    const cs = COAST.cs; o.coastSide = cs; o.bay = COAST.bay;
                    const toRaw = (a, b) => cs === 's' ? [a, b] : cs === 'n' ? [a, 1 - b] : cs === 'w' ? [1 - b, a] : [b, a];     // (along, depth) -> (fx,fy)
                    o.invCoast = (fx, fy) => cs === 's' ? [fx, fy] : cs === 'n' ? [fx, 1 - fy] : cs === 'w' ? [fy, 1 - fx] : [fy, fx];
                    o.bndRaw = (pts, w, ty, op) => g.band(pts.map(p => toRaw(p[0], p[1])), w, ty, op);
                    o.blbRaw = (u, v, a, b, ty, op) => { const p = toRaw(u, v), h = cs === 'w' || cs === 'e'; g.blob(p[0], p[1], h ? b : a, h ? a : b, ty, op); };
                    o.frdRaw = (u, v, w, h) => { const p = toRaw(u, v), hz = cs === 'w' || cs === 'e'; g.ford(p[0], p[1], hz ? h : w, hz ? w : h); };
                }
                (GEN[type] || GEN[(TYPES[type] || {}).like || 'plains'])(g, o);
                mountains(g, lev, T, type === 'mountain');
            }
        };
    }

    // ------------------------------------------------------------------ hook into the game start
    const _ssb = startSkirmishBattle;
    startSkirmishBattle = function () {
        let restore = null;
        try {
            if (!X.pending) {
                if (skirmishConfig.mapChoice29 === 'random' || !TYPES[skirmishConfig.mapChoice29 || skirmishConfig.mapType]) {
                    if (skirmishConfig.mapChoice29 === 'random') { skirmishConfig.mapType = pick(ORDER); restore = 'random'; skirmishConfig.mapChoice29 = skirmishConfig.mapType; }
                    else if (!TYPES[skirmishConfig.mapType]) skirmishConfig.mapType = 'river';
                }
                const type = TYPES[skirmishConfig.mapChoice29] ? skirmishConfig.mapChoice29 : (TYPES[skirmishConfig.mapType] ? skirmishConfig.mapType : 'river');
                skirmishConfig.mapChoice29 = type; skirmishConfig.mapType = type;
                const n = 1 + (skirmishConfig.bots ? skirmishConfig.bots.length : 1);
                X.pending = layout(type, n);
            }
        } catch (e) { console.warn('v47b layout', e); X.pending = null; }
        try { return _ssb.apply(this, arguments); } finally { if (restore) skirmishConfig.mapChoice29 = restore; }
    };

    // ------------------------------------------------------------------ resources: more berries, stone and gold; jungle thickets
    function placer() {
        const free = (x, y, rad, kind) => {
            if (x < 90 || y < 90 || x > MAP_WIDTH - 90 || y > MAP_HEIGHT - 90) return false;
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const c = Math.floor((x + dx * (rad + 14)) / TILE_SIZE), r = Math.floor((y + dy * (rad + 14)) / TILE_SIZE); if (r < 0 || c < 0 || r >= MAP_ROWS || c >= MAP_COLS || mapGrid[r][c] !== TERRAIN.GRASS) return false; }
            for (const o of resourcesList) if (Math.hypot(o.x - x, o.y - y) < (o.radius + rad) * (o.type === kind ? 0.95 : 1.35)) return false;
            for (const b of buildings) if (Math.hypot(b.x - x, b.y - y) < b.size * 0.8 + rad + 26) return false;
            return true;
        };
        return function cluster(type, x, y, n, amount, rad) {
            let k = 0;
            for (let t = 0; t < n * 40 && k < n; t++) {
                const a = Math.random() * 6.283, d = k ? (rad + 6) * (1 + Math.random() * 1.1 * Math.sqrt(k)) : 0, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
                if (free(px, py, rad, type)) { resourcesList.push({ id: nextEntityId++, type, x: px, y: py, amount, maxAmount: amount, radius: rad, variant: k % 2 }); k++; }
            }
            return k;
        };
    }
    function moreResources(P, L) {
        const cluster = placer(), sizeDef = MAP_SIZE_DEFS[skirmishConfig.mapSize] || MAP_SIZE_DEFS.small, rm = sizeDef.resMult;
        const tcs = buildings.filter(b => b.type === 'town_center');
        const spots = (n, minTC) => { for (let t = 0; t < 60; t++) { const x = rnd(140, MAP_WIDTH - 140), y = rnd(140, MAP_HEIGHT - 140); if (tcs.every(b => Math.hypot(b.x - x, b.y - y) > minTC)) return [x, y]; } return null; };
        // around every town centre: a third berry patch, a second gold and a second stone vein
        for (const tc of tcs) {
            const a0 = rnd(0, 6.283);
            [['food', 6, 200, 15, 235], ['gold', 5, 500, 17, 285], ['stone', 4, 400, 17, 265], ['food', 5, 200, 15, 310]].forEach(([ty, n, amt, rad, dist], i) => {
                for (let k = 0; k < 14; k++) { const a = a0 + i * 1.57 + rnd(-0.5, 0.5), got = cluster(ty, tc.x + Math.cos(a) * (dist + k * 14), tc.y + Math.sin(a) * (dist + k * 14), n, amt, rad); if (got >= Math.min(4, n)) break; }
            });
        }
        // across the land
        const plan = [['food', Math.round((2 + rm * 1.5) * P.food), 7, 11, 200, 15], ['gold', Math.round((1 + rm * 1.3) * P.gold), 6, 9, 500, 17], ['stone', Math.round((1 + rm * 1.3) * P.stone), 5, 8, 400, 17]];
        for (const [ty, cnt, lo, hi, amt, rad] of plan) for (let i = 0; i < cnt; i++) { const p = spots(1, 300); if (!p) break; for (let t = 0; t < 30; t++) { const q = [rnd(140, MAP_WIDTH - 140), rnd(140, MAP_HEIGHT - 140)]; if (cluster(ty, q[0], q[1], lo + Math.floor(Math.random() * (hi - lo + 1)), amt, rad) >= Math.min(lo, 4)) break; } }
        // contested ground: a rich mine in the middle between the first two players
        if (tcs.length >= 2) { const m = [(tcs[0].x + tcs[1].x) / 2, (tcs[0].y + tcs[1].y) / 2]; for (const [ty, n, amt, rad] of [['gold', 7, 600, 17], ['stone', 5, 450, 17], ['food', 8, 220, 15]]) for (let k = 0; k < 20; k++) { if (cluster(ty, m[0] + rnd(-190, 190), m[1] + rnd(-190, 190), n, amt, rad) >= 4) break; } }
    }
    function thickets(P, L) {   // jungle: dense walls of trees that leave winding trails
        const cluster = placer(), rm = (MAP_SIZE_DEFS[skirmishConfig.mapSize] || MAP_SIZE_DEFS.small).resMult;
        const n = Math.round(9 * rm + 4);
        for (let i = 0; i < n; i++) for (let t = 0; t < 20; t++) {
            const x = rnd(140, MAP_WIDTH - 140), y = rnd(140, MAP_HEIGHT - 140), ang = rnd(0, 3.14), len = rnd(180, 420), cnt = 4 + Math.floor(len / 22);
            let k = 0; for (let j = 0; j < cnt; j++) { const d = (j / cnt - 0.5) * len, wig = Math.sin(j * 0.7 + i) * 26; k += cluster('wood', x + Math.cos(ang) * d - Math.sin(ang) * wig, y + Math.sin(ang) * d + Math.cos(ang) * wig, 3, 150, 16); }
            if (k >= 6) break;
        }
    }
    const _ig = initGame;
    initGame = function () {
        _ig();
        try {
            const L = X.active; if (!L || !L.type47) return;
            const P = TYPES[L.type47]; moreResources(P, L);
            if (L.type47 === 'jungle' || L.type47 === 'amazon') thickets(P, L);
            if (typeof navRebuild === 'function' && nav) navRebuild();
        } catch (e) { console.warn('v47b resources', e); }
    };
    window.MAP47 = { TYPES, ORDER, layout };
    console.log('v47b maps ok');
})();
