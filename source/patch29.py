rep("const styleOf = civ => { const c = CIVS[civ] || ['inf', 'norm', 1.2];", "const styleOf = civ => { const c = CIVS[civ] || (window.AI_ARCH29 || {})[civ] || ['inf', 'norm', 1.2];")

# ---- v29 AI: up to 7 bots, 8 colours, spawn ring, economy-first production, forbidden buildings
rep("if (skirmishConfig.bots.length >= 4) return;", "if (skirmishConfig.bots.length >= 7) return;")
rep("btnAddBot.disabled = skirmishConfig.bots.length >= 4;", "btnAddBot.disabled = skirmishConfig.bots.length >= 7;")
rep("{ id: 'white',  name: 'Ivory White',    hex: '#f8fafc' }", "{ id: 'white',  name: 'Ivory White',    hex: '#f8fafc' },\n    { id: 'teal',   name: 'Sea Teal',       hex: '#14b8a6' }")
rep("const sp = spawnCoords[idx % spawnCoords.length];", "const sp = ((window.SPAWN29 && window.SPAWN29(factionIds, factions, MAP_WIDTH, MAP_HEIGHT)) || [])[idx] || spawnCoords[idx % spawnCoords.length];")
_blk=open('/tmp/prodblock.txt').read()
rep(_blk, "        // ---- extra production buildings (v29: decided by the economy and by what the civ can train) ----\n        if (window.AI29) window.AI29.prod(fac, st, mine, tc, N, place, stock, enemyAngle(fac, st, tc));")
rep("const def = BUILDING_DEFS[type]; if (!def) return null;\n        const cost = bldCost(type, fac.id);", "const def = BUILDING_DEFS[type]; if (!def) return null;\n        if (window.civNoBuilding29 && window.civNoBuilding29(fac.civ, type)) return null;\n        const cost = bldCost(type, fac.id);")
rep("const k = 0.82 + 0.18 * d.gather + (st.strat === 'boom' ? 0.1 : st.strat === 'rush' ? -0.1 : 0);", "const k = (0.82 + 0.18 * d.gather + (st.strat === 'boom' ? 0.1 : st.strat === 'rush' ? -0.1 : 0)) * (window.AI29 ? window.AI29.vmul(fac) : 1);")
rep("if (gameTime >= first && ready && gameTime - st.lastLaunch > 45) {", "if (gameTime >= first && ready && gameTime - st.lastLaunch > 45 && (!window.AI29 || window.AI29.canAttack(fac, st))) {")
# the villager target was capped at maxPop-10 which deadlocked at 10 villagers when the first house was not yet needed
rep("return Math.min(Math.round(base * k), 75, Math.max(10, fac.maxPop - 10));", "return Math.min(Math.round(base * k), 80);")
rep("const GEN = { scout: 0.5,", "const GEN = { scout: 0.22,")
rep("const k = pickUnit(fac, st, b, own, mix, siegeCap);", "const k = (window.AI29 && window.AI29.uuPick(fac, st, b, own)) || pickUnit(fac, st, b, own, mix, siegeCap);")

# ---- v29 maps: carve hook, optional river, minimap colours
rep("if (skirmishConfig.mapType === 'oasis') carveOasis20(); else if (skirmishConfig.mapType === 'lake') carveLake24();", "if (skirmishConfig.mapType === 'oasis') carveOasis20(); else if (skirmishConfig.mapType === 'lake') carveLake24();\n    if (window.MAP29) window.MAP29.carve();")
rep("((skirmishConfig.mapType === 'oasis' || skirmishConfig.mapType === 'lake') ? 0 : MAP_ROWS)", "((skirmishConfig.mapType === 'oasis' || skirmishConfig.mapType === 'lake' || (window.MAP29 && window.MAP29.noRiver())) ? 0 : MAP_ROWS)")
rep("(t === TERRAIN.DIRT ? '#6fa8c4' : '#2f5223'))", "(t === TERRAIN.DIRT ? '#6fa8c4' : (t === 5 ? '#8b8576' : (window.MAP29 ? window.MAP29.mini() : '#2f5223'))))")

# ---- v29: the old title menu never shows (hidden from the first paint, before any script runs)
rep("</head>", "<style id=\"pre29\">#menu-title-view{display:none !important}html:not(.rdy48h) #main-menu-overlay>*:not(#m29){visibility:hidden !important}html:not(.rdy48h) #main-menu-overlay{background:#0d0a07 !important}</style></head>")

# ---- v30: commanders counter shows the real limit
rep("</span> / 4)", "</span> / 7)")

# ---- v32: stable draw order for stacked units (no flicker between looks)
rep("units.sort((a, b) => a.y - b.y); _rg7();", "units.sort((a, b) => (Math.round(a.y / 7) - Math.round(b.y / 7)) || (a.id - b.id)); _rg7();")

# ---- v32: Cavalier is a Castle Age upgrade, like AoE2
rep("mk17('cavalier', 'Cavalier', '🐴', { food: 300, gold: 300 }, 30, 4, null,", "mk17('cavalier', 'Cavalier', '🐴', { food: 300, gold: 300 }, 30, 3, null,")

# v33: yurts and tents stand straight on the grass (no boxy ground shadow plate); each tent gets its own soft oval shadow instead
rep("""    ctx.fillStyle = 'rgba(0,0,0,0.30)'; ctx.beginPath(); ctx.moveTo(-h + 3, h); ctx.lineTo(h + 4, h); ctx.lineTo(h + H * 0.85 + 4, h + 8); ctx.lineTo(-h + H * 0.7, h + 11); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.20)'; ctx.fillRect(-h - 3, -h + 4, b.size + 8, b.size + 6);""",
"""    if (fam !== 'yurt' && fam !== 'tent') {
    ctx.fillStyle = 'rgba(0,0,0,0.30)'; ctx.beginPath(); ctx.moveTo(-h + 3, h); ctx.lineTo(h + 4, h); ctx.lineTo(h + H * 0.85 + 4, h + 8); ctx.lineTo(-h + H * 0.7, h + 11); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.20)'; ctx.fillRect(-h - 3, -h + 4, b.size + 8, b.size + 6); }""")
rep("""            const r = rr * k * (civic ? 1.15 : 1), hw = H * 0.9 * (k > 0.8 ? 1 : 0.8) + 4;
            if (fam === 'tent') {""",
"""            const r = rr * k * (civic ? 1.15 : 1), hw = H * 0.9 * (k > 0.8 ? 1 : 0.8) + 4;
            ctx.fillStyle = 'rgba(0,0,0,0.20)'; ctx.beginPath(); ctx.ellipse(x + r * 0.12, y + r * 0.82, r * 1.08, r * 0.42, 0, 0, 6.3); ctx.fill();
            if (fam === 'tent') {""")

# v34: unit-vs-unit crowd pushing may not shove anyone onto buildings, trees, bushes, mines, rock or water
rep("""                u1.x -= nx * overlap;
                u1.y -= ny * overlap;
                u2.x += nx * overlap;
                u2.y += ny * overlap;""",
"""                const SO = window.SOLID28, ax = u1.x - nx * overlap, ay = u1.y - ny * overlap, bx = u2.x + nx * overlap, by = u2.y + ny * overlap;
                if (!SO || !SO.pushOK || SO.pushOK(u1, ax, ay)) { u1.x = ax; u1.y = ay; }
                if (!SO || !SO.pushOK || SO.pushOK(u2, bx, by)) { u2.x = bx; u2.y = by; }""")

# v36: mills stand on the grass too (no boxy dark platform) -- soft oval shadow instead
rep("""    if (fam !== 'yurt' && fam !== 'tent') {
    ctx.fillStyle = 'rgba(0,0,0,0.30)'; ctx.beginPath(); ctx.moveTo(-h + 3, h);""",
"""    if (cls === 'mill') { ctx.fillStyle = 'rgba(0,0,0,0.24)'; ctx.beginPath(); ctx.ellipse(h * 0.12, h * 0.62, h * 0.78, h * 0.3, 0, 0, 6.3); ctx.fill(); }
    else if (fam !== 'yurt' && fam !== 'tent') {
    ctx.fillStyle = 'rgba(0,0,0,0.30)'; ctx.beginPath(); ctx.moveTo(-h + 3, h);""")

# ---- v38: enemy / ally label shows the civ ("Warlord 1 — Franks — Hostile")
rep("ownerEl.textContent = `${fac.name} — Hostile (Team ${fac.team})`;", "ownerEl.textContent = `${fac.name} — ${(CIV_DEFS[fac.civ] || {}).name || ''} — Hostile (Team ${fac.team})`;", 2)
rep("ownerEl.textContent = `${fac.name} — Allied (Team ${fac.team})`;", "ownerEl.textContent = `${fac.name} — ${(CIV_DEFS[fac.civ] || {}).name || ''} — Allied (Team ${fac.team})`;", 2)

# ---- v38: formation buttons in the unit orders panel
rep("selectedEntities.forEach(u => { u.state = 'idle'; u.targetPos = null; u.targetEntityId = null; u.noAuto22 = true; });\n        });\n        grid.appendChild(stopBtn);\n        return;",
    "if (window.FORM33) window.FORM33.release(selectedEntities);\n            selectedEntities.forEach(u => { u.state = 'idle'; u.targetPos = null; u.targetEntityId = null; u.noAuto22 = true; });\n        });\n        grid.appendChild(stopBtn);\n        if (window.FORM33) window.FORM33.buttons(grid, createCommandButton, selectedEntities.slice());\n        return;")

# ---- v39: remember which tiles are river fords (so they can be drawn as shallow water)
rep("const nFords = Math.max(4, Math.round(MAP_ROWS / 13));", "window.FORD34 = new Set(); const nFords = Math.max(4, Math.round(MAP_ROWS / 13));")
rep("if (c >= 0 && c < MAP_COLS) mapGrid[r][c] = isFord ? TERRAIN.DIRT : TERRAIN.WATER;", "if (c >= 0 && c < MAP_COLS) { mapGrid[r][c] = isFord ? TERRAIN.DIRT : TERRAIN.WATER; if (isFord) window.FORD34.add(r * MAP_COLS + c); }")

# ---- v41: named heroes in the selection panel
rep("document.getElementById('sel-name').textContent = def.name;", "document.getElementById('sel-name').textContent = (ent.name33 || def.name);", 2)

# ---- v42: ships can only unload within about 2-3 tiles of land
rep("for (let rad = 40; rad <= 230 && !spot; rad += 22) for (let a = Math.random() * 6.28, k = 0; k < 14 && !spot; k++) {", "for (let rad = 40; rad <= 112 && !spot; rad += 18) for (let a = Math.random() * 6.28, k = 0; k < 24 && !spot; k++) {")
rep("'Sail closer to a shore to unload.'", "'Sail right up to the shore (within 2 tiles) to unload.'")
