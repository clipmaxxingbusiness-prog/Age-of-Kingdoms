// =====================================================================
// v32.0 — fixes: boars no longer wipe out bases, buildings can't be walked through
// =====================================================================
(function () {
    'use strict';
    // ---- 1. boars: still dangerous, but they only charge what comes close, and the AI fights back
    try { ANIMAL_DEFS.boar.aggroRange = 170; } catch (e) { }
    let tickT = 0;
    const _ua = updateAnimals;
    updateAnimals = function (dt) {
        _ua(dt);
        tickT += dt; if (tickT < 0.7) return; tickT = 0;
        for (const a of animals) {
            if (a.state !== 'aggro' || !a.targetUnitId) continue;
            const def = ANIMAL_DEFS[a.type]; if (!def || !def.aggressive) continue;
            const victim = units.find(u => u.id === a.targetUnitId); if (!victim || victim.owner === 'player') continue;     // the human decides for himself
            const mine = units.filter(u => u.owner === victim.owner && u.hp > 0 && !u.garrisoned && Math.hypot(u.x - a.x, u.y - a.y) < 420);
            const soldiers = mine.filter(u => !u.canGather && !(UNIT_DEFS[u.type] && UNIT_DEFS[u.type].isPriest) && !u.isSiege29);
            let helpers = soldiers.slice(0, 6), need = 6 - helpers.length;
            if (need > 0) helpers = helpers.concat(mine.filter(u => u.type === 'villager' && u.state !== 'building' && Math.hypot(u.x - a.x, u.y - a.y) < 230).slice(0, need));
            for (const h of helpers) {
                if (h.targetEntityId === a.id && (h.state === 'attacking' || h.state === 'hunting')) continue;
                h.targetEntityId = a.id; h.targetPos = null; h.state = h.type === 'villager' ? 'hunting' : 'attacking';
            }
        }
    };

    // ---- 2. nobody stands on a roof: anything that ends up inside a building is pushed back out
    let ejT = 0;
    const _us = updateSimulation;
    updateSimulation = function (dt) {
        _us(dt);
        ejT += dt; if (ejT < 0.2) return; ejT = 0;
        const SOL = window.SOLID28; if (!SOL || !SOL.on) return; if (SOL.refresh) SOL.refresh(); if (!SOL.grid || !SOL.grid.size) return;
        for (const u of units) {
            if (u.hp <= 0 || u.naval || (UNIT_DEFS[u.type] && UNIT_DEFS[u.type].naval)) continue;
            const a = SOL.grid.get(Math.floor(u.x / 100) + ',' + Math.floor(u.y / 100)); if (!a) continue;
            for (const s of a) {
                if (s.k === 'c') { const dx = u.x - s.x, dy = u.y - s.y, d = Math.hypot(dx, dy); if (d < s.w - 4) { const k = (s.w + 2) / Math.max(d, 0.5); const nx = s.x + (d < 0.5 ? s.w + 2 : dx * k), ny = s.y + (d < 0.5 ? 0 : dy * k); if (!isWaterAt(nx, ny)) { u.x = nx; u.y = ny; } } continue; }
                if (s.k !== 'r') continue;
                const dx = u.x - s.x, dy = u.y - s.y, ox = s.w - Math.abs(dx), oy = s.h - Math.abs(dy);
                if (ox > 4 && oy > 4) { if (ox < oy) u.x += (dx >= 0 ? 1 : -1) * (ox + 6); else u.y += (dy >= 0 ? 1 : -1) * (oy + 6); }
            }
        }
    };

    // ---- 3. allies come to each other's help (and to the human's)
    let helpT = 0; const cool = {};
    const SOLDIER_OK = u => u.hp > 0 && !u.canGather && u.type !== 'villager' && !(UNIT_DEFS[u.type] && (UNIT_DEFS[u.type].isPriest || UNIT_DEFS[u.type].naval)) && !u.naval;
    const _us2 = updateSimulation;
    updateSimulation = function (dt) {
        _us2(dt);
        helpT += dt; if (helpT < 5) return; helpT = 0;
        try {
            const ids = Object.keys(factions), now = gameTime;
            for (const fid of ids) {
                const tc = buildings.find(b => b.owner === fid && b.type === 'town_center' && b.built !== false); if (!tc) continue;
                const foes = units.filter(u => u.owner !== fid && !isAllied(u.owner, fid) && SOLDIER_OK(u) && Math.hypot(u.x - tc.x, u.y - tc.y) < 620);
                if (foes.length < 3) continue;
                for (const aid of ids) {
                    if (aid === fid || aid === 'player' || !isAllied(aid, fid) || (cool[aid] || 0) > now) continue;
                    const atc = buildings.find(b => b.owner === aid && b.type === 'town_center'); if (!atc || Math.hypot(atc.x - tc.x, atc.y - tc.y) > 3600) continue;
                    if (units.some(u => u.owner !== aid && !isAllied(u.owner, aid) && SOLDIER_OK(u) && Math.hypot(u.x - atc.x, u.y - atc.y) < 520)) continue;   // busy at home
                    const army = units.filter(u => u.owner === aid && SOLDIER_OK(u) && (u.state === 'idle' || u.state === 'moving' || u.state === 'attacking'));
                    if (army.length < 4) continue;
                    cool[aid] = now + 25;
                    const cx = foes.reduce((s, u) => s + u.x, 0) / foes.length, cy = foes.reduce((s, u) => s + u.y, 0) / foes.length;
                    army.slice(0, Math.ceil(army.length * 0.8)).forEach((u, i) => { u.state = 'moving'; u.targetEntityId = null; u.targetPos = { x: cx + Math.cos(i) * 40, y: cy + Math.sin(i) * 40 }; });
                }
            }
        } catch (e) { }
    };

    // ---- 4. a colour helper must never throw while drawing (it used to make some soldiers vanish for a frame)
    const _shc = shadeHexColor;
    shadeHexColor = function (c, amt) { return typeof c === 'string' && c[0] === '#' ? _shc(c, amt) : (c || '#7a7a7a'); };
})();
