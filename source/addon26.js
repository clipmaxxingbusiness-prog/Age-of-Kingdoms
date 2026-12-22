// ======================================================================
// v26.0 — rounder art (smooth blobs, softer pines), AI difficulty levels, fixed-size civ info box
// ======================================================================
// ---- smooth organic outlines: every blob is a closed curve through its points, not a polygon
blob = function (cx, cy, rad, id, n, jit) {
    const pts = []; n = Math.max(7, n);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, rr = rad * (1 - jit + hash2(id, i, 3) * jit * 2); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    ctx.beginPath(); ctx.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    ctx.closePath();
};
// ---- pine trees: soft, drooping tiers instead of zig-zag triangles
function pine26(R, id, sway) {
    const g = ['#2b6b45', '#3d8a58', '#1a4a2f'];
    for (let k = 0; k < 4; k++) {
        const y = R * 0.55 - k * R * 0.52, w = R * (1.12 - k * 0.22), top = y - R * 0.95, sw = sway * (0.3 + k * 0.25);
        const gr = ctx.createRadialGradient(sw - w * 0.3, top + R * 0.3, w * 0.1, sw, y - R * 0.2, w * 1.2); gr.addColorStop(0, g[1]); gr.addColorStop(0.6, g[0]); gr.addColorStop(1, g[2]);
        ctx.fillStyle = gr; ctx.strokeStyle = 'rgba(10,35,20,0.45)'; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(sw, top);
        ctx.bezierCurveTo(sw + w * 0.25, top + R * 0.35, sw + w * 0.8, y - R * 0.45, sw + w, y + R * 0.02);
        ctx.quadraticCurveTo(sw + w * 0.55, y + R * 0.18, sw + w * 0.25, y + R * 0.06); ctx.quadraticCurveTo(sw, y + R * 0.2, sw - w * 0.25, y + R * 0.06); ctx.quadraticCurveTo(sw - w * 0.55, y + R * 0.18, sw - w, y + R * 0.02);
        ctx.bezierCurveTo(sw - w * 0.8, y - R * 0.45, sw - w * 0.25, top + R * 0.35, sw, top); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,230,0.10)'; ctx.beginPath(); ctx.ellipse(sw - w * 0.25, y - R * 0.45, w * 0.28, R * 0.12, -0.6, 0, 6.3); ctx.fill();
    }
}
const _drn26 = drawResourceNode;
drawResourceNode = function (res) {
    if (res.type === 'wood' && !isOasisMap20()) {
        const id = res.id, pine = hash2(Math.floor(res.x / 260), Math.floor(res.y / 260), 5) > 0.55 ? (hash2(id, 1, 2) > 0.2) : (hash2(id, 1, 2) > 0.85);
        if (pine) {
            const ratio = Math.max(0.15, res.amount / (res.maxAmount || res.amount || 1)), R = res.radius * (0.72 + 0.28 * ratio), t = nowS(), sway = Math.sin(t * 1.3 + id) * 1.3;
            ctx.save(); ctx.translate(res.x, res.y); shadowEll21(R, 1.5);
            const tr = ctx.createLinearGradient(-3, 0, 3, 0); tr.addColorStop(0, '#7a5530'); tr.addColorStop(1, '#46301a'); ctx.fillStyle = tr; ctx.beginPath(); ctx.moveTo(-3.2, R * 0.95); ctx.quadraticCurveTo(-2.4, R * 0.3, -1.8, -R * 0.2); ctx.lineTo(1.8, -R * 0.2); ctx.quadraticCurveTo(2.6, R * 0.3, 3.6, R * 0.95); ctx.closePath(); ctx.fill();
            pine26(R, id, sway); ctx.restore(); return;
        }
    }
    _drn26(res);
};

// ---- AI difficulty
const DIFFS26 = {
    easiest: { name: 'Easiest', gather: 0.55, think: 0.55, army: 2.6, hp: 1 },
    standard: { name: 'Standard', gather: 0.8, think: 0.8, army: 1.7, hp: 1 },
    moderate: { name: 'Moderate', gather: 1, think: 1, army: 1.3, hp: 1 },
    hard: { name: 'Hard', gather: 1.2, think: 1.15, army: 1, hp: 1 },
    hardest: { name: 'Hardest', gather: 1.45, think: 1.3, army: 0.85, hp: 1.1 },
    extreme: { name: 'Extreme', gather: 1.8, think: 1.5, army: 0.7, hp: 1.2 }
};
function diffOf26(owner) {
    if (!owner || owner === 'player') return null;
    const f = factions[owner]; if (!f || (f.isHuman)) return null;
    const m = /^bot_(\d+)$/.exec(String(owner)); const bot = m && skirmishConfig.bots[+m[1] - 1];
    return DIFFS26[(bot && bot.diff) || 'moderate'] || DIFFS26.moderate;
}
const _cs26 = computeStat;
computeStat = function (isBuilding, key, owner, stat) {
    const v = _cs26(isBuilding, key, owner, stat);
    if (typeof v !== 'number' || owner === 'player') return v;
    const d = diffOf26(owner); if (!d) return v;
    if (!isBuilding && /^gather/.test(stat)) return v * d.gather;
    if (!isBuilding && stat === 'hp' && d.hp !== 1 && UNIT_DEFS[key] && UNIT_DEFS[key].atk > 0) return Math.round(v * d.hp);
    return v;
};
const _uai26 = updateEnemyAI;
updateEnemyAI = function (fac, dt) { const d = diffOf26(fac.id); _uai26(fac, d ? dt * d.think : dt); };
const _arm26 = aiRaidMin22;
aiRaidMin22 = function (fac) { const d = diffOf26(fac.id); return Math.max(3, Math.round(_arm26(fac) * (d ? d.army : 1))); };
function makeDiffSel26(bot) {
    const s = document.createElement('select'); s.title = 'AI difficulty';
    s.className = 'bg-stone-950 border border-amber-700/80 rounded px-2 py-1 font-ui text-xs text-amber-100';
    s.innerHTML = Object.keys(DIFFS26).map(k => `<option value="${k}" ${(bot.diff || 'moderate') === k ? 'selected' : ''}>${DIFFS26[k].name}</option>`).join('');
    s.onchange = () => { bot.diff = s.value; };
    return s;
}

// ---- civ info box keeps one size; the text shrinks or grows to fit
function fitCivInfo26(info) {
    const head = info.firstElementChild; if (!head) return;
    let body = info.querySelector('.fit26'); if (!body) { body = document.createElement('div'); body.className = 'fit26'; while (head.nextSibling) body.appendChild(head.nextSibling); info.appendChild(body); }
    for (let fs = 19; fs >= 7; fs -= 0.5) { body.style.fontSize = fs + 'px'; if (info.scrollHeight <= info.clientHeight + 1) break; }
}
