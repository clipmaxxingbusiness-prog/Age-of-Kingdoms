// ======================================================================
// v13.0 — gathering rules, real pathfinding, wall builders, nicer fords
// ======================================================================

// ---------------------------------------------------------------------
// 1. GATHERING: max 3 workers per resource node, no wandering into the fog
// ---------------------------------------------------------------------
const NODE_CAP = 3, LOCAL_R = 320, SPREAD_R = 520;
const resClass13 = r => (r.type === 'carcass' ? 'food' : r.type);
function explored13(owner, x, y) {
    if (owner !== 'player') return true;
    const c = Math.floor(x / TILE_SIZE), r = Math.floor(y / TILE_SIZE);
    return !!(fogGrid[r] && fogGrid[r][c] > 0);
}
function gatherClaims() {
    const resMap = new Map();
    for (const r of resourcesList) resMap.set(r.id, r);
    const byNode = new Map();
    for (const u of units) {
        if (!UNIT_DEFS[u.type].canGather) continue;
        let node = null;
        if (u.state === 'gathering') {
            const r = resMap.get(u.targetEntityId);
            if (r) { node = r; u._node = r.id; u._nodePos = { x: r.x, y: r.y }; }
        } else if (u.state === 'returning') {
            if (u._node != null) node = resMap.get(u._node) || null;
        } else { u._node = null; u._nodePos = null; u._claim = null; }
        if (!node) continue;
        let arr = byNode.get(node.id);
        if (!arr) byNode.set(node.id, arr = []);
        arr.push(u);
    }
    const load = new Map(), over = [];
    byNode.forEach((arr, id) => {
        if (arr.length <= NODE_CAP) { arr.forEach(u => { u._claim = id; }); load.set(id, arr.length); return; }
        const node = resMap.get(id);
        const dd = u => Math.hypot(u.x - node.x, u.y - node.y);
        arr.sort((a, b) => ((b.state === 'returning') - (a.state === 'returning')) || ((b._claim === id) - (a._claim === id)) || (dd(a) - dd(b)));
        arr.forEach((u, i) => { if (i < NODE_CAP || u.state === 'returning') u._claim = id; else over.push(u); });
        load.set(id, Math.min(arr.length, NODE_CAP));
    });
    over.forEach(u => {
        const cur = resMap.get(u._node), cls = cur ? resClass13(cur) : (u.gatherType === 'food' ? 'food' : u.gatherType);
        let best = null, bd = Infinity;
        for (const r of resourcesList) {
            if (resClass13(r) !== cls || r.amount <= 0 || (load.get(r.id) || 0) >= NODE_CAP) continue;
            const d = Math.hypot(r.x - u.x, r.y - u.y);
            if (d >= bd || d > SPREAD_R || !explored13(u.owner, r.x, r.y)) continue;
            best = r; bd = d;
        }
        if (best) {
            load.set(best.id, (load.get(best.id) || 0) + 1);
            u.targetEntityId = best.id; u._node = best.id; u._nodePos = { x: best.x, y: best.y }; u._claim = best.id; u.actionTimer = 0;
        } else {
            u.state = 'idle'; u.targetEntityId = null; u._node = null; u._claim = null;
        }
    });
}
// After a node runs dry (or after a drop-off) villagers stay close to where they were working.
// Nothing close and free? They stand still and show up as idle, so they never run off into the fog.
const _pnr13 = pickNextResource;
pickNextResource = function (u) {
    const t = u.gatherType || 'wood';
    if (t === 'food' && u.lastFarmId != null) return _pnr13(u);
    const ax = u._nodePos ? u._nodePos.x : u.x, ay = u._nodePos ? u._nodePos.y : u.y;
    const load = id => { let n = 0; for (const x of units) if (x !== u && x._node === id && (x.state === 'gathering' || x.state === 'returning')) n++; return n; };
    const prev = u._node != null ? resourcesList.find(r => r.id === u._node) : null;
    if (prev && prev.amount > 0 && load(prev.id) < NODE_CAP) return prev;
    let best = null, bd = Infinity;
    for (const r of resourcesList) {
        if (resClass13(r) !== t || r.amount <= 0) continue;
        const d = Math.hypot(r.x - ax, r.y - ay);
        if (d > LOCAL_R || d >= bd || !explored13(u.owner, r.x, r.y) || load(r.id) >= NODE_CAP) continue;
        best = r; bd = d;
    }
    return best;
};

// ---------------------------------------------------------------------
// 2. PATHFINDING: A* on a 20px grid around water and walls
// ---------------------------------------------------------------------
const NAVC = 20;
let nav = null, navSoft = null, navW = 0, navH = 0, navVer = 0, navSig = '', navBudget = 3, navClock = 0;
let aG = null, aPrev = null, aStamp = null, aStampId = 0;
function navInit() {
    navW = Math.ceil(MAP_WIDTH / NAVC); navH = Math.ceil(MAP_HEIGHT / NAVC);
    nav = new Uint8Array(navW * navH); navSoft = new Uint8Array(navW * navH);
    aG = new Float32Array(navW * navH); aPrev = new Int32Array(navW * navH); aStamp = new Int32Array(navW * navH); aStampId = 0;
    navSig = ''; navRebuild();
}
function wallSig() {
    let n = 0, s = 0;
    for (const b of buildings) if (b.built && b.type === 'palisade_wall') { n++; s = (s * 31 + b.id) % 1000003; }
    return n + ':' + s;
}
function navRebuild() {
    nav.fill(0);
    for (let cy = 0; cy < navH; cy++) for (let cx = 0; cx < navW; cx++) {
        if (isWaterAt(cx * NAVC + NAVC / 2, cy * NAVC + NAVC / 2)) nav[cy * navW + cx] = 1;
    }
    for (const b of buildings) {
        if (!b.built || b.type !== 'palisade_wall') continue;
        const a = b.ang || 0, ca = Math.cos(-a), sa = Math.sin(-a), hl = b.size / 2 + 12, ext = hl * 1.5;
        const x0 = Math.max(0, Math.floor((b.x - ext) / NAVC)), x1 = Math.min(navW - 1, Math.floor((b.x + ext) / NAVC));
        const y0 = Math.max(0, Math.floor((b.y - ext) / NAVC)), y1 = Math.min(navH - 1, Math.floor((b.y + ext) / NAVC));
        for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
            const dx = cx * NAVC + NAVC / 2 - b.x, dy = cy * NAVC + NAVC / 2 - b.y;
            const lx = dx * ca - dy * sa, ly = dx * sa + dy * ca;
            if (Math.abs(lx) < hl && Math.abs(ly) < hl) nav[cy * navW + cx] = 1;
        }
    }
    navSoft.fill(0);
    for (let cy = 1; cy < navH - 1; cy++) for (let cx = 1; cx < navW - 1; cx++) {
        const i = cy * navW + cx;
        if (nav[i]) continue;
        if (nav[i - 1] || nav[i + 1] || nav[i - navW] || nav[i + navW]) navSoft[i] = 1;
    }
    navVer++;
}
const navBlk = (x, y) => {
    const cx = Math.floor(x / NAVC), cy = Math.floor(y / NAVC);
    return cx < 0 || cy < 0 || cx >= navW || cy >= navH || nav[cy * navW + cx] === 1;
};
function navLOS(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy);
    if (d < 1) return true;
    const steps = Math.ceil(d / 8), nx = -dy / d * 7, ny = dx / d * 7;
    for (let i = 1; i <= steps; i++) {
        const px = x0 + dx * i / steps, py = y0 + dy * i / steps;
        if (navBlk(px, py)) return false;
        if (i >= 2 && i <= steps - 1 && (navBlk(px + nx, py + ny) || navBlk(px - nx, py - ny))) return false;
    }
    return true;
}
function nearestFreeCell(cx, cy, maxR) {
    cx = Math.max(0, Math.min(navW - 1, cx)); cy = Math.max(0, Math.min(navH - 1, cy));
    if (!nav[cy * navW + cx]) return cy * navW + cx;
    for (let r = 1; r <= maxR; r++) {
        let best = -1, bd = 1e9;
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
            const x = cx + dx, y = cy + dy;
            if (x < 0 || y < 0 || x >= navW || y >= navH || nav[y * navW + x]) continue;
            const d = dx * dx + dy * dy;
            if (d < bd) { bd = d; best = y * navW + x; }
        }
        if (best >= 0) return best;
    }
    return -1;
}
const DIRS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
function navPath(x0, y0, x1, y1) {
    const sc = nearestFreeCell(Math.floor(x0 / NAVC), Math.floor(y0 / NAVC), 10);
    const gx = Math.floor(x1 / NAVC), gy = Math.floor(y1 / NAVC);
    const goalFree = !(gx < 0 || gy < 0 || gx >= navW || gy >= navH || nav[gy * navW + gx]);
    const gc = nearestFreeCell(gx, gy, 16);
    if (sc < 0 || gc < 0 || sc === gc) return null;
    aStampId++;
    const heapI = [], heapF = [];
    const push = (i, f) => {
        let k = heapI.length; heapI.push(i); heapF.push(f);
        while (k > 0) { const p = (k - 1) >> 1; if (heapF[p] <= heapF[k]) break; [heapF[p], heapF[k]] = [heapF[k], heapF[p]]; [heapI[p], heapI[k]] = [heapI[k], heapI[p]]; k = p; }
    };
    const pop = () => {
        const top = heapI[0], li = heapI.pop(), lf = heapF.pop();
        if (heapI.length) {
            heapI[0] = li; heapF[0] = lf; let k = 0;
            for (;;) {
                const l = 2 * k + 1, r = l + 1; let m = k;
                if (l < heapI.length && heapF[l] < heapF[m]) m = l;
                if (r < heapI.length && heapF[r] < heapF[m]) m = r;
                if (m === k) break;
                [heapF[m], heapF[k]] = [heapF[k], heapF[m]]; [heapI[m], heapI[k]] = [heapI[k], heapI[m]]; k = m;
            }
        }
        return top;
    };
    const tx = gc % navW, ty = (gc / navW) | 0;
    const hf = (x, y) => { const dx = Math.abs(x - tx), dy = Math.abs(y - ty); return 1.15 * (dx + dy - 0.586 * Math.min(dx, dy)); };
    aStamp[sc] = aStampId; aG[sc] = 0; aPrev[sc] = -1;
    push(sc, hf(sc % navW, (sc / navW) | 0));
    let found = false, expanded = 0;
    while (heapI.length && expanded < 45000) {
        const cur = pop(); expanded++;
        if (cur === gc) { found = true; break; }
        const cx = cur % navW, cy = (cur / navW) | 0, cg = aG[cur];
        for (let k = 0; k < 8; k++) {
            const nx = cx + DIRS[k][0], ny = cy + DIRS[k][1];
            if (nx < 0 || ny < 0 || nx >= navW || ny >= navH) continue;
            const ni = ny * navW + nx;
            if (nav[ni]) continue;
            if (k >= 4 && (nav[cy * navW + nx] || nav[ny * navW + cx])) continue;
            const g = cg + DIRS[k][2] + (navSoft[ni] ? 0.5 : 0);
            if (aStamp[ni] === aStampId && aG[ni] <= g) continue;
            aStamp[ni] = aStampId; aG[ni] = g; aPrev[ni] = cur;
            push(ni, g + hf(nx, ny));
        }
    }
    if (!found) return null;
    const cells = [];
    for (let c = gc; c !== -1; c = aPrev[c]) cells.push(c);
    cells.reverse();
    const pts = cells.map(c => ({ x: (c % navW) * NAVC + NAVC / 2, y: ((c / navW) | 0) * NAVC + NAVC / 2 }));
    pts[0] = { x: x0, y: y0 };
    if (goalFree) pts.push({ x: x1, y: y1 });
    const out = [];
    let i = 0;
    while (i < pts.length - 1) {
        let j = pts.length - 1;
        while (j > i + 1 && !navLOS(pts[i].x, pts[i].y, pts[j].x, pts[j].y)) j--;
        out.push(pts[j]); i = j;
    }
    return out;
}
const _met13 = moveEntityTowards;
moveEntityTowards = function (e, tx, ty, speed, dt) {
    if (!nav) return _met13(e, tx, ty, speed, dt);
    if (Math.hypot(tx - e.x, ty - e.y) < 4) return true;
    let wx = tx, wy = ty, p = e._path;
    if (p && e._pv === navVer && Math.hypot(e._pg.x - tx, e._pg.y - ty) < 30) {
        while (e._pi < p.length && Math.hypot(p[e._pi].x - e.x, p[e._pi].y - e.y) < 12) e._pi++;
        if (e._pi < p.length) { wx = p[e._pi].x; wy = p[e._pi].y; } else { e._path = null; }
    } else if (p) e._path = null;
    if (!e._path) {
        e._pcool = (e._pcool || 0) - dt;
        if (e._pcool <= 0) {
            e._pcool = 0.35 + Math.random() * 0.15;
            if (!navLOS(e.x, e.y, tx, ty) && navBudget > 0) {
                navBudget--;
                const np = navPath(e.x, e.y, tx, ty);
                if (np && np.length) { e._path = np; e._pi = 0; e._pg = { x: tx, y: ty }; e._pv = navVer; wx = np[0].x; wy = np[0].y; }
                else e._pcool = 1.2;
            }
        }
    }
    const arrived = _met13(e, wx, wy, speed, dt);
    if (wx === tx && wy === ty) return arrived;
    return false;
};
// keep the nav grid in sync with walls, hand out path-finding budget each tick
const _us13 = updateSimulation;
updateSimulation = function (dt) {
    navBudget = 3;
    navClock += dt;
    if (nav && navClock > 0.4) { navClock = 0; const s = wallSig(); if (s !== navSig) { navSig = s; navRebuild(); } }
    _us13(dt);
};
const _ig13 = initGame;
initGame = function () { _ig13(); navInit(); };

// units, gathering rules, and units trapped inside a freshly completed wall
let frame13 = 0;
const _uu13 = updateUnits;
updateUnits = function (dt) {
    gatherClaims();
    _uu13(dt);
    frame13++;
    units.forEach(u => {
        if ((u.id + frame13) % 8 !== 0 || isWaterAt(u.x, u.y) || !isBlockedForUnit(u.x, u.y, u.owner)) return;
        for (let rad = 8; rad <= 90; rad += 8) for (let a = 0; a < 6.3; a += 0.45) {
            const nx = u.x + Math.cos(a) * rad, ny = u.y + Math.sin(a) * rad;
            if (!isBlockedForUnit(nx, ny, u.owner)) { u.x = nx; u.y = ny; return; }
        }
    });
};

// builders keep going on the next unfinished section of a wall
const _abt13 = afterBuildTask;
afterBuildTask = function (u, bld) {
    if (BUILDING_DEFS[bld.type].isWall) {
        let best = null, bd = 170;
        buildings.forEach(b => {
            if (b.owner === u.owner && BUILDING_DEFS[b.type].isWall && !b.built) {
                const d = Math.hypot(b.x - u.x, b.y - u.y);
                if (d < bd) { bd = d; best = b; }
            }
        });
        if (best) { u.state = 'building'; u.targetEntityId = best.id; return; }
    }
    _abt13(u, bld);
};

// ---------------------------------------------------------------------
// 3. FORDS: shallow water over a sandy bed instead of brown blocks
// ---------------------------------------------------------------------
const _dtl13 = drawTerrainLayer;
drawTerrainLayer = function (r0, r1, c0, c1) {
    _dtl13(r0, r1, c0, c1);
    const t = nowS(), S = TILE_SIZE;
    const isW = (r, c) => r >= 0 && c >= 0 && r < MAP_ROWS && c < MAP_COLS && mapGrid[r][c] === TERRAIN.WATER;
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        if (fogGrid[r][c] === 0 || mapGrid[r][c] !== TERRAIN.DIRT) continue;
        const x = c * S, y = r * S, h = hash2(c, r, 3);
        ctx.fillStyle = h < 0.5 ? '#b8a77c' : '#c5b385'; ctx.fillRect(x, y, S + 0.5, S + 0.5);
        for (let i = 0; i < 4; i++) {
            const px = x + 4 + hash2(c, r, i + 20) * 32, py = y + 4 + hash2(c, r, i + 30) * 32;
            ctx.fillStyle = i % 2 ? 'rgba(110,95,70,0.55)' : 'rgba(235,225,200,0.5)';
            ctx.beginPath(); ctx.ellipse(px, py, 2.6, 1.8, h * 3, 0, 6.3); ctx.fill();
        }
        ctx.fillStyle = `rgba(60,150,205,${0.40 + 0.08 * Math.sin(t * 1.5 + c * 0.9 + r * 0.6)})`; ctx.fillRect(x, y, S + 0.5, S + 0.5);
        ctx.strokeStyle = 'rgba(225,245,255,0.38)'; ctx.lineWidth = 1;
        for (let i = 0; i < 2; i++) {
            const ox = (t * 10 + h * 50 + i * 17) % 40, oy = 9 + i * 18 + h * 6;
            ctx.beginPath(); ctx.moveTo(x + ox, y + oy); ctx.lineTo(x + Math.min(S, ox + 8), y + oy); ctx.stroke();
        }
        const fade = (x0, y0, x1, y1, rx, ry, rw, rh) => {
            const g = ctx.createLinearGradient(x0, y0, x1, y1);
            g.addColorStop(0, 'rgba(28,92,135,0.9)'); g.addColorStop(1, 'rgba(28,92,135,0)');
            ctx.fillStyle = g; ctx.fillRect(rx, ry, rw, rh);
        };
        if (isW(r, c - 1)) fade(x, 0, x + 14, 0, x, y, 14, S);
        if (isW(r, c + 1)) fade(x + S, 0, x + S - 14, 0, x + S - 14, y, 14, S);
        if (isW(r - 1, c)) fade(0, y, 0, y + 14, x, y, S, 14);
        if (isW(r + 1, c)) fade(0, y + S, 0, y + S - 14, x, y + S - 14, S, 14);
    }
};
