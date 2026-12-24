// ======================================================================
// v36.0 — CAMPAIGN ENGINE
//   data-driven: a campaign is a plain object (see addon33b.js), registered with registerCampaign().
//   screens: campaign list -> mission briefing (painted scene) -> mission -> debrief / choices -> next.
//   in a mission: objectives panel, triggers (time/kills/flags...), in-mission dialogs with choices.
// ======================================================================
(function () {
    const LS = 'aok_campaigns_v36';
    const CAMPAIGNS = window.CAMPAIGNS = {};
    window.registerCampaign = d => { CAMPAIGNS[d.id] = d; }; window.CAMPAIGNS33 = CAMPAIGNS;
    let SAVE = {}; try { SAVE = JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { }
    const persist = () => { try { localStorage.setItem(LS, JSON.stringify(SAVE)); } catch (e) { } };
    const prog = id => SAVE[id] || (SAVE[id] = { done: {}, flags: {}, picks: [] });
    let RUN = null;           // the mission being played
    window.CAMPRUN = () => RUN;

    // ------------------------------------------------------------------ painted scenes (parchment / ink style)
    function rngOf(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
    const TONES = {
        dawn: { sky: ['#f6d9a0', '#e9a36b', '#7e6a86'], sun: '#fff1c4', far: '#9a8aa0', mid: '#6f6a7a', ground: ['#7f7a52', '#4e4a30'], ink: '#2a2030' },
        day: { sky: ['#9fc4d8', '#cfe3e8', '#f3ead2'], sun: '#fff8dc', far: '#97a9b8', mid: '#6f8470', ground: ['#8a9a56', '#56622f'], ink: '#26301f' },
        dusk: { sky: ['#3d3a6a', '#c6644a', '#f0b25a'], sun: '#ffd488', far: '#6a4a6a', mid: '#4a3550', ground: ['#4a4030', '#241c18'], ink: '#160f14' },
        night: { sky: ['#0b1028', '#1c2850', '#3a4a70'], sun: '#e8eeff', far: '#232c4c', mid: '#161c34', ground: ['#1e2430', '#0c1018'], ink: '#05070e' },
        storm: { sky: ['#40454f', '#6c727c', '#9a9a96'], sun: '#cfd2d0', far: '#555c66', mid: '#3a4048', ground: ['#4a5238', '#2a3022'], ink: '#14181c' },
        fire: { sky: ['#2a1410', '#8a2e14', '#f0922c'], sun: '#ffd27a', far: '#4a2218', mid: '#2e1410', ground: ['#3a2418', '#150a08'], ink: '#0e0504' }
    };
    function paintScene(cv, sp) {
        const W = cv.width = (sp.w || 960), H = cv.height = (sp.h || 540), c = cv.getContext('2d'), R = rngOf(sp.seed || 7), T = TONES[sp.tone || 'day'];
        const hz = H * (sp.horizon || 0.6), sea = sp.ground === 'sea' || sp.ground === 'coast' || sp.ground === 'flood', flood = sp.ground === 'flood', rn = (a, b) => a + R() * (b - a);
        const SH = (col, n) => { try { return /^#[0-9a-f]{6}$/i.test(col) ? shadeHexColor(col, n) : col; } catch (e) { return col; } };
        // sky
        let g = c.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, T.sky[0]); g.addColorStop(.6, T.sky[1]); g.addColorStop(1, T.sky[2]); c.fillStyle = g; c.fillRect(0, 0, W, H);
        // sun / moon
        const sx = (sp.sunX || 0.72) * W, sy = hz - (sp.sunH || 0.32) * H;
        g = c.createRadialGradient(sx, sy, 4, sx, sy, 170); g.addColorStop(0, T.sun); g.addColorStop(.18, T.sun + 'cc'); g.addColorStop(1, T.sun + '00'); c.fillStyle = g; c.fillRect(0, 0, W, hz + 30);
        c.fillStyle = T.sun; c.beginPath(); c.arc(sx, sy, sp.tone === 'night' ? 22 : 30, 0, 6.3); c.fill();
        if (sp.tone === 'night') { c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 90; i++) c.fillRect(R() * W, R() * hz * .8, 1.3, 1.3); }
        // clouds
        c.save(); c.filter = 'blur(9px)'; for (let i = 0; i < (sp.clouds === undefined ? 7 : sp.clouds); i++) { c.fillStyle = sp.tone === 'night' ? 'rgba(40,50,80,.6)' : (sp.tone === 'fire' ? 'rgba(60,20,10,.7)' : 'rgba(255,250,240,.55)'); c.beginPath(); c.ellipse(R() * W, rn(30, hz * .55), rn(70, 190), rn(10, 26), 0, 0, 6.3); c.fill(); } c.restore();
        // mountains
        const ridge = (base, amp, col, rough, off, snow) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, hz); const pts = []; for (let x = 0; x <= W; x += 8) { const y = base - amp * (Math.abs(Math.sin(x * rough + off)) * .5 + Math.sin(x * rough * 2.3 + off * 2) * .28 + Math.sin(x * rough * 5.1 + off) * .08 + (R() - .5) * .1); pts.push([x, y]); c.lineTo(x, y); } c.lineTo(W, hz + 4); c.lineTo(0, hz + 4); c.closePath(); const gq = c.createLinearGradient(0, base - amp, 0, hz); gq.addColorStop(0, col); gq.addColorStop(1, T.sky[2]); c.fillStyle = gq; c.fill();
            if (snow) { c.fillStyle = 'rgba(255,255,255,.55)'; for (const [x, y] of pts) if (y < base - amp * snow) { c.fillRect(x, y, 8, 3 + (base - amp * snow - y) * .5); } }
            c.fillStyle = 'rgba(255,240,210,.10)'; c.beginPath(); c.moveTo(0, hz); for (const [x, y] of pts) c.lineTo(x, y + 2); c.lineTo(W, hz); c.fill(); };
        if (sp.mountains !== 0) { const mm = sp.mountains || 1, sd = sp.seed || 1; ridge(hz - 34, 96 * mm, SH(T.far, 10), .006, sd, sp.ground === 'snow' || mm > 1.1 ? .6 : 0); ridge(hz - 22, 70 * mm, T.far, .009, sd * 2); ridge(hz - 10, 52 * mm, T.mid, .013, sd * 3); ridge(hz - 2, 30 * mm, SH(T.mid, -14), .02, sd * 5); }
        // ground / sea
        if (sea) { g = c.createLinearGradient(0, hz, 0, H); g.addColorStop(0, T.sky[2]); g.addColorStop(.25, flood ? '#7d8f78' : (sp.tone === 'night' ? '#16284a' : '#3d7a96')); g.addColorStop(1, flood ? '#34463e' : (sp.tone === 'night' ? '#070d1c' : '#1b4258')); c.fillStyle = g; c.fillRect(0, hz, W, H - hz); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.2; for (let i = 0; i < 110; i++) { const y = hz + 8 + R() * (H - hz - 8), x = R() * W, l = 10 + (y - hz) * .25; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 3, x + l, y); c.stroke(); } for (let i = 0; i < 26; i++) { const y = hz + 4 + i * (H - hz) / 26, w = 18 + i * 3.2 + R() * 16; c.fillStyle = T.sun + (i < 8 ? '66' : '33'); c.fillRect(sx - w / 2 + (R() - .5) * 10, y, w, 2.2 + i * .08); } }
        else { g = c.createLinearGradient(0, hz, 0, H); g.addColorStop(0, sp.ground === 'snow' ? '#dfe6ea' : T.ground[0]); g.addColorStop(1, sp.ground === 'snow' ? '#aab6c0' : T.ground[1]); c.fillStyle = g; c.fillRect(0, hz, W, H - hz); if (sp.ground === 'marsh') { c.fillStyle = 'rgba(90,140,150,.45)'; for (let i = 0; i < 16; i++) { c.beginPath(); c.ellipse(R() * W, hz + 20 + R() * (H - hz - 30), rn(40, 120), rn(5, 14), 0, 0, 6.3); c.fill(); } } c.strokeStyle = 'rgba(20,20,10,.2)'; c.lineWidth = 1; for (let i = 0; i < 260; i++) { const x = R() * W, y = hz + R() * (H - hz), l = 4 + (y - hz) * .06; c.beginPath(); c.moveTo(x, y); c.lineTo(x + rn(-3, 3), y - l); c.stroke(); } }
        if (sp.ground === 'coast') {
            const shore = x => hz + (H - hz) * ((sp.shore || .36) + .07 * Math.sin(x * .006 + (sp.seed || 1)) + .04 * Math.sin(x * .017 + 2));
            c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 10) c.lineTo(x, shore(x)); c.lineTo(W, H); c.closePath();
            g = c.createLinearGradient(0, hz, 0, H); g.addColorStop(0, T.ground[0]); g.addColorStop(1, T.ground[1]); c.fillStyle = g; c.fill();
            c.strokeStyle = 'rgba(240,226,180,.85)'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= W; x += 10) x ? c.lineTo(x, shore(x)) : c.moveTo(x, shore(x)); c.stroke();
            c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; c.beginPath(); for (let x = 0; x <= W; x += 10) x ? c.lineTo(x, shore(x) - 5) : c.moveTo(x, shore(x) - 5); c.stroke();
            c.strokeStyle = 'rgba(20,24,10,.25)'; c.lineWidth = 1; for (let i = 0; i < 300; i++) { const x = R() * W, y = shore(x) + 8 + R() * (H - shore(x)); c.beginPath(); c.moveTo(x, y); c.lineTo(x + rn(-3, 3), y - 6 - (y - hz) * .03); c.stroke(); }
        }
        if (flood) { c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1.3; for (let i = 0; i < 150; i++) { const y = hz + 6 + R() * (H - hz - 6), x = R() * W, l = 14 + (y - hz) * .3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 2.5, x + l, y); c.stroke(); } }
        if (!sea) { // ground texture: soft patches, grass tufts / snow shadows, pebbles
            c.save(); c.filter = 'blur(14px)'; for (let i = 0; i < 18; i++) { const y = hz + R() * (H - hz), k2 = (y - hz) / (H - hz); c.fillStyle = R() < .5 ? 'rgba(255,255,220,.10)' : 'rgba(10,20,0,.14)'; c.beginPath(); c.ellipse(R() * W, y, 60 + R() * 140 * (.4 + k2), 6 + R() * 24 * (.4 + k2), 0, 0, 6.3); c.fill(); } c.restore();
            const snowy = sp.ground === 'snow'; for (let i = 0; i < 520; i++) { const y = hz + 6 + Math.pow(R(), .8) * (H - hz - 6), k2 = (y - hz) / (H - hz), x = R() * W, l = 3 + k2 * 12; c.strokeStyle = snowy ? (R() < .5 ? 'rgba(120,140,170,.28)' : 'rgba(255,255,255,.5)') : (R() < .55 ? 'rgba(20,34,6,.26)' : 'rgba(210,225,150,.22)'); c.lineWidth = .8 + k2 * 1.2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + rn(-2, 2) * k2 * 2, y - l * .6, x + rn(-4, 4) * (.4 + k2), y - l); c.stroke(); }
            for (let i = 0; i < 40; i++) { const y = hz + 10 + R() * (H - hz - 10), k2 = (y - hz) / (H - hz); c.fillStyle = 'rgba(90,84,74,.55)'; c.beginPath(); c.ellipse(R() * W, y, 2 + k2 * 5, 1.2 + k2 * 2.4, 0, 0, 6.3); c.fill(); }
        }
        // haze at the horizon
        g = c.createLinearGradient(0, hz - 40, 0, hz + 40); g.addColorStop(0, T.sky[2] + '00'); g.addColorStop(.5, T.sky[2] + 'aa'); g.addColorStop(1, T.sky[2] + '00'); c.fillStyle = g; c.fillRect(0, hz - 40, W, 80);
        const INK = T.ink, depth = y => Math.max(.35, Math.min(1.4, (y - hz) / (H - hz) * 1.15 + .35));
        const fade = (x, y) => { const d = Math.max(0, 1 - (y - hz) / 160); return d; };
        const stripes = (x, y, w, h) => { const hh = h / 9; c.fillStyle = '#e6b800'; c.fillRect(x, y, w, h); c.fillStyle = '#b81c1c'; for (let i = 0; i < 4; i++) c.fillRect(x, y + hh * (2 * i + 1), w, hh); };
        const flagOf = (x, y, s, col, kind) => { c.strokeStyle = INK; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 46 * s); c.stroke(); const w = 30 * s, h = 18 * s, wv = Math.sin(x * .1) * 3 * s; c.save(); c.beginPath(); c.moveTo(x, y - 46 * s); c.quadraticCurveTo(x + w / 2, y - 46 * s + wv, x + w, y - 46 * s); c.lineTo(x + w, y - 46 * s + h); c.quadraticCurveTo(x + w / 2, y - 46 * s + h + wv, x, y - 46 * s + h); c.closePath(); c.clip(); if (kind === 'senyera') stripes(x, y - 46 * s, w, h); else { c.fillStyle = col || '#a8201a'; c.fillRect(x, y - 46 * s, w, h); } c.restore(); c.strokeStyle = INK; c.lineWidth = 1; c.stroke(); };
        const lg = (x0, y0, x1, y1, a, b, m) => { const q = c.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, a); if (m) q.addColorStop(.5, m); q.addColorStop(1, b); return q; };
        const SKIN = ['#e2b48a', '#d4a074', '#c18a5e', '#eac49c'];
        const ship = (x, y, s, flag, dir) => { c.save(); c.translate(x, y); c.scale(s * (dir || 1), s);
            c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, 8, 84, 8, 0, 0, 6.3); c.fill();
            c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-70, 10, 16, 3, 0, 0, 6.3); c.ellipse(60, 11, 22, 3, 0, 0, 6.3); c.fill();
            // hull
            c.beginPath(); c.moveTo(-78, -20); c.quadraticCurveTo(-72, 8, -36, 13); c.lineTo(46, 13); c.quadraticCurveTo(72, 8, 88, -28); c.lineTo(70, -12); c.lineTo(-64, -12); c.closePath(); c.fillStyle = lg(0, -20, 0, 14, '#6a4426', '#2a170a'); c.fill(); c.strokeStyle = '#150b04'; c.lineWidth = 1.4; c.stroke();
            c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; for (let k = -6; k <= 8; k += 5) { c.beginPath(); c.moveTo(-70 + Math.abs(k) * .6, k); c.quadraticCurveTo(0, k + 3, 76 - Math.abs(k) * .5, k - 2); c.stroke(); }
            c.fillStyle = '#b3321e'; c.fillRect(-62, -16, 128, 3.4); c.fillStyle = '#d6a83a'; c.fillRect(-62, -12.4, 128, 1.4);
            // stern castle
            c.fillStyle = lg(0, -34, 0, -12, '#7a4f2b', '#3a2210'); c.fillRect(-72, -34, 26, 22); c.strokeStyle = '#150b04'; c.strokeRect(-72, -34, 26, 22);
            c.fillStyle = 'rgba(255,200,110,.8)'; c.fillRect(-66, -28, 4, 5); c.fillRect(-56, -28, 4, 5);
            // masts, yards
            c.strokeStyle = '#3a2210'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-6, -12); c.lineTo(-6, -104); c.moveTo(34, -12); c.lineTo(34, -76); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(-34, -92); c.lineTo(22, -92); c.moveTo(16, -66); c.lineTo(52, -66); c.stroke();
            // sails (billowing, shaded)
            const sail = (x0, y0, x1, y1, bulge) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + bulge, (y0 + y1) / 2 - 4, x1, y0); c.lineTo(x1 - 2, y1); c.quadraticCurveTo((x0 + x1) / 2 + bulge * .8, y1 + 8, x0 + 2, y1); c.closePath(); c.fillStyle = lg(x0, 0, x1, 0, '#f4ead0', '#c9b88e', '#ece0bf'); c.fill(); c.strokeStyle = 'rgba(40,24,10,.75)'; c.lineWidth = 1; c.stroke(); c.strokeStyle = 'rgba(90,60,30,.25)'; for (let q = 1; q < 4; q++) { c.beginPath(); c.moveTo(x0 + 2, y0 + (y1 - y0) * q / 4); c.quadraticCurveTo((x0 + x1) / 2 + bulge, (y0 + y1) / 2 + (y1 - y0) * (q - 2) / 4, x1 - 2, y0 + (y1 - y0) * q / 4); c.stroke(); } };
            sail(-34, -92, 22, -28, 10); sail(16, -66, 52, -26, 7);
            c.strokeStyle = '#a6221a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-6, -84); c.lineTo(-6, -48); c.moveTo(-18, -66); c.lineTo(6, -66); c.stroke();
            // rigging
            c.strokeStyle = 'rgba(30,18,8,.55)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-6, -104); c.lineTo(-66, -34); c.moveTo(-6, -104); c.lineTo(76, -22); c.moveTo(34, -76); c.lineTo(84, -26); c.stroke();
            c.restore(); if (flag) flagOf(x - 6 * s * (dir || 1), y - 106 * s, s * .7, '#b81c1c', flag); };
        const castle = (x, y, s, col, flag) => { c.save(); c.translate(x, y); c.scale(s, s); const base = col || INK, lit = SH(base, 22), dark = SH(base, -14);
            const bl = (a, b, w, h) => { c.fillStyle = lg(a, 0, a + w, 0, lit, dark); c.fillRect(a, b - h, w, h); for (let i = 0; i < w; i += 9) c.fillRect(a + i, b - h - 6, 5, 6); c.fillStyle = 'rgba(0,0,0,.18)'; for (let r = 8; r < h; r += 9) c.fillRect(a, b - r, w, 1); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(a, b - h, 2, h); };
            bl(-70, 0, 140, 60); bl(-90, 0, 34, 100); bl(56, 0, 34, 100); bl(-20, 0, 40, 92);
            c.fillStyle = '#6a2418'; c.beginPath(); c.moveTo(-96, -100); c.lineTo(-73, -142); c.lineTo(-50, -100); c.fill(); c.beginPath(); c.moveTo(50, -100); c.lineTo(73, -142); c.lineTo(96, -100); c.fill();
            c.fillStyle = 'rgba(255,200,110,.92)'; for (const [a, b] of [[-76, -70], [64, -70], [-4, -60], [-40, -24], [30, -24]]) { c.fillRect(a, b, 5, 9); } c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.moveTo(-9, 0); c.lineTo(-9, -22); c.arc(0, -22, 9, Math.PI, 0); c.lineTo(9, 0); c.fill();
            c.restore(); if (flag) { flagOf(x - 73 * s, y - 142 * s, s * 1.1, '#b81c1c', flag === true ? '' : flag); } };
        const man = (x, y, s, col, o) => { o = o || {}; c.save(); c.translate(x, y); c.scale(s * (o.dir || 1), s);
            const sk = SKIN[((x * 7 + y * 3) | 0) % 4 < 0 ? 0 : Math.abs((x * 7 + y * 3) | 0) % 4];
            c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 1, 7, 2, 0, 0, 6.3); c.fill();
            c.fillStyle = '#2a1c12'; c.fillRect(-4, -6, 3, 6); c.fillRect(1.2, -6, 3, 6);
            c.beginPath(); c.moveTo(-5.5, -4); c.lineTo(-4.2, -23); c.lineTo(4.2, -23); c.lineTo(5.5, -4); c.closePath(); c.fillStyle = lg(-5, 0, 5, 0, SH(col, 24), SH(col, -26), col); c.fill();
            c.fillStyle = '#3a2615'; c.fillRect(-4.6, -13, 9.2, 1.6);
            c.fillStyle = sk; c.beginPath(); c.arc(0, -28, 4.4, 0, 6.3); c.fill();
            if (o.helm) { c.fillStyle = lg(-5, -34, 5, -26, '#cfd4da', '#6c727a'); c.beginPath(); c.arc(0, -29, 5, Math.PI, 0); c.lineTo(5, -28); c.lineTo(-5, -28); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-3, -33, 2, 1.2); } else { c.fillStyle = '#4a2f1a'; c.beginPath(); c.arc(0, -29.5, 4.6, Math.PI, 0); c.fill(); }
            c.strokeStyle = '#5a3a1c'; c.lineWidth = 1.5; if (o.spear !== false) { c.beginPath(); c.moveTo(7.5, 4); c.lineTo(7.5, -54); c.stroke(); c.fillStyle = '#dfe3e8'; c.beginPath(); c.moveTo(7.5, -62); c.lineTo(5, -53); c.lineTo(10, -53); c.fill(); }
            if (o.shield) { c.fillStyle = lg(-12, 0, -3, 0, SH(o.shield, 20), SH(o.shield, -24)); c.beginPath(); c.moveTo(-12.5, -23); c.lineTo(-2.5, -23); c.lineTo(-2.5, -9); c.lineTo(-7.5, -2); c.lineTo(-12.5, -9); c.fill(); c.strokeStyle = 'rgba(20,12,6,.8)'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#d6b24a'; c.beginPath(); c.arc(-7.5, -14, 1.6, 0, 6.3); c.fill(); }
            c.restore(); };
        const horse = (x, y, s, col, o) => { o = o || {}; c.save(); c.translate(x, y); c.scale(s * (o.dir || 1), s);
            const coat = ['#5a3a22', '#3b2a1c', '#7a5636', '#8a8274', '#2a2220'][((Math.abs(x * 3 + y) | 0) % 5)];
            c.fillStyle = 'rgba(0,0,0,.24)'; c.beginPath(); c.ellipse(0, 2, 30, 4, 0, 0, 6.3); c.fill();
            c.lineCap = 'round'; c.strokeStyle = SH(coat, -22); c.lineWidth = 3.6; for (const [a, b] of [[-17, -6], [-9, 3], [11, 4], [19, -4]]) { c.beginPath(); c.moveTo(a, -16); c.lineTo(a + b * .3, -8); c.lineTo(a + b * .55, 1); c.stroke(); }
            c.beginPath(); c.ellipse(0, -21, 25, 11, 0, 0, 6.3); c.fillStyle = lg(0, -32, 0, -10, SH(coat, 20), SH(coat, -22)); c.fill();
            c.beginPath(); c.moveTo(15, -27); c.quadraticCurveTo(24, -36, 30, -46); c.lineTo(40, -42); c.lineTo(35, -31); c.lineTo(22, -16); c.closePath(); c.fillStyle = lg(15, -46, 35, -16, SH(coat, 12), SH(coat, -16)); c.fill();
            c.strokeStyle = SH(coat, -45); c.lineWidth = 2.4; c.beginPath(); c.moveTo(16, -28); c.quadraticCurveTo(19, -40, 28, -46); c.stroke();
            c.beginPath(); c.moveTo(-24, -24); c.quadraticCurveTo(-38, -22, -34, -6); c.stroke();
            c.fillStyle = col || '#a8201a'; c.fillRect(-9, -31, 18, 8); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-9, -31, 18, 1.6);
            c.restore(); man(x + 2 * s * (o.dir || 1), y - 27 * s, s * .85, col, { dir: o.dir, helm: true, shield: o.shield }); };
        const tent = (x, y, s, col) => { c.save(); c.translate(x, y); c.scale(s, s); const b = col || '#d9c8a0'; c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(4, 2, 40, 5, 0, 0, 6.3); c.fill();
            c.beginPath(); c.moveTo(-32, 0); c.lineTo(0, -46); c.lineTo(32, 0); c.closePath(); c.fillStyle = lg(-30, 0, 30, 0, SH(b, 22), SH(b, -30), b); c.fill(); c.strokeStyle = 'rgba(30,20,10,.8)'; c.lineWidth = 1.4; c.stroke();
            c.fillStyle = 'rgba(20,10,5,.85)'; c.beginPath(); c.moveTo(-7, 0); c.lineTo(0, -19); c.lineTo(7, 0); c.fill(); c.strokeStyle = '#3a2615'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -46); c.lineTo(0, -58); c.stroke(); c.fillStyle = '#b81c1c'; c.beginPath(); c.moveTo(0, -58); c.lineTo(11, -55); c.lineTo(0, -51); c.fill(); c.restore(); };
        const tree = (x, y, s) => { c.fillStyle = '#2a1c10'; c.fillRect(x - 2.2 * s, y - 16 * s, 4.4 * s, 16 * s); const blob = (dx, dy, rx, ry, a, b) => { const gq = c.createRadialGradient(x + dx - rx * .3, y + dy - ry * .35, 2, x + dx, y + dy, Math.max(rx, ry)); gq.addColorStop(0, a); gq.addColorStop(1, b); c.fillStyle = gq; c.beginPath(); c.ellipse(x + dx, y + dy, rx, ry, 0, 0, 6.3); c.fill(); };
            const TC = { dawn: '#4d6038', day: '#4f7f3a', dusk: '#3a4a2e', night: '#1c2e28', storm: '#3c4e3a', fire: '#3e2c1a' }[sp.tone || 'day'] || '#4f7f3a', g1 = SH(TC, -30), g2 = SH(TC, 22); blob(-8 * s, -26 * s, 13 * s, 17 * s, g2, g1); blob(9 * s, -28 * s, 13 * s, 17 * s, g2, g1); blob(0, -40 * s, 15 * s, 19 * s, SH(TC, 40), g1); };
        const hero = (x, y, s, cloak, o) => { o = o || {}; c.save(); c.translate(x, y); c.scale(s * (o.dir || 1), s);
            c.fillStyle = 'rgba(0,0,0,.26)'; c.beginPath(); c.ellipse(0, 2, 16, 3, 0, 0, 6.3); c.fill();
            const cl = cloak || '#a8201a'; c.beginPath(); c.moveTo(-6, -42); c.quadraticCurveTo(-30 - Math.sin(x) * 4, -22, -24, 3); c.lineTo(7, 1); c.lineTo(6, -42); c.closePath(); c.fillStyle = lg(-24, -40, 6, 2, SH(cl, 22), SH(cl, -34)); c.fill();
            c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-8 - k * 4, -38); c.quadraticCurveTo(-16 - k * 5, -18, -12 - k * 4, 1); c.stroke(); }
            c.fillStyle = lg(-6, 0, 7, 0, '#9aa2ac', '#4a5058', '#c9ced6'); c.fillRect(-5.5, -40, 11.5, 40); c.fillStyle = '#3a2615'; c.fillRect(-5.5, -17, 11.5, 2.2); c.fillStyle = '#d6b24a'; c.fillRect(-1.2, -17.5, 2.4, 3);
            c.fillStyle = '#d8ac82'; c.beginPath(); c.arc(0, -46, 5.6, 0, 6.3); c.fill();
            c.fillStyle = lg(-7, -56, 7, -44, '#e6eaef', '#6c727a'); c.beginPath(); c.arc(0, -47, 7, Math.PI, 0); c.lineTo(7, -44); c.lineTo(-7, -44); c.fill(); c.fillStyle = cl; c.beginPath(); c.moveTo(-1, -54); c.quadraticCurveTo(-12, -62, -14, -50); c.quadraticCurveTo(-8, -54, -1, -52); c.fill();
            c.strokeStyle = '#eef0f3'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(10, -6); c.lineTo(35, -66); c.stroke(); c.strokeStyle = '#2a1608'; c.lineWidth = .9; c.stroke(); c.fillStyle = '#d6b24a'; c.fillRect(7, -9, 7, 2.4);
            if (o.shield) { c.fillStyle = o.shield === 'senyera' ? '#e6b800' : o.shield; c.beginPath(); c.moveTo(-19, -38); c.lineTo(-4, -38); c.lineTo(-4, -16); c.lineTo(-11.5, -6); c.lineTo(-19, -16); c.fill(); if (o.shield === 'senyera') { c.fillStyle = '#b81c1c'; for (let i = 0; i < 4; i++) c.fillRect(-19 + i * 3.7, -38, 1.9, 24); } c.strokeStyle = '#2a1608'; c.lineWidth = 1; c.stroke(); }
            c.restore(); };
        const army = (x, y, w, rows, s, col, o) => { o = o || {}; for (let r = 0; r < rows; r++) for (let i = 0; i < w; i++) { const xx = x + i * 14 * s + (r % 2) * 7 * s + (R() - .5) * 3, yy = y + r * 9 * s; const k = depth(yy); (o.horse ? horse : man)(xx, yy, s * k * (o.horse ? .9 : 1), col, { helm: true, shield: o.shield, dir: o.dir }); } };
        const fire = (x, y, s) => { for (let i = 0; i < 9; i++) { const g2 = c.createRadialGradient(x + rn(-12, 12) * s, y - i * 6 * s, 1, x, y - i * 7 * s, 24 * s); g2.addColorStop(0, 'rgba(255,230,120,.9)'); g2.addColorStop(.5, 'rgba(240,110,30,.6)'); g2.addColorStop(1, 'rgba(120,20,10,0)'); c.fillStyle = g2; c.beginPath(); c.arc(x + rn(-8, 8) * s, y - i * 8 * s, 22 * s, 0, 6.3); c.fill(); } c.save(); c.filter = 'blur(7px)'; c.fillStyle = 'rgba(30,20,20,.6)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(x + i * 12 * s, y - 90 * s - i * 26 * s, 36 * s, 20 * s, 0, 0, 6.3); c.fill(); } c.restore(); };
        const smoke = (x, y, s) => { c.save(); c.filter = 'blur(8px)'; c.fillStyle = 'rgba(60,56,52,.45)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(x + i * 10 * s, y - i * 26 * s, 20 * s + i * 4, 14 * s + i * 2, 0, 0, 6.3); c.fill(); } c.restore(); };
        const wall = (x1, x2, y, s, col) => { c.fillStyle = col || INK; const n = Math.max(2, Math.round((x2 - x1) / 150)); c.fillRect(x1, y - 46 * s, x2 - x1, 46 * s); for (let x = x1; x < x2; x += 14 * s) c.fillRect(x, y - 54 * s, 8 * s, 8 * s); for (let i = 0; i <= n; i++) { const tx = x1 + (x2 - x1) * i / n; c.fillRect(tx - 15 * s, y - 84 * s, 30 * s, 84 * s); for (let k = -15; k < 15; k += 10) c.fillRect(tx + k * s, y - 92 * s, 6 * s, 8 * s); c.beginPath(); c.moveTo(tx - 19 * s, y - 84 * s); c.lineTo(tx, y - 112 * s); c.lineTo(tx + 19 * s, y - 84 * s); c.fill(); } c.fillStyle = 'rgba(255,200,110,.8)'; for (let i = 0; i <= n; i++) { const tx = x1 + (x2 - x1) * i / n; c.fillRect(tx - 2 * s, y - 66 * s, 4 * s, 9 * s); } };
        const cliff = (side, h, col, w) => { c.fillStyle = col || INK; c.beginPath(); const x0 = side === 'l' ? 0 : W; c.moveTo(x0, H); c.lineTo(x0, hz - h); let x = x0, y = hz - h; for (let i = 0; i < 14; i++) { x += (side === 'l' ? 1 : -1) * (w || 420) / 14; y += (h * 1.2 / 14) + (R() - .35) * 28; c.lineTo(x, y); } c.lineTo(x, H); c.fill(); c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(x0, hz - h); for (let i = 0; i < 10; i++) c.lineTo(x0 + (side === 'l' ? 1 : -1) * i * 30, hz - h + i * 10 + R() * 14); c.lineTo(x0, hz - h + 40); c.fill(); };
        const path = (x0, x1, col) => { c.fillStyle = col || 'rgba(200,180,140,.5)'; c.beginPath(); c.moveTo(x0 - 120, H); c.bezierCurveTo(x0 - 80, H * .8, x1 + 90, H * .72, x1 - 8, hz + 8); c.lineTo(x1 + 8, hz + 8); c.bezierCurveTo(x1 + 110, H * .72, x0 + 150, H * .8, x0 + 140, H); c.fill(); };
        const treb = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-26, 0); c.lineTo(-8, -50); c.moveTo(26, 0); c.lineTo(8, -50); c.moveTo(-8, -50); c.lineTo(8, -50); c.moveTo(0, -50); c.lineTo(34, -88); c.moveTo(0, -50); c.lineTo(-30, -26); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(-30, -22, 7, 0, 6.3); c.fill(); c.restore(); };
        const reeds = (x, y, s) => { c.strokeStyle = INK; c.lineWidth = 1.4 * s; for (let i = 0; i < 14; i++) { const a = x + (R() - .5) * 60 * s, hh = (20 + R() * 28) * s; c.beginPath(); c.moveTo(a, y); c.quadraticCurveTo(a + (R() - .5) * 8, y - hh / 2, a + (R() - .5) * 14, y - hh); c.stroke(); } };
        const crescent = (x, y, s) => { flagOf(x, y, s, '#a8201a', ''); c.fillStyle = '#f2e6b8'; c.beginPath(); c.arc(x + 12 * s, y - 38 * s, 5 * s, 0.6, 5.7); c.fill(); };
        const hallBg = () => { const fl = hz; let g2 = c.createLinearGradient(0, 0, 0, fl); g2.addColorStop(0, '#1a110b'); g2.addColorStop(1, '#3a2818'); c.fillStyle = g2; c.fillRect(0, 0, W, fl + 2);
            const n = 5, aw = W / n; for (let i = 0; i < n; i++) { const x0 = i * aw + aw * .16, x1 = (i + 1) * aw - aw * .16, top = fl * .2; c.fillStyle = '#0b1024'; c.beginPath(); c.moveTo(x0, fl * .86); c.lineTo(x0, top + (x1 - x0) / 2); c.arc((x0 + x1) / 2, top + (x1 - x0) / 2, (x1 - x0) / 2, Math.PI, 0); c.lineTo(x1, fl * .86); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,230,.7)'; for (let k = 0; k < 8; k++) c.fillRect(x0 + R() * (x1 - x0), top + R() * (fl * .5), 1.6, 1.6); c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x0, fl * .86); c.lineTo(x0, top + (x1 - x0) / 2); c.arc((x0 + x1) / 2, top + (x1 - x0) / 2, (x1 - x0) / 2, Math.PI, 0); c.lineTo(x1, fl * .86); c.stroke(); }
            for (let i = 0; i <= n; i++) { const x = i * aw; c.fillStyle = '#2a1c12'; c.fillRect(x - 17, fl * .14, 34, fl * .78); c.fillStyle = '#3d2a1a'; c.fillRect(x - 24, fl * .12, 48, 14); c.fillRect(x - 24, fl * .86, 48, 14); c.fillStyle = 'rgba(255,200,120,.1)'; c.fillRect(x - 12, fl * .14, 6, fl * .72); }
            g2 = c.createLinearGradient(0, fl, 0, H); g2.addColorStop(0, '#46321f'); g2.addColorStop(1, '#150c07'); c.fillStyle = g2; c.fillRect(0, fl, W, H - fl);
            c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.2; for (let i = -12; i <= 12; i++) { c.beginPath(); c.moveTo(W / 2 + i * 38, fl); c.lineTo(W / 2 + i * 150, H); c.stroke(); } for (let k = 1; k < 9; k++) { const y = fl + (H - fl) * Math.pow(k / 9, 1.7); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } };
        const torch = (x, y, s) => { const r = 150 * s, gg = c.createRadialGradient(x, y - 30 * s, 4, x, y - 30 * s, r); gg.addColorStop(0, 'rgba(255,190,90,.55)'); gg.addColorStop(1, 'rgba(255,150,40,0)'); c.fillStyle = gg; c.fillRect(x - r, y - 30 * s - r, r * 2, r * 2); c.strokeStyle = INK; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 34 * s); c.stroke(); c.fillStyle = '#ffb347'; c.beginPath(); c.moveTo(x - 7 * s, y - 34 * s); c.quadraticCurveTo(x - 9 * s, y - 52 * s, x, y - 66 * s); c.quadraticCurveTo(x + 9 * s, y - 50 * s, x + 7 * s, y - 34 * s); c.fill(); c.fillStyle = '#fff1b0'; c.beginPath(); c.ellipse(x, y - 42 * s, 3 * s, 7 * s, 0, 0, 6.3); c.fill(); };
        const table = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#5b1a14'; c.beginPath(); c.moveTo(-300, 0); c.lineTo(300, 0); c.lineTo(230, -34); c.lineTo(-230, -34); c.closePath(); c.fill(); c.fillStyle = '#d8c48e'; c.beginPath(); c.moveTo(-296, 0); c.lineTo(296, 0); c.lineTo(292, 6); c.lineTo(-292, 6); c.fill(); c.fillStyle = '#2a140c'; c.fillRect(-285, 6, 12, 40); c.fillRect(273, 6, 12, 40); for (let i = -6; i <= 6; i++) { c.fillStyle = '#c9a54a'; c.beginPath(); c.ellipse(i * 36, -14 - (Math.abs(i) < 3 ? 0 : 1), 5, 2.5, 0, 0, 6.3); c.fill(); c.fillStyle = INK; c.fillRect(i * 36 - 2, -28, 4, 12); } c.restore(); };
        const dispatch = { hall: 0, wall: 0, cliff: 0, path: 0, torch, table, treb, reeds, crescent, ship, castle, man, horse, army, fire, tent, tree, hero, flag: (x, y, s, col, k) => flagOf(x, y, s, col, k), smoke };
        (sp.items || []).forEach(it => { if (it.k === 'cliff') cliff(it.side, it.h || 120, it.col, it.w); if (it.k === 'path') path(it.x0 * W, it.x1 * W, it.col); if (it.k === 'hall') hallBg(); if (it.k === 'wall') wall(it.x * W, it.x2 * W, it.y * H, it.s || 1, it.col); });
        (sp.items || []).slice().sort((a, b) => (a.y || 0) - (b.y || 0)).forEach(it => { const f = dispatch[it.k]; if (!f) return; const x = it.x * W, y = (it.y === undefined ? .8 : it.y) * H; if (it.k === 'ship') f(x, y, it.s || 1, it.flag, it.dir); else if (it.k === 'castle') f(x, y, it.s || 1, it.col, it.flag); else if (it.k === 'army') f(x, y, it.w || 8, it.rows || 3, it.s || 1, it.col || INK, it); else if (it.k === 'fire') f(x, y, it.s || 1); else if (it.k === 'smoke') f(x, y, it.s || 1); else if (it.k === 'tent') f(x, y, it.s || 1, it.col); else if (it.k === 'tree') f(x, y, it.s || 1); else if (it.k === 'hero') f(x, y, it.s || 1.3, it.cloak, it); else if (it.k === 'flag') f(x, y, it.s || 1, it.col, it.kind); else if (it.k === 'horse') f(x, y, it.s || 1, it.col || INK, it); else if (it.k === 'man') f(x, y, it.s || 1, it.col || INK, it); else if (['treb', 'reeds', 'crescent', 'torch', 'table'].includes(it.k)) f(x, y, it.s || 1); });
        // painterly finish: atmospheric lift on far silhouettes, brush strokes, bloom, grain, vignette, border
        { const id = c.getImageData(0, 0, W, H), d = id.data, far = c.createLinearGradient(0, 0, 1, 0) && T.far, fr = parseInt(far.slice(1, 3), 16), fg = parseInt(far.slice(3, 5), 16), fb = parseInt(far.slice(5, 7), 16);
            for (let y = 0; y < H; y++) { const k = y > hz - 70 && y < hz + (H - hz) * .55 ? Math.max(0, 1 - Math.abs(y - hz) / ((H - hz) * .55)) * .42 : 0; if (!k) continue; for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, lum = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; if (lum < 62) { const m = k * (1 - lum / 62); d[i] += (fr - d[i]) * m; d[i + 1] += (fg - d[i + 1]) * m; d[i + 2] += (fb - d[i + 2]) * m; } } }
            c.putImageData(id, 0, 0); }
        { const id = c.getImageData(0, 0, W, H), d = id.data, N = Math.round(W * H / 85); c.save(); c.lineCap = 'round';
            for (let i = 0; i < N; i++) { const x = R() * W | 0, y = R() * H | 0, k = (y * W + x) * 4, ang = Math.sin(x * .011 + y * .007) * .9 + (R() - .5) * .6, len = 4 + R() * 9, wd = 1.6 + R() * 2.6, cx = Math.cos(ang) * len / 2, cy = Math.sin(ang) * len / 2; c.globalAlpha = .34; c.strokeStyle = `rgb(${d[k]},${d[k + 1]},${d[k + 2]})`; c.lineWidth = wd; c.beginPath(); c.moveTo(x - cx, y - cy); c.lineTo(x + cx, y + cy); c.stroke(); }
            c.restore(); }
        g = c.createRadialGradient(sx, sy, 6, sx, sy, 260); g.addColorStop(0, T.sun + '66'); g.addColorStop(1, T.sun + '00'); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
        { const id = c.getImageData(0, 0, W, H), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (R() - .5) * 11; d[i] += n; d[i + 1] += n; d[i + 2] += n; } c.putImageData(id, 0, 0); }
        c.fillStyle = 'rgba(196,150,86,.14)'; c.globalCompositeOperation = 'multiply'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
        g = c.createRadialGradient(W / 2, H / 2, H * .38, W / 2, H / 2, H * .98); g.addColorStop(0, 'rgba(30,16,6,0)'); g.addColorStop(1, 'rgba(30,16,6,.55)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        if (!sp.noFrame) { c.strokeStyle = '#241608'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8); c.strokeStyle = '#d9ac45'; c.lineWidth = 1.6; c.strokeRect(14, 14, W - 28, H - 28); c.strokeStyle = 'rgba(217,172,69,.35)'; c.lineWidth = 1; c.strokeRect(19, 19, W - 38, H - 38); }
    }
    window.paintScene33 = paintScene;

    // ------------------------------------------------------------------ screens
    const css = document.createElement('style'); css.textContent = `
#cs33{position:fixed;inset:0;z-index:100001;display:none;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 40%,#3a2a1a,#0e0805 80%);font-family:'IM Fell English',Georgia,serif;color:#2a1a0a}
#cs33.on{display:flex}
#cs33 .pg{position:relative;width:min(1180px,96vw);height:min(720px,94vh);display:grid;grid-template-columns:1fr 1fr;gap:0;border:3px solid #7e5a1d;border-radius:8px;overflow:hidden;box-shadow:0 0 0 2px #1c1209,0 18px 60px #000;background:linear-gradient(135deg,#e8d5a6,#d3b97c 60%,#bfa266)}
#cs33 .pg.one{grid-template-columns:1fr}
#cs33 .L{position:relative;background:#120b06;display:flex;align-items:center;justify-content:center;min-height:0}
#cs33 .L canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#cs33 .Rt{padding:22px 28px;overflow-y:auto;min-height:0;display:flex;flex-direction:column}
#cs33 .kick{font-family:'Texturina','IM Fell English SC',Georgia,serif;letter-spacing:.28em;text-transform:uppercase;font-size:12px;color:#7a4a12}
#cs33 h1{font-family:var(--hf);font-size:36px;margin:4px 0 2px;color:#3a1c06;line-height:1.05}
#cs33 h2{font-family:'Texturina',Georgia,serif;font-size:21px;margin:14px 0 6px;color:#4a2408}
#cs33 p{font-size:16.5px;line-height:1.42;margin:7px 0}
#cs33 .obj{font-size:15.5px;margin:3px 0 3px 4px}
#cs33 .obj:before{content:'⚔ ';color:#8a1a14}
#cs33 .btn{display:inline-block;font-family:'Texturina','Cinzel',Georgia,serif;font-weight:700;letter-spacing:.16em;text-transform:uppercase;font-size:13px;padding:10px 24px;margin:6px 8px 0 0;cursor:pointer;color:#fbe9b4;background:linear-gradient(180deg,#8a2a18,#5a160c);border:1px solid #2a0a04;border-radius:3px;box-shadow:inset 0 1px 0 rgba(255,220,160,.35),0 2px 4px rgba(0,0,0,.4)}
#cs33 .btn:hover{filter:brightness(1.18)}#cs33 .btn.alt{background:linear-gradient(180deg,#5a4a2a,#33281a)}
#cs33 .btn.dis{opacity:.45;pointer-events:none}
#cs33 .ch{display:block;text-align:left;margin:9px 0;padding:11px 14px;cursor:pointer;background:rgba(255,248,226,.55);border:1px solid #7e5a1d;border-left:5px solid #8a2a18;border-radius:3px;font-size:16px}
#cs33 .ch:hover{background:rgba(255,236,190,.9)}#cs33 .ch b{display:block;font-family:'Texturina',Georgia,serif;color:#5a1a0c;margin-bottom:2px}
#cs33 .ch small{display:block;color:#5a4a30;font-size:13.5px;font-style:italic}
#cs33 .dnote33{font-size:12.5px;font-style:italic;color:#5a4a30;margin:-6px 0 10px}#cs33 .dif33{display:flex;gap:8px;align-items:center;margin:0 0 12px;font-size:14px;color:#5a4a30}#cs33 .dif33 b{cursor:pointer;padding:4px 14px;border:1px solid #7e5a1d;border-radius:3px;background:rgba(255,248,226,.5);color:#3a2610;font-weight:normal}#cs33 .dif33 b.on{background:#6a1a0e;color:#fbe9b4}
#cs33 .card{display:flex;gap:12px;align-items:center;padding:12px 14px;margin:10px 0;border:1px solid #7e5a1d;border-radius:4px;background:rgba(255,248,226,.5);cursor:pointer}
#cs33 .card.sel{background:rgba(255,230,170,.95);border-color:#8a2a18;box-shadow:0 0 0 2px #8a2a18}
#cs33 .card.off{opacity:.5;cursor:default}
#cs33 .card img.flag34{height:50px;flex:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.45))}#cs33 .forces{display:flex;gap:18px;flex-wrap:wrap;margin:14px 0 4px;padding:10px 12px;border:1px solid #9b7a3a;border-radius:3px;background:rgba(255,248,226,.35)}#cs33 .forces div{text-align:center;font-size:12px;color:#3a2610;min-width:70px}#cs33 .forces img{height:62px;display:block;margin:0 auto 4px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.4))}#cs33 .forces small{display:block;font-size:10px;letter-spacing:1px;text-transform:uppercase;color:#7a5a2a}
#cs33 .card svg{width:46px;height:50px;flex:none}
#cs33 .card b{font-family:'Texturina',Georgia,serif;font-size:18px;color:#3a1c06}
#cs33 .card small{display:block;font-size:13px;color:#5a4a30}
#cs33 .ms{display:flex;gap:10px;align-items:center;padding:7px 10px;margin:4px 0;border-radius:3px;background:rgba(255,248,226,.45);cursor:pointer;font-size:15.5px}
#cs33 .ms.lock{opacity:.4;cursor:default}#cs33 .ms:not(.lock):hover{background:rgba(255,230,170,.9)}
#cs33 .ms i{font-style:normal;font-family:'Texturina',Georgia,serif;width:24px;height:24px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:#6a1a0e;color:#fbe9b4;font-size:13px;flex:none}
#cs33 .ms.done i{background:#2e5a22}
#cs33 .x{position:absolute;right:12px;top:6px;cursor:pointer;font-size:26px;color:#6a1a0e;z-index:3}
#co33{position:fixed;left:10px;top:92px;z-index:60;width:270px;display:none;font-family:'IM Fell English',Georgia,serif;color:#f6e6bc;background:linear-gradient(180deg,rgba(40,26,14,.92),rgba(22,14,8,.92));border:1px solid #9a7326;border-radius:5px;padding:8px 12px;box-shadow:0 3px 12px rgba(0,0,0,.6)}
#co33 .t{font-family:'Texturina',Georgia,serif;letter-spacing:.2em;font-size:11px;color:#e6c675;text-transform:uppercase;border-bottom:1px solid #6a4a16;padding-bottom:3px;margin-bottom:4px}
#co33 .o{font-size:14.5px;line-height:1.25;margin:3px 0}#co33 .o.d{color:#8fd18a;text-decoration:line-through;opacity:.8}#co33 .o:before{content:'◇ ';color:#e6c675}#co33 .o.d:before{content:'◆ ';color:#8fd18a}
#co33 .tm{font-size:12px;color:#c9b27a;margin-top:4px}
@media (max-width:900px){#cs33 .pg{grid-template-columns:1fr;grid-template-rows:200px 1fr}}`; document.head.appendChild(css);
    const root = document.createElement('div'); root.id = 'cs33'; document.body.appendChild(root);
    const hud = document.createElement('div'); hud.id = 'co33'; document.body.appendChild(hud);
    const flagOf = (civ, h) => { try { return window.FLAGS34 ? FLAGS34.html(civ, h || 54, true) : crest(civ); } catch (e) { return crest(civ); } };
    const civName = k => { const n = (((typeof CIV_DEFS !== 'undefined' ? CIV_DEFS : window.CIV_DEFS) || {})[k] || {}).name; return n && n !== k ? n : String(k).charAt(0).toUpperCase() + String(k).slice(1); };
    const forcesHtml = (camp, m) => {
        const f = (civ, tag, kind) => `<div>${flagOf(civ, 62)}<b>${esc(civName(civ))}</b><small>${tag}</small></div>`;
        let o = f(m.civ || camp.civ, 'You', 'p');
        (m.enemies || []).forEach(en => { o += f(en.civ, (en.team || 2) === 1 ? 'Ally' : 'Enemy'); });
        return `<div class="forces">${o}</div>`;
    };
    const crest = civ => { try { return NEWCREST28.build(civ, '#fff'); } catch (e) { return ''; } };
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const paras = a => (Array.isArray(a) ? a : [a]).map(t => `<p>${t}</p>`).join('');
    let selCamp = null;
    function show(html, opts) { root.innerHTML = html; root.classList.add('on'); }
    function hide() { root.classList.remove('on'); root.innerHTML = ''; }
    const scene = (spec, r) => { const cv = r.querySelector('canvas'); if (!cv || !spec) return; const L = r.querySelector('.L'); const w = 760, h = Math.max(300, Math.min(1100, Math.round(w * (L.clientHeight || 640) / (L.clientWidth || 580)))); paintScene(cv, Object.assign({}, spec, { w, h })); };

    window.CAMP33H = { show, hide, root, prog, esc, paras, flagOf, civName, persist, CAMPAIGNS, get save() { return SAVE; }, viewBrief: (c, i) => viewBrief(c, i), viewBackup: () => viewBackup(), reset: id => { delete SAVE[id]; persist(); }, oldList: () => viewListOld() };
    function viewList() { if (window.CMAP36 && !window.CMAP36.off) { window.CMAP36.open(); return; } viewListOld(); }
    function viewListOld() {
        const ids = Object.keys(CAMPAIGNS); if (!selCamp || !CAMPAIGNS[selCamp]) selCamp = ids[0];
        const camp = CAMPAIGNS[selCamp], P = prog(selCamp);
        const cards = ids.map(id => { const c = CAMPAIGNS[id]; return `<div class="card ${id === selCamp ? 'sel' : ''}" data-c="${id}">${flagOf(c.civ, 54)}<div><b>${esc(c.title)}</b><small>${esc(c.years)} · ${c.missions.length} missions</small></div></div>`; }).join('') +
            (window.CAMPAIGNS_SOON || []).map(s => `<div class="card off">${s.civ ? flagOf(s.civ, 54) : ''}<div><b>${esc(s.title)}</b><small>${esc(s.years)} · coming</small></div></div>`).join('');
        let unlocked = true;
        const ms = camp.missions.map((m, i) => { const done = !!P.done[m.id], open = i === 0 || !!P.done[camp.missions[i - 1].id] || done; return `<div class="ms ${done ? 'done' : ''} ${open ? '' : 'lock'}" data-m="${i}"><i>${done ? '✓' : i + 1}</i><span><b>${esc(m.title)}</b> — ${esc(m.year)}</span></div>`; }).join('');
        show(`<div class="pg"><div class="x" id="cs-x">×</div><div class="Rt" style="border-right:2px solid #7e5a1d;background:rgba(0,0,0,.05)"><div class="kick">Campaigns</div><h1>Choose your tale</h1>${cards}</div>
          <div class="Rt"><div class="kick">${esc(camp.years)}</div><h1>${esc(camp.title)}</h1>${paras(camp.blurb)}<h2>Missions</h2>${ms}<div style="margin-top:auto;padding-top:10px"><span class="btn" id="cs-play">${Object.keys(P.done).length ? 'Continue' : 'Begin'} campaign</span>${Object.keys(P.done).length ? '<span class="btn alt" id="cs-reset">Restart</span>' : ''}<span class="btn alt" id="cs-backup">Save / Load progress</span></div></div></div>`);
        root.querySelector('#cs-backup').onclick = viewBackup;
        root.querySelectorAll('.card[data-c]').forEach(e => e.onclick = () => { selCamp = e.dataset.c; viewList(); });
        root.querySelectorAll('.ms:not(.lock)').forEach(e => e.onclick = () => viewBrief(camp, +e.dataset.m));
        root.querySelector('#cs-x').onclick = hide;
        root.querySelector('#cs-play').onclick = () => { const k = camp.missions.findIndex(m => !P.done[m.id]); viewBrief(camp, k < 0 ? 0 : k); };
        const rs = root.querySelector('#cs-reset'); if (rs) rs.onclick = () => { if (confirm('Erase your progress in this campaign?')) { delete SAVE[camp.id]; persist(); viewList(); } };
    }
    // ---- backing up campaign progress: a save code / file that can be loaded on any device or web address
    function saveCode() { try { return btoa(unescape(encodeURIComponent(JSON.stringify({ aok: 1, save: SAVE, diff: localStorage.getItem('aok_campdiff33') })))); } catch (e) { return ''; } }
    function loadCode(txt) {
        const d = JSON.parse(decodeURIComponent(escape(atob(String(txt).replace(/\s+/g, ''))))); if (!d || d.aok !== 1 || typeof d.save !== 'object') throw new Error('bad');
        SAVE = d.save; persist(); if (d.diff) setDiff(d.diff);
    }
    function viewBackup() {
        const n = Object.keys(SAVE).reduce((a, k) => a + Object.keys((SAVE[k] || {}).done || {}).length, 0);
        show(`<div class="pg one"><div class="x" id="cs-x">×</div><div class="Rt" style="max-width:720px;margin:auto"><div class="kick">Your progress</div><h1>Save / Load</h1>
          <p>Your campaign progress is kept in this browser, for this web address (${n} mission${n === 1 ? '' : 's'} won so far). It survives closing or reloading the page. It does <b>not</b> follow you to another browser, another device, or a different link (for example the file on your computer vs. the GitHub page), and clearing your browser's site data erases it.</p>
          <p>To keep it safe or move it: <b>Download</b> a save file (or copy the code), and later <b>Load</b> it back.</p>
          <textarea id="bk-code" style="width:100%;height:90px;font:11px monospace;border:1px solid #7e5a1d;background:#f3e6c4;color:#3a2a14" placeholder="Paste a save code here to load it"></textarea>
          <div id="bk-msg" style="min-height:20px;margin:6px 0;color:#7a2a14;font-style:italic"></div>
          <div><span class="btn" id="bk-dl">Download save file</span><span class="btn alt" id="bk-copy">Copy code</span><span class="btn alt" id="bk-load">Load code</span><span class="btn alt" id="bk-file">Load file…</span><span class="btn alt" id="bk-back">Back</span></div>
          <input type="file" id="bk-fi" accept=".txt,.json,.aok" style="display:none"></div></div>`);
        const q = s => root.querySelector(s), ta = q('#bk-code'), msg = t => { q('#bk-msg').textContent = t; };
        q('#cs-x').onclick = hide; q('#bk-back').onclick = viewList;
        q('#bk-dl').onclick = () => { const code = saveCode(); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([code], { type: 'text/plain' })); a.download = 'age-of-kingdoms-save.txt'; document.body.appendChild(a); a.click(); a.remove(); msg('Save file downloaded. Keep it somewhere safe.'); };
        q('#bk-copy').onclick = () => { const code = saveCode(); ta.value = code; ta.select(); try { navigator.clipboard.writeText(code).then(() => msg('Code copied.'), () => msg('Code is in the box above: copy it by hand (Ctrl+C).')); } catch (e) { msg('Code is in the box above: copy it by hand (Ctrl+C).'); } };
        const doLoad = txt => { try { loadCode(txt); msg('Progress loaded.'); setTimeout(viewList, 700); } catch (e) { msg('That does not look like a valid save code.'); } };
        q('#bk-load').onclick = () => doLoad(ta.value);
        q('#bk-file').onclick = () => q('#bk-fi').click();
        q('#bk-fi').onchange = ev => { const f = ev.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => doLoad(r.result); r.readAsText(f); };
    }
    // ask the browser not to throw the saves away when it is short on space
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { }
    function vetNote(camp, mi) { try { const prev = camp.missions[mi - 1], vs = prev && prog(camp.id).vets && prog(camp.id).vets[prev.id]; return vs && vs.length ? `<p style="font-style:italic;color:#5a4a30">★ ${vs.length} veteran${vs.length > 1 ? 's' : ''} of the last battle will fight beside you.</p>` : ''; } catch (e) { return ''; } }
    function viewBrief(camp, mi) {
        const m = camp.missions[mi], P = prog(camp.id);
        const pre = (m.intro || []).filter(x => !x.if || P.flags[x.if]);
        const body = paras(typeof m.briefing === 'function' ? m.briefing(P.flags) : m.briefing);
        const objs = (m.objectives || []).filter(o => !o.hidden).map(o => { const opt = o.optional || (o.type === 'kills' && o.required !== true); return `<div class="obj">${esc(o.text)}${opt ? ' <i style="opacity:.7">(optional)</i>' : ''}</div>`; }).join('');
        show(`<div class="pg"><div class="x" id="cs-x">×</div><div class="L"><canvas></canvas></div><div class="Rt"><div class="kick">${esc(camp.title)} · Mission ${mi + 1} of ${camp.missions.length}</div><h1>${esc(m.title)}</h1><div class="kick" style="color:#5a4a30">${esc(m.year)} — ${esc(m.place)}</div>${body}${forcesHtml(camp, m)}${vetNote(camp, mi)}<h2>Objectives</h2>${objs}${m.hint ? `<p style="font-style:italic;color:#5a4a30">${m.hint}</p>` : ''}<div style="margin-top:auto;padding-top:12px"><span class="btn" id="cs-go">Begin mission</span><span class="btn alt" id="cs-back">Back</span></div></div></div>`);
        scene(m.scene, root); root.querySelector('#cs-x').onclick = hide;
        { const bar = document.createElement('div'); bar.className = 'dif33'; const cur = getDiff(); bar.innerHTML = '<span>Difficulty</span>' + Object.keys(DIFF33).map(k => `<b data-d="${k}" class="${k === cur ? 'on' : ''}">${DIFF33[k].name}</b>`).join(''); const go = root.querySelector('#cs-go'); go.parentNode.insertBefore(bar, go.parentNode.firstChild === go ? go : go); const note = document.createElement('div'); note.className = 'dnote33'; const DN = { easy: 'Easy: weaker enemies and slower attacks, more starting resources, +10 extra soldiers at the start, shorter goals.', medium: 'Medium: somewhat weaker enemies, a few extra soldiers and resources.', hard: 'Hard: the original tuning. No extra help.' }; const upd = () => { note.textContent = DN[getDiff()] || ''; }; upd(); bar.after(note); bar.onclick = ev => { const t = ev.target.closest('[data-d]'); if (!t) return; setDiff(t.dataset.d); bar.querySelectorAll('b').forEach(x => x.classList.toggle('on', x === t)); upd(); }; }
        root.querySelector('#cs-back').onclick = viewList; root.querySelector('#cs-go').onclick = () => startMission(camp, mi);
    }
    // a dialog: {title, kick, text, scene, choices:[{text, note, set:{}, do:[actions]}]}  (also used between missions)
    function viewDialog(dlg, done, inGame) {
        const ch = (dlg.choices || [{ text: 'Continue' }]);
        const opts = ch.map((c, i) => (dlg.choices ? `<div class="ch" data-i="${i}"><b>${esc(c.text)}</b>${c.note ? `<small>${esc(c.note)}</small>` : ''}</div>` : `<span class="btn" data-i="0">Continue</span>`)).join('');
        show(`<div class="pg ${dlg.scene ? '' : 'one'}">${dlg.scene ? '<div class="L"><canvas></canvas></div>' : ''}<div class="Rt"><div class="kick">${esc(dlg.kick || '')}</div><h1>${esc(dlg.title || '')}</h1>${paras(dlg.text || '')}<div style="margin-top:auto;padding-top:12px">${opts}</div></div></div>`);
        if (dlg.scene) scene(dlg.scene, root);
        root.querySelectorAll('[data-i]').forEach(e => e.onclick = () => { const c = ch[+e.dataset.i]; hide(); if (inGame) window.CS_PAUSE = false; done && done(c); });
    }

    // ------------------------------------------------------------------ mission runtime
    const FLAGS = () => RUN ? prog(RUN.camp.id).flags : {};
    const enemyIds = () => Object.keys(factions).filter(k => k !== 'player' && !isAllied(k, 'player'));
    const allyIds = () => Object.keys(factions).filter(k => k !== 'player' && isAllied(k, 'player'));
    const resolveOwner = o => o === 'enemy' ? (enemyIds()[0] || 'bot_1') : (o === 'ally' ? (allyIds()[0] || 'player') : (o || 'player'));
    const tcOf = o => buildings.find(b => b.owner === o && b.type === 'town_center') || buildings.find(b => b.owner === o);
    function place(at, owner) {
        if (!at || at === 'base') { const t = tcOf(resolveOwner(owner)); return t ? { x: t.x + 90, y: t.y + 90 } : { x: MAP_WIDTH / 2, y: MAP_HEIGHT / 2 }; }
        if (at === 'ptc') { const t = tcOf('player'); if (t) return { x: t.x + 70, y: t.y + 70 }; return RUN && RUN.anchor ? { x: RUN.anchor.x, y: RUN.anchor.y } : { x: MAP_WIDTH / 2, y: MAP_HEIGHT / 2 }; }
        if (at.tag && at.fx === undefined) { const tu = units.find(u => u.tag33 === at.tag); if (tu) return { x: tu.x + (at.dx || 0), y: tu.y + (at.dy || 0) }; }
        if (at === 'etc') { const t = tcOf(resolveOwner('enemy')); return t ? { x: t.x, y: t.y } : { x: MAP_WIDTH / 2, y: MAP_HEIGHT / 2 }; }
        if (typeof at === 'string' && at.startsWith('edge')) { const k = at.split(':')[1] || 'n', pt = tcOf('player'); const sx = k === 'e' ? MAP_WIDTH - 90 : k === 'w' ? 90 : (pt ? pt.x : MAP_WIDTH / 2), sy = k === 'n' ? 90 : k === 's' ? MAP_HEIGHT - 90 : (pt ? pt.y : MAP_HEIGHT / 2); return { x: sx, y: sy }; }
        if (at.lerp) { const a = place(at.lerp[0]), b = place(at.lerp[1]), dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1; return { x: a.x + dx * at.t - dy / L * (at.perp || 0) + (at.dx || 0), y: a.y + dy * at.t + dx / L * (at.perp || 0) + (at.dy || 0) }; }
        if (at.from) { const a = place(at.from); return { x: a.x + (at.dx || 0), y: a.y + (at.dy || 0) }; }
        if (at.fx !== undefined) return { x: at.fx * MAP_WIDTH, y: at.fy * MAP_HEIGHT };
        return { x: MAP_WIDTH / 2, y: MAP_HEIGHT / 2 };
    }
    function spawn(sp) {
        const owner = resolveOwner(sp.owner), p = place(sp.at, sp.owner), out = [];
        const nn = (/^(enemy|bot_)/.test(sp.owner || '') && !isAllied(owner, 'player') && RUN && sp.n > 1) ? Math.max(1, Math.round(sp.n * DD().n)) : (sp.n || 1);
        for (let i = 0; i < nn; i++) {
            const a = Math.random() * 6.3, r = (sp.spread || 60) * Math.sqrt(Math.random());
            const u = createUnit(sp.type, owner, Math.max(40, Math.min(MAP_WIDTH - 40, p.x + Math.cos(a) * r)), Math.max(40, Math.min(MAP_HEIGHT - 40, p.y + Math.sin(a) * r)));
            if (sp.hpMul) { u.maxHp *= sp.hpMul; u.hp = u.maxHp; } if (sp.atkMul) u.atk *= sp.atkMul; if (sp.tag) u.tag33 = sp.tag; if (sp.name) u.name33 = sp.name;
            units.push(u); out.push(u);
        }
        if (sp.attack) sendAttack(out, sp.attack === true ? 'ptc' : sp.attack);
        updatePopCaps(); return out;
    }
    // 0.4.12: scripted structures — towers, forts, camps, depots.  build:{type,owner,at,n,r|line,tag,hpMul,garrison:[type,n]}
    function buildStructs(bd) {
        const owner = resolveOwner(bd.owner || 'enemy'), c = place(bd.at, bd.owner), n = bd.n || 1, out = [];
        for (let i = 0; i < n; i++) {
            let x, y;
            if (bd.line) { const k = n > 1 ? i / (n - 1) - .5 : 0, g = bd.gap || 80; x = c.x + Math.cos(bd.line) * k * g * n; y = c.y + Math.sin(bd.line) * k * g * n; }
            else if (n > 1 && bd.r) { const a = i / n * 6.283 + (bd.rot || 0); x = c.x + Math.cos(a) * bd.r; y = c.y + Math.sin(a) * bd.r * .8; }
            else { x = c.x; y = c.y; }
            let ok = false; for (let tr = 0; tr < 60 && !ok; tr++) { const xx = x + (tr ? (Math.random() - .5) * 17 * tr : 0), yy = y + (tr ? (Math.random() - .5) * 17 * tr : 0); let blocked = false; try { blocked = isBlockedForUnit(xx, yy, owner); } catch (e) { } if (!blocked) { x = xx; y = yy; ok = true; } }
            if (!ok) continue;
            if (bd.safe) { const an = RUN && RUN.anchor; if (buildings.some(q => (q.owner === 'player' || isAllied(q.owner, 'player')) && Math.hypot(q.x - x, q.y - y) < 470) || (an && Math.hypot(an.x - x, an.y - y) < 420) || units.some(q => q.owner === 'player' && Math.hypot(q.x - x, q.y - y) < 330)) continue; }
            const b = createBuilding(bd.type, owner, Math.max(60, Math.min(MAP_WIDTH - 60, x)), Math.max(60, Math.min(MAP_HEIGHT - 60, y)), true);
            if (bd.hpMul) { b.maxHp *= bd.hpMul; b.hp = b.maxHp; } if (bd.tag) b.tag33 = bd.tag; buildings.push(b); out.push(b);
            if (bd.garrison) { const gfn = () => { const gl = Array.isArray(bd.garrison[0]) ? bd.garrison : [bd.garrison]; gl.forEach(([t, k]) => { for (let j = 0; j < k; j++) { const u = createUnit(t, owner, b.x + (Math.random() - .5) * 120, b.y + 60 + Math.random() * 60); if (bd.guard) u.amb33 = { id: bd.tag || ('g' + b.id), r: bd.guard, msg: false }; units.push(u); } }); }; if (bd.lazy && RUN) (RUN.lazy = RUN.lazy || []).push({ x: b.x, y: b.y, r: bd.lazy, fn: gfn }); else gfn(); }
        }
        try { updatePopCaps(); } catch (e) { } return out;
    }
    // a ship that already carries its passengers (landing missions)
    function spawnShip(sh) {
        const owner = resolveOwner(sh.owner || 'player'), p = place(sh.at);
        const s = createUnit(sh.type || 'transport_ship', owner, p.x, p.y); if (sh.name) s.name33 = sh.name; if (sh.tag) s.tag33 = sh.tag; s.cargo = s.cargo || [];
        units.push(s);
        (sh.cargo || []).forEach(c => { for (let i = 0; i < (c.n || 1); i++) { if (s.cargo.length >= (UNIT_DEFS[s.type].cap || 10)) break; const u = createUnit(c.type, owner, p.x, p.y); if (c.hpMul) { u.maxHp *= c.hpMul; u.hp = u.maxHp; } if (c.atkMul) u.atk *= c.atkMul; if (c.tag) u.tag33 = c.tag; if (c.name) u.name33 = c.name; if (c.vet) u.vet33 = true; s.cargo.push(u); } });
        updatePopCaps(); return s;
    }
    // hidden groups that spring on you when you come near
    function spawnAmbush(am) {
        const o = resolveOwner(am.owner || 'enemy'), p = place(am.at), id = am.id || ('amb' + (RUN.ambN = (RUN.ambN || 0) + 1)), list = [];
        const types = Array.isArray(am.type) ? am.type : [am.type];
        const nn = Math.max(1, Math.round((am.n || 5) * (RUN ? DD().n : 1)));
        for (let i = 0; i < nn; i++) {
            const a = Math.random() * 6.3, r = (am.spread || 70) * Math.sqrt(Math.random());
            const u = createUnit(types[i % types.length], o, Math.max(40, Math.min(MAP_WIDTH - 40, p.x + Math.cos(a) * r)), Math.max(40, Math.min(MAP_HEIGHT - 40, p.y + Math.sin(a) * r)));
            u.amb33 = { id, r: am.r || 260, msg: am.msg }; units.push(u); list.push(u);
        }
        updatePopCaps(); return list;
    }
    function sendAttack(list, to) { const p = place(to === 'ptc' || !to ? 'ptc' : to); list.forEach(u => { u.wave33 = true; u.state = 'moving'; u.targetEntityId = null; u.targetPos = { x: p.x + (Math.random() - .5) * 90, y: p.y + (Math.random() - .5) * 90 }; }); }
    const mil = u => u.type !== 'villager' && !(UNIT_DEFS[u.type] || {}).isPriest && !(UNIT_DEFS[u.type] || {}).naval && !(UNIT_DEFS[u.type] || {}).canGather;
    function count(c) { // c: {type,n,owner}
        const o = resolveOwner(c.owner); return units.filter(u => u.owner === o && (!c.type || u.type === c.type || (c.type === 'military' && mil(u)))).length;
    }
    let TS33 = 1;
    function cond(c) {
        if (!c) return true;
        if (c.all) return c.all.every(cond); if (c.any) return c.any.some(cond); if (c.not) return !cond(c.not);
        const F = FLAGS();
        if (c.time !== undefined && RUN.t < c.time * TS33) return false;
        if (c.flag !== undefined && !F[c.flag]) return false;
        if (c.noflag !== undefined && F[c.noflag]) return false;
        if (c.obj !== undefined && !RUN.done[c.obj]) return false;
        if (c.kills !== undefined && RUN.kills < c.kills) return false;
        if (c.age !== undefined && factions.player.age < c.age) return false;
        if (c.after !== undefined && !(RUN.doneAt && RUN.doneAt[c.after.obj] !== undefined && RUN.t - RUN.doneAt[c.after.obj] >= c.after.secs * TS33)) return false;
        if (c.ashore !== undefined && units.filter(u => u.owner === 'player' && !u.naval).length < c.ashore) return false;
        if (c.visited !== undefined && !(RUN.visited && RUN.visited[c.visited])) return false;
        if (c.ambushed !== undefined && !(RUN.ambFired && RUN.ambFired[c.ambushed])) return false;
        if (c.units) { if (count(c.units) < (c.units.n || 1)) return false; }
        if (c.bld) { const o = resolveOwner(c.bld.owner); if (buildings.filter(b => b.owner === o && b.built && (!c.bld.type || b.type === c.bld.type)).length < (c.bld.n || 1)) return false; }
        if (c.tcHp !== undefined) { const t = tcOf('player'); if (!t || t.hp / t.maxHp > c.tcHp) return false; }
        if (c.near) { const p = place(c.near), r = c.near.r || 220; if (!units.some(u => u.owner === 'player' && Math.hypot(u.x - p.x, u.y - p.y) < r && (!c.near.tag || u.tag33 === c.near.tag))) return false; }
        if (c.bgone) { if (buildings.some(b => b.tag33 === c.bgone)) return false; }
        if (c.dead) { if (units.some(u => u.tag33 === c.dead)) return false; }
        if (c.enemyBldGone) { const o = resolveOwner(c.enemyBldGone.owner || 'enemy'); if (buildings.some(b => b.owner === o && (!c.enemyBldGone.type || b.type === c.enemyBldGone.type))) return false; }
        return true;
    }
    function objDone(o) {
        switch (o.type) {
            case 'destroyTCs': return enemyIds().length === 0 || !buildings.some(b => enemyIds().includes(b.owner) && b.type === 'town_center');
            case 'destroyBuildings': return !buildings.some(b => resolveOwner(o.owner || 'enemy') === b.owner && (!o.building || b.type === o.building));
            case 'survive': return RUN.t >= o.secs;
            case 'train': return count({ type: o.unit, owner: 'player' }) >= o.n;
            case 'army': return count({ type: 'military', owner: 'player' }) >= o.n;
            case 'kills': if (o.rel) { RUN.kb = RUN.kb || {}; if (RUN.kb[o.id] === undefined) RUN.kb[o.id] = RUN.kills; return RUN.kills - RUN.kb[o.id] >= o.n; } return RUN.kills >= o.n || (enemyIds().length > 0 && !units.some(u => enemyIds().includes(u.owner)) && !buildings.some(b => enemyIds().includes(b.owner) && b.type === 'town_center'));
            case 'build': return buildings.filter(b => b.owner === 'player' && b.built && b.type === o.building).length >= o.n;
            case 'age': return factions.player.age >= o.age;
            case 'resource': return (factions.player.resources[o.res] || 0) >= o.n;
            case 'flag': return !!FLAGS()[o.flag];
            case 'either': return !!(RUN.doneAt && RUN.doneAt[o.after] !== undefined && RUN.t - RUN.doneAt[o.after] >= o.secs) || objDone({ type: 'destroyTCs' });
            case 'holdFor': return RUN.doneAt && RUN.doneAt[o.after] !== undefined && RUN.t - RUN.doneAt[o.after] >= o.secs;
            case 'landed': return units.filter(u => u.owner === 'player' && !u.naval).length >= o.n;
            case 'explore': return Object.keys(RUN.visited || {}).filter(k => (o.sites || []).some(s => s.id === k)).length >= (o.n || (o.sites || []).length);
            case 'destroyTag': return !buildings.some(b => b.tag33 === o.tag) && (!!(RUN.bTagSeen && RUN.bTagSeen[o.tag]) || RUN.t > 6);
            case 'hold': return !!(RUN.holdT && RUN.holdT[o.id] >= o.secs);
            case 'killTag': return !!RUN.tagSeen[o.tag] && !units.some(u => u.tag33 === o.tag);
            case 'found': { const p = o.at ? place(o.at) : null; return buildings.some(b => b.owner === 'player' && b.built && b.type === o.building && (!p || Math.hypot(b.x - p.x, b.y - p.y) < (o.r || 300))); }
            case 'reach': return cond({ near: Object.assign({}, o.at, { r: o.r || 200, tag: o.tag }) });
            default: return false;
        }
    }
    function objText(o) {
        let extra = '';
        try {
            if (o.type === 'train') extra = ` (${Math.min(o.n, count({ type: o.unit, owner: 'player' }))}/${o.n})`;
            else if (o.type === 'army') extra = ` (${Math.min(o.n, count({ type: 'military', owner: 'player' }))}/${o.n})`;
            else if (o.type === 'kills') extra = o.rel ? ` (${Math.min(o.n, RUN.kills - ((RUN.kb && RUN.kb[o.id]) || RUN.kills))}/${o.n})` : ` (${Math.min(o.n, RUN.kills)}/${o.n})`;
            else if (o.type === 'build') extra = ` (${Math.min(o.n, buildings.filter(b => b.owner === 'player' && b.built && b.type === o.building).length)}/${o.n})`;
            else if (o.type === 'hold') { const l = Math.max(0, o.secs - ((RUN.holdT && RUN.holdT[o.id]) || 0)); extra = ` (${Math.floor(l / 60)}:${String(Math.floor(l % 60)).padStart(2, '0')})`; }
            else if (o.type === 'destroyTag') { const k = buildings.filter(b => b.tag33 === o.tag).length; extra = k ? ` (${k} left)` : ''; }
            else if (o.type === 'survive') { const l = Math.max(0, o.secs - RUN.t); extra = ` (${Math.floor(l / 60)}:${String(Math.floor(l % 60)).padStart(2, '0')})`; }
            else if (o.type === 'holdFor' || o.type === 'either') { const l = Math.max(0, o.secs - (RUN.doneAt && RUN.doneAt[o.after] !== undefined ? RUN.t - RUN.doneAt[o.after] : 0)); extra = ` (${Math.floor(l / 60)}:${String(Math.floor(l % 60)).padStart(2, '0')})`; }
            else if (o.type === 'landed') extra = ` (${Math.min(o.n, units.filter(u => u.owner === 'player' && !u.naval).length)}/${o.n})`;
            else if (o.type === 'explore') extra = ` (${Math.min(o.n || o.sites.length, Object.keys(RUN.visited || {}).filter(k => (o.sites || []).some(s => s.id === k)).length)}/${o.n || o.sites.length})`;
            else if (o.type === 'resource') extra = ` (${Math.min(o.n, Math.floor(factions.player.resources[o.res] || 0))}/${o.n})`;
        } catch (e) { }
        return o.text + extra;
    }
    function runActions(list) {
        (list || []).forEach(a => {
            if (a.msg) showToast(a.msg, a.tone || 'amber');
            if (a.setFlag) { const f = FLAGS(); (Array.isArray(a.setFlag) ? a.setFlag : [a.setFlag]).forEach(k => f[k] = true); }
            if (a.res) { const r = factions.player.resources; Object.keys(a.res).forEach(k => r[k] = Math.max(0, (r[k] || 0) + a.res[k])); }
            if (a.spawn) spawn(a.spawn);
            if (a.build) (Array.isArray(a.build) ? a.build : [a.build]).forEach(buildStructs);
            if (a.ship) spawnShip(a.ship);
            if (a.boost) { const bo = resolveOwner(a.boost.owner); buildings.filter(b => b.owner === bo && (!a.boost.type || b.type === a.boost.type)).forEach(b => { b.maxHp *= a.boost.mul; b.hp = b.maxHp; }); }
            if (a.ambush) { if (a.ambush.lazy && RUN) { const lp0 = place(a.ambush.at); (RUN.lazy = RUN.lazy || []).push({ x: lp0.x, y: lp0.y, r: a.ambush.lazy, fn: () => spawnAmbush(a.ambush) }); } else spawnAmbush(a.ambush); }
            if (a.attack) { const o = resolveOwner(a.attack.owner || 'enemy'); const l = units.filter(u => u.owner === o && mil(u)); sendAttack(l.slice(0, a.attack.n || l.length), a.attack.to || 'ptc'); }
            if (a.obj) { RUN.objs.push(Object.assign({ id: 'x' + RUN.objs.length }, a.obj)); }
            if (a.objDone) RUN.done[a.objDone] = true;
            if (a.dialog) { window.CS_PAUSE = true; const dlg = a.dialog; viewDialog(typeof dlg === 'function' ? dlg() : dlg, c => { if (c) { if (c.set) { const f = FLAGS(); Object.keys(c.set).forEach(k => f[k] = c.set[k]); } if (c.pick) prog(RUN.camp.id).picks.push(c.pick); runActions(c.do); } persist(); }, true); }
            if (a.win) finish(true); if (a.lose) finish(false, typeof a.lose === 'string' ? a.lose : null);
            if (a.centerOn) { const p = place(a.centerOn); centerCameraOn(p.x, p.y); }
            if (a.debuff) { const o = resolveOwner(a.debuff.owner || 'enemy'); units.filter(u => u.owner === o && (!a.debuff.cavalry || (UNIT_DEFS[u.type] || {}).isCavalry)).forEach(u => { u.speed *= a.debuff.speed || 1; u.atk *= a.debuff.atk || 1; }); }
            if (a.age) { factions.player.age = Math.max(factions.player.age, a.age); }
            if (a.flood !== undefined) { window.FLOOD33 = a.flood ? { level: a.flood, t0: nowS() } : null; }
            if (a.cheer) { try { SoundEngine.playSFX('ageup'); } catch (e) { } }
        });
    }
    function drawHud() {
        if (!RUN || RUN.ended) { hud.style.display = 'none'; return; }
        const rows = RUN.objs.filter(o => !o.hidden && (!o.after || RUN.done[o.after] || o.showLocked)).map(o => `<div class="o ${RUN.done[o.id] ? 'd' : ''}">${esc(objText(o))}${o.optional ? ' <i style="opacity:.7;font-size:12px">(optional)</i>' : ''}</div>`).join('');
        const tm = Math.floor(RUN.t); hud.innerHTML = `<div class="t">${esc(RUN.m.title)}</div>${rows}<div class="tm">${Math.floor(tm / 60)}:${String(tm % 60).padStart(2, '0')}</div>`; hud.style.display = 'block';
    }
    function tick(dt) {
        if (!RUN || RUN.ended || !gameStarted) return;
        RUN.t += dt; RUN.acc = (RUN.acc || 0) + dt; if (RUN.acc < 0.5) return; RUN.acc = 0;
        // kills: enemy units that vanished
        const ids = new Set(); units.forEach(u => { if (enemyIds().includes(u.owner)) ids.add(u.id); });
        RUN.seen.forEach(id => { if (!ids.has(id)) RUN.kills++; }); RUN.seen = ids;
        // exploration sites, ambush triggers, remembered tagged units
        RUN.visited = RUN.visited || {}; RUN.ambFired = RUN.ambFired || {}; RUN.tagSeen = RUN.tagSeen || {};
        units.forEach(u => { if (u.tag33) RUN.tagSeen[u.tag33] = true; });
        const myMen = units.filter(u => u.owner === 'player' && !u.naval);
        RUN.objs.forEach(o => { if (o.type === 'explore') (o.sites || []).forEach(s => { if (RUN.visited[s.id]) return; const p = place(s); if (myMen.some(u => Math.hypot(u.x - p.x, u.y - p.y) < (s.r || 220))) { RUN.visited[s.id] = true; showToast('Discovered: ' + (s.name || s.id), 'green'); if (s.then) runActions(s.then); } }); });
        units.forEach(u => { if (u.amb33 && !RUN.ambFired[u.amb33.id] && myMen.some(m => Math.hypot(m.x - u.x, m.y - u.y) < u.amb33.r)) { const id = u.amb33.id, g = units.filter(x => x.amb33 && x.amb33.id === id); RUN.ambFired[id] = true; if (u.amb33.msg !== false) showToast(u.amb33.msg || 'Ambush!', 'red'); g.forEach(x => { const t = myMen.reduce((b, y) => (!b || Math.hypot(y.x - x.x, y.y - x.y) < Math.hypot(b.x - x.x, b.y - x.y)) ? y : b, null); if (t) { x.state = 'moving'; x.targetEntityId = null; x.targetPos = { x: t.x, y: t.y }; } }); } });
        // attack waves fight whatever of yours is nearest (units first), instead of marching past them to the Town Center
        RUN.rt = (RUN.rt || 0) + 1;
        if (RUN.rt % 3 === 0) {
            const mine = units.filter(m => m.owner === 'player' && !m.naval && !m.hidden && m.hp > 0 && !(UNIT_DEFS[m.type] || {}).naval);
            if (mine.length) units.forEach(u => {
                if (!u.wave33 || u.hp <= 0 || u.amb33) return;
                if (u.targetEntityId != null) { const cur = units.find(x => x.id === u.targetEntityId); if (cur && cur.owner === 'player' && cur.hp > 0 && Math.hypot(cur.x - u.x, cur.y - u.y) < 520) return; }
                let best = null, bd = 760; mine.forEach(m => { const d = Math.hypot(m.x - u.x, m.y - u.y); if (d < bd) { bd = d; best = m; } });
                if (best) { u.state = 'attacking'; u.targetEntityId = best.id; }
            });
        }
        if (RUN.lazy && RUN.lazy.length) RUN.lazy = RUN.lazy.filter(L => { if (myMen.some(u => Math.hypot(u.x - L.x, u.y - L.y) < L.r)) { try { L.fn(); } catch (e) { } return false; } return true; });
        // 0.4.12: tagged buildings seen, and 'hold this ground' timers
        RUN.bTagSeen = RUN.bTagSeen || {}; RUN.holdT = RUN.holdT || {}; buildings.forEach(b => { if (b.tag33) RUN.bTagSeen[b.tag33] = true; });
        RUN.objs.forEach(o => { if (o.type !== 'hold' || RUN.done[o.id] || (o.after && !RUN.done[o.after])) return; const p = place(o.at), r = o.r || 240; const mine = myMen.some(u => Math.hypot(u.x - p.x, u.y - p.y) < r), foe = units.some(u => enemyIds().includes(u.owner) && mil(u) && Math.hypot(u.x - p.x, u.y - p.y) < r * (o.clear || 1)); if (mine && !foe) RUN.holdT[o.id] = (RUN.holdT[o.id] || 0) + .5; else if (o.reset !== false && foe) RUN.holdT[o.id] = Math.max(0, (RUN.holdT[o.id] || 0) - .5); });
        // objectives
        let allDone = true, any = false;
        RUN.doneAt = RUN.doneAt || {};
        RUN.objs.forEach(o => { if (!RUN.done[o.id] && (!o.after || RUN.done[o.after]) && objDone(o)) { RUN.done[o.id] = true; RUN.doneAt[o.id] = RUN.t; showToast('Objective complete: ' + o.text, 'green'); if (o.then) runActions(o.then); } if (!o.optional && !o.hidden) { any = true; if (!RUN.done[o.id]) allDone = false; } });
        // triggers
        (RUN.m.triggers || []).forEach((tr, i) => { const k = tr.id || ('t' + i); if (RUN.fired[k] && tr.once !== false) return; if (tr.wave33 === undefined) tr.wave33 = (tr.do || []).some(a => (a.spawn && a.spawn.owner === 'enemy') || (a.ambush)); TS33 = (tr.wave33 && tr.when && (tr.when.time > 30 || JSON.stringify(tr.when).indexOf('"after"') >= 0 || (tr.when.all && tr.when.all.some(x => x.time > 30)))) ? DD().t : 1; const ok = cond(tr.when); TS33 = 1; if (ok) { RUN.fired[k] = true; runActions(tr.do); } });
        // lose rules
        const L = RUN.m.lose || {}; const myTC = buildings.some(b => b.owner === 'player' && b.type === 'town_center');
        if (L.tcLost !== false && !myTC && !(RUN.m.noTCOK)) { finish(false, 'Your Town Center has fallen.'); return; }
        if (L.tag && units.length && !units.some(u => u.tag33 === L.tag) && RUN.heroSeen) { finish(false, L.tagText || 'Your commander has fallen.'); return; }
        if (L.tag && units.some(u => u.tag33 === L.tag)) RUN.heroSeen = true;
        if (L.allyTC && allyIds().length && !buildings.some(b => allyIds().includes(b.owner) && b.type === 'town_center')) { finish(false, L.allyText || 'Your ally has fallen.'); return; }
        if (L.allDead && RUN.t > 5 && !units.some(u => u.owner === 'player' && !u.naval) && !units.some(s => s.owner === 'player' && s.cargo && s.cargo.length)) { finish(false, L.allDeadText || 'Your expedition has been destroyed.'); return; }
        if (L.time && RUN.t > L.time) { finish(false, L.timeText || 'You ran out of time.'); return; }
        if (any && allDone) finish(true);
        drawHud();
    }
    function finish(win, why) {
        if (!RUN || RUN.ended) return; RUN.ended = true; hud.style.display = 'none'; const camp = RUN.camp, m = RUN.m, P = prog(camp.id);
        try { SoundEngine.playSFX(win ? 'ageup' : 'death'); } catch (e) { }
        window.CS_PAUSE = true; gameOver = true;
        const mi = camp.missions.indexOf(m), last = mi === camp.missions.length - 1;
        if (win) { P.done[m.id] = true; if (camp.carry) { const cap = camp.carry.cap || 5; const mine = units.filter(u => u.owner === 'player' && mil(u) && !u.naval && !u.tag33 && u.hp > 0).sort((a, b) => (b.hp / b.maxHp + (b.vet33 ? .2 : 0)) - (a.hp / a.maxHp + (a.vet33 ? .2 : 0))).slice(0, cap); P.vets = P.vets || {}; P.vets[m.id] = mine.map(u => ({ type: u.type })); } persist(); }
        const end = win ? (m.victory || {}) : (m.defeat || {});
        const dlg = { kick: win ? 'Victory' : 'Defeat', title: win ? (end.title || 'The day is ours') : (end.title || 'The company is broken'), text: win ? (typeof end.text === 'function' ? end.text(P.flags) : (end.text || 'Your objectives are complete.')) : [why || '', end.text || 'Gather your strength and try again.'].filter(Boolean), scene: win ? (end.scene || m.sceneWin) : (end.scene || m.sceneLose || m.scene) };
        const afterChoices = () => {
            const outro = win && m.after ? (typeof m.after === 'function' ? m.after(P.flags) : m.after) : null;
            const go = (label, fn) => `<span class="btn" data-go="${label}">${label}</span>`;
            const menuDlg = { kick: camp.title, title: win ? (last ? 'The tale is told' : 'Onward') : 'Again?', text: win ? (last ? (camp.epilogue || 'The campaign is complete.') : 'Your deeds are remembered.') : 'The battle is not lost forever.', scene: null };
            show(`<div class="pg one"><div class="Rt" style="text-align:center;justify-content:center"><div class="kick">${esc(menuDlg.kick)}</div><h1>${esc(menuDlg.title)}</h1>${paras(menuDlg.text)}<div style="margin-top:18px">${win && !last ? '<span class="btn" id="cs-next">Next mission</span>' : ''}${!win ? '<span class="btn" id="cs-retry">Retry mission</span>' : ''}<span class="btn alt" id="cs-menu">Campaign menu</span></div></div></div>`);
            const q = id => root.querySelector(id);
            if (q('#cs-next')) q('#cs-next').onclick = () => viewBrief(camp, mi + 1);
            if (q('#cs-retry')) q('#cs-retry').onclick = () => reloadInto('brief', camp.id, mi);
            q('#cs-menu').onclick = () => reloadInto('list', camp.id);
        };
        viewDialog(dlg, () => {
            if (win && m.endChoice) { viewDialog(typeof m.endChoice === 'function' ? m.endChoice(P.flags) : m.endChoice, c => { if (c) { if (c.set) Object.keys(c.set).forEach(k => P.flags[k] = c.set[k]); if (c.pick) P.picks.push(c.pick); } persist(); afterChoices(); }); } else afterChoices();
        });
    }
    function reloadInto(view, cid, mi) { try { sessionStorage.setItem('aok_camp_open', JSON.stringify({ view, cid, mi })); } catch (e) { } location.reload(); }
    // ---- campaign difficulty (Easy / Medium / Hard). Hard = the original tuning.
    const DIFF33 = {
        easy:   { name: 'Easy',   ai: -2, t: 1.8, n: .35, res: 1.7, units: 10, grace: 900, obj: .6,  surv: .7 },
        medium: { name: 'Medium', ai: -1, t: 1.35, n: .65, res: 1.3, units: 5,  grace: 540, obj: .8,  surv: .85 },
        hard:   { name: 'Hard',   ai: 0,  t: 1,    n: 1,   res: 1,   units: 0,  grace: 0,   obj: 1,   surv: 1 }
    };
    const AIORD33 = ['easiest', 'standard', 'moderate', 'hard', 'hardest', 'extreme'];
    const getDiff = () => { try { const d = localStorage.getItem('aok_campdiff33'); return DIFF33[d] ? d : 'medium'; } catch (e) { return 'medium'; } };
    const setDiff = d => { try { localStorage.setItem('aok_campdiff33', d); } catch (e) { } };
    const DD = () => DIFF33[(RUN && RUN.diff) || getDiff()];
    window.CAMPDIFF33 = { table: DIFF33, get: getDiff, set: setDiff };
    function startMission(camp, mi) {
        const m = camp.missions[mi], P = prog(camp.id); hide();
        const root29 = document.getElementById('m29'); if (root29) root29.classList.remove('on');
        const mm = document.getElementById('main-menu-overlay'); if (mm) mm.classList.add('hidden');
        const colors = ['#ef4444', '#eab308', '#22c55e', '#a855f7', '#14b8a6', '#f97316', '#f8fafc'];
        skirmishConfig.playerCiv = m.civ || camp.civ; skirmishConfig.playerColor = m.color || '#d4a017'; skirmishConfig.playerTeam = 1;
        const LAY = m.layout && window.MAPX33 && window.MAPX33.layouts[m.layout]; if (window.MAPX33) window.MAPX33.pending = LAY || null;
        skirmishConfig.mapChoice29 = LAY ? 'river' : (m.map || 'river'); skirmishConfig.mapType = LAY ? 'river' : (m.map || 'river'); skirmishConfig.mapSize = m.size || 'medium';
        const DF = DIFF33[getDiff()];
        skirmishConfig.bots = (m.enemies || []).map((b, i) => { const ally = (b.team || 2) === 1; let dk = b.diff || 'moderate'; if (!ally) dk = AIORD33[Math.max(0, AIORD33.indexOf(dk) + DF.ai)]; return { civ: b.civ, team: b.team || 2, color: b.color || colors[i % colors.length], diff: dk }; });
        window.CS_PAUSE = false; paused22 = false;
        startSkirmishBattle();
        const F = factions.player; if (m.start) { if (m.start.res) { Object.keys(m.start.res).forEach(k => { F.resources[k] = Math.round(m.start.res[k] * DF.res); }); } if (m.start.age) F.age = m.start.age; }
        (m.enemies || []).forEach((b, i) => { const f = factions['bot_' + (i + 1)]; if (f && b.res) Object.assign(f.resources, b.res); if (f && b.age) f.age = b.age; });
        RUN = { camp, m, mi, t: 0, done: {}, fired: {}, kills: 0, seen: new Set(), objs: (m.objectives || []).map((o, i) => { const q = Object.assign({ id: o.id || ('o' + i) }, o); const n0 = q.n, s0 = q.secs; if (q.type === 'kills') { q.n = Math.max(5, Math.round(q.n * DF.obj)); if (q.required !== true) q.optional = true; } if (q.type === 'survive') q.secs = Math.round(q.secs * DF.surv); if (q.type === 'train' && q.n) q.n = Math.max(3, Math.round(q.n * (DF.obj + 1) / 2)); if (q.n !== n0 && q.text) q.text = q.text.replace(String(n0), String(q.n)); if (q.secs !== s0 && q.text) q.text = q.text.replace(/\d+ minutes?/, Math.round(q.secs / 60) + ' minutes').replace(/\d+ seconds/, q.secs + ' seconds'); return q; }), acc: 0, diff: getDiff() };
        window.CAMPGRACE33 = DF.grace;
        window.FLOOD33 = m.flood ? { level: m.flood, t0: nowS() } : null;
        if (m.noBase) { const tc0 = tcOf('player'); RUN.anchor = tc0 ? { x: tc0.x, y: tc0.y } : { x: MAP_WIDTH / 2, y: MAP_HEIGHT / 2 }; units = units.filter(u => u.owner !== 'player'); buildings = buildings.filter(b => b.owner !== 'player'); selectedEntities = []; try { updatePopCaps(); } catch (e) { } }
        if (m.start && m.start.pop) F.nomadPop = m.start.pop;
        RUN.visited = {}; RUN.ambFired = {}; RUN.tagSeen = {};
        (m.setup || []).forEach(a => runActions([a]));
        (m.ambushes || []).forEach(a => spawnAmbush(a));
        { const prev = camp.missions[mi - 1], vs = prev && P.vets && P.vets[prev.id]; if (vs && vs.length) { RUN.vetsIn = vs.length; vs.forEach(v => runActions([{ spawn: { type: v.type, n: 1, owner: 'player', at: 'ptc', hpMul: 1.15, atkMul: 1.1, name: 'Veteran ' + ((UNIT_DEFS[v.type] || {}).name || v.type) } }])); units.filter(u => u.owner === 'player' && u.name33 && /^Veteran /.test(u.name33)).forEach(u => { u.vet33 = true; }); } }
        if (m.noBase) { try { centerCameraOn(RUN.anchor.x, RUN.anchor.y); } catch (e) { } }
        if (DF.units) { const uk = m.easyUnit || camp.easyUnit || ((CIV_DEFS[m.civ || camp.civ] || {}).units || [])[0]; if (uk && UNIT_DEFS[uk]) runActions([{ spawn: { type: uk, owner: 'player', n: DF.units, at: 'ptc' } }]); }
        gameOver = false; drawHud();
        showToast(m.title + ' — ' + m.year, 'amber');
        if (m.opening) runActions(m.opening);
    }
    window.startCampaignMission33 = (cid, mi) => { const c = CAMPAIGNS[cid]; if (c) startMission(c, mi || 0); };

    // ------------------------------------------------------------------ hooks into the game
    const _us = updateSimulation;
    updateSimulation = function (dt) { if (window.CS_PAUSE) return; _us(dt); tick(dt); };
    const _cv = checkVictoryConditions; checkVictoryConditions = function () { if (RUN) return; return _cv(); };
    const _go = triggerGameOver; triggerGameOver = function (v) { if (RUN) { finish(!!v); return; } return _go(v); };

    // ------------------------------------------------------------------ title-menu entry
    function wireMenu() {
        const m29 = document.getElementById('m29'); if (!m29) return false;
        const b = m29.querySelector('[data-go="camp"]'); if (!b) return false;
        b.classList.remove('off'); const sm = b.querySelector('small'); if (sm) sm.textContent = 'Tales of kings, companies and crusaders';
        if (!b.dataset.w33) { b.dataset.w33 = 1; m29.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-go="camp"]'); if (t) { e.stopImmediatePropagation(); e.stopPropagation(); viewList(); } }, true); }
        return true;
    }
    if (!wireMenu()) { let n = 0; const iv = setInterval(() => { if (wireMenu() || ++n > 40) clearInterval(iv); }, 250); }
    // coming back after "retry" / "campaign menu"
    try { const o = JSON.parse(sessionStorage.getItem('aok_camp_open') || 'null'); if (o) { sessionStorage.removeItem('aok_camp_open'); setTimeout(() => { selCamp = o.cid; if (o.view === 'brief') viewBrief(CAMPAIGNS[o.cid], o.mi); else viewList(); }, 900); } } catch (e) { }
    window.CAMP33 = { place, viewList, viewBrief, startMission, paintScene, spawn, runActions, state: () => RUN, save: () => SAVE };

    // ---- campaign grace: the AI may not launch its first waves before the difficulty's grace period
    try { if (window.AI29 && AI29.canAttack) { const _ca = AI29.canAttack; AI29.canAttack = function (fac, st) { if (RUN && !RUN.ended && window.CAMPGRACE33 && gameTime < window.CAMPGRACE33 && fac.id !== 'player') return false; return _ca.call(this, fac, st); }; } } catch (e) { console.warn('grace33', e); }

    // ---- flooded plain overlay (mission field `flood: level` / action `{flood: level}`): the whole ground reads as shallow water
    (function () {
        const _dtl = drawTerrainLayer;
        drawTerrainLayer = function (r0, r1, c0, c1) {
            _dtl(r0, r1, c0, c1);
            const F = window.FLOOD33; if (!F) return;
            const lv = Math.min(1, F.level), tNow = nowS(), x0 = c0 * TILE_SIZE, y0 = r0 * TILE_SIZE, w = (c1 - c0 + 1) * TILE_SIZE, h = (r1 - r0 + 1) * TILE_SIZE;
            ctx.save();
            ctx.fillStyle = 'rgba(' + Math.round(86 - 36 * lv) + ',' + Math.round(140 - 30 * lv) + ',' + Math.round(165 - 25 * lv) + ',' + (0.50 + 0.28 * lv).toFixed(2) + ')'; ctx.fillRect(x0, y0, w, h);
            ctx.lineCap = 'round';
            for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
                const k = hash2(c, r, 77), k2 = hash2(c, r, 78), x = c * TILE_SIZE, y = r * TILE_SIZE;
                for (let j = 0; j < 3; j++) {
                    const kk = (k + j * 0.37) % 1, ph = tNow * 1.4 + kk * 40, a = (0.16 + 0.16 * Math.sin(ph)) * (0.7 + 0.5 * lv), ox = ((tNow * 6 + kk * 90) % 52) - 8, yy = y + ((kk * 977) % 1) * 38 + 2;
                    ctx.strokeStyle = 'rgba(235,248,255,' + a.toFixed(3) + ')'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x + ox - 10, yy + 3); ctx.quadraticCurveTo(x + ox, yy - 1, x + ox + 14, yy + 3); ctx.stroke();
                }
                if (k2 > 0.8) { const a2 = 0.25 + 0.25 * Math.sin(tNow * 3 + k * 60); ctx.fillStyle = 'rgba(255,255,255,' + a2.toFixed(2) + ')'; ctx.fillRect(x + k * 38, y + k2 * 38, 2, 1.4); }
                if (k > 0.94) { ctx.strokeStyle = 'rgba(40,70,30,.7)'; ctx.lineWidth = 1.3; for (let i = 0; i < 6; i++) { const rx = x + 8 + (k * 400) % 24 + i * 3; ctx.beginPath(); ctx.moveTo(rx, y + 30); ctx.quadraticCurveTo(rx + (i - 3), y + 22, rx + (i - 3) * 2, y + 12 - (i % 2) * 5); ctx.stroke(); } }
            }
            ctx.restore();
        };
    })();

    // ---- in-world marker for unfinished 'reach' objectives
    (function () {
        const _rg = renderGame;
        renderGame = function () {
            _rg.apply(this, arguments);
            try {
                if (!RUN || RUN.ended) return;
                const list = RUN.objs.filter(o => (o.type === 'reach' || o.type === 'hold') && !RUN.done[o.id] && o.at && (!o.after || RUN.done[o.after])); if (!list.length) return;
                const t = nowS(); ctx.save(); ctx.scale(cameraZoom, cameraZoom); ctx.translate(-camera.x, -camera.y);
                list.forEach(o => {
                    const p = place(o.at), r = o.r || 200, pu = 0.5 + 0.5 * Math.sin(t * 2.4);
                    ctx.strokeStyle = 'rgba(255,214,90,' + (0.35 + 0.35 * pu).toFixed(2) + ')'; ctx.lineWidth = 4; ctx.setLineDash([22, 16]); ctx.lineDashOffset = -t * 18; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
                    ctx.fillStyle = 'rgba(255,214,90,.10)'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.283); ctx.fill();
                    // banner on a pole
                    ctx.strokeStyle = '#3a2610'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(p.x, p.y + 10); ctx.lineTo(p.x, p.y - 72); ctx.stroke();
                    ctx.fillStyle = '#e6b800'; ctx.strokeStyle = '#6a1a0e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y - 72); ctx.lineTo(p.x + 38 + 3 * Math.sin(t * 3), p.y - 62); ctx.lineTo(p.x, p.y - 48); ctx.closePath(); ctx.fill(); ctx.stroke();
                });
                ctx.restore();
            } catch (e) { try { ctx.restore(); } catch (x) { } }
        };
    })();

    // ---- hero names and veteran stars above units, exploration markers, found-site markers
    (function () {
        const _rg2 = renderGame;
        renderGame = function () {
            _rg2.apply(this, arguments);
            try {
                if (!RUN || RUN.ended) return;
                const t = nowS(); ctx.save(); ctx.scale(cameraZoom, cameraZoom); ctx.translate(-camera.x, -camera.y);
                RUN.objs.forEach(o => {
                    if (RUN.done[o.id] || o.hidden) return;
                    const mark = (p, r, label, col) => { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.setLineDash([14, 14]); ctx.lineDashOffset = -t * 12; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.283); ctx.stroke(); ctx.setLineDash([]); ctx.font = 'bold 22px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.fillText(label, p.x, p.y + 8); };
                    if (o.type === 'explore' && o.hint !== false) (o.sites || []).forEach(s => { if (!RUN.visited[s.id]) mark(place(s), s.r || 220, '?', 'rgba(170,215,255,' + (0.35 + 0.25 * Math.sin(t * 2)).toFixed(2) + ')'); });
                    if (o.type === 'found' && o.at) mark(place(o.at), o.r || 300, '⚑', 'rgba(255,214,90,' + (0.4 + 0.3 * Math.sin(t * 2.4)).toFixed(2) + ')');
                });
                units.forEach(u => {
                    if (u.owner !== 'player' || !(u.name33 || u.vet33)) return;
                    const ty = Math.floor(u.y / TILE_SIZE), tx = Math.floor(u.x / TILE_SIZE); if (fogGrid && fogGrid[ty] && fogGrid[ty][tx] !== 2) return;
                    if (u.name33 && !/^Veteran /.test(u.name33)) { window.nameplate47 ? nameplate47(u) : 0; }
                    else if (u.vet33) { window.vetStar47 ? vetStar47(u) : 0; }
                });
                ctx.restore();
            } catch (e) { try { ctx.restore(); } catch (x) { } }
        };
    })();
})();
