// ======================================================================
// Beta 0.4.9 — rotate buildings while placing (mouse wheel), sharper sprite filtering
// ======================================================================
(function () {
    'use strict';
    window.PLACEFLIP58 = 0;        // kept for old code: now 0..3 = straight, straight mirrored, diagonal, diagonal mirrored
    const isWallish = t => { try { const d = BUILDING_DEFS[t]; return !!(d && (d.isWall || d.isGate)) || /palisade|wall|gate/.test(t); } catch (e) { return false; } };
    // wheel while a building is being placed: turn it around instead of zooming
    window.addEventListener('wheel', e => {
        try {
            if (!gameStarted || !buildPlacementType || isWallish(buildPlacementType) || e.target !== canvas) return;
            e.preventDefault(); e.stopImmediatePropagation();
            if (window.__flip58t && performance.now() - window.__flip58t < 120) return; window.__flip58t = performance.now();
            window.PLACEFLIP58 = ((window.PLACEFLIP58 | 0) + (e.deltaY > 0 ? 1 : 7)) & 7;
            if (typeof showToast === 'function' && !window.__flipHint58) { window.__flipHint58 = 1; showToast('Scroll wheel (or R) turns the building through 8 directions.', 'amber'); }
        } catch (x) { }
    }, { capture: true, passive: false });
    // R does the same (laptops, trackpads)
    window.addEventListener('keydown', e => { try { if ((e.key === 'r' || e.key === 'R') && gameStarted && buildPlacementType && !isWallish(buildPlacementType) && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) { window.PLACEFLIP58 = ((window.PLACEFLIP58 | 0) + 1) & 7; } } catch (x) { } });
    // the foundation remembers which way it faces; the computer players get a random facing so their towns do not look like clones
    const _cb = createBuilding;
    createBuilding = function (type, owner, x, y, built) {
        const b = _cb.apply(this, arguments);
        try {
            if (owner === 'player' && built === false && buildPlacementType === type) b.rot = window.PLACEFLIP58 | 0;
            else if (owner !== 'player' && !isWallish(type)) { const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453, u = h - Math.floor(h); b.rot = u < 0.30 ? 0 : u < 0.55 ? 1 : u < 0.68 ? 2 : u < 0.78 ? 3 : u < 0.84 ? 4 : u < 0.91 ? 5 : u < 0.96 ? 6 : 7; }
        } catch (e) { }
        return b;
    };
    // see-through preview of the real building, facing the way it will be built
    const _rg = renderGame;
    renderGame = function () {
        _rg.apply(this, arguments);
        try {
            if (!gameStarted || !buildPlacementType || isWallish(buildPlacementType) || !window.SPR55 || !SPR55.drawB) return;
            const def = BUILDING_DEFS[buildPlacementType]; if (!def) return;
            const fake = { type: buildPlacementType, owner: 'player', x: mouseWorld.x, y: mouseWorld.y, size: def.size, built: true, id: -7, hp: 1, maxHp: 1, rot: window.PLACEFLIP58 | 0 };
            ctx.save(); ctx.scale(cameraZoom, cameraZoom); ctx.translate(-camera.x, -camera.y); ctx.globalAlpha = 0.62; SPR55.drawB(fake); ctx.restore();
        } catch (e) { try { ctx.restore(); } catch (x) { } }
    };
    // better filtering when sprites are scaled
    const _rg2 = renderGame;
    renderGame = function () { try { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; } catch (e) { } return _rg2.apply(this, arguments); };
    console.log('v58a ok');
})();
