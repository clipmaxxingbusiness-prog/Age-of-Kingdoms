
    // ------------------------------------------------------------------ the figure
    // s = spec, P = pose { mv, ph, bob, atk (-1 or 0..1), task, carry }
    const ease = k => k * k * (3 - 2 * k);
    function weaponClass(w) {
        if (['longbow', 'recurve', 'shortbow'].includes(w)) return 'bow';
        if (['musket', 'crossbow', 'chukonu'].includes(w)) return 'gun';
        if (['spear', 'dory', 'pike', 'bill', 'naginata', 'firelance', 'halberd', 'javelin', 'lance'].includes(w)) return 'pole';
        return 'melee';
    }
    function figure48(s, P, rider) {
        const sk = s.sk, T = s.torso || { type: 'cloth', col: '#8a6a44' }, hipY = -262, stance = s.stance || 30;
        const sw = P.mv ? Math.sin(P.ph) : 0, liftL = Math.max(0, sw) * 56, liftR = Math.max(0, -sw) * 56;   // v49: bigger steps
        const bobY = P.bob || 0, k = P.atk >= 0 ? P.atk : -1, atkS = k >= 0 ? Math.sin(k * 6.2832 - 1.57) * .5 + .5 : 0;   // 0..1 swing
        const wc = weaponClass(s.wpn);
        c.save();
        if (!rider) { c.fillStyle = 'rgba(0,0,0,0)'; }
        if (s.cloakBack) { const cc = s.cloakBack; curve([[-48, -410], [-92, -320], [-100, -120], [-84, -40], [-30, -60], [30, -60], [84, -40], [100, -120], [92, -320], [48, -410]], cc, { a: 20, b: -50 }); folds(0, -390, -60, 170, 6, .3); }
        if (s.quiver) { c.save(); c.translate(-60, -330); c.rotate(-.35); poly([[-14, 0], [14, 0], [12, 130], [-12, 130]], '#6a4423', { w: 2.5 }); for (let i = -1; i <= 1; i++) line([i * 7, 0], [i * 9 - 4, -50], 3, '#d9c27a'); c.restore(); }
        if (s.backBundle) { c.save(); c.translate(-62, -330 + bobY); c.rotate(-.2); const bc = s.backBundle; if (bc === 'wood') { for (let i = 0; i < 4; i++) limb([-12 + i * 9, 50], [-30 + i * 9, -70], 18, 16, i % 2 ? '#7a4a22' : '#946033'); } else { curve([[-50, -50], [48, -50], [58, 40], [-8, 70], [-58, 40]], bc === 'gold' ? '#e0b72a' : bc === 'stone' ? '#8b95a0' : '#c9a45a', { a: 24, b: -36 }); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-20, -30, 20, 8); } c.restore(); }
        // ---- legs
        if (!rider) {
            const L1 = [-stance * .8, hipY + bobY * .4], L2 = [-stance - 6 - sw * 9, -140 - liftL * .55 + bobY * .3], L3 = [-stance - 8 + sw * 6, -22 - liftL];
            const R1 = [stance * .8, hipY + bobY * .4], R2 = [stance + 8 - sw * 9, -140 - liftR * .55 + bobY * .3], R3 = [stance + 12 + sw * 6, -22 - liftR];
            const lcol = s.legs === 'bare' || s.legs === 'greaves' ? sk : s.legCol;
            for (const [A, B, C] of [[L1, L2, L3], [R1, R2, R3]]) { limb(A, B, 46, 34, lcol); limb(B, C, 34, 22, lcol); }
            if (s.legs === 'greaves') { const g = s.greave || '#c89a4a'; for (const [B, C] of [[L2, L3], [R2, R3]]) { limb([B[0], B[1] + 8], [C[0], C[1] - 10], 34, 24, g); ell(B[0], B[1], 19, 15, g, {}); } }
            if (s.legs === 'wraps') { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; for (const [a, b] of [[L2, L3], [R2, R3]]) for (let i = 0; i < 5; i++) { const t = .15 + i * .17, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; c.beginPath(); c.moveTo(x - 14, y - 3); c.lineTo(x + 14, y + 4); c.stroke(); } }
            for (const [a, dir] of [[L3, -1], [R3, 1]]) {
                curve([[a[0] - dir * 14, a[1] - 10], [a[0] + dir * 8, a[1] - 12], [a[0] + dir * 34, a[1] + 6], [a[0] + dir * 30, a[1] + 14], [a[0] - dir * 14, a[1] + 14]], s.sandal ? sk : s.boot, { a: 20, b: -30 });
                if (s.sandal) { c.strokeStyle = '#4a3018'; c.lineWidth = 2.5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(a[0] - dir * 6 + i * dir * 8, a[1] - 12); c.lineTo(a[0] - dir * 2 + i * dir * 8, a[1] + 8); c.stroke(); } }
            }
        } else {   // seated: just the near thigh and boot over the saddle flap
            limb([-20, hipY + 6], [34, -140], 46, 34, s.legs === 'bare' ? sk : s.legCol); limb([34, -140], [10, -40], 34, 24, s.legs === 'bare' ? sk : s.legCol);
            curve([[-6, -52], [18, -54], [44, -34], [40, -22], [-4, -22]], s.boot, { a: 20, b: -30 });
        }
        // ---- skirt / robe layer between legs and torso
        c.save(); c.translate(0, bobY * .5);
        if (s.long) {   // v49: the hem swings with the stride, and sits a little higher so the boots show
            const hem = rider ? -60 : -46, hl = rider ? hem : hem - liftL * .62, hr = rider ? hem : hem - liftR * .62, sx = rider ? 0 : sw * 7, xl = -s.long - 10 + sx, xr = s.long + 10 + sx, hm = rider ? hem : hem - Math.max(liftL, liftR) * .18 + 6;
            poly([[-46, -286], [46, -286], [xr, hr], [sx, hm], [xl, hl]], s.longCol || T.col, {}); folds(0, -280, hem, 90, 6, .22);
            if (s.longTrim) { poly([[xl, hl - 14], [sx, hm - 14], [xr, hr - 14], [xr, hr], [sx, hm], [xl, hl]], s.longTrim, {}); }
        }
        if (s.skirt === 'kilt') { poly([[-44, -284], [44, -284], [50, -190], [-50, -190]], s.skirtCol, {}); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2; for (let x = -38; x < 46; x += 14) { c.beginPath(); c.moveTo(x, -284); c.lineTo(x * 1.1, -190); c.stroke(); } c.fillStyle = s.skirtStripe || 'rgba(200,50,40,.7)'; for (let x = -34; x < 46; x += 22) c.fillRect(x, -284, 5, 94); }
        else if (s.skirt === 'fur') { poly([[-44, -284], [44, -284], [50, -196], [-50, -196]], '#6b4a2b', {}); c.fillStyle = '#8a6238'; for (let i = -46; i < 50; i += 10) { poly([[i, -202], [i + 9, -202], [i + 4, -176]], '#8a6238', { w: 1.5 }); } }
        else if (s.skirt === 'loin') { poly([[-34, -284], [34, -284], [26, -170], [0, -150], [-26, -170]], s.skirtCol, {}); c.fillStyle = '#e8d089'; c.fillRect(-34, -284, 68, 10); }
        else if (s.skirt === 'pteryges') { for (let i = -4; i <= 4; i++) poly([[i * 10 - 5, -278], [i * 10 + 5, -278], [i * 10 + 6, -224], [i * 10, -214], [i * 10 - 6, -224]], s.skirtCol, { w: 2 }); }
        // ---- torso
        const tcol = T.type === 'bare' ? sk : T.col;
        if (T.type === 'bare') poly([[-52, -414], [-36, -292], [-42, -250], [42, -250], [36, -292], [52, -414], [0, -426]], sk, {}); else poly([[-54, -414], [-36, -292], [-42, -250], [42, -250], [36, -292], [54, -414], [0, -426]], tcol, {});
        if (T.type === 'bare') { c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-24, -378); c.quadraticCurveTo(-8, -352, -12, -326); c.moveTo(24, -378); c.quadraticCurveTo(8, -352, 12, -326); c.moveTo(0, -396); c.lineTo(0, -290); c.stroke(); }
        if (T.type === 'muscle') { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-26, -380); c.quadraticCurveTo(-12, -350, -14, -320); c.moveTo(26, -380); c.quadraticCurveTo(12, -350, 14, -320); c.moveTo(0, -396); c.lineTo(0, -290); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.moveTo(-34, -340); c.quadraticCurveTo(0, -326, 34, -340); c.moveTo(-32, -312); c.quadraticCurveTo(0, -300, 32, -312); c.stroke(); }
        if (T.type === 'mail') { c.fillStyle = 'rgba(255,255,255,.16)'; for (let y = -410; y < -256; y += 8) for (let x = -44 + ((y / 8 | 0) % 2) * 4; x < 44; x += 8) c.fillRect(x, y, 2.6, 2.6); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 1.4; for (let y = -404; y < -256; y += 14) { c.beginPath(); c.moveTo(-46, y); c.lineTo(46, y); c.stroke(); } }
        if (T.type === 'segmentata') { for (let i = 0; i < 7; i++) { const y = -398 + i * 19, w = 44 - i * 1.6; poly([[-w - 3, y], [w + 3, y], [w + 1, y + 14], [-w - 1, y + 14]], sh(T.col, i % 2 ? -6 : 6), { w: 2 }); c.fillStyle = 'rgba(255,255,255,.32)'; c.fillRect(-w, y + 1, 2 * w, 2.4); } }
        if (T.type === 'lamellar') { c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.6; for (let y = -408; y < -262; y += 11) { c.beginPath(); c.moveTo(-46, y); c.lineTo(46, y); c.stroke(); for (let x = -42; x < 46; x += 11) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 11); c.stroke(); } } c.fillStyle = '#d4af37'; for (let x = -40; x < 44; x += 14) c.fillRect(x, -300, 3, 3); }
        if (T.type === 'gambeson') { c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 2; for (let x = -40; x < 44; x += 13) { c.beginPath(); c.moveTo(x, -408); c.lineTo(x * .8, -262); c.stroke(); } for (let y = -380; y < -270; y += 36) { c.beginPath(); c.moveTo(-46, y); c.lineTo(46, y); c.stroke(); } }
        if (T.type === 'cloth') folds(0, -400, -270, 80, 5, .2);
        if (s.surcoat) { poly([[-42, -410], [-38, -170], [-14, -150], [14, -150], [38, -170], [42, -410]], s.surcoat, {}); folds(0, -400, -160, 70, 4, .22); if (s.cross) { c.fillStyle = s.cross; c.fillRect(-5, -396, 10, 140); c.fillRect(-26, -362, 52, 10); } }
        if (s.sash) { poly([[-52, -408], [-36, -408], [46, -272], [30, -262]], s.sash, { w: 2 }); }
        if (s.belt !== false) { poly([[-42, -296], [42, -296], [43, -278], [-43, -278]], s.belt || '#3a2616', { w: 2.5 }); c.fillStyle = '#d9b24a'; c.fillRect(-7, -296, 14, 18); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-7, -296, 14, 18); }
        if (s.waistBand) { poly([[-42, -300], [42, -300], [44, -270], [-44, -270]], s.waistBand, { w: 2.5 }); }
        c.restore();
        // ---- neck
        limb([0, -420 + bobY * .5], [0, -446 + bobY * .5], 26, 24, sk);
        // ---- arms
        c.save(); c.translate(0, bobY * .5);
        const sl = [-54, -402], sr = [54, -402], sleeve = s.sleeve || null, armC = s.armCol || sk;
        const armSw = P.mv ? sw * 16 : 0;
        let el = [-84, -332], hl = [-88, -262 + armSw], er = [86, -336], hr = [100, -268 - armSw], wAng = .35, pull = 0;
        if (s.shield) { el = [-92, -350]; hl = [-90, -300]; }
        if (rider) { el = [-80, -340]; hl = [-70, -296]; er = [86, -350]; hr = [110, -318]; }
        if (wc === 'melee' && s.wpn) { hr = [104, -300]; er = [90, -340]; wAng = .3; if (k >= 0) { const a = ease(atkS); hr = [100 + 26 * a, -420 + 130 * a]; er = [90 + 10 * a, -390 + 60 * a]; wAng = -.9 + 1.9 * a; } }
        else if (wc === 'pole') { hr = [102, -300]; er = [92, -342]; wAng = .1; if (k >= 0) { const a = ease(atkS); hr = [102 + 50 * a, -306 - 20 * a]; er = [92 + 30 * a, -340]; wAng = .1 + .5 * a; } }
        if (rider && wc === 'pole') { hr = [104, -320]; er = [92, -346]; wAng = 1.52; if (k >= 0) { const a = ease(atkS); hr[0] += 16 * a; wAng = 1.52 - .1 * a; } }
        if (wc === 'bow') { hr = [134, -372]; er = [98, -352]; pull = k >= 0 ? 16 + 58 * atkS * (k < .7 ? 1 : 0.1) : 14; hl = [hr[0] - 18 - pull, hr[1]]; el = [(sl[0] + hl[0]) / 2 - 4, -338]; }
        if (wc === 'gun') { hr = [50, -322]; er = [86, -330]; hl = [138, -340]; el = [90, -300]; }
        // far (viewer-left) arm
        limb(sl, el, 32, 24, sleeve || armC); limb(el, hl, 24, 17, s.bracer || armC); if (!s.shield || wc === 'bow' || wc === 'gun') ell(hl[0], hl[1], 11, 12, sk, {});
        if (s.shield && wc !== 'bow' && wc !== 'gun') { ell(hl[0], hl[1], 11, 12, sk, {}); shield48(s.shield, hl, s.team, s.civ); }
        // weapon arm
        limb(sr, er, 32, 24, sleeve || armC); limb(er, hr, 24, 17, s.bracer || armC);
        if (s.wpn) {
            if (wc === 'bow') { bow48(s.wpn, hr, pull, 0); }
            else if (wc === 'gun') { bow48(s.wpn, [(hr[0] + 40), hr[1] - 10], P.atk >= 0 && atkS > .8 ? 0 : 1, -.08); }
            else weapon48(s.wpn, hr, wAng, {});
        }
        ell(hr[0], hr[1], 11, 12, sk, {});
        if (s.pauldron) { for (const sx of [-1, 1]) ell(sx * 56, -404, 25, 17, s.pauldron, { rot: sx * .3 }); }
        if (s.teamBand) { c.save(); poly([[-62, -388], [-40, -392], [-42, -360], [-66, -356]], s.team, { w: 2 }); c.restore(); }
        c.restore();
        // ---- head
        c.save(); c.translate(0, bobY * .6);
        const hy = -478;
        if (s.hairCol && !s.noHair) hair(0, hy, s.hairCol, { long: s.longHair });
        face(0, hy, sk, s.faceOpts || {});
        if (s.helm) helm48(s.helm, 0, hy, s.helmCol || s.team);
        c.restore();
        c.restore();
    }
    window.FIG48 = { figure48, wrapCtx };

    // ------------------------------------------------------------------ resolving a spec from the game's data
    const HERO = { columbus: 'admiral35', bartolome: 'captain35', ojeda: 'ojeda35' };
    const FALL = { body: '#8a8f96', cloth: 'half', helm: 'nasal', shield: null, wpn: 'sword' };
    function look(u, def, civ) {
        let L = null; const t = (u.tag33 && HERO[u.tag33]) || u.type;
        if (window.LOOK29 && !u.tag33) { try { L = LOOK29(u, civ); } catch (e) { } }
        if (!L) L = (typeof SOLDIER !== 'undefined' && SOLDIER[t]) || FALL;
        return L;
    }
    function hairOf(civ) { try { return HAIR24[civ] || '#4a2f1a'; } catch (e) { return '#4a2f1a'; } }
    function beardy(u, civ) { try { return BEARD24.has(civ) && (u.id % 3 !== 0 || civ === 'vikings' || civ === 'teutons'); } catch (e) { return false; } }
    function specSoldier(u, def, civ, team, Lover) {
        let L = Lover || look(u, def, civ); if (window.TIER48) L = window.TIER48(u, L, civ); const cul = window.CUL29 ? CUL29(civ) : 'west';
        const sk = fixHex(skin9(civ)), hairCol = fixHex(hairOf(civ));
        let helm = L.helm; if (window.MAPHELM29 && helm) helm = MAPHELM29(helm, civ);
        const body = L.body ? fixHex(L.body) : null, cloth = L.cloth || 'half';
        let tt = 'bare';
        if (body) {
            const sat = satur(body), lum = tone(body);
            if (cul === 'japan') tt = 'lamellar'; else if (cul === 'roman' && L.shield === 'scutum') tt = 'segmentata'; else if (cul === 'greek' && L.shield === 'hoplon') tt = 'muscle';
            else if (cloth === 'robe' || cloth === 'kilt') tt = 'cloth'; else if (sat < 34 && lum > 112) tt = 'mail'; else tt = (def.armor || 0) >= 2 ? 'gambeson' : 'cloth';
        }
        const s = { sk, hairCol, team, civ, wpn: L.wpn, shield: L.shield, helm, noHair: false, faceOpts: {} };
        s.torso = { type: tt, col: tt === 'muscle' ? '#c89a4a' : tt === 'segmentata' ? '#b9bfc6' : (body || sk) };
        if (tt === 'mail') s.torso.col = '#8f98a3';
        const bodyC = body || '#8a6a44';
        s.legCol = body ? mixc(sh(bodyC, -20), '#5a4630', .4) : sk; s.legs = body ? 'trousers' : 'bare'; s.boot = '#3a2616';
        if (cul === 'greek' && L.shield === 'hoplon') { s.legs = 'greaves'; s.sandal = true; s.greave = '#c89a4a'; s.pteryges = null; s.skirt = 'pteryges'; s.skirtCol = u.type === 'spearman' ? '#c9b27a' : sh(team, -10); }
        if (!body && cloth !== 'robe') { s.sandal = true; if (cul === 'africa' || cul === 'american' || cul === 'seasia') s.legs = 'bare'; }
        if (cul === 'steppe' || cul === 'turkic' || cul === 'persian' || cul === 'indic') { s.legs = 'trousers'; s.legCol = sh(body || '#6a5a3a', -30); s.boot = '#4a2c18'; }
        if (cul === 'japan') { s.legs = 'trousers'; s.legCol = '#2f3a5a'; s.sandal = false; s.boot = '#e8e0cc'; }
        if (cul === 'roman') { s.legs = 'bare'; s.sandal = true; s.skirt = 'pteryges'; s.skirtCol = '#a8302a'; }
        if (cul === 'punic' || cul === 'greek' && !s.skirt) { s.legs = body ? 'trousers' : 'bare'; }
        switch (cloth) {
            case 'tabard': s.surcoat = team; s.cross = (cul === 'west' || cul === 'iberia' || cul === 'italy') ? 'rgba(240,236,224,.85)' : null; break;
            case 'half': s.waistBand = mixc(team, '#3a2616', .15); s.teamBand = true; break;
            case 'cloak': s.cloakBack = team; s.teamBand = true; break;
            case 'robe': s.long = 62; s.longCol = body || team; s.longTrim = team; s.legs = 'trousers'; s.sash = team; s.boot = '#3a2616'; break;
            case 'loin': s.skirt = 'loin'; s.skirtCol = team; s.teamBand = true; break;
            case 'fur': s.skirt = 'fur'; s.waistBand = team; s.pauldron = '#6b4a2b'; break;
            case 'kilt': s.skirt = 'kilt'; s.skirtCol = '#2f6b3a'; s.sash = team; break;
        }
        if (def.isRanged && (s.wpn === 'longbow' || s.wpn === 'recurve' || s.wpn === 'crossbow')) s.quiver = (s.wpn !== 'crossbow');
        if (tt === 'lamellar' || tt === 'segmentata') s.pauldron = (tt === 'lamellar') ? '#7a2e2e' : null;
        if (beardy(u, civ) && !['greathelm', 'sallet', 'kabuto'].includes(helm)) s.faceOpts.beard = sh(hairCol, -6);
        else if (['turkic', 'persian', 'indic', 'steppe'].includes(cul)) s.faceOpts.stache = sh(hairCol, -10);
        if (['greathelm', 'sallet'].includes(helm)) s.noHair = true;
        if (helm === 'corinthian') s.faceOpts.hideMouth = false;
        s.helmCol = helm === 'attic' || helm === 'corinthian' || helm === 'crest' ? (cul === 'greek' ? team : '#b3231c') : helm === 'turban' ? mixc('#efe6cd', team, .12) : helm === 'headwrap' ? mixc('#d9c9a0', team, .1) : helm === 'band' || helm === 'plume' || helm === 'feather' ? team : helm === 'hood' ? mixc(bodyC, '#4a5a3a', .4) : helm === 'punic' ? team : null;
        if (u.type === 'archer' || u.type === 'skirmisher') s.sleeve = null;
        return s;
    }
    const VIL = (() => { try { return VIL24; } catch (e) { return null; } })();
    function specVillager(u, civ, team, ib) {
        const S = (window.CIV19 && CIV19[civ]) || { fam: 'gothic' }, P = (VIL && (VIL[S.fam] || VIL.gothic)) || ['#9b6b3d', '#5a4630', 'cap'];
        const sk = fixHex(skin9(civ)), hairCol = fixHex(hairOf(civ)), fem = ib === 2;
        const tun = [mixc(P[0], '#000000', .08), P[0], mixc(P[0], '#ffffff', .12)][ib];
        const s = { sk, hairCol, team, civ, shield: null, wpn: null, torso: { type: 'cloth', col: fixHex(tun) }, legCol: fixHex(P[1]), legs: 'trousers', boot: '#4a3320', sandal: false, faceOpts: {}, belt: '#4a3320', teamBand: true, sash: team };
        const longFam = ['dome', 'arab', 'persian', 'pagoda', 'japan', 'burma', 'indian', 'bengal'].includes(S.fam);
        if (longFam || fem) { s.long = fem ? 58 : 52; s.longCol = fem ? mixc(fixHex(P[0]), '#9a3a4a', .35) : fixHex(tun); s.longTrim = null; s.sash = fem ? null : team; if (fem) { s.faceOpts.female = true; s.torso.col = s.longCol; } }
        if (!fem && beardy(u, civ) && u.id % 4 !== 0) s.faceOpts.beard = sh(hairCol, -6);
        s.longHair = fem;
        const kind = P[2];
        s.helm = fem ? 'headwrap' : kind === 'cap' ? 'wool' : kind === 'wool' ? 'wool' : kind === 'fur' ? 'fur' : kind === 'broad' ? 'straw' : kind === 'turban' ? 'turban' : kind === 'cone' ? 'conehat' : kind === 'topknot' ? 'topknot' : kind === 'feather' ? 'band' : kind === 'wrap' ? 'headwrap' : 'wool';
        s.helmCol = fem ? '#e8e0cc' : kind === 'cap' ? '#8a4a1f' : team;
        return s;
    }
    function toolOf(task) { return task === 'wood' ? 'axe' : task === 'mine' ? 'pick' : task === 'farm' ? 'hoe' : task === 'build' ? 'hammer' : task === 'hunt' ? 'bow' : task === 'forage' ? 'basket' : ''; }
    function villagerArms(s, P) {
        // custom arm/tool drawing for villagers; returns true when it drew the arms itself
        return false;
    }
    function specMonk(u, civ, team) {
        const sk = fixHex(skin9(civ)), S = (window.CIV19 && CIV19[civ]) || { fam: 'gothic' };
        const robeC = ['dome', 'arab', 'persian'].includes(S.fam) ? '#e8e2cc' : ['pagoda', 'japan', 'burma'].includes(S.fam) ? '#c9741a' : '#d9ceb0';
        return { sk, hairCol: null, noHair: true, team, civ, shield: null, wpn: 'walkstick', torso: { type: 'cloth', col: robeC }, long: 60, longCol: robeC, longTrim: team, legs: 'trousers', legCol: robeC, boot: '#4a3320', sandal: true, sash: team, belt: false, waistBand: team, faceOpts: { beard: u.id % 2 ? '#d9d4c4' : null }, helm: 'hood', helmCol: robeC };
    }
    window.SPEC48 = { specSoldier, specVillager, specMonk, look };
