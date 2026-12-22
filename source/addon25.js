// ======================================================================
// v25.0 — civ flags on buildings, redrawn meat / stone / gold, carcass card in the left panel,
//         "Make Gate" button on walls (no separate gate in the build menu), enemies breach walls
//         instead of pacing back and forth.
// ======================================================================

// ------------------------------------------------------------ 1. civ flags
let curB25 = null;
const _drawBuilding25 = drawBuilding;
const CREST25 = new Map();
function crestImg25(civ, color) {
    const k = civ + '|' + color; let im = CREST25.get(k);
    if (!im) { im = new Image(); try { im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(window.getCivCrestSVG(civ, color).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); } catch (e) { } CREST25.set(k, im); }
    return im;
}
pennant19 = function (x, y, col, id) {
    const b = curB25, fac = b ? (factions[b.owner] || factions.player) : factions.player, civ = fac.civ, S = CIV19[civ] || {};
    const t = nowS(), wv = Math.sin(t * 3 + id) * 2.2, wv2 = Math.sin(t * 3 + id + 1.3) * 1.6, H = 26, fw = 23, fh = 15, yT = y - H + 1;
    // pole with a gold ball
    line19(x, y, x, y - H - 2, '#3b2a1a', 2); disc19(x, y - H - 3, 1.9, '#e2b93b', 0.8);
    // swallow-tailed cloth in the team colour
    const path = () => {
        ctx.beginPath(); ctx.moveTo(x, yT);
        ctx.bezierCurveTo(x + fw * 0.3, yT - 1.5 + wv * 0.5, x + fw * 0.65, yT + 1.5 + wv, x + fw, yT + 1 + wv2);
        ctx.lineTo(x + fw - 6, yT + fh * 0.5 + wv * 0.9);
        ctx.lineTo(x + fw, yT + fh - 1 + wv2);
        ctx.bezierCurveTo(x + fw * 0.65, yT + fh + 1.5 + wv, x + fw * 0.3, yT + fh - 1.5 + wv * 0.5, x, yT + fh); ctx.closePath();
    };
    const g = ctx.createLinearGradient(x, yT, x + fw, yT + fh); g.addColorStop(0, shadeHexColor(col, 18)); g.addColorStop(0.55, col); g.addColorStop(1, shadeHexColor(col, -28));
    path(); ctx.fillStyle = g; ctx.fill();
    // civ trim bands (top and bottom edge)
    ctx.save(); path(); ctx.clip(); ctx.fillStyle = '#e9c766'; ctx.globalAlpha = 0.95;
    ctx.fillRect(x, yT - 3 + wv * 0.4, fw + 2, 3.2); ctx.fillRect(x, yT + fh - 1.6 + wv * 0.4, fw + 2, 3.4); ctx.globalAlpha = 1;
    // the civ's coat of arms
    const im = crestImg25(civ, shadeHexColor(col, -22));
    if (im.complete && im.naturalWidth) { const cx = x + 9.5, cy = yT + fh / 2 + wv * 0.35; ctx.drawImage(im, cx - 6.4, cy - 7, 12.8, 13.8); }
    ctx.restore();
    path(); ctx.strokeStyle = 'rgba(30,18,10,0.7)'; ctx.lineWidth = 0.8; ctx.stroke();
};
drawBuilding = function (b) { curB25 = b; try { _drawBuilding25(b); } finally { curB25 = null; } };

// ------------------------------------------------------------ 2. resources: meat, stone, gold
function rock25(cx, cy, r, id, c0, c1, c2, moss) {
    const g = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.5, r * 0.1, cx, cy, r * 1.1);
    g.addColorStop(0, c0); g.addColorStop(0.55, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; blob(cx, cy, r, id, 14, 0.11); ctx.fill();
    ctx.strokeStyle = 'rgba(40,32,22,0.55)'; ctx.lineWidth = 0.9; ctx.stroke();
    // soft top light and a couple of cracks
    ctx.fillStyle = 'rgba(255,250,235,0.20)'; ctx.beginPath(); ctx.ellipse(cx - r * 0.25, cy - r * 0.45, r * 0.5, r * 0.22, -0.4, 0, 6.3); ctx.fill();
    ctx.strokeStyle = 'rgba(40,30,20,0.28)'; ctx.lineWidth = 0.8; ctx.beginPath();
    ctx.moveTo(cx - r * 0.1, cy - r * 0.2); ctx.lineTo(cx + r * 0.15, cy + r * 0.15); ctx.lineTo(cx + r * 0.05, cy + r * 0.5);
    ctx.moveTo(cx + r * 0.3, cy - r * 0.45); ctx.lineTo(cx + r * 0.5, cy - r * 0.1); ctx.stroke();
    if (moss) { ctx.fillStyle = 'rgba(96,130,50,0.55)'; ctx.beginPath(); ctx.ellipse(cx + r * 0.35, cy + r * 0.35, r * 0.3, r * 0.14, 0.3, 0, 6.3); ctx.fill(); }
}
function nugget25(x, y, s, id) {
    const a = hash2(id, 9, 3) * 6.28, pts = []; for (let i = 0; i < 6; i++) { const aa = a + i / 6 * 6.283, rr = s * (0.78 + hash2(id, i, 4) * 0.4); pts.push([x + Math.cos(aa) * rr, y + Math.sin(aa) * rr * 0.82]); }
    const g = ctx.createLinearGradient(x - s, y - s, x + s, y + s); g.addColorStop(0, '#fff6b8'); g.addColorStop(0.45, '#f7c61c'); g.addColorStop(1, '#b97a05');
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(110,70,0,0.8)'; ctx.lineWidth = 0.8; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(x - s * 0.3, y - s * 0.32, s * 0.2, 0, 6.3); ctx.fill();
}
function drawStone25(res, R) {
    const id = res.id; shadowEll21(R, 1.35);
    const set = [[-R * 0.5, R * 0.18, R * 0.62], [R * 0.52, R * 0.12, R * 0.56], [0, -R * 0.12, R * 0.8], [R * 0.05, R * 0.46, R * 0.46]];
    const warm = hash2(id, 2, 2) > 0.5;
    const cols = warm ? ['#dcd3bd', '#b3a98f', '#7d7461'] : ['#d3d6d6', '#a9aeb0', '#737a7d'];
    set.sort((a, b) => a[1] - b[1]).forEach((s, i) => rock25(s[0], s[1], s[2], id * 5 + i, cols[0], cols[1], cols[2], hash2(id, i, 6) > 0.55));
}
function drawGold25(res, R) {
    const id = res.id, t = nowS(); shadowEll21(R, 1.35);
    const set = [[-R * 0.48, R * 0.2, R * 0.58], [R * 0.5, R * 0.14, R * 0.54], [0, -R * 0.08, R * 0.78]];
    set.sort((a, b) => a[1] - b[1]).forEach((s, i) => rock25(s[0], s[1], s[2], id * 7 + i, '#8d7a5c', '#6a5740', '#3f3325', false));
    // gold veins and nuggets sitting in and on the rock
    for (let i = 0; i < 8; i++) { const nx = (hash2(id, i, 5) - 0.5) * R * 1.35, ny = (hash2(id, i, 6) - 0.5) * R * 0.95 - R * 0.05; nugget25(nx, ny, R * (0.14 + 0.07 * hash2(id, i, 7)), id * 11 + i); }
    // sparkles
    for (let k = 0; k < 2; k++) { const ph = (t * 0.9 + hash2(id, k, 8) * 5) % 3, a = ph < 0.5 ? Math.sin(ph / 0.5 * Math.PI) : 0; if (a <= 0) continue; const sx = (hash2(id, k, 12) - 0.5) * R * 1.2, sy = (hash2(id, k, 13) - 0.5) * R * 0.8 - R * 0.2; ctx.strokeStyle = `rgba(255,252,210,${a})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(sx - 4 * a, sy); ctx.lineTo(sx + 4 * a, sy); ctx.moveTo(sx, sy - 4 * a); ctx.lineTo(sx, sy + 4 * a); ctx.stroke(); }
}
function animalKind25(res) { return res.animalType || (res.maxAmount >= 450 ? 'boar' : 'deer'); }
function drawCarcass25(res, R) {
    const boar = animalKind25(res) === 'boar', ratio = Math.max(0.2, res.amount / (res.maxAmount || res.amount || 1)), s = 0.78 + 0.22 * ratio;
    ctx.save(); ctx.scale(s, s);
    // shadow and blood
    ctx.fillStyle = 'rgba(8,10,4,0.30)'; ctx.beginPath(); ctx.ellipse(2, 7, 17, 6.5, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = 'rgba(120,14,14,0.55)'; ctx.beginPath(); ctx.ellipse(-1, 5, 13, 4.6, 0.1, 0, 6.3); ctx.fill();
    const fur = boar ? ['#5a4636', '#3b2d23', '#241a14'] : ['#b88a58', '#8d623b', '#5f4126'], belly = boar ? '#7b6352' : '#e9dcc3';
    // stiff legs pointing up and sideways
    ctx.lineCap = 'round';
    [[-8, -3, -12, -11], [-3, -4, -4, -12.5], [5, -4, 8, -12.5], [9, -3, 14, -10]].forEach(([x0, y0, x1, y1]) => {
        ctx.strokeStyle = 'rgba(25,16,10,0.85)'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.strokeStyle = fur[1]; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.fillStyle = '#17110c'; ctx.beginPath(); ctx.arc(x1, y1, 1.6, 0, 6.3); ctx.fill();
    });
    // body lying on its side
    const bg = ctx.createLinearGradient(0, -8, 0, 9); bg.addColorStop(0, fur[0]); bg.addColorStop(0.5, fur[1]); bg.addColorStop(1, fur[2]);
    ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(0, 1, boar ? 15 : 13.5, boar ? 8.6 : 7.4, 0.04, 0, 6.3); ctx.fill(); ctx.strokeStyle = 'rgba(25,16,10,0.75)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(1, -3.4, boar ? 11 : 10, 2.8, 0, 0, 6.3); ctx.fill();
    if (boar) { ctx.strokeStyle = '#17110c'; ctx.lineWidth = 1.6; ctx.beginPath(); for (let i = -10; i <= 10; i += 3) { ctx.moveTo(i, 7.4 - Math.abs(i) * 0.05); ctx.lineTo(i + 1, 10); } ctx.stroke(); }
    else { ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-6 + i * 3.2, 3.5 + (i % 2) * 2, 0.9, 0, 6.3); ctx.fill(); } }
    // meat shows as the carcass is eaten
    if (ratio < 0.85) { ctx.fillStyle = '#b4232a'; ctx.beginPath(); ctx.ellipse(-1, 0, 6.5 * (1 - ratio) + 3, 3, 0.1, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#f1e6d2'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = -4; i <= 4; i += 2) { ctx.moveTo(i - 0.5, -2.2); ctx.lineTo(i + 0.5, 2.4); } ctx.stroke(); }
    // head resting on the ground
    if (boar) {
        ctx.fillStyle = fur[1]; ctx.beginPath(); ctx.ellipse(17, 3.2, 7, 5.2, 0.35, 0, 6.3); ctx.fill(); ctx.strokeStyle = 'rgba(25,16,10,0.8)'; ctx.stroke();
        ctx.fillStyle = '#8a6f5d'; ctx.beginPath(); ctx.ellipse(22.4, 5.2, 2.6, 2.3, 0.35, 0, 6.3); ctx.fill();
        ctx.strokeStyle = '#f3efe4'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(20.5, 7); ctx.quadraticCurveTo(25, 6, 25.2, 1.5); ctx.stroke();
        ctx.strokeStyle = '#17110c'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(16, 1.5); ctx.lineTo(18, 2.2); ctx.stroke();
    } else {
        ctx.fillStyle = fur[1]; ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(18, 4.5); ctx.lineTo(16, 8); ctx.lineTo(9, 4); ctx.fill();
        ctx.beginPath(); ctx.ellipse(19, 7.6, 5, 2.8, 0.3, 0, 6.3); ctx.fill(); ctx.strokeStyle = 'rgba(25,16,10,0.8)'; ctx.lineWidth = 0.9; ctx.stroke();
        ctx.strokeStyle = '#e5dcc3'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(17.5, 5.5); ctx.lineTo(14.5, -1.8); ctx.moveTo(16, 3.4); ctx.lineTo(12.4, 2); ctx.moveTo(15.8, 4.2); ctx.lineTo(18.4, -1.2); ctx.stroke();
    }
    ctx.restore();
}
const _drn25 = drawResourceNode;
drawResourceNode = function (res) {
    if (res.type !== 'gold' && res.type !== 'stone' && res.type !== 'carcass') { _drn25(res); return; }
    const ratio = Math.max(0.2, res.amount / (res.maxAmount || res.amount || 1)), R = (res.radius || 18) * (0.74 + 0.26 * ratio);
    ctx.save(); ctx.translate(res.x, res.y);
    if (res.type === 'gold') drawGold25(res, R); else if (res.type === 'stone') drawStone25(res, R); else drawCarcass25(res, R);
    ctx.restore();
};

// ------------------------------------------------------------ 3. carcass card (which animal, how much meat is left)
function portrait25(kind, size) {
    const cv = document.createElement('canvas'); cv.width = cv.height = size * 2; cv.style.cssText = `width:${size}px;height:${size}px`;
    const c = cv.getContext('2d'), saved = ctx; ctx = c;
    try { c.setTransform(size / 16, 0, 0, size / 16, size, size * 1.15); drawAnimal({ type: kind, x: 0, y: 0, facing: 0, hp: 1, maxHp: 1 }); } finally { ctx = saved; }
    return cv;
}
const _uls25 = updateSelectionLiveStats;
updateSelectionLiveStats = function () {
    _uls25();
    const e = selectedEntities.length === 1 ? selectedEntities[0] : null;
    if (!e || e.type !== 'carcass' || e.entityType) { const btn = document.getElementById('gate-btn-25'); if (btn) btn.style.display = 'none'; return gateBtnUpdate25(); }
    const kind = animalKind25(e), def = ANIMAL_DEFS[kind], icon = document.getElementById('sel-icon');
    if (icon) { icon.textContent = ''; icon.appendChild(portrait25(kind, 44)); }
    document.getElementById('sel-name').textContent = def.name + ' — Carcass';
    document.getElementById('sel-owner').textContent = 'Fresh meat · ' + (kind === 'boar' ? 'a boar' : 'a deer');
    document.getElementById('sel-hp-text').textContent = `${Math.ceil(e.amount)} / ${e.maxAmount}`;
    document.getElementById('sel-hp-bar').style.width = `${Math.max(0, e.amount / e.maxAmount * 100)}%`;
    document.getElementById('sel-stats').innerHTML = `<span>🥩 ${Math.ceil(e.amount)} food left (of ${e.maxAmount})</span>`;
    gateBtnUpdate25();
};

// ------------------------------------------------------------ 4. gates are made from wall sections
function gateBtnUpdate25() {
    let btn = document.getElementById('gate-btn-25');
    if (!btn) {
        const nm = document.getElementById('sel-name'); if (!nm || !nm.parentElement) return;
        btn = document.createElement('button'); btn.type = 'button'; btn.id = 'gate-btn-25'; btn.className = 'gate-btn-25'; btn.onclick = makeGate25; nm.parentElement.appendChild(btn);
    }
    const walls = selectedEntities.filter(e => e.entityType === 'building' && e.owner === 'player' && e.type === 'palisade_wall' && e.built);
    btn.style.display = walls.length ? '' : 'none';
    btn.textContent = `🚪 Make Gate${walls.length > 1 ? ' ×' + walls.length : ''} (${50 * walls.length} 🪵)`;
    btn.title = 'Turn this wall section into a gate your units can walk through (50 wood each)';
}
function makeGate25() {
    const walls = selectedEntities.filter(e => e.entityType === 'building' && e.owner === 'player' && e.type === 'palisade_wall' && e.built);
    if (!walls.length) return;
    const cost = { wood: 50 * walls.length };
    if (!canAfford('player', cost)) { showToast("Not enough wood for a gate (50 wood each).", 'red'); return; }
    spendResources('player', cost);
    walls.forEach(b => {
        const ratio = b.hp / Math.max(1, b.maxHp); b.type = 'palisade_gate'; b.maxHp = bldStat('palisade_gate', 'player', 'hp'); b.hp = Math.max(1, Math.round(b.maxHp * ratio)); b.gateOpen = false; b.sight = BUILDING_DEFS.palisade_gate.sight;
    });
    try { SoundEngine.playSFX('gate', walls[0].x, walls[0].y); } catch (e) { }
    showToast(walls.length > 1 ? `${walls.length} gates built.` : 'Gate built — your units walk through, enemies must break it.', 'emerald');
    navSig = ''; updateSelectionUI();
}
(function () { const st = document.createElement('style'); st.textContent = '.gate-btn-25{background:#3b2a0d;border:1px solid #d9a21b;color:#fde9b0;border-radius:6px;padding:1px 8px;font-size:11px;cursor:pointer;white-space:nowrap;margin-left:6px}.gate-btn-25:hover{background:#6b4a14}'; document.head.appendChild(st); })();

// a proper, rotated gate: two posts, a lintel, doors that swing open for friends
const _drawBuilding25b = drawBuilding;
drawBuilding = function (b) {
    const def = BUILDING_DEFS[b.type]; if (!def || !def.isGate) { _drawBuilding25b(b); return; }
    const half = b.size / 2, a = b.ang || 0, ca = Math.cos(a), sa = Math.sin(a), fac = factions[b.owner] || factions.player, stone = !!(fac.upgrades && fac.upgrades.stone_wall);
    const isSel = selectedEntities.some(e => e.id === b.id), P = (s, z) => [s * ca, s * sa - z];
    const wood = stone ? ['#a39b8d', '#7d756a', '#5c564d'] : ['#9b6a3a', '#6e4624', '#43280f'], doorC = stone ? '#5f5a52' : '#7c4d2b';
    ctx.save(); ctx.translate(b.x, b.y); if (!b.built) ctx.globalAlpha = 0.62;
    if (isSel) { ctx.strokeStyle = isAllied(b.owner, 'player') ? '#4ade80' : '#ef4444'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 4, half + 8, 12, a * 0.3, 0, 6.3); ctx.stroke(); }
    ctx.fillStyle = 'rgba(0,0,0,0.30)'; ctx.save(); ctx.translate(3, 5); ctx.rotate(a); ctx.fillRect(-half, -5, b.size, 11); ctx.restore();
    const quad = (pts, fill, stroke) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (stroke !== false) { ctx.strokeStyle = 'rgba(25,14,6,0.7)'; ctx.lineWidth = 0.9; ctx.lineJoin = 'round'; ctx.stroke(); } };
    const open = !!b.gateOpen, hs = half - 7, DH = 21;
    // doorway: dark when open, planked doors when shut
    if (open) {
        quad([P(-hs, 0), P(hs, 0), P(hs, DH), P(-hs, DH)], 'rgba(20,12,6,0.55)', false);
        quad([P(-hs, 0), P(-hs + 4, 0), P(-hs + 4, DH), P(-hs, DH)], doorC); quad([P(hs - 4, 0), P(hs, 0), P(hs, DH), P(hs - 4, DH)], doorC);
    } else {
        quad([P(-hs, 0), P(hs, 0), P(hs, DH), P(-hs, DH)], doorC);
        ctx.strokeStyle = 'rgba(25,14,6,0.45)'; ctx.lineWidth = 0.8; ctx.beginPath();
        for (let s = -hs + 4; s < hs; s += 4) { const p0 = P(s, 0), p1 = P(s, DH); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); } ctx.stroke();
        ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 1.6; [5, 15].forEach(z => { const p0 = P(-hs, z), p1 = P(hs, z); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); });
        ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 1.2; const m0 = P(0, 0), m1 = P(0, DH); ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.lineTo(m1[0], m1[1]); ctx.stroke();
        const k = P(0, 10); ctx.fillStyle = '#d6b24a'; ctx.beginPath(); ctx.arc(k[0] - 2.2, k[1], 1.2, 0, 6.3); ctx.arc(k[0] + 2.2, k[1], 1.2, 0, 6.3); ctx.fill();
    }
    // the two gate towers
    [-1, 1].forEach(sd => {
        const sx = sd * (half - 3.5), tw = 4.4, TH = 31, g = ctx.createLinearGradient(sx - tw, 0, sx + tw, 0); g.addColorStop(0, wood[0]); g.addColorStop(0.5, wood[1]); g.addColorStop(1, wood[2]);
        quad([P(sx - tw, 0), P(sx + tw, 0), P(sx + tw, TH), P(sx - tw, TH)], g);
        const c0 = P(sx - tw, TH), c1 = P(sx + tw, TH), ap = P(sx, TH + 7); quad([c0, c1, ap], stone ? '#b5ada0' : '#b57a3a');
        ctx.strokeStyle = 'rgba(25,14,6,0.4)'; ctx.lineWidth = 0.8; ctx.beginPath(); for (let z = 6; z < TH; z += 6) { const p0 = P(sx - tw, z), p1 = P(sx + tw, z); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); } ctx.stroke();
    });
    // lintel with a team-colour banner
    quad([P(-half + 1, 27), P(half - 1, 27), P(half - 1, 33), P(-half + 1, 33)], wood[1]);
    const bn = fac.color; quad([P(-5, 27), P(5, 27), P(5, 20), P(0, 17), P(-5, 20)], bn);
    ctx.restore();
    if (b.hp < b.maxHp || !b.built) {
        const barW = Math.max(36, b.size * 0.85), bx = b.x - barW / 2, by = b.y - half - 22; ctx.fillStyle = '#09090b'; ctx.fillRect(bx, by, barW, 5);
        ctx.fillStyle = !b.built ? '#facc15' : (isAllied(b.owner, 'player') ? '#22c55e' : '#ef4444'); ctx.fillRect(bx, by, barW * Math.max(0, !b.built ? b.buildProgress / b.buildTime : b.hp / b.maxHp), 5);
    }
};

// ------------------------------------------------------------ 5. enemies break through walls instead of pacing
function reachOf25(u, tg) { return (u.range || 30) + (tg.size ? tg.size / 2 : (tg.radius || 10)) + 14; }
function breachFor25(u, tg) {
    let best = null, bs = Infinity;
    for (const w of buildings) {
        const bd = BUILDING_DEFS[w.type]; if (!(bd.isWall || bd.isGate) || !w.built || isAllied(w.owner, u.owner)) continue;
        const d = Math.hypot(w.x - u.x, w.y - u.y); if (d > 130) continue;
        const s = d + 0.6 * Math.hypot(w.x - tg.x, w.y - tg.y) + (bd.isGate ? 25 : 0);
        if (s < bs) { bs = s; best = w; }
    }
    return best;
}
function tryBreach25(u, tg) {
    if (u.breach25 && u.breach25.until > gameTime) return true;
    const w = breachFor25(u, tg); if (!w) return false;
    u.breach25 = { id: w.id, orig: tg.id, until: gameTime + 30 }; u.state = 'attacking'; u.targetEntityId = w.id; u.targetPos = null; return true;
}
const breaching25 = u => u.breach25 && u.breach25.until > gameTime;
const _retarget25 = retarget22;
retarget22 = function (fac, army, force) { return _retarget25(fac, army.filter(u => !breaching25(u)), force); };
let fr25 = 0;
const _uu25 = updateUnits;
updateUnits = function (dt) {
    _uu25(dt); fr25++;
    for (const u of units) {
        if (u.owner === 'player' || u.naval || (u.id + fr25) % 18 !== 0) continue;
        if (u.breach25) {
            const w = buildings.find(b => b.id === u.breach25.id);
            if (!w || u.breach25.until <= gameTime) {
                const orig = u.breach25.orig; u.breach25 = null;
                if (units.some(x => x.id === orig) || buildings.some(x => x.id === orig)) { u.state = 'attacking'; u.targetEntityId = orig; } else if (u.state === 'attacking') { u.state = 'idle'; u.targetEntityId = null; }
                u.p25 = null; continue;
            }
            if (u.state !== 'attacking' || u.targetEntityId !== w.id) { u.state = 'attacking'; u.targetEntityId = w.id; }
            continue;
        }
        if (u.state !== 'attacking') { u.p25 = null; continue; }
        const tg = units.find(x => x.id === u.targetEntityId) || buildings.find(x => x.id === u.targetEntityId);
        if (!tg || BUILDING_DEFS[tg.type] && (BUILDING_DEFS[tg.type].isWall || BUILDING_DEFS[tg.type].isGate)) { u.p25 = null; continue; }
        if (Math.hypot(tg.x - u.x, tg.y - u.y) <= reachOf25(u, tg)) { u.p25 = null; continue; }
        const p = u.p25;
        if (p && Math.hypot(u.x - p.x, u.y - p.y) < 6) { p.n++; if (p.n >= 7) { tryBreach25(u, tg); u.p25 = null; } } else u.p25 = { x: u.x, y: u.y, n: 0 };
    }
};
