// ======================================================================
// Beta 0.3.0 — one painted icon for every button.
//  * new painted glyphs (bell, compass, mug, formations, resources, religions ...) added to the existing glyph painter (GLYPH28)
//  * every plain-emoji command button becomes a framed painted tile; technologies get a glyph that fits what they do
//  * emoji written anywhere else in the interface (top bar, tooltips, toasts, menus) are shown as the same painted glyphs
//  * Tavern, Trade Post and the caravan get their painted portraits
// ======================================================================
(function () {
    'use strict';
    const G = window.GLYPH28, I = window.ICON28;
    if (!G || !I || !G.H) return;
    const { metal, outline, STEEL, GOLD, WOOD, RED, GREEN, BLUE } = G.H;
    const CREAM = ['#fffdf2', '#efe3c0', '#b9a46c'], AMBER = ['#ffe27a', '#e0a21c', '#8a5a0a'], DARK = ['#6b7380', '#262b34', '#08090c'], WHITE = ['#ffffff', '#e9eef4', '#aeb8c6'], PURPLE = ['#e0c4ff', '#8a52c8', '#3d1a66'], FISH = ['#e8f6ff', '#7fb4d8', '#2f6488'];
    const P = (x, f, cols, lw, a) => { x.beginPath(); f(x); x.fillStyle = metal(x, -44, -44, 44, 44, cols); x.fill(); outline(x, lw || 2.6); };
    const S = (x, f, cols, w) => { x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = w + 5.5; x.strokeStyle = 'rgba(18,10,4,.92)'; x.beginPath(); f(x); x.stroke(); x.lineWidth = w; x.strokeStyle = metal(x, -44, -44, 44, 44, cols); x.beginPath(); f(x); x.stroke(); };
    const W = (g, fn) => x => { x.save(); x.translate(56, 58); fn(x); x.restore(); };
    const shine = (x, f) => { x.save(); x.beginPath(); f(x); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3; x.lineCap = 'round'; x.stroke(); x.restore(); };
    const pawn = (x, px, py, s, cols) => { P(x, c => { c.arc(px, py - 9 * s, 5.6 * s, 0, 7); }, cols, 1.8); P(x, c => { c.moveTo(px - 7 * s, py + 9 * s); c.quadraticCurveTo(px - 8 * s, py - 4 * s, px, py - 4 * s); c.quadraticCurveTo(px + 8 * s, py - 4 * s, px + 7 * s, py + 9 * s); c.closePath(); }, cols, 1.8); };
    const arrowUp = (x, px, py, len, cols) => { S(x, c => { c.moveTo(px, py + len); c.lineTo(px, py); }, cols, 4); P(x, c => { c.moveTo(px - 9, py + 4); c.lineTo(px, py - 10); c.lineTo(px + 9, py + 4); c.closePath(); }, cols, 2); };

    const GL = {
        bell: W(0, x => { P(x, c => { c.moveTo(-36, 26); c.bezierCurveTo(-30, 21, -27, 10, -27, -4); c.bezierCurveTo(-27, -24, -14, -33, 0, -33); c.bezierCurveTo(14, -33, 27, -24, 27, -4); c.bezierCurveTo(27, 10, 30, 21, 36, 26); c.closePath(); }, GOLD, 3);
            P(x, c => c.arc(0, 32, 7.5, 0, 7), GOLD, 2.2); P(x, c => c.arc(0, -39, 5.5, 0, 7), GOLD, 2.2); shine(x, c => { c.moveTo(-17, 14); c.bezierCurveTo(-20, 4, -19, -14, -8, -22); }); }),
        bellOff: W(0, x => { x.globalAlpha = .75; P(x, c => { c.moveTo(-36, 26); c.bezierCurveTo(-30, 21, -27, 10, -27, -4); c.bezierCurveTo(-27, -24, -14, -33, 0, -33); c.bezierCurveTo(14, -33, 27, -24, 27, -4); c.bezierCurveTo(27, 10, 30, 21, 36, 26); c.closePath(); }, ['#cfc7ae', '#8f866c', '#4c4733'], 3);
            P(x, c => c.arc(0, 32, 7.5, 0, 7), ['#cfc7ae', '#8f866c', '#4c4733'], 2.2); x.globalAlpha = 1; S(x, c => { c.moveTo(-34, -34); c.lineTo(34, 38); }, RED, 6); }),
        compass: W(0, x => { P(x, c => c.arc(0, 0, 40, 0, 7), GOLD, 3); P(x, c => c.arc(0, 0, 31, 0, 7), CREAM, 2);
            P(x, c => { c.moveTo(0, -27); c.lineTo(8, 0); c.lineTo(0, 27); c.lineTo(-8, 0); c.closePath(); }, STEEL, 1.6);
            P(x, c => { c.moveTo(0, -27); c.lineTo(8, 0); c.lineTo(-8, 0); c.closePath(); }, RED, 1.6); P(x, c => c.arc(0, 0, 3.4, 0, 7), GOLD, 1.4);
            x.fillStyle = '#3a2208'; for (const [a, b] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { x.beginPath(); x.arc(a * 35, b * 35, 1.8, 0, 7); x.fill(); } }),
        hourglass: W(0, x => { P(x, c => { c.moveTo(-24, -34); c.lineTo(24, -34); c.lineTo(5, -2); c.lineTo(5, 2); c.lineTo(24, 34); c.lineTo(-24, 34); c.lineTo(-5, 2); c.lineTo(-5, -2); c.closePath(); }, ['#f4fbff', '#bfe0ee', '#6f9db4'], 2.6);
            P(x, c => { c.moveTo(-17, -26); c.lineTo(17, -26); c.lineTo(3, -4); c.lineTo(-3, -4); c.closePath(); }, GOLD, 1); P(x, c => { c.moveTo(-18, 30); c.lineTo(18, 30); c.lineTo(8, 14); c.lineTo(-8, 14); c.closePath(); }, GOLD, 1);
            for (const y of [-38, 38]) P(x, c => c.rect(-30, y - 5, 60, 10), WOOD, 2.2); }),
        mug: W(0, x => { S(x, c => { c.moveTo(24, -12); c.bezierCurveTo(46, -14, 46, 20, 22, 20); }, STEEL, 6);
            P(x, c => { c.moveTo(-28, -18); c.lineTo(26, -18); c.lineTo(22, 34); c.quadraticCurveTo(0, 40, -24, 34); c.closePath(); }, AMBER, 3);
            P(x, c => { c.arc(-18, -22, 10, 0, 7); c.moveTo(-6, -26); c.arc(0, -28, 12, 0, 7); c.moveTo(24, -22); c.arc(14, -22, 10, 0, 7); }, WHITE, 2.2);
            x.strokeStyle = 'rgba(120,70,10,.5)'; x.lineWidth = 2; for (const px of [-12, 0, 12]) { x.beginPath(); x.moveTo(px, -10); x.lineTo(px - 1, 26); x.stroke(); } }),
        fish: W(0, x => { P(x, c => { c.moveTo(-40, 0); c.quadraticCurveTo(-8, -34, 22, -4); c.lineTo(42, -22); c.lineTo(38, 0); c.lineTo(42, 22); c.lineTo(22, 4); c.quadraticCurveTo(-8, 34, -40, 0); c.closePath(); }, FISH, 3);
            x.fillStyle = '#12202e'; x.beginPath(); x.arc(-24, -4, 3.4, 0, 7); x.fill(); shine(x, c => { c.moveTo(-18, -12); c.quadraticCurveTo(0, -22, 14, -6); }); S(x, c => { c.moveTo(-6, -14); c.quadraticCurveTo(-1, 0, -6, 14); }, ['#fff', '#cfe4f2', '#8fb4cc'], 1.6); }),
        cycle: W(0, x => { for (const s of [1, -1]) { x.save(); x.rotate(s > 0 ? 0 : Math.PI); S(x, c => c.arc(0, 0, 26, -2.6, -0.2), GOLD, 7); P(x, c => { c.moveTo(24, -16); c.lineTo(38, -2); c.lineTo(12, 2); c.closePath(); }, GOLD, 2.2); x.restore(); } }),
        lock: W(0, x => { S(x, c => { c.moveTo(-17, -6); c.lineTo(-17, -20); c.arc(0, -20, 17, Math.PI, 0); c.lineTo(17, -6); }, STEEL, 6); P(x, c => { c.rect(-28, -8, 56, 46); }, GOLD, 3);
            x.fillStyle = '#2a1706'; x.beginPath(); x.arc(0, 11, 6, 0, 7); x.fill(); x.fillRect(-2.6, 12, 5.2, 14); }),
        unlock: W(0, x => { S(x, c => { c.moveTo(-17, -6); c.lineTo(-17, -22); c.arc(-34 + 17 + 17, -22, 17, Math.PI, 0); c.lineTo(17, -34); }, STEEL, 6); P(x, c => { c.rect(-28, -8, 56, 46); }, GOLD, 3); x.fillStyle = '#2a1706'; x.beginPath(); x.arc(0, 11, 6, 0, 7); x.fill(); x.fillRect(-2.6, 12, 5.2, 14); }),
        meat: x => I.glyphs.meat(x), rocks: x => I.glyphs.rocks(x), nuggets: x => I.glyphs.nuggets(x),
        speaker: W(0, x => { P(x, c => { c.moveTo(-36, -12); c.lineTo(-18, -12); c.lineTo(2, -30); c.lineTo(2, 30); c.lineTo(-18, 12); c.lineTo(-36, 12); c.closePath(); }, GOLD, 3); for (const r of [14, 26, 38]) S(x, c => c.arc(2, 0, r, -0.85, 0.85), STEEL, 4); }),
        speakerOff: W(0, x => { P(x, c => { c.moveTo(-36, -12); c.lineTo(-18, -12); c.lineTo(2, -30); c.lineTo(2, 30); c.lineTo(-18, 12); c.lineTo(-36, 12); c.closePath(); }, ['#cfc7ae', '#8f866c', '#4c4733'], 3); S(x, c => { c.moveTo(14, -16); c.lineTo(40, 16); c.moveTo(40, -16); c.lineTo(14, 16); }, RED, 6); }),
        pause: W(0, x => { P(x, c => c.rect(-26, -30, 18, 60), GOLD, 3); P(x, c => c.rect(8, -30, 18, 60), GOLD, 3); }),
        builder: W(0, x => { P(x, c => c.arc(0, -16, 15, 0, 7), ['#ffe0c0', '#e0a878', '#9a6a40'], 2.4); P(x, c => { c.moveTo(-30, -18); c.lineTo(30, -18); c.lineTo(18, -36); c.lineTo(-18, -36); c.closePath(); }, GOLD, 2.6);
            P(x, c => { c.moveTo(-32, 40); c.quadraticCurveTo(-34, 4, 0, 4); c.quadraticCurveTo(34, 4, 32, 40); c.closePath(); }, BLUE, 3); }),
        trash: W(0, x => { P(x, c => { c.moveTo(-26, -12); c.lineTo(26, -12); c.lineTo(21, 38); c.lineTo(-21, 38); c.closePath(); }, STEEL, 3); P(x, c => c.rect(-32, -24, 64, 10), STEEL, 2.6); P(x, c => c.rect(-9, -34, 18, 10), STEEL, 2.4);
            x.strokeStyle = 'rgba(40,50,64,.6)'; x.lineWidth = 3; for (const px of [-10, 0, 10]) { x.beginPath(); x.moveTo(px, -4); x.lineTo(px * .9, 30); x.stroke(); } }),
        warning: W(0, x => { P(x, c => { c.moveTo(0, -40); c.lineTo(42, 32); c.lineTo(-42, 32); c.closePath(); }, ['#fff3a0', '#f2c230', '#9a6a08'], 4); x.fillStyle = '#2a1706'; x.fillRect(-3.6, -16, 7.2, 28); x.beginPath(); x.arc(0, 21, 4.2, 0, 7); x.fill(); }),
        trophy: W(0, x => { for (const s of [-1, 1]) S(x, c => { c.moveTo(s * 24, -22); c.bezierCurveTo(s * 46, -22, s * 44, 6, s * 20, 8); }, GOLD, 5);
            P(x, c => { c.moveTo(-26, -34); c.lineTo(26, -34); c.bezierCurveTo(26, -4, 18, 10, 6, 12); c.lineTo(6, 24); c.lineTo(-6, 24); c.lineTo(-6, 12); c.bezierCurveTo(-18, 10, -26, -4, -26, -34); c.closePath(); }, GOLD, 3);
            P(x, c => c.rect(-20, 24, 40, 9), WOOD, 2.4); P(x, c => c.rect(-26, 33, 52, 8), GOLD, 2.4); shine(x, c => { c.moveTo(-17, -26); c.lineTo(-17, -10); }); }),
        pennant: W(0, x => { S(x, c => { c.moveTo(-26, 40); c.lineTo(-26, -38); }, WOOD, 5); P(x, c => { c.moveTo(-24, -36); c.bezierCurveTo(-6, -46, 10, -26, 36, -34); c.lineTo(28, -14); c.lineTo(36, 6); c.bezierCurveTo(10, 14, -6, -8, -24, 2); c.closePath(); }, RED, 3); }),
        skull: W(0, x => { P(x, c => { c.moveTo(-30, 4); c.bezierCurveTo(-36, -44, 36, -44, 30, 4); c.lineTo(20, 10); c.lineTo(20, 30); c.lineTo(-20, 30); c.lineTo(-20, 10); c.closePath(); }, CREAM, 3);
            x.fillStyle = '#1b1208'; for (const px of [-12, 12]) { x.beginPath(); x.arc(px, -6, 8, 0, 7); x.fill(); } x.beginPath(); x.moveTo(0, 4); x.lineTo(-5, 15); x.lineTo(5, 15); x.closePath(); x.fill(); x.lineWidth = 2; x.strokeStyle = '#1b1208'; for (const px of [-8, 0, 8]) { x.beginPath(); x.moveTo(px, 20); x.lineTo(px, 30); x.stroke(); } }),
        heart: W(0, x => { P(x, c => { c.moveTo(0, 36); c.bezierCurveTo(-52, 4, -40, -40, -14, -34); c.bezierCurveTo(-6, -32, 0, -26, 0, -20); c.bezierCurveTo(0, -26, 6, -32, 14, -34); c.bezierCurveTo(40, -40, 52, 4, 0, 36); c.closePath(); }, RED, 3); shine(x, c => { c.moveTo(-26, -14); c.quadraticCurveTo(-24, -24, -14, -25); }); }),
        helm: W(0, x => { P(x, c => { c.moveTo(-34, 28); c.lineTo(-34, -4); c.bezierCurveTo(-34, -40, 34, -40, 34, -4); c.lineTo(34, 28); c.lineTo(20, 28); c.lineTo(20, 8); c.lineTo(-20, 8); c.lineTo(-20, 28); c.closePath(); }, STEEL, 3);
            P(x, c => c.rect(-22, -8, 44, 8), DARK, 2); P(x, c => c.rect(-3, -34, 6, 42), STEEL, 2); shine(x, c => { c.moveTo(-26, -10); c.bezierCurveTo(-26, -28, -14, -34, -6, -35); }); }),
        arrows: W(0, x => { for (const px of [-22, 0, 22]) { S(x, c => { c.moveTo(px, 38); c.lineTo(px, -26); }, WOOD, 4); P(x, c => { c.moveTo(px - 8, -22); c.lineTo(px, -42); c.lineTo(px + 8, -22); c.closePath(); }, STEEL, 2); P(x, c => { c.moveTo(px, 38); c.lineTo(px - 7, 44); c.lineTo(px - 7, 30); c.closePath(); }, RED, 1.6); } }),
        basket: W(0, x => { S(x, c => { c.moveTo(-26, -2); c.bezierCurveTo(-26, -46, 26, -46, 26, -2); }, WOOD, 5); P(x, c => { c.moveTo(-36, -2); c.lineTo(36, -2); c.lineTo(28, 36); c.lineTo(-28, 36); c.closePath(); }, ['#e6bb7a', '#b57d3a', '#6b4418'], 3);
            x.strokeStyle = 'rgba(70,40,10,.55)'; x.lineWidth = 2; for (let y = 8; y < 34; y += 9) { x.beginPath(); x.moveTo(-33, y); x.lineTo(33, y); x.stroke(); } }),
        tree: W(0, x => { P(x, c => c.rect(-6, 20, 12, 22), WOOD, 2.4); for (const [y, w] of [[10, 34], [-6, 28], [-22, 21]]) P(x, c => { c.moveTo(-w, y + 14); c.lineTo(0, y - 18); c.lineTo(w, y + 14); c.closePath(); }, GREEN, 2.6); }),
        berries: W(0, x => { S(x, c => { c.moveTo(0, 38); c.quadraticCurveTo(6, 10, 0, -4); }, GREEN, 4); for (const [a, b, r] of [[-14, -8, 12], [14, -8, 12], [0, 12, 12], [-26, 14, 10], [26, 14, 10]]) { P(x, c => c.arc(a, b, r, 0, 7), RED, 2.2); } }),
        eye: W(0, x => { P(x, c => { c.moveTo(-42, 0); c.quadraticCurveTo(0, -42, 42, 0); c.quadraticCurveTo(0, 42, -42, 0); c.closePath(); }, CREAM, 3); P(x, c => c.arc(0, 0, 15, 0, 7), BLUE, 2.4); x.fillStyle = '#10161f'; x.beginPath(); x.arc(0, 0, 7, 0, 7); x.fill(); }),
        orthodox: W(0, x => { P(x, c => { c.rect(-5, -44, 10, 88); c.rect(-12, -34, 24, 7); c.rect(-24, -14, 48, 8); }, GOLD, 3); S(x, c => { c.moveTo(-13, 26); c.lineTo(13, 16); }, GOLD, 5); }),
        dharma: W(0, x => { P(x, c => c.arc(0, 0, 38, 0, 7), GOLD, 3); P(x, c => c.arc(0, 0, 28, 0, 7), ['#5a3a10', '#3a2208', '#1b1004'], 2); for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * Math.PI / 4); S(x, c => { c.moveTo(0, 0); c.lineTo(0, -36); }, GOLD, 4); x.restore(); } P(x, c => c.arc(0, 0, 9, 0, 7), GOLD, 2.4); }),
        lotus: W(0, x => { for (const a of [-1.1, 1.1, -0.55, 0.55]) { x.save(); x.rotate(a); P(x, c => { c.moveTo(0, 26); c.bezierCurveTo(-20, 6, -14, -22, 0, -36); c.bezierCurveTo(14, -22, 20, 6, 0, 26); }, ['#ffe7f1', '#f2a0c0', '#b0486e'], 2.4); x.restore(); } P(x, c => { c.moveTo(0, 28); c.bezierCurveTo(-22, 8, -16, -26, 0, -42); c.bezierCurveTo(16, -26, 22, 8, 0, 28); }, ['#fff2f7', '#f7b4cd', '#c8567c'], 2.6); }),
        om: W(0, x => { S(x, c => { c.moveTo(-8, -24); c.bezierCurveTo(-34, -30, -38, 0, -14, 2); c.bezierCurveTo(10, 4, 14, 34, -10, 36); c.bezierCurveTo(-30, 38, -34, 22, -30, 14); }, GOLD, 8); S(x, c => { c.moveTo(-14, 2); c.bezierCurveTo(4, -6, 20, -6, 24, 8); c.bezierCurveTo(28, 22, 36, 18, 36, 8); }, GOLD, 8); P(x, c => c.arc(30, -28, 6, 0, 7), GOLD, 2); S(x, c => { c.moveTo(14, -32); c.quadraticCurveTo(26, -44, 40, -32); }, GOLD, 5); }),
        stag: W(0, x => { P(x, c => { c.moveTo(-26, 34); c.lineTo(-22, 0); c.lineTo(-8, -10); c.lineTo(4, -34); c.lineTo(14, -30); c.lineTo(12, -16); c.lineTo(26, -6); c.lineTo(22, 6); c.lineTo(10, 4); c.lineTo(14, 34); c.lineTo(6, 34); c.lineTo(0, 12); c.lineTo(-18, 34); c.closePath(); }, ['#d9a566', '#a9702e', '#5e3912'], 2.6); S(x, c => { c.moveTo(6, -32); c.lineTo(-4, -44); c.moveTo(12, -32); c.lineTo(22, -44); c.moveTo(-1, -40); c.lineTo(-10, -36); }, CREAM, 3); }),
        boar: W(0, x => { P(x, c => { c.moveTo(-36, 16); c.quadraticCurveTo(-38, -20, -4, -24); c.quadraticCurveTo(26, -28, 38, -4); c.lineTo(42, 8); c.lineTo(34, 12); c.lineTo(30, 28); c.lineTo(22, 28); c.lineTo(20, 16); c.lineTo(-18, 16); c.lineTo(-20, 28); c.lineTo(-28, 28); c.closePath(); }, ['#8a7a68', '#5a4a3a', '#2c2218'], 2.6); S(x, c => { c.moveTo(36, 6); c.lineTo(44, -4); }, CREAM, 3.4); }),
        stop: W(0, x => { P(x, c => { for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 40, Math.sin(a) * 40); } c.closePath(); }, RED, 3.2); P(x, c => c.rect(-22, -6, 44, 12), WHITE, 2); }),
        escort: W(0, x => { pawn(x, -16, 8, 1.15, BLUE); P(x, c => { c.moveTo(8, -16); c.lineTo(34, -16); c.lineTo(34, 8); c.quadraticCurveTo(21, 26, 8, 8); c.closePath(); }, GOLD, 2.6); }),
        // ---- formations: little soldiers in the shape of the formation
        fLine: W(0, x => { for (let i = -3; i <= 3; i++) pawn(x, i * 12.5, 4, .82, BLUE); arrowUp(x, 0, -40, 14, GOLD); }),
        fSquare: W(0, x => { for (let r = 0; r < 3; r++) for (let c2 = 0; c2 < 4; c2++) pawn(x, -27 + c2 * 18, -14 + r * 24, .72, BLUE); }),
        fCircle: W(0, x => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; pawn(x, Math.cos(a) * 30, Math.sin(a) * 28 + 5, .66, BLUE); } P(x, c => c.arc(0, 4, 9, 0, 7), GOLD, 2.2); }),
        fDouble: W(0, x => { for (let i = 0; i < 4; i++) { pawn(x, -13, -26 + i * 20, .6, BLUE); pawn(x, 13, -26 + i * 20, .6, BLUE); } arrowUp(x, 36, -22, 40, GOLD); }),
        fWedge: W(0, x => { const rows = [[0], [-12, 12], [-24, 0, 24], [-36, -12, 12, 36]]; rows.forEach((r, i) => r.forEach(px => pawn(x, px, -22 + i * 19, .62, BLUE))); }),
        fPhalanx: W(0, x => { for (let i = -2; i <= 2; i++) { S(x, c => { c.moveTo(i * 17, 40); c.lineTo(i * 17, -34); }, WOOD, 3.4); P(x, c => { c.moveTo(i * 17 - 5, -30); c.lineTo(i * 17, -44); c.lineTo(i * 17 + 5, -30); c.closePath(); }, STEEL, 1.8); } for (let i = -2; i <= 2; i++) P(x, c => { c.moveTo(i * 17 - 8, 10); c.lineTo(i * 17 + 8, 10); c.lineTo(i * 17 + 8, 24); c.quadraticCurveTo(i * 17, 34, i * 17 - 8, 24); c.closePath(); }, BLUE, 2); }),
        fShield: W(0, x => { for (let r = 0; r < 2; r++) for (let i = -2; i <= 2; i++) P(x, c => { c.moveTo(i * 16 - 8, r * 26 - 22); c.lineTo(i * 16 + 8, r * 26 - 22); c.lineTo(i * 16 + 8, r * 26 + 2); c.quadraticCurveTo(i * 16, r * 26 + 12, i * 16 - 8, r * 26 + 2); c.closePath(); }, r ? RED : BLUE, 2); }),
        fOpen: W(0, x => { for (const [px, py] of [[-32, -18], [0, -26], [32, -18], [-16, 10], [16, 10], [-36, 32], [0, 36], [36, 32]]) { x.save(); x.translate(px, py); x.scale(.55, .55); x.translate(-56 + 56, -58 + 58); GL.horse0(x, px); x.restore(); } }),
        fBattery: W(0, x => { for (const px of [-28, 0, 28]) { P(x, c => c.arc(px, 18, 11, 0, 7), WOOD, 2.2); P(x, c => { c.moveTo(px - 8, -26); c.lineTo(px + 8, -26); c.lineTo(px + 6, 16); c.lineTo(px - 6, 16); c.closePath(); }, DARK, 2.4); P(x, c => c.arc(px, -28, 7, 0, 7), STEEL, 1.6); } }),
        fScatter: W(0, x => { for (const [px, py] of [[-34, -26], [30, -30], [0, -2], [-30, 28], [34, 24]]) { P(x, c => c.arc(px, py + 8, 7, 0, 7), WOOD, 1.8); P(x, c => { c.moveTo(px - 5, py - 14); c.lineTo(px + 5, py - 14); c.lineTo(px + 4, py + 8); c.lineTo(px - 4, py + 8); c.closePath(); }, DARK, 2); } }),
        horse0: (x) => { x.save(); x.translate(-56, -58); G.GL.horse[0](x); x.restore(); }
    };

    // ---- register: key -> [painter, theme]
    const TH = { stop: 'mil', escort: 'unit', bell: 'holy', bellOff: 'tech', compass: 'tech', hourglass: 'tech', mug: 'eco', fish: 'sea', cycle: 'tech', lock: 'tech', unlock: 'tech', meat: 'eco', rocks: 'eco', nuggets: 'holy', speaker: 'tech', speakerOff: 'tech', pause: 'tech', builder: 'eco', trash: 'mil', warning: 'mil', trophy: 'holy', pennant: 'mil', skull: 'mil', heart: 'mil', helm: 'mil', arrows: 'mil', basket: 'eco', tree: 'eco', berries: 'eco', eye: 'tech', orthodox: 'holy', dharma: 'holy', lotus: 'holy', om: 'holy', stag: 'eco', boar: 'eco', fLine: 'unit', fSquare: 'unit', fCircle: 'unit', fDouble: 'unit', fWedge: 'unit', fPhalanx: 'unit', fShield: 'unit', fOpen: 'unit', fBattery: 'mil', fScatter: 'mil' };
    delete GL.horse0;
    GL.fOpen = W(0, x => { for (const [px, py] of [[-30, -16], [0, -24], [30, -16], [-16, 14], [16, 14], [-34, 34], [0, 38], [34, 34]]) { x.save(); x.translate(px, py); x.scale(.4, .4); x.translate(-56, -58); G.GL.horse[0](x); x.restore(); } });
    Object.keys(GL).forEach(k => { G.GL[k] = [GL[k], TH[k] || 'tech']; });

    // emoji -> glyph.  A few handles are private: they only name a formation / a pseudo-icon.
    const EM = {
        '🔔': 'bell', '🔕': 'bellOff', '🧭': 'compass', '⏳': 'hourglass', '⌛': 'hourglass', '🍺': 'mug', '🐟': 'fish', '🔄': 'cycle', '🔒': 'lock', '🔓': 'unlock',
        '🥩': 'meat', '🍖': 'meat', '🪨': 'rocks', '🪙': 'nuggets', '🔊': 'speaker', '🔇': 'speakerOff', '⏸': 'pause', '⏸️': 'pause', '👷': 'builder', '🧑': 'builder', '🗑️': 'trash',
        '⚠️': 'warning', '⚠': 'warning', '🏆': 'trophy', '🚩': 'pennant', '⚑': 'pennant', '🏴': 'pennant', '💀': 'skull', '☠️': 'skull', '❤️': 'heart', '🪖': 'helm', '🧺': 'basket',
        '🌲': 'tree', '🌴': 'tree', '🌿': 'tree', '🍒': 'berries', '🦌': 'stag', '🐗': 'boar', '👁️': 'eye', '☦️': 'orthodox', '☸️': 'dharma', '🕉️': 'om', '🪷': 'lotus', '🏕️': 'tent', '🏖️': 'anchor',
        '🛑': 'stop', '🤝': 'escort', '🕊️': 'feather',
        '📏': 'fLine', '🚶': 'fDouble', '⬛': 'fSquare', '⭕': 'fCircle', '🔺': 'fWedge', '🥢': 'fPhalanx', '🪟': 'fShield', '🎠': 'fOpen', '🎆': 'fBattery', '✴️': 'fScatter', '🏹🏹': 'arrows'
    };
    Object.keys(EM).forEach(k => { G.EMAP[k] = EM[k]; });
    Object.keys(G.EMAP).forEach(k => { const n = k.replace(/\uFE0F/g, ''); if (n !== k && !G.EMAP[n]) G.EMAP[n] = G.EMAP[k]; });
    window.ICON52 = { GL, EM };

    // ---- the plain-emoji -> painted tile for command buttons --------------------------------
    const tileCache = {};
    const tile = emoji => { let u = tileCache[emoji]; if (u === undefined) { try { u = G.glyphIcon(emoji); } catch (e) { u = ''; } tileCache[emoji] = u; } return u; };
    const norm = e => String(e || '').replace(/\uFE0F/g, '').trim();
    const painted = e => { const n = norm(e); return !!(n && Object.keys(G.EMAP).some(k => norm(k) === n)); };

    // technology -> glyph, from what it does
    const STATG = (st, who) => {
        const w = String(who || 'all');
        if (/^atk$|damage/.test(st)) return /ranged|archer|foot_archer|footarcher|cavalry_archer|gun|cannon/.test(w) ? '🏹' : /siege/.test(w) ? '💣' : /cavalry/.test(w) ? '🏇' : '⚔️';
        if (st === 'armor' || st === 'pierceArmor' || st === 'meleeArmor') return /cavalry/.test(w) ? '🐎' : /ranged|archer/.test(w) ? '🪖' : /building/.test(w) ? '🧱' : '🛡️';
        if (st === 'hp') return /building/.test(w) ? '🧱' : /villager/.test(w) ? '🧑' : '❤️';
        if (st === 'range') return '🎯'; if (st === 'rof') return '🏹🏹'; if (st === 'speed') return '🪶';
        if (st === 'trainSpeed') return '⏳'; if (st === 'cost') return '🪙'; if (st === 'buildSpeed') return '🔨'; if (/Wood/.test(st)) return '🪓'; if (/Gold|Stone/.test(st)) return '⛏️';
        if (/Farm|Forage/.test(st)) return '🌾'; if (/Hunt/.test(st)) return '🦌'; if (/gather/.test(st)) return '🧺'; if (st === 'sight' || st === 'los') return '👁️'; return '';
    };
    const techEmoji = (label, fallback) => {
        try {
            const base = String(label).replace(/ ✓$/, '');
            const k = Object.keys(RESEARCH_DEFS).find(q => RESEARCH_DEFS[q].name === base); if (!k) return fallback;
            const d = RESEARCH_DEFS[k], ef = d.effects || [];
            for (const e of ef) { const g = STATG(e.stat, e.who); if (g) return g; }
            if (/(crossbow|bow|arrow|fletch|ballist)/i.test(base)) return '🏹'; if (/(armor|mail|plate|barding)/i.test(base)) return '🛡️'; if (/(forg|sword|blade|weapon)/i.test(base)) return '⚔️';
            if (/(husbandry|horse|cavalry)/i.test(base)) return '🐎';
        } catch (e) { }
        return fallback;
    };
    const _cc = createCommandButton;
    createCommandButton = function (icon, label, sublabel, disabled, onClick, onHover) {
        try {
            if (typeof icon === 'string' && icon && icon.charAt(0) !== '<') {
                let em = icon.trim();
                if (norm(em) === '⚙') em = techEmoji(label, em);
                if (!painted(em) && /^[\u2600-\u27BF\u2B50\u{1F300}-\u{1FAFF}]/u.test(em)) { /* unknown emoji: keep */ }
                else if (painted(em)) { const u = tile(em); if (u) icon = `<img class="ic28" src="${u}" alt="">`; }
            }
        } catch (e) { }
        const b = _cc(icon, label, sublabel, disabled, onClick, onHover);
        try { const ls = b.firstElementChild; if (ls && typeof icon === 'string' && icon.indexOf('<img') === 0 && !ls.querySelector('img')) ls.innerHTML = icon; } catch (e) { }
        return b;
    };

    // ---- Tavern / Trade Post / caravan: painted portraits like every other building -------------
    try {
        ['tavern', 'trade_post', 'tradepost'].forEach(k => { if (BUILDING_DEFS[k] && window.__hook28) window.__hook28(BUILDING_DEFS[k], 'bld', k); });
        ['caravan'].forEach(k => { if (UNIT_DEFS[k] && window.__hook28) window.__hook28(UNIT_DEFS[k], 'unit', k); });
    } catch (e) { console.warn('hook52', e); }

    // ---- painted glyphs instead of emoji anywhere else in the interface ---------------------------
    const bareCache = {};
    function bare(emoji) {
        const n = norm(emoji); let u = bareCache[n]; if (u !== undefined) return u;
        u = ''; try {
            const key = Object.keys(G.EMAP).find(k => norm(k) === n), g = key && G.GL[G.EMAP[key]];
            if (g) { const c = I.mk(96), x = c.getContext('2d'); x.save(); x.scale(96 / 112, 96 / 112); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 4; x.shadowOffsetY = 2; g[0](x); x.restore(); u = c.toDataURL('image/png'); }
        } catch (e) { }
        return bareCache[n] = u;
    }
    const css = document.createElement('style');
    css.textContent = '.e52{display:inline-block;width:1.18em;height:1.18em;vertical-align:-.22em;overflow:hidden;white-space:nowrap;text-indent:-9999px;background-repeat:no-repeat;background-position:center;background-size:contain;margin:0 .06em}';
    document.head.appendChild(css);
    const keys = Object.keys(G.EMAP).sort((a, b) => b.length - a.length);
    const RE = new RegExp('(' + keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'g');
    const SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION|SELECT|TITLE|CANVAS|SVG|NOSCRIPT)$/;
    function fix(node) {
        if (node.nodeType === 3) {
            const t = node.nodeValue, p = node.parentNode; if (!p || !t || !RE.test(t)) { RE.lastIndex = 0; return; } RE.lastIndex = 0;
            if (SKIP.test(p.nodeName) || (p.classList && p.classList.contains('e52')) || (p.closest && p.closest('svg,canvas,select,.noe52'))) return;
            const frag = document.createDocumentFragment(); let last = 0, m, any = false;
            while ((m = RE.exec(t))) { const u = bare(m[0]); if (!u) continue; any = true; if (m.index > last) frag.appendChild(document.createTextNode(t.slice(last, m.index))); const s = document.createElement('span'); s.className = 'e52'; s.textContent = m[0]; s.style.backgroundImage = `url(${u})`; frag.appendChild(s); last = m.index + m[0].length; }
            RE.lastIndex = 0; if (!any) return; if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last))); p.replaceChild(frag, node);
        } else if (node.nodeType === 1 && !SKIP.test(node.nodeName) && !(node.classList && node.classList.contains('e52'))) {
            const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null); const list = []; let n; while ((n = w.nextNode())) list.push(n); list.forEach(fix);
        }
    }
    let pending = new Set(), sched = false;
    const run = () => { sched = false; const arr = [...pending]; pending = new Set(); arr.forEach(n => { try { if (n.isConnected) fix(n); } catch (e) { } }); };
    const mo = new MutationObserver(ms => {
        for (const m of ms) { if (m.type === 'childList') m.addedNodes.forEach(n => pending.add(n)); else if (m.type === 'characterData') pending.add(m.target); }
        if (!sched && pending.size) { sched = true; (window.requestAnimationFrame || setTimeout)(run); }
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    window.ICON52.fix = fix; window.ICON52.bare = bare;
    setTimeout(() => { try { fix(document.body); } catch (e) { } }, 600);
})();
