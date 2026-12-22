// ======================================================================
// v20.0 — OASIS MAP: a big oasis lake in the middle, desert all around.
//         Date palms & acacias, prickly-pear forage, sandstone, gazelles & warthogs, dunes.
// ======================================================================
skirmishConfig.mapType = skirmishConfig.mapType || 'river';
let oasis20 = null;          // {cx, cy (tiles), R (tiles), ponds:[{c,r,rad}]}
const isOasisMap20 = () => skirmishConfig.mapType === 'oasis';

// ---- lobby: map type selector next to the map size
(function () {
    const sizeSel = document.getElementById('select-map-size'); if (!sizeSel) return;
    const holder = sizeSel.parentElement; if (!holder || document.getElementById('select-map-type')) return;
    const box = document.createElement('div'); box.className = holder.className;
    box.innerHTML = `<label for="select-map-type" class="font-medieval text-[10px] text-amber-300/80 uppercase mb-0.5">Map Type</label>
<select id="select-map-type" class="bg-stone-950 border border-amber-700/80 rounded px-2.5 py-1 font-ui text-xs text-amber-200">
<option value="river">River Valley (grassland)</option><option value="oasis">Oasis (desert, lake in the middle)</option></select>`;
    holder.parentElement.insertBefore(box, holder.nextSibling);
    const sel = box.querySelector('select'); sel.value = skirmishConfig.mapType;
    sel.addEventListener('change', () => { skirmishConfig.mapType = sel.value; try { SoundEngine.playSFX('ui'); } catch (e) { } });
})();

// ---- terrain carving (called instead of the river)
function carveOasis20() {
    const cx = MAP_COLS / 2, cy = MAP_ROWS / 2, R = MAP_COLS * 0.115, ph = Math.random() * 6.28;
    oasis20 = { cx, cy, R, ph, ponds: [] };
    const lakeAt = (c, r) => { const dx = c + 0.5 - cx, dy = (r + 0.5 - cy) * 1.08, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx); return d < R * (1 + 0.16 * Math.sin(3 * a + ph) + 0.09 * Math.sin(5 * a + ph * 2)); };
    for (let r = 0; r < MAP_ROWS; r++) for (let c = 0; c < MAP_COLS; c++) if (lakeAt(c, r)) mapGrid[r][c] = TERRAIN.WATER;
    // small ponds out in the desert (never near a start position)
    const spawns = [[0.16, 0.8], [0.84, 0.2], [0.16, 0.2], [0.84, 0.8], [0.3, 0.5]].map(([x, y]) => [x * MAP_COLS, y * MAP_ROWS]);
    const want = MAP_COLS >= 128 ? 5 : (MAP_COLS >= 90 ? 4 : 3);
    for (let i = 0, tries = 0; i < want && tries < 400; tries++) {
        const c = 8 + Math.random() * (MAP_COLS - 16), r = 8 + Math.random() * (MAP_ROWS - 16), rad = 2.2 + Math.random() * 1.6;
        if (Math.hypot(c - cx, r - cy) < R * 2.3) continue;
        if (spawns.some(s => Math.hypot(s[0] - c, s[1] - r) < MAP_COLS * 0.2)) continue;
        if (oasis20.ponds.some(p => Math.hypot(p.c - c, p.r - r) < MAP_COLS * 0.2)) continue;
        oasis20.ponds.push({ c, r, rad }); i++;
        for (let rr = Math.floor(r - rad - 1); rr <= r + rad + 1; rr++) for (let cc = Math.floor(c - rad - 1); cc <= c + rad + 1; cc++) if (rr >= 0 && cc >= 0 && rr < MAP_ROWS && cc < MAP_COLS && Math.hypot(cc + 0.5 - c, rr + 0.5 - r) < rad) mapGrid[rr][cc] = TERRAIN.WATER;
    }
}
// is a world position inside an oasis (lake grove or a pond's grove)?
function inOasis20(x, y) {
    if (!oasis20) return false; const c = x / TILE_SIZE, r = y / TILE_SIZE;
    if (Math.hypot(c - oasis20.cx, (r - oasis20.cy) * 1.05) < oasis20.R * 1.7) return true;
    return oasis20.ponds.some(p => Math.hypot(c - p.c, r - p.r) < p.rad + 3.2);
}

const _ig20 = initGame;
initGame = function () {
    if (!isOasisMap20()) oasis20 = null;
    _ig20();
    if (!isOasisMap20() || !oasis20) return;
    const sizeDef = MAP_SIZE_DEFS[skirmishConfig.mapSize] || MAP_SIZE_DEFS.small, resMult = sizeDef.resMult;
    const tcs = buildings.filter(b => b.type === 'town_center');
    // 1. the land turns to desert, except the green belts around the water
    for (let r = 0; r < MAP_ROWS; r++) for (let c = 0; c < MAP_COLS; c++) {
        if (mapGrid[r][c] === TERRAIN.GRASS || mapGrid[r][c] === TERRAIN.DIRT) mapGrid[r][c] = inOasis20((c + 0.5) * TILE_SIZE, (r + 0.5) * TILE_SIZE) ? TERRAIN.GRASS : TERRAIN.SAND;
    }
    // 2. deserts are short of wood: thin out the groves away from the start positions
    resourcesList = resourcesList.filter(n => {
        if (n.type !== 'wood' || inOasis20(n.x, n.y)) return true;
        if (tcs.some(t => Math.hypot(t.x - n.x, t.y - n.y) < 330)) return true;
        return hash2(Math.floor(n.x / 230), Math.floor(n.y / 230), 77) < 0.5;
    });
    // 3. rich belt around the oasis lake and each pond
    const free = (x, y, rad, kind) => {
        if (isWaterAt(x, y) || x < 80 || y < 80 || x > MAP_WIDTH - 80 || y > MAP_HEIGHT - 80) return false;
        for (const o of resourcesList) { if (Math.hypot(o.x - x, o.y - y) < (o.radius + rad) * (o.type === kind ? 0.9 : 1.25)) return false; }
        for (const b of buildings) if (Math.hypot(b.x - x, b.y - y) < b.size * 0.8 + rad + 20) return false;
        // keep a 1-tile margin from water so villagers can reach the node
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (isWaterAt(x + dx * (rad + 14), y + dy * (rad + 14))) return false;
        return true;
    };
    const put = (type, x, y, amount, rad, variant) => { if (!free(x, y, rad, type)) return false; resourcesList.push({ id: nextEntityId++, type, x, y, amount, maxAmount: amount, radius: rad, variant }); return true; };
    const cluster = (type, x, y, n, amount, rad) => { let k = 0; for (let t = 0; t < n * 14 && k < n; t++) { const a = Math.random() * 6.283, d = k ? 30 + Math.random() * 28 * Math.sqrt(k) : 0; if (put(type, x + Math.cos(a) * d, y + Math.sin(a) * d, amount, rad, 0)) k++; } return k; };
    const around = (cx, cy, rMin, rMax, fn, tries) => { for (let i = 0; i < tries; i++) { const a = Math.random() * 6.283, d = rMin + Math.random() * (rMax - rMin); if (fn(cx + Math.cos(a) * d, cy + Math.sin(a) * d)) return true; } return false; };
    const lc = oasis20.cx * TILE_SIZE, lr = oasis20.cy * TILE_SIZE, Rpx = oasis20.R * TILE_SIZE;
    // lake: palm groves, forage patches, a gold and a stone vein
    for (let i = 0; i < 7 + 2 * resMult; i++) around(lc, lr, Rpx * 1.2, Rpx * 1.75, (x, y) => cluster('wood', x, y, 7 + Math.floor(Math.random() * 7), 150, 14) >= 4, 30);
    for (let i = 0; i < 4 + resMult; i++) around(lc, lr, Rpx * 1.15, Rpx * 1.7, (x, y) => cluster('food', x, y, 6 + Math.floor(Math.random() * 3), 200, 14) >= 4, 30);
    for (let i = 0; i < 1 + Math.ceil(resMult / 2); i++) { around(lc, lr, Rpx * 1.3, Rpx * 1.8, (x, y) => cluster('gold', x, y, 6, 500, 17) >= 4, 30); around(lc, lr, Rpx * 1.3, Rpx * 1.8, (x, y) => cluster('stone', x, y, 5, 400, 17) >= 4, 30); }
    oasis20.ponds.forEach(p => { const px = p.c * TILE_SIZE, py = p.r * TILE_SIZE, pr = p.rad * TILE_SIZE;
        around(px, py, pr + 40, pr + 95, (x, y) => cluster('wood', x, y, 6, 150, 14) >= 3, 24);
        around(px, py, pr + 40, pr + 95, (x, y) => cluster('food', x, y, 5, 200, 14) >= 3, 24);
        if (Math.random() < 0.5) around(px, py, pr + 60, pr + 120, (x, y) => cluster(Math.random() < 0.5 ? 'gold' : 'stone', x, y, 5, 450, 17) >= 3, 24); });
    // 4. gazelles come to drink at the oasis
    for (let i = 0; i < 5 + 2 * resMult; i++) {
        const a = Math.random() * 6.283, d = Rpx * (1.25 + Math.random() * 0.6), x = lc + Math.cos(a) * d, y = lr + Math.sin(a) * d * 1.0, dd = ANIMAL_DEFS.deer;
        if (!isWaterAt(x, y)) animals.push({ id: nextEntityId++, type: 'deer', x, y, homeX: x, homeY: y, hp: dd.hp, maxHp: dd.hp, atk: dd.atk, speed: dd.speed, food: dd.food, radius: dd.radius, state: 'wander', wanderTimer: 2, facing: 0, attackCooldown: 0 });
    }
};
// animal names fit the place
const _ssb20 = startSkirmishBattle;
startSkirmishBattle = function () {
    const des = isOasisMap20();
    ANIMAL_DEFS.deer.name = des ? 'Gazelle' : 'Wild Deer'; ANIMAL_DEFS.deer.icon = des ? '🦌' : '🦌';
    ANIMAL_DEFS.boar.name = des ? 'Warthog' : 'Wild Boar';
    _ssb20();
    if (des) { try { showToast('Oasis map: wood is scarce in the desert. The oasis in the middle is rich.', 'amber'); } catch (e) { } }
};

// ---- desert ground
const PAL_DUNE = ['#e4cb8e', '#dcc283', '#d4b878', '#ccae6c', '#c4a462'];
const _dtl20 = drawTerrainLayer;
drawTerrainLayer = function (r0, r1, c0, c1) {
    if (!isOasisMap20()) { _dtl20(r0, r1, c0, c1); return; }
    const t = nowS(), S = TILE_SIZE, wetNear = (r, c) => { for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = r + dr, cc = c + dc; if (rr >= 0 && cc >= 0 && rr < MAP_ROWS && cc < MAP_COLS && mapGrid[rr][cc] === TERRAIN.WATER) return true; } return false; };
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        if (fogGrid[r][c] === 0) continue;
        const T = mapGrid[r][c], x = c * S, y = r * S, h = hash2(c, r);
        if (T === TERRAIN.WATER) {
            const w = Math.sin(t * 1.3 + c * 0.7 + r * 0.5);
            ctx.fillStyle = w > 0.3 ? '#35b1ae' : (w < -0.3 ? '#1f8f98' : '#2aa0a5'); ctx.fillRect(x, y, S + 0.5, S + 0.5);
            if (h < 0.45) { const ox = (t * 7 + h * 60) % 30; ctx.strokeStyle = 'rgba(220,255,250,0.32)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + ox, y + 8 + h * 24); ctx.lineTo(x + ox + 8, y + 8 + h * 24); ctx.stroke(); }
            const land = (rr, cc) => rr >= 0 && cc >= 0 && rr < MAP_ROWS && cc < MAP_COLS && mapGrid[rr][cc] !== TERRAIN.WATER;
            ctx.fillStyle = 'rgba(190,240,225,0.28)'; // shallow rim
            if (land(r - 1, c)) ctx.fillRect(x, y, S, 5); if (land(r + 1, c)) ctx.fillRect(x, y + S - 5, S, 5); if (land(r, c - 1)) ctx.fillRect(x, y, 5, S); if (land(r, c + 1)) ctx.fillRect(x + S - 5, y, 5, S);
            if (h > 0.93) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + h * 28, y + 14 + h * 8, 3, 1.5); }
            continue;
        }
        if (T === TERRAIN.GRASS) { // lush oasis ground
            const pal = ['#6f8f3a', '#648534', '#7a9a42', '#5c7c30'], p = hash2(c >> 1, r >> 1, 5) * 0.6 + h * 0.4;
            ctx.fillStyle = pal[Math.min(3, Math.floor(p * 4))]; ctx.fillRect(x, y, S + 0.5, S + 0.5);
            if (h > 0.45) { ctx.strokeStyle = 'rgba(30,50,15,0.32)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 3; i++) { const px = x + 6 + hash2(c, r, i + 1) * 28, py = y + 10 + hash2(c, r, i + 9) * 24; ctx.moveTo(px, py); ctx.lineTo(px - 2, py - 5); ctx.moveTo(px, py); ctx.lineTo(px + 2, py - 5); } ctx.stroke(); }
            if (h > 0.95) { ctx.fillStyle = ['#f9a8d4', '#fde68a', '#fff'][Math.floor(h * 1000) % 3]; ctx.beginPath(); ctx.arc(x + 10 + h * 20, y + 12 + h * 14, 2, 0, 6.3); ctx.fill(); }
            continue;
        }
        // desert sand: big slow dune bands + ripples
        const dune = Math.sin(c * 0.16 + Math.sin(r * 0.1) * 2.2) * 0.5 + Math.sin(r * 0.21 + c * 0.05 + Math.sin(c * 0.07) * 1.5) * 0.5;
        const q = Math.max(0, Math.min(0.999, (dune + 1) / 2 * 0.75 + h * 0.25));
        ctx.fillStyle = PAL_DUNE[Math.floor(q * PAL_DUNE.length)]; ctx.fillRect(x, y, S + 0.5, S + 0.5);
        if (wetNear(r, c)) { ctx.fillStyle = 'rgba(120,90,40,0.20)'; ctx.fillRect(x, y, S + 0.5, S + 0.5); }
        if (h > 0.35) { ctx.strokeStyle = 'rgba(130,95,45,0.28)'; ctx.lineWidth = 1.2; ctx.beginPath(); const yy = y + 12 + h * 18; ctx.moveTo(x + 2, yy); ctx.quadraticCurveTo(x + 12, yy - 4, x + 22, yy); ctx.quadraticCurveTo(x + 31, yy + 3, x + 39, yy - 1); ctx.stroke(); }
        if (h > 0.84) { ctx.strokeStyle = 'rgba(255,245,210,0.35)'; ctx.beginPath(); ctx.moveTo(x + 4, y + 6 + h * 10); ctx.quadraticCurveTo(x + 18, y + 2 + h * 10, x + 34, y + 7 + h * 10); ctx.stroke(); }
        if (h < 0.05) { ctx.fillStyle = 'rgba(110,90,60,0.55)'; ctx.fillRect(x + 8 + h * 200, y + 10 + h * 300, 3, 2); }
        if (h > 0.985) { ctx.strokeStyle = '#8a7a45'; ctx.lineWidth = 1.2; ctx.beginPath(); const px = x + 12 + h * 10, py = y + 30; for (const a of [-0.7, -0.2, 0.3, 0.8]) { ctx.moveTo(px, py); ctx.lineTo(px + Math.sin(a) * 7, py - 8); } ctx.stroke(); }
    }
};

// ---- resources: palms, acacias, prickly pears, sandstone
const _drn20 = drawResourceNode;
drawResourceNode = function (res) {
    if (!isOasisMap20()) { _drn20(res); return; }
    const ratio = Math.max(0.15, res.amount / (res.maxAmount || res.amount || 1)), R = res.radius * (0.75 + 0.25 * ratio), t = nowS(), id = res.id;
    if (res.type !== 'wood' && res.type !== 'food' && res.type !== 'gold' && res.type !== 'stone') { _drn20(res); return; }
    ctx.save(); ctx.translate(res.x, res.y);
    ctx.fillStyle = 'rgba(0,0,0,0.26)'; ctx.beginPath(); ctx.ellipse(4, R * 0.62, R * 1.15, R * 0.42, 0, 0, 6.3); ctx.fill();
    if (res.type === 'wood') {
        const acacia = !inOasis20(res.x, res.y) && hash2(id, 1, 9) > 0.55, sway = Math.sin(t * 1.3 + id) * 1.6;
        if (!acacia) { // date palm
            const lean = (hash2(id, 2, 3) - 0.5) * 7, top = [lean + sway * 0.6, -R * 1.55];
            ctx.strokeStyle = O19; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, R * 0.7); ctx.quadraticCurveTo(lean * 0.4, -R * 0.4, top[0], top[1]); ctx.stroke();
            ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 3.8; ctx.beginPath(); ctx.moveTo(0, R * 0.7); ctx.quadraticCurveTo(lean * 0.4, -R * 0.4, top[0], top[1]); ctx.stroke();
            ctx.strokeStyle = 'rgba(40,25,10,0.45)'; ctx.lineWidth = 1; for (let k = 0; k < 6; k++) { const f = k / 6, x = top[0] * f * f * 0.9, y = R * 0.7 + (top[1] - R * 0.7) * f; ctx.beginPath(); ctx.moveTo(x - 2, y); ctx.lineTo(x + 2, y + 1); ctx.stroke(); }
            const nf = 8;
            for (let k = 0; k < nf; k++) {
                const a = k / nf * 6.283 + hash2(id, k, 4) * 0.3, dx = Math.cos(a), dy = Math.sin(a), len = R * (1.35 + hash2(id, k, 5) * 0.3), sg = sway * 0.5 * dx;
                const ex = top[0] + dx * len + sg, ey = top[1] + dy * len * 0.45 + len * 0.42, mx = top[0] + dx * len * 0.55, my = top[1] - len * 0.38 + dy * len * 0.2;
                ctx.strokeStyle = O19; ctx.lineWidth = 4.4; ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
                ctx.strokeStyle = k % 2 ? '#3f8a3a' : '#2f7230'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
                ctx.strokeStyle = '#7dbb55'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(top[0], top[1] - 1); ctx.quadraticCurveTo(mx, my - 1, ex, ey - 1); ctx.stroke();
            }
            ctx.fillStyle = '#d9822b'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(top[0] + (k - 1.5) * 2.2, top[1] + 4 + (k % 2) * 2, 1.9, 0, 6.3); ctx.fill(); }
        } else { // flat-topped acacia
            const lean = (hash2(id, 6, 3) - 0.5) * 6;
            ctx.strokeStyle = O19; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, R * 0.7); ctx.quadraticCurveTo(lean, -R * 0.2, lean * 0.6, -R * 0.75); ctx.moveTo(lean * 0.6, -R * 0.75); ctx.lineTo(lean * 0.6 - R * 0.55, -R * 1.1); ctx.moveTo(lean * 0.6, -R * 0.75); ctx.lineTo(lean * 0.6 + R * 0.6, -R * 1.15); ctx.stroke();
            ctx.strokeStyle = '#6f5636'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(0, R * 0.7); ctx.quadraticCurveTo(lean, -R * 0.2, lean * 0.6, -R * 0.75); ctx.moveTo(lean * 0.6, -R * 0.75); ctx.lineTo(lean * 0.6 - R * 0.55, -R * 1.1); ctx.moveTo(lean * 0.6, -R * 0.75); ctx.lineTo(lean * 0.6 + R * 0.6, -R * 1.15); ctx.stroke();
            [[-R * 0.1, -R * 1.25, R * 1.25, R * 0.42], [R * 0.5, -R * 1.45, R * 0.8, R * 0.3], [-R * 0.65, -R * 1.3, R * 0.65, R * 0.3]].forEach(([x, y, rx, ry], i) => {
                const g = ctx.createLinearGradient(0, y - ry, 0, y + ry); g.addColorStop(0, '#9aa84a'); g.addColorStop(1, '#5f7a2e');
                ctx.fillStyle = g; ctx.strokeStyle = O19; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(x + sway * 0.4, y, rx, ry, 0, 0, 6.3); ctx.fill(); ctx.stroke();
            });
        }
    } else if (res.type === 'food') { // prickly-pear patch with red fruit
        for (let k = 0; k < 5; k++) {
            const px = (hash2(id, k, 1) - 0.5) * R * 1.5, py = (hash2(id, k, 2) - 0.5) * R * 1.0, rw = R * (0.38 + hash2(id, k, 3) * 0.18), rh = rw * 1.15, a = (hash2(id, k, 4) - 0.5) * 0.8;
            ctx.fillStyle = k % 2 ? '#4f9a6a' : '#3f8a5a'; ctx.strokeStyle = O19; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.ellipse(px, py - rh * 0.4, rw, rh, a, 0, 6.3); ctx.fill(); ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.ellipse(px - rw * 0.3, py - rh * 0.7, rw * 0.3, rh * 0.45, a, 0, 6.3); ctx.fill();
            ctx.fillStyle = '#f5e9b8'; for (let s = 0; s < 3; s++) ctx.fillRect(px - rw * 0.4 + s * rw * 0.4, py - rh * 0.6 + (s % 2) * 3, 1, 1);
            if (k < 4) { ctx.fillStyle = '#d6336c'; ctx.strokeStyle = '#7a1238'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(px + rw * 0.5, py - rh * 1.3, 2.7, 0, 6.3); ctx.fill(); ctx.stroke(); }
        }
    } else { // sandstone and gold-bearing rock
        const gold = res.type === 'gold';
        const g = ctx.createLinearGradient(-R, -R, R, R); g.addColorStop(0, gold ? '#b89c64' : '#ddc596'); g.addColorStop(1, gold ? '#6a5430' : '#8f7650');
        ctx.fillStyle = g; blob(0, 0, R, id, 7, 0.18); ctx.fill(); ctx.strokeStyle = O19; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.save(); blob(0, 0, R, id, 7, 0.18); ctx.clip(); ctx.strokeStyle = 'rgba(90,60,25,0.38)'; ctx.lineWidth = 1.2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(-R, k * R * 0.3); ctx.lineTo(R, k * R * 0.3 + 3); ctx.stroke(); } ctx.restore();
        ctx.fillStyle = 'rgba(255,245,215,0.26)'; blob(-R * 0.25, -R * 0.3, R * 0.45, id + 4, 6, 0.2); ctx.fill();
        if (gold) { for (let i = 0; i < 5; i++) { const nx = (hash2(id, i, 5) - 0.5) * R * 1.2, ny = (hash2(id, i, 6) - 0.5) * R * 1.1; ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#7a5a00'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(nx, ny - 3.5); ctx.lineTo(nx + 3.5, ny); ctx.lineTo(nx, ny + 3); ctx.lineTo(nx - 3, ny); ctx.closePath(); ctx.fill(); ctx.stroke(); if (Math.sin(t * 3 + id + i * 2) > 0.92) { ctx.fillStyle = '#fff'; ctx.fillRect(nx - 0.8, ny - 4.5, 1.6, 9); ctx.fillRect(nx - 4.5, ny - 0.8, 9, 1.6); } } }
    }
    ctx.restore();
};

// ---- gazelles and warthogs
const _da20 = drawAnimal;
drawAnimal = function (a) {
    if (!isOasisMap20() || (a.type !== 'deer' && a.type !== 'boar')) { _da20(a); return; }
    const def = ANIMAL_DEFS[a.type], t = nowS(), mv = a.state === 'flee' || a.state === 'chase' || a.state === 'attack' || (a.vx || a.vy) ? 1 : 0, ph = Math.sin(t * 9 + a.id) * (mv ? 3 : 0.4);
    ctx.save(); ctx.translate(a.x, a.y);
    ctx.fillStyle = 'rgba(0,0,0,0.30)'; ctx.beginPath(); ctx.ellipse(0, 9, def.radius * 1.05, 4.5, 0, 0, 6.3); ctx.fill();
    ctx.scale(Math.cos(a.facing) >= 0 ? 1 : -1, 1);
    if (a.type === 'deer') { // gazelle
        ctx.strokeStyle = O19; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-7, 3); ctx.lineTo(-8 - ph, 11); ctx.moveTo(-4, 3); ctx.lineTo(-3 + ph, 11); ctx.moveTo(6, 3); ctx.lineTo(7 + ph, 11); ctx.moveTo(9, 3); ctx.lineTo(10 - ph, 11); ctx.stroke();
        ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 1.7; ctx.stroke();
        ctx.fillStyle = '#c98f55'; ctx.strokeStyle = O19; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.ellipse(0, 0, 12, 6, 0, 0, 6.3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f2e6cc'; ctx.beginPath(); ctx.ellipse(0, 3, 10, 2.6, 0, 0, 6.3); ctx.fill();
        ctx.strokeStyle = '#4a2c14'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-9, 0.5); ctx.lineTo(9, 0.5); ctx.stroke();
        ctx.fillStyle = '#c98f55'; ctx.strokeStyle = O19; ctx.beginPath(); ctx.moveTo(7, -2); ctx.lineTo(12, -10); ctx.lineTo(16, -8); ctx.lineTo(11, 1); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(15, -9, 4.2, 2.6, -0.25, 0, 6.3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2a1a0c'; ctx.fillRect(17.5, -9.5, 1.8, 1.8); ctx.fillRect(13, -9.8, 1.4, 1.4);
        ctx.strokeStyle = '#1c1c1c'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(13, -11); ctx.quadraticCurveTo(10, -17, 13, -21); ctx.moveTo(14.5, -11); ctx.quadraticCurveTo(15, -17, 18, -20); ctx.stroke();
        ctx.fillStyle = '#f2e6cc'; ctx.beginPath(); ctx.moveTo(-11, -2); ctx.lineTo(-16, -4); ctx.lineTo(-12, 1); ctx.fill();
    } else { // warthog
        ctx.strokeStyle = O19; ctx.lineWidth = 3.8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-7, 3); ctx.lineTo(-7 - ph, 10); ctx.moveTo(-3, 3); ctx.lineTo(-3 + ph, 10); ctx.moveTo(6, 3); ctx.lineTo(6 + ph, 10); ctx.moveTo(10, 3); ctx.lineTo(10 - ph, 10); ctx.stroke();
        ctx.strokeStyle = '#5a4838'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#7a6552'; ctx.strokeStyle = O19; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(0, 0, 13, 7.5, 0, 0, 6.3); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#2f241a'; ctx.lineWidth = 1.4; ctx.beginPath(); for (let k = -10; k <= 8; k += 3) { ctx.moveTo(k, -6.5); ctx.lineTo(k + 1, -10); } ctx.stroke();
        ctx.fillStyle = '#6b5846'; ctx.beginPath(); ctx.ellipse(14, 0, 6.2, 5.2, 0, 0, 6.3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#9a7f66'; ctx.beginPath(); ctx.ellipse(18.5, 1.5, 2.6, 2.2, 0, 0, 6.3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f5efe0'; ctx.strokeStyle = O19; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(16, 3); ctx.quadraticCurveTo(20, 4, 21, -1); ctx.lineTo(19, 1); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1a0f08'; ctx.fillRect(14.5, -2.5, 1.6, 1.6); ctx.strokeStyle = '#3a2c1f'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-13, -1); ctx.quadraticCurveTo(-18, -4, -16, -8); ctx.stroke();
    }
    ctx.restore();
    if (a.hp < a.maxHp) { ctx.fillStyle = '#09090b'; ctx.fillRect(a.x - 13, a.y - 24, 26, 4); ctx.fillStyle = '#ef4444'; ctx.fillRect(a.x - 13, a.y - 24, 26 * a.hp / a.maxHp, 4); }
};

// ---- hot, hazy light
const _datm20 = drawAtmosphere;
drawAtmosphere = function () {
    _datm20();
    if (!isOasisMap20()) return;
    ctx.fillStyle = 'rgba(255,196,110,0.07)'; ctx.fillRect(camera.x - 20, camera.y - 20, (viewportWidth || canvas.width) / cameraZoom + 40, (viewportHeight || canvas.height) / cameraZoom + 40);
    const t = nowS();
    for (let i = 0; i < 14; i++) { // drifting dust wisps
        const x = ((i * 733 + t * 28) % (MAP_WIDTH + 400)) - 200, y = ((i * 517 + Math.sin(t * 0.3 + i) * 60) % MAP_HEIGHT);
        if (x < camera.x - 80 || x > camera.x + (viewportWidth || canvas.width) / cameraZoom + 80 || y < camera.y - 80 || y > camera.y + (viewportHeight || canvas.height) / cameraZoom + 80) continue;
        ctx.strokeStyle = 'rgba(240,220,170,0.16)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 40, y - 6, x + 90, y + 2); ctx.stroke();
    }
};
