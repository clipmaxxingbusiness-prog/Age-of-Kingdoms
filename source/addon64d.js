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

// 0.5.0c: civs that have a packs/<civ>_c.js override pack (unique Town Center + redrawn bow/halberd)
window.SPR56_CP={"armenians":1,"athenians":1,"aztecs":1,"bengalis":1,"berbers":1,"bohemians":1,"britons":1,"bulgarians":1,"burgundians":1,"burmese":1,"byzantines":1,"carthaginians":1,"catalans":1,"celts":1,"chinese":1,"cumans":1,"danes":1,"dravidians":1,"ethiopians":1,"georgians":1,"gurjaras":1,"huns":1,"incas":1,"indians":1,"italians":1,"japanese":1,"jurchens":1,"khitans":1,"khmer":1,"koreans":1,"lithuanians":1,"magyars":1,"malay":1,"malians":1,"mapuche":1,"mayans":1,"mongols":1,"muisca":1,"numidians":1,"papal":1,"persians":1,"poles":1,"portuguese":1,"romans":1,"saracens":1,"saxons":1,"shu":1,"sicilians":1,"slavs":1,"spanish":1,"spartans":1,"syracusans":1,"taino":1,"tatars":1,"teutons":1,"tupi":1,"turks":1,"varangians":1,"vietnamese":1,"vikings":1,"wei":1,"wu":1,"goths":1,"franks":1};
