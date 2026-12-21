// =====================================================================
// v32.0 — building panel: troops on the top row, technologies (gear icon) on the row below;
//         units are renamed as you research their upgrades (Spearman -> Pikeman -> Halberdier ...)
// =====================================================================
(function () {
    'use strict';
    // ---- unit upgrade lines (names follow the AoE2 trees); the highest researched step wins
    const LINES = {
        militia: [['man_at_arms', 'Man-at-Arms'], ['long_swordsman', 'Long Swordsman'], ['two_handed_swordsman', 'Two-Handed Swordsman'], ['champion', 'Champion']],
        spearman: [['pikeman', 'Pikeman'], ['halberdier', 'Halberdier']],
        archer: [['crossbowman', 'Crossbowman'], ['arbalester', 'Arbalester']],
        skirmisher: [['elite_skirmisher', 'Elite Skirmisher']],
        scout: [['light_cavalry', 'Light Cavalry'], ['hussar', 'Hussar']],
        knight: [['cavalier', 'Cavalier'], ['paladin_upgrade', 'Paladin']],
        camel_rider: [['heavy_camel', 'Heavy Camel Rider']],
        cavalry_archer: [['heavy_cavalry_archer', 'Heavy Cavalry Archer']],
        battering_ram: [['capped_ram', 'Capped Ram'], ['siege_ram', 'Siege Ram']],
        mangonel: [['onager', 'Onager'], ['siege_onager', 'Siege Onager']],
        scorpion: [['heavy_scorpion', 'Heavy Scorpion']]
    };
    // unique units: Elite versions
    function lineFor(key) {
        if (LINES[key]) return LINES[key];
        if (UNIT_DEFS[key] && UNIT_DEFS[key].isUnique && RESEARCH_DEFS['elite_' + key]) return [['elite_' + key, 'Elite ' + UNIT_DEFS[key].name]];
        return null;
    }
    window.UNITNAME30 = function (owner, key) {
        const d = UNIT_DEFS[key]; if (!d) return key;
        const L = lineFor(key), f = factions[owner]; if (!L || !f || !f.upgrades) return d.name;
        let n = d.name; for (const [t, nm] of L) if (f.upgrades[t]) n = nm; return n;
    };
    const GEAR_B = new Set(['barracks', 'archery_range', 'stable', 'siege_workshop', 'castle', 'blacksmith']);
    const selB = () => { const b = selectedEntities && selectedEntities[0]; return b && b.entityType === 'building' && b.built && b.owner === 'player' ? b : null; };

    const _cc = createCommandButton;
    createCommandButton = function (icon, label, sublabel, disabled, onClick, onHover) {
        const b = selB(); let kind = null;
        if (b) {
            const bd = BUILDING_DEFS[b.type] || {}, base = String(label).replace(/ ✓$/, '');
            const uKey = (bd.trains || []).find(k => UNIT_DEFS[k] && UNIT_DEFS[k].name === base);
            const tKey = (bd.researches || []).find(k => RESEARCH_DEFS[k] && RESEARCH_DEFS[k].name === base);
            if (uKey) { kind = 'unit'; label = window.UNITNAME30('player', uKey); }
            else if (tKey) { kind = 'tech'; if (GEAR_B.has(b.type)) icon = '⚙️'; }
            else if (/^Advance:/.test(base) || /Bell|Release/.test(base)) kind = 'other';
        }
        const btn = _cc(icon, label, sublabel, disabled, onClick, onHover);
        if (kind) btn.dataset.k30 = kind;
        return btn;
    };

    const _rcp = refreshCommandPanel;
    refreshCommandPanel = function () {
        _rcp();
        try {
            const grid = document.getElementById('command-grid'); if (!grid || !selB()) return;
            const all = [...grid.children], g = k => all.filter(e => e.dataset && e.dataset.k30 === k);
            const units = g('unit'), techs = g('tech'), other = all.filter(e => !e.dataset || !e.dataset.k30 || e.dataset.k30 === 'other');
            if (!techs.length) return;
            const brk = (txt) => { const d = document.createElement('div'); d.className = 'row30'; d.style.cssText = 'grid-column:1/-1;font:700 9px/1 serif;letter-spacing:.22em;color:#c99a3b;text-transform:uppercase;padding:4px 2px 0;border-top:1px solid rgba(201,154,59,.35);margin-top:2px'; d.textContent = txt; return d; };
            grid.innerHTML = '';
            if (units.length) { units.forEach(e => grid.appendChild(e)); grid.appendChild(brk('Technologies')); }
            techs.forEach(e => grid.appendChild(e));
            if (other.length) { grid.appendChild(brk('Orders')); other.forEach(e => grid.appendChild(e)); }
        } catch (e) { }
    };

    // ---- the name on the selection card follows the owner's upgrades
    setInterval(() => {
        try {
            const e = selectedEntities && selectedEntities[0]; if (!e || e.entityType !== 'unit') return;
            const el = document.getElementById('sel-name'); if (!el) return;
            const nm = window.UNITNAME30(e.owner, e.type); if (nm && el.textContent !== nm && el.textContent === UNIT_DEFS[e.type].name || (nm && /^(Spearman|Militia|Archer|Skirmisher|Scout|Knight)/.test(el.textContent) && el.textContent !== nm)) el.textContent = nm;
        } catch (x) { }
    }, 300);
})();
