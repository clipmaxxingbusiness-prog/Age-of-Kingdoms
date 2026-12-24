// ======================================================================
// Beta 0.4.10 - trees, bushes and mines no longer sit on top of each other
// A small relaxation pass right after a map is made: anything closer than its own size is nudged apart (never into water, cliffs or fords).
// It runs the same way on every computer, so multiplayer maps stay identical.
// ======================================================================
(function () {
    'use strict';
    window.RELAX60 = function () {
        try {
            const R = { wood: 1.12, food: 1.0, gold: 1.0, stone: 1.0 };
            const list = resourcesList.filter(r => R[r.type] && r.amount > 0); if (list.length < 2) return 0;
            const TS = TILE_SIZE, ROWS = MAP_ROWS, COLS = MAP_COLS;
            const rad = r => (r.radius || 16) * R[r.type] * 1.06;
            const ok = (x, y) => { const c = (x / TS) | 0, rr = (y / TS) | 0; if (rr < 1 || c < 1 || rr >= ROWS - 1 || c >= COLS - 1) return false; const t = mapGrid[rr][c]; if (t === TERRAIN.WATER || t === TERRAIN.CLIFF) return false; try { if (typeof FORD34 !== 'undefined' && FORD34.has(rr * COLS + c)) return false; } catch (e) { } return true; };
            let total = 0;
            for (let it = 0; it < 12; it++) {
                const grid = new Map(), key = (a, b) => a * 100003 + b;
                list.forEach((r, i) => { const k = key((r.x / 48) | 0, (r.y / 48) | 0); let g = grid.get(k); if (!g) grid.set(k, g = []); g.push(i); });
                let moved = 0;
                for (let i = 0; i < list.length; i++) {
                    const a = list[i], cx = (a.x / 48) | 0, cy = (a.y / 48) | 0;
                    for (let gx = cx - 1; gx <= cx + 1; gx++) for (let gy = cy - 1; gy <= cy + 1; gy++) {
                        const g = grid.get(key(gx, gy)); if (!g) continue;
                        for (const j of g) {
                            if (j <= i) continue; const b = list[j], min = rad(a) + rad(b);
                            let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= min) continue;
                            if (d < 0.01) { const an = (i * 2.399) % 6.283; dx = Math.cos(an); dy = Math.sin(an); d = 0.01; }
                            const push = (min - d) / 2 + 0.25, ux = dx / d, uy = dy / d;
                            const ax = a.x - ux * push, ay = a.y - uy * push, bx = b.x + ux * push, by = b.y + uy * push;
                            const oa = ok(ax, ay), ob = ok(bx, by);
                            if (oa && ob) { a.x = ax; a.y = ay; b.x = bx; b.y = by; moved++; }
                            else if (oa) { a.x = a.x - ux * (push * 2 + 0.2); a.y = a.y - uy * (push * 2 + 0.2); if (!ok(a.x, a.y)) { a.x = ax; a.y = ay; } moved++; }
                            else if (ob) { b.x = b.x + ux * (push * 2 + 0.2); b.y = b.y + uy * (push * 2 + 0.2); if (!ok(b.x, b.y)) { b.x = bx; b.y = by; } moved++; }
                        }
                    }
                }
                total += moved; if (!moved) break;
            }
            return total;
        } catch (e) { console.warn('relax60', e); return 0; }
    };
    const _ss = startSkirmishBattle;
    startSkirmishBattle = function () { const r = _ss.apply(this, arguments); try { RELAX60(); } catch (e) { } return r; };
})();
