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
            try { danes().forEach(d => { if (d.id === f.id) return; const has = buildings.some(b => b.owner === d.id && b.built && (b.type === 'trade_post' || b.type === 'town_center')); if (!has) return; const g = 60 + 20 * (c.age || 1); d.resources.gold = (d.resources.gold || 0) + g; if (d.id === 'player') showToast('Customs House: +' + g + ' coin from a shipment sent to another player.', 'amber'); }); } catch (e) { }
        };
        // Round Church: each finished church slowly earns Home City XP
        setInterval(() => { try { danes().forEach(d => { const n = buildings.filter(b => b.owner === d.id && b.type === 'monastery' && b.built && b.hp > 0).length; if (n) d.gathered48 = (d.gathered48 || 0) + 3 * n; }); } catch (e) { } }, 1000);
    }, 600);
})();
