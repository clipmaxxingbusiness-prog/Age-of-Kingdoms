
    // ------------------------------------------------------------------ baking
    const SPR48 = new Map();
    // v49: on small computers (Chromebooks, phones, 4 GB or less) the sprites are baked smaller, so a long game cannot run the graphics memory out
    const Q48 = (() => { try { const q = localStorage.getItem('aok49_q'); if (q === 'high') return 1; if (q === 'low') return 0.62; } catch (e) { } const ua = navigator.userAgent || ''; return ((navigator.deviceMemory || 8) <= 4 || /CrOS|Android|Mobile|iPhone|iPad/.test(ua) || (navigator.hardwareConcurrency || 8) <= 4) ? 0.62 : 1; })();
    window.Q48 = Q48;
    const scaleD = D => { D.W = Math.round(D.W * Q48); D.H = Math.round(D.H * Q48); D.PX *= Q48; D.OX *= Q48; D.OY *= Q48; return D; };
    const DF = scaleD({ W: 208, H: 232, PX: 3.1, OX: 104, OY: 178, S: 0.074, FY: 10.6 });
    const DR = scaleD({ W: 336, H: 300, PX: 2.9, OX: 150, OY: 222, S: 0.088 });
    const SPR_CAP = Q48 < 1 ? 360 : 700;
    function rngS(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
    function hashS(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]];
    function finish(cv, D, seedKey) {
        const W = D.W, H = D.H, out = document.createElement('canvas'); out.width = W; out.height = H; const o = out.getContext('2d');
        const ow = 0.5 * D.PX;
        for (const [dx, dy] of DIRS) o.drawImage(cv, dx * ow, dy * ow);
        o.globalCompositeOperation = 'source-in'; o.fillStyle = 'rgba(16,10,6,0.92)'; o.fillRect(0, 0, W, H);
        o.globalCompositeOperation = 'source-over'; o.drawImage(cv, 0, 0);
        o.globalCompositeOperation = 'source-atop';
        let g = o.createLinearGradient(0, D.OY - 44 * D.PX, 0, D.OY + 12 * D.PX); g.addColorStop(0, 'rgba(255,240,205,0.20)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(24,14,44,0.30)');
        o.fillStyle = g; o.fillRect(0, 0, W, H);
        g = o.createLinearGradient(D.OX - 24 * D.PX, 0, D.OX + 24 * D.PX, 0); g.addColorStop(0, 'rgba(255,250,225,0.12)'); g.addColorStop(.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,40,0.16)');
        o.fillStyle = g; o.fillRect(0, 0, W, H);
        const rnd = rngS(hashS(seedKey));
        for (let i = 0; i < 140; i++) { const x = D.OX + (rnd() - .5) * 44 * D.PX, y = D.OY + (rnd() * 48 - 38) * D.PX, r = (.3 + rnd() * .6) * D.PX; o.fillStyle = rnd() < .5 ? 'rgba(20,12,6,0.14)' : 'rgba(255,245,220,0.12)'; o.fillRect(x, y, r, r); }
        const e = document.createElement('canvas'); e.width = W; e.height = H; const ec = e.getContext('2d');
        ec.drawImage(cv, 0, 0); ec.globalCompositeOperation = 'destination-out'; ec.drawImage(cv, 1.1 * D.PX * .5, 1.1 * D.PX * .5); ec.globalCompositeOperation = 'source-in'; ec.fillStyle = 'rgba(255,246,222,0.5)'; ec.fillRect(0, 0, W, H);
        o.drawImage(e, 0, 0);
        const s2 = document.createElement('canvas'); s2.width = W; s2.height = H; const sc = s2.getContext('2d');
        sc.drawImage(cv, 0, 0); sc.globalCompositeOperation = 'destination-out'; sc.drawImage(cv, -1.1 * D.PX * .5, -1.1 * D.PX * .5); sc.globalCompositeOperation = 'source-in'; sc.fillStyle = 'rgba(10,6,30,0.34)'; sc.fillRect(0, 0, W, H);
        o.drawImage(s2, 0, 0); o.globalCompositeOperation = 'source-over';
        e.width = e.height = 0; s2.width = s2.height = 0; cv.width = cv.height = 0;   // v49: give the graphics memory back right away
        return out;
    }
    function mk(D) { const cv = document.createElement('canvas'); cv.width = D.W; cv.height = D.H; const g = cv.getContext('2d'); g.setTransform(D.PX, 0, 0, D.PX, D.OX, D.OY); return [cv, g]; }
    function sig(s) { return [s.helm, s.helmCol, s.shield, s.wpn, s.torso && s.torso.type, s.torso && s.torso.col, s.legCol, s.legs, s.long, s.skirt, s.skirtCol, s.faceOpts && s.faceOpts.beard, s.faceOpts && s.faceOpts.female, s.surcoat, s.cross, s.cloakBack, s.sash, s.quiver, s.backBundle, s.pauldron, s.waistBand, s.sk].join('|'); }
    function putSprite(spr, D) { if (!spr.width) return; ctx.imageSmoothingEnabled = true; ctx.drawImage(spr, -D.OX / D.PX, -D.OY / D.PX, D.W / D.PX, D.H / D.PX); }
    function cacheGet(key, make) {
        let s = SPR48.get(key); if (s && s.width) { SPR48.delete(key); SPR48.set(key, s); return s; }   // (re-inserted = most recently used)
        s = make();
        if (SPR48.size > SPR_CAP) { let n = SPR48.size - Math.round(SPR_CAP * 0.8); for (const [k, v] of SPR48) { if (n-- <= 0) break; try { v.width = v.height = 0; } catch (e) { } SPR48.delete(k); } }   // v49: drop the oldest 140 and free their memory
        SPR48.set(key, s); return s;
    }
    window.SPR48 = SPR48;

    function poseOf(moving, attacking, working, ph, t, ib) {
        const P = { mv: false, ph: 0, bob: 0, atk: -1 };
        let fk;
        if (moving) { const pk = Math.round(((ph % 6.2832) + 6.2832) % 6.2832 / 6.2832 * 8) % 8; P.mv = true; P.ph = pk * 6.2832 / 8; P.bob = -Math.abs(Math.sin(P.ph)) * 15; fk = 'm' + pk; }
        else if (attacking || working) { const tk = Math.floor(t * 9 + ib * 3) % 8; P.atk = tk / 8; P.bob = 0; fk = 'a' + tk; }
        else { const tk = Math.floor(t * 1.4 + ib) % 2; P.bob = tk ? -4 : 0; fk = 'i' + tk; }
        return [P, fk];
    }
    const isNewFoot = (u, def) => !def.isSiege && !def.naval && (u.type === 'villager' || def.isPriest || (typeof SOLDIER !== 'undefined' && SOLDIER[(u.tag33 && HERO[u.tag33]) || u.type]));
    const GS = 1.3;   // legacy art (siege, elephants, wagons, ...) is scaled up to match the bigger people

    const _foot = drawFoot9, _rider = drawRider9;
    drawFoot9 = function (u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
        if (!isNewFoot(u, def)) { ctx.save(); ctx.scale(GS, GS); try { _foot(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t); } finally { ctx.restore(); } return; }
        const team = fixHex(col), ib = u.id % 3;
        let task = '', carry = '';
        if (u.type === 'villager') { task = moving ? '' : (typeof villTask24 === 'function' ? villTask24(u) : ''); carry = (u.carryAmount > 0 && u.carryType) ? (u.carryType === 'carcass' ? 'food' : u.carryType) : ''; if (u.carryingRelicId) carry = 'relic'; }
        const working = !!task && !moving;
        let s;
        if (u.type === 'villager') {
            s = specVillager(u, civ, team, ib);
            const tool = toolOf(task);
            s.wpn = tool === 'axe' ? 'axe' : tool === 'pick' ? 'pick' : tool === 'hoe' ? 'hoe' : tool === 'hammer' ? 'hammer' : tool === 'bow' ? 'shortbow' : tool === 'basket' ? 'basket' : (!moving && !carry ? 'hoe' : null);
            if (carry === 'wood' || carry === 'gold' || carry === 'stone' || carry === 'food') s.backBundle = carry;
        } else if (def.isPriest) { s = specMonk(u, civ, team); }
        else { s = specSoldier(u, def, civ, team); }
        const [P, fk] = poseOf(moving, attacking || (u.state === 'attacking' && u.attackCooldown > 0), working, ph, t, ib);
        if (s.wpn && (s.wpn === 'basket') && P.atk >= 0) { /* forage: bob only */ }
        const key = 'F|' + u.type + '|' + team + '|' + fk + '|' + (task || '') + carry + '|' + sig(s) + '|' + ib + (u.state === 'hunting' ? 'H' : '') + (u.attackCooldown > 0.6 ? 'p' : '');
        const spr = cacheGet(key, () => {
            const [cv, g] = mk(DF); const saved = c; c = wrapCtx(g);
            try { c.save(); c.translate(0, DF.FY); c.scale(DF.S, DF.S); figure48(s, P, false); c.restore(); } finally { c = saved; }
            return finish(cv, DF, u.type + civ);
        });
        putSprite(spr, DF);
    };
    drawRider9 = function (u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
        const H = HORSE[u.type];
        const RD = (typeof RIDER24 !== 'undefined' && H && !H.mount) ? RIDER24[H.rider] : null;
        if (!RD || typeof horse24 !== 'function') { ctx.save(); ctx.scale(GS, GS); try { _rider(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t); } finally { ctx.restore(); } return; }
        const team = fixHex(col), ib = u.id % 3;
        const Lr = { body: RD.body, cloth: RD.cloth, helm: RD.helm, shield: RD.shield || null, wpn: RD.wpn === 'longbow' ? 'longbow' : RD.wpn === 'musket' ? 'musket' : RD.wpn === 'javelin' ? 'javelin' : 'lance' };
        const s = specSoldier(u, def, civ, team, Lr); s.pennon = RD.pennon; s.plume = RD.plume; s.quiver = false;
        const cul = window.CUL29 ? CUL29(civ) : 'west'; s.legs = 'trousers'; s.legCol = sh(fixHex(RD.body), -40); if (s.skirt) s.skirt = null; s.pteryges = null;
        if (RD.cloth === 'tabard' && (cul === 'west' || cul === 'iberia' || cul === 'italy')) s.cross = 'rgba(240,236,224,.85)';
        const attackingNow = attacking || (u.state === 'attacking' && u.attackCooldown > 0);
        const gp = moving ? Math.round(((ph % 6.2832) + 6.2832) % 6.2832 / 6.2832 * 8) % 8 : 0, gph = gp * 6.2832 / 8;
        const tk = attackingNow ? Math.floor(t * 9) % 6 : (moving ? 0 : Math.floor(t * 1.4 + ib) % 2);
        const key = 'R|' + u.type + '|' + team + '|' + civ + '|' + (moving ? 'm' + gp : attackingNow ? 'a' + tk : 'i' + tk) + '|' + sig(s) + '|' + ib;
        const spr = cacheGet(key, () => {
            const [cv, g] = mk(DR); const saved = ctx; ctx = g; const savedc = c;
            try {
                const hh = H.size * 1.22; g.save(); g.scale(hh, hh);
                horse24(u, H, col, civ, moving, gph, 1000 + (attackingNow ? tk / 6 : tk / 2), attackingNow);
                const gg = moving ? gph * 0.9 : 0, hb = moving ? -Math.abs(Math.sin(gg)) * 1.6 : 0, camUp = H.camel ? 4.5 : 0;
                const rs = DR.S / hh; c = wrapCtx(g); c.save(); c.translate(-1.5, 1.4 + 262 * rs - camUp + hb); c.scale(rs, rs);
                const P = { mv: false, ph: 0, bob: 0, atk: attackingNow ? tk / 6 : -1 };
                figure48(s, P, true); c.restore(); g.restore();
            } finally { ctx = saved; c = savedc; }
            return finish(cv, DR, u.type + civ);
        });
        putSprite(spr, DR);
    };
    // the old SLIM47 shrink is not wanted for the new figures
    window.SLIM47 = { foot: 1, rider: 1, tall: 1 };
    // taller units: health bars and nameplates sit higher
    window.UNITH48 = 1.3;
/*D*/
    console.log('v48m models ok');
})();
