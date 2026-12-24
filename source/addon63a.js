// =====================================================================
// 0.4.14 — "DEEPEN" layer for the story campaigns.
// Takes a mission and adds several STAGES to it: forward forts, hold-the-line, relief armies,
// fortified rings and keeps, enemy commanders, pressure waves and a choice or two.
// The original mission (map, briefing, hero, win rule) stays; its last objective now only opens
// after all the new stages are done.   Usage: DEEP63('mindaugas', { 0: {...spec}, 1: {...} })
// =====================================================================
(function () {
    const CAMPS = window.CAMPAIGNS33, C = window.C37; if (!CAMPS || !C) return;
    const S = C.S;
    // enemy rosters: a basic melee, b second melee, c ranged, d cavalry, e elite, f champion / boss body
    const R = {
        teutons: { a: 'militia', b: 'spearman', c: 'crossbowman', d: 'knight', e: 'teutonic_knight', f: 'teutonic_knight' },
        franks: { a: 'militia', b: 'spearman', c: 'crossbowman', d: 'knight', e: 'paladin', f: 'paladin' },
        byzantines: { a: 'spearman', b: 'militia', c: 'archer', d: 'cataphract', e: 'varangian', f: 'cataphract' },
        turks: { a: 'spearman', b: 'militia', c: 'archer', d: 'cavalry_archer', e: 'janissary', f: 'sipahi' },
        saracens: { a: 'spearman', b: 'militia', c: 'archer', d: 'camel_rider', e: 'mameluke', f: 'mameluke' },
        mongols: { a: 'spearman', b: 'militia', c: 'archer', d: 'cavalry_archer', e: 'keshik', f: 'mangudai' },
        cumans: { a: 'spearman', b: 'militia', c: 'archer', d: 'kipchak', e: 'cavalry_archer', f: 'kipchak' },
        slavs: { a: 'spearman', b: 'militia', c: 'archer', d: 'knight', e: 'druzhinnik', f: 'boyar' },
        lithuanians: { a: 'spearman', b: 'militia', c: 'archer', d: 'knight', e: 'leitis', f: 'knight' },
        vikings: { a: 'militia', b: 'axeman', c: 'archer', d: 'axeman', e: 'huskarl', f: 'berserk' },
        saxons: { a: 'militia', b: 'spearman', c: 'archer', d: 'knight', e: 'thegn', f: 'knight' },
        italians: { a: 'spearman', b: 'militia', c: 'crossbowman', d: 'knight', e: 'genoese_crossbowman', f: 'papal_crusader' },
        taino: { a: 'macana_warrior', b: 'skirmisher', c: 'kalinago_archer', d: 'macana_warrior', e: 'macana_warrior', f: 'macana_warrior' },
        georgians: { a: 'spearman', b: 'militia', c: 'archer', d: 'knight', e: 'cataphract', f: 'knight' },
        armenians: { a: 'spearman', b: 'militia', c: 'archer', d: 'knight', e: 'cataphract', f: 'knight' },
        chinese: { a: 'spearman', b: 'militia', c: 'chukonu', d: 'scout', e: 'fire_lancer', f: 'tiger_cavalry' },
        koreans: { a: 'spearman', b: 'militia', c: 'archer', d: 'scout', e: 'white_feather_guard', f: 'white_feather_guard' },
        japanese: { a: 'spearman', b: 'militia', c: 'archer', d: 'scout', e: 'samurai', f: 'samurai' }
    };
    const DEF = { a: 'spearman', b: 'militia', c: 'archer', d: 'knight', e: 'knight', f: 'knight' };
    const at = (fx, fy) => ({ fx, fy });
    const lp = (t, perp, dx, dy) => ({ lerp: ['ptc', 'etc'], t, perp: perp || 0, dx: dx || 0, dy: dy || 0 });
    const N = (x, k) => Math.max(1, Math.round(x * k));
    const mix = (r, k, kind) => ({
        line: [[r.a, N(5, k)], [r.b, N(4, k)], [r.c, N(5, k)]],
        raid: [[r.d, N(5, k)], [r.c, N(4, k)], [r.a, N(2, k)]],
        elite: [[r.e, N(4, k)], [r.d, N(3, k)], [r.c, N(3, k)]],
        siege: [[r.a, N(4, k)], [r.c, N(4, k)], ['battering_ram', N(1, Math.max(1, k * .8))]],
        horde: [[r.a, N(7, k)], [r.b, N(5, k)], [r.c, N(6, k)], [r.d, N(3, k)]]
    }[kind || 'line']);
    const amb = (types, n, at, r, id) => ({ ambush: { type: types, n, at, r: r || 380, owner: 'enemy', id, msg: false, lazy: 900 } });
    const total = l => l.reduce((a, b) => a + b[1], 0);
    const grp = (list, to, atk) => list.map(a => S(a[0], 'enemy', a[1], to, atk));
    const scene = (seed, tone) => ({ seed, tone: tone || 'day', ground: 'land', items: [{ k: 'hero', x: .5, y: .9, s: 2, cloak: '#4a3a2a' }, C.crowd(.2, .85, 10, 1.1), C.crowd(.8, .85, 10, 1.1)] });

    window.DEEP63 = function (campId, specs) {
        const CP = CAMPS[campId]; if (!CP) return;
        Object.keys(specs).forEach(mi => {
            const m = CP.missions[+mi], sp = specs[mi]; if (!m || !sp || m.deep63) return; m.deep63 = true;
            const civ = ((m.enemies || [])[0] || {}).civ, r = Object.assign({}, DEF, R[civ] || {}), k = sp.k || 1;
            const orig = (m.objectives || []).slice();
            const prepTypes = { army: 1, train: 1, age: 1, build: 1, resource: 1, found: 1, flag: 1, explore: 1, landed: 1 };
            const live = orig.map((o, i) => Object.assign({ _i: i, id: o.id || ('o' + i) }, o));
            const reqs = live.filter(o => !o.optional && !o.hidden);
            const pri = { destroyTCs: 9, reach: 8, killTag: 7, destroyTag: 6, hold: 5, destroyBuildings: 5, kills: 3, holdFor: 2, either: 2, survive: 1 };
            let fin = null; reqs.forEach(o => { if (prepTypes[o.type]) return; if (!fin || (pri[o.type] || 0) >= (pri[fin.type] || 0)) fin = o; });
            if (!fin) fin = reqs[reqs.length - 1];
            const prep = reqs.filter(o => prepTypes[o.type] && o !== fin); const lastPrep = fin.after || (prep.length ? prep[prep.length - 1].id : null);
            // harder: bigger kill counts, longer survival, stronger AI
            (m.objectives || []).forEach(o => { if (o.type === 'kills' && !o.optional) o.n = Math.round(o.n * (sp.kmul || 1.7)); if (o.type === 'survive') o.secs = Math.round(o.secs * (sp.extend || 1.5)); });
            const bump = { easiest: 'standard', standard: 'moderate', moderate: 'hard' };
            (m.enemies || []).forEach(e => { if (e.team === 1) return; if (sp.bump !== false && bump[e.diff]) e.diff = bump[e.diff]; });
            if (m.start && m.start.res && !m.noBase && sp.res !== false) Object.keys(m.start.res).forEach(q => m.start.res[q] = Math.round(m.start.res[q] * 1.25));
            // ---- compose the stages
            const objs = [], init = [], trigs = [], extra = (m.lose && typeof m.lose === 'object') ? m.lose : null;
            let prev = lastPrep, idx = 0; const AW = (id2, secs, msg, list) => prev ? C.WA(id2, prev, secs, msg, list) : C.W(id2, secs + 20, msg, list); const stageNames = [];
            (sp.stages || []).forEach(st => {
                const kind = st[0], text = st[1], o = st[2] || {}, id = 'd' + (++idx), tg = 'dx' + idx, tx = 'Stage ' + idx + ' — ' + text;
                const base = { id, text: tx, after: prev || undefined };
                const sk = o.k || k;
                let done = [];
                if (kind === 'forts' || kind === 'camp') {
                    const n = o.n || 4, t0 = o.t0 === undefined ? .3 : o.t0, t1 = o.t1 === undefined ? .6 : o.t1;
                    for (let i = 0; i < n; i++) {
                        const t = n > 1 ? t0 + (t1 - t0) * i / (n - 1) : t0, perp = (i % 2 ? 1 : -1) * (110 + 70 * (i % 3)), ar = lp(t, perp);
                        const typ = kind === 'camp' ? ['barracks', 'watch_tower', 'stable', 'watch_tower', 'archery_range'][i % 5] : (i % 3 === 2 ? 'outpost' : 'watch_tower');
                        init.push({ build: { type: typ, owner: 'enemy', at: ar, tag: tg, safe: true, lazy: 900, hpMul: o.hp || 1.3, garrison: [[r.c, N(2, sk)], [r.a, N(2, sk)]], guard: 280 } });
                    }
                    Object.assign(base, { type: 'destroyTag', tag: tg });
                    done = [{ msg: o.msg || (kind === 'camp' ? 'The camps burn — their commander throws everything he has at you!' : 'The forward line is broken — expect a sortie!'), tone: 'green' }].concat(grp(mix(r, sk * .9, 'raid'), 'etc', lp(.5)));
                } else if (kind === 'hold') {
                    const pos = o.where === 'ptc' ? 'ptc' : lp(o.t || .5), secs = o.secs || 150, nw = Math.max(3, Math.round(secs / 32));
                    Object.assign(base, { type: 'hold', at: pos, r: o.r || 280, secs });
                    for (let i = 0; i < nw; i++) {
                        const knd = ['line', 'raid', 'line', 'siege', 'horde'][i % 5];
                        trigs.push(AW(id + 'w' + i, 8 + i * 30, i === 0 ? (o.msg || 'They come at you in waves — do not give up the ground!') : null, grp(mix(r, sk * (1 + i * .12), knd), o.from === 'near' ? lp(.82) : 'etc', pos)));
                    }
                    done = [{ msg: 'The line holds. The enemy falls back — your reserves ride in.', tone: 'green' }].concat((sp.levy || []).map(a => S(a[0], 'player', a[1], pos)));
                } else if (kind === 'relief') {
                    const L = mix(r, sk * 1.5, o.mixk || 'horde'), nn = total(L) * ((o.mul) || 1);
                    Object.assign(base, { type: 'kills', rel: true, n: Math.round(nn * .7), required: true });
                    trigs.push(AW(id + 'a', 3, o.msg || 'A relief army has marched from the fortress — crush it in the open!', grp(L, 'etc', lp(.45))));
                    trigs.push(AW(id + 'b', 40, null, grp(mix(r, sk, 'elite'), 'etc', lp(.45))));
                    done = [{ msg: 'The relief army is destroyed. The road to the fortress lies open.', tone: 'green' }];
                } else if (kind === 'ring') {
                    const n = o.n || 6, rr = o.r || 330;
                    init.push({ build: { type: 'watch_tower', owner: 'enemy', at: 'etc', n, r: rr, tag: tg, safe: true, lazy: 900, hpMul: 1.4, garrison: [[r.c, N(2, sk)], [r.b, N(2, sk)]], guard: 320, rot: .3 } });
                    if (o.castle !== false) init.push({ build: { type: 'castle', owner: 'enemy', at: { from: 'etc', dx: 190, dy: -110 }, tag: tg, safe: true, lazy: 900, hpMul: 1.3, garrison: [[r.c, N(4, sk)], [r.e, N(3, sk)]], guard: 360 } });
                    if (o.wall !== false) init.push({ build: { type: 'palisade_wall', owner: 'enemy', at: 'etc', n: 16, r: rr + 80, hpMul: 1.2, rot: .1 } });
                    init.push(amb([r.e, r.b], N(8, sk), { from: 'etc', dx: 120, dy: 90 }, 420, tg + 'a'));
                    init.push(amb([r.c, r.a], N(8, sk), { from: 'etc', dx: -100, dy: 110 }, 420, tg + 'b'));
                    Object.assign(base, { type: 'destroyTag', tag: tg });
                    done = [{ msg: o.msg || 'The outer defences are broken. Only the heart of the stronghold is left!', tone: 'green' }].concat(grp(mix(r, sk, 'elite'), 'etc', 'ptc'));
                } else if (kind === 'boss') {
                    const nm = o.name || 'The enemy commander';
                    init.push({ spawn: { type: o.type || r.f, owner: 'enemy', n: 1, at: { from: 'etc', dx: 60, dy: 40 }, hpMul: o.hp || 6, atkMul: o.atk || 1.6, tag: tg, name: nm } });
                    init.push(amb([r.e], N(5, sk), { from: 'etc', dx: 40, dy: 70 }, 420, tg + 'g'));
                    Object.assign(base, { type: 'killTag', tag: tg });
                    done = [{ msg: nm + ' has fallen! The enemy host loses heart.', tone: 'green' }];
                    trigs.push(AW(id + 'g', 20, nm + ' calls up his household guard!', grp(mix(r, sk, 'elite'), 'etc', 'ptc')));
                } else if (kind === 'survive') {
                    const secs = o.secs || 150, nw = Math.max(3, Math.round(secs / 30));
                    Object.assign(base, prev ? { type: 'holdFor', secs, after: prev } : { type: 'survive', secs: secs + 20 });
                    for (let i = 0; i < nw; i++) trigs.push(AW(id + 'v' + i, 5 + i * 28, i === 0 ? (o.msg || 'A new enemy host is on the march — stay alive!') : null, grp(mix(r, sk * (1 + i * .1), ['raid', 'line', 'elite', 'siege'][i % 4]), 'etc', 'ptc')));
                    done = [{ msg: 'The attack is spent.', tone: 'green' }];
                }
                // optional choice after the stage
                if (o.choice) {
                    const ch = o.choice;
                    done.push({ dialog: { kick: 'Decision', title: ch.title, scene: scene(2300 + idx * 17, ch.tone), text: ch.text, choices: [
                        { text: ch.a, note: 'Reinforcements for you, a fresh enemy wave.', do: (sp.levy || []).map(a => S(a[0], 'player', a[1], lp(.15))).concat(grp(mix(r, sk, 'line'), 'etc', 'ptc')) },
                        { text: ch.b, note: 'No reinforcements, but the enemy has no time to prepare.', set: { rush: true }, do: [{ msg: 'You press on at once.', tone: 'green' }] }] } });
                }
                if (m.noBase && sp.levy && kind !== 'hold') done.push({ msg: 'Stragglers and a small reserve join your banner.', tone: 'green' }, ...sp.levy.slice(0, 2).map(a => S(a[0], 'player', Math.ceil(a[1] / 2), lp(.1))));
                base.then = done; objs.push(base); prev = id; stageNames.push(text);
            });
            // the original final objective opens once every new stage is done
            if (prev) { const fo = (m.objectives || []).find((o, i) => (o.id || ('o' + i)) === fin.id); if (fo) { fo.id = fin.id; fo.after = prev; if (!/^Final/.test(fo.text || '')) fo.text = 'Final — ' + (fo.text || 'Finish the job'); } }
            m.objectives = (m.objectives || []).concat(objs);
            if (sp.bonus) m.objectives.push({ text: 'Optional: ' + sp.bonus[0], type: 'kills', n: sp.bonus[1], optional: true });
            // pressure: constant waves
            if (sp.pressure) { const p = sp.pressure; C.stream('dp', p.t0 || 240, p.gap || 150, p.n || 6, i => grp(mix(r, k * (1 + i * .15), ['raid', 'line', 'elite', 'horde'][i % 4]), 'etc', 'ptc'), p.msg || 'The enemy sends another army against you!').forEach(t => trigs.push(t)); }
            if (sp.boostAlly) init.push({ boost: { owner: 'ally', type: 'town_center', mul: sp.boostAlly } });
            // original-mission levy so noBase armies are not starved
            m.triggers = (m.triggers || []).concat([{ id: 'deep_init', when: { time: 1 }, do: init }]).concat(trigs);
            if (m.lose && typeof m.lose === 'object' && m.lose.time) m.lose.time = Math.round(m.lose.time * (sp.tmul || 1.8));
            if (sp.timer) { m.lose = Object.assign({}, m.lose && typeof m.lose === 'object' ? m.lose : {}, { time: sp.timer, timeText: sp.timerText || 'You ran out of time.' }); }
            // brief the player
            if (stageNames.length && Array.isArray(m.briefing)) m.briefing = m.briefing.concat(['This will be a long fight. Expect ' + stageNames.length + ' stages: ' + stageNames.map(s => s.replace(/\.$/, '')).join(' → ') + '.']);
            if (sp.hint) m.hint = sp.hint;
        });
    };
})();
