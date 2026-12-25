// ======================================================================
// 0.7.4 — ACCOUNTS (always on) and HOME CITY CARDS + DECK BUILDER (Victorian mode)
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
.hb67 .cd.no2{opacity:.5}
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
    // the grand-campaign top bar has its own buttons in the same corner (End Turn was hidden under the name tag): tuck the tag away while that bar is on screen
    setInterval(() => { try { const t = document.getElementById('top52'); const on = t && t.offsetWidth > 0 && t.offsetHeight > 0; bar.style.visibility = on ? 'hidden' : ''; } catch (e) { } }, 400);
    setInterval(() => {
        const mm = document.getElementById('main-menu-overlay'); const vis = mm && getComputedStyle(mm).display !== 'none';
        bar.style.display = vis ? 'flex' : 'none'; const d = load(); bAcct.textContent = d.cur ? '👤 ' + d.cur : '👤 Sign in';
    }, 500);

    // ------------------------------------------------------------------ Home City (Victorian only)
    const V = window.G66, L = window.LEVY51;
    if (!V || !V.on || !L) return;
    bDeck.style.display = '';
    const HCDATA = /*HCDATA*/null, REVDECK = /*REVDECK*/null;
    const AGE_V = { 1: 'Exploration Age', 2: 'Commerce Age', 3: 'Fortress Age', 4: 'Industrial Age' };
    Object.assign(L.AGE_N, AGE_V);
    // ---- AoE III unit names -> the unit ids of this game
    const ALIAS = { musketeer: 'militia', 'minuteman': 'militia', 'regular': 'militia', pikeman: 'spearman', halberdier: 'spearman', 'royal halberdier': 'spearman', skirmisher: 'archer', crossbowman: 'archer', 'rifleman': 'archer', hussar: 'scout', uhlan: 'scout',
        dragoon: 'camel_rider', 'carbine cavalry': 'camel_rider', cuirassier: 'knight', lancer: 'knight', 'winged hussar': 'knight', grenadier: 'hand_cannoneer', falconet: 'scorpion', culverin: 'mangonel', 'field cannon': 'mangonel', 'horse artillery': 'mangonel', mortar: 'trebuchet',
        'heavy cannon': 'bombard_cannon', 'great bombard': 'bombard_cannon', settler: 'villager', villager: 'villager', 'hindu villager': 'villager', healer: 'priest', priest: 'priest', missionary: 'priest' };
    const nameMap = {};
    function buildNames() {
        Object.keys(UNIT_DEFS).forEach(k => { try { const n = String(UNIT_DEFS[k].name || '').toLowerCase(); if (n && !nameMap[n] && !UNIT_DEFS[k].naval) nameMap[n] = k; } catch (e) { } });
        Object.keys(V.OWNER || {}).forEach(k => { const n = String((UNIT_DEFS[k] || {}).name || '').toLowerCase(); if (n && !UNIT_DEFS[k].naval) nameMap[n] = k; });
    }
    function unitOf(raw) {
        let n = raw.toLowerCase().replace(/^(elite|veteran|guard|imperial|disciplined|honored|royal guard|champion)\s+/, '').trim(); if (n.endsWith('s') && !nameMap[n] && !ALIAS[n]) n = n.slice(0, -1);
        if (/coureur|settler|villager|voyageur|homesteader|pioneer|rickshaw/.test(n) && !/wagon|fort|house|lodge/.test(n)) return 'villager';   // v78: workers ship as workers (Coureurs des Bois were arriving as riflemen)
        if (ALIAS[n]) return ALIAS[n]; if (nameMap[n]) return nameMap[n];
        if (/caravel|galleon|frigate|man-o|boat|ship|junk|canoe|dhow|xebec|fuchuan|atakebune|privateer|steamer|monitor|ironclad|galleass|corsair|raft/.test(n)) return /monitor|ironclad|steamer|man-o|galleass/.test(n) ? 'cannon_galleon' : 'galley';
        if (/blowgun|gunner|rifle|musket|shooter|gun rider|carbine/.test(n)) return 'archer';
        if (/cannon|artillery|culverin|mortar|rocket|bombard|falconet|gatling|battery|organ/.test(n)) return /heavy|great|bombard/.test(n) ? 'bombard_cannon' : /mortar/.test(n) ? 'trebuchet' : 'mangonel';
        if (/rider|cavalry|knight|lancer|horse|camel|elephant|cossack|sowar|chasqui|mameluke|dragoon|hussar|mounted/.test(n)) return /archer|gun|rifle|carbine/.test(n) ? 'camel_rider' : 'knight';
        if (/wagon|explorer|spy|agent|hero|general|chest|crate|cord|sheep|cow|lizard|llama|elk|goat|grizzl|bagpiper|trek|llama|turkey|ox\b/.test(n)) return null;
        if (/rifle|musket|infantry|archer|bow|skirm|warrior|spear|pike|swords|axe|club|jaeger|jager|samurai|ashigaru|sepoy|janissary|fusilier|guard|shot|slinger|runner|knight/.test(n)) return /archer|bow|skirm|rifle|shot|sling|runner/.test(n) ? 'archer' : 'militia';
        return null;
    }
    const WAG = nm => { const t = nm.toLowerCase(); if (/trek/.test(t)) return null; if (/fort/.test(t)) return 'castle'; if (/outpost|blockhouse/.test(t)) return 'outpost'; if (/covered|town/.test(t)) return 'town_center'; if (/church|monast|missionary/.test(t)) return 'monastery'; if (/market|rickshaw|bank/.test(t)) return 'market'; if (/trading|post/.test(t)) return 'trade_post'; if (/prospector|mine|mining/.test(t)) return 'mining_camp'; if (/factory|arsenal|armory/.test(t)) return 'blacksmith'; if (/military|war wagon/.test(t)) return 'barracks'; if (/mill/.test(t)) return 'mill'; if (/homestead|hacienda|estate|plantation|farm|ranch/.test(t)) return 'farm'; return null; };
    const GATH = [[/hunted|hunt/i, 'gatherHunt'], [/fish|whale/i, 'gatherFish'], [/field|farm|estate|paddy|hacienda|livestock/i, 'gatherFarm'], [/wood|tree/i, 'gatherWood'], [/gold|mine|coin|mining/i, 'gatherGold'], [/berry|forage|food/i, 'gatherForage']];
    function whoOf(T) {
        const t0 = T.replace(/^(de|yp|xp)(?=[A-Z])/, ''), t = t0.toLowerCase(); const u = unitOf(t0.replace(/([a-z])([A-Z])/g, '$1 $2'));
        if (/^(unit|military|abstractmilitary|abstractunit|allunit)$/.test(t) || /abstractmilitary|logicaltypeland(military)/.test(t)) return 'military';
        if (/villager|settler|coureur|rickshaw|economy/.test(t)) return 'villager';
        if (/abstractinfantry|infantry|logicaltypelandmilitary/.test(t)) return 'infantry';
        if (/cavalry|abstractcavalry|abstractheavycavalry|abstractlightcavalry/.test(t)) return 'cavalry';
        if (/artillery|abstractartillery|siege/.test(t)) return 'siege';
        if (/ship|boat|fishing|dock|abstractwarship|navy/.test(t)) return 'ship';
        if (/outpost|blockhouse|fort|towncenter|tower/.test(t)) return 'tower';
        if (/building|house|manor|church|market|mill|barracks|stable|foundry|arsenal|embassy|livestock|warhut|palace|capitol/.test(t)) return 'building';
        if (u) { if (u === 'militia' || u === 'spearman' || u === 'archer' || u === 'hand_cannoneer') return /infantry/.test(t) ? 'infantry' : (nameMap[t0.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()] || u); if (u === 'scout' || u === 'knight' || u === 'camel_rider') return nameMap[t0.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()] || 'cavalry'; if (u === 'mangonel' || u === 'scorpion' || u === 'trebuchet' || u === 'bombard_cannon') return 'siege'; return u; }
        return null;
    }
    const num = s => parseFloat(String(s).replace(/,/g, ''));
    const RESW = { food: 'food', wood: 'wood', coin: 'gold', gold: 'gold' };
    function parseCard(r, civ, sfx) {
        const [rid, name, eff, dk] = r, a = dk[civ];
        const c = { id: 'hc_' + rid + '_' + (sfx || civ), rawId: rid, age: Math.min(4, Math.max(1, a[0] + 1)), name, ico: 'crown', kind: 'gold', ship: [], res: {}, up: [], text: '' };
        c.maxN = a[1]; if (/^TEAM /.test(name)) c.kind = 'green';
        if (a[1] < 0) { c.kind = 'purple'; c.cd = 40; c.cdAdd = 6; } else if (a[1] > 1) { c.kind = c.kind === 'green' ? 'green' : 'gold'; c.cd = 20; c.cdAdd = 0; c.multi = a[1]; c.endlessLike = true; }
        const mres = name.match(/(\d[\d,]*)\s*(Food|Wood|Coin|Gold)/i); const info = [];
        eff.forEach(e => {
            let m;
            if ((m = e.match(/^Ships (\d+) (.+)$/))) {
                const n = +m[1], nm = m[2];
                // civ-bonus freebies that the data merges into every card (Spanish chests, German Uhlans, Indian Hindu Villagers...)
                const OWNB = { 'Spanish Treasure Chest': 'spanish', 'Uhlan': 'teutons', 'Hindu Villager': 'indians', 'Sepoy': 'indians', 'War Elephant': 'indians' };
                if (OWNB[nm] && OWNB[nm] !== civ && !name.toLowerCase().includes(nm.toLowerCase())) return;
                if (/Crates? of|Cords? of|Chests? of|Sacks? of|Hoard/i.test(nm)) { const rk = /Food/i.test(nm) ? 'food' : /Wood/i.test(nm) ? 'wood' : 'gold'; if (c._resDone) return; c._resDone = 1; const per = mres ? num(mres[1]) : (/Huge/.test(nm) ? 500 : 300) * n; c.res[rk] = (c.res[rk] || 0) + per; return; }
                if (/Treasure Chest/i.test(nm)) { return; }
                if (/wagon|rickshaw/i.test(nm)) { const bt = WAG(nm); if (bt) { c.wagons = c.wagons || []; const ex = c.wagons.find(w => w[0] === bt); if (ex) ex[1] += n; else c.wagons.push([bt, n]); } return; }
                const id = unitOf(nm); if (id && !UNIT_DEFS[id]) return;
                if (id && UNIT_DEFS[id] && UNIT_DEFS[id].naval) { c.navy = (c.navy || []); c.navy.push([id, n]); return; }
                if (id) { const ex = c.ship.find(s => s[0] === id); if (ex) ex[1] += n; else c.ship.push([id, n]); }
                return;
            }
            if ((m = e.match(/^\+(\d[\d,]*) (Food|Wood|Coin|Gold)$/i))) { if (c._resDone) return; const v = num(m[1]); if (v === 330 && civ !== 'spanish') return; const rk = RESW[m[2].toLowerCase()]; if (c._plus) return; c._plus = 1; c.res[rk] = (c.res[rk] || 0) + v; return; }
            if ((m = e.match(/^([A-Za-z]+): (.+)$/))) {
                const who = whoOf(m[1]); if (!who) return; const body = m[2]; let k;
                const re = /(hit points|damage|train time|speed|range|line of sight|gathering ([A-Za-z ]+?) rate)[^+\u2212\-,]*?([+\u2212\-])(\d+(?:\.\d+)?)(%?)/g;
                while ((k = re.exec(body))) {
                    const sgn = k[3] === '+' ? 1 : -1, v = num(k[4]), pct = k[5] === '%'; let stat = null;
                    if (k[1] === 'hit points') stat = 'hp'; else if (k[1] === 'damage') stat = 'atk'; else if (k[1] === 'train time') stat = 'trainTime'; else if (k[1] === 'speed') stat = 'speed'; else if (k[1] === 'range') stat = 'range'; else if (k[1] === 'line of sight') stat = 'sight';
                    else { const g = GATH.find(x => x[0].test(k[2] || '')); stat = g ? g[1] : null; }
                    if (!stat || (stat === 'trainTime' && (who === 'building' || who === 'tower'))) continue;
                    if (pct) c.up.push({ stat, who, mult: Math.max(0.2, 1 + sgn * v / 100), text: m[1] + ' ' + k[1] }); else if (stat === 'hp' || stat === 'atk' || stat === 'range') c.up.push({ stat, who, add: sgn * v, text: m[1] + ' ' + k[1] });
                }
            }
        });
        // de-duplicate the same stat on the same target
        const seen = {}; c.up = c.up.filter(u => { const k = u.stat + '|' + u.who + '|' + (u.mult || u.add); if (seen[k]) return false; return seen[k] = 1; });
        const real = c.ship.length || c.wagons || c.navy || Object.keys(c.res).length || c.up.length; c.info = !real;
        if (c.ship.length) c.n = c.ship.reduce((a, s) => a + s[1], 0); if (!c.ship.length) delete c.ship; if (!Object.keys(c.res).length) delete c.res; if (!c.up.length) delete c.up;
        c.ico = iconFor(c);
        eff.forEach(e => { const t = e.match(/^(Food|Wood|Coin|Gold) trickle \+(\d+(?:\.\d+)?) per second/i); if (t) { (c.trickle = c.trickle || {})[RESW[t[1].toLowerCase()]] = num(t[2]); } });
        if (c.trickle) c.info = false;
        c.text = eff.filter(e => !/Spanish Treasure Chest|^\+330 Coin|^Gives:/.test(e) || civ === 'spanish').slice(0, 6).join('; ').slice(0, 330) + (c.info ? '  (shows in your deck; no effect in this version)' : '');
        c.team = c.kind === 'green'; c.endless = c.kind === 'purple' || !!c.endlessLike;
        if (c.up) RESEARCH_DEFS['lv51_' + c.id] = { name: c.name, cost: {}, time: 0, effects: c.up.map(e => Object.assign({ hide: true }, e)), hidden51: true };
        L.CARDS[c.id] = c; return c;
    }
    // ---- more coin pictures
    Object.assign(L.GL, {
        ship: '<path d="M2 21h28l-4.5 7H7z"/><rect x="15" y="3" width="2.2" height="18"/><path d="M17.5 4c7 3 9.5 9 9.5 15H17.5z"/><path d="M14.7 7c-5 2-8 6-8 12h8z" fill-opacity=".85"/><path d="M17 3h6l-2 2.4z"/>',
        wagon: '<path d="M4 20V13c0-6 5-9 12-9s12 3 12 9v7z"/><path d="M7 14c2-4 5-6 9-6" stroke="#fff" stroke-opacity=".45" stroke-width="1.4" fill="none"/><rect x="2" y="19" width="28" height="3.4" rx="1"/><circle cx="9" cy="25" r="4.6"/><circle cx="9" cy="25" r="1.6" fill="#fff" fill-opacity=".55"/><circle cx="23.5" cy="25" r="4.6"/><circle cx="23.5" cy="25" r="1.6" fill="#fff" fill-opacity=".55"/>',
        book: '<path d="M2 5c6-2.2 10-1.2 14 2 4-3.2 8-4.2 14-2v21c-6-2.2-10-1.2-14 2-4-3.2-8-4.2-14-2z"/><path d="M16 7v21" stroke="#fff" stroke-opacity=".5" stroke-width="1.4"/><path d="M5 10c3-.8 6-.4 8 1M5 14c3-.8 6-.4 8 1M19 11c2-1.4 5-1.8 8-1M19 15c2-1.4 5-1.8 8-1" stroke="#fff" stroke-opacity=".35" stroke-width="1" fill="none"/>',
        chest: '<path d="M3 15c0-6 4-9 13-9s13 3 13 9z"/><rect x="3" y="15" width="26" height="13" rx="1.2"/><rect x="2" y="13.5" width="28" height="3" fill="#fff" fill-opacity=".3"/><rect x="13.6" y="16.5" width="4.8" height="7" rx="1" fill="#000" fill-opacity=".45"/><circle cx="16" cy="19.5" r="1.3" fill="#fff" fill-opacity=".7"/>',
        flag: '<rect x="5" y="2" width="2.6" height="28"/><path d="M7.6 4c5-2 8 2 12 0s5 0 7 .6v12c-2-.6-4.2-1.6-7 0s-7-2-12 0z"/>'
    });
    const ICONRULES = [[/church|mission|priest|vodou|nightingale|surgeon|healer|herbal|medicine|monast|cathedral|faith/i, 'cross'], [/dock|fleet|naval|ship|navy|ironclad|port\b|boat|marine|privateer|corsair|gunboat|xebec|schooner|sloop|steamer|frigate|galleon|caravel|monitor|battleship|junk|canoe|buccaneer|harbor|whal/i, 'ship'],
        [/wagon|rickshaw|settlement|immigrant|homestead|trek|pioneer/i, 'wagon'], [/cannon|artillery|battery|mortar|culverin|falconet|rocket|gatling|bombard|howitzer|gun\b|guns\b|espingol|barrage/i, 'cannon'],
        [/cavalry|dragoon|hussar|rider|lancer|horse|cuirass|mameluke|uhlan|cossack|knight|stradiot|charro|llanero|gaucho|cattle|stable|riding/i, 'horse'], [/musket|rifle|jaeger|jager|grenadier|sharpshoot|ranger|skirmish|fusilier|carbine|insurgent|regular|redcoat|minuteman|militia/i, 'gun'],
        [/bow\b|bowm|archer|crossbow|arrow|flaming|yumi|blowgun|longbow|bolas|sling/i, 'bow'], [/spear|pike|halberd|lance\b|naginata|javelin/i, 'spear'], [/sword|samurai|warrior|blade|legion|guard|saber|sabre|janissar|highlander|boarding|fencib|fencing/i, 'sword'],
        [/fort\b|fort |wall|defens|border|castle|fortif|tower|blockhouse|outpost|alamo|bastille|suomenlinna|garrison/i, 'tower'], [/school|academy|univers|science|engineer|steel|drill|reform|law\b|code|decree|edict|learning|printing|kuleli|turku/i, 'book'],
        [/market|trade|trading|spice|coffee|textile|factory|capital|exploit|invest|import|export|company|economy|bank|tycoon|customs|silk|tea\b|rum|tobacco|sugar|cigar/i, 'scales'], [/chest|coin|silver|treasure|tribute/i, 'chest'],
        [/gold|mine\b|mining|prospect|diamond|quarry|pick|nugget|salitrera|guano/i, 'pick'], [/wood|lumber|timber|forest|sawmill|axe|hardwood|log\b/i, 'log'], [/food|crop|harvest|farm|plow|plough|mill\b|agrar|livestock|sheep|ranch|plantation|chinampa|granary|silo|fish|cow|hacienda|estate|pepper|banana|wheat|rice|corn|potato/i, 'wheat'],
        [/ally|allies|army|regiment|banner|company|brigade|nation|independence|liberation|republic|revolution|patriot|march|parade|national|uprising|crown|royal/i, 'flag']];
    function iconFor(c) {
        if (c.wagons && !c.ship) return 'wagon'; if (c.navy && !c.ship) return 'ship';
        for (const [re, ic] of ICONRULES) if (re.test(c.name)) return ic;
        if (c.ship) { const u = UNIT_DEFS[c.ship[0][0]] || {}; return c.ship[0][0] === 'villager' ? 'villager' : u.isSiege ? 'cannon' : u.isCavalry ? 'horse' : 'gun'; }
        if (c.res) return c.res.food ? 'wheat' : c.res.wood ? 'log' : 'chest';
        if (c.trickle) return 'coins';
        if (c.up && c.up[0]) { const e = c.up[0]; if (/gather/.test(e.stat)) return /Wood/.test(e.stat) ? 'log' : /Gold/.test(e.stat) ? 'pick' : /Farm|Forage|Hunt|Fish/.test(e.stat) ? 'wheat' : 'pick'; if (e.stat === 'hp') return 'shield'; if (e.stat === 'atk') return e.who === 'siege' ? 'cannon' : 'sword'; if (e.stat === 'range') return 'bow'; if (e.stat === 'speed') return 'arrow'; if (e.stat === 'trainTime') return 'hammer'; return 'banner'; }
        return 'crown';
    }
    const POOL = {};
    function poolFor(civ) {
        if (POOL[civ]) return POOL[civ]; if (!Object.keys(nameMap).length) buildNames();
        const arr = HCDATA.filter(r => !r[4] && r[3][civ]).map(r => parseCard(r, civ));
        arr.sort((a, b) => a.age - b.age || (a.info ? 1 : 0) - (b.info ? 1 : 0) || a.name.localeCompare(b.name));
        return POOL[civ] = arr;
    }
    // more than one shipment of a card (the "max" in the game files)
    const _cs = L.cardState;
    L.cardState = function (f, c) { const r = _cs.apply(this, arguments); if (r === 'ok' && c.multi && ((L.state(f).uses || {})[c.id] || 0) >= c.multi) return 'used'; return r; };
    const DECK = 25, CAP = { 1: 5, 2: 7, 3: 7, 4: 6 };
    const deckSizeOf = civ => (civ === 'poles' || civ === 'catalans') ? 21 : 25;
    function defaultDeck(civ) {
        const pool = poolFor(civ).filter(c => !c.info), out = [], n = deckSizeOf(civ);
        const per = { 1: 5, 2: 7, 3: 7, 4: 6 }; if (n < 25) { per[2] = 6; per[3] = 6; per[4] = 4; }
        for (let a = 1; a <= 4; a++) {
            const l = pool.filter(c => c.age === a), pick = [], types = { u: 0, r: 0, g: 0 };
            // a mix: shipments of soldiers, resources and upgrades
            const kinds = [l.filter(c => c.ship), l.filter(c => c.up), l.filter(c => c.res && !c.ship)]; let i = 0;
            while (pick.length < per[a] && kinds.some(k => k.length)) { const k = kinds[i++ % 3]; const c = k.shift(); if (c && !pick.includes(c)) pick.push(c); }
            pick.forEach(c => out.push(c.id));
        }
        return out.slice(0, n);
    }
    const DK = 'eaw_decks67';
    const decks = () => { try { return JSON.parse(localStorage.getItem(DK)) || {}; } catch (e) { return {}; } };
    const saveDeck = (civ, ids) => { const d = decks(); d[civ] = ids; try { localStorage.setItem(DK, JSON.stringify(d)); } catch (e) { } saveAcct(); };
    function deckIds(civ, human) { const ok = new Set(poolFor(civ).map(c => c.id)); const s = human ? decks()[civ] : null; return (s || defaultDeck(civ)).filter(id => ok.has(id)); }
    // after a revolution the Home City becomes the revolution's own deck (all of its cards)
    const BYID = {}; let byidDone = 0;
    function revDeck(f) {
        if (!byidDone) { HCDATA.forEach(r => { BYID[r[0]] = r; }); byidDone = 1; } if (!Object.keys(nameMap).length) buildNames();
        const nat = f.rev66, mo = f.mother66 || f.civ; f._rv67 = f._rv67 || {};
        if (!f._rv67[nat]) f._rv67[nat] = (REVDECK[nat] || []).map(id => BYID[id]).filter(Boolean).map(r => { const k = r[3][mo] ? mo : Object.keys(r[3])[0]; return parseCard(r, k, 'r_' + nat); });
        return f._rv67[nat];
    }
    L.revDeck = revDeck;
    L.deckOf = function (f) {
        if (f.rev66 && REVDECK[f.rev66]) return revDeck(f).slice().sort((a, b) => a.age - b.age);
        poolFor(f.civ); const ids = deckIds(f.civ, f.id === 'player'); return ids.map(id => L.CARDS[id]).filter(Boolean).sort((a, b) => a.age - b.age); };
    L.deckSize = DECK;
    // ships arrive at the nearest dock, in the water
    setInterval(() => {
        try {
            units.forEach(u => {
                if (!u.shipped51 || u._ok67) return; const d = UNIT_DEFS[u.type]; if (!d || !d.naval) { u._ok67 = 1; return; } u._ok67 = 1;
                const dock = buildings.find(b => b.owner === u.owner && b.type === 'dock' && b.built); const p = dock && (dock.port24 || nearestWater24(dock.x, dock.y, 8));
                if (p) { u.x = p.x + (Math.random() - 0.5) * 30; u.y = p.y + (Math.random() - 0.5) * 30; }
                else { const f = factions[u.owner]; if (f) Object.keys(d.cost || {}).forEach(k => { f.resources[k] = (f.resources[k] || 0) + (d.cost[k] || 0); }); u.hp = 0; units.splice(units.indexOf(u), 1); if (u.owner === 'player') showToast('A ship arrived but you have no Dock: it was sold for its cost.', 'amber'); }
            });
        } catch (e) { }
    }, 400);
    // wagon cards: the buildings arrive ready-made next to your Town Center
    const _dv = L.deliver;
    L.deliver = function (f, c) {
        _dv.apply(this, arguments);
        if (!c.wagons) return;
        try {
            const h = buildings.find(b => b.owner === f.id && b.type === 'town_center' && b.built) || buildings.find(b => b.owner === f.id && b.built); if (!h) return; let made = 0, names = [];
            c.wagons.forEach(([bt, n]) => {
                const d = BUILDING_DEFS[bt]; if (!d) return; n = Math.min(n, bt === 'town_center' ? 1 : bt === 'castle' ? 2 : 4);
                for (let i = 0; i < n; i++) {
                    let spot = null;
                    for (let r = h.size / 2 + d.size / 2 + 24; r < 700 && !spot; r += 30) for (let k = 0; k < 24 && !spot; k++) { const a = (k / 24) * Math.PI * 2 + r * 0.013 + made * 0.7, x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r; if (isValidBuildLocation(x, y, d.size)) spot = { x, y }; }
                    if (!spot) { const rf = d.cost || {}; Object.keys(rf).forEach(k => { f.resources[k] = (f.resources[k] || 0) + rf[k]; }); continue; }
                    const b = createBuilding(bt, f.id, spot.x, spot.y, true); buildings.push(b); made++; if (names.indexOf(d.name) < 0) names.push(d.name);
                    try { if (window.FX27 && FX27.dust) FX27.dust(b.x, b.y + 6, 12); } catch (e) { }
                }
            });
            try { updatePopCaps(); } catch (e) { }
            if (f.id === 'player' && made) showToast('The wagons have unpacked: ' + names.join(', ') + ' ready next to your Town Center.', 'emerald');
        } catch (e) { }
    };
    // "+N per second" cards
    const _pk0 = L.pick; L.pick = function (f, id) { const r = _pk0.apply(this, arguments); const c = L.CARDS[id]; if (r && c && c.trickle) { f.trk67 = f.trk67 || {}; f.trk67[id] = c.trickle; } return r; };
    setInterval(() => { try { Object.keys(factions).forEach(k => { const f = factions[k]; if (!f || !f.trk67 || f.defeated) return; Object.keys(f.trk67).forEach(id => { const t = f.trk67[id]; Object.keys(t).forEach(rk => { f.resources[rk] = (f.resources[rk] || 0) + t[rk]; }); }); }); } catch (e) { } }, 1000);
    // naval cards (ships) are delivered through the same path: they are normal ships
    const _pk = L.pick; L.pick = function (f, id) { const c = L.CARDS[id]; if (c && c.navy && !c.ship) { c.ship = c.navy; } return _pk.apply(this, arguments); };

    // ---- the deck builder
    let curCiv = null;
    function openDecks(civ) {
        const m = modal('hcb67', 'hb67'), bx = m.querySelector('.bx'); const civs = Object.keys(V.ROSTER.nations);
        curCiv = civ || curCiv || (window.factions && factions.player && civs.includes(factions.player.civ) ? factions.player.civ : civs[0]);
        const pool = poolFor(curCiv); let ids = deckIds(curCiv, true); const d0 = load(), LIM = deckSizeOf(curCiv); let q = '';
        const esc = s => String(s).replace(/"/g, '&quot;').replace(/</g, '&lt;');
        const render = () => {
            const inD = new Set(ids), n = ids.length;
            const poolH = [1, 2, 3, 4].map(a => { const l = pool.filter(c => c.age === a && (!q || c.name.toLowerCase().includes(q))); return l.length ? `<div class="ag"><h3>${AGE_V[a]} (${l.length})</h3><div class="gr">${l.map(c => `<div class="cd${inD.has(c.id) ? ' in' : ''}${c.info ? ' no2' : ''}" data-id="${c.id}" data-t="${esc(c.name + ' — ' + c.text + (c.kind === 'green' ? ' (Team card)' : c.kind === 'purple' ? ' (Unlimited)' : c.multi ? ' (' + c.multi + ' shipments)' : ''))}">${L.coinSVG(c, 54)}<small>${esc(c.name)}</small></div>`).join('')}</div></div>` : ''; }).join('');
            const sorted = ids.map(i => L.CARDS[i]).filter(Boolean).sort((a, b) => a.age - b.age);
            let slots = ''; for (let i = 0; i < LIM; i++) { const c = sorted[i]; slots += c ? `<div class="sl f cd" data-id="${c.id}" data-t="${esc(c.name + ' — ' + c.text)}">${L.coinSVG(c, 56)}</div>` : '<div class="sl">empty</div>'; }
            bx.innerHTML = `<h2>🃏 Home City — Deck Builder</h2><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px"><select id="hcciv67" style="background:#120d08;color:#f4e6bf;border:1px solid #8a6d2e;padding:6px;border-radius:5px;font:15px Georgia,serif">${civs.map(c => `<option value="${c}"${c === curCiv ? ' selected' : ''}>${CIV_DEFS[c].name}</option>`).join('')}</select><input type="text" id="hcq67" placeholder="Search cards" value="${esc(q)}" style="width:150px"><span style="opacity:.85">${d0.cur ? 'Account: <b>' + d0.cur + '</b>' : 'Guest (make an account to keep decks with it)'}</span><span style="margin-left:auto;font-size:17px"><b>${n} / ${LIM}</b> cards · ${pool.length} to choose from</span></div>
<div class="row"><div class="pool">${poolH}</div><div class="deck"><div class="dl">${slots}</div><div id="hcinfo67">Click a card to add it to your deck. Click it again to take it out. Dim cards have no effect in this game yet.</div><div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><button class="b67" id="hcauto67">Auto-fill</button><button class="b67" id="hcclr67">Clear</button><button class="b67" id="hcok67">Done</button></div></div></div>`;
            const info = bx.querySelector('#hcinfo67');
            bx.querySelectorAll('.cd').forEach(el => { el.onmouseenter = () => { info.textContent = el.dataset.t; }; });
            bx.querySelectorAll('.pool .cd').forEach(el => el.onclick = () => { const id = el.dataset.id; const i = ids.indexOf(id); if (i >= 0) ids.splice(i, 1); else if (ids.length < LIM) ids.push(id); else { info.textContent = 'Your deck is full (' + LIM + '). Take a card out first.'; return; } saveDeck(curCiv, ids); render(); });
            bx.querySelectorAll('.deck .cd').forEach(el => el.onclick = () => { const i = ids.indexOf(el.dataset.id); if (i >= 0) ids.splice(i, 1); saveDeck(curCiv, ids); render(); });
            bx.querySelector('#hcciv67').onchange = e => { curCiv = e.target.value; q = ''; openDecks(curCiv); };
            const qi = bx.querySelector('#hcq67'); qi.onkeydown = e => e.stopPropagation(); qi.oninput = () => { q = qi.value.toLowerCase(); const pos = qi.selectionStart; render(); const n2 = bx.querySelector('#hcq67'); n2.focus(); n2.setSelectionRange(pos, pos); };
            bx.querySelector('#hcauto67').onclick = () => { ids = defaultDeck(curCiv); saveDeck(curCiv, ids); render(); };
            bx.querySelector('#hcclr67').onclick = () => { ids = []; saveDeck(curCiv, ids); render(); };
            bx.querySelector('#hcok67').onclick = () => m.classList.remove('on');
        };
        render(); m.classList.add('on');
    }
    bDeck.onclick = () => openDecks();
    L.openDecks = openDecks; window.HC67 = { openDecks, poolFor, deckIds, defaultDeck, parseCard };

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
    console.log('[0.7.4] Home City: ' + HCDATA.length + ' cards (AoE III data)');
})();
