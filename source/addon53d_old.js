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
    const bar = document.createElement('div'); bar.id = 'bt52'; document.body.appendChild(bar);
    const rep = document.createElement('div'); rep.id = 'br52'; document.body.appendChild(rep);

    function place(list, owner, cx, cy, dirX, tag, xpOf) {
        // soldiers stand in ranks, men in each squad side by side
        const nrow = Math.ceil(list.length / 3);
        list.forEach((q, si) => {
            const n = q.n; if (n <= 0) return; const cav = /knight|cavalry|horse|camel|paladin|cataphract|mameluke|keshik|mangudai|huszar|tarkan|boyar|elephant/i.test(q.t);
            const rows = Math.ceil(Math.sqrt(n * 1.4)), spacing = 34;
            for (let i = 0; i < n; i++) {
                const r = i % rows, c = Math.floor(i / rows);
                const x = cx + dirX * (si % 3) * 120 + dirX * c * spacing, y = cy + (Math.floor(si / 3) - (nrow - 1) / 2) * 190 + (r - rows / 2) * spacing;
                const u = createUnit(ok(q.t), owner, Math.max(60, Math.min(MAP_WIDTH - 60, x)), Math.max(60, Math.min(MAP_HEIGHT - 60, y)));
                const k = 1 + .1 * (q.xp || 0); u.hp = u.maxHp = Math.round(u.maxHp * k); u.sq52 = q.id; u.tag52 = tag; units.push(u);
            }
        });
    }
    function side(civ) { return civ === 'rebels' || !civ ? 'saxons' : civ; }

    C.startRealBattle = function (e, defending) {
        const S = C.state(); S.pending = defending ? e : S.pending; C.save();
        const humanSq = defending ? e.def.sq : e.att.sq, foeSq = defending ? e.att.sq : e.def.sq;
        const foeCiv = side(defending ? e.att.civ : e.def.civ);
        try { localStorage.setItem(DESC, JSON.stringify({ civ: e.att.civ, from: e.att.from, to: e.id, ids: e.att.sq.map(q => q.id), defending: !!defending })); } catch (x) { }
        // hide the campaign map and the title screen
        const ui = $('camp52'); if (ui) ui.classList.remove('on');
        const m29 = $('m29'); if (m29) m29.classList.remove('on'); const mm = $('main-menu-overlay'); if (mm) mm.classList.add('hidden');
        const pr = C.BYID[e.id];
        skirmishConfig.playerCiv = S.civ; skirmishConfig.playerColor = C.COLORS[S.civ] || '#d4a017'; skirmishConfig.playerTeam = 1;
        skirmishConfig.mapChoice29 = pr.map || 'river'; skirmishConfig.mapType = pr.map || 'river'; skirmishConfig.mapSize = 'small';
        skirmishConfig.bots = [{ civ: foeCiv, team: 2, color: C.COLORS[foeCiv] || '#b03a2e', diff: 'moderate' }];
        window.CS_PAUSE = false; try { paused22 = false; } catch (x) { }
        startSkirmishBattle();
        animals = []; resourcesList = resourcesList.filter(r => r.type !== 'carcass');
        // clear the starting bases
        units = units.filter(u => u.owner !== 'player' && u.owner !== 'bot_1'); buildings = buildings.filter(b => b.owner !== 'player' && b.owner !== 'bot_1'); selectedEntities = [];
        ['player', 'bot_1'].forEach(o => { const F = factions[o]; if (F) { Object.keys(F.resources).forEach(k => F.resources[k] = 0); } });
        const cx = MAP_WIDTH / 2, cy = MAP_HEIGHT / 2, gap = Math.min(MAP_WIDTH * .2, 520);
        const attOwner = defending ? 'bot_1' : 'player', defOwner = defending ? 'player' : 'bot_1';
        const attSq = e.att.sq, defSq = e.def.sq;
        let towers = 0;
        if (e.siege) {
            try { buildings.push(createBuilding('town_center', defOwner, cx + gap, cy, true)); } catch (x) { console.warn(x); }
            towers = Math.max(1, e.walls || 1); for (let i = 0; i < towers + 1; i++) { try { buildings.push(createBuilding('watch_tower', defOwner, cx + gap - 150 + (i % 2) * 40, cy + (i - towers / 2) * 130, true)); } catch (x) { } }
        }
        place(attSq, attOwner, cx - gap - 80, cy, 1, 'att');
        place(defSq, defOwner, cx + gap + (e.siege ? 130 : 20), cy, 1, 'def');
        try { updatePopCaps(); } catch (x) { }
        try { for (let r = 0; r < MAP_ROWS; r++) for (let c = 0; c < MAP_COLS; c++) if (!fogGrid[r][c]) fogGrid[r][c] = 1; } catch (x) { }
        centerCameraOn(cx - gap * .3, cy);
        B = window.BATTLE52 = { e, defending: !!defending, attOwner, defOwner, t: 0, over: false, siege: !!e.siege, limit: e.siege ? 780 : 540, acc: 0 };
        const F1 = (window.FLAG52 && FLAG52(S.civ)) || '';
        bar.innerHTML = `<div class="f">${F1}</div><span>${C.BYID[e.id].name}</span><span>Your men: <b id="bt-me">0</b></span><span>Enemy: <b id="bt-foe">0</b></span><span id="bt-time"></span><span class="wd" id="bt-wd">${defending ? 'Yield the field' : 'Withdraw'}</span>`;
        bar.classList.add('on'); $('bt-wd').onclick = () => { if (confirm(defending ? 'Yield the field? The province is lost.' : 'Withdraw from the battle?')) finish(defending ? 'att' : 'def', true); };
        try { gameOver = false; drawHud(); showToast((defending ? 'You are attacked at ' : 'Battle of ') + C.BYID[e.id].name + '!', 'amber'); } catch (x) { }
    };

    function count(o, tag) { return units.filter(u => u.owner === o && u.hp > 0).length; }
    function finish(winner, forced) {
        if (!B || B.over) return; B.over = true; const e = B.e;
        const res = { winner, att: {}, def: {} };
        e.att.sq.forEach(q => { res.att[q.id] = units.filter(u => u.sq52 === q.id && u.owner === B.attOwner && u.hp > 0).length; });
        e.def.sq.forEach(q => { res.def[q.id] = units.filter(u => u.sq52 === q.id && u.owner === B.defOwner && u.hp > 0).length; });
        if (forced) { // a retreat saves some men: nobody dies for running
            const ret = winner === 'def' ? e.att.sq : e.def.sq; const rr = winner === 'def' ? res.att : res.def; ret.forEach(q => { rr[q.id] = Math.max(rr[q.id] || 0, Math.round(q.n * .5)); });
        }
        try { localStorage.setItem(RES, JSON.stringify(res)); } catch (x) { }
        const S = C.state(), mineWon = (B.defending ? winner === 'def' : winner === 'att');
        const mine = (B.defending ? e.def.sq : e.att.sq).reduce((s, q) => s + (B.defending ? res.def[q.id] : res.att[q.id] || 0), 0), start = (B.defending ? e.def.sq : e.att.sq).reduce((s, q) => s + q.n, 0);
        bar.classList.remove('on'); window.CS_PAUSE = true;
        rep.innerHTML = `<div class="bx"><h1>${mineWon ? 'VICTORY' : 'DEFEAT'}</h1><p>${C.BYID[e.id].name}</p><p>Your army: ${start} men went in, <b style="color:#ffe08a">${mine}</b> are left standing.</p><span class="b" id="br-go">Return to the map</span></div>`; rep.classList.add('on');
        $('br-go').onclick = () => { try { sessionStorage.setItem('eaw_camp52_open', '1'); } catch (x) { } location.reload(); };
    }

    // ---- hooks into the game
    const _us = updateSimulation;
    updateSimulation = function (dt) {
        if (window.CS_PAUSE && B) return; _us(dt);
        if (!B || B.over) return; B.t += dt; B.acc += dt; if (B.acc < .5) return; B.acc = 0;
        const a = count(B.attOwner), d = count(B.defOwner); const me = B.defending ? d : a, foe = B.defending ? a : d;
        const el = $('bt-me'); if (el) el.textContent = me; const fe = $('bt-foe'); if (fe) fe.textContent = foe; const te = $('bt-time'); if (te) { const left = Math.max(0, B.limit - B.t); te.textContent = Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0'); }
        if (B.t < 4) return;
        const tc = B.siege && buildings.some(b => b.owner === B.defOwner && b.type === 'town_center' && b.hp > 0);
        if (d === 0 && !tc) return finish('att');
        if (a === 0) return finish('def');
        if (B.t > B.limit) finish('def');
    };
    const _cv = checkVictoryConditions; checkVictoryConditions = function () { if (B) return; return _cv.apply(this, arguments); };
    const _go = triggerGameOver; triggerGameOver = function (v) { if (B) return; return _go.apply(this, arguments); };
    // a plain battle AI for the enemy side: every few seconds idle soldiers go for the nearest foe
    const _ai = updateEnemyAI;
    updateEnemyAI = function (fac, dt) {
        if (!B) return _ai(fac, dt); if (B.over) return;
        fac.t52 = (fac.t52 || 0) + dt; if (fac.t52 < 2.2) return; fac.t52 = 0;
        const myUnits = units.filter(u => u.owner === fac.id && u.hp > 0 && !u.naval);
        // defenders hold their ground until the enemy gets near; attackers always advance
        const attacker = fac.id === B.attOwner;
        myUnits.forEach(u => {
            if (u.state === 'attacking' && u.targetEntityId != null) { const t = units.find(x => x.id === u.targetEntityId) || buildings.find(x => x.id === u.targetEntityId); if (t && t.hp > 0) return; }
            const range = attacker ? 1e5 : 420, t = findNearestEnemy(u.x, u.y, fac.id, range);
            if (t) { u.state = 'attacking'; u.targetEntityId = t.id; u.targetPos = null; }
            else if (attacker) { const tc = buildings.find(b => b.owner === B.defOwner); if (tc) { u.state = 'attacking'; u.targetEntityId = tc.id; u.targetPos = null; } }
        });
    };

    // ---- coming back: apply the result to the map
    window.CAMP52_BACK = function () {
        let res = null, desc = null; try { res = JSON.parse(localStorage.getItem(RES) || 'null'); desc = JSON.parse(localStorage.getItem(DESC) || 'null'); } catch (x) { }
        localStorage.removeItem(RES); localStorage.removeItem(DESC);
        if (!res || !desc) return null;
        const S = C.state(); const e = C.engagement(desc.civ, desc.from, desc.to, desc.ids);
        const report = C.finishBattle(e, res); S.pending = null; C.save(); return { report, e };
    };
})();
