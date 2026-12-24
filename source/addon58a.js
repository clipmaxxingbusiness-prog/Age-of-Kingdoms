// ======================================================================
// Beta 0.4.9 — rotate buildings while placing (mouse wheel), sharper sprite filtering
// ======================================================================
(function () {
    'use strict';
    window.PLACEFLIP58 = 0;
    const isWallish = t => { try { const d = BUILDING_DEFS[t]; return !!(d && (d.isWall || d.isGate)) || /palisade|wall|gate/.test(t); } catch (e) { return false; } };
    // wheel while a building is being placed: turn it around instead of zooming
    window.addEventListener('wheel', e => {
        try {
            if (!gameStarted || !buildPlacementType || isWallish(buildPlacementType) || e.target !== canvas) return;
            e.preventDefault(); e.stopImmediatePropagation();
            if (window.__flip58t && performance.now() - window.__flip58t < 120) return; window.__flip58t = performance.now();
            window.PLACEFLIP58 = window.PLACEFLIP58 ? 0 : 1;
            if (typeof showToast === 'function' && !window.__flipHint58) { window.__flipHint58 = 1; showToast('Scroll wheel turns the building around.', 'amber'); }
        } catch (x) { }
    }, { capture: true, passive: false });
    // R does the same (laptops, trackpads)
    window.addEventListener('keydown', e => { try { if ((e.key === 'r' || e.key === 'R') && gameStarted && buildPlacementType && !isWallish(buildPlacementType) && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) { window.PLACEFLIP58 = window.PLACEFLIP58 ? 0 : 1; } } catch (x) { } });
    // the foundation remembers which way it faces; the computer players get a random facing so their towns do not look like clones
    const _cb = createBuilding;
    createBuilding = function (type, owner, x, y, built) {
        const b = _cb.apply(this, arguments);
        try {
            if (owner === 'player' && built === false && buildPlacementType === type && window.PLACEFLIP58) b.flip = 1;
            else if (owner !== 'player' && !isWallish(type)) { const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; if (h - Math.floor(h) > 0.5) b.flip = 1; }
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
            const fake = { type: buildPlacementType, owner: 'player', x: mouseWorld.x, y: mouseWorld.y, size: def.size, built: true, id: -7, hp: 1, maxHp: 1, flip: window.PLACEFLIP58 ? 1 : 0 };
            ctx.save(); ctx.scale(cameraZoom, cameraZoom); ctx.translate(-camera.x, -camera.y); ctx.globalAlpha = 0.62; SPR55.drawB(fake); ctx.restore();
        } catch (e) { try { ctx.restore(); } catch (x) { } }
    };
    // better filtering when sprites are scaled
    const _rg2 = renderGame;
    renderGame = function () { try { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; } catch (e) { } return _rg2.apply(this, arguments); };
    console.log('v58a ok');
})();
