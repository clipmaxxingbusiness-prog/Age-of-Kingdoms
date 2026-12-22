// ======================================================================
// v24.0 — ship gameplay: docks, fishing, cargo, trade, combat rules, Lake map, AI navy
// ======================================================================

// ------------------------------------------------------------ Dock placement: on land, next to a body of water that is big enough to sail
function dockSite24(wx, wy, size) {
    if (!w24) return null;
    const half = size / 2;
    if (wx - half < TILE_SIZE || wy - half < TILE_SIZE || wx + half > MAP_WIDTH - TILE_SIZE || wy + half > MAP_HEIGHT - TILE_SIZE) return null;
    if (isWaterAt(wx, wy)) return null;
    for (const b of buildings) if (Math.abs(wx - b.x) < (size + b.size) / 2 - 4 && Math.abs(wy - b.y) < (size + b.size) / 2 - 4) return null;
    let best = null;
    for (let k = 0; k < 24; k++) {
        const a = k / 24 * Math.PI * 2; let run = 0, first = -1, comp = 0;
        for (let d = half - 6; d <= half + 150; d += 14) {
            const px = wx + Math.cos(a) * d, py = wy + Math.sin(a) * d;
            if (shipOK24(px, py)) { if (first < 0) { first = d; comp = waterComp24(px, py); } run++; } else if (first >= 0) break;
        }
        if (first < 0 || first > half + 34 || wsize24[comp] < 14) continue;
        const score = run * 10 - (first - half);
        if (!best || score > best.score) best = { score, ang: a, px: wx + Math.cos(a) * (first + 8), py: wy + Math.sin(a) * (first + 8), comp };
    }
    if (!best) return null;
    const p = nearestWater24(best.px, best.py, 3, best.comp); if (!p) return null;
    best.px = p.x; best.py = p.y; return best;
}
const _ivbl24 = isValidBuildLocation;
isValidBuildLocation = function (wx, wy, size) {
    if (typeof buildPlacementType !== 'undefined' && buildPlacementType === 'dock' && size === BUILDING_DEFS.dock.size) return !!dockSite24(wx, wy, size);
    return _ivbl24(wx, wy, size);
};
const _cb24 = createBuilding;
createBuilding = function (type, owner, x, y, built) {
    const b = _cb24(type, owner, x, y, built === undefined ? true : built);
    if (type === 'dock') {
        const s = dockSite24(x, y, b.size) || (function () { const p = nearestWater24(x, y, 8); const a = p ? Math.atan2(p.y - y, p.x - x) : 0; return { ang: a, px: p ? p.x : x, py: p ? p.y : y }; })();
        b.ang24 = s.ang; b.port24 = { x: s.px, y: s.py };
        const comp = waterComp24(s.px, s.py);
        for (let d = b.size / 2 + 92; d > b.size / 2 + 20; d -= 8) { const qx = x + Math.cos(s.ang) * d, qy = y + Math.sin(s.ang) * d; if (shipOK24(qx, qy) && waterComp24(qx, qy) === comp && shipOK24(qx + 14, qy) && shipOK24(qx - 14, qy) && shipOK24(qx, qy + 14) && shipOK24(qx, qy - 14)) { b.port24 = { x: qx, y: qy }; break; } }
    }
    return b;
};

// ------------------------------------------------------------ units: ship flags, spawn point, fishing as soon as they are launched
const _cu24 = createUnit;
createUnit = function (type, owner, x, y) {
    const u = _cu24(type, owner, x, y), d = UNIT_DEFS[type];
    if (d.naval) {
        u.naval = true; u.facing = Math.random() * 6.28;
        if (d.cap) u.cargo = [];
        if (d.kind24 === 'fishing') { u.maxCarry = unitStat(type, owner, 'carry') || 15; u.carryAmount = 0; u.carryType = 'food'; }
    }
    return u;
};
function spawnAt24(b, type, sx, sy) {
    if (!UNIT_DEFS[type].naval) return [sx, sy];
    const p = b.port24 || nearestWater24(b.x, b.y, 8) || { x: sx, y: sy };
    for (let t = 0; t < 12; t++) {
        const a = Math.random() * 6.28, r = t === 0 ? 0 : 14 + Math.random() * 26, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r;
        if (shipOK24(x, y) && waterComp24(x, y) === waterComp24(p.x, p.y)) return [x, y];
    }
    return [p.x, p.y];
}
function nearestFish24(x, y, maxD, comp) {
    let best = null, bd = maxD * maxD;
    for (const r of resourcesList) {
        if (r.type !== 'fish' || r.amount <= 0) continue;
        if (comp && waterComp24(r.x, r.y) !== comp) continue;
        const d = (r.x - x) * (r.x - x) + (r.y - y) * (r.y - y); if (d < bd) { bd = d; best = r; }
    }
    return best;
}
function startFishing24(u, node) { u.state = 'fishing24'; u.targetEntityId = node ? node.id : null; u.targetPos = null; }
const _upc24 = updatePopCaps;
updatePopCaps = function () {
    _upc24();
    units.forEach(s => { if (s.cargo && s.cargo.length && factions[s.owner]) factions[s.owner].pop += s.cargo.length; });
};

// ------------------------------------------------------------ combat rules: who can hit whom
function reachFromWater24(a, t) {
    const tr = t.entityType === 'building' ? t.size / 2 : (t.radius || 10), comp = waterComp24(a.x, a.y);
    const nw = nearestWater24(t.x, t.y, 14, comp); if (!nw) return false;
    return Math.hypot(nw.x - t.x, nw.y - t.y) <= (a.range || 0) + tr + 14;
}
function canHit24(a, t) {
    const ad = UNIT_DEFS[a.type]; if (!ad || !t) return true;
    const tn = t.entityType === 'unit' && !!(UNIT_DEFS[t.type] && UNIT_DEFS[t.type].naval);
    if (ad.naval) {
        if (ad.civilian24) return false;
        if (tn) return true;
        if (ad.kind24 === 'fire' && t.entityType !== 'building') return false;
        return reachFromWater24(a, t);
    }
    if (tn) return !!ad.isRanged;
    return true;
}
findNearestEnemy = function (wx, wy, owner, maxRange) {
    const att = curAtt24; let best = null, bd = maxRange;
    for (const u of units) {
        if (isAllied(u.owner, owner)) continue;
        const d = Math.hypot(u.x - wx, u.y - wy); if (d >= bd) continue;
        if (att && !canHit24(att, u)) continue;
        bd = d; best = u;
    }
    if (!best) {
        for (const b of buildings) {
            if (isAllied(b.owner, owner)) continue;
            const d = Math.hypot(b.x - wx, b.y - wy); if (d >= bd) continue;
            if (att && !canHit24(att, b)) continue;
            bd = d; best = b;
        }
    }
    return best;
};
const _hc24 = handleCombat;
handleCombat = function (u, dt) {
    const def = UNIT_DEFS[u.type];
    const t = units.find(x => x.id === u.targetEntityId) || buildings.find(x => x.id === u.targetEntityId);
    if (t && !isAllied(t.owner, u.owner) && !canHit24(u, t)) { u.targetEntityId = null; u.state = 'idle'; return; }
    if (def.kind24 === 'demo') return demoTick24(u, dt, t);
    curAtt24 = u;
    try { _hc24(u, dt); } finally { curAtt24 = null; }
};
function demoTick24(u, dt, t) {
    if (!t || isAllied(t.owner, u.owner)) {
        curAtt24 = u; const n = findNearestEnemy(u.x, u.y, u.owner, u.sight * 1.2); curAtt24 = null;
        if (!n) { u.state = 'idle'; u.targetEntityId = null; return; } t = n; u.targetEntityId = n.id;
    }
    const tr = t.entityType === 'building' ? t.size / 2 : t.radius;
    if (Math.hypot(t.x - u.x, t.y - u.y) > tr + u.radius + 12) { moveEntityTowards(u, t.x, t.y, u.speed, dt); return; }
    const sp = UNIT_DEFS[u.type].splash || 70;
    [...units, ...buildings].forEach(e => {
        if (isAllied(e.owner, u.owner) || e === u) return;
        const isN = e.entityType === 'unit' && UNIT_DEFS[e.type].naval; if (e.entityType === 'unit' && !isN) return;
        const d = Math.hypot(e.x - u.x, e.y - u.y) - (e.entityType === 'building' ? e.size / 2 : e.radius);
        if (d <= sp) applyDamage(e, u.atk + bonusDamage(u, e), u);
    });
    try { SoundEngine.playSFX('death', u.x, u.y); } catch (e) { }
    spawnParticle(u.x, u.y, '#f97316', 34); spawnParticle(u.x, u.y, '#facc15', 18); spawnParticle(u.x, u.y, '#e5e7eb', 12);
    u.hp = 0; applyDamage(u, 999999, null);
}

// ------------------------------------------------------------ the ship tick (fishing, trading, boarding)
function dockFor24(u) {
    const comp = waterComp24(u.x, u.y); let best = null, bd = 1e12;
    for (const b of buildings) {
        if (b.owner !== u.owner || b.type !== 'dock' || !b.built || !b.port24) continue;
        if (comp && waterComp24(b.port24.x, b.port24.y) !== comp) continue;
        const d = Math.hypot(b.x - u.x, b.y - u.y); if (d < bd) { bd = d; best = b; }
    }
    return best;
}
function shipTick24(u, dt) {
    const def = UNIT_DEFS[u.type];
    if (u.state === 'fishing24') {
        let node = resourcesList.find(r => r.id === u.targetEntityId && r.type === 'fish' && r.amount > 0);
        if (!node) {
            node = nearestFish24(u._fx || u.x, u._fy || u.y, 480, waterComp24(u.x, u.y));
            if (!node) { if (u.carryAmount > 0) u.state = 'returning24'; else u.state = 'idle'; return; }
            u.targetEntityId = node.id;
        }
        u._fx = node.x; u._fy = node.y;
        const d = Math.hypot(node.x - u.x, node.y - u.y), reach = node.radius + u.radius + 26;
        if (d > reach) { moveShip24(u, node.x, node.y, u.speed, dt); return; }
        u.facing = Math.atan2(node.y - u.y, node.x - u.x);
        u._gfT = (u._gfT || 0) - dt; if (u._gfT <= 0) { u._gf = unitStat(u.type, u.owner, 'gatherFish'); u._mc = unitStat(u.type, u.owner, 'carry') || 15; u._gfT = 2; }
        const take = Math.min(node.amount, 0.8 * (u._gf || 1) * dt);
        node.amount -= take; u.carryAmount = (u.carryAmount || 0) + take; u.workT24 = (u.workT24 || 0) + dt;
        if (node.amount <= 0) resourcesList = resourcesList.filter(r => r !== node);
        if (u.carryAmount >= (u._mc || 15) - 0.01 || node.amount <= 0 && u.carryAmount >= 4) u.state = 'returning24';
    } else if (u.state === 'returning24') {
        const dock = dockFor24(u);
        if (!dock) { u.state = 'idle'; if (u.owner === 'player') showToast('Your Fishing Ship needs a Dock to unload the fish.', 'amber'); return; }
        const p = dock.port24;
        if (Math.hypot(p.x - u.x, p.y - u.y) > 34) { moveShip24(u, p.x, p.y, u.speed, dt); return; }
        const fac = factions[u.owner], amt = Math.floor(u.carryAmount || 0);
        if (fac && amt > 0) { fac.resources.food += amt; if (u.owner === 'player') spawnFloatingText(dock.x, dock.y - 40, `+${amt} 🐟`, '#fde68a'); }
        u.carryAmount = 0; u.state = 'fishing24';
    } else if (u.state === 'trade24') {
        const dst = buildings.find(b => b.id === u.tradeDst24 && b.built), src = buildings.find(b => b.id === u.tradeSrc24 && b.built);
        if (!dst || !src) { u.state = 'idle'; return; }
        const p = dst.port24;
        if (Math.hypot(p.x - u.x, p.y - u.y) > 34) { moveShip24(u, p.x, p.y, u.speed, dt); return; }
        const tiles = Math.hypot(dst.x - src.x, dst.y - src.y) / TILE_SIZE, gold = Math.round(tiles * 2.6 * (1 + ((factions[u.owner] || {}).age || 1) * 0.12) * (unitStat(u.type, u.owner, 'gatherFish') || 1));
        factions[u.owner].resources.gold += gold; if (u.owner === 'player') { spawnFloatingText(dst.x, dst.y - 40, `+${gold} 🪙`, '#facc15'); try { SoundEngine.playSFX('ui'); } catch (e) { } }
        u.tradeSrc24 = dst.id; u.tradeDst24 = src.id;
    }
}
function boardTick24() {
    for (const u of units) {
        if (!u.board24) continue;
        const ship = units.find(s => s.id === u.board24);
        if (!ship || !ship.cargo || ship.cargo.length >= UNIT_DEFS[ship.type].cap) { u.board24 = null; continue; }
        if (Math.hypot(ship.x - u.x, ship.y - u.y) < ship.radius + u.radius + 74) {
            ship.cargo.push(u); u.board24 = null; u.state = 'idle'; u.targetPos = null; u.targetEntityId = null;
            units = units.filter(x => x !== u); selectedEntities = selectedEntities.filter(x => x !== u);
            updatePopCaps(); try { SoundEngine.playSFX('ui'); } catch (e) { }
            if (ship.owner === 'player') spawnFloatingText(ship.x, ship.y - 28, `${ship.cargo.length}/${UNIT_DEFS[ship.type].cap}`, '#bae6fd');
            break;   // one unit per frame keeps the loop safe
        } else if (u.state === 'idle') { u.state = 'moving'; u.targetPos = { x: ship.x, y: ship.y }; }
    }
}
function unloadShip24(ship, quiet) {
    if (!ship.cargo || !ship.cargo.length) { if (!quiet && ship.owner === 'player') showToast('Nobody is aboard.', 'amber'); return 0; }
    let n = 0;
    for (const u of [...ship.cargo]) {
        let spot = null;
        for (let rad = 40; rad <= 112 && !spot; rad += 18) for (let a = Math.random() * 6.28, k = 0; k < 24 && !spot; k++) {
            const x = ship.x + Math.cos(a + k * 0.449) * rad, y = ship.y + Math.sin(a + k * 0.449) * rad;
            if (!isWaterAt(x, y) && !isBlockedForUnit(x, y, u.owner) && x > 40 && y > 40 && x < MAP_WIDTH - 40 && y < MAP_HEIGHT - 40) spot = { x, y };
        }
        if (!spot) continue;
        u.x = spot.x; u.y = spot.y; u.state = 'idle'; units.push(u); ship.cargo.splice(ship.cargo.indexOf(u), 1); n++;
    }
    updatePopCaps();
    if (!quiet && ship.owner === 'player') showToast(n ? `${n} unit${n > 1 ? 's' : ''} landed.` : 'Sail right up to the shore (within 2 tiles) to unload.', n ? 'emerald' : 'amber');
    return n;
}
const _uu24 = updateUnits;
updateUnits = function (dt) {
    const prev = new Map(); units.forEach(u => { if (u.naval) prev.set(u.id, [u.x, u.y]); });
    _uu24(dt);
    units.forEach(u => {
        if (!u.naval) return;
        if (!shipOK24(u.x, u.y)) {            // never leave the water: step back, or hop to the nearest water
            const p = prev.get(u.id);
            if (p && shipOK24(p[0], p[1])) { u.x = p[0]; u.y = p[1]; } else { const w = nearestWater24(u.x, u.y, 8); if (w) { u.x = w.x; u.y = w.y; } }
        }
        shipTick24(u, dt);
    });
    boardTick24();
};
// a transport that sinks takes the passengers with it; a sunk ship leaves some floating wood
const _ad24 = applyDamage;
applyDamage = function (target, rawDmg, attacker) {
    const wasShip = target && target.naval && target.hp > 0;
    _ad24(target, rawDmg, attacker);
    if (wasShip && target.hp <= 0) { spawnParticle(target.x, target.y, '#78350f', 14); spawnParticle(target.x, target.y, '#e5e7eb', 10); }
};

// ------------------------------------------------------------ right-click orders
function fishAt24(wx, wy) { return resourcesList.find(r => r.type === 'fish' && Math.hypot(r.x - wx, r.y - wy) <= r.radius + 14); }
const _irc24 = issueRightClickCommand;
issueRightClickCommand = function (wx, wy) {
    const sel = selectedEntities.filter(e => e.entityType === 'unit' && e.owner === 'player');
    if (!sel.length) return _irc24(wx, wy);
    const ships = sel.filter(u => u.naval), land = sel.filter(u => !u.naval);
    // land units climb aboard a Transport Ship
    if (land.length) {
        const tr = units.find(s => s.owner === 'player' && s.cargo && Math.hypot(s.x - wx, s.y - wy) <= s.radius + 16);
        if (tr) {
            const free = UNIT_DEFS[tr.type].cap - tr.cargo.length - units.filter(x => x.board24 === tr.id).length;
            if (free <= 0) { showToast('The Transport Ship is full.', 'amber'); return; }
            land.slice(0, free).forEach(u => { u.board24 = tr.id; u.state = 'moving'; u.targetPos = { x: tr.x, y: tr.y }; u.targetEntityId = null; });
            try { SoundEngine.playSFX('move'); } catch (e) { } return;
        }
        if (!ships.length) {
            const f = fishAt24(wx, wy);
            if (f) { showToast('Only Fishing Ships can catch fish. Build a Dock!', 'amber'); return; }
            return _irc24(wx, wy);
        }
    }
    if (!ships.length) return _irc24(wx, wy);
    const eU = units.find(u => !isAllied(u.owner, 'player') && Math.hypot(u.x - wx, u.y - wy) <= u.radius + 14);
    const eB = !eU && buildings.find(b => !isAllied(b.owner, 'player') && Math.abs(wx - b.x) <= b.size / 2 && Math.abs(wy - b.y) <= b.size / 2);
    const tgt = eU || eB, fish = fishAt24(wx, wy);
    const ownDock = buildings.find(b => b.owner === 'player' && b.type === 'dock' && b.built && Math.abs(wx - b.x) <= b.size / 2 + 6 && Math.abs(wy - b.y) <= b.size / 2 + 6);
    ships.forEach((s, idx) => {
        const d = UNIT_DEFS[s.type];
        if (tgt && !d.civilian24 && canHit24(s, tgt)) { s.state = 'attacking'; s.targetEntityId = tgt.id; return; }
        if (fish && d.kind24 === 'fishing') { startFishing24(s, fish); return; }
        if (ownDock && d.kind24 === 'fishing' && s.carryAmount > 0) { s.state = 'returning24'; return; }
        if (ownDock && d.kind24 === 'trade') {
            const src = buildings.filter(b => b.owner === 'player' && b.type === 'dock' && b.built && b !== ownDock && waterComp24(b.port24.x, b.port24.y) === waterComp24(ownDock.port24.x, ownDock.port24.y))
                .sort((a, b2) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b2.x - s.x, b2.y - s.y))[0];
            if (!src || Math.hypot(src.x - ownDock.x, src.y - ownDock.y) < 6 * TILE_SIZE) { showToast('Trade needs two of your Docks on the same water, far apart.', 'amber'); return; }
            s.state = 'trade24'; s.tradeSrc24 = src.id; s.tradeDst24 = ownDock.id; return;
        }
        const ang = idx / Math.max(1, ships.length) * 6.283, sp = ships.length > 1 ? 26 : 0;
        s.state = 'moving'; s.targetPos = { x: wx + Math.cos(ang) * sp, y: wy + Math.sin(ang) * sp }; s.targetEntityId = null; s.noAuto22 = false;
    });
    try { SoundEngine.playSFX('move'); } catch (e) { }
    if (land.length) { const keep = selectedEntities; selectedEntities = land; try { _irc24(wx, wy); } finally { selectedEntities = keep; } }
};

// ------------------------------------------------------------ command panel: Dock button for villagers, ship orders
const _rcp24 = refreshCommandPanel;
refreshCommandPanel = function () {
    _rcp24();
    const first = selectedEntities[0]; if (!first || first.owner !== 'player') return;
    const grid = document.getElementById('command-grid'), hoverCost = document.getElementById('hover-cost'), pFac = getPlayerFaction();
    if (first.entityType === 'unit' && UNIT_DEFS[first.type].canBuild) {
        const bd = BUILDING_DEFS.dock, locked = pFac.age < bd.ageReq;
        grid.appendChild(createCommandButton(bd.icon, bd.name, locked ? `Age ${bd.ageReq}` : formatCostText(bldCost('dock', 'player')), locked, () => startBuildPlacement('dock'), () => { hoverCost.innerHTML = `Dock: ${formatCostText(bldCost('dock', 'player'))} — build on a shore to launch ships`; }));
    } else if (first.entityType === 'unit' && first.naval) {
        document.getElementById('command-title').textContent = 'FLEET ORDERS';
        const d = UNIT_DEFS[first.type];
        if (first.cargo) {
            const ships = selectedEntities.filter(s => s.cargo);
            const n = ships.reduce((a, s) => a + s.cargo.length, 0);
            grid.appendChild(createCommandButton('🏖️', 'Unload', `${n} aboard`, !n, () => { ships.forEach(s => unloadShip24(s)); refreshCommandPanel(); }, () => { hoverCost.textContent = 'Land everybody on the nearest shore. Right-click a ship with soldiers or villagers selected to board it.'; }));
        }
        if (d.kind24 === 'fishing') grid.appendChild(createCommandButton('🐟', 'Fish', 'right-click fish', true, () => { }, () => { hoverCost.textContent = 'Right-click a school of fish. Catches are dropped off at a Dock.'; }));
        if (d.kind24 === 'trade') grid.appendChild(createCommandButton('🪙', 'Trade', 'right-click a Dock', true, () => { }, () => { hoverCost.textContent = 'Right-click one of your Docks: the cog sails between two Docks and earns gold by distance.'; }));
    }
};
// keep the unload button's count fresh when units board
let lastCargo24 = '';
const _rg24 = renderGame;
renderGame = function () {
    _rg24();
    const k = selectedEntities.filter(s => s.cargo).map(s => s.id + ':' + s.cargo.length).join(',');
    if (k !== lastCargo24) { lastCargo24 = k; if (k) try { refreshCommandPanel(); } catch (e) { } }
};

// ------------------------------------------------------------ patched base functions come from build24.py: spawn, auto-attack, AI lists
// ------------------------------------------------------------ fish, the Lake Country map and the lobby
function carveLake24() {
    const cx = MAP_COLS / 2, cy = MAP_ROWS / 2, a = MAP_COLS * 0.30, b = MAP_COLS * 0.16, ang = 0.86 + (Math.random() - 0.5) * 0.25, ph = Math.random() * 6.28, ca = Math.cos(ang), sa = Math.sin(ang);
    for (let r = 0; r < MAP_ROWS; r++) for (let c = 0; c < MAP_COLS; c++) {
        const dx = c + 0.5 - cx, dy = r + 0.5 - cy, u = dx * ca + dy * sa, v = -dx * sa + dy * ca, t = Math.atan2(v / b, u / a);
        const k = 1 + 0.12 * Math.sin(3 * t + ph) + 0.07 * Math.sin(5 * t + ph * 2);
        if ((u / a) * (u / a) + (v / b) * (v / b) < k * k) mapGrid[r][c] = TERRAIN.WATER;
    }
}
(function () {
    const sel = document.getElementById('select-map-type'); if (!sel || sel.querySelector('option[value="lake"]')) return;
    const o = document.createElement('option'); o.value = 'lake'; o.textContent = 'Lake Country (big lake, ships)'; sel.appendChild(o);
})();
const _ig24 = initGame;
initGame = function () {
    _ig24();
    buildWater24();
    // fish: a few schools in every body of water that is big enough
    const C = MAP_COLS, bodies = {};
    for (let i = 0; i < C * MAP_ROWS; i++) if (wc24[i] && wsize24[wc24[i]] >= 14) (bodies[wc24[i]] = bodies[wc24[i]] || []).push(i);
    Object.keys(bodies).forEach(id => {
        const cells = bodies[id].filter(i => { const x = i % C, y = (i / C) | 0; return wt24(x - 1, y) && wt24(x + 1, y) && wt24(x, y - 1) && wt24(x, y + 1); });
        if (!cells.length) return;
        const schools = Math.max(2, Math.min(18, Math.round(wsize24[id] / 38)));
        for (let s = 0; s < schools; s++) {
            const i = cells[Math.floor(Math.random() * cells.length)], bx = ((i % C) + 0.5) * TILE_SIZE, by = (((i / C) | 0) + 0.5) * TILE_SIZE, n = 3 + Math.floor(Math.random() * 2);
            for (let k = 0; k < n; k++) {
                const x = bx + (Math.random() - 0.5) * 46, y = by + (Math.random() - 0.5) * 46; if (!shipOK24(x, y)) continue;
                if (resourcesList.some(r => r.type === 'fish' && Math.hypot(r.x - x, r.y - y) < 20)) continue;
                resourcesList.push({ id: nextEntityId++, type: 'fish', x, y, amount: 250, maxAmount: 250, radius: 12, variant: k % 2 });
            }
        }
    });
};
const _grc24 = typeof getResourceColor === 'function' ? getResourceColor : null;
if (_grc24) getResourceColor = function (t) { return t === 'fish' ? '#7dd3fc' : _grc24(t); };
const _ssb24 = startSkirmishBattle;
startSkirmishBattle = function () {
    _ssb24();
    if (skirmishConfig.mapType === 'lake') { try { showToast('Lake Country: build a Dock on the shore, then fish, trade and fight on the water!', 'amber'); } catch (e) { } }
};

// ------------------------------------------------------------ the AI builds a dock, fishes a little and keeps a small fleet
function aiNaval24(fac) {
    const fId = fac.id, tc = buildings.find(b => b.owner === fId && b.type === 'town_center' && b.built); if (!tc || !w24) return;
    let dock = buildings.find(b => b.owner === fId && b.type === 'dock');
    if (!dock) {
        if (gameTime < 200 || fac.dockTry24 > 3 || fac.resources.wood < bldCost('dock', fId).wood + 120) return;
        fac.dockTry24 = (fac.dockTry24 || 0) + 1;
        let best = null, bd = 1e12;
        for (let t = 0; t < 140; t++) {
            const a = Math.random() * 6.283, d = 120 + Math.random() * 900, x = tc.x + Math.cos(a) * d, y = tc.y + Math.sin(a) * d;
            const s = dockSite24(x, y, BUILDING_DEFS.dock.size); if (!s || wsize24[s.comp] < 30) continue;
            if (d < bd) { bd = d; best = { x, y }; }
        }
        if (!best) { fac.dockTry24 = 99; return; }
        const vill = units.filter(u => u.owner === fId && u.type === 'villager').sort((p, q) => Math.hypot(p.x - best.x, p.y - best.y) - Math.hypot(q.x - best.x, q.y - best.y))[0];
        if (!vill) return;
        spendResources(fId, bldCost('dock', fId));
        const nb = createBuilding('dock', fId, best.x, best.y, false); buildings.push(nb); vill.state = 'building'; vill.targetEntityId = nb.id; fac.dockTry24 = 0; return;
    }
    if (!dock.built || dock.queue.length >= 2) return;
    const ships = units.filter(u => u.owner === fId && u.naval);
    const fishers = ships.filter(s => UNIT_DEFS[s.type].kind24 === 'fishing').length;
    const war = ships.filter(s => UNIT_DEFS[s.type].atk > 0).length, noU = CIV_DEFS[fac.civ].noUnits || [];
    const fish = nearestFish24(dock.port24.x, dock.port24.y, 700, waterComp24(dock.port24.x, dock.port24.y));
    const tryTrain = k => { if (!UNIT_DEFS[k] || noU.includes(k) || civLacks(fac.civ, k) || unitLockText17(k, fac)) return false; if (fac.resources.wood < unitCost(k, fId).wood + 120) return false; if (!canAfford(fId, unitCost(k, fId))) return false; queueUnitTraining(dock, k); return true; };
    if (fish && fishers < 3 + (fac.age >= 3 ? 2 : 0) && tryTrain('fishing_ship')) return;
    if (fac.age >= 2 && war < 3 + Math.floor(gameTime / 400) && gameTime > 420) {
        const uu = UU_SHIP24[fac.civ];
        const k = (uu && Math.random() < 0.4) ? uu : (fac.age >= 4 && Math.random() < 0.3 && fac.upgrades.chemistry ? 'cannon_galleon' : (Math.random() < 0.2 ? 'fire_galley' : 'galley'));
        tryTrain(k);
    }
}
const _ai24 = updateEnemyAI;
updateEnemyAI = function (fac, dt) {
    _ai24(fac, dt);
    fac._t24 = (fac._t24 || 0) + dt; if (fac._t24 < 5) return; fac._t24 = 0;
    try { aiNaval24(fac); } catch (e) { console.warn('ai naval', e); }
    // new fishing ships go fishing; warships hunt visible enemy ships / shore buildings from time to time
    units.forEach(s => {
        if (s.owner !== fac.id || !s.naval) return;
        const d = UNIT_DEFS[s.type];
        if (d.kind24 === 'fishing' && s.state === 'idle') { const f = nearestFish24(s.x, s.y, 900, waterComp24(s.x, s.y)); if (f) startFishing24(s, f); }
        else if (d.atk > 0 && s.state === 'idle' && Math.random() < 0.25) {
            const comp = waterComp24(s.x, s.y); let tgt = null, bd = 1e12;
            [...units.filter(u => u.naval && !isAllied(u.owner, fac.id)), ...buildings.filter(b => !isAllied(b.owner, fac.id) && b.type === 'dock')].forEach(e => {
                const w = e.naval ? waterComp24(e.x, e.y) : waterComp24(e.port24 ? e.port24.x : e.x, e.port24 ? e.port24.y : e.y);
                if (w !== comp) return; const dd = Math.hypot(e.x - s.x, e.y - s.y); if (dd < bd) { bd = dd; tgt = e; }
            });
            if (tgt) { s.state = 'attacking'; s.targetEntityId = tgt.id; }
        }
    });
};
