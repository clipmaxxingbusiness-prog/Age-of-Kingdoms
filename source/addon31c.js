// v34.0 — nothing can be built on trees, berries, mines, fish-free rock or mountains; the red/green placement ghost, AI builders and walls all obey the same rule
(function () {
    'use strict';
    // does a square building footprint (centre wx,wy, side `size`) touch a resource, or rock?
    function blocked(wx, wy, size, margin, isWall) {
        const half = size / 2;
        for (const r of resourcesList) {
            if (r.type === 'fish' || r.type === 'carcass' || (r.amount <= 0 && r.type !== 'wood')) continue;
            const rx = Math.abs(r.x - wx), ry = Math.abs(r.y - wy);
            if (rx > half + r.radius + 4 || ry > half + r.radius + 4) continue;
            const dx = Math.max(0, rx - half), dy = Math.max(0, ry - half), reach = (r.radius || 14) * 0.95 + (margin || 0);
            if (dx * dx + dy * dy < reach * reach) return true;
        }
        const step = Math.max(8, Math.min(16, size / 2));
        for (let ox = -half; ox <= half + 0.1; ox += step) for (let oy = -half; oy <= half + 0.1; oy += step) {
            const c = Math.floor((wx + ox) / TILE_SIZE), rr = Math.floor((wy + oy) / TILE_SIZE);
            if (rr >= 0 && c >= 0 && rr < MAP_ROWS && c < MAP_COLS && mapGrid[rr][c] === 5) return true;
        }
        return false;
    }
    const _iv = isValidBuildLocation;
    isValidBuildLocation = function (wx, wy, size) {
        if (!_iv(wx, wy, size)) return false;
        const isDock = typeof buildPlacementType !== 'undefined' && buildPlacementType === 'dock' && size === (BUILDING_DEFS.dock || {}).size;
        return !blocked(wx, wy, size, isDock ? -6 : 1);
    };
    if (typeof wallSpotOK === 'function') {
        const _w = wallSpotOK;
        wallSpotOK = function (p) { return _w(p) && !blocked(p.x, p.y, 36, 0, true); };
    }
    if (typeof dockSite24 === 'function') {
        const _ds = dockSite24;
        dockSite24 = function (wx, wy, size) { const r = _ds(wx, wy, size); return r && blocked(wx, wy, size || (BUILDING_DEFS.dock || {}).size || 70, -6) ? null : r; };
    }
    window.BLOCKED34 = blocked;
    console.log('v34 placement ok');
})();
