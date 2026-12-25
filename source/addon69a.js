// addon69a — Danes extras (AoE III wiki): Customs House income, Round Church XP.  (Victorian mode only)
(function () {
    'use strict';
    const t0 = setInterval(() => {
        const V = window.G66, L = window.LEVY51; if (!V || !V.on || !L || !L.deliver || window.__dn69) return; window.__dn69 = 1; clearInterval(t0);
        const danes = () => Object.keys(factions).map(k => factions[k]).filter(f => f && f.civ === 'lithuanians' && !f.defeated && !f.eliminated);
        // Customs House: every time ANOTHER player gets a Home City shipment, the Danes earn coin
        const _dv = L.deliver;
        L.deliver = function (f, c) {
            _dv.apply(this, arguments);
            try { danes().forEach(d => { if (d.id === f.id) return; const has = buildings.some(b => b.owner === d.id && b.built && b.hp > 0 && (b.cust69 || b.type === 'trade_post')); if (!has) return; const g = 60 + 20 * (c.age || 1); d.resources.gold = (d.resources.gold || 0) + g; if (d.id === 'player') showToast('Customs House: +' + g + ' coin from a shipment sent to another player.', 'amber'); }); } catch (e) { }
        };
        // the Danes start with a Customs House (stands in as a free Trade Post next to the Town Center)
        setInterval(() => { try { if (typeof gameStarted === 'undefined' || !gameStarted) return; danes().forEach(d => { if (d.cust69) return; const h = buildings.find(b => b.owner === d.id && b.type === 'town_center' && b.built); if (!h) return; d.cust69 = 1; const df = BUILDING_DEFS.trade_post; let spot = null;
            for (let r = h.size / 2 + df.size / 2 + 30; r < 600 && !spot; r += 30) for (let k = 0; k < 24 && !spot; k++) { const a = (k / 24) * Math.PI * 2 + 0.5, x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r; if (isValidBuildLocation(x, y, df.size)) spot = { x, y }; }
            if (spot) { const b = createBuilding('trade_post', d.id, spot.x, spot.y, true); b.cust69 = 1; buildings.push(b); if (d.id === 'player') showToast('You start with a Customs House: it earns coin whenever another player gets a shipment.', 'amber'); } }); } catch (e) { } }, 1500);
        // Round Church: each finished church slowly earns Home City XP
        setInterval(() => { try { danes().forEach(d => { const n = buildings.filter(b => b.owner === d.id && b.type === 'monastery' && b.built && b.hp > 0).length; if (n) d.gathered48 = (d.gathered48 || 0) + 3 * n; }); } catch (e) { } }, 1000);
    }, 600);
})();
