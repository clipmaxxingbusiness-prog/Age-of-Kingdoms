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
        const cap = lowMem ? 480 : 900; let tot = 0; list.forEach(q => { if (clsOf(q.t) !== 'siege') tot += q.n * C.menPer(q.t); });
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
    function spawnDivision(d, owner, side, x, y, tag, dirX) {
        const n = d.men, cav = d.cls === 'cav', sp = cav ? 42 : 30;
        const perRank = d.cls === 'siege' ? 3 : cav ? 10 : 14, ranks = Math.ceil(n / perRank); let left = n;
        const id = 'd' + (++divN); const mem = [];
        for (let r = 0; r < ranks; r++) {
            const c = Math.ceil(left / (ranks - r)); left -= c;
            for (let i = 0; i < c; i++) {
                const px = x - dirX * r * sp * .95, py = y + (i - (c - 1) / 2) * (d.cls === 'siege' ? 70 : sp);
                const u = createUnit(ok(d.q.t), owner, Math.max(60, Math.min(MAP_WIDTH - 60, px)), Math.max(60, Math.min(MAP_HEIGHT - 60, py)));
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
        const SEG = 42, NX = 16, NY = 22, x0 = cx - NX * SEG / 2, y0 = cy - NY * SEG / 2, F = factions[owner];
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
        skirmishConfig.mapChoice29 = pr.map || 'river'; skirmishConfig.mapType = pr.map || 'river'; skirmishConfig.mapSize = 'small';
        skirmishConfig.trade50 = 'none'; let fcol = C.COLORS[foeCiv] || '#b03a2e'; if (fcol === skirmishConfig.playerColor || foeCiv === S.civ) fcol = '#b03a2e';
        skirmishConfig.bots = [{ civ: foeCiv, team: 2, color: fcol, diff: 'moderate' }];
        window.CS_PAUSE = false; try { paused22 = false; } catch (x) { }
        startSkirmishBattle();
        // a battlefield: no gold, stone, berries or fish; only the trees (and the lie of the land), with a clearing for the two armies
        animals = []; selectedEntities = [];
        units = units.filter(u => u.owner !== 'player' && u.owner !== 'bot_1'); buildings = buildings.filter(b => b.owner !== 'player' && b.owner !== 'bot_1');
        ['player', 'bot_1'].forEach(o => { const F = factions[o]; if (F) { Object.keys(F.resources).forEach(k => F.resources[k] = 0); } });
        const cx = MAP_WIDTH / 2, cy = MAP_HEIGHT / 2, gap = Math.min(MAP_WIDTH * .26, 940);
        resourcesList = resourcesList.filter(r => r.type === 'wood' && !(Math.abs(r.x - cx) < gap + 700 && Math.abs(r.y - cy) < 1250 && ((r.x * 7 + r.y * 13) % 10) < 8));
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
            const inside = []; const blocks = [[fort.x0 + 150, cy - 220], [fort.x0 + 150, cy + 220], [fort.x0 + 440, cy - 220], [fort.x0 + 440, cy + 220]];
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
    const cst = document.createElement('style'); cst.textContent = `#dv52{position:fixed;left:50%;bottom:274px;transform:translateX(-50%);z-index:38;display:none;gap:6px;max-width:92vw;flex-wrap:wrap;justify-content:center;pointer-events:none}
#dv52.on{display:flex}#dv52 .cd{pointer-events:auto;cursor:pointer;width:64px;padding:4px 3px 5px;background:linear-gradient(180deg,rgba(46,32,16,.92),rgba(20,13,6,.92));border:1px solid #8a6528;border-radius:4px;text-align:center;color:#f1e2bd;font:700 10px/1.15 'IM Fell English',Georgia,serif;position:relative}
#dv52 .cd:hover{border-color:#ffe08a}#dv52 .cd.sel{border-color:#ffe08a;box-shadow:0 0 0 1px #ffe08a,0 0 10px rgba(255,224,138,.5)}#dv52 .cd.dead{opacity:.35;pointer-events:none}
#dv52 .cd .ic{font-size:22px;line-height:26px}#dv52 .cd .hp{height:4px;background:#3b2a14;margin-top:3px;border-radius:2px;overflow:hidden}#dv52 .cd .hp i{display:block;height:100%;background:linear-gradient(90deg,#a8321f,#e6b84a,#4fae4f)}`;
    document.head.appendChild(cst);
    const GL = { inf: '🗡️', rng: '🏹', cav: '🐎', siege: '🪵' };
    const UNAME = t => { try { return (UNIT_DEFS[t].name || t); } catch (x) { return t; } };
    function mine() { return Object.values(DIV).filter(d => d.owner === 'player'); }
    function buildCards() {
        cards.innerHTML = mine().map(d => `<div class="cd" data-d="${d.id}"><div class="ic">${GL[d.cls]}</div>${UNAME(d.t).slice(0, 11)}<br><span class="n">${d.men0}</span><div class="hp"><i style="width:100%"></i></div></div>`).join(''); cards.classList.add('on');
        cards.querySelectorAll('.cd').forEach(el => { el.onclick = ev => selDiv(el.dataset.d, ev.shiftKey); el.ondblclick = () => { const m = aliveOf(el.dataset.d); if (m.length) centerCameraOn(m[0].x, m[0].y); }; });
    }
    const aliveOf = id => { const d = DIV[id]; if (!d) return []; return units.filter(u => u.div52 === id && u.hp > 0); };
    function selDiv(id, add) { const m = aliveOf(id); if (!m.length) return; selectedEntities = add ? selectedEntities.concat(m.filter(u => !selectedEntities.includes(u))) : m; try { updateSelectionUI(); SoundEngine.playSFX('select_unit'); } catch (x) { } }
    function refreshCards() {
        const cnt = {}; units.forEach(u => { if (u.div52 && u.hp > 0) cnt[u.div52] = (cnt[u.div52] || 0) + 1; });
        const sel = new Set(selectedEntities.map(u => u.div52).filter(Boolean));
        cards.querySelectorAll('.cd').forEach(el => { const d = DIV[el.dataset.d], n = cnt[d.id] || 0; el.querySelector('.n').textContent = n + ' / ' + d.men0; el.querySelector('.hp i').style.width = Math.round(100 * n / d.men0) + '%'; el.classList.toggle('dead', !n); el.classList.toggle('sel', sel.has(d.id)); });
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

    function count(o, tag) { return units.filter(u => u.owner === o && u.hp > 0).length; }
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
        rep.innerHTML = `<div class="bx"><h1>${mineWon ? 'VICTORY' : 'DEFEAT'}</h1><p>${C.BYID[e.id].name}</p><p>Your army: ${start} men went in, <b style="color:#ffe08a">${mine_}</b> are left standing.</p><span class="b" id="br-go">Return to the map</span></div>`; rep.classList.add('on');
        $('br-go').onclick = () => { try { sessionStorage.setItem('eaw_camp52_open', '1'); } catch (x) { } location.reload(); };
    }

    // ---- the enemy commander: moves whole divisions as blocks, then lets them fight
    function bucket() { const m = {}; for (const u of units) if (u.div52 && u.hp > 0) (m[u.div52] = m[u.div52] || []).push(u); return m; }
    const cen = a => { let x = 0, y = 0; a.forEach(u => { x += u.x; y += u.y; }); return { x: x / a.length, y: y / a.length }; };
    function think(bk) {
        const all = Object.values(DIV).filter(d => bk[d.id]); all.forEach(d => { d.c = cen(bk[d.id]); d.alive = bk[d.id].length; d.bearer = bk[d.id].reduce((b, u) => (!b || u.x * d.dir > b.x * d.dir || (u.x === b.x && u.id < b.id)) ? u : b, null).id; });
        const ai = all.filter(d => d.owner === 'bot_1'), foe = all.filter(d => d.owner === 'player');
        if (!ai.length || !foe.length) return;
        const attacker = id => id === B.attOwner;
        const gate = B.fort && B.fort.gate && B.fort.gate.hp > 0 ? B.fort.gate : null;
        const targetsB = buildings.filter(b => b.owner === B.defOwner && b.hp > 0);
        ai.forEach(d => {
            const mem = bk[d.id]; let best = null, bd = 1e9; foe.forEach(f => { let dd = Math.hypot(f.c.x - d.c.x, f.c.y - d.c.y); if (d.cls === 'cav' && (f.cls === 'rng' || f.cls === 'siege')) dd *= .55; if (dd < bd) { bd = dd; best = f; } });
            const att = attacker(d.owner), closest = bd;
            if (d.cls === 'siege') { // engines go for the walls and towers
                let tb = null, td = 1e9; targetsB.forEach(b => { const dd = Math.hypot(b.x - d.c.x, b.y - d.c.y) - (b.type === 'palisade_gate' ? 220 : 0); if (dd < td) { td = dd; tb = b; } });
                mem.forEach(u => { if (u.state === 'attacking' && u.targetEntityId != null) { const t = buildings.find(x => x.id === u.targetEntityId) || units.find(x => x.id === u.targetEntityId); if (t && t.hp > 0) return; } const t = tb || best && units.find(x => x.div52 === best.id && x.hp > 0); if (t) { u.state = 'attacking'; u.targetEntityId = t.id; u.targetPos = null; } });
                return;
            }
            const engage = d.cls === 'rng' ? 420 : d.cls === 'cav' ? 520 : 300;
            const hold = !att && closest > (B.siege ? 360 : 640) && B.t < (B.siege ? 99999 : 100);                 // defenders wait for the enemy to come
            if (closest <= engage || d.engaged) {
                d.engaged = closest <= engage * 1.6;
                mem.forEach(u => { if (u.state === 'attacking' && u.targetEntityId != null) { const t = units.find(x => x.id === u.targetEntityId) || buildings.find(x => x.id === u.targetEntityId); if (t && t.hp > 0) return; } const t = findNearestEnemy(u.x, u.y, u.owner, 600); if (t) { u.state = 'attacking'; u.targetEntityId = t.id; u.targetPos = null; } });
            } else if (!hold) {
                // march as a block toward the nearest enemy division (or the gate when a wall is in the way)
                let tx = best.c.x, ty = best.c.y;
                if (B.siege && att && gate && best.c.x > B.fort.x0 - 40) { tx = gate.x - 160; ty = gate.y; if (d.c.x > gate.x - 200) { tx = best.c.x; ty = best.c.y; } }
                const dd = Math.hypot(tx - d.c.x, ty - d.c.y) || 1;
                if (d.g && !d.g.dead) { d.g.dest = { x: tx - (tx - d.c.x) / dd * (d.cls === 'rng' ? 300 : 0), y: ty - (ty - d.c.y) / dd * (d.cls === 'rng' ? 300 : 0) }; d.g.head = { x: (tx - d.c.x) / dd, y: (ty - d.c.y) / dd }; }
                else mem.forEach(u => { if (u.state !== 'attacking') { u.state = 'moving'; u.targetPos = { x: tx, y: ty }; u.targetEntityId = null; } });
            }
        });
        // a lone engine or soldier with nothing to do attacks whatever is nearest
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
