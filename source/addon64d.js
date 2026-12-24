// 0.5.0 — every wall and gate on the map is drawn from the new tall 3D wall set (all peoples share it, tinted in the team colour).
(function () {
    'use strict';
    const S = window.SPR55; if (!S) return;
    S.wallKey = function (b) {
        const f = factions[b.owner]; if (!f) return null;
        const st = !!(f.upgrades && f.upgrades.stone_wall); let k = null;
        if (b.type === 'palisade_wall') k = st ? 'b_w_stone' : 'b_w_wood';
        else if (b.type === 'palisade_gate') k = 'b_g_' + (st ? 'stone' : 'wood') + (b.gateOpen ? '_o' : '_c');
        if (!k) return null; const key = 'walls64/' + k;
        return (window.SPR55_DATA && window.SPR55_DATA[key]) ? key : null;
    };
})();
