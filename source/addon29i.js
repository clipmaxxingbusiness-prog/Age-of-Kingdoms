// v29.0 — unit icons: militia tiers, spear tiers, and a special glyph for every unique unit
(function () {
    const UT = window.UNITTOOL28, H = window.GLYPH28.H, { metal, outline, STEEL, GOLD, WOOD, RED, BLUE, SZ } = H, G = UT.G, M = UT.M;
    const LEATHER = ['#c9955a', '#8a5a2b', '#4a2e12'];
    const stick = (x, x0, y0, x1, y1, w, col) => { x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.lineCap = 'round'; x.lineWidth = w + 3; x.strokeStyle = 'rgba(18,10,4,0.95)'; x.stroke(); x.lineWidth = w; x.strokeStyle = metal(x, x0, y0, x1, y1, col || WOOD); x.stroke(); };
    const at = (x, tx, ty, s, fn) => { x.save(); x.translate(56 + tx, 56 + ty); x.scale(s, s); x.translate(-56, -56); fn(x); x.restore(); };
    G.capsword = x => { H.sword(x, 0.95, 1.0);
        x.beginPath(); x.moveTo(24, 76); x.bezierCurveTo(22, 32, 90, 32, 88, 76); x.lineTo(80, 80); x.lineTo(32, 80); x.closePath(); x.fillStyle = metal(x, 24, 34, 88, 80, LEATHER); x.fill(); outline(x, 3);
        x.fillStyle = metal(x, 0, 64, 0, 76, ['#6a4020', '#3a220e', '#1a0e04']); x.fillRect(27, 66, 58, 10); outline(x, 2); x.strokeRect(27, 66, 58, 10);
        x.beginPath(); x.moveTo(34, 52); x.bezierCurveTo(44, 44, 60, 42, 76, 46); x.strokeStyle = 'rgba(255,230,180,.5)'; x.lineWidth = 3; x.stroke();
        for (const px of [38, 56, 74]) { x.beginPath(); x.arc(px, 71, 2, 0, 7); x.fillStyle = '#d9b86a'; x.fill(); } };
    G.shieldsword = x => { H.sword(x, 0.9, 1.2); at(x, -10, 8, 0.74, y => H.shield(y, BLUE)); };
    G.helmsword = x => { H.sword(x, 0.5, 1.15); at(x, -2, 8, 0.78, y => G.helm(y)); };
    G.greatsword = x => { H.sword(x, 0.78, 1.32); };
    G.champion = x => { // winged great sword with a crown
        for (const d of [-1, 1]) { x.save(); x.translate(56, 70); x.scale(d, 1); x.translate(-56, -70);
            x.beginPath(); x.moveTo(60, 70); x.bezierCurveTo(78, 46, 96, 42, 104, 50); x.bezierCurveTo(96, 54, 98, 60, 90, 64); x.bezierCurveTo(90, 68, 84, 72, 80, 72); x.bezierCurveTo(78, 76, 70, 76, 62, 74); x.closePath();
            x.fillStyle = metal(x, 60, 40, 104, 76, ['#fff3b0', '#e6b73a', '#9a6a14']); x.fill(); outline(x, 2.2); x.restore(); }
        H.sword(x, 0.78, 1.28);
        x.beginPath(); x.moveTo(40, 30); x.lineTo(36, 14); x.lineTo(47, 22); x.lineTo(56, 8); x.lineTo(65, 22); x.lineTo(76, 14); x.lineTo(72, 30); x.closePath(); x.fillStyle = metal(x, 36, 8, 76, 30, GOLD); x.fill(); outline(x, 2.4);
        x.beginPath(); x.arc(56, 11, 3, 0, 7); x.fillStyle = '#d4272a'; x.fill(); };
    G.pikeman = x => { G.pike(x); x.beginPath(); x.moveTo(78, 22); x.lineTo(100, 28); x.lineTo(78, 38); x.closePath(); x.fillStyle = metal(x, 78, 22, 100, 38, RED); x.fill(); outline(x, 2); };
    G.halberd = x => { x.save(); x.translate(56, 56); x.rotate(0.6); stick(x, 0, -30, 0, 52, 4.8, WOOD);
        x.beginPath(); x.moveTo(0, -56); x.lineTo(6, -38); x.lineTo(-6, -38); x.closePath(); x.fillStyle = metal(x, -6, -56, 6, -38, STEEL); x.fill(); outline(x, 2);
        x.beginPath(); x.moveTo(3, -36); x.bezierCurveTo(22, -40, 28, -28, 24, -14); x.bezierCurveTo(18, -20, 10, -22, 3, -22); x.closePath(); x.fillStyle = metal(x, 3, -40, 28, -14, STEEL); x.fill(); outline(x, 2.2);
        x.beginPath(); x.moveTo(-3, -34); x.lineTo(-14, -30); x.lineTo(-3, -26); x.closePath(); x.fillStyle = metal(x, -14, -34, -3, -26, STEEL); x.fill(); outline(x, 1.6); x.restore(); };
    G.chakram = x => { x.save(); x.translate(56, 56);
        x.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 30 : 44, a = i * Math.PI / 8; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fillStyle = metal(x, -44, -44, 44, 44, STEEL); x.fill(); outline(x, 2.8);
        x.beginPath(); x.arc(0, 0, 21, 0, 7); x.fillStyle = 'rgba(12,16,24,.9)'; x.fill(); x.beginPath(); x.arc(0, 0, 24, 0, 7); x.strokeStyle = metal(x, -24, -24, 24, 24, GOLD); x.lineWidth = 4; x.stroke(); x.restore(); };
    G.dao = x => { x.save(); x.translate(56, 56); x.rotate(0.78);
        x.beginPath(); x.moveTo(-6, 36); x.lineTo(-6, -22); x.bezierCurveTo(-6, -50, 20, -52, 18, -34); x.lineTo(10, 36); x.closePath(); x.fillStyle = metal(x, -8, 0, 20, 0, STEEL); x.fill(); outline(x, 2.6);
        x.beginPath(); x.ellipse(2, 40, 14, 5, 0, 0, 7); x.fillStyle = metal(x, -12, 38, 16, 44, GOLD); x.fill(); outline(x, 2); stick(x, 2, 44, 2, 62, 6, ['#a02a20', '#5a1410', '#220806']); x.restore(); };
    G.scutum = x => { H.sword(x, 0.45, 1.0);
        x.beginPath(); x.rect(30, 18, 52, 78); x.fillStyle = metal(x, 30, 18, 82, 96, ['#d9483a', '#a32a1e', '#5a120c']); x.fill(); outline(x, 3.2);
        x.beginPath(); x.arc(56, 57, 11, 0, 7); x.fillStyle = metal(x, 45, 46, 67, 68, GOLD); x.fill(); outline(x, 2.2);
        for (const d of [-1, 1]) { x.beginPath(); x.moveTo(56 + d * 6, 52); x.lineTo(56 + d * 24, 30); x.lineTo(56 + d * 22, 56); x.closePath(); x.fillStyle = metal(x, 30, 30, 82, 56, GOLD); x.fill(); outline(x, 1.6); }
        x.fillStyle = metal(x, 30, 18, 82, 24, GOLD); x.fillRect(30, 18, 52, 6); x.fillRect(30, 90, 52, 6); };
    G.walkstick = x => { x.save(); x.translate(56, 58); x.rotate(0.3); stick(x, 0, -36, 0, 54, 5.4, WOOD);
        for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(0, -28 + i * 9, 6, 0, 7); x.strokeStyle = metal(x, -6, -34, 6, -20, GOLD); x.lineWidth = 3; x.stroke(); }
        for (const [a, c] of [[-0.5, '#22a65a'], [0, '#d63a3a'], [0.5, '#f2c94c']]) { x.save(); x.translate(0, -40); x.rotate(a); x.beginPath(); x.ellipse(0, -14, 5, 15, 0, 0, 7); x.fillStyle = c; x.fill(); outline(x, 1.6); x.restore(); }
        x.restore();
        x.beginPath(); x.arc(30, 90, 26, 0.2 * Math.PI, 0.8 * Math.PI); x.lineWidth = 3; x.strokeStyle = metal(x, 0, 80, 80, 110, GOLD); x.stroke();
        for (const [px, c] of [[18, '#22a65a'], [30, '#d63a3a'], [42, '#2a7fd0']]) { x.beginPath(); x.arc(px, 108 - Math.abs(px - 30) * 0.3, 4, 0, 7); x.fillStyle = c; x.fill(); outline(x, 1.2); } };
    G.laurel = x => { H.sword(x, 0.78, 1.0); };

    // unit -> glyph (unique units)
    Object.assign(M, {
        militia: 'capsword', spearman: 'spear', composite_bowman: 'bow', warrior_priest: 'staff', konnik: 'horselance', hirdman: 'axe', monaspa: 'horselance', chakram_thrower: 'chakram',
        shrivamsha_rider: 'horsebow', iron_pagoda: 'horselance', grenadier: 'bomb', liao_dao: 'dao', kona: 'horse', guecha_warrior: 'club', legionary: 'scutum', centurion: 'helm',
        thegn: 'sword', white_feather_guard: 'spear', tiger_cavalry: 'horselance', wu_marine: 'dao', tupinamba_warrior: 'bow', druzhinnik: 'horselance', eagle_scout: 'walkstick',
        scout: 'horse', skirmisher: 'javelin', archer: 'bow', janissary: 'gun', samurai: 'katana', jaguar: 'club', teutonic_knight: 'helm', huskarl: 'shield', serjeant: 'shield', almogavar: 'javelin'
    });
    function fac() { try { return factions.player; } catch (e) { return null; } }
    const has = k => { const f = fac(); return !!(f && f.upgrades && f.upgrades[k]); };
    function militiaTier() { return has('champion') ? 4 : has('two_handed_swordsman') ? 3 : has('long_swordsman') ? 2 : has('man_at_arms') ? 1 : 0; }
    function spearTier() { return has('halberdier') ? 2 : has('pikeman') ? 1 : 0; }
    UT.tier = k => k === 'militia' ? militiaTier() : (k === 'spearman' ? spearTier() : '');
    UT.kindOf = k => {
        if (k === 'militia') return ['capsword', 'shieldsword', 'helmsword', 'greatsword', 'champion'][militiaTier()];
        if (k === 'spearman') return ['spear', 'pikeman', 'halberd'][spearTier()];
        return M[k];
    };
    console.log('v29 icons ok');
})();
