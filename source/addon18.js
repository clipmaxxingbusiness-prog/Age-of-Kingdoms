// ======================================================================
// v18.0 — Siege Workshop, Castle, University, Market, siege & gunpowder units,
//         tower/wall upgrades, monk techs, elite unique units,
//         UI: cancel queue items, delete button, inline civ picker, houses = 10 pop
// ======================================================================

// ------------------------------------------------------------ UI: text no longer cut off in the command panel
(function () {
    const st = document.createElement('style');
    st.textContent = `
#command-grid{grid-auto-rows:max-content}
#command-grid>button{height:auto!important;min-height:66px;align-self:start;padding-top:6px!important;padding-bottom:6px!important}
#command-grid>button>span{flex-shrink:0!important;overflow:visible!important;line-height:1.25!important}
#command-grid>button>span:nth-child(2){white-space:normal!important;text-overflow:clip!important;max-width:100%}
#queue-list>span[data-qi]{cursor:pointer}
#queue-list>span[data-qi]:hover{border-color:#f87171!important;background:#450a0a!important}
.del-btn-18{background:#3b0d0d;border:1px solid #b91c1c;color:#fecaca;border-radius:6px;padding:1px 8px;font-size:11px;cursor:pointer;white-space:nowrap}
.del-btn-18:hover{background:#7f1d1d}`;
    document.head.appendChild(st);
})();

// ------------------------------------------------------------ houses = 10 population
BUILDING_DEFS.house.popBonus = 10;
CIV_DEFS.incas.bonuses[0] = { stat: 'popBonus', who: 'house', mult: 1.5, text: 'Houses support 15 population' };
RESEARCH_DEFS.nomads.desc = (RESEARCH_DEFS.nomads.desc || '').replace('+5 population', '+10 population');
const _upc18 = updatePopCaps;
updatePopCaps = function () { _upc18(); Object.values(factions).forEach(f => { f.maxPop = Math.min(200, f.maxPop); }); };

// ------------------------------------------------------------ cancel units in production (click the icon in the queue)
function cancelQueueItem18(bld, i) {
    const q = bld.queue && bld.queue[i]; if (!q || bld.owner !== 'player') return;
    let cost = null, label = '';
    if (q.kind === 'unit') { cost = unitCost(q.type, bld.owner); label = UNIT_DEFS[q.type].name; }
    else if (q.kind === 'tech') { cost = researchCost(q.type, bld.owner); label = RESEARCH_DEFS[q.type].name; }
    else if (q.kind === 'age') { cost = AGES[q.targetAge - 1].cost; label = AGES[q.targetAge].name; }
    const fac = factions[bld.owner];
    if (cost) Object.entries(cost).forEach(([r, v]) => { fac.resources[r] = (fac.resources[r] || 0) + v; });
    bld.queue.splice(i, 1);
    if (i === 0) bld.queueProgress = 0;
    try { SoundEngine.playSFX('ui'); } catch (e) {}
    showToast(`Cancelled ${label} (refunded).`, 'amber');
    updatePopCaps(); updateSelectionUI();
}
document.addEventListener('pointerdown', e => {
    const sp = e.target.closest && e.target.closest('#queue-list > span[data-qi]'); if (!sp) return;
    const b = selectedEntities[0]; if (!b || b.entityType !== 'building') return;
    e.preventDefault(); cancelQueueItem18(b, +sp.dataset.qi);
}, true);

// ------------------------------------------------------------ delete units / buildings
let delArm18 = 0;
function deleteSelected18() {
    const mine = selectedEntities.filter(e => e.owner === 'player' && (e.entityType === 'unit' || e.entityType === 'building'));
    if (!mine.length) return;
    const hasB = mine.some(e => e.entityType === 'building');
    if (hasB && performance.now() - delArm18 > 3000) {
        delArm18 = performance.now(); showToast('Press Delete again to confirm.', 'amber'); updateDelBtn18(true); return;
    }
    delArm18 = 0;
    mine.forEach(e => {
        if (e.entityType === 'unit') {
            units = units.filter(u => u.id !== e.id);
            if (typeof garrisoned !== 'undefined') garrisoned.delete(e.id);
        } else {
            const d = BUILDING_DEFS[e.type];
            if (!e.built) {   // unfinished foundations give back what is left
                const left = 1 - (e.buildProgress / e.buildTime), c = bldCost(e.type, 'player');
                Object.entries(c).forEach(([r, v]) => { factions.player.resources[r] += Math.round(v * left); });
            }
            destroyBuilding(e);
        }
    });
    selectedEntities = selectedEntities.filter(e => !mine.includes(e));
    try { SoundEngine.playSFX('death'); } catch (e) {}
    updatePopCaps(); updateSelectionUI();
}
function updateDelBtn18(armed) {
    document.querySelectorAll('.del-btn-18').forEach(b => { b.textContent = armed ? '⚠ Click to confirm' : '🗑️ Delete'; });
}
(function () {
    const mk = () => { const b = document.createElement('button'); b.type = 'button'; b.className = 'del-btn-18'; b.textContent = '🗑️ Delete'; b.title = 'Delete the selected units or buildings (Delete key)'; b.onclick = deleteSelected18; return b; };
    const nm = document.getElementById('sel-name'); if (nm && nm.parentElement) { const b = mk(); b.id = 'del-single-18'; nm.parentElement.appendChild(b); }
    const mc = document.getElementById('multi-count'); if (mc) { const hd = mc.closest('div'); if (hd) { const b = mk(); b.id = 'del-multi-18'; b.style.marginLeft = '8px'; hd.appendChild(b); } }
})();
const _uls18 = updateSelectionLiveStats;
updateSelectionLiveStats = function () {
    _uls18();
    const mine = selectedEntities.filter(e => e.owner === 'player' && (e.entityType === 'unit' || e.entityType === 'building'));
    ['del-single-18', 'del-multi-18'].forEach(id => { const b = document.getElementById(id); if (b) b.style.display = mine.length ? '' : 'none'; });
    if (performance.now() - delArm18 > 3000) updateDelBtn18(false);
};
window.addEventListener('keydown', e => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.key === 'Delete' && gameStarted && !gameOver) { e.preventDefault(); deleteSelected18(); }
});

// ------------------------------------------------------------ inline civ picker (no pop-up, it opens in the lobby page)
function openCivPicker16(current, color, onPick, anchor) {
    const old = document.getElementById('civ-picker-16'); const same = old && old._anchor === anchor;
    if (old) old.remove(); if (same) return;
    const card = (anchor && anchor.closest('.vellum-inset')) || (anchor && anchor.parentElement); if (!card) return;
    const keys = Object.keys(CIV_DEFS).sort((a, b) => CIV_DEFS[a].name.localeCompare(CIV_DEFS[b].name));
    const panel = document.createElement('div'); panel.id = 'civ-picker-16'; panel._anchor = anchor;
    panel.style.cssText = 'margin:8px 0 12px;padding:12px;border:2px solid #8a6a2a;border-radius:8px;background:linear-gradient(#e9e2c2,#d9d0a8);display:flex;gap:14px;flex-wrap:wrap;font-family:Cinzel,serif;';
    const grid = document.createElement('div'); grid.style.cssText = 'flex:1 1 560px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px 6px;max-height:430px;overflow-y:auto;padding-right:6px;';
    const info = document.createElement('div'); info.style.cssText = 'flex:0 1 260px;min-width:220px;background:#2a1a0d;color:#f3e3b8;border:2px solid #8a6a2a;border-radius:8px;padding:12px;font-size:12px;line-height:1.45;max-height:430px;overflow-y:auto;';
    const close = () => { panel.remove(); document.removeEventListener('keydown', onKey, true); };
    const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    const show = k => {
        info.innerHTML = `<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><div style="width:48px">${getCivCrestSVG(k, color)}</div><div style="font-size:18px;font-weight:bold;color:#facc15">${CIV_DEFS[k].name}</div></div>` +
            (CIV_DEFS[k].bonusText || '').split('\n').map(l => `<div style="margin:3px 0">${l.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</div>`).join('');
        info.querySelectorAll('svg').forEach(s => { s.style.width = '48px'; s.style.height = 'auto'; });
    };
    keys.forEach(k => {
        const cur = k === current, cell = document.createElement('button'); cell.type = 'button';
        cell.style.cssText = `display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 2px 5px;border-radius:8px;cursor:pointer;background:${cur ? 'rgba(212,175,55,0.45)' : 'transparent'};border:2px solid ${cur ? '#b8860b' : 'transparent'};font-family:inherit;min-width:0;`;
        cell.innerHTML = `<div style="width:92px;height:96px;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 3px 3px rgba(0,0,0,0.45))">${getCivCrestSVG(k, color)}</div><div style="font-size:12px;font-weight:bold;color:#2f6b6b;text-align:center;line-height:1.1">${CIV_DEFS[k].name}</div>`;
        cell.querySelector('svg').style.cssText = 'width:90px;height:auto;max-height:96px;';
        cell.onmouseenter = () => { cell.style.background = 'rgba(255,255,255,0.45)'; show(k); };
        cell.onmouseleave = () => { cell.style.background = cur ? 'rgba(212,175,55,0.45)' : 'transparent'; show(current); };
        cell.onclick = () => { try { SoundEngine.unlock(); SoundEngine.playSFX('ui'); } catch (e) {} close(); onPick(k); };
        grid.appendChild(cell);
    });
    panel.appendChild(grid); panel.appendChild(info);
    card.insertAdjacentElement('afterend', panel); show(current);
    document.addEventListener('keydown', onKey, true);
    try { panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
}
function makeCivButton16(civKey, color, onPick) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'civ-btn-16';
    b.title = 'Click to choose a civilization';
    b.style.cssText = 'display:flex;align-items:center;gap:6px;background:#0c0a09;border:1px solid rgba(180,120,40,0.8);border-radius:6px;padding:2px 8px 2px 4px;color:#fde68a;font-size:12px;cursor:pointer;min-width:130px;';
    b.innerHTML = `<span style="width:26px;height:28px;display:inline-flex;align-items:center">${getCivCrestSVG(civKey, color)}</span><span style="flex:1;text-align:left;font-weight:bold">${CIV_DEFS[civKey].name}</span><span style="opacity:.7">▾</span>`;
    b.querySelector('svg').style.cssText = 'width:24px;height:auto;';
    b.onclick = () => { try { SoundEngine.unlock(); SoundEngine.playSFX('ui'); } catch (e) {} openCivPicker16(civKey, color, onPick, b); };
    return b;
}

// ------------------------------------------------------------ groups: siege is not infantry, not an archer ...
UNIT_GROUPS.melee = (k, d) => !d.canGather && !d.isRanged && !d.isPriest && !d.isSiege;
UNIT_GROUPS.infantry = (k, d) => !d.canGather && !d.isRanged && !d.isCavalry && !d.isPriest && !d.isSiege;
UNIT_GROUPS.ranged = (k, d) => !!(d.isRanged && !d.isSiege);
UNIT_GROUPS.footarcher = (k, d) => !!(d.isRanged && !d.isCavalry && !d.isSiege);
UNIT_GROUPS.archerline = (k, d) => !!(d.isRanged && !d.isCavalry && !d.isSiege && k !== 'skirmisher');
UNIT_GROUPS.siege = (k, d) => !!d.isSiege;
UNIT_GROUPS.gunpowder = (k, d) => ['janissary', 'conquistador', 'organ_gun', 'hand_cannoneer', 'bombard_cannon'].includes(k);
WHO_LABELS.siege = 'siege weapon';
BUILDING_GROUPS.tower = (k, d) => k === 'watch_tower' || k === 'castle';
BUILDING_GROUPS.defensive = (k, d) => !!(d.isWall || d.isGate) || k === 'watch_tower' || k === 'castle';

// ------------------------------------------------------------ new buildings
Object.assign(BUILDING_DEFS, {
    market: { name: 'Market', icon: '⚖️', cost: { wood: 175 }, buildTime: 16, hp: 650, size: 84, sight: 250, popBonus: 0, ageReq: 2 },
    university: { name: 'University', icon: '🎓', cost: { wood: 200 }, buildTime: 18, hp: 900, size: 90, sight: 270, popBonus: 0, ageReq: 3, researches: [] },
    siege_workshop: { name: 'Siege Workshop', icon: '⚙️', cost: { wood: 200 }, buildTime: 16, hp: 850, size: 92, sight: 260, popBonus: 0, ageReq: 3, trains: [], researches: [] },
    castle: { name: 'Castle', icon: '🏯', cost: { stone: 600 }, buildTime: 48, hp: 2400, size: 124, sight: 430, popBonus: 0, ageReq: 3, atk: 22, range: 300, trains: [], researches: [] }
});
BH.market = 22; BH.university = 30; BH.siege_workshop = 26; BH.castle = 58;

// ------------------------------------------------------------ siege and gunpowder units  (numbers are pre-doubling, like the older units)
Object.assign(UNIT_DEFS, {
    battering_ram: { name: 'Battering Ram', icon: '🪵', cost: { wood: 160, gold: 75 }, trainTime: 18, hp: 150, atk: 3, armor: 6, range: 24, speed: 70, sight: 220, rof: 0.35, radius: 18, isSiege: true, bonusVs: [{ vs: 'building', add: 40 }], ageReq: 3 },
    mangonel: { name: 'Mangonel', icon: '💥', cost: { wood: 160, gold: 135 }, trainTime: 20, hp: 70, atk: 10, armor: 0, range: 240, speed: 70, sight: 280, rof: 0.30, radius: 18, isSiege: true, isRanged: true, splash: 60, projKind: 'stone', projSpeed: 250, bonusVs: [{ vs: 'building', add: 10 }], ageReq: 3 },
    scorpion: { name: 'Scorpion', icon: '🏹', cost: { wood: 75, gold: 75 }, trainTime: 16, hp: 45, atk: 12, armor: 0, range: 230, speed: 80, sight: 270, rof: 0.7, radius: 16, isSiege: true, isRanged: true, projKind: 'bolt', projSpeed: 480, bonusVs: [{ vs: 'infantry', add: 4 }], ageReq: 3 },
    trebuchet: { name: 'Trebuchet', icon: '🏰', cost: { wood: 200, gold: 200 }, trainTime: 28, hp: 150, atk: 20, armor: 0, range: 420, speed: 55, sight: 300, rof: 0.22, radius: 22, isSiege: true, isRanged: true, splash: 40, projKind: 'stone', projSpeed: 230, bonusVs: [{ vs: 'building', add: 55 }], ageReq: 3 },
    bombard_cannon: { name: 'Bombard Cannon', icon: '💣', cost: { wood: 225, gold: 225 }, trainTime: 26, hp: 80, atk: 22, armor: 1, range: 300, speed: 62, sight: 290, rof: 0.32, radius: 20, isSiege: true, isRanged: true, splash: 45, projKind: 'cannon', projSpeed: 330, bonusVs: [{ vs: 'building', add: 30 }], ageReq: 4 },
    hand_cannoneer: { name: 'Hand Cannoneer', icon: '🔫', cost: { food: 45, gold: 50 }, trainTime: 12, hp: 50, atk: 17, armor: 1, range: 140, speed: 100, sight: 250, rof: 0.6, isRanged: true, projKind: 'cannon', projSpeed: 520, ageReq: 4, reqTech: 'chemistry' }
});
Object.assign(SOLDIER, { hand_cannoneer: { body: '#4a3f33', cloth: 'tabard', helm: 'morion', shield: null, wpn: 'musket' } });
BUILDING_DEFS.siege_workshop.trains = ['battering_ram', 'mangonel', 'scorpion', 'bombard_cannon'];
BUILDING_DEFS.archery_range.trains.push('hand_cannoneer');
const NOGUN_CIVS = ['aztecs', 'mayans', 'incas', 'huns'];
Object.keys(CIV_DEFS).forEach(ck => {
    const c = CIV_DEFS[ck];
    if (NOGUN_CIVS.includes(ck)) { c.noUnits.push('hand_cannoneer', 'bombard_cannon'); c.noTechs.push('chemistry'); }
});

// ------------------------------------------------------------ unit lock text (age, or a tech such as Chemistry)
unitLockText17 = function (k, fac) {
    const d = UNIT_DEFS[k], a = unitAgeReq17(k);
    if (fac.age < a) return AGE_SHORT17[a];
    if (d.reqTech && !fac.upgrades[d.reqTech]) return RESEARCH_DEFS[d.reqTech].name;
    return '';
};

// ------------------------------------------------------------ techs: University, Siege Workshop, Monastery, walls & towers
mk17('stone_wall', 'Stone Walls', '🧱', { wood: 100, stone: 200 }, 24, 2, null, 'Walls & gates become Stone: +100% HP', [{ stat: 'hp', who: 'wall', mult: 2.0 }]);
mk17('fortified_wall', 'Fortified Wall', '🧱', { food: 200, stone: 250 }, 30, 3, 'stone_wall', 'Stone walls & gates gain +50% more HP', [{ stat: 'hp', who: 'wall', mult: 1.5 }]);
mk17('masonry', 'Masonry', '🏛️', { food: 150, wood: 175 }, 24, 3, null, 'Buildings have +20% HP', [{ stat: 'hp', who: 'building', mult: 1.2 }]);
mk17('architecture', 'Architecture', '🏛️', { food: 200, wood: 300 }, 30, 4, 'masonry', 'Buildings have +20% more HP', [{ stat: 'hp', who: 'building', mult: 1.2 }]);
mk17('treadmill_crane', 'Treadmill Crane', '🏗️', { food: 200, wood: 300 }, 26, 3, null, 'Villagers build 20% faster', [{ stat: 'buildSpeed', who: 'villager', mult: 1.2 }]);
mk17('ballistics', 'Ballistics', '🎯', { food: 250, gold: 175 }, 26, 3, null, 'Ranged units & towers attack 8% faster', [{ stat: 'rof', who: ['ranged', 'tower'], mult: 1.08 }]);
mk17('heated_shot', 'Heated Shot', '🔥', { food: 200, gold: 150 }, 26, 3, null, 'Towers & castles deal +8 attack', [{ stat: 'atk', who: 'tower', add: 4 }]);
mk17('arrow_slits', 'Arrow Slits', '🏹', { food: 200, wood: 150 }, 26, 3, null, 'Towers & castles deal +8 more attack', [{ stat: 'atk', who: 'tower', add: 4 }]);
mk17('guard_tower', 'Guard Tower', '🗼', { food: 100, wood: 250 }, 26, 3, null, 'Watch Towers become Guard Towers: +30% HP, +8 attack, +20 range', [{ stat: 'hp', who: 'watch_tower', mult: 1.3 }, { stat: 'atk', who: 'watch_tower', add: 4 }, { stat: 'range', who: 'watch_tower', add: 20 }]);
mk17('keep', 'Keep', '🗼', { food: 500, wood: 350 }, 34, 4, 'guard_tower', 'Guard Towers become Keeps: +30% HP, +12 attack, +20 range', [{ stat: 'hp', who: 'watch_tower', mult: 1.3 }, { stat: 'atk', who: 'watch_tower', add: 6 }, { stat: 'range', who: 'watch_tower', add: 20 }]);
mk17('siege_engineers', 'Siege Engineers', '📐', { food: 500, wood: 600 }, 34, 4, null, 'Siege weapons reach 30 farther and deal +20 vs buildings', [{ stat: 'range', who: 'siege', add: 30 }, { stat: 'bonusVs', who: 'siege', vs: 'building', add: 10, hide: true }]);
mk17('chemistry', 'Chemistry', '⚗️', { food: 300, gold: 200 }, 32, 4, null, 'Ranged units deal +2 attack; unlocks Hand Cannoneers', [{ stat: 'atk', who: 'ranged', add: 1 }]);
mk17('capped_ram', 'Capped Ram', '🪵', { food: 300, wood: 200 }, 26, 3, null, 'Battering Rams: +120 HP, +24 vs buildings', [{ stat: 'hp', who: 'battering_ram', add: 60 }, { stat: 'bonusVs', who: 'battering_ram', vs: 'building', add: 12, hide: true }]);
mk17('siege_ram', 'Siege Ram', '🪵', { food: 1000, wood: 800 }, 34, 4, 'capped_ram', 'Battering Rams: +160 HP, +32 vs buildings', [{ stat: 'hp', who: 'battering_ram', add: 80 }, { stat: 'bonusVs', who: 'battering_ram', vs: 'building', add: 16, hide: true }]);
mk17('onager', 'Onager', '💥', { food: 600, gold: 400 }, 28, 3, null, 'Mangonels become Onagers: +40 HP, +8 attack, +20 range', [{ stat: 'hp', who: 'mangonel', add: 20 }, { stat: 'atk', who: 'mangonel', add: 4 }, { stat: 'range', who: 'mangonel', add: 20 }]);
mk17('siege_onager', 'Siege Onager', '💥', { food: 1000, gold: 800 }, 36, 4, 'onager', 'Onagers become Siege Onagers: +60 HP, +12 attack, +20 range', [{ stat: 'hp', who: 'mangonel', add: 30 }, { stat: 'atk', who: 'mangonel', add: 6 }, { stat: 'range', who: 'mangonel', add: 20 }]);
mk17('heavy_scorpion', 'Heavy Scorpion', '🏹', { food: 900, wood: 400 }, 32, 4, null, 'Scorpions: +40 HP, +8 attack, +20 range', [{ stat: 'hp', who: 'scorpion', add: 20 }, { stat: 'atk', who: 'scorpion', add: 4 }, { stat: 'range', who: 'scorpion', add: 20 }]);
mk17('sanctity', 'Sanctity', '✝️', { gold: 120 }, 22, 3, null, 'Priests have +15 HP', [{ stat: 'hp', who: 'priest', add: 15 }]);
mk17('fervor', 'Fervor', '🔥', { gold: 140 }, 22, 3, null, 'Priests move 15% faster', [{ stat: 'speed', who: 'priest', mult: 1.15 }]);
mk17('block_printing', 'Block Printing', '📜', { gold: 200 }, 24, 4, null, 'Priests convert from 25 farther', [{ stat: 'range', who: 'priest', add: 25 }]);
mk17('illumination', 'Illumination', '💡', { gold: 300 }, 24, 4, null, 'Priests convert 40% faster', [{ stat: 'rof', who: 'priest', mult: 1.4 }]);
Object.assign(RESEARCH_DEFS, T17);

// elite versions of every unique unit
const UUS18 = Object.keys(UNIT_DEFS).filter(k => UNIT_DEFS[k].isUnique);
UUS18.forEach(u => {
    const d = UNIT_DEFS[u];
    RESEARCH_DEFS['elite_' + u] = { name: 'Elite ' + d.name, icon: d.icon, cost: { food: 600, gold: 450 }, time: 40, age: 4, req: null, std: true, civReq: d.isUnique,
        desc: `Upgrades ${d.name}: +20% HP, +20% attack, +1 armor`,
        effects: [{ stat: 'hp', who: u, mult: 1.2 }, { stat: 'atk', who: u, mult: 1.2 }, { stat: 'armor', who: u, add: 1 }] };
    const base = d.name;
    Object.defineProperty(d, 'name', { enumerable: true, configurable: true, get() { try { if (factions.player.upgrades['elite_' + u]) return 'Elite ' + base; } catch (e) {} return base; }, set(v) { } });
});

BUILDING_DEFS.town_center.researches.push('stone_wall');
BUILDING_DEFS.university.researches = ['masonry', 'architecture', 'treadmill_crane', 'ballistics', 'heated_shot', 'arrow_slits', 'guard_tower', 'keep', 'fortified_wall', 'siege_engineers', 'chemistry'];
BUILDING_DEFS.siege_workshop.researches = ['capped_ram', 'siege_ram', 'onager', 'siege_onager', 'heavy_scorpion'];
BUILDING_DEFS.monastery.researches = ['sanctity', 'fervor', 'block_printing', 'illumination'];

// unique units and unique techs now live in the Castle (like AoE2)
['barracks', 'archery_range', 'stable'].forEach(bk => { BUILDING_DEFS[bk].trains = BUILDING_DEFS[bk].trains.filter(u => !UNIT_DEFS[u].isUnique); });
BUILDING_DEFS.castle.trains = ['trebuchet'].concat(UUS18);
BUILDING_DEFS.castle.researches = Object.keys(RESEARCH_DEFS).filter(k => RESEARCH_DEFS[k].civReq);

// tower and wall upgrades change their names
const towerTiers18 = [['guard_tower', 'Guard Tower'], ['keep', 'Keep']];
Object.defineProperty(BUILDING_DEFS.watch_tower, 'name', { enumerable: true, configurable: true, get() { let n = 'Watch Tower'; try { const up = factions.player.upgrades; towerTiers18.forEach(([t, nm]) => { if (up[t]) n = nm; }); } catch (e) {} return n; }, set(v) { } });
Object.defineProperty(BUILDING_DEFS.palisade_wall, 'name', { enumerable: true, configurable: true, get() { try { return factions.player.upgrades.stone_wall ? 'Stone Wall' : 'Wooden Wall'; } catch (e) { return 'Wooden Wall'; } }, set(v) { } });
Object.defineProperty(BUILDING_DEFS.palisade_gate, 'name', { enumerable: true, configurable: true, get() { try { return factions.player.upgrades.stone_wall ? 'Stone Gate' : 'Wooden Gate'; } catch (e) { return 'Wooden Gate'; } }, set(v) { } });
Object.defineProperty(BUILDING_DEFS.palisade_wall, 'icon', { enumerable: true, configurable: true, get() { try { return factions.player.upgrades.stone_wall ? '🧱' : '🪵'; } catch (e) { return '🪵'; } }, set(v) { } });

// ------------------------------------------------------------ Market: buy and sell food, wood and stone for gold
const MKT18 = { food: ['🥩', 'Food'], wood: ['🪵', 'Wood'], stone: ['🪨', 'Stone'] };
function mktState18(fac) { if (!fac.mkt) fac.mkt = { food: 100, wood: 100, stone: 100 }; return fac.mkt; }
// v48: Coinage / Banking / Guilds shrink the market's fee, Caravan makes prices swing less
function mktRates18(fac) { const u = (fac && fac.upgrades) || {}; return { buy: 1.25 - (u.coinage ? 0.07 : 0) - (u.banking ? 0.06 : 0) - (u.guilds ? 0.07 : 0), sell: 0.75 + (u.coinage ? 0.05 : 0) + (u.banking ? 0.05 : 0) + (u.guilds ? 0.05 : 0), swing: u.caravan ? 2 : 4 }; }
function mktTrade18(res, buy) {
    const fac = factions.player, m = mktState18(fac), p = m[res], MR = mktRates18(fac);
    if (buy) {
        const cost = Math.round(p * MR.buy);
        if (fac.resources.gold < cost) { showToast("You don't have enough gold to buy that.", 'red'); return; }
        fac.resources.gold -= cost; fac.resources[res] += 100; m[res] = Math.min(300, p + MR.swing);
    } else {
        if (fac.resources[res] < 100) { showToast(`You don't have 100 ${MKT18[res][1].toLowerCase()} to sell.`, 'red'); return; }
        fac.resources[res] -= 100; fac.resources.gold += Math.round(p * MR.sell); m[res] = Math.max(30, p - MR.swing);
    }
    try { SoundEngine.playSFX('ui'); } catch (e) {}
    refreshCommandPanel();
}
const _rcp18 = refreshCommandPanel;
refreshCommandPanel = function () {
    _rcp18();
    const b = selectedEntities[0];
    if (!b || selectedEntities.length !== 1 || b.entityType !== 'building' || b.type !== 'market' || !b.built || b.owner !== 'player') return;
    const grid = document.getElementById('command-grid'), hc = document.getElementById('hover-cost'), m = mktState18(factions.player), MR = mktRates18(factions.player);
    Object.keys(MKT18).forEach(r => {
        const [ic, nm] = MKT18[r];
        grid.appendChild(createCommandButton(ic, `Buy ${nm}`, `100 for ${Math.round(m[r] * MR.buy)} 🪙`, false, () => mktTrade18(r, true), () => { hc.textContent = `Buy 100 ${nm} for ${Math.round(m[r] * MR.buy)} gold`; }));
    });
    Object.keys(MKT18).forEach(r => {
        const [ic, nm] = MKT18[r];
        grid.appendChild(createCommandButton(ic, `Sell ${nm}`, `100 for ${Math.round(m[r] * MR.sell)} 🪙`, false, () => mktTrade18(r, false), () => { hc.textContent = `Sell 100 ${nm} for ${Math.round(m[r] * MR.sell)} gold`; }));
    });
};

// ------------------------------------------------------------ AI: new buildings, siege, castle units, stone
const _ai18 = updateEnemyAI;
updateEnemyAI = function (fac, dt) {
    _ai18(fac, dt);
    fac._t18 = (fac._t18 || 0) + dt;
    if (fac._t18 < 6) return;
    fac._t18 = 0;
    const fId = fac.id, mine = buildings.filter(b => b.owner === fId), tc = mine.find(b => b.type === 'town_center');
    if (!tc || fac.age < 3) return;
    const has = t => mine.some(b => b.type === t), built = t => mine.find(b => b.type === t && b.built && b.queue.length === 0);
    // stone for the castle
    if (!has('castle') && fac.resources.stone < BUILDING_DEFS.castle.cost.stone + 40) {
        const vs = units.filter(u => u.owner === fId && u.type === 'villager');
        if (vs.filter(v => v.gatherType === 'stone').length < 3) {
            const v = vs.find(x => x.gatherType !== 'stone' && x.state === 'gathering');
            const r = v && findNearestResource(v.x, v.y, 'stone');
            if (r) { v.state = 'gathering'; v.targetEntityId = r.id; v.gatherType = 'stone'; }
        }
    }
    // construction: one new building per cycle
    const want = [['siege_workshop', 1], ['castle', 1], ['university', 1]];
    for (const [t] of want) { if (!has(t) && canAfford(fId, BUILDING_DEFS[t].cost)) { aiConstructBuilding(fId, t, tc.x, tc.y); break; } }
    // units
    const myUnits = units.filter(u => u.owner === fId), siegeN = myUnits.filter(u => UNIT_DEFS[u.type].isSiege).length, noU = CIV_DEFS[fac.civ].noUnits || [];
    const sw = built('siege_workshop');
    if (sw && siegeN < 4) {
        const r = Math.random(), pick = r < 0.5 ? 'battering_ram' : r < 0.8 ? 'mangonel' : (fac.age >= 4 && !noU.includes('bombard_cannon') ? 'bombard_cannon' : 'scorpion');
        queueUnitTraining(sw, pick);
    }
    const ca = built('castle');
    if (ca && myUnits.filter(u => u.type !== 'villager').length < 30) {
        const uu = BUILDING_DEFS.castle.trains.filter(u => UNIT_DEFS[u].isUnique === fac.civ);
        const treb = myUnits.filter(u => u.type === 'trebuchet').length;
        if (treb < 2 && Math.random() < 0.25) queueUnitTraining(ca, 'trebuchet');
        else if (uu.length) queueUnitTraining(ca, uu[Math.floor(Math.random() * uu.length)]);
    }
};
AI_TECH_ORDER17.push('masonry', 'ballistics', 'guard_tower', 'heated_shot', 'capped_ram', 'onager', 'treadmill_crane', 'stone_wall', 'chemistry', 'siege_ram', 'keep', 'architecture', 'siege_engineers', 'sanctity');

// ------------------------------------------------------------ projectiles: splash damage, stones, bolts, cannon balls
function splashHit18(p, target) {
    units.forEach(u => {
        if (u.id === target.id || isAllied(u.owner, p.owner)) return;
        if (Math.hypot(u.x - p.tx, u.y - p.ty) <= p.splash) applyDamage(u, Math.max(1, Math.round(p.dmg * 0.6)), null);
    });
    for (let i = 0; i < 10; i++) spawnParticle(p.tx + (Math.random() - 0.5) * p.splash, p.ty + (Math.random() - 0.5) * p.splash, p.kind === 'cannon' ? '#44403c' : '#a8a29e', 1);
}
const _dp18 = drawProjectile;
drawProjectile = function (p) {
    if (!p.kind) { _dp18(p); return; }
    if (p.sx === undefined) { p.sx = p.x; p.sy = p.y; p.tot = Math.max(1, Math.hypot(p.tx - p.x, p.ty - p.y)); }
    const prog = Math.min(1, 1 - Math.hypot(p.tx - p.x, p.ty - p.y) / p.tot);
    const lift = p.kind === 'bolt' ? 0 : Math.sin(prog * Math.PI) * Math.min(70, p.tot * 0.22);
    ctx.save();
    if (p.kind === 'bolt') { const a = Math.atan2(p.ty - p.y, p.tx - p.x); ctx.translate(p.x, p.y); ctx.rotate(a); ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(9, 0); ctx.stroke(); ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(8, -3.4); ctx.lineTo(8, 3.4); ctx.fill(); }
    else {
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 3, 5, 2.4, 0, 0, 6.3); ctx.fill();
        ctx.fillStyle = p.kind === 'cannon' ? '#1f1f23' : '#8d8579'; ctx.strokeStyle = '#1c1410'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(p.x, p.y - lift, p.kind === 'cannon' ? 4.2 : 5.2, 0, 6.3); ctx.fill(); ctx.stroke();
        if (p.kind === 'cannon') { ctx.fillStyle = 'rgba(200,200,200,0.35)'; ctx.beginPath(); ctx.arc(p.x - (p.tx - p.sx) * 0.02, p.y - lift + 2, 5, 0, 6.3); ctx.fill(); }
    }
    ctx.restore();
};

// ------------------------------------------------------------ siege artwork (drawn instead of an infantry figure)
const _df18 = drawFoot9;
drawFoot9 = function (u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
    if (!def.isSiege) return _df18(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t);
    const sk = skin9(civ), roll = moving ? ph * 0.9 : 0;
    const wheel = (x, y, r) => { circ9(x, y, r, '#4a3320', OUT9); circ9(x, y, r - 1.1, '#8a6238'); for (let k = 0; k < 4; k++) { const a = roll + k * Math.PI / 4; line9(x - Math.cos(a) * (r - 1), y - Math.sin(a) * (r - 1), x + Math.cos(a) * (r - 1), y + Math.sin(a) * (r - 1), '#4a3320', 0.9); } circ9(x, y, 1.2, '#9aa4ae'); };
    const crew = (x, y) => { ctx.fillStyle = '#8a6b44'; ctx.fillRect(x - 2.4, y - 7, 4.8, 7); circ9(x, y - 10, 2.8, sk, OUT9); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y - 10.4, 2.9, Math.PI, 0); ctx.fill(); };
    ctx.save(); ctx.translate(0, -2); ctx.lineCap = 'round';
    const T = u.type, hit = attacking ? Math.sin(t * 6 + u.id) : 0;
    if (T === 'battering_ram') {
        const thrust = attacking ? (Math.max(0, hit) * 7) : 0;
        wheel(-12, 9, 5.2); wheel(8, 9, 5.2);
        // log
        ctx.fillStyle = '#6b4a2a'; ctx.fillRect(-16 + thrust, -1, 40, 5.5); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.strokeRect(-16 + thrust, -1, 40, 5.5);
        ctx.fillStyle = '#6a7480'; ctx.beginPath(); ctx.moveTo(24 + thrust, -1.5); ctx.lineTo(31 + thrust, 1.7); ctx.lineTo(24 + thrust, 5.2); ctx.closePath(); ctx.fill(); ctx.stroke();
        line9(-8, -2, -8, 7, '#4a3320', 1.2); line9(6, -2, 6, 7, '#4a3320', 1.2);
        // roof
        poly9([[-20, -4], [-14, -17], [14, -17], [20, -4]], '#7a5834', OUT9); ctx.fillStyle = col; ctx.fillRect(-16, -9, 32, 3);
        for (let k = -12; k <= 12; k += 6) line9(k, -16, k - 2, -5, 'rgba(0,0,0,0.28)', 0.9);
    } else if (T === 'mangonel') {
        wheel(-10, 9, 5); wheel(9, 9, 5);
        ctx.fillStyle = '#7a5834'; ctx.fillRect(-18, 1, 36, 6); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.strokeRect(-18, 1, 36, 6);
        line9(-3, 1, -3, -12, '#5b3d20', 2.6); line9(6, 1, 6, -12, '#5b3d20', 2.6);
        const arm = attacking ? -0.9 + Math.max(0, hit) * 2.0 : -0.8;
        ctx.save(); ctx.translate(1, -11); ctx.rotate(arm); line9(-14, 0, 14, 0, '#6b4423', 2.4); circ9(14, 0, 3.1, '#8d8579', OUT9); ctx.fillStyle = '#4a3320'; ctx.fillRect(-16, -3, 5, 6); ctx.restore();
        crew(-14, 1);
    } else if (T === 'scorpion') {
        wheel(-7, 9, 4.2); wheel(8, 9, 4.2);
        ctx.fillStyle = '#7a5834'; ctx.fillRect(-14, 2, 30, 4); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.strokeRect(-14, 2, 30, 4);
        const pull = attacking ? Math.max(0, hit) * 4 : 0;
        ctx.strokeStyle = '#4a3320'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(8, -9); ctx.quadraticCurveTo(14, 0, 8, 9); ctx.stroke();
        ctx.strokeStyle = '#e8e0c8'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(8, -9); ctx.lineTo(1 - pull, 0); ctx.lineTo(8, 9); ctx.stroke();
        line9(-8, 0, 20, 0, '#5b3d20', 2); line9(1 - pull, 0, 22, 0, '#cbd5e1', 1.4); poly9([[22, -1.6], [26, 0], [22, 1.6]], '#cfd6dd', OUT9);
        crew(-9, 2);
    } else if (T === 'trebuchet') {
        ctx.scale(1.25, 1.25);
        wheel(-13, 8, 4.6); wheel(13, 8, 4.6);
        ctx.fillStyle = '#7a5834'; ctx.fillRect(-22, 2, 44, 5); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.strokeRect(-22, 2, 44, 5);
        line9(-9, 3, 0, -19, '#5b3d20', 2.8); line9(9, 3, 0, -19, '#5b3d20', 2.8); line9(-6, -9, 6, -9, '#5b3d20', 1.6);
        const a = attacking ? -0.5 + Math.max(0, hit) * 1.9 : -0.55;
        ctx.save(); ctx.translate(0, -18); ctx.rotate(a); line9(-24, 0, 12, 0, '#6b4423', 3);
        ctx.fillStyle = '#44403c'; ctx.fillRect(-29, -2, 9, 11); ctx.strokeStyle = OUT9; ctx.strokeRect(-29, -2, 9, 11);
        line9(12, 0, 17, 5, '#8a7a5a', 1); circ9(17, 6, 2.6, '#8d8579', OUT9); ctx.restore();
        crew(-19, 3);
    } else if (T === 'bombard_cannon') {
        const rec = attacking && hit > 0.8 ? 3 : 0;
        wheel(-8, 9, 5.4); wheel(8, 9, 5.4);
        ctx.fillStyle = '#6b4a2a'; ctx.fillRect(-16, 1, 32, 5); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.strokeRect(-16, 1, 32, 5);
        ctx.save(); ctx.translate(-rec, 0);
        ctx.fillStyle = '#2b2b30'; ctx.beginPath(); ctx.moveTo(-14, -6); ctx.lineTo(16, -4.5); ctx.lineTo(16, 2.5); ctx.lineTo(-14, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#3d3d44'; ctx.fillRect(14, -6, 5, 10); ctx.strokeRect(14, -6, 5, 10); ctx.fillStyle = '#b8860b'; ctx.fillRect(-4, -6, 2.4, 9); ctx.fillRect(6, -5.5, 2.4, 8.5);
        ctx.restore();
        if (attacking && hit > 0.8) circ9(23, -1, 4.4, '#fde68a'); ctx.fillStyle = col; ctx.fillRect(-16, -1, 3, 4);
        crew(-14, 1);
    }
    ctx.restore();
};

// ------------------------------------------------------------ building artwork on top of the generic walls
const _db18 = drawBuilding;
drawBuilding = function (b) {
    _db18(b);
    const _d = BUILDING_DEFS[b.type], _f = factions[b.owner];
    if (_d.isWall && _f && _f.upgrades.stone_wall) {   // stone walls: grey blocks over the wooden posts
        const a = b.ang || 0, hh = b.size / 2, ca = Math.cos(a), sa = Math.sin(a);
        ctx.save(); ctx.translate(b.x, b.y); ctx.globalAlpha = b.built ? 1 : 0.55; ctx.lineCap = 'butt';
        ctx.strokeStyle = '#1c1410'; ctx.lineWidth = 9.5; ctx.beginPath(); ctx.moveTo(-hh * ca, -hh * sa - 3); ctx.lineTo(hh * ca, hh * sa - 3); ctx.stroke();
        ctx.strokeStyle = '#8d8579'; ctx.lineWidth = 7.5; ctx.beginPath(); ctx.moveTo(-hh * ca, -hh * sa - 3); ctx.lineTo(hh * ca, hh * sa - 3); ctx.stroke();
        ctx.strokeStyle = '#b5ada0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-hh * ca, -hh * sa - 5.5); ctx.lineTo(hh * ca, hh * sa - 5.5); ctx.stroke();
        ctx.strokeStyle = '#5c564d'; ctx.lineWidth = 1; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(-hh * ca, -hh * sa - 3); ctx.lineTo(hh * ca, hh * sa - 3); ctx.stroke(); ctx.setLineDash([]);
        ctx.restore();
    }
    if (!['market', 'university', 'siege_workshop', 'castle'].includes(b.type)) return;
    const H = BH[b.type], h = b.size / 2, fac = factions[b.owner] || factions.player, arch = CIV_DEFS[fac.civ]?.archStyle || 'gothic';
    const trim = archStyle(arch).trim, top = archStyle(arch).top;
    ctx.save(); ctx.translate(b.x, b.y - H); ctx.globalAlpha = b.built ? 1 : 0.5; ctx.lineJoin = 'round';
    if (b.type === 'market') {
        for (let k = 0; k < 3; k++) {
            const x0 = -h + 8 + k * (b.size - 16) / 3, w = (b.size - 16) / 3 - 4;
            for (let s = 0; s < 4; s++) { ctx.fillStyle = s % 2 ? '#f5f0e0' : fac.color; ctx.fillRect(x0 + s * w / 4, -h + 6, w / 4 + 0.5, 16); }
            ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.strokeRect(x0, -h + 6, w, 16);
            ctx.fillStyle = ['#c0842d', '#7a9a3a', '#b84a3a'][k]; ctx.fillRect(x0 + 2, -h + 26, w - 4, 8); ctx.strokeRect(x0 + 2, -h + 26, w - 4, 8);
        }
        circ9(0, h * 0.35, 8, '#facc15', '#78350f'); ctx.fillStyle = '#78350f'; ctx.font = 'bold 10px serif'; ctx.textAlign = 'center'; ctx.fillText('$', 0, h * 0.35 + 3.5);
    } else if (b.type === 'university') {
        ctx.fillStyle = '#e9e1c8'; ctx.beginPath(); ctx.arc(0, 4, h * 0.5, Math.PI, 0); ctx.fill(); ctx.strokeStyle = trim; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = fac.color; ctx.beginPath(); ctx.arc(0, 4, h * 0.36, Math.PI, 0); ctx.fill();
        line9(0, -h * 0.5 + 4, 0, -h * 0.5 - 8, '#3b2a1a', 2); poly9([[0, -h * 0.5 - 8], [9, -h * 0.5 - 5], [0, -h * 0.5 - 2]], fac.color, OUT9);
        for (let k = -2; k <= 2; k++) { ctx.fillStyle = '#efe8d2'; ctx.fillRect(k * h * 0.34 - 2.4, 6, 4.8, h * 0.62); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 0.8; ctx.strokeRect(k * h * 0.34 - 2.4, 6, 4.8, h * 0.62); }
        ctx.fillStyle = '#7a1f1f'; ctx.fillRect(-9, -h + 6, 18, 12); ctx.fillStyle = '#f5ecc8'; ctx.fillRect(-7, -h + 8, 14, 8); line9(0, -h + 8, 0, -h + 16, '#7a1f1f', 1);
    } else if (b.type === 'siege_workshop') {
        ctx.fillStyle = '#6b4a2a'; for (let k = 0; k < 3; k++) { ctx.fillRect(-h + 8, h * 0.15 + k * 6, 26, 5); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.8; ctx.strokeRect(-h + 8, h * 0.15 + k * 6, 26, 5); }
        circ9(h * 0.4, -h * 0.2, 13, '#6a7480', OUT9); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + nowS() * (b.built ? 0.5 : 0); poly9([[Math.cos(a - 0.2) * 13 + h * 0.4, Math.sin(a - 0.2) * 13 - h * 0.2], [Math.cos(a) * 18 + h * 0.4, Math.sin(a) * 18 - h * 0.2], [Math.cos(a + 0.2) * 13 + h * 0.4, Math.sin(a + 0.2) * 13 - h * 0.2]], '#6a7480', OUT9); }
        circ9(h * 0.4, -h * 0.2, 5, '#3f4752', OUT9);
        line9(-h + 12, -h * 0.5, h * 0.1, -h * 0.5, '#6b4423', 4); poly9([[h * 0.1, -h * 0.5 - 3], [h * 0.1 + 8, -h * 0.5], [h * 0.1, -h * 0.5 + 3]], '#9aa4ae', OUT9);
    } else if (b.type === 'castle') {
        const tw = h * 0.42;
        [[-h, -h], [h - tw, -h], [-h, h - tw], [h - tw, h - tw]].forEach(([x, y]) => {
            ctx.fillStyle = shadeHexColor(top, -8); ctx.fillRect(x, y, tw, tw); ctx.strokeStyle = trim; ctx.lineWidth = 2; ctx.strokeRect(x, y, tw, tw);
            ctx.fillStyle = trim; for (let k = 0; k < 3; k++) ctx.fillRect(x + 1 + k * (tw / 3), y - 3, tw / 3 - 3, 4);
            ctx.fillStyle = '#1c1410'; ctx.fillRect(x + tw / 2 - 1.5, y + tw / 2 - 4, 3, 8);
        });
        ctx.fillStyle = shadeHexColor(top, -20); ctx.fillRect(-h * 0.46, -h * 0.46, h * 0.92, h * 0.92); ctx.strokeStyle = trim; ctx.lineWidth = 2.5; ctx.strokeRect(-h * 0.46, -h * 0.46, h * 0.92, h * 0.92);
        ctx.fillStyle = trim; for (let k = 0; k < 5; k++) ctx.fillRect(-h * 0.46 + k * h * 0.2, -h * 0.46 - 4, h * 0.14, 5);
        ctx.fillStyle = fac.color; ctx.fillRect(-h * 0.3, -h * 0.3, h * 0.6, h * 0.6); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.strokeRect(-h * 0.3, -h * 0.3, h * 0.6, h * 0.6);
        line9(0, -h * 0.3, 0, -h * 0.3 - 22, '#3b2a1a', 2.2); const wv = Math.sin(nowS() * 3 + b.id) * 3; poly9([[0, -h * 0.3 - 22], [14, -h * 0.3 - 19 + wv], [0, -h * 0.3 - 13]], fac.color, OUT9);
        ctx.fillStyle = '#1c1410'; ctx.beginPath(); ctx.moveTo(-8, h * 0.58); ctx.lineTo(-8, h * 0.4); ctx.arc(0, h * 0.4, 8, Math.PI, 0); ctx.lineTo(8, h * 0.58); ctx.fill();
    }
    ctx.restore();
};
