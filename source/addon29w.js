// v29.0 — Wonders: one per civ (name + look from the AoE2 wiki list), 10-minute victory timer
(function () {
    BUILDING_DEFS.wonder = { name: 'Wonder', icon: '🏛️', cost: { wood: 1000, stone: 1000, gold: 1000 }, buildTime: 150, hp: 5200, size: 150, sight: 420, popBonus: 0, ageReq: 4, wonder: true };
    try { if (window.__hook28) window.__hook28(BUILDING_DEFS.wonder, 'bld', 'wonder'); } catch (e) { }
    const KIND = {};
    const set = (k, arr) => arr.forEach(c => { KIND[c] = k; });
    set('cathedral', ['papal', 'catalans', 'franks', 'britons', 'teutons', 'spanish', 'magyars', 'slavs', 'italians', 'portuguese', 'lithuanians', 'burgundians', 'sicilians', 'poles', 'bohemians', 'armenians', 'bulgarians', 'georgians', 'saxons', 'goths', 'varangians']);
    set('dome', ['byzantines', 'turks', 'persians', 'saracens', 'indians', 'romans', 'carthaginians', 'athenians', 'spartans', 'syracusans']);
    set('pagoda', ['chinese', 'japanese', 'koreans', 'burmese', 'vietnamese', 'khitans', 'jurchens', 'shu', 'wei', 'wu', 'malay']);
    set('pyramid', ['aztecs', 'mayans', 'incas', 'muisca']);
    set('mud', ['malians', 'berbers', 'ethiopians', 'numidians']);
    set('temple', ['dravidians', 'bengalis', 'gurjaras', 'khmer']);
    set('hall', ['mongols', 'huns', 'cumans', 'tatars', 'vikings', 'danes', 'celts', 'mapuche', 'tupi', 'taino']);
    const sh = (c, a) => (typeof shadeHexColor === 'function' ? shadeHexColor(c, a) : c);
    const OUTL = '#1c1410';
    function poly(pts, fill, lw) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.strokeStyle = OUTL; ctx.lineWidth = lw || 1.4; ctx.lineJoin = 'round'; ctx.stroke(); }
    function box(x, y, w, h, c) { const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, sh(c, 14)); g.addColorStop(0.55, c); g.addColorStop(1, sh(c, -34)); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.strokeRect(x, y, w, h); }
    function arch(x, y, w, h, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2, y - h + w / 2); ctx.arc(x, y - h + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w / 2, y); ctx.closePath(); ctx.fill(); }
    function masonry(x, y, w, h, c) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 1; ctx.beginPath(); for (let yy = y + 7, r = 0; yy < y + h; yy += 7, r++) { ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); for (let xx = x + (r % 2 ? 7 : 0); xx < x + w; xx += 14) { ctx.moveTo(xx, yy - 7); ctx.lineTo(xx, yy); } } ctx.stroke(); ctx.restore(); }
    function steps(x0, y0, w, n, hh, col) { for (let i = 0; i < n; i++) { const ww = w * (1 - i / (n + 0.6)); box(-ww / 2, y0 - (i + 1) * hh, ww, hh, sh(col, i * 3)); } }
    function flag(x, y, col, t, id) { ctx.strokeStyle = '#3b2a1a'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 30); ctx.stroke(); const w = Math.sin(t * 3 + id) * 3; poly([[x, y - 30], [x + 20, y - 26 + w], [x + 17, y - 20 + w], [x, y - 16]], col, 1); }

    function drawWonder(b) {
        const fac = factions[b.owner] || {}, civ = fac.civ || 'franks', S = CIV19[civ] || CIV19.franks, kind = KIND[civ] || 'cathedral', t = nowS();
        const p = b.built ? 1 : Math.max(0.1, Math.min(1, b.buildProgress / b.buildTime));
        const wall = S.wall, roof = S.roof, trim = S.trim, acc = S.acc;
        ctx.save(); ctx.translate(b.x, b.y);
        const isAlly = isAllied(b.owner, 'player'), sel = selectedEntities && selectedEntities.some(e => e.id === b.id);
        ctx.fillStyle = 'rgba(0,0,0,0.30)'; ctx.beginPath(); ctx.ellipse(6, 52, 94, 26, 0, 0, 6.3); ctx.fill();
        if (sel) { ctx.strokeStyle = isAlly ? '#4ade80' : '#ef4444'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 50, 98, 32, 0, 0, 6.3); ctx.stroke(); }
        // reveal from the ground up while it is built
        ctx.save(); ctx.beginPath(); ctx.rect(-170, 56 - 270 * p - (p < 1 ? 0 : 60), 340, 270 * p + 70 + (p < 1 ? 0 : 60)); ctx.clip();
        // stone platform
        box(-84, 38, 168, 14, sh('#9a9488', 0)); box(-76, 28, 152, 11, sh('#aaa398', 6)); masonry(-84, 38, 168, 14);
        if (kind === 'cathedral') {
            box(-62, -34, 124, 62, wall); masonry(-62, -34, 124, 62);
            for (const x of [-52, -24, 24, 52]) { box(x - 5, -34, 10, 62, sh(wall, -10)); }
            for (const x of [-38, 0, 38]) { arch(x, 24, 20, 36, '#2b1d17'); arch(x, -10, 12, 22, 'rgba(120,170,220,0.85)'); }
            poly([[-66, -34], [0, -86], [66, -34]], roof);
            for (const sx of [-1, 1]) { const tx = sx * 62; box(tx - 16, -112, 32, 142, sh(wall, -4)); masonry(tx - 16, -112, 32, 142); arch(tx, -64, 12, 24, '#2b1d17'); arch(tx, -22, 12, 22, 'rgba(120,170,220,0.85)'); poly([[tx - 20, -112], [tx, -166], [tx + 20, -112]], roof); ctx.strokeStyle = acc; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(tx, -166); ctx.lineTo(tx, -180); ctx.moveTo(tx - 5, -174); ctx.lineTo(tx + 5, -174); ctx.stroke(); }
            ctx.beginPath(); ctx.arc(0, -58, 14, 0, 6.3); ctx.fillStyle = 'rgba(200,120,100,0.9)'; ctx.fill(); ctx.strokeStyle = OUTL; ctx.stroke(); for (let a = 0; a < 8; a++) { ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(Math.cos(a * 0.785) * 14, -58 + Math.sin(a * 0.785) * 14); ctx.stroke(); }
            flag(0, -86, fac.color || '#e11d48', t, b.id);
        } else if (kind === 'dome') {
            box(-58, -36, 116, 64, wall); masonry(-58, -36, 116, 64);
            for (const x of [-34, 0, 34]) arch(x, 28, 22, 42, '#2b1d17');
            for (const x of [-30, 30]) arch(x, -8, 12, 22, 'rgba(120,180,200,0.85)');
            for (const sx of [-1, 1]) { const tx = sx * 74; box(tx - 8, -128, 16, 156, sh(wall, -6)); ctx.fillStyle = acc; ctx.fillRect(tx - 11, -98, 22, 4); ctx.fillRect(tx - 11, -62, 22, 4); poly([[tx - 10, -128], [tx, -164], [tx + 10, -128]], roof); ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(tx, -168, 3.4, 0, 6.3); ctx.fill(); }
            const g = ctx.createRadialGradient(-14, -80, 4, 0, -62, 60); g.addColorStop(0, sh(roof, 38)); g.addColorStop(1, sh(roof, -40)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-52, -36); ctx.bezierCurveTo(-56, -126, 56, -126, 52, -36); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.6; ctx.stroke();
            ctx.fillStyle = acc; ctx.fillRect(-2.2, -128, 4.4, 20); ctx.beginPath(); ctx.arc(0, -130, 5, 0, 6.3); ctx.fill();
            flag(0, -132, fac.color || '#e11d48', t, b.id);
        } else if (kind === 'pagoda') {
            const tiers = 5; let y = 26, w = 124;
            for (let i = 0; i < tiers; i++) {
                const h = 34 - i * 2; box(-w / 2 + 8, y - h, w - 16, h, i % 2 ? sh(wall, -6) : wall);
                for (let k = -1; k <= 1; k++) { ctx.fillStyle = trim; ctx.fillRect(k * (w * 0.26) - 4, y - h + 8, 8, h - 8); }
                ctx.beginPath(); ctx.moveTo(-w / 2 - 12, y - h + 2); ctx.quadraticCurveTo(-w / 4, y - h - 14, 0, y - h - 18); ctx.quadraticCurveTo(w / 4, y - h - 14, w / 2 + 12, y - h + 2); ctx.lineTo(w / 2, y - h + 8); ctx.lineTo(-w / 2, y - h + 8); ctx.closePath(); ctx.fillStyle = roof; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.4; ctx.stroke();
                ctx.fillStyle = acc; ctx.fillRect(-w / 2 - 10, y - h + 6, 4, 3); ctx.fillRect(w / 2 + 6, y - h + 6, 4, 3);
                y -= h + 14; w *= 0.78;
            }
            ctx.strokeStyle = acc; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, y + 6); ctx.lineTo(0, y - 26); ctx.stroke(); for (let k = 0; k < 4; k++) { ctx.fillStyle = acc; ctx.beginPath(); ctx.ellipse(0, y - k * 6, 8 - k, 2.4, 0, 0, 6.3); ctx.fill(); }
            flag(0, y - 26, fac.color || '#e11d48', t, b.id);
        } else if (kind === 'pyramid') {
            const n = 6; steps(0, 36, 164, n, 20, wall);
            for (let i = 0; i < n; i++) { ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-82, 36 - (i + 1) * 20, 164, 2); }
            ctx.fillStyle = sh(wall, -20); ctx.fillRect(-12, 36 - n * 20, 24, n * 20); ctx.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < n * 2; i++) ctx.fillRect(-12, 36 - i * 10, 24, 2);
            const ty = 36 - n * 20; box(-24, ty - 34, 48, 34, sh(wall, 6)); arch(0, ty, 18, 24, '#2b1d17'); poly([[-28, ty - 34], [-18, ty - 52], [18, ty - 52], [28, ty - 34]], roof); ctx.fillStyle = acc; for (let i = -2; i <= 2; i++) ctx.fillRect(i * 9 - 2, ty - 62, 4, 10);
            flag(0, ty - 56, fac.color || '#e11d48', t, b.id);
        } else if (kind === 'mud') {
            box(-66, -50, 132, 78, wall); ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = -60; x < 60; x += 12) ctx.fillRect(x, -50, 3, 78);
            for (const x of [-52, -26, 0, 26, 52]) { box(x - 8, -92, 16, 120, sh(wall, x ? -4 : 6)); poly([[x - 8, -92], [x, -112], [x + 8, -92]], sh(wall, -10)); ctx.strokeStyle = trim; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, -112); ctx.lineTo(x, -122); ctx.stroke(); ctx.fillStyle = trim; ctx.beginPath(); ctx.arc(x, -124, 3, 0, 6.3); ctx.fill(); for (let k = 0; k < 4; k++) { ctx.fillStyle = 'rgba(70,40,20,0.9)'; ctx.fillRect(x - 12, -84 + k * 20, 5, 2); ctx.fillRect(x + 7, -84 + k * 20, 5, 2); } }
            arch(0, 28, 28, 44, '#2b1d17'); flag(0, -122, fac.color || '#e11d48', t, b.id);
        } else if (kind === 'temple') {
            let y = 30, w = 138; const n = 7;
            for (let i = 0; i < n; i++) { const h = 24 - i * 1.5; box(-w / 2, y - h, w, h, i % 2 ? sh(wall, -8) : wall); for (let k = -3; k <= 3; k++) { ctx.fillStyle = 'rgba(40,20,10,0.35)'; ctx.fillRect(k * w * 0.13 - 3, y - h + 5, 6, 10); } ctx.fillStyle = trim; ctx.fillRect(-w / 2 - 3, y - 4, w + 6, 4); poly([[-w / 2 - 4, y - h], [w / 2 + 4, y - h], [w / 2 - 4, y - h - 5], [-w / 2 + 4, y - h - 5]], sh(roof, -10 * (i % 2)), 1); y -= h + 4; w *= 0.8; }
            arch(0, 30, 28, 36, '#2b1d17');
            ctx.fillStyle = acc; ctx.beginPath(); ctx.ellipse(0, y - 6, 11, 14, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = OUTL; ctx.stroke(); ctx.fillRect(-1.6, y - 32, 3.2, 14);
            flag(0, y - 30, fac.color || '#e11d48', t, b.id);
        } else { // hall: great khan's tent-palace / long hall
            box(-72, -10, 144, 38, wall); masonry(-72, -10, 144, 38);
            ctx.fillStyle = trim; for (let x = -66; x < 66; x += 18) ctx.fillRect(x, -10, 5, 38);
            poly([[-90, -10], [-60, -76], [60, -76], [90, -10]], roof);
            ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 1.2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 17, -76); ctx.lineTo(k * 28, -10); ctx.stroke(); }
            poly([[-36, -76], [0, -128], [36, -76]], sh(roof, 12)); ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(0, -132, 5, 0, 6.3); ctx.fill();
            arch(0, 28, 30, 36, '#2b1d17'); for (const x of [-56, 56]) { ctx.strokeStyle = '#3b2a1a'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x, 28); ctx.lineTo(x, -56); ctx.stroke(); ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(x, -58, 4, 0, 6.3); ctx.fill(); }
            flag(0, -132, fac.color || '#e11d48', t, b.id);
        }
        ctx.restore();
        // construction scaffold
        if (!b.built) { ctx.strokeStyle = 'rgba(120,80,40,0.9)'; ctx.lineWidth = 2; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 26, 52); ctx.lineTo(i * 26, 56 - 270 * p); ctx.stroke(); } }
        // team colour plinth strip
        ctx.fillStyle = fac.color || '#e11d48'; ctx.fillRect(-84, 50, 168, 3);
        ctx.restore();
        if (b.hp < b.maxHp || !b.built) {
            const bw = 120, by = b.y - 150;
            ctx.fillStyle = '#09090b'; ctx.fillRect(b.x - bw / 2, by, bw, 6);
            ctx.fillStyle = isAlly ? '#22c55e' : '#ef4444'; ctx.fillRect(b.x - bw / 2, by, bw * Math.max(0, b.hp / b.maxHp), 6);
            if (!b.built) { ctx.fillStyle = '#facc15'; ctx.fillRect(b.x - bw / 2, by + 7, bw * p, 3); }
        }
        if (b.built && b.w29 !== undefined) {
            ctx.font = 'bold 13px serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.fillStyle = '#fde68a';
            const left = Math.max(0, 600 - b.w29), m = Math.floor(left / 60), s = Math.floor(left % 60), tx = m + ':' + (s < 10 ? '0' : '') + s;
            ctx.strokeText('Wonder ' + tx, b.x, b.y - 156); ctx.fillText('Wonder ' + tx, b.x, b.y - 156);
        }
    }
    const _db = drawBuilding;
    drawBuilding = function (b) { if (b.type === 'wonder') { drawWonder(b); return; } _db(b); };

    // building name in the selection panel: show the civ wonder name
    try {
        Object.defineProperty(BUILDING_DEFS.wonder, 'name', { configurable: true, enumerable: true, get() { try { const c = factions.player.civ; return (window.WONDER29 || {})[c] || 'Wonder'; } catch (e) { return 'Wonder'; } }, set() { } });
    } catch (e) { }

    // victory timer: a standing wonder wins the game for its team after 10 minutes
    let toastAt = {};
    setInterval(() => {
        try {
            if (!gameStarted || gameOver) return;
            const ws = buildings.filter(b => b.type === 'wonder' && b.built);
            ws.forEach(b => {
                b.w29 = (b.w29 || 0) + 1;
                const left = 600 - b.w29, mine = isAllied(b.owner, 'player'), fac = factions[b.owner], nm = (window.WONDER29 || {})[fac.civ] || 'Wonder';
                const key = b.id + ':' + [300, 120, 60, 30, 10].find(x => left === x);
                if ([300, 120, 60, 30, 10].includes(left) && !toastAt[key]) { toastAt[key] = 1; showToast(mine ? `Your ${nm} will bring victory in ${left >= 60 ? left / 60 + ' min' : left + ' s'}!` : `${fac.name}'s ${nm} will win the game in ${left >= 60 ? left / 60 + ' min' : left + ' s'} — destroy it!`, mine ? 'green' : 'red'); }
                if (left <= 0) triggerGameOver(mine);
            });
        } catch (e) { }
    }, 1000);
})();
