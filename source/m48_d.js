
    // ------------------------------------------------------------------ siege engines and war elephants in the same sketch style
    const DS = scaleD({ W: 320, H: 280, PX: 3.0, OX: 160, OY: 204 });           // siege
    const DE = scaleD({ W: 360, H: 340, PX: 2.8, OX: 180, OY: 262 });           // elephants
    const WOOD = '#9a7040', WOOD_D = '#5a3d20', WOOD_L = '#c09860', IRON = '#6c7680', IRON_L = '#a8b2bc', ROPE = '#c8b27a';
    const rr = (g, x, y, w, h, f, grain) => {
        g.fillStyle = f; g.fillRect(x, y, w, h);
        if (grain) { g.strokeStyle = 'rgba(40,24,10,.32)'; g.lineWidth = 0.35; for (let i = 1; i < (grain === true ? 3 : grain); i++) { g.beginPath(); g.moveTo(x + 0.4, y + h * i / (grain === true ? 3 : grain)); g.lineTo(x + w - 0.4, y + h * i / (grain === true ? 3 : grain)); g.stroke(); } }
        g.fillStyle = 'rgba(255,240,200,.16)'; g.fillRect(x, y, w, Math.min(1, h / 3)); g.strokeStyle = 'rgba(20,12,6,.65)'; g.lineWidth = 0.5; g.strokeRect(x, y, w, h);
    };
    const beam = (g, x1, y1, x2, y2, w, f) => { g.lineCap = 'round'; g.strokeStyle = '#1c120a'; g.lineWidth = w + 1; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.strokeStyle = f || WOOD; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.strokeStyle = 'rgba(255,240,200,.25)'; g.lineWidth = w * 0.28; g.beginPath(); g.moveTo(x1 - 0.3, y1 - 0.3); g.lineTo(x2 - 0.3, y2 - 0.3); g.stroke(); };
    const disc = (g, x, y, r, f, s) => { g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fillStyle = f; g.fill(); if (s) { g.strokeStyle = s; g.lineWidth = 0.55; g.stroke(); } };
    const poly2 = (g, pts, f, s, lw) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = f; g.fill(); if (s) { g.strokeStyle = s; g.lineWidth = lw || 0.6; g.stroke(); } };
    const wheel = (g, x, y, r, rot) => {
        disc(g, x, y, r, '#2c1c0e', '#120a04'); disc(g, x, y, r - 1.2, WOOD, 'rgba(0,0,0,.4)');
        g.strokeStyle = WOOD_D; g.lineWidth = 0.9; for (let k = 0; k < 4; k++) { const a = rot + k * Math.PI / 4; g.beginPath(); g.moveTo(x - Math.cos(a) * (r - 1.2), y - Math.sin(a) * (r - 1.2)); g.lineTo(x + Math.cos(a) * (r - 1.2), y + Math.sin(a) * (r - 1.2)); g.stroke(); }
        g.strokeStyle = IRON; g.lineWidth = 0.6; g.beginPath(); g.arc(x, y, r - 0.5, 0, 6.2832); g.stroke(); disc(g, x, y, 1.5, IRON, '#101418'); disc(g, x - 0.4, y - 0.4, 0.5, IRON_L);
    };
    const rock = (g, x, y, r) => { disc(g, x, y, r, '#8f8a80', '#2a2622'); disc(g, x - r * 0.3, y - r * 0.3, r * 0.4, '#b9b3a6'); };
    const banner = (g, x, y, w, h, col, wave) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + wave); g.lineTo(x + w * 0.85, y + h * 0.5 + wave); g.lineTo(x + w, y + h + wave); g.lineTo(x, y + h); g.closePath(); g.fill(); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 0.4; g.stroke(); };

    function crewFigure(g, u, civ, team, x, y, s, pose, hold) {
        const fk = { id: u.id + 11, type: 'militia', owner: u.owner };
        let spec; try { spec = specSoldier(fk, UNIT_DEFS.militia, civ, team); } catch (e) { return; }
        spec.shield = null; spec.wpn = hold || null; spec.quiver = false; spec.helm = spec.helm === 'greathelm' ? 'kettle' : spec.helm;
        const saved = c; c = wrapCtx(g);
        try { c.save(); c.translate(x, y + 10.6 * s / 0.074); c.scale(s, s); figure48(spec, pose || { mv: false, ph: 0, bob: 0, atk: -1 }, false); c.restore(); } finally { c = saved; }
    }

    function drawSiege48(g, type, team, civ, u, P) {
        const roll = P.roll, a = P.atk, att = a >= 0, th = att ? Math.sin(a * 6.2832) : 0;
        g.lineJoin = 'round';
        if (type === 'battering_ram') {
            const thrust = att ? Math.max(0, th) * 8 : 0, sw = att ? Math.sin(a * 6.2832) * 0.0 : 0;
            wheel(g, -16, 9, 5.4, roll); wheel(g, 15, 9, 5.4, roll);
            rr(g, -23, 4, 46, 5, WOOD_D, 2);
            // the log on chains
            beam(g, -19 + thrust, 1, 24 + thrust, 1.2, 6.4, '#7a5530'); disc(g, 25 + thrust, 1.2, 3.8, IRON, '#10141a'); poly2(g, [[27 + thrust, -2], [33 + thrust, 1.2], [27 + thrust, 4.4]], IRON_L, '#10141a');
            g.strokeStyle = IRON; g.lineWidth = 0.9; for (const x of [-9, 8]) { g.beginPath(); g.moveTo(x, -13); g.lineTo(x + thrust * 0.2, -1); g.stroke(); }
            // posts and the pitched roof
            beam(g, -20, 5, -16, -14, 2.6, WOOD_D); beam(g, 20, 5, 16, -14, 2.6, WOOD_D);
            poly2(g, [[-25, -11], [0, -25], [25, -11], [21, -8], [0, -19], [-21, -8]], '#8d6a3d', 'rgba(20,10,4,.8)', 0.7);
            for (let k = -20; k <= 20; k += 5) { g.strokeStyle = 'rgba(40,24,10,.4)'; g.lineWidth = 0.4; g.beginPath(); g.moveTo(k, -8 - Math.abs(k) * 0.12); g.lineTo(k * 0.9, -21 + Math.abs(k) * 0.2); g.stroke(); }
            g.fillStyle = team; g.fillRect(-14, -17, 28, 2.4); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 0.3; g.strokeRect(-14, -17, 28, 2.4);
            crewFigure(g, u, civ, team, -17, 5, 0.052, { mv: false, ph: 0, bob: 0, atk: att ? a : -1 }); crewFigure(g, u, civ, team, 15, 5, 0.052, { mv: false, ph: 0, bob: 0, atk: att ? (a + 0.5) % 1 : -1 });
        } else if (type === 'mangonel') {
            wheel(g, -15, 10, 5.2, roll); wheel(g, 14, 10, 5.2, roll);
            rr(g, -22, 3, 44, 6, '#7a5530', 3);
            beam(g, -10, 4, -3, -16, 3.2, WOOD_D); beam(g, 12, 4, 5, -16, 3.2, WOOD_D); beam(g, -6, -8, 9, -8, 1.8, WOOD_D);
            const ang = att ? -2.2 + Math.max(0, th) * 2.7 : -0.9;   // arm
            g.save(); g.translate(1, -15); g.rotate(ang);
            beam(g, -18, 0, 14, 0, 3, '#7a5530'); rr(g, -22, -3, 7, 6.5, '#5a3d20', 2);
            g.fillStyle = '#6a4a28'; g.beginPath(); g.moveTo(12, -2); g.lineTo(21, -4.5); g.lineTo(21, 4.5); g.lineTo(12, 2); g.closePath(); g.fill(); g.strokeStyle = '#120a04'; g.lineWidth = 0.55; g.stroke();
            if (!att || th < 0.2) rock(g, 17, 0, 3.4);
            g.restore();
            g.strokeStyle = ROPE; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-18, 2); g.lineTo(-4, -12); g.stroke(); disc(g, -19, 3, 2, WOOD_D, '#120a04');
            crewFigure(g, u, civ, team, -20, 4, 0.052, { mv: false, ph: 0, bob: 0, atk: att ? a : -1 });
        } else if (type === 'scorpion' || type === 'polybolos') {
            wheel(g, -9, 9, 4.6, roll); wheel(g, 11, 9, 4.6, roll);
            rr(g, -17, 3, 34, 5, '#7a5530', 2);
            beam(g, -14, 3, -4, -3, 2.6, WOOD_D); beam(g, 12, 3, 3, -3, 2.6, WOOD_D);
            const pull = att ? (1 - Math.abs(th)) * 5 : 0;
            g.strokeStyle = '#1c120a'; g.lineWidth = 4.2; g.beginPath(); g.moveTo(10, -14); g.quadraticCurveTo(19, -3, 10, 8); g.stroke(); g.strokeStyle = '#8a5f30'; g.lineWidth = 2.8; g.stroke();
            g.strokeStyle = '#efe6cc'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(10, -14); g.lineTo(1 - pull, -3); g.lineTo(10, 8); g.stroke();
            beam(g, -13, -3, 24, -3, 2.4, '#6a4a28'); poly2(g, [[24, -4.4], [31, -3], [24, -1.6]], IRON_L, '#10141a'); beam(g, 1 - pull, -3, 25, -3, 0.9, '#d8dde2');
            if (type === 'polybolos') rr(g, -8, -11, 12, 7, '#6a4a28', 2);
            crewFigure(g, u, civ, team, -11, 4, 0.05, { mv: false, ph: 0, bob: 0, atk: att ? a : -1 });
        } else if (type === 'trebuchet') {
            g.save(); g.scale(1.22, 1.22);
            wheel(g, -17, 9.5, 4.8, roll); wheel(g, 17, 9.5, 4.8, roll);
            rr(g, -27, 3, 54, 6, '#7a5530', 3);
            beam(g, -14, 4, 0, -27, 3.4, WOOD_D); beam(g, 14, 4, 0, -27, 3.4, WOOD_D); beam(g, -8, -10, 8, -10, 2, WOOD_D); beam(g, -11, -3, 11, -3, 1.8, WOOD_D);
            const ang = att ? -0.35 + Math.max(0, th) * 2.2 : -0.45;
            g.save(); g.translate(0, -26); g.rotate(ang);
            beam(g, -29, 0, 17, 0, 3.4, '#7a5530');
            rr(g, -37, -3, 12, 13, '#4a4540', 3); g.fillStyle = IRON; g.fillRect(-37, 0, 12, 1.2);
            g.strokeStyle = ROPE; g.lineWidth = 0.7; g.beginPath(); g.moveTo(17, 0); g.quadraticCurveTo(22, 8, 21, 14); g.stroke(); if (!att || th < 0.25) rock(g, 21, 15.5, 3.4);
            g.restore();
            g.restore();
            crewFigure(g, u, civ, team, -26, 4, 0.054, { mv: false, ph: 0, bob: 0, atk: att ? a : -1 }); crewFigure(g, u, civ, team, 24, 4, 0.054, { mv: false, ph: 0, bob: 0, atk: att ? (a + .5) % 1 : -1 });
        } else if (type === 'bombard_cannon') {
            const rec = att && th > 0.6 ? 4 : 0;
            wheel(g, -10, 10, 6, roll); wheel(g, 11, 10, 6, roll);
            rr(g, -21, 2, 42, 6, '#6a4a28', 3);
            g.save(); g.translate(-rec, 0);
            beam(g, -17, -1, 21, -4, 8, '#7a5a2a'); g.strokeStyle = '#d0a548'; g.lineWidth = 0.6; for (const x of [-9, 0, 9]) { g.beginPath(); g.moveTo(x, -9); g.lineTo(x + 0.8, 3); g.stroke(); }
            poly2(g, [[19, -9], [27, -10], [27, 3], [19, 4]], '#6a4a1c', '#1c120a', 0.7); g.fillStyle = '#10100f'; g.beginPath(); g.ellipse(27, -3.4, 1.8, 5, 0, 0, 6.28); g.fill();
            g.restore();
            if (att && th > 0.5) { disc(g, 33, -4, 4.8 + th * 2, 'rgba(255,214,110,.95)'); disc(g, 31, -4, 3, '#fff7d0'); disc(g, 38, -6, 5, 'rgba(210,210,210,.5)'); }
            crewFigure(g, u, civ, team, -17, 5, 0.052, { mv: false, ph: 0, bob: 0, atk: att ? a : -1 });
        } else if (type === 'hwacha') {
            wheel(g, -11, 10, 5.4, roll); wheel(g, 12, 10, 5.4, roll);
            rr(g, -21, 3, 42, 5, '#7a5530', 2);
            g.save(); g.translate(0, -8); g.rotate(-0.42);
            rr(g, -15, -11, 30, 19, '#a0794a', 3); g.fillStyle = team; g.fillRect(-15, -11, 30, 2.4);
            for (let r = 0; r < 4; r++) for (let q = 0; q < 7; q++) { disc(g, -12 + q * 4, -5.5 + r * 4, 1.45, '#1c120a'); if (att && th > 0.55 && (r + q) % 2 === 0) disc(g, -12 + q * 4 + 1.2, -5.5 + r * 4, 1.1, '#ffd36a'); }
            g.restore();
            if (att && th > 0.6) { disc(g, 16, -18, 5, 'rgba(215,215,215,.55)'); disc(g, 22, -23, 4, 'rgba(215,215,215,.4)'); }
            crewFigure(g, u, civ, team, -17, 5, 0.052, { mv: false, ph: 0, bob: 0, atk: att ? a : -1 });
        }
    }

    function drawElephant48(g, u, H, team, civ, P) {
        const t = u.type, ph = P.ph, mv = P.mv, att = P.atk >= 0, ath = att ? Math.sin(P.atk * 6.2832) : 0;
        const body = '#8e8e98', bodyD = '#6c6c78', bodyL = '#aeaeb8';
        const swing = k => mv ? Math.sin(ph + k) : 0;
        g.lineJoin = 'round'; g.lineCap = 'round';
        // far legs, body, near legs
        const leg = (x, k, far) => { const s = swing(k), lift = mv ? Math.max(0, s) * 3 : 0; rr(g, x + s * 3 - 4, -9 - lift, 8.5, 21, far ? bodyD : body, false); rr(g, x + s * 3 - 4.4, 9.5 - lift, 9.3, 3, '#cfc6b4', false); };
        leg(-19, 0, true); leg(12, Math.PI, true);
        g.beginPath(); g.ellipse(0, -17 + (mv ? Math.sin(ph * 2) * -0.8 : 0), 27, 17.5, 0, 0, 6.2832); const gr = g.createLinearGradient(0, -34, 0, 2); gr.addColorStop(0, bodyL); gr.addColorStop(1, bodyD); g.fillStyle = gr; g.fill(); g.strokeStyle = '#1c1c22'; g.lineWidth = 0.7; g.stroke();
        leg(-12, Math.PI, false); leg(19, 0, false);
        // tail
        g.strokeStyle = bodyD; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-26, -20); g.quadraticCurveTo(-31, -12 + Math.sin(P.t * 3) * 1.5, -29, -6); g.stroke();
        // head, ear, trunk, tusks
        const hx = 29, hy = -24 + (att ? ath * -1.5 : 0);
        g.beginPath(); g.ellipse(hx, hy, 12.5, 12, 0, 0, 6.2832); const g2 = g.createLinearGradient(hx - 10, hy - 12, hx + 10, hy + 12); g2.addColorStop(0, bodyL); g2.addColorStop(1, bodyD); g.fillStyle = g2; g.fill(); g.strokeStyle = '#1c1c22'; g.lineWidth = 0.7; g.stroke();
        const tr = att ? ath * 7 : (mv ? Math.sin(ph) * 1.5 : Math.sin(P.t * 1.6) * 1.2);
        g.strokeStyle = '#1c1c22'; g.lineWidth = 7.2; g.beginPath(); g.moveTo(hx + 7, hy + 2); g.quadraticCurveTo(hx + 17 + tr, hy + 8, hx + 14 + tr * 1.4, hy + 21 - (att ? ath * 6 : 0)); g.stroke();
        g.strokeStyle = body; g.lineWidth = 5.8; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(hx + 7, hy + 0.5); g.quadraticCurveTo(hx + 16 + tr, hy + 6, hx + 13 + tr * 1.4, hy + 19 - (att ? ath * 6 : 0)); g.stroke();
        for (const dy of [0, 4]) { g.strokeStyle = '#1c1812'; g.lineWidth = 3.1; g.beginPath(); g.moveTo(hx + 8, hy + 5 + dy * 0.4); g.quadraticCurveTo(hx + 20, hy + 10 + dy, hx + 24, hy + 3 + dy); g.stroke(); g.strokeStyle = '#f2e9cf'; g.lineWidth = 2; g.stroke(); }
        g.beginPath(); g.ellipse(hx - 8, hy - 3, 6.5, 9.5, 0.2, 0, 6.2832); g.fillStyle = bodyD; g.fill(); g.strokeStyle = '#1c1c22'; g.lineWidth = 0.7; g.stroke(); g.fillStyle = 'rgba(214,150,150,.35)'; g.beginPath(); g.ellipse(hx - 7.4, hy - 2, 3.4, 6, 0.2, 0, 6.2832); g.fill();
        disc(g, hx + 5, hy - 3.5, 1.3, '#0c0c0e'); disc(g, hx + 5.4, hy - 3.9, 0.4, '#fff');
        // war blanket
        poly2(g, [[-18, -31], [10, -33], [12, -14], [8, -6], [-14, -6], [-22, -14]], team, 'rgba(0,0,0,.7)', 0.6); g.fillStyle = '#d9b84a'; for (let k = -16; k <= 8; k += 4.5) { g.beginPath(); g.moveTo(k, -6); g.lineTo(k + 2.2, -2.5); g.lineTo(k + 4.4, -6); g.fill(); }
        g.strokeStyle = '#d9b84a'; g.lineWidth = 1; g.beginPath(); g.moveTo(-20, -14); g.lineTo(11, -14); g.stroke();
        // armour plate on the head for the big ones
        if (t !== 'carthaginian_elephant') { poly2(g, [[hx - 2, hy - 12], [hx + 9, hy - 8], [hx + 6, hy + 4], [hx - 3, hy - 1]], '#b9962e', '#241a08', 0.6); }
        // the platform
        const bx = -2, by = -34;
        if (t === 'carthaginian_elephant') {
            rr(g, bx - 8, by - 1.5, 16, 3.4, '#7a5530', false);
            crewFigure(g, u, civ, team, bx, by + 1.5, 0.062, { mv: false, ph: 0, bob: 0, atk: att ? P.atk : -1 }, 'javelin');
        } else {
            rr(g, bx - 14, by - 2, 28, 4, '#7a5530', 2); for (const x of [-13, -4.5, 4.5, 13]) beam(g, bx + x, by - 2, bx + x, by - 26, 1.4, WOOD_D);
            g.fillStyle = 'rgba(40,24,10,.9)'; g.fillRect(bx - 14, by - 7, 28, 0.9);
            rr(g, bx - 14, by - 8, 28, 6, '#8d6a3d', 2); g.fillStyle = team; g.fillRect(bx - 14, by - 8, 28, 1.6);
            if (t === 'ballista_elephant') {
                beam(g, bx - 8, by - 12, bx + 18, by - 15, 2.4, '#6a4a28'); g.strokeStyle = '#1c120a'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(bx + 11, by - 21); g.quadraticCurveTo(bx + 17, by - 14, bx + 11, by - 6); g.stroke(); g.strokeStyle = '#8a5f30'; g.lineWidth = 1.6; g.stroke();
                poly2(g, [[bx + 18, by - 16.4], [bx + 25, by - 15], [bx + 18, by - 13.6]], IRON_L, '#10141a');
                crewFigure(g, u, civ, team, bx - 5, by - 2, 0.06, { mv: false, ph: 0, bob: 0, atk: att ? P.atk : -1 });
            } else {
                banner(g, bx + 13, by - 40, 7, 9, team, Math.sin(P.t * 4) * 1.2); beam(g, bx + 13, by - 26, bx + 13, by - 42, 1, '#3a2514');
                crewFigure(g, u, civ, team, bx - 8, by - 2, 0.06, { mv: false, ph: 0, bob: 0, atk: att ? P.atk : -1 }, t === 'war_elephant' ? 'spear' : 'spear');
                crewFigure(g, u, civ, team, bx + 7, by - 2, 0.06, { mv: false, ph: 0, bob: 0, atk: att ? (P.atk + 0.4) % 1 : -1 }, 'spear');
            }
            poly2(g, [[bx - 16, by - 26], [bx + 16, by - 26], [bx + 11, by - 32], [bx - 11, by - 32]], team, 'rgba(0,0,0,.7)', 0.6);
        }
        // mahout on the neck
        crewFigure(g, u, civ, team, hx - 3, hy - 11, 0.052, { mv: false, ph: 0, bob: 0, atk: -1 }, 'walkstick');
    }

    // ---- wrappers: foot-class siege and mounted elephants use the new art
    const SIEGE48 = new Set(['battering_ram', 'mangonel', 'scorpion', 'polybolos', 'trebuchet', 'bombard_cannon', 'hwacha']);
    const _foot2 = drawFoot9;
    drawFoot9 = function (u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
        if (!SIEGE48.has(u.type)) return _foot2.apply(this, arguments);
        const team = fixHex(col), at = attacking || (u.state === 'attacking' && u.attackCooldown > 0);
        const wr = moving ? Math.round(((ph % 6.2832) + 6.2832) % 6.2832 / 6.2832 * 8) % 8 : 0, ak = at ? Math.floor(t * 7 + (u.id % 5)) % 8 : -1;
        const key = 'S|' + u.type + '|' + team + '|' + civ + '|' + wr + '|' + ak + '|' + (u.id % 3);
        const spr = cacheGet(key, () => {
            const cv = document.createElement('canvas'); cv.width = DS.W; cv.height = DS.H; const g = cv.getContext('2d'); g.setTransform(DS.PX * 1.3, 0, 0, DS.PX * 1.3, DS.OX, DS.OY - 2);
            drawSiege48(g, u.type, team, civ, u, { roll: wr * 0.785, atk: ak < 0 ? -1 : ak / 8, t: 0 });
            return finish(cv, DS, u.type + civ);
        });
        putSprite(spr, DS);
    };
    const _rider2 = drawRider9;
    drawRider9 = function (u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
        const H = HORSE[u.type];
        if (!H || H.mount !== 'elephant') return _rider2.apply(this, arguments);
        const team = fixHex(col), at = attacking || (u.state === 'attacking' && u.attackCooldown > 0);
        const gp = moving ? Math.round(((ph % 6.2832) + 6.2832) % 6.2832 / 6.2832 * 8) % 8 : 0, ak = at ? Math.floor(t * 7 + (u.id % 5)) % 8 : -1, ik = (!moving && !at) ? Math.floor(t * 1.2 + u.id) % 2 : 0;
        const key = 'E|' + u.type + '|' + team + '|' + civ + '|' + gp + '|' + ak + '|' + ik;
        const spr = cacheGet(key, () => {
            const cv = document.createElement('canvas'); cv.width = DE.W; cv.height = DE.H; const g = cv.getContext('2d'); g.setTransform(DE.PX * (H.size || 1) * 1.12, 0, 0, DE.PX * (H.size || 1) * 1.12, DE.OX, DE.OY);
            drawElephant48(g, u, H, team, civ, { mv: moving, ph: gp * 0.785, atk: ak < 0 ? -1 : ak / 8, t: ik * 1.5 });
            return finish(cv, DE, u.type + civ);
        });
        putSprite(spr, DE);
    };
