// v28.0 — unit icons are their signature tool / weapon (villager = pitchfork, knight = horse, ...)
(function () {
    if (!window.GLYPH28) return;
    const H = window.GLYPH28.H, { metal, outline, STEEL, GOLD, WOOD, RED, GREEN, BLUE, newIcon, finish, SZ } = H;
    const DARK = ['#6b7380', '#363c47', '#15181e'];
    const stick = (x, x0, y0, x1, y1, w, col) => { x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.lineCap = 'round'; x.lineWidth = w + 3; x.strokeStyle = 'rgba(18,10,4,0.95)'; x.stroke(); x.lineWidth = w; x.strokeStyle = metal(x, x0, y0, x1, y1, col || WOOD); x.stroke(); };

    function pitchfork(x) { x.save(); x.translate(56, 58); x.rotate(0.35);
        stick(x, 0, -14, 0, 50, 5.4, WOOD);
        x.beginPath(); x.moveTo(-17, -42); x.lineTo(-17, -14); x.quadraticCurveTo(-17, -6, 0, -6); x.quadraticCurveTo(17, -6, 17, -14); x.lineTo(17, -42); x.lineWidth = 9; x.strokeStyle = 'rgba(18,10,4,0.95)'; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke();
        x.lineWidth = 5; x.strokeStyle = metal(x, -17, -42, 17, -6, STEEL); x.stroke();
        x.beginPath(); x.moveTo(0, -42); x.lineTo(0, -8); x.lineWidth = 9; x.strokeStyle = 'rgba(18,10,4,0.95)'; x.stroke(); x.lineWidth = 5; x.strokeStyle = metal(x, -3, -42, 3, -8, STEEL); x.stroke();
        for (const px of [-17, 0, 17]) { x.beginPath(); x.moveTo(px - 4, -40); x.lineTo(px, -50); x.lineTo(px + 4, -40); x.closePath(); x.fillStyle = metal(x, px - 4, -50, px + 4, -40, STEEL); x.fill(); outline(x, 1.8); }
        x.restore(); }
    function spear(x, len) { x.save(); x.translate(56, 56); x.rotate(0.7); const L = len || 1; stick(x, 0, -34 * L + 10, 0, 50 * L, 4.8, WOOD);
        x.beginPath(); x.moveTo(0, -56 * L + 8); x.lineTo(8, -34 * L + 6); x.lineTo(0, -28 * L + 4); x.lineTo(-8, -34 * L + 6); x.closePath(); x.fillStyle = metal(x, -8, -50, 8, -28, STEEL); x.fill(); outline(x, 2.2);
        x.beginPath(); x.moveTo(0, -50 * L + 8); x.lineTo(0, -32 * L + 6); x.strokeStyle = 'rgba(70,84,100,.6)'; x.lineWidth = 1.2; x.stroke();
        x.fillStyle = metal(x, -4, 0, 4, 0, GOLD); x.fillRect(-4, -27 * L + 4, 8, 4); x.restore(); }
    function javelin(x) { x.save(); x.translate(56, 56); x.rotate(0.9); stick(x, 0, -40, 0, 46, 3.6, WOOD);
        x.beginPath(); x.moveTo(0, -52); x.lineTo(5, -38); x.lineTo(-5, -38); x.closePath(); x.fillStyle = metal(x, -5, -52, 5, -38, STEEL); x.fill(); outline(x, 1.8);
        for (const d of [-1, 1]) { x.beginPath(); x.moveTo(0, 40); x.lineTo(d * 9, 50); x.lineTo(d * 7, 36); x.closePath(); x.fillStyle = '#e8e2d0'; x.fill(); outline(x, 1.3); } x.restore(); }
    function crossbow(x) { x.save(); x.translate(56, 58);
        x.beginPath(); x.moveTo(-40, -14); x.quadraticCurveTo(0, -34, 40, -14); x.lineWidth = 9; x.strokeStyle = 'rgba(18,10,4,0.95)'; x.lineCap = 'round'; x.stroke(); x.lineWidth = 5; x.strokeStyle = metal(x, -40, -30, 40, -14, WOOD); x.stroke();
        x.beginPath(); x.moveTo(-40, -14); x.lineTo(0, 6); x.lineTo(40, -14); x.lineWidth = 1.6; x.strokeStyle = '#efe3c2'; x.stroke();
        x.fillStyle = metal(x, -5, -24, 5, 40, WOOD); x.beginPath(); x.moveTo(-5, -22); x.lineTo(5, -22); x.lineTo(5, 20); x.lineTo(12, 38); x.lineTo(-12, 38); x.lineTo(-5, 20); x.closePath(); x.fill(); outline(x, 2.4);
        x.beginPath(); x.moveTo(0, -30); x.lineTo(0, 22); x.lineWidth = 4.4; x.strokeStyle = 'rgba(18,10,4,.9)'; x.stroke(); x.lineWidth = 2.2; x.strokeStyle = '#b07a42'; x.stroke();
        x.beginPath(); x.moveTo(0, -42); x.lineTo(-5, -30); x.lineTo(5, -30); x.closePath(); x.fillStyle = metal(x, -5, -42, 5, -30, STEEL); x.fill(); outline(x, 1.6); x.restore(); }
    function camel(x) { x.save(); x.translate(54, 58);
        x.beginPath(); x.moveTo(-30, 44); x.bezierCurveTo(-34, 24, -28, 8, -20, -4); x.bezierCurveTo(-24, -14, -14, -24, -6, -16); x.bezierCurveTo(-2, -24, 4, -40, 12, -44); x.bezierCurveTo(20, -50, 30, -44, 36, -36); x.lineTo(42, -32); x.bezierCurveTo(44, -28, 40, -26, 34, -26); x.bezierCurveTo(28, -28, 22, -26, 18, -20); x.bezierCurveTo(14, -10, 10, 4, 6, 14); x.bezierCurveTo(2, 26, 6, 36, 8, 44); x.closePath();
        x.fillStyle = metal(x, -34, -50, 44, 44, ['#e6c08a', '#b98a4e', '#6c4a22']); x.fill(); outline(x, 2.6);
        x.beginPath(); x.arc(24, -38, 2.6, 0, 7); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.arc(25, -37.6, 1.3, 0, 7); x.fillStyle = '#111'; x.fill();
        x.beginPath(); x.moveTo(-26, 4); x.quadraticCurveTo(-14, -8, 0, 2); x.lineWidth = 3; x.strokeStyle = '#a02a20'; x.stroke(); x.restore(); }
    function elephant(x) { x.save(); x.translate(56, 58);
        x.beginPath(); x.moveTo(-30, -6); x.bezierCurveTo(-32, -34, -6, -42, 12, -34); x.bezierCurveTo(30, -30, 34, -6, 30, 8); x.bezierCurveTo(28, 20, 32, 30, 26, 40); x.bezierCurveTo(20, 46, 14, 40, 14, 30); x.bezierCurveTo(14, 20, 12, 14, 8, 14); x.bezierCurveTo(4, 24, 8, 36, 0, 44); x.bezierCurveTo(-8, 48, -14, 42, -12, 30); x.bezierCurveTo(-12, 18, -22, 14, -26, 4); x.closePath();
        x.fillStyle = metal(x, -34, -42, 34, 44, ['#c3cad4', '#8892a0', '#4a5360']); x.fill(); outline(x, 2.8);
        x.beginPath(); x.moveTo(-20, -4); x.bezierCurveTo(-34, 6, -30, 24, -34, 34); x.bezierCurveTo(-26, 34, -20, 28, -20, 18); x.lineWidth = 8; x.strokeStyle = 'rgba(18,10,4,.95)'; x.stroke(); x.lineWidth = 4.6; x.strokeStyle = '#98a2b0'; x.stroke();
        x.beginPath(); x.moveTo(-24, 6); x.quadraticCurveTo(-46, 14, -42, -4); x.lineWidth = 6; x.strokeStyle = 'rgba(18,10,4,.95)'; x.stroke(); x.lineWidth = 3.2; x.strokeStyle = '#fff6dc'; x.stroke();
        x.beginPath(); x.ellipse(2, -20, 12, 8, 0, 0, 7); x.fillStyle = 'rgba(160,42,32,.9)'; x.fill(); outline(x, 1.6); x.beginPath(); x.arc(-16, -14, 2.6, 0, 7); x.fillStyle = '#111'; x.fill(); x.restore(); }
    function wagon(x) { x.save(); x.translate(56, 58);
        x.fillStyle = metal(x, 0, -10, 0, 20, WOOD); x.beginPath(); x.moveTo(-40, -6); x.lineTo(40, -6); x.lineTo(34, 20); x.lineTo(-34, 20); x.closePath(); x.fill(); outline(x, 2.6);
        x.strokeStyle = 'rgba(40,22,8,.7)'; x.lineWidth = 1.5; for (let i = -28; i <= 28; i += 14) { x.beginPath(); x.moveTo(i, -5); x.lineTo(i * .88, 19); x.stroke(); }
        x.beginPath(); x.moveTo(-40, -6); x.lineTo(-34, -20); x.lineTo(34, -20); x.lineTo(40, -6); x.fillStyle = metal(x, 0, -20, 0, -6, ['#d9c9a3', '#b09a6a', '#7a6838']); x.fill(); outline(x, 2.4);
        for (const px of [-22, 22]) { x.beginPath(); x.arc(px, 26, 13, 0, 7); x.fillStyle = metal(x, px - 13, 13, px + 13, 39, WOOD); x.fill(); outline(x, 2.6); x.beginPath(); x.arc(px, 26, 3.6, 0, 7); x.fillStyle = '#d9b27a'; x.fill(); outline(x, 1.4); for (let a = 0; a < 6; a++) { x.beginPath(); x.moveTo(px, 26); x.lineTo(px + Math.cos(a * 1.047) * 12, 26 + Math.sin(a * 1.047) * 12); x.strokeStyle = 'rgba(40,22,8,.8)'; x.lineWidth = 1.4; x.stroke(); } }
        x.restore(); }
    function ram(x) { x.save(); x.translate(56, 58);
        x.beginPath(); x.moveTo(-36, -4); x.lineTo(-24, -26); x.lineTo(24, -26); x.lineTo(36, -4); x.lineTo(30, 6); x.lineTo(-30, 6); x.closePath(); x.fillStyle = metal(x, 0, -26, 0, 6, ['#b4854e', '#7e5428', '#43280f']); x.fill(); outline(x, 2.8);
        x.strokeStyle = 'rgba(30,16,6,.6)'; x.lineWidth = 1.4; for (let i = -18; i <= 18; i += 9) { x.beginPath(); x.moveTo(i, -25); x.lineTo(i, 5); x.stroke(); }
        x.fillStyle = metal(x, -44, 14, 44, 20, ['#8d5e2e', '#5a3a1a', '#2e1c0c']); x.fillRect(-46, 10, 74, 9); outline(x, 2.2); x.strokeRect(-46, 10, 74, 9);
        x.beginPath(); x.moveTo(28, 10); x.lineTo(40, 6); x.lineTo(48, 14.5); x.lineTo(40, 23); x.lineTo(28, 19); x.closePath(); x.fillStyle = metal(x, 28, 6, 48, 23, STEEL); x.fill(); outline(x, 2.4);
        for (const px of [-24, 18]) { x.beginPath(); x.arc(px, 28, 9, 0, 7); x.fillStyle = metal(x, px - 9, 19, px + 9, 37, WOOD); x.fill(); outline(x, 2.2); x.beginPath(); x.arc(px, 28, 2.6, 0, 7); x.fillStyle = '#d9b27a'; x.fill(); } x.restore(); }
    function catapult(x) { x.save(); x.translate(56, 60);
        x.fillStyle = metal(x, 0, 10, 0, 26, WOOD); x.beginPath(); x.rect(-36, 12, 72, 10); x.fill(); outline(x, 2.4);
        for (const px of [-24, 24]) { x.beginPath(); x.arc(px, 28, 10, 0, 7); x.fillStyle = metal(x, px - 10, 18, px + 10, 38, WOOD); x.fill(); outline(x, 2.4); x.beginPath(); x.arc(px, 28, 3, 0, 7); x.fillStyle = '#d9b27a'; x.fill(); }
        stick(x, -26, 12, -18, -22, 6, WOOD); stick(x, 26, 12, 18, -22, 6, WOOD); stick(x, -20, -20, 20, -20, 5, WOOD);
        stick(x, -2, 10, 30, -40, 5, WOOD);
        x.beginPath(); x.arc(32, -44, 9, 0, 7); x.fillStyle = metal(x, 26, -50, 38, -38, ['#8a97a8', '#4b5666', '#1f2631']); x.fill(); outline(x, 2.4);
        x.beginPath(); x.arc(30, -47, 2.6, 0, 7); x.fillStyle = 'rgba(255,255,255,.45)'; x.fill(); x.restore(); }
    function ballista(x) { x.save(); x.translate(56, 58);
        x.beginPath(); x.moveTo(-42, -16); x.quadraticCurveTo(-30, -36, -8, -18); x.moveTo(42, -16); x.quadraticCurveTo(30, -36, 8, -18); x.lineWidth = 9; x.strokeStyle = 'rgba(18,10,4,.95)'; x.lineCap = 'round'; x.stroke(); x.lineWidth = 5; x.strokeStyle = metal(x, -40, -30, 40, -16, WOOD); x.stroke();
        x.beginPath(); x.moveTo(-42, -16); x.lineTo(0, 4); x.lineTo(42, -16); x.lineWidth = 1.6; x.strokeStyle = '#efe3c2'; x.stroke();
        x.fillStyle = metal(x, 0, -20, 0, 30, WOOD); x.beginPath(); x.rect(-6, -20, 12, 50); x.fill(); outline(x, 2.4);
        x.beginPath(); x.moveTo(0, -50); x.lineTo(-6, -32); x.lineTo(6, -32); x.closePath(); x.fillStyle = metal(x, -6, -50, 6, -32, STEEL); x.fill(); outline(x, 1.8);
        x.beginPath(); x.moveTo(-18, 40); x.lineTo(0, 24); x.lineTo(18, 40); x.lineWidth = 7; x.strokeStyle = 'rgba(18,10,4,.95)'; x.stroke(); x.lineWidth = 4; x.strokeStyle = metal(x, -18, 24, 18, 40, WOOD); x.stroke(); x.restore(); }
    function trebuchet(x) { x.save(); x.translate(56, 60);
        stick(x, -34, 38, -6, -16, 5.4, WOOD); stick(x, 34, 38, 6, -16, 5.4, WOOD); stick(x, -40, 38, 40, 38, 6, WOOD); stick(x, -4, -16, 4, -16, 8, WOOD);
        stick(x, 0, -16, -30, 26, 4.4, WOOD); stick(x, 0, -16, 34, -46, 4.4, WOOD);
        x.beginPath(); x.rect(-42, 22, 20, 22); x.fillStyle = metal(x, -42, 22, -22, 44, ['#8a97a8', '#4b5666', '#1f2631']); x.fill(); outline(x, 2.4);
        x.beginPath(); x.arc(36, -46, 7, 0, 7); x.fillStyle = metal(x, 29, -53, 43, -39, ['#9aa6b6', '#586374', '#232a35']); x.fill(); outline(x, 2.2);
        x.beginPath(); x.arc(0, -16, 4, 0, 7); x.fillStyle = metal(x, -4, -20, 4, -12, GOLD); x.fill(); outline(x, 1.6); x.restore(); }
    function cannon(x) { x.save(); x.translate(56, 58); x.rotate(-0.22);
        x.beginPath(); x.moveTo(-34, -12); x.lineTo(26, -14); x.lineTo(40, -17); x.lineTo(40, 5); x.lineTo(26, 2); x.lineTo(-34, 10); x.bezierCurveTo(-42, 10, -42, -12, -34, -12); x.closePath();
        x.fillStyle = metal(x, 0, -17, 0, 10, ['#7a8696', '#3f4856', '#171b22']); x.fill(); outline(x, 2.8);
        for (const px of [-12, 10]) { x.beginPath(); x.rect(px, -14, 4, 22); x.fillStyle = metal(x, px, 0, px + 4, 0, GOLD); x.fill(); outline(x, 1.2); }
        x.beginPath(); x.ellipse(40, -6, 4, 11, 0, 0, 7); x.fillStyle = '#0c0e12'; x.fill(); outline(x, 2);
        x.beginPath(); x.arc(-36, -1, 5, 0, 7); x.fillStyle = metal(x, -41, -6, -31, 4, STEEL); x.fill(); outline(x, 1.6); x.restore();
        x.save(); x.translate(56, 58); x.beginPath(); x.arc(-6, 30, 17, 0, 7); x.fillStyle = metal(x, -23, 13, 11, 47, WOOD); x.fill(); outline(x, 2.8); x.beginPath(); x.arc(-6, 30, 4, 0, 7); x.fillStyle = '#d9b27a'; x.fill(); outline(x, 1.4);
        for (let a = 0; a < 8; a++) { x.beginPath(); x.moveTo(-6, 30); x.lineTo(-6 + Math.cos(a * .785) * 16, 30 + Math.sin(a * .785) * 16); x.strokeStyle = 'rgba(40,22,8,.8)'; x.lineWidth = 1.5; x.stroke(); } x.restore(); }
    function helm(x) { x.save(); x.translate(56, 58);
        x.beginPath(); x.moveTo(-26, 34); x.lineTo(-28, -14); x.bezierCurveTo(-28, -40, 28, -40, 28, -14); x.lineTo(26, 34); x.lineTo(14, 40); x.lineTo(-14, 40); x.closePath(); x.fillStyle = metal(x, -28, -40, 28, 40, STEEL); x.fill(); outline(x, 3);
        x.fillStyle = '#10131a'; x.fillRect(-20, -8, 40, 7); x.fillRect(-2.6, -8, 5.2, 36); outline(x, 1.2); x.strokeRect(-20, -8, 40, 7);
        x.fillStyle = '#10131a'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(-12 + i * 0 - 8, 14 + i * 9, 1.6, 0, 7); x.arc(12 + 8, 14 + i * 9, 1.6, 0, 7); x.fill(); }
        x.beginPath(); x.moveTo(-26, -20); x.bezierCurveTo(-14, -34, 14, -34, 26, -20); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 2; x.stroke();
        x.beginPath(); x.moveTo(0, -40); x.bezierCurveTo(-14, -56, 10, -60, 18, -50); x.bezierCurveTo(10, -46, 4, -44, 0, -40); x.closePath(); x.fillStyle = metal(x, 0, -58, 18, -40, RED); x.fill(); outline(x, 1.8); x.restore(); }
    function club(x) { x.save(); x.translate(56, 56); x.rotate(0.7);
        x.beginPath(); x.moveTo(-6, -46); x.lineTo(6, -46); x.lineTo(8, 22); x.lineTo(-8, 22); x.closePath(); x.fillStyle = metal(x, -8, 0, 8, 0, WOOD); x.fill(); outline(x, 2.6);
        for (let i = 0; i < 7; i++) for (const d of [-1, 1]) { x.beginPath(); x.moveTo(d * 7, -42 + i * 9); x.lineTo(d * 14, -39 + i * 9); x.lineTo(d * 7, -34 + i * 9); x.closePath(); x.fillStyle = metal(x, 0, -44, 14, -30, ['#4a4f58', '#1a1d22', '#05060a']); x.fill(); outline(x, 1.4); }
        x.fillStyle = metal(x, -4, 0, 4, 0, GOLD); x.fillRect(-5, 22, 10, 7); outline(x, 1.4); x.strokeRect(-5, 22, 10, 7); stick(x, 0, 29, 0, 46, 5, WOOD); x.restore(); }
    function katana(x) { x.save(); x.translate(56, 56); x.rotate(0.75);
        x.beginPath(); x.moveTo(-4, 40); x.bezierCurveTo(-8, 10, -2, -22, 10, -52); x.bezierCurveTo(12, -30, 8, 8, 4, 40); x.closePath(); x.fillStyle = metal(x, -6, 0, 12, 0, STEEL); x.fill(); outline(x, 2.2);
        x.beginPath(); x.moveTo(1, 38); x.bezierCurveTo(-1, 6, 4, -22, 9, -44); x.strokeStyle = 'rgba(80,96,116,.6)'; x.lineWidth = 1.2; x.stroke();
        x.beginPath(); x.ellipse(0, 42, 12, 4.6, 0, 0, 7); x.fillStyle = metal(x, -12, 40, 12, 44, GOLD); x.fill(); outline(x, 2); stick(x, 0, 44, 0, 62, 5.6, ['#2a2a34', '#14141a', '#050507']); x.restore(); }
    function dagger(x) { x.save(); x.translate(56, 56); x.rotate(0.6);
        x.beginPath(); x.moveTo(0, -50); x.bezierCurveTo(14, -34, 16, -8, 6, 14); x.lineTo(-6, 14); x.bezierCurveTo(-8, -10, -6, -34, 0, -50); x.closePath(); x.fillStyle = metal(x, -8, 0, 16, 0, STEEL); x.fill(); outline(x, 2.4);
        x.beginPath(); x.moveTo(-16, 14); x.lineTo(16, 14); x.lineTo(14, 21); x.lineTo(-14, 21); x.closePath(); x.fillStyle = metal(x, -16, 14, 16, 21, GOLD); x.fill(); outline(x, 2);
        stick(x, 0, 21, 0, 44, 6.4, WOOD); x.beginPath(); x.arc(0, 48, 6, 0, 7); x.fillStyle = metal(x, -6, 42, 6, 54, GOLD); x.fill(); outline(x, 2); x.restore(); }
    function staff(x) { x.save(); x.translate(56, 58); x.rotate(0.28); stick(x, 0, -30, 0, 52, 5, WOOD);
        x.beginPath(); x.arc(0, -34, 14, Math.PI * .1, Math.PI * 2.0 - Math.PI * .1); x.lineWidth = 9; x.strokeStyle = 'rgba(18,10,4,.95)'; x.stroke(); x.lineWidth = 5; x.strokeStyle = metal(x, -14, -48, 14, -20, GOLD); x.stroke();
        x.fillStyle = metal(x, -3, -52, 3, -22, GOLD); x.beginPath(); x.rect(-2.6, -48, 5.2, 28); x.rect(-9, -40, 18, 5.2); x.fill(); outline(x, 1.6); x.restore(); }
    function turtle(x) { x.save(); x.translate(56, 60);
        x.beginPath(); x.moveTo(-40, 14); x.bezierCurveTo(-40, -30, 40, -30, 40, 14); x.closePath(); x.fillStyle = metal(x, -40, -30, 40, 14, ['#7fa56a', '#486a3a', '#233a1c']); x.fill(); outline(x, 3);
        x.strokeStyle = 'rgba(20,40,16,.8)'; x.lineWidth = 2; for (const [a, b, c, d] of [[-20, -18, -22, 12], [0, -26, 0, 12], [20, -18, 22, 12], [-36, -4, 36, -4]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }
        for (let i = -34; i <= 34; i += 11) { x.beginPath(); x.moveTo(i, -6); x.lineTo(i + 3, -20); x.lineTo(i + 6, -6); x.closePath(); x.fillStyle = '#c8d0d8'; x.fill(); outline(x, 1); }
        x.beginPath(); x.ellipse(-46, 12, 8, 6, 0, 0, 7); x.fillStyle = '#7fa56a'; x.fill(); outline(x, 2); x.beginPath(); x.arc(-48, 10, 1.4, 0, 7); x.fillStyle = '#111'; x.fill();
        x.beginPath(); x.rect(-40, 14, 80, 8); x.fillStyle = metal(x, 0, 14, 0, 22, WOOD); x.fill(); outline(x, 2); x.restore(); }
    // reuse for a hanging fish
    function fish(x) { x.save(); x.translate(56, 56); x.rotate(-0.3);
        x.beginPath(); x.moveTo(-40, 0); x.bezierCurveTo(-26, -26, 14, -28, 30, -4); x.lineTo(46, -22); x.lineTo(42, 0); x.lineTo(46, 22); x.lineTo(30, 4); x.bezierCurveTo(14, 28, -26, 26, -40, 0); x.closePath(); x.fillStyle = metal(x, 0, -28, 0, 28, ['#cfe8ff', '#6fa8d8', '#2a5c8a']); x.fill(); outline(x, 2.8);
        x.strokeStyle = 'rgba(20,50,80,.5)'; x.lineWidth = 1.4; for (let i = -16; i <= 18; i += 9) { x.beginPath(); x.moveTo(i, -16); x.quadraticCurveTo(i + 6, 0, i, 16); x.stroke(); }
        x.beginPath(); x.arc(-26, -4, 3.6, 0, 7); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.arc(-25, -4, 1.8, 0, 7); x.fillStyle = '#111'; x.fill(); x.restore(); }
    function wingsH(x) { H.horse(x); }

    const G = {
        pitchfork, spear: x => spear(x, 1), pike: x => spear(x, 1.2), javelin, crossbow, camel, elephant, wagon, ram, catapult, ballista, trebuchet, cannon, helm, club, katana, dagger, staff, turtle, fish,
        sword: H.sword.bind ? (x => H.sword(x, 0.6, 1.0)) : null, axe: x => H.axe(x, 0.5), bow: H.bow, shield: x => H.shield(x, BLUE), horse: H.horse, gun: H.gun, bomb: H.bomb, ship: H.ship, flame: H.flame, feather: H.feather,
        firespear: x => { spear(x, 1); x.save(); x.translate(80, 26); x.scale(.5, .5); H.flame(x); x.restore(); },
        swords: x => { H.sword(x, .8, .92); H.sword(x, -.8, .92); },
        shipfire: x => { H.ship(x); x.save(); x.translate(26, -20); x.scale(.55, .55); H.flame(x); x.restore(); },
        shipcannon: x => { H.ship(x); x.save(); x.translate(18, 8); x.scale(.4, .4); cannon(x); x.restore(); },
        horselance: x => { x.save(); x.translate(8, 0); x.scale(1.0, 1.0); spear(x, 1.1); x.restore(); H.horse(x); },
        horsewing: x => { for (const d of [-1, 1]) { x.save(); x.translate(56, 40); x.scale(d * 1.0, 1.0); x.translate(-56, -40); x.translate(40, -6); x.rotate(-0.5); x.scale(.9, .9); H.feather(x); x.restore(); } H.horse(x); },
        horsesword: x => { x.save(); x.translate(12, 4); H.sword(x, 0.9, .95); x.restore(); H.horse(x); },
        horsebow: x => { H.horse(x); x.save(); x.translate(8, 14); x.scale(.5, .5); H.bow(x); x.restore(); },
        elephantbow: x => { elephant(x); },
    };
    const M = {
        villager: 'pitchfork', militia: 'sword', axeman: 'axe', paladin: 'horselance', archer: 'bow', skirmisher: 'javelin', longbowman: 'bow', ward_warden: 'shield', scout: 'horse', knight: 'horselance', cataphract: 'horselance', varangian: 'axe',
        priest: 'staff', jaguar: 'club', eagle_warrior: 'club', chukonu: 'crossbow', fire_lancer: 'firespear', janissary: 'gun', sipahi: 'horselance', mangudai: 'bow', war_elephant: 'elephant', berserk: 'axe', samurai: 'katana', mameluke: 'camel',
        woad_raider: 'sword', huskarl: 'shield', tarkan: 'horselance', teutonic_knight: 'helm', conquistador: 'gun', plumed_archer: 'bow', war_wagon: 'wagon', kamayuk: 'pike', imperial_camel: 'camel', huszar: 'horsesword', boyar: 'horselance',
        genoese_crossbowman: 'crossbow', organ_gun: 'cannon', shotelai: 'dagger', gbeto: 'javelin', camel_archer: 'camel', ballista_elephant: 'elephant', karambit_warrior: 'dagger', arambai: 'horsesword', rattan_archer: 'bow', kipchak: 'bow',
        leitis: 'horselance', keshik: 'horselance', coustillier: 'horselance', serjeant: 'shield', almogavar: 'javelin', winged_hussar: 'horsewing', hussite_wagon: 'wagon', urumi_swordsman: 'sword', ratha: 'wagon', spearman: 'spear', camel_rider: 'camel', cavalry_archer: 'horsebow',
        battering_ram: 'ram', mangonel: 'catapult', scorpion: 'ballista', trebuchet: 'trebuchet', bombard_cannon: 'cannon', hand_cannoneer: 'gun',
        fishing_ship: 'fish', transport_ship: 'ship', trade_cog: 'ship', galley: 'ship', fire_galley: 'shipfire', demo_raft: 'bomb', cannon_galleon: 'shipcannon', longboat: 'ship', turtle_ship: 'turtle', caravel: 'ship', thirisadai: 'ship', dromon: 'shipfire',
    };
    const THEME = k => { const d = UNIT_DEFS[k] || {}; return d.naval ? 'sea' : d.canGather ? 'eco' : d.isSiege ? 'tech' : d.isPriest ? 'holy' : 'mil'; };
    function icon(key, elite) {
        const g = G[kindOf(key)]; const o = newIcon(THEME(key), false);
        const sp = o.x.createRadialGradient(SZ * 0.5, SZ * 0.45, 2, SZ * 0.5, SZ * 0.5, SZ * 0.5); sp.addColorStop(0, 'rgba(255,245,210,0.38)'); sp.addColorStop(1, 'rgba(255,245,210,0)'); o.x.fillStyle = sp; o.x.fillRect(0, 0, SZ, SZ);
        o.x.save(); o.x.translate(56, 56); o.x.scale(0.88, 0.88); o.x.translate(-56, -56);
        o.x.shadowColor = 'rgba(0,0,0,0.55)'; o.x.shadowBlur = 5; o.x.shadowOffsetY = 3;
        try { g(o.x); } catch (e) { console.warn('icon28 tool', key, e); }
        o.x.restore();
        if (elite) { o.x.save(); o.x.translate(SZ - 24, 26); o.x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 6.5 : 15, a = i * Math.PI / 5 - Math.PI / 2; o.x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } o.x.closePath(); o.x.fillStyle = metal(o.x, -15, -15, 15, 15, GOLD); o.x.shadowColor = 'rgba(0,0,0,0.7)'; o.x.shadowBlur = 4; o.x.fill(); o.x.shadowBlur = 0; outline(o.x, 2); o.x.restore(); }
        return finish(o);
    }
    const kindOf = k => (window.UNITTOOL28.kindOf ? window.UNITTOOL28.kindOf(k) : M[k]);
    window.UNITTOOL28 = { has: k => !!(kindOf(k) && G[kindOf(k)]), icon, M, G };
})();
