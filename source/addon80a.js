// ======================================================================
// v80 — VICTORIAN: Settlement Age before the Exploration Age, 17th / 18th century (like Cossacks 3):
//   · the army only opens up in the Exploration Age (Settlement Age = economy only)
//   · Town Center research "Ⅷ" (18th Century) needs the Fortress Age and costs extra
//   · two Barracks: 17th century (Musketeer, Pikeman, nation units of the early period) and
//     18th century (Musketeer, Grenadier, Skirmisher, nation units of the later period, e.g. Highlanders)
//   · most Academy techs wait for the 18th century
// ======================================================================
(function () {
  'use strict';
  if (!(window.G66 && window.G66.on)) return;
  const CAP = ['Settlement', 'Exploration', 'Commerce', 'Fortress', 'Industrial'];
  // ---- 1. Settlement Age
  try {
    AGES[0] = { name: 'SETTLEMENT AGE', nextName: 'Exploration Age', cost: { food: 250, wood: 150 }, time: 22 };
    AGE_SHORT17[0] = 'Settlement Age'; AGE_NAMES[0] = 'Settlement Age';
    ['town_center', 'house', 'lumber_camp', 'mining_camp', 'mill', 'farm', 'dock', 'trade_post', 'outpost'].forEach(k => { if (BUILDING_DEFS[k]) BUILDING_DEFS[k].ageReq = 0; });
    if (RESEARCH_DEFS.loom) RESEARCH_DEFS.loom.age = 0;
  } catch (e) { console.warn('v80 ages', e); }
  const _ig = initGame;
  initGame = function () { _ig.apply(this, arguments); try { for (const k in factions) if (factions[k] && !factions[k].__a80) { factions[k].__a80 = 1; factions[k].age = 0; } } catch (e) { } };

  // ---- 2. 17th / 18th century units
  const U = UNIT_DEFS, G17 = ['militia', 'spearman'], G18 = ['militia18', 'hand_cannoneer', 'archer'];
  try {
    if (!U.militia18) { U.militia18 = JSON.parse(JSON.stringify(U.militia)); Object.assign(U.militia18, { name: 'Musketeer', hp: U.militia.hp + 12, atk: U.militia.atk + 3, armor: (U.militia.armor || 0) + 1, cost: { food: 60, wood: 35, gold: 15 }, trainTime: 10, ageReq: 1 }); }
    U.militia.cent66 = 17; U.spearman.cent66 = 17; U.militia18.cent66 = 18; U.hand_cannoneer.cent66 = 18; U.archer.cent66 = 18;
    try { if (typeof SOLDIER !== 'undefined' && SOLDIER.militia) SOLDIER.militia18 = SOLDIER.militia; } catch (e) { }
    const B = BUILDING_DEFS, b17 = [], b18 = [];
    (B.barracks.trains || []).forEach(id => {
      if (id === 'militia' || id === 'spearman') { b17.push(id); return; }
      if (id === 'archer' || id === 'hand_cannoneer') { b18.push(id); return; }
      const d = U[id]; if (!d) return; d.cent66 = (d.ageReq || 1) <= 1 ? 17 : 18; (d.cent66 === 17 ? b17 : b18).push(id);
    });
    b18.unshift('militia18');
    B.barracks.trains = b17; B.barracks.name = 'Barracks (XVII)';
    B.barracks18 = Object.assign(JSON.parse(JSON.stringify(B.barracks)), { name: 'Barracks (XVIII)', trains: b18, ageReq: 1, icon: '🏛️' });
    delete B.barracks18.isUnique;
    if (window.__hook28) { window.__hook28(B.barracks18, 'building', 'barracks18'); window.__hook28(U.militia18, 'unit', 'militia18'); }
    // a Highlander for the British (better musketeer: tougher and hits harder, 18th century barracks)
    if (!U.vu_highlander) {
      U.vu_highlander = Object.assign(JSON.parse(JSON.stringify(U.militia18)), { name: 'Highlander', icon: '🏴', hp: U.militia18.hp + 28, atk: U.militia18.atk + 3, cost: { food: 70, wood: 35, gold: 35 }, ageReq: 2, cent66: 18, __nat66: 'britons' });
      B.barracks18.trains.push('vu_highlander');
      Object.keys(CIV_DEFS).forEach(c => { if (c !== 'britons') { CIV_DEFS[c].lacks = (CIV_DEFS[c].lacks || []).concat(['vu_highlander']); } });
      try { if (typeof SOLDIER !== 'undefined' && SOLDIER.militia) SOLDIER.vu_highlander = SOLDIER.militia; } catch (e) { }
    }
    // the 17th-century barracks of a people that has no nation unit that early still trains the two basics
  } catch (e) { console.warn('v80 units', e); }

  // ---- 3. the 18th Century research (Roman numeral button) at the Town Center
  try {
    RESEARCH_DEFS.century18 = { name: '18th Century', icon: 'Ⅷ', cost: { food: 1400, gold: 1100, iron: 250 }, time: 70, age: 3, req: null, desc: 'Opens the 18th-century Barracks: Musketeers, Grenadiers, Skirmishers and the nations\' later units. Needs the Fortress Age.', effects: [], std: true };
    const tc = BUILDING_DEFS.town_center; if (tc.researches && !tc.researches.includes('century18')) tc.researches.push('century18');
    // most Academy techs are 18th-century techs (about 70 %)
    const un = BUILDING_DEFS.university; let i = 0;
    (un.researches || []).forEach(id => { const t = RESEARCH_DEFS[id]; if (!t || t.req) return; if ((i++ * 7 + 3) % 10 < 7) { t.req = 'century18'; t.cent18 = 1; } });
  } catch (e) { console.warn('v80 tech', e); }
  const _aru = applyResearchUpgrade;
  applyResearchUpgrade = function (owner, key) { _aru.apply(this, arguments); try { if (key === 'century18' && owner === 'player') showToast('The 18th century dawns: build the new Barracks (XVIII).', 'amber'); } catch (e) { } };

  // ---- 4. the villager's build menu: second Barracks, readable lock labels
  const _rcp = refreshCommandPanel;
  refreshCommandPanel = function () {
    _rcp.apply(this, arguments);
    try {
      const title = document.getElementById('command-title'), grid = document.getElementById('command-grid'); if (!title || !grid) return;
      [...grid.querySelectorAll('span')].forEach(s => { const m = /^Age (\d)$/.exec((s.textContent || '').trim()); if (m && CAP[+m[1]]) s.textContent = CAP[+m[1]]; });
      if (!/CONSTRUCT/.test(title.textContent) || grid.querySelector('[data-b80]')) return;
      const pf = getPlayerFaction(), d = BUILDING_DEFS.barracks18, has = !!(pf.upgrades && pf.upgrades.century18), locked = !has || pf.age < d.ageReq;
      const btn = createCommandButton(d.icon, d.name, locked ? '18th century' : formatCostText(bldCost('barracks18', 'player')), locked, () => startBuildPlacement('barracks18'), () => { const hc = document.getElementById('hover-cost'); if (hc) hc.innerHTML = `${d.name}: ${has ? formatCostText(bldCost('barracks18', 'player')) : 'research the 18th Century (Ⅷ) at the Town Center first'}`; });
      btn.setAttribute('data-b80', '1');
      const kids = [...grid.children], bar = kids.find(k => /Barracks/.test(k.textContent || '')); if (bar && bar.nextSibling) grid.insertBefore(btn, bar.nextSibling); else grid.appendChild(btn);
    } catch (e) { }
  };
  const _sbp = startBuildPlacement;
  startBuildPlacement = function (type) { try { if (type === 'barracks18' && !(factions.player.upgrades && factions.player.upgrades.century18)) { showToast('Research the 18th Century (Ⅷ) at the Town Center first.', 'amber'); return; } } catch (e) { } return _sbp.apply(this, arguments); };

  // ---- 5. computer players: research the 18th century once rich, and build the second Barracks
  let tk = 0;
  const _us = updateSimulation;
  updateSimulation = function (dt) {
    _us.apply(this, arguments);
    tk += dt; if (tk < 6) return; tk = 0;
    try {
      for (const id in factions) {
        const f = factions[id]; if (!f || f.isHuman || id === 'player' || f.defeated || (f.age | 0) < 3) continue;
        if (!f.upgrades.century18) {
          const tc = buildings.find(b => b.owner === id && b.type === 'town_center' && b.built && !b.queue.some(q => q.kind === 'tech' && q.type === 'century18') && b.queue.length < 2);
          if (tc && canAfford(id, RESEARCH_DEFS.century18.cost) && (f.resources.gold > 1600)) queueResearch(tc, 'century18');
        } else if (!buildings.some(b => b.owner === id && b.type === 'barracks18')) {
          const nb = buildings.find(b => b.owner === id && b.type === 'barracks' && b.built); const cost = bldCost('barracks18', id);
          if (nb && canAfford(id, cost)) { for (const [dx, dy] of [[110, 0], [-110, 0], [0, 110], [0, -110], [110, 110], [-110, -110]]) { const x = nb.x + dx, y = nb.y + dy; if (isValidBuildLocation(x, y, BUILDING_DEFS.barracks18.size)) { spendResources(id, cost); const nbld = createBuilding('barracks18', id, x, y, true); if (nbld && !buildings.includes(nbld)) buildings.push(nbld); break; } } }
        }
      }
    } catch (e) { }
  };
})();
