// ======================================================================
// 0.7.1 — ACCOUNTS (always on) and HOME CITY CARDS + DECK BUILDER (Victorian mode)
//   Accounts: a name like "Doge"; its campaign, settings, preferences and decks are kept apart from other accounts (in this browser).
//   Home City: the Royal Levy becomes the AoE III Home City. Each people has its own pool of shipment cards; you build a deck of 25.
// ======================================================================
(function () {
    'use strict';
    // ------------------------------------------------------------------ accounts
    const KEY = 'eaw_accounts67';
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { cur: null, users: {} }; } catch (e) { return { cur: null, users: {} }; } };
    const store = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { } };
    const snapshot = () => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k !== KEY) o[k] = localStorage.getItem(k); } return o; };
    function restore(blob) { const keep = localStorage.getItem(KEY); localStorage.clear(); Object.keys(blob || {}).forEach(k => { try { localStorage.setItem(k, blob[k]); } catch (e) { } }); if (keep) localStorage.setItem(KEY, keep); }
    function saveAcct() { try { const d = load(); if (!d.cur || !d.users[d.cur]) return; d.users[d.cur].blob = snapshot(); d.users[d.cur].saved = Date.now(); store(d); } catch (e) { } }
    const okName = n => /^[A-Za-z0-9 _.\-]{1,20}$/.test(n);
    function signIn(name) {
        const d = load(); if (!d.users[name]) return false; saveAcct(); const d2 = load();
        if (!d2.cur) d2.guest = snapshot();
        d2.cur = name; store(d2); restore(d2.users[name].blob); try { const k = load(); k.cur = name; store(k); } catch (e) { } location.reload(); return true;
    }
    function create(name) {
        name = (name || '').trim(); if (!okName(name)) return 'Use 1 to 20 letters, numbers or spaces.';
        const d = load(); if (Object.keys(d.users).some(u => u.toLowerCase() === name.toLowerCase())) return 'That name is taken.';
        const first = !Object.keys(d.users).length && !d.cur;
        saveAcct(); const d2 = load();
        if (!d2.cur) d2.guest = snapshot();
        const blob = first ? snapshot() : { eaw_victorian: localStorage.getItem('eaw_victorian') || '' };
        if (!blob.eaw_victorian) delete blob.eaw_victorian;
        d2.users[name] = { created: Date.now(), blob }; d2.cur = name; store(d2); restore(blob); const k = load(); k.cur = name; store(k); location.reload(); return null;
    }
    function signOut() { saveAcct(); const d = load(); const g = d.guest || {}; d.cur = null; store(d); restore(g); const k = load(); k.cur = null; store(k); location.reload(); }
    function del(name) { const d = load(); if (d.cur === name) return; delete d.users[name]; store(d); }
    function exportAcct() {
        saveAcct(); const d = load(); const nm = d.cur || 'guest'; const blob = d.cur ? d.users[d.cur].blob : snapshot();
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ eaw_account: nm, blob }, null, 1)], { type: 'application/json' })); a.download = 'empires-account-' + nm.replace(/[^A-Za-z0-9_-]/g, '_') + '.json'; document.body.appendChild(a); a.click(); a.remove();
    }
    function importAcct(file) {
        const r = new FileReader(); r.onload = () => {
            try { const j = JSON.parse(r.result); if (!j.eaw_account || !j.blob) throw 0; let nm = String(j.eaw_account).slice(0, 20); const d = load(); let n = nm, i = 2; while (d.users[n]) n = nm.slice(0, 17) + ' ' + (i++); saveAcct(); const d2 = load(); if (!d2.cur) d2.guest = snapshot(); d2.users[n] = { created: Date.now(), blob: j.blob }; d2.cur = n; store(d2); restore(j.blob); const k = load(); k.cur = n; store(k); location.reload(); }
            catch (e) { alert('That file is not an Empires account file.'); }
        }; r.readAsText(file);
    }
    setInterval(saveAcct, 15000); window.addEventListener('beforeunload', saveAcct); document.addEventListener('visibilitychange', () => { if (document.hidden) saveAcct(); });
    window.ACCT67 = { load, create, signIn, signOut, exportAcct, importAcct, saveAcct };

    const css = document.createElement('style'); css.textContent = `
#acct67{position:fixed;top:10px;right:12px;z-index:99980;display:none;gap:8px}
.b67{background:linear-gradient(#4a3520,#2a1c10);border:1px solid #b8923a;color:#f0dfae;border-radius:7px;padding:7px 13px;font:600 14px Georgia,serif;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.5)}
.b67:hover{filter:brightness(1.25)}
.m67{position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:99990;display:none;align-items:center;justify-content:center;font-family:Georgia,serif}
.m67.on{display:flex}
.m67 .bx{background:#1c1510;border:2px solid #b8923a;border-radius:10px;padding:18px 22px;color:#e8d9b4;max-height:92vh;overflow:auto}
.m67 h2{margin:0 0 8px;font-size:22px;color:#e8c36a}
.m67 input[type=text]{background:#120d08;border:1px solid #8a6d2e;color:#f4e6bf;padding:6px 9px;border-radius:5px;font:15px Georgia,serif}
.u67{display:flex;align-items:center;justify-content:space-between;background:#2a2016;border:1px solid #6a5226;border-radius:6px;padding:7px 11px;margin:5px 0}
.u67.cur{border-color:#e8c36a;background:#3a2c1a}
.hb67 .bx{width:min(1180px,96vw)}
.hb67 .row{display:flex;gap:14px;align-items:flex-start}
.hb67 .pool{flex:1.5;min-width:0}.hb67 .deck{flex:1;min-width:250px;position:sticky;top:0}
.hb67 .ag h3{margin:8px 0 4px;font-size:14px;color:#e8c36a;border-bottom:1px solid #6a5226}
.hb67 .gr{display:flex;flex-wrap:wrap;gap:6px}
.hb67 .cd{width:78px;text-align:center;cursor:pointer;font-size:10.5px;line-height:1.05;color:#d8c79b;position:relative}
.hb67 .cd small{display:block;height:23px;overflow:hidden;margin-top:1px}
.hb67 .cd.in svg{filter:drop-shadow(0 0 6px #ffe08a)}
.hb67 .cd.in::after{content:'✔';position:absolute;top:0;left:6px;color:#8aff9a;font-size:15px;text-shadow:0 0 3px #000}
.hb67 .cd.no{opacity:.35;cursor:not-allowed}
.hb67 .dl{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}
.hb67 .sl{height:74px;border:1px dashed #6a5226;border-radius:6px;display:flex;align-items:center;justify-content:center;color:#6a5226;font-size:11px;text-align:center;cursor:pointer}
.hb67 .sl.f{border:none;display:block;position:relative}
#hcinfo67{margin-top:8px;font-size:13px;min-height:46px;color:#f0e2bd}
`; document.head.appendChild(css);

    function modal(id, cls) { let m = document.getElementById(id); if (!m) { m = document.createElement('div'); m.id = id; m.className = 'm67 ' + (cls || ''); m.innerHTML = '<div class="bx"></div>'; document.body.appendChild(m); m.addEventListener('mousedown', e => { if (e.target === m) m.classList.remove('on'); }); } return m; }
    function openAcct() {
        const m = modal('acctm67'), bx = m.querySelector('.bx'), d = load(); bx.style.width = 'min(520px,94vw)';
        const names = Object.keys(d.users);
        bx.innerHTML = `<h2>👤 Account</h2><div style="font-size:13px;opacity:.85;margin-bottom:8px">${d.cur ? 'Signed in as <b>' + d.cur + '</b>. Your campaign, decks, settings and preferences are saved to this account (in this browser).' : 'You are playing as a guest. Make an account to keep your campaign, Home City decks, settings and preferences together.'}</div>
<div id="al67"></div>
<div style="margin:10px 0 4px"><input type="text" id="an67" placeholder="New account name (e.g. Doge)" maxlength="20" style="width:62%"> <button class="b67" id="ac67">Create</button></div><div id="ae67" style="color:#ff9a8a;font-size:12px;min-height:16px"></div>
<div style="margin-top:6px;display:flex;gap:8px;flex-wrap:wrap"><button class="b67" id="ax67">⬇ Export account file</button><button class="b67" id="ai67">⬆ Import account file</button>${d.cur ? '<button class="b67" id="ao67">Sign out</button>' : ''}<input type="file" id="af67" accept=".json" style="display:none"></div>
<div style="margin-top:12px;border-top:1px solid #6a5226;padding-top:10px"><button class="b67" id="ag67">Sign in with Google</button> <button class="b67" id="ah67">Sign in with GitHub</button><div style="font-size:12px;opacity:.75;margin-top:5px">Google and GitHub sign-in need an online server, and GitHub Pages does not have one. Until there is one, accounts live in your browser. To move yours to another device, use Export and Import above.</div></div>
<div style="text-align:right;margin-top:10px"><button class="b67" id="aq67">Close</button></div>`;
        const al = bx.querySelector('#al67'); al.innerHTML = names.length ? names.map(n => `<div class="u67${d.cur === n ? ' cur' : ''}"><span>👤 <b>${n}</b>${d.cur === n ? ' (playing)' : ''}</span><span>${d.cur === n ? '' : `<button class="b67" data-in="${n}">Play as</button> <button class="b67" data-del="${n}">✕</button>`}</span></div>`).join('') : '<div style="opacity:.6;font-size:13px">No accounts yet.</div>';
        al.onclick = e => { const i = e.target.dataset.in, x = e.target.dataset.del; if (i) signIn(i); else if (x && confirm('Delete the account ' + x + ' and everything saved in it?')) { del(x); openAcct(); } };
        bx.querySelector('#ac67').onclick = () => { const r = create(bx.querySelector('#an67').value); if (r) bx.querySelector('#ae67').textContent = r; };
        bx.querySelector('#an67').onkeydown = e => { if (e.key === 'Enter') bx.querySelector('#ac67').click(); e.stopPropagation(); };
        bx.querySelector('#ax67').onclick = exportAcct; const fi = bx.querySelector('#af67'); bx.querySelector('#ai67').onclick = () => fi.click(); fi.onchange = () => { if (fi.files[0]) importAcct(fi.files[0]); };
        const ao = bx.querySelector('#ao67'); if (ao) ao.onclick = signOut;
        const cloud = () => alert('Cloud sign-in is not possible yet: GitHub Pages is only a static site, so there is no server to remember who you are. Your account is saved in this browser. Use Export and Import to move it between your phone and PC.');
        bx.querySelector('#ag67').onclick = cloud; bx.querySelector('#ah67').onclick = cloud; bx.querySelector('#aq67').onclick = () => m.classList.remove('on');
        m.classList.add('on');
    }
    const bar = document.createElement('div'); bar.id = 'acct67';
    const bAcct = document.createElement('button'); bAcct.className = 'b67'; bAcct.onclick = openAcct; bar.appendChild(bAcct);
    const bDeck = document.createElement('button'); bDeck.className = 'b67'; bDeck.textContent = '🃏 Home City'; bDeck.style.display = 'none'; bar.appendChild(bDeck);
    document.body.appendChild(bar);
    setInterval(() => {
        const mm = document.getElementById('main-menu-overlay'); const vis = mm && getComputedStyle(mm).display !== 'none';
        bar.style.display = vis ? 'flex' : 'none'; const d = load(); bAcct.textContent = d.cur ? '👤 ' + d.cur : '👤 Sign in';
    }, 500);

    // ------------------------------------------------------------------ Home City (Victorian only)
    const V = window.G66, L = window.LEVY51;
    if (!V || !V.on || !L) return;
    bDeck.style.display = '';
    const AGE_V = { 1: 'Exploration Age', 2: 'Commerce Age', 3: 'Fortress Age', 4: 'Industrial Age' };
    Object.assign(L.AGE_N, AGE_V);
    const cards = {}, order = [];
    const C = (id, age, kind, name, text, ico, o) => { const c = Object.assign({ id: 'hc_' + id, age, kind, name, text, ico }, o || {}); c.team = kind === 'green'; c.endless = kind === 'purple'; cards[c.id] = c; order.push(c.id); L.CARDS[c.id] = c; return c; };
    const M = (stat, who, mult, text) => ({ stat, who, mult, text }), A = (stat, who, add, text) => ({ stat, who, add, text });
    const ship = (k, n) => ({ ship: [[k, n]], n });
    // ---- Exploration Age
    C('settlers', 1, 'gold', 'Settler Wagon', 'Three Settlers arrive from the Old World.', 'villager', ship('villager', 3));
    C('crate_food', 1, 'gold', 'Crate of Food', 'A crate of food: 300 food.', 'wheat', { res: { food: 300 } });
    C('crate_wood', 1, 'gold', 'Crate of Wood', 'A crate of lumber: 300 wood.', 'log', { res: { wood: 300 } });
    C('crate_coin', 1, 'gold', 'Crate of Coin', 'A crate of coin: 250 gold.', 'coins', { res: { gold: 250 } });
    C('militia', 1, 'gold', 'Colonial Militia', 'Three Musketeers volunteer for the colony.', 'gun', ship('militia', 3));
    C('improved_buildings', 1, 'gold', 'Improved Buildings', 'Settlers build 30% faster.', 'hammer', { up: [M('buildSpeed', 'villager', 1.3, 'Build 30% faster')] });
    C('house_tudor', 1, 'green', 'House of Tudor', 'You and your allies: Settlers build 20% faster.', 'hammer', { up: [M('buildSpeed', 'villager', 1.2, 'Build 20% faster')] });
    C('wool_ports', 1, 'green', 'Wool Staple Ports', 'You and your allies: farms work 15% faster.', 'plow', { up: [M('gatherFarm', 'villager', 1.15, 'Farms 15% faster')] });
    C('pioneers', 1, 'gold', 'Virginia Company', 'Settlers chop wood 12% faster.', 'axe', { up: [M('gatherWood', 'villager', 1.12, 'Wood 12% faster')] });
    C('forage', 1, 'gold', 'Wicker Baskets', 'Settlers forage and hunt 12% faster.', 'basket', { up: [M('gatherForage', 'villager', 1.12, 'Foraging 12% faster'), M('gatherHunt', 'villager', 1.12, 'Hunting 12% faster')] });
    C('advanced_dock', 1, 'gold', 'Advanced Dock', 'All ships have 10% more hit points.', 'anvil', { up: [M('hp', 'ship', 1.10, 'Ships +10% HP')] });
    C('whale_oil', 1, 'gold', 'Whale Oil', 'Fishing boats work 30% faster.', 'basket', { up: [M('gatherFish', 'ship', 1.3, 'Fishing +30%')] });
    // ---- Commerce Age
    C('musk6', 2, 'gold', '6 Musketeers', 'Six Musketeers for your army.', 'gun', ship('militia', 6));
    C('pike5', 2, 'gold', '5 Pikemen', 'Five Pikemen to hold the line.', 'spear', ship('spearman', 5));
    C('rifle5', 2, 'gold', '5 Riflemen', 'Five rifle infantry.', 'bow', ship('archer', 5));
    C('hus3', 2, 'gold', '3 Hussars', 'Three Hussars on fast horses.', 'horse', ship('scout', 3));
    C('convoy_food', 2, 'gold', 'Food Convoy', '500 food.', 'wheat', { res: { food: 500 } });
    C('convoy_wood', 2, 'gold', 'Timber Convoy', '500 wood.', 'log', { res: { wood: 500 } });
    C('convoy_coin', 2, 'gold', 'Coin Convoy', '400 gold.', 'coins', { res: { gold: 400 } });
    C('cav_hp', 2, 'gold', 'Cavalry Hitpoints', 'Cavalry have 15% more hit points.', 'horse', { up: [M('hp', 'cavalry', 1.15, 'Cavalry +15% HP')] });
    C('cav_dmg', 2, 'gold', 'Cavalry Damage', 'Cavalry deal 15% more damage.', 'horse', { up: [M('atk', 'cavalry', 1.15, 'Cavalry +15% attack')] });
    C('grenadier_guards', 2, 'green', 'Grenadier Guards', 'You and your allies: infantry have 15% more hit points.', 'banner', { up: [M('hp', 'infantry', 1.15, 'Infantry +15% HP')] });
    C('crosscut', 2, 'gold', 'Cross-cut Saws', 'Settlers chop wood 15% faster.', 'axe', { up: [M('gatherWood', 'villager', 1.15, 'Wood 15% faster')] });
    C('deep_shafts', 2, 'gold', 'Deep Shafts', 'Mining is 15% faster.', 'pick', { up: [M('gatherGold', 'villager', 1.15, 'Mining 15% faster')] });
    C('tillage', 2, 'gold', 'Plantation Tillage', 'Plantations work 15% faster.', 'plow', { up: [M('gatherFarm', 'villager', 1.15, 'Farming 15% faster')] });
    C('fast_drill', 2, 'gold', 'Fast Drill', 'Barracks, ranges and stables train 15% faster.', 'hammer', { up: [M('trainTime', 'military', 0.85, 'Train 15% faster')] });
    C('naval_gun', 2, 'gold', 'Naval Gunnery', 'Ships deal 15% more damage.', 'cannon', { up: [M('atk', 'ship', 1.15, 'Ships +15% attack')] });
    C('caravels', 2, 'gold', '2 Caravels', 'Two warships sail in to the nearest dock.', 'tower', ship('galley', 2));
    // ---- Fortress Age
    C('musk8', 3, 'gold', '8 Musketeers', 'Eight Musketeers.', 'gun', ship('militia', 8));
    C('gren5', 3, 'gold', 'Line Grenadiers', 'Five Grenadiers.', 'gun', ship('hand_cannoneer', 5));
    C('dragoon5', 3, 'gold', '5 Dragoons', 'Five mounted gunmen.', 'horse', ship('camel_rider', 5));
    C('cuir4', 3, 'gold', '4 Cuirassiers', 'Four armoured horsemen.', 'helm', ship('knight', 4));
    C('fieldgun2', 3, 'gold', '2 Field Cannons', 'Two Field Cannons.', 'cannon', ship('mangonel', 2));
    C('falconet3', 3, 'gold', '3 Falconets', 'Three light guns.', 'cannon', ship('scorpion', 3));
    C('mortar2', 3, 'gold', '2 Mortars', 'Two mortars to crack walls.', 'cannon', ship('trebuchet', 2));
    C('chests1000', 3, 'gold', 'Chests of 1000 Coin', 'Two huge chests: 1000 gold.', 'coins', { res: { gold: 1000 } });
    C('iron_ship', 3, 'gold', 'Iron Shipment', '350 iron.', 'anvil', { res: { iron: 350 } });
    C('coal_ship', 3, 'gold', 'Coal Shipment', '350 coal.', 'anvil', { res: { coal: 350 } });
    C('cav_combat', 3, 'gold', 'Cavalry Combat', 'Cavalry have 15% more hit points and damage.', 'horse', { up: [M('hp', 'cavalry', 1.15, 'Cavalry +15% HP'), M('atk', 'cavalry', 1.15, 'Cavalry +15% attack')] });
    C('inf_combat', 3, 'gold', 'Infantry Combat', 'Infantry have 15% more hit points and damage.', 'sword', { up: [M('hp', 'infantry', 1.15, 'Infantry +15% HP'), M('atk', 'infantry', 1.15, 'Infantry +15% attack')] });
    C('art_combat', 3, 'gold', 'Artillery Combat', 'Artillery deals 15% more damage.', 'cannon', { up: [M('atk', 'siege', 1.15, 'Artillery +15% attack')] });
    C('blockhouse', 3, 'gold', 'Fortified Blockhouses', 'Blockhouses and towers: +25% attack.', 'tower', { up: [M('atk', 'tower', 1.25, 'Towers +25% attack')] });
    C('bastions', 3, 'gold', 'Reinforced Walls', 'All buildings have 25% more hit points.', 'shield', { up: [M('hp', 'building', 1.25, 'Buildings +25% HP')] });
    C('allied_march', 3, 'green', 'Allied Marching Orders', 'You and your allies: soldiers move 8% faster.', 'banner', { up: [M('speed', 'military', 1.08, 'Soldiers +8% speed')] });
    C('endless_musk', 3, 'purple', 'Reserve Musketeers', 'Two Musketeers. Send it again and again.', 'gun', { ship: [['militia', 2]], n: 2, cd: 45, cdAdd: 5 });
    // ---- Industrial Age
    C('musk14', 4, 'gold', '14 Musketeers', 'Fourteen Musketeers.', 'gun', ship('militia', 14));
    C('gren7', 4, 'gold', '7 Grenadiers', 'Seven Grenadiers.', 'gun', ship('hand_cannoneer', 7));
    C('hus8', 4, 'gold', '8 Hussars', 'Eight Hussars.', 'horse', ship('scout', 8));
    C('horse_art3', 4, 'gold', '3 Horse Artillery', 'Three fast Field Cannons.', 'cannon', ship('mangonel', 3));
    C('heavy2', 4, 'gold', '2 Heavy Cannons', 'Two Heavy Cannons.', 'cannon', ship('bombard_cannon', 2));
    C('grand_convoy', 4, 'gold', 'Grand Convoy', '800 food, 800 wood and 800 gold.', 'crown', { res: { food: 800, wood: 800, gold: 800 } });
    C('great_chests', 4, 'gold', 'Great Coin Chests', '1500 gold.', 'coins', { res: { gold: 1500 } });
    C('imp_inf', 4, 'gold', 'Imperial Infantry', 'Infantry have 20% more hit points and damage.', 'sword', { up: [M('hp', 'infantry', 1.2, 'Infantry +20% HP'), M('atk', 'infantry', 1.2, 'Infantry +20% attack')] });
    C('imp_cav', 4, 'gold', 'Imperial Cavalry', 'Cavalry have 20% more hit points and damage.', 'horse', { up: [M('hp', 'cavalry', 1.2, 'Cavalry +20% HP'), M('atk', 'cavalry', 1.2, 'Cavalry +20% attack')] });
    C('imp_art', 4, 'gold', 'Imperial Artillery', 'Artillery has 20% more damage and hit points.', 'cannon', { up: [M('atk', 'siege', 1.2, 'Artillery +20% attack'), M('hp', 'siege', 1.2, 'Artillery +20% HP')] });
    C('rifling', 4, 'gold', 'Rifled Barrels', 'Gunpowder units: +15 range.', 'gun', { up: [A('range', 'ranged', 15, 'Ranged +15 range')] });
    C('industry', 4, 'green', 'Industrial Revolution', 'You and your allies: all gathering 10% faster.', 'pick', { up: ['gatherWood', 'gatherGold', 'gatherForage', 'gatherFarm', 'gatherHunt'].map(s => M(s, 'villager', 1.1, 'Gathering 10% faster')) });
    C('endless_coin', 4, 'purple', 'Colonial Dividends', '150 gold. Send it again and again.', 'coins', { res: { gold: 150 }, cd: 30, cdAdd: 4 });
    Object.keys(cards).forEach(id => { const c = cards[id]; if (c.up) RESEARCH_DEFS['lv51_' + id] = { name: c.name, cost: {}, time: 0, effects: c.up.map(e => Object.assign({ hide: true }, e)), hidden51: true }; });

    // ---- the cards of one people: its own soldiers
    const OWNC = {};
    function plural(n) { if (/man$/.test(n)) return n.slice(0, -3) + 'men'; return /Gun$|Cannon$|Mortar$|Falconet$|Espingol$/.test(n) ? n + 's' : /y$/.test(n) ? n.slice(0, -1) + 'ies' : n + 's'; }
    function ownCards(civ) {
        if (OWNC[civ]) return OWNC[civ]; const out = [];
        const ids = Object.keys(UNIT_DEFS).filter(k => !UNIT_DEFS[k].naval && ((V.OWNER && V.OWNER[k] === civ) || (UNIT_DEFS[k].isUnique === civ && (CIV_DEFS[civ].units || []).includes(k))));
        ids.forEach(k => {
            const d = UNIT_DEFS[k], w = Object.values(d.cost || {}).reduce((a, b) => a + b, 0) || 100, fort = d.isUnique === civ && (CIV_DEFS[civ].units || []).includes(k);
            const age = Math.min(4, Math.max(fort ? 3 : 2, d.ageReq || 2)), n = Math.max(2, Math.min(8, Math.round((fort ? 1000 : 700) / w)));
            const c = { id: 'hcu_' + civ + '_' + k, age, kind: 'gold', name: n + ' ' + plural(d.name), text: n + ' ' + plural(d.name) + ': the pride of your people.', ico: d.isSiege ? 'cannon' : d.isCavalry ? 'horse' : 'helm', ship: [[k, n]], n, own: true };
            c.team = false; c.endless = false; out.push(c); L.CARDS[c.id] = c;
            if (fort && age >= 3) { const e = { id: 'hcuE_' + civ + '_' + k, age: 4, kind: 'gold', name: 'Grand Company of ' + plural(d.name), text: (n + 3) + ' ' + plural(d.name) + ' arrive for the final battles.', ico: c.ico, ship: [[k, n + 3]], n: n + 3, own: true, team: false, endless: false }; out.push(e); L.CARDS[e.id] = e; }
        });
        return OWNC[civ] = out;
    }
    const canShip = (civ, k) => !!UNIT_DEFS[k] && !civLacks(civ, k);
    function poolFor(civ) {
        const arr = order.map(id => cards[id]).filter(c => !c.ship || c.ship.every(s => canShip(civ, s[0])));
        return ownCards(civ).concat(arr).sort((a, b) => a.age - b.age || (b.own ? 1 : 0) - (a.own ? 1 : 0));
    }
    const DECK = 25, CAP = { 1: 5, 2: 7, 3: 7, 4: 6 };
    function defaultDeck(civ) {
        const pool = poolFor(civ), out = [];
        for (let a = 1; a <= 4; a++) { const l = pool.filter(c => c.age === a), own = l.filter(c => c.own).slice(0, 2), rest = l.filter(c => !c.own); own.concat(rest).slice(0, CAP[a]).forEach(c => out.push(c.id)); }
        return out.slice(0, DECK);
    }
    const DK = 'eaw_decks67';
    const decks = () => { try { return JSON.parse(localStorage.getItem(DK)) || {}; } catch (e) { return {}; } };
    const saveDeck = (civ, ids) => { const d = decks(); d[civ] = ids; try { localStorage.setItem(DK, JSON.stringify(d)); } catch (e) { } saveAcct(); };
    function deckIds(civ, human) { const pool = poolFor(civ), ok = new Set(pool.map(c => c.id)); const s = human ? decks()[civ] : null; return (s || defaultDeck(civ)).filter(id => ok.has(id)); }
    L.deckOf = function (f) { const ids = deckIds(f.civ, f.id === 'player'); return ids.map(id => L.CARDS[id]).filter(Boolean).sort((a, b) => a.age - b.age); };
    L.deckSize = DECK;

    // ---- the deck builder
    let curCiv = null;
    function openDecks(civ) {
        const m = modal('hcb67', 'hb67'), bx = m.querySelector('.bx'); const civs = Object.keys(V.ROSTER.nations);
        curCiv = civ || curCiv || (window.factions && factions.player && civs.includes(factions.player.civ) ? factions.player.civ : civs[0]);
        const pool = poolFor(curCiv); let ids = deckIds(curCiv, true); const d0 = load();
        const render = () => {
            const inD = new Set(ids), n = ids.length;
            const poolH = [1, 2, 3, 4].map(a => { const l = pool.filter(c => c.age === a); return l.length ? `<div class="ag"><h3>${AGE_V[a]}</h3><div class="gr">${l.map(c => `<div class="cd${inD.has(c.id) ? ' in' : ''}" data-id="${c.id}" data-t="${(c.name + ' — ' + c.text + (c.kind === 'green' ? ' (Team card)' : c.kind === 'purple' ? ' (Endless)' : '')).replace(/"/g, '&quot;')}">${L.coinSVG(c, 54)}<small>${c.name}</small></div>`).join('')}</div></div>` : ''; }).join('');
            const sorted = ids.map(i => L.CARDS[i]).filter(Boolean).sort((a, b) => a.age - b.age);
            let slots = ''; for (let i = 0; i < DECK; i++) { const c = sorted[i]; slots += c ? `<div class="sl f cd" data-id="${c.id}" data-t="${(c.name + ' — ' + c.text).replace(/"/g, '&quot;')}">${L.coinSVG(c, 56)}</div>` : '<div class="sl">empty</div>'; }
            bx.innerHTML = `<h2>🃏 Home City — Deck Builder</h2><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px"><select id="hcciv67" style="background:#120d08;color:#f4e6bf;border:1px solid #8a6d2e;padding:6px;border-radius:5px;font:15px Georgia,serif">${civs.map(c => `<option value="${c}"${c === curCiv ? ' selected' : ''}>${CIV_DEFS[c].name}</option>`).join('')}</select><span style="opacity:.85">${d0.cur ? 'Account: <b>' + d0.cur + '</b>' : 'Guest (make an account to keep decks with it)'}</span><span style="margin-left:auto;font-size:17px"><b>${n} / ${DECK}</b> cards</span></div>
<div class="row"><div class="pool">${poolH}</div><div class="deck"><div class="dl">${slots}</div><div id="hcinfo67">Click a card to add it to your deck. Click it again to take it out. Cards also need their age: you can only send a card once you reach it.</div><div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><button class="b67" id="hcauto67">Auto-fill</button><button class="b67" id="hcclr67">Clear</button><button class="b67" id="hcok67">Done</button></div></div></div>`;
            const info = bx.querySelector('#hcinfo67');
            bx.querySelectorAll('.cd').forEach(el => { el.onmouseenter = () => { info.textContent = el.dataset.t; }; });
            bx.querySelectorAll('.pool .cd').forEach(el => el.onclick = () => { const id = el.dataset.id; const i = ids.indexOf(id); if (i >= 0) ids.splice(i, 1); else if (ids.length < DECK) ids.push(id); else { info.textContent = 'Your deck is full (25). Take a card out first.'; return; } saveDeck(curCiv, ids); render(); });
            bx.querySelectorAll('.deck .cd').forEach(el => el.onclick = () => { const i = ids.indexOf(el.dataset.id); if (i >= 0) ids.splice(i, 1); saveDeck(curCiv, ids); render(); });
            bx.querySelector('#hcciv67').onchange = e => { curCiv = e.target.value; openDecks(curCiv); };
            bx.querySelector('#hcauto67').onclick = () => { ids = defaultDeck(curCiv); saveDeck(curCiv, ids); render(); };
            bx.querySelector('#hcclr67').onclick = () => { ids = []; saveDeck(curCiv, ids); render(); };
            bx.querySelector('#hcok67').onclick = () => m.classList.remove('on');
        };
        render(); m.classList.add('on');
    }
    bDeck.onclick = () => openDecks();
    L.openDecks = openDecks; window.HC67 = { openDecks, poolFor, deckIds, defaultDeck, cards };

    // ---- in-game words: Royal Levy -> Home City, Writ -> shipment
    try { const _st = showToast; showToast = function (m, t) { if (typeof m === 'string') m = m.replace(/Royal Levy/g, 'Home City').replace(/\bWrits\b/g, 'shipments').replace(/\bWrit\b/g, 'shipment').replace(/\bcoin\b(?= is on its way)/g, 'card'); return _st.call(this, m, t); }; } catch (e) { }
    setInterval(() => {
        try {
            document.querySelectorAll('#lv51 h2').forEach(e => { if (/ROYAL LEVY/.test(e.textContent)) e.textContent = 'HOME CITY'; });
            document.querySelectorAll('#lv51 .wr span:first-child').forEach(e => { if (e.textContent === 'Writs') e.textContent = 'Shipments'; });
            const ft = document.querySelector('#lv51 .ft'); if (ft && /Writ/.test(ft.textContent)) ft.textContent = 'Every rank and every new age gives you a shipment. Pick a card from your deck and it sails in a few seconds later. Build your deck from the main menu (Home City).';
            const fl = document.getElementById('flag54'); if (fl) { fl.title = 'Home City (H)'; fl.querySelectorAll('*').forEach(e => { if (e.children.length === 0 && /ROYAL LEVY/i.test(e.textContent)) e.textContent = 'HOME CITY'; }); }
        } catch (e) { }
    }, 1000);
    console.log('[0.7.1] Home City: ' + order.length + ' shared cards');
})();
