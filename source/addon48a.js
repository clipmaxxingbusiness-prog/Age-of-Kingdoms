// ======================================================================
// v48a — Huge map size, bigger default zoom, score panel, green build outline, nicer berry bushes
// ======================================================================
(function () {
    'use strict';
    // ------------------------------------------------------------------ 1. HUGE map size
    const HUGE = 360;                                    // twice the width and height of Extreme
    MAP_SIZE_DEFS.huge = { cols: HUGE, rows: HUGE, resMult: 32, label: 'Huge' };
    function addOpt(sel, txt) { if (!sel || [...sel.options].some(o => o.value === 'huge')) return; const o = document.createElement('option'); o.value = 'huge'; o.textContent = txt; sel.appendChild(o); }
    addOpt(document.getElementById('select-map-size'), 'Huge (360×360 • 32× Res)');
    // the multiplayer lobby builds its own select when it opens
    new MutationObserver(() => addOpt(document.getElementById('mp38-size'), 'Huge (very big)')).observe(document.body, { childList: true, subtree: true });

    // ------------------------------------------------------------------ 2. bigger default zoom (everything looks larger, like AoE3)
    try { if (typeof S22 !== 'undefined') { if (S22.zoomMax < 2.4) S22.zoomMax = 2.4; if (S22.zoomMin > 0.5) S22.zoomMin = 0.5; } } catch (e) { }
    const _ig = initGame;
    initGame = function () { _ig(); try { cameraZoom = 1.22; } catch (e) { } };

    // ------------------------------------------------------------------ 3. score (economy + military + buildings + age)
    const _ad = applyDamage;
    applyDamage = function (target, rawDmg, attacker) {
        const was = target && target.hp > 0;
        _ad(target, rawDmg, attacker);
        try {
            if (was && target.hp <= 0 && attacker && attacker.owner && target.owner !== attacker.owner) {
                const f = factions[attacker.owner]; if (!f) return;
                const d = target.entityType === 'unit' ? UNIT_DEFS[target.type] : BUILDING_DEFS[target.type];
                let v = 0; if (d && d.cost) for (const k in d.cost) v += d.cost[k];
                f.killVal48 = (f.killVal48 || 0) + v; if (target.entityType === 'unit') f.kills48 = (f.kills48 || 0) + 1; else f.razed48 = (f.razed48 || 0) + 1;
            }
        } catch (e) { }
    };
    // AoE3-style score: Economy + Military + Exploration + Society (click the panel for the breakdown)
    const SEEN = {};   // faction id -> Set of coarse map cells its units have walked through
    function trackSeen() {
        try { for (const u of units) { if (!u.owner || u.hp <= 0) continue; const k = Math.floor(u.x / 200) + ',' + Math.floor(u.y / 200); (SEEN[u.owner] = SEEN[u.owner] || new Set()).add(k); } } catch (e) { }
    }
    setInterval(() => { if (typeof gameStarted !== 'undefined' && gameStarted) trackSeen(); }, 1500);
    function cats(f) {
        let b = 0; if (typeof buildings !== 'undefined') for (const x of buildings) if (x.owner === f.id && x.built) b++;
        let techs = 0; try { techs = Object.keys(f.upgrades || {}).filter(k => f.upgrades[k]).length; } catch (e) { }
        const eco = Math.round((f.gathered48 || 0) / 10 + (f.traded48 || 0) / 20);
        const mil = Math.round((f.killVal48 || 0) / 8);
        const area = (typeof MAP_WIDTH !== 'undefined') ? (MAP_WIDTH / 200) * (MAP_HEIGHT / 200) : 1000;
        const expl = Math.round(((SEEN[f.id] ? SEEN[f.id].size : 0) / area) * 400);
        const soc = Math.round(b * 8 + techs * 20 + ((f.age || 1) - 1) * 150 + (f.relics48 || 0) * 40);
        return { eco, mil, expl, soc };
    }
    function scoreOf(f) { const c = cats(f); return c.eco + c.mil + c.expl + c.soc; }
    window.SCORECATS48 = cats;
    window.SCORE48 = scoreOf;
    const css = document.createElement('style'); css.id = 'score48css';
    css.textContent = `#score48{position:absolute;top:44px;right:10px;z-index:12;min-width:190px;max-width:260px;background:linear-gradient(180deg,rgba(32,22,12,.82),rgba(18,12,7,.82));border:1px solid #8a6528;border-radius:6px;padding:4px 8px 6px;font:600 12px/1.25 'Inter',system-ui,sans-serif;color:#f1e2bb;pointer-events:none;box-shadow:0 2px 10px rgba(0,0,0,.55)}
#score48 h4{margin:0 0 3px;font:700 10px 'Cinzel','Georgia',serif;letter-spacing:.14em;color:#d9b45a;text-transform:uppercase;border-bottom:1px solid rgba(217,180,90,.35);padding-bottom:2px}
#score48 .r{display:flex;align-items:center;gap:6px;padding:1px 0}
#score48 .fl48{width:27px;height:19px;flex:none;display:block}#score48 .fl48 svg{width:100%;height:100%}
#score48 .sw{width:9px;height:9px;border-radius:2px;border:1px solid rgba(0,0,0,.7);flex:none}
#score48 .nm{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#score48 .ag{color:#c9b27a;font-size:10px;min-width:20px;text-align:right}
#score48 .sc{min-width:48px;text-align:right;color:#ffe9a8;font-variant-numeric:tabular-nums}
#score48 .me .nm{color:#fff}
#score48{cursor:pointer;pointer-events:auto}
#score48 .d{display:flex;justify-content:space-between;gap:4px;font-size:9.5px;color:#c9b27a;padding:0 0 2px 15px}
#score48 .dead{opacity:.45;text-decoration:line-through}`;
    document.head.appendChild(css);
    const box = document.createElement('div'); box.id = 'score48'; box.style.display = 'none';
    const mainEl = document.querySelector('main') || document.body; mainEl.appendChild(box);
    const ROM = ['', 'I', 'II', 'III', 'IV'];
    let lastScore = 0;
    function updScore() {
        try {
            if (!gameStarted || typeof factions === 'undefined') { box.style.display = 'none'; return; }
            const ov = document.getElementById('main-menu-overlay'); if (ov && !ov.classList.contains('hidden') && getComputedStyle(ov).display !== 'none') { box.style.display = 'none'; return; }
            const rows = Object.values(factions).map(f => ({ f, s: scoreOf(f) })).sort((a, b) => b.s - a.s);
            box.style.display = '';
            const det = box.dataset.det === '1';
            box.innerHTML = '<h4>Score <span style="float:right;opacity:.6;font-size:9px">' + (det ? '▲' : '▼ details') + '</span></h4>' + rows.map(({ f, s }) => `<div class="r ${f.id === 'player' ? 'me' : ''} ${f.eliminated ? 'dead' : ''}"><span class="sw" style="background:${f.color}"></span><span class="fl48">${(window.FLAG52 && f.civ && window.FLAG52(f.civ)) || ''}</span><span class="nm">${(f.name || f.id).replace(/</g, '')}</span><span class="ag">${ROM[Math.min(4, f.age || 1)]}</span><span class="sc">${s}</span></div>` + (det ? (c => `<div class="d"><span>⚒${c.eco}</span><span>⚔${c.mil}</span><span>🧭${c.expl}</span><span>🏛${c.soc}</span></div>`)(cats(f)) : '')).join('');
        } catch (e) { }
    }
    box.addEventListener('click', () => { box.dataset.det = box.dataset.det === '1' ? '0' : '1'; updScore(); });
    setInterval(updScore, 1000);

    // ------------------------------------------------------------------ 4. green outline around a construction site while builders are assigned (or just after placing)
    const _db = drawBuilding;
    drawBuilding = function (b) {
        _db(b);
        try {
            if (b.owner !== 'player' || b.built) return;
            const now = nowS();
            if (b._seen48 === undefined) b._seen48 = now;
            let sel = false;
            for (const e of selectedEntities) if (e.entityType === 'unit' && (e.state === 'building' || (e.buildQueue && e.buildQueue.length)) && (e.targetEntityId === b.id || (e.buildQueue && e.buildQueue.includes(b.id)))) { sel = true; break; }
            const fresh = now - b._seen48 < 2.2;
            if (!sel && !fresh) return;
            const h = b.size / 2 + 2, pulse = 0.65 + 0.35 * Math.sin(now * 6);
            ctx.save(); ctx.translate(b.x, b.y);
            ctx.shadowColor = 'rgba(80,255,120,.9)'; ctx.shadowBlur = 10;
            ctx.strokeStyle = `rgba(90,255,130,${0.55 + 0.4 * pulse})`; ctx.lineWidth = 3; ctx.setLineDash([]);
            ctx.strokeRect(-h, -h, h * 2, h * 2);
            ctx.shadowBlur = 0; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(120,255,150,.95)';
            const L = Math.min(22, h * 0.45);
            [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => { ctx.beginPath(); ctx.moveTo(sx * h, sy * (h - L)); ctx.lineTo(sx * h, sy * h); ctx.lineTo(sx * (h - L), sy * h); ctx.stroke(); });
            ctx.fillStyle = `rgba(90,255,130,${0.07 + 0.05 * pulse})`; ctx.fillRect(-h, -h, h * 2, h * 2);
            ctx.restore();
        } catch (e) { }
    };

    // ------------------------------------------------------------------ 5. berry bushes: dense leafy bush, glossy berries, baked once per look
    const BUSH = new Map();
    function bushSprite(variant, bucket, R) {
        const key = variant + '|' + bucket + '|' + Math.round(R);
        let s = BUSH.get(key); if (s) return s;
        const K = 2.2, W = Math.ceil(R * 4.4 * K), cv = document.createElement('canvas'); cv.width = cv.height = W; const g = cv.getContext('2d');
        g.translate(W / 2, W / 2 + R * 0.35 * K); g.scale(K, K);
        const rnd = (i, j) => hash2(variant * 31 + i, bucket * 7 + j, 48);
        // soft ground shadow
        g.fillStyle = 'rgba(8,12,4,0.34)'; g.beginPath(); g.ellipse(R * 0.35, R * 0.55, R * 1.35, R * 0.5, 0.1, 0, 6.3); g.fill();
        const leafDark = ['#1f4a1c', '#1d4524', '#2b4a17'][variant % 3], leafMid = ['#3a7a2c', '#2f7a3a', '#4a7f26'][variant % 3], leafLit = ['#7ec24e', '#6cc060', '#a3c94a'][variant % 3];
        // woody base
        g.strokeStyle = '#4a3220'; g.lineWidth = 2; g.lineCap = 'round';
        for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.42; g.beginPath(); g.moveTo(0, R * 0.35); g.lineTo(Math.cos(a) * R * 0.7, Math.sin(a) * R * 0.5 + R * 0.1); g.stroke(); }
        // layered leaf masses (back to front) with lit tops
        const blobs = [];
        for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + rnd(i, 1) * 0.5, rr = R * (0.2 + rnd(i, 2) * 0.55); blobs.push([Math.cos(a) * rr * 1.1, Math.sin(a) * rr * 0.62 - R * 0.05, R * (0.5 + rnd(i, 3) * 0.28)]); }
        blobs.sort((a, b) => a[1] - b[1]);
        blobs.forEach(([x, y, r]) => {
            const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.05); gr.addColorStop(0, leafLit); gr.addColorStop(0.5, leafMid); gr.addColorStop(1, leafDark);
            g.fillStyle = gr; g.beginPath(); for (let k = 0; k <= 14; k++) { const a = k / 14 * 6.283, rr = r * (0.9 + 0.14 * Math.sin(a * 5 + x)); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.86; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); g.fill();
            g.strokeStyle = 'rgba(8,26,8,.55)'; g.lineWidth = 0.9; g.stroke();
        });
        // individual leaves for a leafy edge
        for (let i = 0; i < 44; i++) {
            const a = rnd(i, 10) * 6.283, rr = R * (0.15 + rnd(i, 11) * 0.8), x = Math.cos(a) * rr * 1.05, y = Math.sin(a) * rr * 0.6 - R * 0.12, ang = rnd(i, 12) * 6.283;
            g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = rnd(i, 13) > 0.5 ? leafLit : leafMid; g.globalAlpha = 0.85; g.beginPath(); g.ellipse(0, 0, R * 0.2, R * 0.085, 0, 0, 6.3); g.fill();
            g.strokeStyle = 'rgba(10,40,10,.5)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(-R * 0.18, 0); g.lineTo(R * 0.18, 0); g.stroke(); g.restore();
        }
        // berries: more when full
        const n = 5 + Math.round(bucket * 4.5), cols = variant % 3 === 1 ? ['#3b4fd0', '#5a6cf0', '#1f2a8a'] : variant % 3 === 2 ? ['#e0488a', '#f27ab0', '#a2175a'] : ['#e21c3a', '#ff5a6a', '#8a0a1e'];
        for (let i = 0; i < n; i++) {
            const a = rnd(i, 20) * 6.283, rr = R * (0.1 + rnd(i, 21) * 0.78), x = Math.cos(a) * rr * 1.05, y = Math.sin(a) * rr * 0.6 - R * 0.1, br = R * (0.1 + rnd(i, 22) * 0.04);
            const gr = g.createRadialGradient(x - br * 0.4, y - br * 0.45, br * 0.1, x, y, br * 1.1); gr.addColorStop(0, cols[1]); gr.addColorStop(0.55, cols[0]); gr.addColorStop(1, cols[2]);
            g.fillStyle = gr; g.beginPath(); g.arc(x, y, br, 0, 6.3); g.fill(); g.strokeStyle = 'rgba(30,0,10,.6)'; g.lineWidth = 0.6; g.stroke();
            g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(x - br * 0.35, y - br * 0.4, br * 0.28, 0, 6.3); g.fill();
        }
        s = { cv, K, W }; BUSH.set(key, s); return s;
    }
    const _drn = drawResourceNode;
    drawResourceNode = function (res) {
        if (res.type === 'wood' && res.radius !== undefined) { const by = res.y + res.radius * 0.7; ctx.save(); ctx.translate(res.x, by); ctx.scale(0.86, 0.86); ctx.translate(-res.x, -by); try { _drn(res); } finally { ctx.restore(); } return; }
        if (res.type !== 'food' || res.radius === undefined || isOasisMap20()) { _drn(res); return; }
        const ratio = Math.max(0.12, res.amount / (res.maxAmount || res.amount || 1)), R = res.radius * (0.9 + 0.2 * ratio);
        const variant = Math.floor(hash2(res.id, 5, 48) * 3), bucket = Math.min(4, Math.round(ratio * 4)) / 4;
        const s = bushSprite(variant, bucket, Math.round(res.radius));
        const k = R / Math.round(res.radius), W = s.W / s.K * k;
        ctx.save(); ctx.translate(res.x, res.y); ctx.imageSmoothingEnabled = true;
        ctx.drawImage(s.cv, -W / 2, -W / 2 - res.radius * 0.35 * k, W, W);
        ctx.restore();
    };

    // ---- richer, AoE3-like meadows: big soft patches of sun-lit and shaded ground, plus tall fern clumps
    try {
        const _bk = bakeChunk21;
        bakeChunk21 = function (cx, cy) {
            const cv = _bk(cx, cy);
            if (window.GROUND57 && window.GROUND57.on) return cv;
            try {
                if (!cv || !cv.getContext || cv.__p48) return cv; cv.__p48 = 1;
                const g = cv.getContext('2d'), k = cv.width / 480, R = (a, b) => hash2(cx * 131 + a, cy * 97 + b, 48);
                g.save(); g.scale(k, k);
                g.globalCompositeOperation = 'soft-light';
                for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {   // patches of the neighbouring chunks spill over, so no seams
                    const RN = (a, b) => hash2((cx + dx) * 131 + a, (cy + dy) * 97 + b, 48);
                    for (let i = 0; i < 7; i++) {
                        const x = RN(i, 1) * 480 + dx * 480, y = RN(i, 2) * 480 + dy * 480, r = 60 + RN(i, 3) * 110, light = RN(i, 4) > 0.45;
                        if (x + r < 0 || y + r < 0 || x - r > 480 || y - r > 480) continue;
                        const gr = g.createRadialGradient(x, y, 0, x, y, r);
                        gr.addColorStop(0, light ? 'rgba(255,236,120,.34)' : 'rgba(10,60,30,.32)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
                        g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
                    }
                }
                g.globalCompositeOperation = 'source-over';
                for (let i = 0; i < 5; i++) {   // fern clumps
                    const x = 40 + R(i, 11) * 400, y = 40 + R(i, 12) * 400, n = 5 + Math.floor(R(i, 13) * 4), sc = 0.9 + R(i, 14) * 0.7;
                    for (let j = 0; j < n; j++) {
                        const a = -Math.PI / 2 + (j - (n - 1) / 2) * 0.42, len = (11 + R(i, 20 + j) * 7) * sc;
                        g.strokeStyle = j % 2 ? 'rgba(54,112,36,.85)' : 'rgba(86,150,50,.85)'; g.lineWidth = 2.2 * sc; g.lineCap = 'round';
                        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * len * 0.5 + 3, y + Math.sin(a) * len * 0.5, x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
                    }
                }
                g.restore();
            } catch (e) { }
            return cv;
        };
    } catch (e) { console.warn('patches48', e); }
    try { const m = document.getElementById('m29'); if (m) { m.classList.add('rdy48'); } document.documentElement.classList.add('rdy48h'); } catch (e) { }
    console.log('v48a ok');
})();
