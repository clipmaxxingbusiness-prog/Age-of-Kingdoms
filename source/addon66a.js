// ======================================================================
// 0.6.0 — VICTORIAN ERA (AoE III style peoples). Off by default.
//   · toggle in Settings > "Game mode" (and a chip on the main menu); the page reloads
//   · 23 peoples (they ride on carrier ids so flags, AI, sprites and building looks keep working)
//   · NO STONE: only wood, food, gold, coal, iron. Stone nodes become iron ore, stone costs become iron.
//   · musketeers, pikemen, riflemen, grenadiers, hussars, dragoons, cuirassiers, falconets, field cannons, mortars, heavy cannons + 2 unique units per people
// ======================================================================
(function () {
    'use strict';
    const KEY = 'eaw_victorian';
    const ROSTER = {"nations":{"britons":{"name":"British","fx":[{"stat":"range","who":"ranged","mult":1.1}],"txt":["+10% range for all gunpowder & ranged units","Strong riflemen and the Royal Navy"],"un":[{"id":"vu_redcoat_guard","name":"Guards Grenadier","icon":"\ud83d\udc82","slot":"hand_cannoneer","hp":1.25,"atk":1.1,"gold":15},{"id":"vu_highland_rifle","name":"Highland Sharpshooter","icon":"\ud83c\udff4","slot":"archer","rng":1.15,"atk":1.2,"gold":20}]},"franks":{"name":"French","fx":[{"stat":"atk","who":"cavalry","mult":1.12},{"stat":"hp","who":"cavalry","mult":1.1}],"txt":["+12% cavalry attack, +10% cavalry HP","Elegant artillery and cavalry"],"un":[{"id":"vu_voltigeur","name":"Voltigeur","icon":"\ud83c\udf96\ufe0f","slot":"archer","spd":1.12,"atk":1.1,"gold":15},{"id":"vu_old_guard","name":"Old Guard","icon":"\ud83d\udc3b","slot":"hand_cannoneer","hp":1.35,"atk":1.2,"gold":25}]},"spanish":{"name":"Spanish","fx":[{"stat":"hp","who":"military","mult":1.08}],"txt":["+8% HP for all military units","Tough guerrillas and lancers"],"un":[{"id":"vu_guerrilla","name":"Guerrillero","icon":"\ud83d\udde1\ufe0f","slot":"archer","spd":1.15,"hp":1.1},{"id":"vu_lancero","name":"Lancero","icon":"\ud83d\udc0e","slot":"scout","hp":1.3,"atk":1.4,"gold":25}]},"portuguese":{"name":"Portuguese","fx":[{"stat":"range","who":"siege","mult":1.15}],"txt":["+15% artillery range","Cacadores and royal dragoons"],"un":[{"id":"vu_cacador","name":"Ca\u00e7ador","icon":"\ud83c\udfaf","slot":"archer","rng":1.12,"atk":1.15,"gold":15},{"id":"vu_dragao_real","name":"Drag\u00e3o Real","icon":"\ud83c\udfc7","slot":"camel_rider","hp":1.2,"atk":1.15,"gold":20}]},"burgundians":{"name":"Dutch","fx":[{"stat":"cost","who":"villager","mult":0.9}],"txt":["Settlers cost 10% less","Rich bankers and mounted ruyters"],"un":[{"id":"vu_stadholder_guard","name":"Stadholder Guard","icon":"\ud83e\udde1","slot":"hand_cannoneer","hp":1.25,"atk":1.1,"gold":20},{"id":"vu_ruyter","name":"Ruyter","icon":"\ud83c\udfc7","slot":"camel_rider","hp":1.15,"atk":1.2,"gold":15}]},"teutons":{"name":"Germans","fx":[{"stat":"atk","who":"infantry","mult":1.1}],"txt":["+10% infantry attack","Disciplined drill and jaegers"],"un":[{"id":"vu_jaeger","name":"J\u00e4ger","icon":"\ud83e\udd8c","slot":"archer","rng":1.1,"atk":1.2,"gold":15},{"id":"vu_uhlan","name":"Uhlan","icon":"\ud83d\udc0e","slot":"scout","hp":1.25,"atk":1.35,"gold":25}]},"slavs":{"name":"Russians","fx":[{"stat":"hp","who":"infantry","mult":1.12}],"txt":["+12% infantry HP","Hardy conscripts and Cossacks"],"un":[{"id":"vu_cossack","name":"Cossack","icon":"\ud83d\udc0e","slot":"scout","spd":1.1,"atk":1.4,"hp":1.2,"gold":20},{"id":"vu_streltsy","name":"Streltsy","icon":"\ud83d\udd2b","slot":"militia","hp":1.2,"atk":1.15,"gold":15}]},"turks":{"name":"Ottomans","fx":[{"stat":"hp","who":"siege","mult":1.15}],"txt":["+15% artillery HP","Janissaries and Sipahi"],"un":[{"id":"vu_janissary_v","name":"Janissary","icon":"\ud83c\udf19","slot":"militia","hp":1.25,"atk":1.2,"gold":20},{"id":"vu_sipahi_v","name":"Sipahi","icon":"\ud83d\udc0e","slot":"scout","hp":1.3,"atk":1.3,"gold":25}]},"danes":{"name":"Swedes","fx":[{"stat":"speed","who":"infantry","mult":1.06}],"txt":["+6% infantry speed","Caroleans and Hakkapeliitta"],"un":[{"id":"vu_carolean","name":"Carolean","icon":"\ud83d\udc51","slot":"militia","hp":1.25,"atk":1.2,"gold":20},{"id":"vu_hakkapeliitta","name":"Hakkapeliitta","icon":"\ud83d\udc0e","slot":"scout","hp":1.25,"atk":1.35,"spd":1.05,"gold":20}]},"italians":{"name":"Italians","fx":[{"stat":"cost","who":"building","res":"wood","mult":0.9}],"txt":["Buildings cost 10% less wood","Bersaglieri and Redshirts"],"un":[{"id":"vu_bersaglieri","name":"Bersaglieri","icon":"\ud83e\udeb6","slot":"archer","spd":1.2,"atk":1.1,"gold":15},{"id":"vu_redshirt","name":"Redshirt","icon":"\u2764\ufe0f","slot":"militia","hp":1.2,"atk":1.15,"gold":15}]},"papal":{"name":"Maltese","fx":[{"stat":"armor","who":"military","add":1}],"txt":["+1 armor for all military units","Hospitaller knights"],"un":[{"id":"vu_hospitaller","name":"Knight Hospitaller","icon":"\u271a","slot":"knight","hp":1.2,"atk":1.15,"gold":30},{"id":"vu_maltese_guard","name":"Maltese Guard","icon":"\ud83d\udee1\ufe0f","slot":"hand_cannoneer","hp":1.3,"atk":1.0,"gold":20}]},"poles":{"name":"Americans","fx":[{"stat":"hp","who":"villager","mult":1.15}],"txt":["Settlers have +15% HP","Minutemen and Rough Riders"],"un":[{"id":"vu_minuteman","name":"Minuteman","icon":"\ud83d\udd14","slot":"archer","atk":1.15,"rng":1.1,"gold":10},{"id":"vu_rough_rider","name":"Rough Rider","icon":"\ud83e\udd20","slot":"scout","hp":1.3,"atk":1.3,"gold":25}]},"lithuanians":{"name":"Canadians","fx":[{"stat":"speed","who":"villager","mult":1.08}],"txt":["Settlers move 8% faster","Voyageurs and Mounties"],"un":[{"id":"vu_voyageur","name":"Voyageur","icon":"\ud83d\udef6","slot":"archer","spd":1.1,"atk":1.15,"gold":10},{"id":"vu_mountie","name":"Mountie","icon":"\ud83c\udf41","slot":"camel_rider","hp":1.2,"atk":1.2,"gold":20}]},"catalans":{"name":"Mexicans","fx":[{"stat":"hp","who":"cavalry","mult":1.1}],"txt":["+10% cavalry HP","Soldados and Charro Lancers"],"un":[{"id":"vu_soldado","name":"Soldado","icon":"\ud83c\udf35","slot":"militia","hp":1.2,"atk":1.15,"gold":15},{"id":"vu_charro","name":"Charro Lancer","icon":"\ud83d\udc0e","slot":"scout","hp":1.3,"atk":1.3,"gold":25}]},"japanese":{"name":"Japanese","fx":[{"stat":"atk","who":"melee","mult":1.12}],"txt":["+12% melee attack","Ashigaru guns and Samurai riders"],"un":[{"id":"vu_ashigaru","name":"Ashigaru","icon":"\ud83c\udf8c","slot":"militia","hp":1.1,"atk":1.2,"gold":15},{"id":"vu_samurai_rider","name":"Samurai Cavalry","icon":"\u2694\ufe0f","slot":"knight","hp":1.1,"atk":1.3,"gold":30}]},"chinese":{"name":"Chinese","fx":[{"stat":"cost","who":"military","res":"food","mult":0.9}],"txt":["Military units cost 10% less food","Banner Army and Qing cavalry"],"un":[{"id":"vu_banner_army","name":"Banner Army","icon":"\ud83c\udfee","slot":"militia","hp":1.15,"atk":1.15,"gold":15},{"id":"vu_qing_horse","name":"Qing Cavalry","icon":"\ud83d\udc0e","slot":"scout","hp":1.25,"atk":1.3,"gold":20}]},"indians":{"name":"Indians","fx":[{"stat":"hp","who":"military","mult":1.06},{"stat":"cost","who":"villager","mult":0.95}],"txt":["+6% military HP, Settlers cost 5% less","Sepoys and Sowars"],"un":[{"id":"vu_sepoy","name":"Sepoy","icon":"\ud83d\udd34","slot":"militia","hp":1.2,"atk":1.1,"gold":10},{"id":"vu_sowar","name":"Sowar","icon":"\ud83d\udc0e","slot":"scout","hp":1.3,"atk":1.3,"gold":20}]},"aztecs":{"name":"Aztecs","fx":[{"stat":"speed","who":"infantry","mult":1.08}],"txt":["+8% infantry speed","Arrow Knights and Eagle Runners"],"un":[{"id":"vu_arrow_knight","name":"Arrow Knight","icon":"\ud83c\udff9","slot":"archer","rng":1.1,"atk":1.2,"hp":1.1,"gold":15},{"id":"vu_eagle_runner","name":"Eagle Runner","icon":"\ud83e\udd85","slot":"scout","spd":1.2,"atk":1.2,"gold":15}]},"incas":{"name":"Inca","fx":[{"stat":"hp","who":"infantry","mult":1.1}],"txt":["+10% infantry HP","Bolas Warriors and Huaraca Slingers"],"un":[{"id":"vu_bolas_warrior","name":"Bolas Warrior","icon":"\ud83e\udea2","slot":"archer","atk":1.15,"spd":1.1,"gold":10},{"id":"vu_huaraca","name":"Huaraca Slinger","icon":"\ud83c\udf00","slot":"militia","rng":1.1,"atk":1.15,"gold":10}]},"ethiopians":{"name":"Ethiopians","fx":[{"stat":"armor","who":"infantry","add":1}],"txt":["+1 armor for infantry","Neftenya and Gascenya riders"],"un":[{"id":"vu_neftenya","name":"Neftenya Musketeer","icon":"\ud83d\udd2b","slot":"militia","hp":1.2,"atk":1.2,"gold":15},{"id":"vu_gascenya","name":"Gascenya Rider","icon":"\ud83d\udc0e","slot":"scout","hp":1.2,"atk":1.3,"spd":1.05,"gold":15}]},"malians":{"name":"Hausa","fx":[{"stat":"speed","who":"cavalry","mult":1.08}],"txt":["+8% cavalry speed","Gunners and Lifidi Knights"],"un":[{"id":"vu_hausa_gunner","name":"Hausa Gunner","icon":"\ud83d\udd2b","slot":"archer","atk":1.15,"rng":1.1,"gold":10},{"id":"vu_lifidi","name":"Lifidi Knight","icon":"\ud83d\udc34","slot":"knight","hp":1.15,"atk":1.2,"gold":25}]},"cumans":{"name":"Lakota","fx":[{"stat":"speed","who":"cavalry","mult":1.1}],"txt":["+10% cavalry speed","Wakina riflemen and Axe Riders"],"un":[{"id":"vu_wakina","name":"Wakina Rifleman","icon":"\ud83e\udeb6","slot":"archer","atk":1.15,"spd":1.1,"gold":10},{"id":"vu_axe_rider","name":"Axe Rider","icon":"\ud83e\ude93","slot":"scout","atk":1.5,"hp":1.2,"gold":15}]},"mapuche":{"name":"Haudenosaunee","fx":[{"stat":"hp","who":"infantry","mult":1.08},{"stat":"speed","who":"infantry","mult":1.05}],"txt":["+8% infantry HP, +5% infantry speed","Mohawk warriors and Aenna blowgunners"],"un":[{"id":"vu_mohawk","name":"Mohawk Warrior","icon":"\ud83e\ude93","slot":"spearman","atk":1.5,"hp":1.2,"spd":1.1,"gold":15},{"id":"vu_aenna","name":"Aenna Rifleman","icon":"\ud83c\udf32","slot":"archer","rng":1.1,"atk":1.1,"gold":10}]}},"slot":{"militia":["musketeer","gun","i"],"spearman":["pikeman","pike","i"],"archer":["rifleman","gun","i"],"hand_cannoneer":["grenadier","gun","i"],"scout":["hussar","sword","c"],"knight":["cuirassier","lance","c"],"camel_rider":["dragoon","lance","c"],"scorpion":["falconet","mang","w"],"mangonel":["cannon","mang","w"],"trebuchet":["mortar","mang","w"],"bombard_cannon":["heavy_cannon","mang","w"]},"stem":{"musketeer":"v_musketeer","pikeman":"v_pikeman","rifleman":"v_rifleman","grenadier":"v_grenadier","hussar":"v_hussar","cuirassier":"v_cuirassier","dragoon":"v_dragoon","falconet":"v_falconet","cannon":"v_cannon","mortar":"v_mortar","heavy_cannon":"v_heavy_cannon"}};
    let on = false; try { on = localStorage.getItem(KEY) === '1'; } catch (e) { }
    const V = window.G66 = { on, ROSTER };
    if (on) { try { if (window.G64) { G64.ancient = false; G64.setEra(false); } } catch (e) { } }
    V.set = function (v) {
        try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { }
        if (v) { try { G64.setEra(false); } catch (e) { } }
        try { location.reload(); } catch (e) { }
    };
    // turning Ancient on turns Victorian off
    try { if (window.G64 && G64.setEra) { const se = G64.setEra; G64.setEra = function (a) { if (a) { try { localStorage.setItem(KEY, '0'); } catch (e) { } } return se.apply(this, arguments); }; } } catch (e) { }

    // ------------------------------------------------------------------ UI: settings tab + main-menu chip
    function settingsTab() {
        const modal = document.getElementById('settings-modal'); if (!modal) return;
        const tabs = modal.querySelector('.s22-tabs'), body = modal.querySelector('.s22-body');
        if (!tabs || !body || document.getElementById('s66tab')) return;
        const t = document.createElement('button'); t.type = 'button'; t.className = 's22-tab'; t.id = 's66tab'; t.textContent = '🎩 Game mode';
        const page = document.createElement('div'); page.className = 's22-page'; page.id = 's66page';
        const row = (title, desc, checked, fn) => {
            const r = document.createElement('div'); r.className = 's22-row';
            r.innerHTML = '<div class="s22-lab"><b>' + title + '</b><small>' + desc + '</small></div><div class="s22-ctl"><input type="checkbox" style="width:19px;height:19px"' + (checked ? ' checked' : '') + '></div>';
            const i = r.querySelector('input'); i.onchange = () => { if (!fn(i.checked)) i.checked = !i.checked; }; page.appendChild(r);
        };
        row('Use Victorian civs', 'Off by default. Plays an Age of Empires III style game: 23 peoples (British, French, Russians, Ottomans, Aztecs, Lakota …), musketeers, cavalry and cannons. Stone is removed: only wood, food, gold, coal and iron. The page reloads.', V.on, v => {
            if (!confirm(v ? 'Turn on Victorian civs?\n\n23 new peoples, black-powder armies, and NO stone (wood, food, gold, coal, iron only).\n\nThe page reloads.' : 'Go back to the medieval game?\n\nThe page reloads.')) return false;
            V.set(v); return true;
        });
        row('Ancient Era mode', 'Switches off Victorian. See the chip on the main menu for details.', !!(window.G64 && G64.ancient), v => {
            if (!confirm(v ? 'Turn on Ancient Era mode? (Victorian turns off.) The page reloads.' : 'Turn Ancient Era mode off? The page reloads.')) return false;
            try { G64.setEra(v); } catch (e) { } try { location.reload(); } catch (e) { } return true;
        });
        body.appendChild(page); tabs.appendChild(t);
        t.onclick = () => { body.querySelectorAll('.s22-page').forEach(p => p.classList.remove('on')); tabs.querySelectorAll('.s22-tab').forEach(x => x.classList.remove('on')); page.classList.add('on'); t.classList.add('on'); };
        tabs.querySelectorAll('.s22-tab').forEach(x => { if (x !== t) x.addEventListener('click', () => { page.classList.remove('on'); t.classList.remove('on'); }); });
    }
    function chip() {
        const c = document.createElement('div'); c.id = 'victorian-chip66';
        c.style.cssText = 'position:fixed;left:14px;bottom:84px;z-index:60;background:rgba(26,21,16,.92);border:1px solid #8a6d2f;color:#e9d9a8;border-radius:8px;padding:8px 12px;font:600 13px system-ui,sans-serif;cursor:pointer;max-width:290px;box-shadow:0 2px 10px rgba(0,0,0,.5);user-select:none';
        c.innerHTML = (V.on ? '🎩 Victorian civs: <span style="color:#7be07b">ON</span>' : '🎩 Victorian civs: <span style="color:#d98a8a">OFF</span>') + '<div style="font-weight:400;font-size:11px;opacity:.8;margin-top:3px">' + (V.on ? '23 AoE III peoples, no stone. Click to go back to medieval.' : 'Click to play the 23 Age of Empires III style peoples with muskets & cannons — no stone.') + '</div>';
        c.addEventListener('click', () => { if (!confirm(V.on ? 'Go back to the medieval game?\n\nThe page reloads.' : 'Turn on Victorian civs?\n\n23 peoples, black-powder armies, NO stone (wood, food, gold, coal, iron only).\n\nThe page reloads.')) return; V.set(!V.on); });
        document.body.appendChild(c);
        setInterval(() => {
            const a = document.getElementById('ancient-chip64'); c.style.display = a ? a.style.display : 'none';
            if (window.MOBILE65) { c.style.left = 'auto'; c.style.right = '10px'; c.style.bottom = '48px'; c.style.maxWidth = '210px'; c.style.padding = '5px 8px'; c.style.fontSize = '11px'; const d = c.querySelector('div'); if (d) d.style.display = 'none'; }
        }, 400);
    }
    const bootUI = () => { chip(); setInterval(settingsTab, 700); };
    if (document.body) bootUI(); else document.addEventListener('DOMContentLoaded', bootUI);
    if (!on) return;

    // ================================================================== VICTORIAN MODE
    const NAT = ROSTER.nations, SLOT = ROSTER.slot, CARR = Object.keys(NAT);
    window.SPR56_VP = {}; CARR.forEach(c => { SPR56_VP[c] = 1; });
    const setProp = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: true, configurable: true, writable: true });
    const lockName = (o, v) => Object.defineProperty(o, 'name', { enumerable: true, configurable: true, get() { return v; }, set(x) { } });

    // ---- 0. Victorian buildings (brick, slate, chimneys): one shared set, every people shows it
    (function () {
        const D = window.SPR55_DATA = window.SPR55_DATA || {};
        const KS = ['house', 'town_center', 'barracks', 'archery', 'stable', 'siege_ws', 'blacksmith', 'market', 'tower', 'monastery', 'university', 'castle', 'tavern'];
        CARR.forEach(c => KS.forEach(k => { try { Object.defineProperty(D, c + '/b_' + k + '_s', { configurable: true, enumerable: true, get() { return D['vicb/b_' + k + '_s']; }, set(v) { } }); } catch (e) { } }));
        const sc = document.createElement('script'); sc.async = true; sc.src = 'packs/vic_b.js?v=' + (window.SPR56_V || 1); document.head.appendChild(sc);
    })();

    // ---- 1. peoples: only the 23 carriers are listed
    Object.keys(CIV_DEFS).forEach(k => { const v = CIV_DEFS[k]; Object.defineProperty(CIV_DEFS, k, { value: v, enumerable: CARR.includes(k), configurable: true, writable: true }); });

    // ---- 2. no stone
    const noStone = cost => { if (cost && cost.stone) { cost.iron = (cost.iron || 0) + Math.round(cost.stone * 0.8); delete cost.stone; } };
    [BUILDING_DEFS, UNIT_DEFS, RESEARCH_DEFS].forEach(T => Object.keys(T).forEach(k => { const d = T[k]; if (d && d.cost) { try { noStone(d.cost); } catch (e) { } } }));
    try { Object.keys(AGES).forEach(k => { if (AGES[k] && AGES[k].cost) noStone(AGES[k].cost); }); } catch (e) { }
    Object.keys(CIV_DEFS).forEach(k => { const c = CIV_DEFS[k]; (c.bonuses || []).forEach(e => { if (e.res === 'stone') e.res = 'iron'; }); });
    try { delete MKT18.stone; } catch (e) { }
    ['mining_camp'].forEach(b => { const B = BUILDING_DEFS[b]; if (B && B.researches) B.researches = B.researches.filter(t => !/stone/.test(t)); });
    try { if (BUILDING_DEFS.town_center.researches) BUILDING_DEFS.town_center.researches = BUILDING_DEFS.town_center.researches.filter(t => t !== 'stone_wall'); } catch (e) { }
    const _cf = createFactionObj;
    createFactionObj = function () {
        const f = _cf.apply(this, arguments);
        try { if (f && f.resources) { f.resources.stone = 0; f.resources.iron = (f.resources.iron || 0) + 80; f.resources.coal = (f.resources.coal || 0) + 40; } } catch (e) { }
        return f;
    };
    // stone veins that the map generators still place become iron ore
    function sweep() {
        try { resourcesList.forEach(r => { if (r.type === 'stone') { r.type = 'iron'; } }); } catch (e) { }
        try { Object.values(factions).forEach(f => { if (f && f.resources && f.resources.stone) { f.resources.iron = (f.resources.iron || 0) + f.resources.stone; f.resources.stone = 0; } }); } catch (e) { }
        const p = document.getElementById('res-stone'); if (p) { const pill = p.parentElement; if (pill && pill.style.display !== 'none') pill.style.display = 'none'; }
    }
    setInterval(sweep, 400);
    // the AI's worker split asked for stone: nothing is left to ask for
    try { const _fnr = findNearestResource; findNearestResource = function (x, y, t) { return _fnr.call(this, x, y, t === 'stone' ? 'iron' : t); }; } catch (e) { }

    // ---- 3. ages
    const AN = { 1: ['DISCOVERY AGE', 'Discovery Age', 'Colonial Age'], 2: ['COLONIAL AGE', 'Colonial Age', 'Industrial Age'], 3: ['INDUSTRIAL AGE', 'Industrial Age', 'Imperial Age'], 4: ['IMPERIAL AGE', 'Imperial Age', null] };
    Object.keys(AN).forEach(k => { if (AGES[k]) { AGES[k].name = AN[k][0]; AGES[k].nextName = AN[k][2]; } });
    try { Object.assign(AGE_SHORT17, { 1: 'Discovery Age', 2: 'Colonial Age', 3: 'Industrial Age', 4: 'Imperial Age' }); } catch (e) { }
    try { Object.assign(AGE_NAMES, { 1: 'Discovery Age', 2: 'Colonial Age', 3: 'Industrial Age' }); } catch (e) { }

    // ---- 4. groups: gunpowder foot soldiers count as infantry; artillery is "siege"
    try {
        UNIT_GROUPS.infantry = (k, d) => !d.canGather && !d.isCavalry && !d.isPriest && !d.isSiege && !d.naval;
        UNIT_GROUPS.siege = (k, d) => !!d.isSiege;
    } catch (e) { }

    // ---- 5. the unit slots (musketeer, pikeman, …)
    const S = {
        militia: dict => Object.assign(dict, { name: 'Musketeer', icon: '🔫', cost: { food: 50, wood: 30 }, trainTime: 9, hp: 72, atk: 12, armor: 1, range: 150, speed: 100, rof: 0.7, isRanged: true, projKind: 'shot', projSpeed: 520, ageReq: 1, bonusVs: [] }),
        spearman: dict => Object.assign(dict, { name: 'Pikeman', icon: '🔱', cost: { food: 40, wood: 25 }, trainTime: 8, hp: 85, atk: 8, armor: 2, range: 44, speed: 100, ageReq: 1, bonusVs: [{ vs: 'cavalry', add: 14 }] }),
        archer: dict => Object.assign(dict, { name: 'Rifleman', icon: '🎯', cost: { food: 35, wood: 25, coal: 15 }, trainTime: 9, hp: 58, atk: 15, armor: 0, range: 205, speed: 106, rof: 0.55, isRanged: true, projKind: 'shot', projSpeed: 600, ageReq: 2, bonusVs: [] }),
        hand_cannoneer: dict => Object.assign(dict, { name: 'Grenadier', icon: '💣', cost: { food: 50, gold: 25, iron: 20, coal: 25 }, trainTime: 11, hp: 85, atk: 22, armor: 1, range: 115, speed: 100, rof: 0.55, isRanged: true, splash: 34, radius: 14, projKind: 'shot', projSpeed: 420, ageReq: 3, bonusVs: [] }),
        scout: dict => Object.assign(dict, { name: 'Hussar', icon: '🐎', cost: { food: 70, gold: 20 }, trainTime: 10, hp: 115, atk: 12, armor: 2, speed: 165, ageReq: 1 }),
        knight: dict => Object.assign(dict, { name: 'Cuirassier', icon: '🐴', cost: { food: 75, gold: 50, iron: 35 }, trainTime: 14, hp: 205, atk: 21, armor: 5, speed: 135, ageReq: 3 }),
        camel_rider: dict => Object.assign(dict, { name: 'Dragoon', icon: '🏇', cost: { food: 65, wood: 10, gold: 25, coal: 15 }, trainTime: 12, hp: 112, atk: 13, armor: 1, range: 125, speed: 150, rof: 0.6, isRanged: true, isCavalry: true, isCamel: false, projKind: 'shot', projSpeed: 520, ageReq: 2, bonusVs: [] }),
        scorpion: dict => Object.assign(dict, { name: 'Falconet', icon: '💥', cost: { wood: 80, iron: 40, coal: 30 }, trainTime: 16, hp: 70, atk: 13, range: 235, speed: 84, rof: 0.6, isSiege: true, isRanged: true, splash: 30, radius: 14, projKind: 'cannon', projSpeed: 480, ageReq: 2, bonusVs: [{ vs: 'building', add: 6 }] }),
        mangonel: dict => Object.assign(dict, { name: 'Field Cannon', icon: '💥', cost: { wood: 120, iron: 60, coal: 55 }, trainTime: 20, hp: 95, atk: 24, range: 275, speed: 72, rof: 0.4, isSiege: true, isRanged: true, splash: 50, radius: 18, projKind: 'cannon', projSpeed: 440, ageReq: 3, bonusVs: [{ vs: 'building', add: 16 }] }),
        trebuchet: dict => Object.assign(dict, { name: 'Mortar', icon: '💣', cost: { wood: 140, iron: 90, coal: 90 }, trainTime: 24, hp: 90, atk: 30, range: 345, speed: 62, rof: 0.3, isSiege: true, isRanged: true, splash: 72, radius: 20, projKind: 'cannon', projSpeed: 330, ageReq: 3, bonusVs: [{ vs: 'building', add: 25 }] }),
        bombard_cannon: dict => Object.assign(dict, { name: 'Heavy Cannon', icon: '💣', cost: { wood: 200, iron: 130, coal: 150 }, trainTime: 28, hp: 145, atk: 40, range: 305, speed: 58, rof: 0.3, isSiege: true, isRanged: true, splash: 70, radius: 22, projKind: 'cannon', projSpeed: 380, ageReq: 4, bonusVs: [{ vs: 'building', add: 60 }] })
    };
    const NAME = {};
    Object.keys(S).forEach(k => { const d = UNIT_DEFS[k]; if (!d) return; const t = S[k]({}); Object.keys(t).forEach(kk => { if (kk === 'name') lockName(d, t.name); else setProp(d, kk, t[kk]); }); NAME[k] = t.name; setProp(d, '__base48', t.name); });
    lockName(UNIT_DEFS.villager, 'Settler'); NAME.villager = 'Settler';
    try { const un = window.UNITNAME30; window.UNITNAME30 = function (owner, key) { if (NAME[key]) return NAME[key]; return un ? un(owner, key) : (UNIT_DEFS[key] || {}).name; }; } catch (e) { }

    // ---- 6. unique units (2 per people), trained in the Fort
    CARR.forEach(c => {
        const n = NAT[c]; const ids = [];
        n.un.forEach(u => {
            const base = UNIT_DEFS[u.slot]; if (!base) return;
            const d = JSON.parse(JSON.stringify(base)); delete d.name; lockName(d, u.name); d.icon = u.icon; d.isUnique = c; d.ageReq = Math.max(base.ageReq || 1, 3); d.__unique66 = u.slot;
            if (u.hp) d.hp = Math.round(d.hp * u.hp); if (u.atk) d.atk = Math.round(d.atk * u.atk); if (u.spd) d.speed = Math.round(d.speed * u.spd); if (u.rng && d.range > 60) d.range = Math.round(d.range * u.rng);
            d.cost = Object.assign({}, d.cost); if (u.gold) d.cost.gold = (d.cost.gold || 0) + u.gold; d.trainTime = Math.round(d.trainTime * 1.15);
            d.cnt64 = base.cnt64; UNIT_DEFS[u.id] = d; ids.push(u.id);
            try { if (typeof SOLDIER !== 'undefined' && SOLDIER[u.slot]) SOLDIER[u.id] = SOLDIER[u.slot]; } catch (e) { }
            if (BUILDING_DEFS.castle.trains && !BUILDING_DEFS.castle.trains.includes(u.id)) BUILDING_DEFS.castle.trains.push(u.id);
            NAME[u.id] = u.name;
        });
        const cd = CIV_DEFS[c];
        cd.name = n.name; cd.units = ids; cd.techs = []; cd.team = []; cd.bonuses = n.fx.slice(); cd.noUnits = ['cavalry_archer', 'battering_ram', 'skirmisher', 'longbowman'].filter(x => UNIT_DEFS[x]); cd.noTechs = []; cd.lacks = ['eagle_scout', 'cavalry_archer', 'battering_ram', 'skirmisher', 'crossbowman', 'arquebusier'];
        cd.bonusText = '• ' + n.txt.join('\n• ') + '\n• Unique Units: ' + n.un.map(u => u.name).join(', ') + '\n• No stone: wood, food, gold, coal & iron';
        cd.startVillagers = 0;
    });
    // the Fort only lists each people's own uniques (that filter already exists); drop every medieval unique from the build list
    BUILDING_DEFS.castle.trains = BUILDING_DEFS.castle.trains.filter(k => UNIT_DEFS[k] && UNIT_DEFS[k].__unique66);
    try { BUILDING_DEFS.castle.name = 'Fort'; } catch (e) { }

    // ---- 7. buildings
    const B = BUILDING_DEFS, setB = (k, o) => { if (B[k]) Object.assign(B[k], o); };
    setB('barracks', { name: 'Barracks', trains: ['militia', 'spearman'] });
    setB('archery_range', { name: 'Rifle Range', icon: '🎯', trains: ['archer', 'hand_cannoneer'], ageReq: 2 });
    setB('stable', { name: 'Cavalry Stable', trains: ['scout', 'camel_rider', 'knight'], ageReq: 1 });
    setB('siege_workshop', { name: 'Artillery Foundry', icon: '💥', trains: ['scorpion', 'mangonel', 'trebuchet', 'bombard_cannon'], ageReq: 2 });
    setB('castle', { name: 'Fort', icon: '🏯', cost: { wood: 200, iron: 360, gold: 100 }, ageReq: 3 });
    setB('university', { name: 'Academy' }); setB('blacksmith', { name: 'Armory' }); setB('monastery', { name: 'Church' }); setB('watch_tower', { name: 'Blockhouse' });
    setB('farm', { name: 'Plantation' }); setB('tavern', { name: 'Saloon' }); setB('market', { name: 'Market' }); setB('lumber_camp', { name: 'Lumber Camp' }); setB('town_center', { name: 'Town Center' });
    try { B.town_center.trains = ['villager']; } catch (e) { }
    // bots keep their personality tables but never ask for the medieval-only units
    const UN66 = {};
    CARR.forEach(c => { UN66[c] = {}; NAT[c].un.forEach(u => { UN66[c][u.id] = [u.slot, u.name]; }); });
    V.UN = UN66;

    // ---- 8. cosmetics on common upgrades
    const REN = { man_at_arms: 'Veteran Musketeers', long_swordsman: 'Guard Musketeers', two_handed_swordsman: 'Elite Line Infantry', champion: 'Imperial Guard', pikeman: 'Fixed Bayonets', halberdier: 'Square Formation',
        forging: 'Drill Manual (+2 Melee)', fletching: 'Rifled Barrels (+2 Ranged)', armor: 'Padded Coats (+2 Armor)', light_cavalry: 'Veteran Hussars', hussar: 'Guard Hussars', cavalier: 'Heavy Cuirass', paladin_upgrade: 'Imperial Cuirassiers' };
    Object.keys(REN).forEach(k => { const t = RESEARCH_DEFS[k]; if (t) { const old = t.name; try { setProp(t, 'name', REN[k]); } catch (e) { } } });
    document.title = 'Empires at War: Victorian';
    setInterval(() => { try { document.querySelectorAll('h1,h2,div,span').forEach(e => { if (e.children.length === 0 && /^\s*MEDIEVAL\s*$/.test(e.textContent)) e.textContent = 'VICTORIAN'; }); } catch (e) { } }, 1500);
    console.log('[0.6.0] Victorian mode on: ' + CARR.length + ' peoples, no stone');
})();
