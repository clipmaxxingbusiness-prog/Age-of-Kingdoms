<script>
// ======================================================================
// v9.0 — working farms, building audit fixes, redrawn military units
// ======================================================================

// ---------------------------------------------------------------------
// FARMS & ECONOMY
// ---------------------------------------------------------------------
const farmAlive = b => b && BUILDING_DEFS[b.type].isFarm && b.built && b.foodRemaining > 0;
const farmersOn = b => units.reduce((n, x) => n + ((x.targetEntityId === b.id && (x.state === 'gathering' || x.state === 'returning')) ? 1 : 0), 0);
function bestFarm(u) {
    let best = null, bs = Infinity;
    buildings.forEach(b => {
        if (b.owner !== u.owner || !farmAlive(b)) return;
        const s = Math.hypot(b.x - u.x, b.y - u.y) + farmersOn(b) * 70;
        if (s < bs) { bs = s; best = b; }
    });
    return best;
}
// Replaces the old "nearest food of any kind" lookup, so farmers keep farming
function pickNextResource(u) {
    const t = u.gatherType || 'wood';
    if (t === 'food' && u.lastFarmId != null) {
        const same = buildings.find(b => b.id === u.lastFarmId && farmAlive(b));
        return same || bestFarm(u);          // null => villager goes idle instead of wandering off
    }
    return findNearestResource(u.x, u.y, t);
}
// After finishing a building, villagers start working right away (like AoE2)
function afterBuildTask(u, bld) {
    const def = BUILDING_DEFS[bld.type];
    if (!UNIT_DEFS[u.type].canGather) { u.state = 'idle'; return; }
    if (def.isFarm) { u.state = 'gathering'; u.targetEntityId = bld.id; u.gatherType = 'food'; u.lastFarmId = bld.id; return; }
    const want = def.dropoff && def.dropoff.length === 1 ? def.dropoff[0] : (def.dropoff ? def.dropoff[0] : null);
    if (bld.type !== 'town_center' && def.dropoff) {
        let best = null, bd = 300;
        resourcesList.forEach(r => {
            const ok = def.dropoff.includes(r.type === 'carcass' ? 'food' : r.type);
            const d = Math.hypot(r.x - bld.x, r.y - bld.y);
            if (ok && d < bd) { bd = d; best = r; }
        });
        if (best) { u.state = 'gathering'; u.targetEntityId = best.id; u.gatherType = best.type === 'carcass' ? 'food' : best.type; u.lastFarmId = null; return; }
    }
    u.state = 'idle';
}
// Right-click a farm with villagers -> they farm it
const _irc9 = issueRightClickCommand;
issueRightClickCommand = function (wx, wy) {
    const mine = selectedEntities.filter(e => e.entityType === 'unit' && e.owner === 'player');
    if (mine.length) {
        const farm = buildings.find(b => b.owner === 'player' && BUILDING_DEFS[b.type].isFarm &&
            Math.abs(wx - b.x) <= b.size / 2 && Math.abs(wy - b.y) <= b.size / 2);
        if (farm && farm.built && farm.foodRemaining > 0) {
            const gs = mine.filter(u => UNIT_DEFS[u.type].canGather);
            if (gs.length) {
                gs.forEach(v => {
                    if (v.carryType && v.carryType !== 'food') v.carryAmount = 0;
                    v.state = 'gathering'; v.targetEntityId = farm.id; v.gatherType = 'food'; v.lastFarmId = farm.id; v.actionTimer = 0;
                });
                markers.push({ x: farm.x, y: farm.y, t: performance.now(), c: '#facc15' });
                SoundEngine.playSFX('ui');
                const rest = mine.filter(u => !UNIT_DEFS[u.type].canGather);
                if (rest.length) { const keep = selectedEntities; selectedEntities = rest; _irc9(wx, wy); selectedEntities = keep; }
                return;
            }
        }
    }
    _irc9(wx, wy);
};
// Never lose a trained unit to a full population cap: refuse the order up front
const _qut9 = queueUnitTraining;
queueUnitTraining = function (bld, type) {
    const fac = factions[bld.owner];
    if (fac) {
        let queued = 0;
        buildings.forEach(b => { if (b.owner === bld.owner) queued += b.queue.filter(q => q.kind === 'unit').length; });
        if (fac.pop + queued >= fac.maxPop) {
            if (bld.owner === 'player') showToast('Population limit reached — build more houses', 'red');
            return;
        }
    }
    _qut9(bld, type);
};
const farmSpot = (wx, wy) => buildings.find(b => b.owner === 'player' && BUILDING_DEFS[b.type].isFarm &&
    Math.abs(wx - b.x) <= b.size / 2 && Math.abs(wy - b.y) <= b.size / 2);

// ---------------------------------------------------------------------
// FARM ARTWORK: tilled soil, fence, wheat that shrinks as it is harvested
// ---------------------------------------------------------------------
const _db9 = drawBuilding;
drawBuilding = function (b) {
    const def = BUILDING_DEFS[b.type];
    if (!def.isFarm) { _db9(b); return; }
    const h = b.size / 2, t = nowS(), ratio = Math.max(0, b.foodRemaining / def.foodAmount);
    const sel = selectedEntities.some(e => e.id === b.id);
    ctx.save(); ctx.translate(b.x, b.y);
    if (sel) { ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2.5; ctx.strokeRect(-h - 4, -h - 4, b.size + 8, b.size + 8); }
    ctx.globalAlpha = b.built ? 1 : 0.65;
    const g = ctx.createLinearGradient(0, -h, 0, h);
    g.addColorStop(0, '#6b4a2a'); g.addColorStop(1, '#4e341c');
    ctx.fillStyle = g; ctx.fillRect(-h, -h, b.size, b.size);
    // furrows
    for (let y = -h + 7, k = 0; y < h - 4; y += 8, k++) {
        ctx.fillStyle = 'rgba(30,18,8,0.55)'; ctx.fillRect(-h + 3, y + 3, b.size - 6, 2);
        ctx.fillStyle = 'rgba(160,120,70,0.35)'; ctx.fillRect(-h + 3, y - 1, b.size - 6, 1.5);
    }
    // crops
    if (b.built) {
        const ripe = ratio > 0.55, c1 = ripe ? '#e8c04a' : '#9bb23c', c2 = ripe ? '#b88a22' : '#6f8a25';
        ctx.lineCap = 'round';
        for (let pass = 0; pass < 2; pass++) {
            ctx.strokeStyle = pass ? c1 : c2; ctx.lineWidth = pass ? 1.6 : 2.4; ctx.beginPath();
            for (let y = -h + 7, r = 0; y < h - 4; y += 8, r++) {
                for (let x = -h + 6, c = 0; x < h - 4; x += 6, c++) {
                    if (hash2(b.id + r, c, 11) > ratio + 0.12) continue;
                    const ht = 3 + 8 * Math.min(1, ratio + 0.15) * (0.75 + 0.25 * hash2(r, c, 5));
                    const sw = Math.sin(t * 2 + x * 0.35 + b.id) * 1.2;
                    ctx.moveTo(x, y + 3); ctx.lineTo(x + sw, y + 3 - ht);
                }
            }
            ctx.stroke();
        }
        if (ratio > 0.4) {
            ctx.fillStyle = '#f5dc7a';
            for (let y = -h + 7, r = 0; y < h - 4; y += 8, r++)
                for (let x = -h + 6, c = 0; x < h - 4; x += 6, c++) {
                    if (hash2(b.id + r, c, 11) > ratio + 0.12) continue;
                    const ht = 3 + 8 * Math.min(1, ratio + 0.15) * (0.75 + 0.25 * hash2(r, c, 5));
                    ctx.fillRect(x + Math.sin(t * 2 + x * 0.35 + b.id) * 1.2 - 1, y + 3 - ht - 1.5, 2, 3);
                }
        }
    } else {
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
        ctx.strokeRect(-h + 4, -h + 4, (b.size - 8) * (b.buildProgress / b.buildTime), 2);
    }
    // fence
    ctx.strokeStyle = '#3a2614'; ctx.lineWidth = 2.5; ctx.strokeRect(-h, -h, b.size, b.size);
    ctx.strokeStyle = '#8a6a3d'; ctx.lineWidth = 1; ctx.strokeRect(-h + 1.5, -h + 1.5, b.size - 3, b.size - 3);
    [[-h, -h], [h, -h], [-h, h], [h, h], [0, -h], [0, h], [-h, 0], [h, 0]].forEach(([px, py]) => {
        ctx.fillStyle = '#5a3d20'; ctx.fillRect(px - 2.5, py - 3.5, 5, 7);
        ctx.fillStyle = '#9a7443'; ctx.fillRect(px - 2.5, py - 3.5, 5, 2);
    });
    ctx.globalAlpha = 1;
    if (sel || b.hp < b.maxHp) {
        const bw = 44, by = -h - 11;
        ctx.fillStyle = '#09090b'; ctx.fillRect(-bw / 2, by, bw, 5);
        ctx.fillStyle = b.built ? '#e8c04a' : '#facc15'; ctx.fillRect(-bw / 2, by, bw * (b.built ? ratio : b.buildProgress / b.buildTime), 5);
    }
    ctx.restore();
};

// ---------------------------------------------------------------------
// MILITARY UNITS — proper figures: legs, armour, helmets, shields, weapons
// ---------------------------------------------------------------------
const OUT9 = '#1c1410';
const SKIN9 = { aztecs: '#c68642', turks: '#e0ac69', chinese: '#ecc98d', byzantines: '#e6b98a' };
const skin9 = civ => SKIN9[civ] || '#f0c89a';
const poly9 = (pts, fill, stroke) => {
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
};
const circ9 = (x, y, r, fill, stroke) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
};
const line9 = (x1, y1, x2, y2, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };

// What each infantry / archer unit wears and carries.
const SOLDIER = {
    militia:       { body: '#9aa4ae', cloth: 'tabard', helm: 'nasal',   shield: 'kite',    wpn: 'sword' },
    axeman:        { body: '#7a5634', cloth: 'half',   helm: 'cap',     shield: null,      wpn: 'axe' },
    ward_warden:   { body: '#6b7c45', cloth: 'half',   helm: 'kettle',  shield: null,      wpn: 'bill' },
    varangian:     { body: '#8b95a0', cloth: 'cloak',  helm: 'cone',    shield: null,      wpn: 'daneaxe' },
    jaguar:        { body: null,      cloth: 'loin',   helm: 'jaguar',  shield: 'aztec',   wpn: 'macuahuitl' },
    eagle_warrior: { body: null,      cloth: 'loin',   helm: 'eagle',   shield: null,      wpn: 'club' },
    fire_lancer:   { body: '#a8461c', cloth: 'half',   helm: 'conehat', shield: null,      wpn: 'firelance' },
    skirmisher:    { body: '#5d7a3a', cloth: 'half',   helm: 'hood',    shield: 'buckler', wpn: 'javelin' },
    archer:        { body: '#8a6a44', cloth: 'half',   helm: 'sallet',  shield: null,      wpn: 'crossbow' },
    longbowman:    { body: '#4d6a30', cloth: 'half',   helm: 'feather', shield: null,      wpn: 'longbow' },
    chukonu:       { body: '#7d2a22', cloth: 'robe',   helm: 'chinhat', shield: null,      wpn: 'chukonu' },
    janissary:     { body: '#1f4d7a', cloth: 'robe',   helm: 'borek',   shield: null,      wpn: 'musket' }
};
const CIV_HELM = { // generic units get a local flavour
    chinese: 'chinhat', turks: 'turban', aztecs: 'band', byzantines: 'crest'
};
const GENERIC = new Set(['militia', 'archer', 'skirmisher']);

function helm9(kind, hy, col, civ, bob) {
    const y = hy + bob;
    switch (kind) {
        case 'nasal':
            ctx.fillStyle = '#b6bec7'; ctx.beginPath(); ctx.arc(0, y - 0.5, 5.2, Math.PI, 0); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
            ctx.fillStyle = '#b6bec7'; ctx.fillRect(-0.7, y - 1, 1.4, 5); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(-3, y - 4.5, 2, 1.2); break;
        case 'cap':
            ctx.fillStyle = '#5b4026'; ctx.beginPath(); ctx.arc(0, y - 0.5, 5, Math.PI, 0); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
            ctx.fillStyle = '#9ca3af'; ctx.fillRect(-4.5, y - 1.2, 9, 1.4); break;
        case 'kettle':
            ctx.fillStyle = '#7b8590'; ctx.beginPath(); ctx.ellipse(0, y - 1.5, 8, 2.3, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
            ctx.fillStyle = '#9aa4ae'; ctx.beginPath(); ctx.arc(0, y - 2, 4.4, Math.PI, 0); ctx.fill(); ctx.stroke(); break;
        case 'cone':
            poly9([[-4.8, y], [-3.5, y - 5], [0, y - 11], [3.5, y - 5], [4.8, y]], '#aeb7c0', OUT9);
            ctx.fillStyle = '#d6b24a'; ctx.fillRect(-4.8, y - 1.6, 9.6, 1.5); ctx.fillStyle = '#aeb7c0'; ctx.fillRect(-0.7, y - 1, 1.4, 5); break;
        case 'jaguar':
            ctx.fillStyle = '#e0a928'; ctx.beginPath(); ctx.arc(0, y - 0.5, 5.6, Math.PI * 0.95, Math.PI * 2.05); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
            circ9(-4.3, y - 4.6, 1.8, '#e0a928', OUT9); circ9(4.3, y - 4.6, 1.8, '#e0a928', OUT9);
            ctx.fillStyle = '#2b1a0a'; [[-2.5, y - 3.5], [1, y - 4.4], [3.2, y - 2.6], [-0.5, y - 2.2]].forEach(p => ctx.fillRect(p[0], p[1], 1.5, 1.5));
            ctx.fillStyle = '#fff'; ctx.fillRect(-3, y + 0.6, 1.2, 1.8); ctx.fillRect(1.8, y + 0.6, 1.2, 1.8); break;
        case 'eagle':
            ctx.fillStyle = '#7a4a1e'; ctx.beginPath(); ctx.arc(0, y - 0.5, 5.4, Math.PI, 0); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
            poly9([[3.5, y - 2], [8.5, y - 0.5], [3.5, y + 1.4]], '#f2c94c', OUT9);
            [-0.5, -0.25, 0, 0.25, 0.5].forEach((a, i) => line9(0, y - 5, Math.sin(a) * 9, y - 5 - Math.cos(a) * 7, i % 2 ? '#f5f5f4' : '#3b2a18', 1.7)); break;
        case 'conehat':
            poly9([[-6.5, y - 1.5], [0, y - 12], [6.5, y - 1.5]], '#c75b1a', OUT9);
            ctx.fillStyle = '#e9d9a8'; ctx.fillRect(-6, y - 2, 12, 1.4); break;
        case 'hood':
            ctx.fillStyle = '#3f5a26'; ctx.beginPath(); ctx.arc(0, y - 0.5, 5.4, Math.PI * 0.9, Math.PI * 2.1); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
            poly9([[-3, y - 4], [-6.5, y - 1], [-3.5, y + 0.5]], '#3f5a26', OUT9); break;
        case 'sallet':
            ctx.fillStyle = '#8f99a3'; ctx.beginPath(); ctx.arc(0, y - 0.5, 5.2, Math.PI, 0); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
            poly9([[-5.2, y - 0.5], [-7, y + 3], [-4, y + 2]], '#8f99a3', OUT9); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-3, y - 4.4, 2, 1.2); break;
        case 'feather':
            ctx.fillStyle = '#3d5a22'; ctx.beginPath(); ctx.arc(0, y - 0.5, 5, Math.PI, 0); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
            ctx.fillStyle = '#3d5a22'; ctx.fillRect(-6.5, y - 1.2, 13, 1.8);
            line9(2, y - 3, 6.5, y - 9, '#f4f0e6', 2); line9(2.6, y - 3.5, 7, y - 8.2, '#c2392b', 1); break;
        case 'chinhat':
            ctx.fillStyle = '#c9a56b'; ctx.beginPath(); ctx.ellipse(0, y - 2, 8.2, 3, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
            poly9([[-3, y - 3.6], [0, y - 8.5], [3, y - 3.6]], '#9c7a43', OUT9); ctx.fillStyle = '#c0392b'; ctx.fillRect(-0.8, y - 10, 1.6, 2); break;
        case 'borek':
            ctx.fillStyle = '#f5f1e6'; ctx.fillRect(-3, y - 11, 6, 9); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.strokeRect(-3, y - 11, 6, 9);
            ctx.fillStyle = '#f5f1e6'; poly9([[-3, y - 8], [-8, y - 3], [-6, y + 2], [-3, y - 3]], '#f5f1e6', OUT9);
            ctx.fillStyle = '#d4af37'; ctx.fillRect(-3, y - 4, 6, 1.4); break;
        case 'turban':
            ctx.fillStyle = '#f2eee3'; ctx.beginPath(); ctx.ellipse(0, y - 2.5, 6.3, 4, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
            ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.moveTo(-5, y - 2); ctx.quadraticCurveTo(0, y - 6, 5, y - 2); ctx.stroke();
            poly9([[-0.8, y - 6], [0, y - 9.5], [0.8, y - 6]], '#c0392b'); break;
        case 'band':
            ctx.fillStyle = '#d6b34a'; ctx.fillRect(-4.8, y - 3, 9.6, 2.2); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.8; ctx.strokeRect(-4.8, y - 3, 9.6, 2.2);
            [-0.6, -0.2, 0.2, 0.6].forEach((a, i) => line9(0, y - 3, Math.sin(a) * 7, y - 3 - Math.cos(a) * 7.5, ['#22a65a', '#d63a3a', '#22a65a', '#2a7fd0'][i], 1.8)); break;
        case 'crest':
            ctx.fillStyle = '#b6bec7'; ctx.beginPath(); ctx.arc(0, y - 0.5, 5.2, Math.PI, 0); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
            ctx.fillStyle = '#b6bec7'; ctx.fillRect(-0.7, y - 1, 1.4, 5);
            ctx.fillStyle = '#b3231c'; ctx.beginPath(); ctx.moveTo(-3.5, y - 5); ctx.quadraticCurveTo(0, y - 12, 3.5, y - 5); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT9; ctx.stroke(); break;
        case 'greathelm':
            ctx.fillStyle = '#a9b2bc'; ctx.fillRect(-4.6, y - 5.5, 9.2, 10); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.strokeRect(-4.6, y - 5.5, 9.2, 10);
            ctx.fillStyle = '#16100c'; ctx.fillRect(-1, y - 2, 5.6, 1.2); ctx.fillRect(1.5, y - 2, 1.2, 5); break;
    }
}

function drawSoldier(u, def) {
    const fac = factions[u.owner] || factions.player, col = fac.color, civ = fac.civ || 'franks';
    const isAlly = isAllied(u.owner, 'player'), sel = selectedEntities.some(e => e.id === u.id);
    const t = nowS();
    // movement detection by displacement
    const moving = u._px !== undefined && Math.hypot(u.x - u._px, u.y - u._py) > 0.15;
    u._px = u.x; u._py = u.y;
    const cf = Math.cos(u.facing || 0);
    if (cf < -0.12) u._flip = -1; else if (cf > 0.12) u._flip = 1; else if (!u._flip) u._flip = 1;
    const ph = u.animPhase || 0;
    const attacking = u.state === 'attacking' && u.attackCooldown > 0;
    const swing = attacking ? Math.sin(t * 16 + u.id) : 0;
    const bob = moving ? Math.sin(ph) * 1.4 : Math.sin(t * 2 + u.id) * 0.35;

    ctx.save(); ctx.translate(u.x, u.y);
    if (sel) {
        ctx.strokeStyle = isAlly ? '#4ade80' : '#ef4444'; ctx.lineWidth = 2; ctx.beginPath();
        ctx.ellipse(0, 7, u.radius + 5, (u.radius + 5) * 0.55, 0, 0, 6.3); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 9, u.radius + (def.isCavalry ? 4 : 1), (u.radius + 1) * 0.42, 0, 0, 6.3); ctx.fill();
    ctx.scale(u._flip, 1);

    if (def.isCavalry) drawRider9(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t);
    else drawFoot9(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t);
    ctx.restore();

    if (u.hp < u.maxHp) {
        const bw = 24, by = u.y - u.radius - (def.isCavalry ? 20 : 15) - (window.SPR55 && SPR55.hbOff ? SPR55.hbOff(u, def) : 0);
        ctx.fillStyle = '#09090b'; ctx.fillRect(u.x - bw / 2, by, bw, 4);
        ctx.fillStyle = isAlly ? '#22c55e' : '#ef4444'; ctx.fillRect(u.x - bw / 2, by, bw * Math.max(0, u.hp / u.maxHp), 4);
    }
    if (moving && def.isCavalry && Math.random() < 0.05) spawnParticle(u.x, u.y + 9, '#b9a47a', 1);
}

function drawFoot9(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
    const s = SOLDIER[u.type] || { body: '#8a8f96', cloth: 'half', helm: 'nasal', shield: null, wpn: 'sword' };
    const sk = skin9(civ), dark = shadeHexColor(col, -35);
    let helm = s.helm;
    if (GENERIC.has(u.type) && CIV_HELM[civ]) helm = CIV_HELM[civ];
    const lsw = moving ? Math.sin(ph) * 2.6 : 0;
    // cloak behind
    if (s.cloth === 'cloak') poly9([[-4, -5], [-8, 8 + bob * 0.3], [-2.5, 9], [0, -3]], col, OUT9);
    // legs
    const legCol = s.body ? shadeHexColor(s.body, -30) : '#6b4a2a';
    [[-4.6, lsw], [1.2, -lsw]].forEach(([lx, off]) => {
        ctx.fillStyle = s.body === null ? sk : legCol; ctx.fillRect(lx, 4 + off * 0.2, 3.6, 6);
        ctx.fillStyle = '#2b1d12'; ctx.fillRect(lx - 0.4 + (off > 0 ? 0.6 : 0), 8.4 + off * 0.2, 4.4, 2.2);
    });
    // torso
    const tCol = s.body || sk;
    poly9([[-6.6, 5.2 + bob * 0.2], [-5.2, -5], [5.2, -5], [6.6, 5.2 + bob * 0.2]], tCol, OUT9);
    if (s.body && s.cloth !== 'robe') { // chain/leather texture
        ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1; ctx.beginPath();
        for (let y = -2; y < 5; y += 3) { ctx.moveTo(-5.5, y); ctx.lineTo(5.5, y); } ctx.stroke();
    }
    if (s.cloth === 'tabard') { poly9([[-4.2, 5.4], [-3.6, -5], [3.6, -5], [4.2, 5.4]], col); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(-0.7, -4, 1.4, 8); ctx.fillRect(-2.4, -1.2, 4.8, 1.4); }
    if (s.cloth === 'half') { ctx.fillStyle = col; ctx.fillRect(-6, 0.5, 12, 2.4); }
    if (s.cloth === 'robe') { poly9([[-7.6, 7.5], [-5.4, -5], [5.4, -5], [7.6, 7.5]], s.body === '#1f4d7a' ? col : s.body, OUT9); ctx.fillStyle = col; ctx.fillRect(-6.8, 1, 13.6, 2.6); ctx.fillStyle = '#e9d9a8'; ctx.fillRect(-0.8, -5, 1.6, 12); }
    if (s.cloth === 'loin') { ctx.fillStyle = col; ctx.fillRect(-5.8, 2.5, 11.6, 4.2); ctx.fillStyle = '#e8d089'; ctx.fillRect(-5.8, 2.5, 11.6, 1.1); poly9([[-5.5, -5], [-1, -5], [-3.2, 1]], '#2d6d4a'); poly9([[5.5, -5], [1, -5], [3.2, 1]], '#2d6d4a'); }
    // team shoulder pad
    ctx.fillStyle = col; ctx.fillRect(-7.2, -5.6, 4, 3); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.8; ctx.strokeRect(-7.2, -5.6, 4, 3);
    ctx.fillStyle = shadeHexColor(col, 25); ctx.fillRect(-7.2, -5.6, 4, 1);
    // head
    circ9(0, -9 + bob * 0.2, 4.4, sk, OUT9);
    ctx.fillStyle = OUT9; ctx.fillRect(1.6, -9.6 + bob * 0.2, 1.1, 1.1); // eye
    helm9(helm, -9.5, col, civ, bob * 0.2);
    // arms + gear
    ctx.save();
    if (s.shield) drawShield9(s.shield, col, civ);
    const aw = attacking ? swing * 0.7 : (moving ? Math.sin(ph + 1.6) * 0.18 : 0);
    ctx.translate(6, -1.5);
    line9(-2, -2, 1.5, 2.2, s.body || sk, 2.6); line9(-2, -2, 1.5, 2.2, 'rgba(0,0,0,0.2)', 0.8);
    circ9(1.8, 2.4, 1.6, sk);
    ctx.translate(1.8, 2.4); ctx.rotate(aw);
    drawWeapon9(s.wpn, u, col, t, attacking, swing);
    ctx.restore();
}

function drawShield9(kind, col, civ) {
    ctx.save(); ctx.translate(-7.2, 0);
    if (kind === 'kite') {
        poly9([[-4, -6], [4, -6], [4, 2], [0, 9], [-4, 2]], col, OUT9);
        ctx.strokeStyle = '#d7dbe0'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-3.2, -5.2); ctx.lineTo(3.2, -5.2); ctx.lineTo(3.2, 2); ctx.lineTo(0, 7.5); ctx.lineTo(-3.2, 2); ctx.closePath(); ctx.stroke();
        ctx.fillStyle = '#e9eef2'; ctx.fillRect(-0.7, -4.5, 1.4, 9); ctx.fillRect(-2.5, -1.6, 5, 1.4);
    } else if (kind === 'aztec') {
        circ9(0, 0, 5.4, '#d9a21b', OUT9); circ9(0, 0, 3.8, col, OUT9); circ9(0, 0, 1.4, '#f5e7a8');
        for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; line9(Math.cos(a) * 5, Math.sin(a) * 5, Math.cos(a) * 7, Math.sin(a) * 7, i % 2 ? '#22a65a' : '#2a7fd0', 1.4); }
    } else if (kind === 'buckler') {
        circ9(0, 1, 3.8, '#6b4423', OUT9); circ9(0, 1, 1.3, '#cbd5e1', OUT9);
    }
    ctx.restore();
}

function drawWeapon9(kind, u, col, t, attacking, swing) {
    switch (kind) {
        case 'sword':
            ctx.rotate(-1.15); ctx.fillStyle = '#e8edf2'; ctx.fillRect(0, -1, 13, 2); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.8; ctx.strokeRect(0, -1, 13, 2);
            poly9([[13, -1], [15.5, 0], [13, 1]], '#e8edf2', OUT9); ctx.fillStyle = '#c9a23a'; ctx.fillRect(-1.5, -3, 2.2, 6); ctx.fillStyle = '#5b3a1b'; ctx.fillRect(-4, -0.9, 2.6, 1.8); break;
        case 'axe':
            ctx.rotate(-1.0); line9(0, 0, 12, 0, '#6b4423', 2); poly9([[9, -1], [13.5, -5], [14.5, 4], [9, 1]], '#cfd6dd', OUT9); break;
        case 'bill':
            ctx.rotate(-1.4); line9(-5, 0, 19, 0, '#7a5530', 2); poly9([[19, -1], [24, 0], [19, 1.4]], '#cfd6dd', OUT9); poly9([[17, 0], [19.5, -4.5], [20.5, -4], [19, 1]], '#cfd6dd', OUT9); break;
        case 'daneaxe':
            ctx.rotate(-1.05); line9(-4, 0, 16, 0, '#6b4423', 2.2);
            ctx.fillStyle = '#d3dae1'; ctx.beginPath(); ctx.moveTo(12, -0.8); ctx.quadraticCurveTo(17, -8.5, 20, -1.5); ctx.lineTo(20, 5); ctx.quadraticCurveTo(17, 7.5, 12, 0.8); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke(); break;
        case 'macuahuitl':
            ctx.rotate(-1.1); ctx.fillStyle = '#7a4f24'; ctx.fillRect(0, -2.2, 13, 4.4); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.8; ctx.strokeRect(0, -2.2, 13, 4.4);
            ctx.fillStyle = '#16120f'; for (let i = 1; i < 13; i += 2.6) { poly9([[i, -2.2], [i + 1.1, -4.2], [i + 2, -2.2]], '#16120f'); poly9([[i, 2.2], [i + 1.1, 4.2], [i + 2, 2.2]], '#16120f'); } break;
        case 'club':
            ctx.rotate(-1.0); ctx.fillStyle = '#6b4423'; ctx.fillRect(0, -1.2, 9, 2.4); circ9(10.5, 0, 3.2, '#8a5a2b', OUT9); ctx.fillStyle = '#d6d0c0'; ctx.fillRect(10, -3.5, 1.2, 1.6); ctx.fillRect(12.5, -0.5, 1.6, 1.2); break;
        case 'firelance': {
            ctx.rotate(-1.35); line9(-5, 0, 18, 0, '#6b4423', 2); poly9([[18, -1.2], [22, 0], [18, 1.2]], '#cfd6dd', OUT9);
            const f = 3 + Math.sin(t * 22 + u.id) * 1.2; ctx.fillStyle = 'rgba(255,120,20,0.95)'; ctx.beginPath(); ctx.moveTo(20, -2.6); ctx.quadraticCurveTo(26 + f, 0, 20, 2.6); ctx.fill();
            ctx.fillStyle = 'rgba(255,225,90,0.95)'; ctx.beginPath(); ctx.moveTo(20, -1.3); ctx.quadraticCurveTo(24 + f * 0.5, 0, 20, 1.3); ctx.fill(); break; }
        case 'javelin':
            ctx.rotate(-0.85 + (attacking ? swing * 0.3 : 0)); line9(-5, 0, 18, 0, '#d9c27a', 1.5); poly9([[18, -1.2], [22, 0], [18, 1.2]], '#cfd6dd', OUT9); break;
        case 'crossbow':
            ctx.rotate(-0.1); ctx.fillStyle = '#6b4423'; ctx.fillRect(-1, -1.4, 12, 2.8); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.8; ctx.strokeRect(-1, -1.4, 12, 2.8);
            ctx.strokeStyle = '#4a3320'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(8, -6); ctx.quadraticCurveTo(11.5, 0, 8, 6); ctx.stroke();
            ctx.strokeStyle = '#e8e0c8'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(8, -6); ctx.lineTo(attacking ? 4 : 6.5, 0); ctx.lineTo(8, 6); ctx.stroke();
            line9(2, 0, 12, 0, '#cbd5e1', 1); break;
        case 'longbow': {
            ctx.rotate(-0.15); ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(6, 0, 11.5, -1.15, 1.15); ctx.stroke();
            const pull = attacking ? 5 : 0.5, ty = Math.sin(1.15) * 11.5, tx = 6 + Math.cos(1.15) * 11.5;
            ctx.strokeStyle = '#e8e0c8'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(tx, -ty); ctx.lineTo(tx - pull, 0); ctx.lineTo(tx, ty); ctx.stroke();
            line9(tx - pull, 0, 17.5, 0, '#e0d3a8', 1.1); poly9([[17.5, -1.2], [20, 0], [17.5, 1.2]], '#cfd6dd', OUT9); break; }
        case 'chukonu':
            ctx.rotate(-0.1); ctx.fillStyle = '#6b4423'; ctx.fillRect(0, -1.4, 11, 2.8); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.8; ctx.strokeRect(0, -1.4, 11, 2.8);
            ctx.fillStyle = '#9a6a35'; ctx.fillRect(2.5, -5.2, 6, 4); ctx.strokeRect(2.5, -5.2, 6, 4);
            line9(11, -5, 11, 5, '#4a3320', 1.6); line9(1, 1.5, 3.5, 5.5, '#4a3320', 1.4); line9(1, 0, 12, 0, '#cbd5e1', 1); break;
        case 'musket':
            ctx.rotate(-0.12); ctx.fillStyle = '#7a5530'; ctx.fillRect(-3, -1.5, 8, 3.4); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.8; ctx.strokeRect(-3, -1.5, 8, 3.4);
            line9(5, 0, 21, 0, '#3f4650', 2); line9(5, -0.6, 21, -0.6, '#8a949e', 0.7); circ9(10, 1.2, 0.8, '#d4af37');
            if (attacking && swing > 0.6) { circ9(23, 0, 3.4, 'rgba(255,225,130,0.95)'); circ9(26, -1, 2.6, 'rgba(180,180,180,0.7)'); } break;
    }
}

// ---- Mounted units -------------------------------------------------------
const HORSE = {
    scout:      { coat: '#a07a4b', mane: '#5a3b1d', barding: null,        size: 0.9,  rider: 'light' },
    knight:     { coat: '#4a3020', mane: '#1d130b', barding: 'cloth',     size: 1.0,  rider: 'knight' },
    paladin:    { coat: '#ddd8cd', mane: '#8a8479', barding: 'cloth',     size: 1.05, rider: 'paladin' },
    cataphract: { coat: '#6b7480', mane: '#2b2f35', barding: 'steel',     size: 1.08, rider: 'cata' },
    sipahi:     { coat: '#33241a', mane: '#120c08', barding: 'cloth',     size: 1.0,  rider: 'sipahi' }
};
function drawRider9(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
    const H = HORSE[u.type] || HORSE.knight, sz = H.size, sk = skin9(civ);
    const gal = moving ? Math.sin(ph * 0.9) : 0, hb = moving ? Math.abs(gal) * -1.6 : Math.sin(t * 1.6 + u.id) * 0.3;
    ctx.save(); ctx.scale(sz, sz); ctx.translate(0, hb);
    // tail
    const tw = moving ? Math.sin(ph * 0.9 + 1) * 3 : Math.sin(t * 2 + u.id) * 1.2;
    ctx.strokeStyle = H.mane; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-12.5, 0); ctx.quadraticCurveTo(-17, 3 + tw, -16, 9); ctx.stroke();
    // far legs then near legs
    const legs = [[-8, 0.2], [7, 1.0], [-5.5, 1.1], [9, 0.0]];
    legs.forEach(([lx, off], i) => {
        const a = moving ? Math.sin(ph * 0.9 + off * 3.14) * 0.62 : 0, far = i < 2;
        ctx.save(); ctx.translate(lx, 6); ctx.rotate(a);
        ctx.strokeStyle = far ? shadeHexColor(H.coat, -28) : H.coat; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 7.5); ctx.stroke();
        ctx.fillStyle = '#1f1610'; ctx.fillRect(-1.5, 7, 3, 2.4); ctx.restore();
    });
    // body
    ctx.fillStyle = H.coat; ctx.beginPath(); ctx.ellipse(0, 1.5, 13.5, 6.6, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.ellipse(-1, -1.5, 9, 2.6, 0, 0, 6.3); ctx.fill();
    // barding / saddle cloth
    if (H.barding === 'cloth') {
        poly9([[-8, -3.5], [8, -3.5], [9, 6], [5, 8.5], [-5, 8.5], [-9, 6]], col, OUT9);
        ctx.fillStyle = '#e9d9a8'; ctx.fillRect(-8.6, 5.4, 17.2, 1.4);
        if (u.type === 'paladin') { ctx.fillStyle = '#d6b24a'; ctx.fillRect(-8, -3.5, 16, 1.2); }
    } else if (H.barding === 'steel') {
        poly9([[-9, -3.5], [9, -3.5], [10, 5.5], [5, 8.5], [-5, 8.5], [-10, 5.5]], '#a9b2bc', OUT9);
        ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1; ctx.beginPath(); for (let x = -6; x < 8; x += 4) { ctx.moveTo(x, -3); ctx.lineTo(x, 8); } ctx.stroke();
        ctx.fillStyle = col; ctx.fillRect(-9, 4.2, 19, 2); ctx.fillStyle = '#d6b24a'; ctx.fillRect(-9.5, -3.9, 19, 1.2);
    } else { ctx.fillStyle = shadeHexColor(col, -20); ctx.fillRect(-4, -3.5, 8, 3.2); }
    // neck + head
    poly9([[8, -1], [13.5, -9], [17, -6.5], [11, 3]], H.coat, OUT9);
    ctx.strokeStyle = H.mane; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(10.8, -8); ctx.quadraticCurveTo(8, -5, 7.5, -1); ctx.stroke();
    ctx.save(); ctx.translate(16, -7.8); ctx.rotate(0.55 + (moving ? gal * 0.08 : 0));
    ctx.fillStyle = H.barding === 'steel' ? '#a9b2bc' : H.coat; ctx.beginPath(); ctx.ellipse(2.2, 1.5, 5.4, 2.7, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = OUT9; ctx.stroke();
    poly9([[-1, -1], [0.2, -4.5], [1.6, -1]], H.coat, OUT9); circ9(1.4, 0.3, 0.7, OUT9);
    if (H.barding) { ctx.fillStyle = col; ctx.fillRect(-0.5, -1.3, 4, 2.3); }
    ctx.restore();
    // rider
    const ry = -3.5 + bob * 0.15;
    ctx.fillStyle = H.rider === 'light' ? '#6e5a3c' : '#5d4a38'; ctx.fillRect(-1.5, ry + 4, 4.6, 6.5); // thigh
    ctx.fillStyle = '#2b1d12'; ctx.fillRect(-1, ry + 9.5, 4, 2.4);
    let torso = '#9ca5af';
    if (H.rider === 'light') torso = '#8a6b44'; if (H.rider === 'sipahi') torso = '#1f5f73'; if (H.rider === 'cata') torso = '#b3bcc6';
    poly9([[-4.4, ry + 5], [-3.4, ry - 6], [3.8, ry - 6], [4.8, ry + 5]], torso, OUT9);
    ctx.fillStyle = col; ctx.fillRect(-4.2, ry + 0.5, 8.8, 2.2);
    if (H.rider !== 'light') { ctx.fillStyle = col; ctx.fillRect(-5, ry - 6.4, 4.2, 3); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.8; ctx.strokeRect(-5, ry - 6.4, 4.2, 3); }
    circ9(0.8, ry - 10, 4.2, sk, OUT9);
    ctx.fillStyle = OUT9; ctx.fillRect(2.4, ry - 10.5, 1.1, 1.1);
    const hy = ry - 10.5;
    if (H.rider === 'light') helm9(civ === 'turks' ? 'turban' : (civ === 'chinese' ? 'chinhat' : 'hood'), hy, col, civ, 0);
    else if (H.rider === 'knight') { helm9('greathelm', hy, col, civ, 0); ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-1, hy - 5.5); ctx.quadraticCurveTo(-7, hy - 9, -9, hy - 2); ctx.stroke(); }
    else if (H.rider === 'paladin') { helm9('greathelm', hy, col, civ, 0); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-3, hy - 5.5); ctx.quadraticCurveTo(0, hy - 15, 5, hy - 6.5); ctx.lineTo(3, hy - 5.5); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT9; ctx.stroke(); ctx.fillStyle = '#d6b24a'; ctx.fillRect(-4.6, hy - 1, 9.2, 1.2); }
    else if (H.rider === 'cata') { helm9('cone', hy + 1, col, civ, 0); ctx.fillStyle = '#8b95a0'; ctx.fillRect(-5, hy + 1, 3, 7); }
    else if (H.rider === 'sipahi') { helm9('turban', hy, col, civ, 0); ctx.fillStyle = '#c0392b'; ctx.fillRect(-1, hy - 9, 2, 3); }
    // shield (rider's near arm)
    if (H.rider === 'knight' || H.rider === 'paladin') {
        ctx.save(); ctx.translate(-3.2, ry + 0.5); poly9([[-3.6, -5], [3.6, -5], [3.6, 1], [0, 7], [-3.6, 1]], col, OUT9); ctx.fillStyle = '#e9eef2'; ctx.fillRect(-0.6, -4, 1.2, 8); ctx.fillRect(-2.2, -1.5, 4.4, 1.2); ctx.restore();
    } else if (H.rider === 'cata') { circ9(-3.4, ry + 0.5, 4.2, col, OUT9); circ9(-3.4, ry + 0.5, 1.4, '#d6b24a', OUT9); }
    // arm + lance
    const lz = attacking ? swing * 0.22 : (moving ? Math.sin(ph * 0.9) * 0.04 : 0);
    ctx.save(); ctx.translate(3.6, ry - 2); line9(0, 0, 3, 3, torso, 2.6);
    ctx.translate(3, 3); ctx.rotate(-0.28 + lz);
    if (H.rider === 'light') {
        line9(-6, 0, 23, 0, '#d9c27a', 1.7); poly9([[23, -1.4], [28, 0], [23, 1.4]], '#cfd6dd', OUT9);
    } else {
        line9(-8, 0, 27, 0, '#7a5530', 2.2); poly9([[27, -1.6], [33, 0], [27, 1.6]], '#cfd6dd', OUT9);
        const fl = Math.sin(t * 8 + u.id) * 1.6;
        if (H.rider === 'sipahi') { ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(28, 1 + fl); ctx.lineTo(20, 5); ctx.closePath(); ctx.fill(); circ9(23.5, 2.4, 1.3, '#f2eee3'); }
        else { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(21, 0); ctx.quadraticCurveTo(26, 2 + fl, 31, 1 + fl); ctx.lineTo(31, 6 + fl); ctx.quadraticCurveTo(26, 6 + fl, 21, 4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.7; ctx.stroke(); }
    }
    circ9(0, 0, 1.6, sk); ctx.restore();
    ctx.restore();
}

// Final drawUnit: villagers and priests keep their existing art, everything else is new
const _du9 = drawUnit;
drawUnit = function (u) {
    const def = UNIT_DEFS[u.type];
    if (!def || u.type === 'villager' || def.isPriest) { _du9(u); return; }
    drawSoldier(u, def);
};
</script>
