# 0.4.0: draw tall 3D buildings and units in depth order (units behind a building are hidden by it, shown as a ghost)
rep("""    buildings.forEach(b => {
        if (!BUILDING_DEFS[b.type].isFarm && !BUILDING_DEFS[b.type].isWall && !BUILDING_DEFS[b.type].isGate && isVisibleAt(b.x, b.y)) {
            drawBuilding(b);
        }
    });""", """    buildings.forEach(b => {
        if (!BUILDING_DEFS[b.type].isFarm && !BUILDING_DEFS[b.type].isWall && !BUILDING_DEFS[b.type].isGate && isVisibleAt(b.x, b.y)) {
            if (window.SPR55 && SPR55.defer(b)) return;
            drawBuilding(b);
        }
    });""")
rep("""    units.forEach(u => {
        if (!isAllied(u.owner, 'player') && !isActivelyVisibleAt(u.x, u.y)) return;
        drawUnit(u);
    });

    // 7. Projectiles & Particles""", """    if (window.SPR55 && SPR55.pending()) SPR55.drawDepth(); else
    units.forEach(u => {
        if (!isAllied(u.owner, 'player') && !isActivelyVisibleAt(u.x, u.y)) return;
        drawUnit(u);
    });

    // 7. Projectiles & Particles""")
