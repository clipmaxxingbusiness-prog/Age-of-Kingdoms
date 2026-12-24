// ======================================================================
// 0.5.0 — BANDIT CAMPS: neutral, hostile to everybody, guarding loot (and the rich iron & coal fields).
//   clear a camp (kill the guards, smash the tower and huts) and the nearest army takes the loot.
//   lobby: "Bandit camps" None / Few / Some / Many (default Some).  Not used in story missions, grand-campaign battles or multiplayer.
// ======================================================================
(function () {
    'use strict';
    const A = window.G64 = window.G64 || {};
    window.skirmishConfig && (skirmishConfig.bandits64 = skirmishConfig.bandits64 || 'some');
    const rnd = (a, b) => a + Math.random() * (b - a);

    // ---- lobby selector
    function lobby() {
        try {
            if (document.getElementById('select-bandits64')) return true;
            const ms = document.getElementById('select-trade50') || document.getElementById('select-mount47'); if (!ms) return false;
            const wrap = ms.parentElement, w2 = document.createElement('div'); w2.style.cssText = 'margin-top:8px';
            w2.innerHTML = '<label style="display:block;font-size:12px;opacity:.85;margin-bottom:3px">☠ Bandit camps (neutral — loot for whoever clears them)</label>';
            const s = document.createElement('select'); s.id = 'select-bandits64'; s.className = ms.className; s.style.cssText = ms.style.cssText;
            s.innerHTML = '<option value="none">None</option><option value="few">Few</option><option value="some">Some</option><option value="many">Many</option>';
            s.value = skirmishConfig.bandits64 || 'some'; s.addEventListener('change', () => { skirmishConfig.bandits64 = s.value; }); w2.appendChild(s);
            wrap.parentElement.insertBefore(w2, wrap.nextSibling);
            return true;
        } catch (e) { return true; }
    }
    { const t = setInterval(() => { if (lobby()) clearInterval(t); }, 500); }

    // ---- the bandits themselves
    function faction() {
        if (factions.bandits) return factions.bandits;
        return factions.bandits = { id: 'bandits', name: 'Bandits', isHuman: true, civ: 'cumans', color: '#6b4a2b', team: 'bandits', age: 2, resources: { wood: 0, food: 0, gold: 0, stone: 0, iron: 0, coal: 0 }, pop: 0, maxPop: 300, upgrades: {}, aiTimers: { build: 0, train: 0, attack: 0, age: 0 }, eliminated: false };
    }
    let camps = [], seededFor = null, tick = 0;
    const MIX = [['militia', 5], ['archer', 3], ['skirmisher', 2], ['spearman', 2], ['crossbowman', 1]];
    function pickType() { let r = Math.random() * MIX.reduce((a, b) => a + b[1], 0); for (const m of MIX) { r -= m[1]; if (r <= 0) return m[0]; } return 'militia'; }
    function freeLand(x, y, r) {
        if (x < 260 || y < 260 || x > MAP_WIDTH - 260 || y > MAP_HEIGHT - 260) return false;
        try { if (isBlockedForUnit(x, y, 'player')) return false; if (isWaterAt(x, y)) return false; } catch (e) { return false; }
        for (const b of buildings) if (Math.hypot(b.x - x, b.y - y) < (b.type === 'town_center' ? 1150 : 330) + r) return false;
        return true;
    }
    function makeCamp(x, y, tier) {
        faction();
        const c = { x, y, tier, bld: [], ids: new Set(), done: false, seen: false };
        const mk = (t, bx, by) => { try { if (!isValidBuildLocation(bx, by, BUILDING_DEFS[t].size)) return null; const b = createBuilding(t, 'bandits', bx, by, true); b.camp64 = c; b.hp = b.maxHp = Math.round(b.maxHp * (t === 'watch_tower' ? 0.9 : 0.8)); buildings.push(b); c.bld.push(b); return b; } catch (e) { return null; } };
        mk('watch_tower', x, y);
        const huts = 2 + tier; for (let i = 0; i < huts; i++) { for (let t = 0; t < 12; t++) { const a = Math.random() * 6.283, d = rnd(90, 170); if (mk('house', x + Math.cos(a) * d, y + Math.sin(a) * d)) break; } }
        if (tier >= 2) { for (let i = 0; i < tier - 1; i++) for (let t = 0; t < 12; t++) { const a = Math.random() * 6.283, d = rnd(150, 230); if (mk('watch_tower', x + Math.cos(a) * d, y + Math.sin(a) * d)) break; } }
        const n = 7 + tier * 6;
        for (let i = 0; i < n; i++) {
            const a = Math.random() * 6.283, d = rnd(40, 150), u = createUnit(pickType(), 'bandits', x + Math.cos(a) * d, y + Math.sin(a) * d);
            u.hp = u.maxHp = Math.round(u.maxHp * (1 + 0.12 * tier)); u.camp64 = c; units.push(u); c.ids.add(u.id);
        }
        camps.push(c); return c;
    }
    function seedCamps() {
        if (!gameStarted || !factions.player || seededFor === factions.player) return; seededFor = factions.player; camps = []; delete factions.bandits;
        if (window.BATTLE52 || (window.MP && MP.role)) return;
        try { if (window.CAMP33 && CAMP33.state && CAMP33.state()) return; } catch (e) { }
        const mode = skirmishConfig.bandits64 || 'some'; if (mode === 'none') return;
        const base = { few: 0.6, some: 1, many: 1.6 }[mode] || 1, nF = Math.max(1, Math.round((MAP_COLS || 80) / 28 * base));
        const spots = []; const far = (x, y) => spots.every(s => Math.hypot(s.x - x, s.y - y) > 1000);
        // guards for the rich iron & coal fields first
        (A.fields || []).forEach(f => { for (let t = 0; t < 40; t++) { const a = Math.random() * 6.283, x = f.x + Math.cos(a) * 330, y = f.y + Math.sin(a) * 330; if (freeLand(x, y, 80) && far(x, y)) { spots.push({ x, y, tier: 2 }); break; } } });
        for (let i = 0, g = 0; g < 400 && spots.length < nF + (A.fields || []).length; g++) { const x = rnd(300, MAP_WIDTH - 300), y = rnd(300, MAP_HEIGHT - 300); if (freeLand(x, y, 80) && far(x, y)) spots.push({ x, y, tier: Math.random() < 0.3 ? 2 : 1 }); }
        spots.forEach(s => makeCamp(s.x, s.y, s.tier));
        if (camps.length && !A._bandToast) { A._bandToast = 1; try { showToast('☠ ' + camps.length + ' bandit camps lurk on this map. Clear one for loot.', 'amber'); } catch (e) { } }
    }
    function reward(c, who) {
        const t = c.tier, F = factions[who]; if (!F) return;
        const loot = { gold: 220 * t, food: 150 * t, wood: 120 * t, stone: 60 * t };
        if (!A.ancient) { loot.iron = 110 * t; loot.coal = 80 * t; }
        Object.keys(loot).forEach(k => { F.resources[k] = (F.resources[k] || 0) + loot[k]; });
        const txt = Object.keys(loot).map(k => '+' + loot[k] + ' ' + k).join(', ');
        try { showToast(who === 'player' || isAllied(who, 'player') ? '☠ Bandit camp cleared! Loot: ' + txt : '☠ ' + F.name + ' cleared a bandit camp.', who === 'player' ? 'green' : 'amber'); } catch (e) { }
        // the survivors' stash: a few of the bandits' men join... nobody. A relic of loot is enough.
    }
    function watch(dt) {
        tick += dt; if (tick < 1.5) return; tick = 0;
        const alive = new Set(); units.forEach(u => { if (u.owner === 'bandits') alive.add(u.id); });
        for (const c of camps) {
            if (c.done) continue;
            // leash: idle guards that wandered off go home
            for (const id of c.ids) { if (!alive.has(id)) { c.ids.delete(id); continue; } }
            units.forEach(u => { if (u.camp64 === c && u.owner === 'bandits' && (u.state === 'idle' ? Math.hypot(u.x - c.x, u.y - c.y) > 260 : Math.hypot(u.x - c.x, u.y - c.y) > 520 && !(u.targetPos && Math.hypot(u.targetPos.x - c.x, u.targetPos.y - c.y) < 300))) { u.state = 'moving'; u.targetPos = { x: c.x + rnd(-110, 110), y: c.y + rnd(-110, 110) }; u.targetEntityId = null; } });
            // first sight
            if (!c.seen) { const p = units.find(u => u.owner === 'player' && Math.hypot(u.x - c.x, u.y - c.y) < 480); if (p) { c.seen = true; try { showToast('☠ Bandit camp spotted' + (c.tier > 1 ? ' — a big one.' : '.') + ' Destroy it for loot.', 'amber'); } catch (e) { } } }
            const bl = c.bld.filter(b => buildings.includes(b) && b.hp > 0);
            if (bl.length === 0 && c.ids.size <= 1) {
                c.done = true; let best = null, bn = 0; const cnt = {};
                units.forEach(u => { if (u.owner !== 'bandits' && Math.hypot(u.x - c.x, u.y - c.y) < 650) cnt[u.owner] = (cnt[u.owner] || 0) + 1; });
                for (const k in cnt) if (cnt[k] > bn) { bn = cnt[k]; best = k; }
                if (best) reward(c, best);
            }
        }
    }
    const _us = updateSimulation;
    updateSimulation = function (dt) {
        try { seedCamps(); } catch (e) { if (!window.__b64) { window.__b64 = 1; console.warn('camps64', e); } }
        const r = _us.apply(this, arguments);
        if (dt) { try { watch(dt); } catch (e) { if (!window.__b64w) { window.__b64w = 1; console.warn('camps64w', e); } } }
        return r;
    };
    A.camps = () => camps;
})();
