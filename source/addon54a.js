// ======================================================================
// Beta 0.3.1 — game feel: the flag button for the Royal Levy, "you are under attack" alerts (sound + map ping),
// smaller people, livelier animation (leaning, lunging, breathing, hit flashes, falling when killed).
// ======================================================================
(function () {
    'use strict';
    const $ = id => document.getElementById(id);
    const css = document.createElement('style'); css.id = 'g54css';
    css.textContent = `
#flag54{position:fixed;z-index:60;width:112px;height:92px;cursor:pointer;display:none;user-select:none;filter:drop-shadow(0 4px 6px rgba(0,0,0,.65))}
#flag54 .fr{position:absolute;left:0;top:0;width:112px;height:76px;border:3px solid #c99a3b;border-radius:3px;background:#1b130a;box-shadow:inset 0 0 0 2px #3b2a10,0 0 0 1.5px #1a0f04;overflow:hidden}
#flag54 .fr svg{width:100%;height:100%;display:block}
#flag54 .fr:after{content:'';position:absolute;inset:0;background:linear-gradient(135deg,rgba(255,255,255,.14),rgba(0,0,0,.18));pointer-events:none}
#flag54 .rb{position:absolute;left:8px;right:8px;bottom:0;height:19px;line-height:17px;text-align:center;border:1.5px solid #c99a3b;border-radius:3px;background:linear-gradient(180deg,#4a3418,#241707);color:#f6e3b0;font:700 10.5px 'IM Fell English SC',Georgia,serif;letter-spacing:.14em;text-transform:uppercase}
#flag54:hover .rb{background:linear-gradient(180deg,#6a4a20,#3a2812);color:#fff}
#flag54 .bd{position:absolute;right:-9px;top:-9px;min-width:26px;height:26px;border-radius:13px;background:#8f1d17;border:2px solid #ffe08a;color:#fff;font:700 15px/22px Georgia,serif;text-align:center;padding:0 4px;box-shadow:0 2px 5px rgba(0,0,0,.7)}
#flag54.z .bd{background:#3a3023;border-color:#8a7a52;color:#cdbb8a}
#btn-levy51{display:none !important}
body.fight52 #flag54,body.fight52 #lv51{display:none !important}
#al54{position:fixed;inset:0;z-index:55;pointer-events:none;overflow:hidden}
#al54 .p{position:absolute;width:0;height:0}
#al54 .p i{position:absolute;left:-34px;top:-34px;width:68px;height:68px;border-radius:50%;border:3px solid #ff4a36;box-shadow:0 0 10px rgba(255,60,40,.8),inset 0 0 10px rgba(255,60,40,.5);animation:alr54 1.1s ease-out infinite}
#al54 .p i+i{animation-delay:.55s}
@keyframes alr54{from{transform:scale(.35);opacity:1}to{transform:scale(1.35);opacity:0}}
#al54 .p b{position:absolute;left:-30px;top:-52px;width:60px;text-align:center;font:700 12px 'IM Fell English SC',Georgia,serif;letter-spacing:.1em;color:#fff;text-shadow:0 1px 3px #000,0 0 6px #c00}
#al54 .e{position:absolute;width:0;height:0}
#al54 .e:after{content:'';position:absolute;left:-14px;top:-12px;border-left:14px solid transparent;border-right:14px solid transparent;border-bottom:24px solid #ff4a36;filter:drop-shadow(0 0 5px #000)}
#al54 .m{position:absolute;width:0;height:0}
#al54 .m i{position:absolute;left:-9px;top:-9px;width:18px;height:18px;border-radius:50%;border:2px solid #ff4a36;animation:alr54 1s ease-out infinite}
#al54 .m:after{content:'';position:absolute;left:-3px;top:-3px;width:6px;height:6px;border-radius:50%;background:#ff4a36}
`;
    document.head.appendChild(css);

    // ------------------------------------------------------------------ the flag button (Royal Levy)
    const flag = document.createElement('div'); flag.id = 'flag54'; flag.title = 'Royal Levy (H)';
    flag.innerHTML = '<div class="fr"></div><div class="rb">Royal Levy</div><div class="bd">0</div>';
    document.body.appendChild(flag);
    flag.addEventListener('click', () => { const b = $('btn-levy51'); if (b) b.click(); });
    let flagCiv = null, lastW = -1;
    function updFlag() {
        let st = false; try { st = typeof gameStarted !== 'undefined' && gameStarted && !gameOver; } catch (e) { }
        const mini = $('minimapCanvas');
        if (!st || !mini || document.body.classList.contains('fight52')) { flag.style.display = 'none'; return; }
        const f = typeof getPlayerFaction === 'function' ? getPlayerFaction() : null; if (!f) { flag.style.display = 'none'; return; }
        const r = mini.getBoundingClientRect(); if (!r.width) { flag.style.display = 'none'; return; }
        flag.style.display = 'block'; flag.style.left = Math.round(r.right - 112) + 'px'; flag.style.top = Math.round(r.top - 100) + 'px';
        if (f.civ !== flagCiv) { flagCiv = f.civ; try { let sv = ''; try { sv = FLAGS34.svg(f.civ, false); } catch (e) { } flag.querySelector('.fr').innerHTML = (sv ? sv.replace(/^<svg/, '<svg preserveAspectRatio="none" style="width:100%;height:100%"') : (window.FLAG52 ? FLAG52(f.civ) : '')); } catch (e) { } }
        let w = 0; try { w = LEVY51.state(f).writs; } catch (e) { }
        if (w !== lastW) { lastW = w; flag.querySelector('.bd').textContent = w; flag.classList.toggle('z', !w); }
    }
    setInterval(updFlag, 400);

    // ------------------------------------------------------------------ "you are under attack"
    const box = document.createElement('div'); box.id = 'al54'; document.body.appendChild(box);
    const alerts = []; let lastSnd = -99, seen = new Map();
    const T = () => performance.now() / 1000;
    function sound() {
        try {
            if (typeof SoundEngine === 'undefined' || SoundEngine.muted) return; if (T() - lastSnd < 3.5) return; lastSnd = T();
            const ac = SoundEngine.ctx; if (!ac) { if (SoundEngine.init) SoundEngine.init(); if (!SoundEngine.ctx) return; }
            const A = SoundEngine.ctx; if (A.state === 'suspended') A.resume();
            // a low war-drum: two soft thumps (no horns, no wavering tones)
            const t0 = A.currentTime + .02, out = A.createGain(); out.gain.value = 0.9; out.connect(A.destination);
            [0, 0.2].forEach((d, i) => {
                const o = A.createOscillator(), gg = A.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(i ? 82 : 96, t0 + d); o.frequency.exponentialRampToValueAtTime(46, t0 + d + .16);
                gg.gain.setValueAtTime(0, t0 + d); gg.gain.linearRampToValueAtTime(.55, t0 + d + .008); gg.gain.exponentialRampToValueAtTime(.001, t0 + d + .2); o.connect(gg); gg.connect(out); o.start(t0 + d); o.stop(t0 + d + .22);
                const n = A.createBufferSource(), nb = A.createBuffer(1, Math.floor(A.sampleRate * .05), A.sampleRate), nd = nb.getChannelData(0); for (let k = 0; k < nd.length; k++) nd[k] = (Math.random() * 2 - 1) * (1 - k / nd.length);
                const nf = A.createBiquadFilter(); nf.type = 'lowpass'; nf.frequency.value = 600; const ng = A.createGain(); ng.gain.value = .22; n.buffer = nb; n.connect(nf); nf.connect(ng); ng.connect(out); n.start(t0 + d);
            });
        } catch (e) { }
    }
    function raise(x, y, kind) {
        const now = T();
        for (const a of alerts) { if (now - a.t < 9 && Math.hypot(a.x - x, a.y - y) < 650) { a.t = now; a.x = x; a.y = y; return; } }
        const el = document.createElement('div'), el2 = document.createElement('div'), mm = document.createElement('div');
        el.className = 'p'; el.innerHTML = '<i></i><i></i><b>ATTACK!</b>'; mm.className = 'm'; mm.innerHTML = '<i></i>'; el2.className = 'e';
        box.appendChild(el); box.appendChild(el2); box.appendChild(mm);
        alerts.push({ x, y, t: now, el, el2, mm, kind });
        sound();
        try { showToast(kind === 'building' ? 'Your buildings are under attack!' : 'Your people are under attack!', 'red'); } catch (e) { }
    }
    let scan = 0;
    setInterval(() => {
        try {
            if (typeof gameStarted === 'undefined' || !gameStarted || gameOver) { seen.clear(); return; }
            if (window.BATTLE52 && BATTLE52.over) return;
            const f = getPlayerFaction(); if (!f) return; const me = f.id;
            const cur = new Map();
            for (const u of units) if (u.owner === me) { const p = seen.get(u.id); if (p !== undefined && u.hp < p - .5 && u.hp > 0 && !u.garrisoned) raise(u.x, u.y, 'unit'); cur.set(u.id, u.hp); }
            for (const b of buildings) if (b.owner === me && b.built !== false) { const p = seen.get(b.id); if (p !== undefined && b.hp < p - .5 && b.hp > 0) raise(b.x, b.y, 'building'); cur.set(b.id, b.hp); }
            seen = cur;
        } catch (e) { }
    }, 250);
    function frame() {
        requestAnimationFrame(frame);
        if (!alerts.length) return; const now = T();
        let rc, mr; try { rc = canvas.getBoundingClientRect(); mr = miniCanvas.getBoundingClientRect(); } catch (e) { return; }
        for (let i = alerts.length - 1; i >= 0; i--) {
            const a = alerts[i]; if (now - a.t > 7) { a.el.remove(); a.el2.remove(); a.mm.remove(); alerts.splice(i, 1); continue; }
            let sx = rc.left + (a.x - camera.x) * cameraZoom, sy = rc.top + (a.y - camera.y) * cameraZoom;
            const on = sx > rc.left + 12 && sx < rc.right - 12 && sy > rc.top + 12 && sy < rc.bottom - 12;
            if (on) { a.el.style.display = 'block'; a.el2.style.display = 'none'; a.el.style.left = sx + 'px'; a.el.style.top = sy + 'px'; }
            else { a.el.style.display = 'none'; a.el2.style.display = 'block'; const cx = rc.left + rc.width / 2, cy = rc.top + rc.height / 2, dx = sx - cx, dy = sy - cy, k = Math.min((rc.width / 2 - 30) / Math.abs(dx || 1), (rc.height / 2 - 30) / Math.abs(dy || 1)); a.el2.style.left = (cx + dx * k) + 'px'; a.el2.style.top = (cy + dy * k) + 'px'; a.el2.style.transform = `rotate(${Math.atan2(dy, dx) * 180 / Math.PI + 90}deg)`; }
            a.mm.style.left = (mr.left + a.x / MAP_WIDTH * mr.width) + 'px'; a.mm.style.top = (mr.top + a.y / MAP_HEIGHT * mr.height) + 'px';
        }
    }
    requestAnimationFrame(frame);
    window.ALERT54 = { raise, alerts };

    // ------------------------------------------------------------------ people: smaller, and moving with more life
    const SC = 0.76;                        // soldiers, villagers, siege ...
    const _cu = createUnit;
    createUnit = function () { const u = _cu.apply(this, arguments); if (u && u.radius) u.radius = Math.max(5, Math.round(u.radius * 0.84)); return u; };
    const track = new Map(), corpses = []; let frameNo = 0, drawnFrame = -1;
    (function tick() { frameNo++; requestAnimationFrame(tick); })();
    const _du = drawUnit;
    function corpsesDraw() {
        const now = T();
        for (let i = corpses.length - 1; i >= 0; i--) {
            const c = corpses[i], age = now - c.t0; if (age > 2.2) { corpses.splice(i, 1); continue; }
            if (window.SPR55 && SPR55.on && SPR55.corpse(c, age)) continue;     // 0.4.0: 3D sprites fall over by themselves
            const k = Math.min(1, age / .45), e = 1 - (1 - k) * (1 - k);
            ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, (2.2 - age) / .9));
            ctx.translate(c.u.x, c.u.y + 6 * e); ctx.rotate(c.dir * 1.45 * e); ctx.translate(-c.u.x, -c.u.y); ctx.translate(c.u.x, c.u.y); ctx.scale(SC, SC); ctx.translate(-c.u.x, -c.u.y);
            try { _du(c.u); } catch (x) { }
            ctx.restore();
        }
    }
    let sweepT = 0;
    drawUnit = function (u) {
        const def = UNIT_DEFS[u.type]; if (!def || def.naval || u.naval) { _du(u); return; }
        const t = T();
        if (drawnFrame !== frameNo) {          // once per frame: look for the fallen, then draw them
            drawnFrame = frameNo;
            if (t - sweepT > .2) { sweepT = t; const alive = new Set(); for (const x of units) alive.add(x.id); for (const [id, s] of track) { if (!alive.has(id)) { if (s.vis && t - s.seen < .5 && s.u.hp !== undefined) corpses.push({ u: s.u, t0: t, dir: s.face }); track.delete(id); } } }
            if (corpses.length) corpsesDraw();
        }
        let s = track.get(u.id); if (!s) { s = { x: u.x, y: u.y, mv: 0, ph: (u.id * 1.3) % 6.28, face: 1, hp: u.hp, hit: -9, cd: u.attackCooldown || 0, lunge: -9, lx: 0, ly: 0, u: null, seen: t, vis: true, last: t }; track.set(u.id, s); }
        const dt = Math.min(.1, t - s.last); s.last = t;
        const dx = u.x - s.x, dy = u.y - s.y, d = Math.hypot(dx, dy); s.x = u.x; s.y = u.y;
        const mvNow = d > .05 ? 1 : 0; s.mv += (mvNow - s.mv) * .3; if (Math.abs(dx) > .1) s.face += ((dx > 0 ? 1 : -1) - s.face) * .4;
        s.ph += dt * 9 * Math.min(1.6, .6 + d * .5) * (s.mv > .1 ? 1 : 0);
        if (u.hp < s.hp - .4) s.hit = t; s.hp = u.hp;
        if ((u.attackCooldown || 0) > s.cd + .05) { s.lunge = t; const tg = units.find(q => q.id === u.targetEntityId) || buildings.find(q => q.id === u.targetEntityId); if (tg) { const ax = tg.x - u.x, ay = tg.y - u.y, al = Math.hypot(ax, ay) || 1; s.lx = ax / al; s.ly = ay / al; } else { s.lx = s.face; s.ly = 0; } }
        s.cd = u.attackCooldown || 0; s.seen = t; s.vis = true; s.u = u;
        const ranged = (u.range || 0) > 90;
        const spr = window.SPR55 && SPR55.on && SPR55.wants(u); if (window.SPR55) SPR55.cur = { u, s };
        ctx.save();
        let sx = SC, sy = SC, rot = 0, ox = 0, oy = 0;
        const working = u.state === 'gathering' || u.state === 'building' || u.state === 'hunting' || u.state === 'mining';
        if (s.mv > .15) { const w = Math.sin(s.ph), w2 = Math.sin(s.ph * 2); rot = s.face * .045 * s.mv + w * .02; sy *= 1 + w2 * .018 * s.mv; sx *= 1 - w2 * .012 * s.mv; oy = -Math.abs(w) * .6 * s.mv; }
        else { const b = Math.sin(t * 2 + u.id); sy *= 1 + b * .012; sx *= 1 - b * .006; if (working) { rot = Math.sin(t * 5 + u.id) * .025; } }
        if (spr) rot = 0;
        const la = t - s.lunge; if (la < .26 && !ranged) { const k = Math.sin(la / .26 * Math.PI); ox += s.lx * 4.5 * k; oy += s.ly * 2.5 * k; rot += s.face * .1 * k; sx *= 1 + .05 * k; sy *= 1 - .03 * k; }
        else if (la < .2 && ranged) { const k = Math.sin(la / .2 * Math.PI); ox -= s.lx * 1.6 * k; rot -= s.face * .05 * k; }
        const hv = t - s.hit; if (hv < .22) { const k = 1 - hv / .22; ox -= s.lx * 2 * k * (s.lx ? 1 : 0); sy *= 1 - .05 * k; sx *= 1 + .05 * k; }
        { // one combined transform instead of six separate calls (this runs for every soldier on screen)
            const cr = Math.cos(rot), sr = Math.sin(rot), a = cr * sx, b = sr * sx, c = -sr * sy, d = cr * sy;
            ctx.transform(a, b, c, d, u.x + ox - a * u.x - c * (u.y + 8), u.y + oy + 8 - b * u.x - d * (u.y + 8));
        }
        let flash = false; if (hv < .13) { try { ctx.filter = 'brightness(1.9) saturate(.5)'; flash = true; } catch (e) { } }
        try { _du(u); } finally { if (flash) { try { ctx.filter = 'none'; } catch (e) { } } ctx.restore(); }
    };
    // buildings, resources: nothing changes.
})();
