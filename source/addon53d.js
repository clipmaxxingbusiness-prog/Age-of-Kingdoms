// ======================================================================
// Beta 0.3.0 — Grand Campaign, part D: the bridge from the map to a real-time battle and back.
//   Squads from the map become real soldiers; whoever survives goes back to the map.
// ======================================================================
(function () {
    'use strict';
    const C = window.CAMP52; if (!C) return;
    const RES = 'eaw_res52', DESC = 'eaw_batt52';
    let B = null;                                    // the battle in progress
    window.BATTLE52 = null;
    const $ = id => document.getElementById(id);
    const ok = t => (typeof UNIT_DEFS !== 'undefined' && UNIT_DEFS[t]) ? t : 'militia';

    const style = document.createElement('style');
    style.textContent = `#bt52{position:fixed;left:50%;top:58px;transform:translateX(-50%);z-index:40;display:none;align-items:center;gap:14px;padding:6px 14px;background:linear-gradient(180deg,rgba(42,29,14,.94),rgba(20,13,6,.94));border:1px solid #c99a3b;border-radius:4px;color:#f1e2bd;font:600 14px 'IM Fell English',Georgia,serif;box-shadow:0 4px 14px rgba(0,0,0,.6)}
#bt52.on{display:flex}#bt52 b{color:#ffe08a}#bt52 .f{width:44px;height:30px}#bt52 .f svg{width:100%;height:100%;display:block}
#bt52 .wd{padding:4px 12px;border:1px solid #c99a3b;border-radius:3px;background:#4a2418;color:#ffd9b0;cursor:pointer;font:700 12px 'IM Fell English SC',Georgia,serif;letter-spacing:.12em;text-transform:uppercase}
#bt52 .wd:hover{background:#7a2c1c}
#br52{position:fixed;inset:0;z-index:90;background:rgba(5,3,1,.72);display:none;align-items:center;justify-content:center;font-family:'IM Fell English',Georgia,serif;color:#f1e2bd;text-align:center}
#br52.on{display:flex}#br52 .bx{width:min(560px,92vw);padding:26px 32px;background:linear-gradient(180deg,#2a1d0e,#150e06);border:3px solid #c99a3b;box-shadow:0 0 0 2px #2a1707,0 0 0 6px #7e5a1d,0 24px 60px rgba(0,0,0,.85)}
#br52 h1{margin:0 0 6px;font:800 38px var(--hf);color:#f0d78e}#br52 p{margin:6px 0;font-size:17px}
#br52 .b{display:inline-block;margin-top:16px;padding:10px 26px;border:1px solid #e0a050;border-radius:4px;background:linear-gradient(180deg,#a8321f,#6a1a0e);color:#fff3d0;font:700 15px 'IM Fell English SC',Georgia,serif;letter-spacing:.14em;text-transform:uppercase;cursor:pointer}`;
    document.head.appendChild(style);
    const hideRes = document.createElement('style'); hideRes.textContent = 'body.fight52 #res-wood,body.fight52 #res-food,body.fight52 #res-gold,body.fight52 #res-stone{visibility:hidden}'; document.head.appendChild(hideRes);
    const bar = document.createElement('div'); bar.id = 'bt52'; document.body.appendChild(bar);
    const rep = document.createElement('div'); rep.id = 'br52'; document.body.appendChild(rep);

    // ====================================================================== divisions (Total War style blocks)
    const DIV = {};                                   // id -> division record
    let divN = 0;
    const UDEF = t => (typeof UNIT_DEFS !== 'undefined' && UNIT_DEFS[t]) || {};
    const clsOf = t => { const d = UDEF(t); return d.isSiege ? 'siege' : d.isCavalry ? 'cav' : d.isRanged ? 'rng' : 'inf'; };
    const lowMem = (navigator.deviceMemory || 8) <= 4;
    const withoutToast = fn => { const st = window.showToast; try { showToast = () => { }; fn(); } finally { showToast = st; } };
    function plan(list) {
        // how many soldiers each division really gets: 120 (60 horse) at full strength, scaled down so a side never exceeds the cap
        const cap = lowMem ? 520 : 1300; let tot = 0; list.forEach(q => { if (clsOf(q.t) !== 'siege') tot += q.n * C.menPer(q.t); });
        const f = Math.min(1, cap / Math.max(1, tot));
        return list.filter(q => q.n > 0).map(q => ({ q, cls: clsOf(q.t), men: clsOf(q.t) === 'siege' ? q.n : Math.max(4, Math.round(q.n * C.menPer(q.t) * f)) }));
    }
    function layout(divs, sideDir, anchorX, cy, wide) {
        // front line: infantry; behind them archers; cavalry on both wings; siege at the back
        const inf = divs.filter(d => d.cls === 'inf'), rng = divs.filter(d => d.cls === 'rng'), cav = divs.filter(d => d.cls === 'cav'), sg = divs.filter(d => d.cls === 'siege');
        const LAT = 450, DEP = 310, pos = new Map();
        const row = (list, depth, perRow) => { for (let i = 0; i < list.length; i += perRow) { const part = list.slice(i, i + perRow); part.forEach((d, k) => pos.set(d, [anchorX - sideDir * (depth + Math.floor(i / perRow) * DEP), cy + (k - (part.length - 1) / 2) * LAT])); } };
        const front = inf.length ? inf : rng.length ? rng.splice(0, Math.min(rng.length, 4)) : cav.splice(0, 4);
        const per = wide ? 8 : 6;
        row(front, 0, per);
        const nrows = Math.max(1, Math.ceil(front.length / per));
        row(rng, DEP * nrows, per);
        const span = (Math.min(front.length, per) - 1) / 2 * LAT + LAT * .95;
        cav.forEach((d, i) => { const up = i % 2 ? 1 : -1, k = Math.floor(i / 2); pos.set(d, [anchorX - sideDir * (60 + k * DEP), cy + up * (span + k * 60 + (k ? LAT * .3 : 0))]); });
        row(sg, DEP * (nrows + 1) + 80, 4);
        return pos;
    }
    // ---- battle tuning: the gap between a rebel spearman and an elite guardsman is far too big when armour is subtracted flat,
    // so in campaign battles every soldier's hit points, damage and armour are pulled toward the middle (an elite is worth ~2-3 levies, not 6)
    const TN = window.TUNE54 = { atk: .9, hp: .9, hpCav: .9, armor: .85 };
    function tune(u) {
        // (the game already doubles hit points and damage of every soldier, so the middle of the range is 160 hp / 20 damage)
        const d = UDEF(u.type); if (d.isSiege || d.naval || !u.maxHp) return;
        if (u.atk > 0) u.atk = Math.round(20 * Math.pow(u.atk / 20, TN.atk) * 10) / 10;
        u.maxHp = Math.round(1.5 * 160 * Math.pow(u.maxHp / 160, d.isCavalry ? TN.hpCav : TN.hp)); u.hp = u.maxHp;   // (x1.5: battles last long enough to be fought, not just clash and vanish)
        if (u.armor) u.armor = Math.round(u.armor * TN.armor * 10) / 10;
    }
    function spawnDivision(d, owner, side, x, y, tag, dirX) {
        const n = d.men, cav = d.cls === 'cav', sp = cav ? 42 : 30;
        const perRank = d.cls === 'siege' ? 3 : cav ? 10 : 14, ranks = Math.ceil(n / perRank); let left = n;
        const id = 'd' + (++divN); const mem = [];
        for (let r = 0; r < ranks; r++) {
            const c = Math.ceil(left / (ranks - r)); left -= c;
            for (let i = 0; i < c; i++) {
                const px = x - dirX * r * sp * .95, py = y + (i - (c - 1) / 2) * (d.cls === 'siege' ? 70 : sp);
                const u = createUnit(ok(d.q.t), owner, Math.max(60, Math.min(MAP_WIDTH - 60, px)), Math.max(60, Math.min(MAP_HEIGHT - 60, py)));
                try { if (!window.NOTUNE54) tune(u); } catch (x) { }
                const k = 1 + .1 * (d.q.xp || 0); u.hp = u.maxHp = Math.round(u.maxHp * k); u.sq52 = d.q.id; u.tag52 = tag; u.div52 = id; u.facing = dirX > 0 ? 0 : Math.PI; units.push(u); mem.push(u);
            }
        }
        const rec = DIV[id] = { id, owner, side, q: d.q, cls: d.cls, men0: n, t: d.q.t, ids: mem.map(u => u.id), dir: dirX };
        if (d.cls !== 'siege' && mem.length >= 2) {
            const keep = selectedEntities; selectedEntities = mem.slice();
            withoutToast(() => { try { window.formMake48('line'); } catch (e) { console.warn('form', e); } });
            selectedEntities = keep;
            const g = FORM33.groups.find(g => g.ids.includes(mem[0].id)); if (g) { g.head = { x: dirX, y: 0 }; rec.g = g; }
        }
        return rec;
    }
    function side(civ) { return civ === 'rebels' || !civ ? 'saxons' : civ; }
    function fortress(owner, cx, cy, level) {
        // a walled fort: palisade (level 1) or stone (2-3), a gate facing the attackers, towers on the corners and by the gate, a keep inside
        const SEG = 42, NX = 22, NY = 28, x0 = cx - NX * SEG / 2, y0 = cy - NY * SEG / 2, F = factions[owner];
        try { if (F && F.upgrades) { if (level >= 2) F.upgrades.stone_wall = true; if (level >= 3) F.upgrades.fortified_wall = true; } } catch (x) { }
        const mk = (t, x, y) => { try { const b = createBuilding(t, owner, x, y, true); buildings.push(b); return b; } catch (e) { console.warn('wall', t, e); } };
        const gateY = cy;
        for (let i = 0; i <= NX; i++) { mk('palisade_wall', x0 + i * SEG, y0); mk('palisade_wall', x0 + i * SEG, y0 + NY * SEG); }
        for (let j = 1; j < NY; j++) { if (Math.abs(y0 + j * SEG - gateY) > SEG * 1.2) mk('palisade_wall', x0, y0 + j * SEG); mk('palisade_wall', x0 + NX * SEG, y0 + j * SEG); }
        const gate = mk('palisade_gate', x0, gateY);
        [[x0, y0], [x0 + NX * SEG, y0], [x0, y0 + NY * SEG], [x0 + NX * SEG, y0 + NY * SEG], [x0, gateY - SEG * 2.4], [x0, gateY + SEG * 2.4]].forEach(p => mk('watch_tower', p[0], p[1]));
        const keep = level >= 3 ? mk('castle', x0 + NX * SEG - 120, cy) : mk('town_center', x0 + NX * SEG - 90, cy);
        return { gate, keep, x0, y0, w: NX * SEG, h: NY * SEG };
    }

    C.startRealBattle = function (e, defending) {
        const S = C.state(); S.pending = defending ? e : S.pending; C.save();
        const foeCiv = side(defending ? e.att.civ : e.def.civ);
        try { localStorage.setItem(DESC, JSON.stringify({ civ: e.att.civ, from: e.att.from, to: e.id, ids: e.att.sq.map(q => q.id), defending: !!defending })); } catch (x) { }
        const ui = $('camp52'); if (ui) ui.classList.remove('on');
        const m29 = $('m29'); if (m29) m29.classList.remove('on'); const mm = $('main-menu-overlay'); if (mm) mm.classList.add('hidden');
        const pr = C.BYID[e.id];
        skirmishConfig.playerCiv = S.civ; skirmishConfig.playerColor = C.COLORS[S.civ] || '#d4a017'; skirmishConfig.playerTeam = 1;
        skirmishConfig.mapChoice29 = pr.map || 'river'; skirmishConfig.mapType = pr.map || 'river'; skirmishConfig.mapSize = 'medium';
        skirmishConfig.trade50 = 'none'; let fcol = C.COLORS[foeCiv] || '#b03a2e'; const rgb = h => { h = String(h).replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) || 0); }; const cd = (a, b) => { const x = rgb(a), y = rgb(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); }; if (cd(fcol, skirmishConfig.playerColor) < 150 || foeCiv === S.civ) fcol = cd('#b03a2e', skirmishConfig.playerColor) > 150 ? '#b03a2e' : '#e8e0d0';
        skirmishConfig.bots = [{ civ: foeCiv, team: 2, color: fcol, diff: 'moderate' }];
        window.CS_PAUSE = false; try { paused22 = false; } catch (x) { }
        startSkirmishBattle();
        // a battlefield: no gold, stone, berries or fish; only the trees (and the lie of the land), with a clearing for the two armies
        animals = []; selectedEntities = []; try { relics.length = 0; } catch (x) { }
        units = units.filter(u => u.owner !== 'player' && u.owner !== 'bot_1'); buildings = buildings.filter(b => b.owner !== 'player' && b.owner !== 'bot_1');
        ['player', 'bot_1'].forEach(o => { const F = factions[o]; if (F) { Object.keys(F.resources).forEach(k => F.resources[k] = 0); } });
        try { window.CAMPTIER61 && CAMPTIER61(S, 'player', S.civ); window.CAMPTIER61 && CAMPTIER61(S, 'bot_1', foeCiv); } catch (x) { console.warn('tier61', x); }
        const cx = MAP_WIDTH / 2, cy = MAP_HEIGHT / 2, gap = Math.min(MAP_WIDTH * .26, 940);
        resourcesList = resourcesList.filter(r => r.type === 'wood' && !(Math.abs(r.x - cx) < gap + 700 && Math.abs(r.y - cy) < 1250 && ((r.x * 7 + r.y * 13) % 10) < 8));
        try { terrain52(pr.map || 'river', !!e.siege, cx, cy, gap); } catch (x) { console.warn('terrain52', x); } try { window.RELAX60 && RELAX60(); } catch (x) { }
        const attOwner = defending ? 'bot_1' : 'player', defOwner = defending ? 'player' : 'bot_1';
        const siege = !!e.siege; const lvl = Math.max(1, Math.min(3, (e.walls || 0) + (e.lvl >= 3 ? 1 : 0) || 1));
        let attPlan = plan(e.att.sq), defPlan = plan(e.def.sq);
        if (siege && !attPlan.some(d => d.cls === 'siege') && UNIT_DEFS.battering_ram) attPlan.push({ q: { id: -1, t: 'battering_ram', n: 3, xp: 0 }, cls: 'siege', men: 3, free: true });
        let fort = null; const defX = cx + (siege ? 640 : gap), attX = cx - gap - (siege ? 120 : 0);
        if (siege) fort = fortress(defOwner, defX + 40, cy, lvl);
        const A = layout(attPlan, 1, attX, cy, true);
        let Dp;
        if (siege && fort) {
            // defenders stand inside the walls in blocks; any that do not fit wait behind the keep
            const inside = []; const blocks = [[fort.x0 + 130, cy - 300], [fort.x0 + 130, cy + 300], [fort.x0 + 400, cy - 300], [fort.x0 + 400, cy + 300], [fort.x0 + 400, cy], [fort.x0 + 130, cy]];
            Dp = new Map(); let bi = 0, extra = 0;
            defPlan.slice().sort((a, b) => (a.cls === 'siege') - (b.cls === 'siege')).forEach(d => { if (bi < blocks.length) { Dp.set(d, [blocks[bi][0] + 160, blocks[bi][1]]); bi++; } else { Dp.set(d, [fort.x0 + fort.w + 220 + Math.floor(extra / 3) * 300, cy + ((extra % 3) - 1) * 450]); extra++; } });
        } else Dp = layout(defPlan, -1, defX, cy, true);
        const att = [], dfn = [];
        attPlan.forEach(d => { const p = A.get(d); att.push(spawnDivision(d, attOwner, 'att', p[0], p[1], 'att', 1)); });
        defPlan.forEach(d => { const p = Dp.get(d); dfn.push(spawnDivision(d, defOwner, 'def', p[0], p[1], 'def', -1)); });
        try { updatePopCaps(); } catch (x) { }
        try { for (let r = 0; r < MAP_ROWS; r++) for (let c = 0; c < MAP_COLS; c++) fogGrid[r][c] = 2; } catch (x) { }
        try { cameraZoom = .62; } catch (x) { } centerCameraOn(defending ? cx + gap * .5 : cx - gap + 300, cy);
        B = window.BATTLE52 = { e, defending: !!defending, attOwner, defOwner, t: 0, over: false, siege, fort, limit: siege ? 1200 : 900, acc: 0, ai: 0, start: { a: 0, d: 0 } };
        B.start.a = units.filter(u => u.owner === attOwner).length; B.start.d = units.filter(u => u.owner === defOwner).length;
        const F1 = (window.CFLAG54 && CFLAG54(S.civ)) || '';
        bar.innerHTML = `<div class="f">${F1}</div><span>${C.BYID[e.id].name}${siege ? ' (walled)' : ''}</span><span>Your men: <b id="bt-me">0</b></span><span>Enemy: <b id="bt-foe">0</b></span><span id="bt-time"></span><span class="wd" id="bt-wd">${defending ? 'Yield the field' : 'Withdraw'}</span>`;
        document.body.classList.add('fight52'); bar.classList.add('on'); $('bt-wd').onclick = () => { if (confirm(defending ? 'Yield the field? The province is lost.' : 'Withdraw from the battle?')) finish(defending ? 'att' : 'def', true); };
        buildCards();
        try { gameOver = false; drawHud(); showToast((defending ? 'You are attacked at ' : 'Battle of ') + C.BYID[e.id].name + '! Click a banner or a card to pick a division, then right-click to move or attack.', 'amber'); } catch (x) { }
    };

    // ---- division cards along the bottom (like Total War) and the banners above the blocks
    const cards = document.createElement('div'); cards.id = 'dv52'; document.body.appendChild(cards);
    const cst = document.createElement('style'); cst.textContent = `#dv52{position:fixed;left:420px;top:640px;width:780px;height:250px;z-index:38;display:none;flex-wrap:wrap;align-content:flex-start;gap:6px;padding:7px 8px;overflow-y:auto;box-sizing:border-box;background:linear-gradient(180deg,rgba(40,28,14,.97),rgba(18,12,6,.97));border:1px solid #8a6528;border-radius:6px;box-shadow:0 0 0 2px #0e0905,0 0 0 3px rgba(122,87,25,.7)}
#dv52.on{display:flex}#dv52 .cd{cursor:pointer;width:80px;height:112px;padding:2px 2px 3px;background:linear-gradient(180deg,#3b2a14,#1d1409);border:1px solid #8a6528;border-radius:4px;text-align:center;color:#f1e2bd;font:700 10px/1.15 'IM Fell English',Georgia,serif;position:relative;box-sizing:border-box;flex:none}
#dv52 .cd:hover{border-color:#ffe08a}#dv52 .cd.sel{border-color:#ffe08a;box-shadow:0 0 0 1px #ffe08a,0 0 10px rgba(255,224,138,.55)}#dv52 .cd.dead{opacity:.35;pointer-events:none;filter:grayscale(1)}
#dv52 .cd .ic{height:62px;margin-bottom:1px;border-radius:3px;background:radial-gradient(ellipse at 50% 90%,rgba(130,160,90,.5),rgba(28,22,10,.95) 72%);overflow:hidden;position:relative}#dv52 .cd .ic canvas{width:100%;height:100%;display:block}#dv52 .cd .ic em{display:block;font-style:normal;font-size:26px;line-height:62px}
#dv52 .cd .ty{position:absolute;left:2px;top:2px;font-size:11px;line-height:11px;text-shadow:0 0 3px #000}
#dv52 .cd .nm{display:block;font-size:9.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#dv52 .cd .n{display:block;color:#ffe08a;font-size:10px}
#dv52 .cd .hp{height:4px;background:#3b2a14;margin-top:2px;border-radius:2px;overflow:hidden}#dv52 .cd .hp i{display:block;height:100%;background:linear-gradient(90deg,#a8321f,#e6b84a,#4fae4f)}`;
    document.head.appendChild(cst);
    const GL = { inf: '🗡️', rng: '🏹', cav: '🐎', siege: '🪵' };
    const UNAME = t => { try { return (UNIT_DEFS[t].name || t); } catch (x) { return t; } };
    function mine() { return Object.values(DIV).filter(d => d.owner === 'player'); }
    function placeCards() { try { const t = document.getElementById('command-title'), pn = t && t.closest('.vellum-inset'); if (!pn) return; const r = pn.getBoundingClientRect(); if (r.width < 200) return; cards.style.left = r.left + 'px'; cards.style.top = r.top + 'px'; cards.style.width = r.width + 'px'; cards.style.height = r.height + 'px'; } catch (x) { } }
    window.addEventListener('resize', () => placeCards());
    function buildCards() {
        cards.innerHTML = mine().map(d => `<div class="cd" data-d="${d.id}"><div class="ic"><canvas width="168" height="148"></canvas><em style="display:none">${GL[d.cls]}</em><span class="ty">${GL[d.cls]}</span></div><span class="nm">${(window.UNITNAME30 ? UNITNAME30('player', d.t) : UNAME(d.t))}</span><span class="n">${d.men0}</span><div class="hp"><i style="width:100%"></i></div></div>`).join(''); cards.classList.add('on'); placeCards(); cards.querySelectorAll('.cd').forEach(el => el._tries = 0);
        cards.querySelectorAll('.cd').forEach(el => { el.onclick = ev => selDiv(el.dataset.d, ev.shiftKey); el.ondblclick = () => { const m = aliveOf(el.dataset.d); if (m.length) centerCameraOn(m[0].x, m[0].y); }; });
    }
    const aliveOf = id => { const d = DIV[id]; if (!d) return []; return units.filter(u => u.div52 === id && u.hp > 0); };
    function selDiv(id, add) { const m = aliveOf(id); if (!m.length) return; selectedEntities = add ? selectedEntities.concat(m.filter(u => !selectedEntities.includes(u))) : m; try { updateSelectionUI(); SoundEngine.playSFX('select_unit'); } catch (x) { } }
    function refreshCards() {
        placeCards();
        const cnt = {}; units.forEach(u => { if (u.div52 && u.hp > 0) cnt[u.div52] = (cnt[u.div52] || 0) + 1; });
        const sel = new Set(selectedEntities.map(u => u.div52).filter(Boolean));
        cards.querySelectorAll('.cd').forEach(el => { const d = DIV[el.dataset.d], n = cnt[d.id] || 0; if (!el._art) { const m = aliveOf(d.id)[0] || units.find(u => u.div52 === d.id); const cv = el.querySelector('canvas'); if (m && window.SPR55 && SPR55.portrait && SPR55.portrait(m, cv)) el._art = 1; else if (++el._tries > 1500) { cv.style.display = 'none'; el.querySelector('em').style.display = 'block'; el._art = 1; } } el.querySelector('.n').textContent = n + ' / ' + d.men0; el.querySelector('.hp i').style.width = Math.round(100 * n / d.men0) + '%'; el.classList.toggle('dead', !n); el.classList.toggle('sel', sel.has(d.id)); });
    }
    // clicking any soldier selects the whole division
    function expandSelection() {
        if (!selectedEntities.length) return; const need = new Set();
        selectedEntities.forEach(u => { if (u.div52 && u.owner === 'player') need.add(u.div52); }); if (!need.size) return;
        const have = new Map(); selectedEntities.forEach(u => { if (u.div52) have.set(u.div52, (have.get(u.div52) || 0) + 1); });
        let changed = false; need.forEach(id => { const m = aliveOf(id); if (m.length > (have.get(id) || 0)) { m.forEach(u => { if (!selectedEntities.includes(u)) selectedEntities.push(u); }); changed = true; } });
        if (changed) { try { updateSelectionUI(); } catch (x) { } }
    }
    // the banner: a standard-bearer in the front rank carries the division's flag and its strength
    const _du = drawUnit;
    drawUnit = function (u) {
        _du.apply(this, arguments);
        if (!B || !u.div52 || u.hp <= 0) return; const d = DIV[u.div52]; if (!d) return; if (d.bearer !== u.id) return;
        const col = (factions[u.owner] || {}).color || '#ccc', civ = (factions[u.owner] || {}).civ;
        ctx.save(); ctx.translate(u.x, u.y - 40); ctx.lineWidth = 2; ctx.strokeStyle = '#2a1a0a'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -52); ctx.stroke();
        ctx.fillStyle = col; ctx.strokeStyle = '#1a0f05'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(30, -50); ctx.lineTo(30, -31); ctx.lineTo(0, -33); ctx.closePath(); ctx.fill(); ctx.stroke();
        try { const im = window.FLAGS34 && FLAGS34.img(civ, true); if (im && im.complete && im.naturalWidth) ctx.drawImage(im, 2, -50, 26, 17); } catch (x) { }
        ctx.font = '700 12px Georgia'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.85)'; const n = d.alive || 0; ctx.strokeText(n, 15, -55); ctx.fillStyle = u.owner === 'player' ? '#ffe9a8' : '#ffb0a0'; ctx.fillText(n, 15, -55);
        if (selectedEntities.some(s => s.div52 === d.id)) { ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 26, 20, 7, 0, 0, 7); ctx.stroke(); }
        ctx.restore();
    };

    function count(o, tag) { return units.filter(u => u.owner === o && u.hp > 0 && !u.rout64).length; }
    function finish(winner, forced) {
        if (!B || B.over) return; B.over = true; const e = B.e;
        const res = { winner, att: {}, def: {} };
        const surv = (sq, owner) => { const out = {}; sq.forEach(q => { const al = units.filter(u => u.sq52 === q.id && u.owner === owner && u.hp > 0).length; const d = Object.values(DIV).find(x => x.q.id === q.id && x.owner === owner); const per = d ? d.men0 / Math.max(1, q.n) : 1; out[q.id] = al <= 0 ? 0 : Math.min(q.n, Math.max(1, Math.round(al / Math.max(.0001, per)))); }); return out; };
        res.att = surv(e.att.sq, B.attOwner); res.def = surv(e.def.sq, B.defOwner);
        if (forced) { // a retreat saves some men: nobody dies for running
            const ret = winner === 'def' ? e.att.sq : e.def.sq; const rr = winner === 'def' ? res.att : res.def; ret.forEach(q => { rr[q.id] = Math.max(rr[q.id] || 0, Math.round(q.n * .5)); });
        }
        try { localStorage.setItem(RES, JSON.stringify(res)); } catch (x) { }
        const S = C.state(), mineWon = (B.defending ? winner === 'def' : winner === 'att');
        const mySq = B.defending ? e.def.sq : e.att.sq, myRes = B.defending ? res.def : res.att;
        const mine_ = mySq.reduce((s, q) => s + Math.round((myRes[q.id] || 0) * C.menPer(q.t)), 0), start = mySq.reduce((s, q) => s + Math.round(q.n * C.menPer(q.t)), 0);
        bar.classList.remove('on'); cards.classList.remove('on'); window.CS_PAUSE = true;
        rep.innerHTML = `<div class="bx"><h1>${mineWon ? 'VICTORY' : 'DEFEAT'}</h1><p>${C.BYID[e.id].name}</p><p>Your army: ${start} men went in, <b style="color:#ffe08a">${mine_}</b> are left standing.</p>${window.STATS64 ? STATS64.html(B, mineWon) : ''}<span class="b" id="br-go">Return to the map</span></div>`; rep.classList.add('on');
        $('br-go').onclick = () => { try { sessionStorage.setItem('eaw_camp52_open', '1'); } catch (x) { } location.reload(); };
    }

    // ---- the enemy commander: moves whole divisions as blocks, then lets them fight
    function bucket() { const m = {}; for (const u of units) if (u.div52 && u.hp > 0 && !u.rout64) (m[u.div52] = m[u.div52] || []).push(u); return m; }
    const cen = a => { let x = 0, y = 0; a.forEach(u => { x += u.x; y += u.y; }); return { x: x / a.length, y: y / a.length }; };

    // ---- the lie of the land (Beta 0.4.9): rivers and lakes are laid out on purpose instead of however the skirmish generator dropped them.
    //      Water never touches the ground the two armies (or a fort) stand on, no river stops half-way or runs off into nothing, and a river
    //      that is kept runs the whole height of the map, with wide fords, between the two armies.
    function terrain52(ty, siege, cx, cy, gap) {
        const TS = TILE_SIZE, R = MAP_ROWS, Cc = MAP_COLS, G = TERRAIN, W = G.WATER, SD = G.SAND, CL = G.CLIFF === undefined ? 5 : G.CLIFF;
        const FORD = window.FORD34 || (window.FORD34 = new Set());
        const ix = (r, c) => r * Cc + c;
        const wet = (r, c) => mapGrid[r][c] === W || mapGrid[r][c] === SD || FORD.has(ix(r, c));
        const ax0 = (cx - gap - 750) / TS, ax1 = (cx + (siege ? 2000 : gap + 800)) / TS, ay0 = (cy - 1350) / TS, ay1 = (cy + 1350) / TS;
        const inArena = (r, c) => c >= ax0 && c <= ax1 && r >= ay0 && r <= ay1;
        // 1. take apart every river and lake that touches the arena or runs off the map (those are the stubs and the rivers through forts)
        const seen = new Uint8Array(R * Cc);
        for (let r0 = 0; r0 < R; r0++) for (let c0 = 0; c0 < Cc; c0++) {
            if (seen[ix(r0, c0)] || !wet(r0, c0)) continue;
            const comp = [], q = [[r0, c0]]; seen[ix(r0, c0)] = 1; let bad = false;
            while (q.length) { const [r, c] = q.pop(); comp.push(ix(r, c)); if (inArena(r, c) || r <= 1 || c <= 1 || r >= R - 2 || c >= Cc - 2) bad = true;
                for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const rr = r + dr, cc = c + dc; if (rr < 0 || cc < 0 || rr >= R || cc >= Cc || seen[ix(rr, cc)] || !wet(rr, cc)) continue; seen[ix(rr, cc)] = 1; q.push([rr, cc]); } }
            if (bad || comp.length < 5) comp.forEach(i => { mapGrid[Math.floor(i / Cc)][i % Cc] = G.GRASS; FORD.delete(i); });
        }
        // 2. cliffs and rock walls stay out of the lane the armies march along and out of the fort
        const lx0 = Math.floor((cx - gap - 700) / TS), lx1 = Math.ceil((cx + (siege ? 2000 : gap + 700)) / TS), ly0 = Math.floor((cy - 800) / TS), ly1 = Math.ceil((cy + 800) / TS);
        for (let r = Math.max(0, ly0); r <= Math.min(R - 1, ly1); r++) for (let c = Math.max(0, lx0); c <= Math.min(Cc - 1, lx1); c++) if (mapGrid[r][c] === CL) mapGrid[r][c] = G.GRASS;
        const rnd = (() => { let z = (Math.floor(cx + cy * 7) + (Date.now() % 997)) % 2147483647 || 7; return () => { z = (z * 16807) % 2147483647; return z / 2147483647; }; })();
        const rimmed = (r, c, rad, rim) => { for (let rr = Math.max(0, Math.floor(r - rad - rim)); rr <= Math.min(R - 1, Math.ceil(r + rad + rim)); rr++) for (let cc = Math.max(0, Math.floor(c - rad - rim)); cc <= Math.min(Cc - 1, Math.ceil(c + rad + rim)); cc++) { const d = Math.hypot((cc - c) / 1.0, (rr - r) / 0.8); if (mapGrid[rr][cc] === CL) continue; if (d <= rad) mapGrid[rr][cc] = W; else if (d <= rad + rim && mapGrid[rr][cc] === G.GRASS) mapGrid[rr][cc] = SD; } };
        // 3. a field battle on a river map gets a real river between the armies: the whole height of the map, gently bending, fords every few rows
        if (!siege && (ty === 'river' || ty === 'jungle' || ty === 'deccan')) {
            const ph = rnd() * 6.28, amp = 3 + rnd() * 3, c0 = Math.round(cx / TS), halfFord = 2, every = 11, cr = Math.round(cy / TS);
            const fordAt = r => { for (let f = cr % every - every; f < R + every; f += every) if (r >= f - halfFord && r <= f + halfFord + 1) return true; return Math.abs(r - cr) <= 3; };
            for (let r = 0; r < R; r++) {
                const m = Math.round(c0 + Math.sin(r * 0.09 + ph) * amp), ford = fordAt(r);
                for (let c = m - 3; c <= m + 3; c++) { if (c < 0 || c >= Cc) continue; const edge = Math.abs(c - m) === 3; if (edge) { if (mapGrid[r][c] === G.GRASS) mapGrid[r][c] = SD; continue; }
                    if (mapGrid[r][c] === CL) continue; if (ford) { mapGrid[r][c] = G.DIRT; FORD.add(ix(r, c)); } else mapGrid[r][c] = W; }
            }
        }
        // 4. a few ponds / one big lake, well away from the ground the armies use
        const free = (r, c, rad) => Math.abs(r * TS - cy) > 1350 + rad * TS * .6 || c * TS < cx - gap - 1300 - rad * TS || c * TS > cx + (siege ? 2200 : gap + 1100) + rad * TS;
        const pond = (rad, rim) => { for (let k = 0; k < 40; k++) { const r = Math.floor(rnd() * R), c = Math.floor(rnd() * Cc); if (r < rad + 4 || c < rad + 4 || r > R - rad - 4 || c > Cc - rad - 4 || !free(r, c, rad + rim)) continue; let ok = true; for (let dr = -rad - 3; dr <= rad + 3 && ok; dr++) for (let dc = -rad - 3; dc <= rad + 3; dc++) { const rr = r + dr, cc = c + dc; if (rr >= 0 && cc >= 0 && rr < R && cc < Cc && (mapGrid[rr][cc] === W || mapGrid[rr][cc] === CL)) { ok = false; break; } } if (!ok) continue; rimmed(r, c, rad, rim); return true; } return false; };
        if (ty === 'lake') pond(9 + Math.floor(rnd() * 3), 1.6);
        else if (ty === 'river' || ty === 'jungle' || ty === 'deccan' || ty === 'mountain') { pond(3 + Math.floor(rnd() * 3), 1.4); if (rnd() < .6) pond(2 + Math.floor(rnd() * 2), 1.3); }
        if (window.tcache21 && tcache21.clear) tcache21.clear();
    }

    // ---- the enemy commander (Beta 0.4.9: a real one).  It never waits around: divisions advance together, archers stop at range and step back
    //      from men who reach them, cavalry runs down the flanks to hit archers and engines, engines batter the gate, and a garrison
    //      behind walls sallies out when the enemy reaches the wall, the gate is breached, or the odds turn in its favour.
    function think(bk) {
        const all = Object.values(DIV).filter(d => bk[d.id]);
        all.forEach(d => { d.c = cen(bk[d.id]); d.alive = bk[d.id].length; d.bearer = bk[d.id].reduce((b, u) => (!b || u.x * d.dir > b.x * d.dir || (u.x === b.x && u.id < b.id)) ? u : b, null).id; });
        const ai = all.filter(d => d.owner === 'bot_1'), foe = all.filter(d => d.owner === 'player');
        if (!ai.length || !foe.length) return;
        const attOf = d => d.owner === B.attOwner, D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
        const gate = B.fort && B.fort.gate && B.fort.gate.hp > 0 ? B.fort.gate : null;
        const targetsB = buildings.filter(b => b.owner === B.defOwner && b.hp > 0);
        const aiN = ai.reduce((s, d) => s + d.alive, 0), foeN = foe.reduce((s, d) => s + d.alive, 0);
        const fortC = B.fort ? { x: B.fort.x0 + B.fort.w / 2, y: B.fort.y0 + B.fort.h / 2 } : null;
        const foeInf = foe.filter(f => f.cls === 'inf');
        const T = B.t;
        const order = (u, t) => { u.state = 'attacking'; u.targetEntityId = t.id; u.targetPos = null; };
        const alive = t => t && t.hp > 0;
        const curT = u => u.targetEntityId != null ? (units.find(x => x.id === u.targetEntityId) || buildings.find(x => x.id === u.targetEntityId)) : null;
        const march = (d, mem, tx, ty, back) => {
            const dd = Math.hypot(tx - d.c.x, ty - d.c.y) || 1; const bx = tx - (tx - d.c.x) / dd * (back || 0), by = ty - (ty - d.c.y) / dd * (back || 0);
            if (d.g && !d.g.dead) { d.g.dest = { x: bx, y: by }; d.g.head = { x: (tx - d.c.x) / dd, y: (ty - d.c.y) / dd }; }
            else mem.forEach(u => { if (u.state !== 'attacking') { u.state = 'moving'; u.targetPos = { x: bx, y: by }; u.targetEntityId = null; } });
        };
        // a division's own pool of targets: the soldiers of enemy divisions close by
        const poolNear = (d, r) => { const out = []; foe.forEach(f => { if (D(f.c, d.c) < r + 150) bk[f.id].forEach(u => out.push(u)); }); return out; };
        const nearestIn = (u, pool) => { let b = null, bd = 1e9; for (let i = 0; i < pool.length; i++) { const t = pool[i]; const dd = (t.x - u.x) * (t.x - u.x) + (t.y - u.y) * (t.y - u.y); if (dd < bd) { bd = dd; b = t; } } return b; };
        // has the line of battle met?
        const contact = ai.some(d => d.cls === 'inf' && d.engaged) || foe.some(f => ai.some(d => D(f.c, d.c) < 420));
        if (contact) B.contact = true;
        ai.forEach(d => {
            const mem = bk[d.id], att = attOf(d), ud = UDEF(d.t);
            let best = null, bs = 1e9, bd = 1e9;
            foe.forEach(f => { const dd = D(f.c, d.c); let w = 1;
                if (d.cls === 'cav' && (f.cls === 'rng' || f.cls === 'siege')) w = .55; else if (d.cls === 'inf' && f.cls === 'siege') w = .7; else if (d.cls === 'rng' && f.cls === 'inf') w = .9;
                if (f.alive < Math.max(6, f.men0 * .25)) w *= .8;
                if (dd * w < bs) { bs = dd * w; best = f; bd = dd; } });
            const closest = bd;
            // ---------------------------------------------------------- siege engines
            if (d.cls === 'siege') {
                if (!att && !B.fort) return;
                let tb = null, td = 1e9; targetsB.forEach(b => { const dd = Math.hypot(b.x - d.c.x, b.y - d.c.y) - (b.type === 'palisade_gate' ? 260 : b.type === 'watch_tower' ? 80 : 0); if (dd < td) { td = dd; tb = b; } });
                const escortAhead = foeInf.length && foe.some(f => f.cls === 'inf' && f.c.x * d.dir < d.c.x * d.dir - 60);
                if (att && T < 14 && !B.contact) { const inf = ai.filter(x => x.cls === 'inf'); if (inf.length) { const ix = Math.max(...inf.map(x => x.c.x * d.dir)); if (d.c.x * d.dir > ix - 100) return; } }
                mem.forEach(u => { const t0 = curT(u); if (u.state === 'attacking' && alive(t0)) return; const t = tb || (best && nearestIn(u, bk[best.id])); if (t) order(u, t); });
                return;
            }
            // ---------------------------------------------------------- a garrison behind walls
            if (B.siege && !att) {
                const inFort = fortC && foe.some(f => f.c.x > B.fort.x0 && f.c.x < B.fort.x0 + B.fort.w && Math.abs(f.c.y - fortC.y) < B.fort.h / 2);
                const nearWall = fortC && foe.some(f => f.cls !== 'rng' && D(f.c, fortC) < B.fort.w / 2 + 360);
                const breach = !gate || (B.fort.gate && B.fort.gate.hp < B.fort.gate.maxHp * .5);
                const strong = aiN > foeN * 1.15 && T > 20;
                const sally = inFort || breach || nearWall || strong || T > 150;
                if (!sally && !d.sallied) return;                       // stand fast behind the wall and shoot whatever comes in range
                d.sallied = d.cls !== 'rng' || d.sallied || inFort;
            }
            // ---------------------------------------------------------- field behaviour
            const engage = d.cls === 'rng' ? 400 : d.cls === 'cav' ? 600 : 320;
            if (closest <= engage) d.engaged = true; else if (closest > engage * 1.9) d.engaged = false;
            if (d.engaged) {
                const pool = poolNear(d, 900);
                mem.forEach(u => {
                    const t0 = curT(u);
                    if (u.kite52 && T - u.kite52 < 2.2) return;                    // still stepping back
                    // archers & skirmishers: step back from anyone who reaches them (one hop at a time)
                    if ((d.cls === 'rng' || ud.isRanged) && pool.length && !(UDEF(u.type).isSiege)) {
                        const n = nearestIn(u, pool);
                        if (n && Math.hypot(n.x - u.x, n.y - u.y) < 85 && (u.hp > u.maxHp * .35 || true) && (!u.kiteN52 || T - u.kiteT52 > 6 || u.kiteN52 < 2)) {
                            if (!u.kiteT52 || T - u.kiteT52 > 6) u.kiteN52 = 0; u.kiteN52++; u.kiteT52 = T; u.kite52 = T;
                            const bx = u.x - (n.x - u.x) / (Math.hypot(n.x - u.x, n.y - u.y) || 1) * 150 + d.dir * -20, by = u.y - (n.y - u.y) / (Math.hypot(n.x - u.x, n.y - u.y) || 1) * 150;
                            u.state = 'moving'; u.targetPos = { x: Math.max(80, Math.min(MAP_WIDTH - 80, bx)), y: Math.max(80, Math.min(MAP_HEIGHT - 80, by)) }; u.targetEntityId = null; return;
                        }
                    }
                    if (u.state === 'attacking' && alive(t0) && Math.hypot(t0.x - u.x, t0.y - u.y) < 700) {
                        // cavalry drop a bruiser for a juicy archer within reach
                        if (d.cls !== 'cav' || !t0.div52 || (DIV[t0.div52] && (DIV[t0.div52].cls === 'rng' || DIV[t0.div52].cls === 'siege'))) return;
                    }
                    let t = null;
                    if (d.cls === 'cav') { const sub = pool.filter(x => { const q = DIV[x.div52]; return q && (q.cls === 'rng' || q.cls === 'siege') && Math.hypot(x.x - u.x, x.y - u.y) < 900; }); t = nearestIn(u, sub); }
                    if (!t) t = nearestIn(u, pool);
                    if (!t) { const o = findNearestEnemy(u.x, u.y, u.owner, 1600); t = o; }
                    if (t) order(u, t);
                });
                return;
            }
            // ---------------------------------------------------------- not in contact yet: move
            if (d.cls === 'cav') {
                const ready = T > 16 || B.contact;
                if (!ready) return;
                // run down the wing in our own lane until level with the target, then turn in
                const tg = best, dxl = (tg.c.x - d.c.x) * d.dir;
                if (dxl > 700 && Math.abs(d.c.y - tg.c.y) > 260) { march(d, mem, d.c.x + d.dir * 560, d.c.y + (tg.c.y > d.c.y ? 40 : -40)); return; }
                march(d, mem, tg.c.x, tg.c.y); return;
            }
            let tx = best.c.x, ty = best.c.y;
            if (B.siege && att && gate && best.c.x > B.fort.x0 - 40) { tx = gate.x - 170; ty = gate.y; if (d.c.x > gate.x - 210) { tx = best.c.x; ty = best.c.y; } }
            if (d.cls === 'rng') { const ours = ai.filter(x => x.cls === 'inf' && x.alive > 4); if (ours.length && closest > 700) { const fx = Math.max(...ours.map(x => x.c.x * d.dir)) * d.dir; const lag = Math.abs(d.c.x - fx); if ((d.c.x - fx) * d.dir > 40) { march(d, mem, d.c.x - d.dir * 10, d.c.y); return; } } }
            march(d, mem, tx, ty, d.cls === 'rng' ? 330 : 0);
        });
        // stragglers: anybody standing around with nothing to do hits the nearest enemy (garrisons excepted)
        ai.forEach(d => {
            if (d.cls === 'siege' || (B.siege && !attOf(d) && !d.sallied)) return;
            bk[d.id].forEach(u => {
                if (u.state === 'idle' && !u.noAuto22) { const t = nearestIn(u, bk[(foe.reduce((b, f) => (!b || D(f.c, u) < D(b.c, u)) ? f : b, null) || {}).id] || []); if (t) order(u, t); }
                // stuck? (moving but not getting anywhere for a few rounds)
                if (u.state === 'moving') { const m = u.stk52; if (m && Math.hypot(u.x - m.x, u.y - m.y) < 6) { m.n++; if (m.n >= 3) { const t = findNearestEnemy(u.x, u.y, u.owner, 2500); if (t) order(u, t); else u.state = 'idle'; u.stk52 = null; } } else u.stk52 = { x: u.x, y: u.y, n: 0 }; } else u.stk52 = null;
            });
        });
    }

    // ---- hooks into the game
    const _us = updateSimulation;
    updateSimulation = function (dt) {
        if (window.CS_PAUSE && B) return; _us(dt);
        if (!B || B.over) return; B.t += dt; B.acc += dt; B.ai += dt;
        try { for (let r = 0; r < MAP_ROWS; r++) { const row = fogGrid[r]; for (let c = 0; c < MAP_COLS; c++) row[c] = 2; } } catch (x) { }
        expandSelection();
        if (B.ai > 1.2) { B.ai = 0; try { think(bucket()); } catch (x) { console.warn('think52', x); } }
        if (B.acc < .5) return; B.acc = 0;
        const a = count(B.attOwner), d = count(B.defOwner); const me = B.defending ? d : a, foe = B.defending ? a : d;
        const el = $('bt-me'); if (el) el.textContent = me; const fe = $('bt-foe'); if (fe) fe.textContent = foe; const te = $('bt-time'); if (te) { const left = Math.max(0, B.limit - B.t); te.textContent = Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0'); }
        refreshCards();
        if (B.t < 4) return;
        const keep = B.siege && B.fort && B.fort.keep && B.fort.keep.hp <= 0;
        if (d === 0 || keep || d < B.start.d * .12 && a > d * 3) return finish('att');
        if (a === 0 || a < B.start.a * .12 && d > a * 3) return finish('def');
        if (B.t > B.limit) finish('def');
    };
    const _cv = checkVictoryConditions; checkVictoryConditions = function () { if (B) return; return _cv.apply(this, arguments); };
    const _go = triggerGameOver; triggerGameOver = function (v) { if (B) return; return _go.apply(this, arguments); };
    const _ai = updateEnemyAI;
    updateEnemyAI = function (fac, dt) { if (B) return; return _ai(fac, dt); };

    // ---- coming back: apply the result to the map
    window.CAMP52_BACK = function () {
        let res = null, desc = null; try { res = JSON.parse(localStorage.getItem(RES) || 'null'); desc = JSON.parse(localStorage.getItem(DESC) || 'null'); } catch (x) { }
        localStorage.removeItem(RES); localStorage.removeItem(DESC);
        if (!res || !desc) return null;
        const S = C.state(); const e = C.engagement(desc.civ, desc.from, desc.to, desc.ids);
        const report = C.finishBattle(e, res); S.pending = null; C.save(); return { report, e };
    };
})();
