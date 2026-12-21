// ======================================================================
// v45.0 — shared helpers for the nine new campaigns (addon37a..37j)
// ======================================================================
(function () {
    const C = window.C37 = {};
    // painted-scene helpers
    C.crowd = (x, y, n, s, col) => ({ k: 'army', x, y, w: n, rows: 2, s: s || 1.1, shield: col || '#c9b27a' });
    C.riders = (x, y, n, col, dir, s) => ({ k: 'army', x, y, w: n, rows: 1, s: s || 1.1, col: col || '#3a2a1a', horse: true, dir: dir || 1 });
    // action helpers
    C.S = (type, owner, n, at, attack, extra) => ({ spawn: Object.assign({ type, owner, n, at }, attack ? { attack } : {}, extra || {}) });
    C.group = (list, owner, at, attack) => list.map(a => C.S(a[0], owner, a[1], at, attack));
    C.hero = (type, name, tag, hp, atk, at) => ({ spawn: { type, owner: 'player', n: 1, at: at || 'ptc', hpMul: hp || 3, atkMul: atk || 1.3, tag, name } });
    C.boss = (type, name, tag, hp, atk, owner, at) => ({ spawn: { type, owner: owner || 'enemy', n: 1, at: at || 'etc', hpMul: hp || 3, atkMul: atk || 1.3, tag, name } });
    // a timed attack wave: W('w1', 300, 'message or null', [spawn actions…])
    C.W = (id, secs, msg, list) => ({ id, when: { time: secs }, do: (msg ? [{ msg, tone: 'red' }] : []).concat(list) });
    // a wave that starts after an objective is done
    C.WA = (id, obj, secs, msg, list) => ({ id, when: { after: { obj, secs } }, do: (msg ? [{ msg, tone: 'red' }] : []).concat(list) });
    // a steady stream: n waves every `gap` seconds starting at `t0`; fn(i) returns the list of spawn actions
    C.stream = (pre, t0, gap, n, fn, first) => Array.from({ length: n }, (_, i) => C.W(pre + i, t0 + i * gap, i === 0 ? first : null, fn(i)));
    // simple coast / river noise used by the layouts
    C.noise = (a, s) => 0.014 * Math.sin(a * 13 + s) + 0.01 * Math.sin(a * 31 + s * 2);
    // register a campaign and put it on the world map (takes it off the "coming soon" list)
    C.reg = (camp, geo) => {
        registerCampaign(camp);
        try { window.GEO36.camp[camp.id] = geo; const t = camp.title; delete window.GEO36.soon[t]; window.CAMPAIGNS_SOON = (window.CAMPAIGNS_SOON || []).filter(s => s.title !== t); } catch (e) { console.warn('c37 reg', e); }
    };
})();
