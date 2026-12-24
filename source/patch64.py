# 0.5.0 — Cossacks update: base-code patches (iron & coal as real resources, bigger queues)
import re
h=re.sub(r"(\b\w+(?:\.\w+)*)\.type === 'gold' \|\| \1\.type === 'stone'", r"isMine64(\1.type)", h)
h=re.sub(r"(\b\w+) === 'gold' \|\| \1 === 'stone'", r"isMine64(\1)", h)
rep("else if (resType === 'stone') SoundEngine.playSFX('mine_stone', u.x, u.y);","else if (resType === 'stone' || resType === 'iron' || resType === 'coal') SoundEngine.playSFX('mine_stone', u.x, u.y);")
rep("const startRes = { wood: 300, food: 300, gold: 150, stone: 200 };","const startRes = { wood: 300, food: 300, gold: 150, stone: 200, iron: 0, coal: 0 };")
rep("bld.queue.length >= 10 || civLacks(fac.civ, unitType)","bld.queue.length >= 40 || civLacks(fac.civ, unitType)")
rep("title.textContent = `${bDef.name.toUpperCase()} ORDERS`;","title.textContent = `${bDef.name.toUpperCase()} ORDERS` + (bDef.trains && bDef.trains.length ? '  ·  Shift ×5 · Ctrl ×10 · Alt = repeat' : '');")
# costs show iron / coal
rep("            if (k === 'food') return `<span class=\"inline-flex items-center gap-0.5\">${v}<span class=\"text-[10px] leading-none\">🥩</span></span>`;\n            return `${v}`;",
    "            if (k === 'food') return `<span class=\"inline-flex items-center gap-0.5\">${v}<span class=\"text-[10px] leading-none\">🥩</span></span>`;\n            if (k === 'iron') return `<span class=\"inline-flex items-center gap-0.5\">${v}<span class=\"text-[10px] leading-none\">⛓️</span></span>`;\n            if (k === 'coal') return `<span class=\"inline-flex items-center gap-0.5\">${v}<span class=\"text-[10px] leading-none\">⚫</span></span>`;\n            return `${v}`;")
rep("document.getElementById('sel-icon').textContent = ent.type === 'wood' ? '🌲' : ent.type === 'gold' ? '🪙' : ent.type === 'stone' ? '🪨' : '🍒';","document.getElementById('sel-icon').textContent = ent.type === 'wood' ? '🌲' : ent.type === 'gold' ? '🪙' : ent.type === 'stone' ? '🪨' : ent.type === 'iron' ? '⛓️' : ent.type === 'coal' ? '⚫' : '🍒';")
# resource bar tracking
rep("const gain22 = { wood: 0, food: 0, gold: 0, stone: 0 }, hist22 = [], RK22 = ['wood', 'food', 'gold', 'stone'];","const gain22 = { wood: 0, food: 0, gold: 0, stone: 0, iron: 0, coal: 0 }, hist22 = [], RK22 = ['wood', 'food', 'gold', 'stone', 'iron', 'coal'];")
rep("const r = { wood: 0, food: 0, gold: 0, stone: 0 }, n = hist22.length;","const r = { wood: 0, food: 0, gold: 0, stone: 0, iron: 0, coal: 0 }, n = hist22.length;")
rep("const c = { wood: 0, food: 0, gold: 0, stone: 0, build: 0, idle: 0, vills: 0 };","const c = { wood: 0, food: 0, gold: 0, stone: 0, iron: 0, coal: 0, build: 0, idle: 0, vills: 0 };")
rep("const icon = { wood: RES_SVGS.wood, food: '🥩', gold: RES_SVGS.gold, stone: RES_SVGS.stone }, nm = { wood: 'Wood', food: 'Food', gold: 'Gold', stone: 'Stone' }, colr = { wood: '#6ee7b7', food: '#fda4af', gold: '#fcd34d', stone: '#e2e8f0' };",
    "const icon = { wood: RES_SVGS.wood, food: '🥩', gold: RES_SVGS.gold, stone: RES_SVGS.stone, iron: '⛓️', coal: '⚫' }, nm = { wood: 'Wood', food: 'Food', gold: 'Gold', stone: 'Stone', iron: 'Iron', coal: 'Coal' }, colr = { wood: '#6ee7b7', food: '#fda4af', gold: '#fcd34d', stone: '#e2e8f0', iron: '#93b4e6', coal: '#9ca3af' };")
# AI economy: iron and coal workers
rep("const byType = { wood: [], gold: [], stone: [], food: [] };","const byType = { wood: [], gold: [], stone: [], food: [], iron: [], coal: [] };")
rep("const drops = { wood: [], food: [], gold: [], stone: [] };","const drops = { wood: [], food: [], gold: [], stone: [], iron: [], coal: [] };")
rep("const cur = { food: 0, wood: 0, gold: 0, stone: 0 }, idle = [];","const cur = { food: 0, wood: 0, gold: 0, stone: 0, iron: 0, coal: 0 }, idle = [];")
rep("            need[k] = n;\n        });","            need[k] = n;\n        });\n        ['iron', 'coal'].forEach(k => { const f0 = (fac.age >= (k === 'iron' ? 2 : 3) && byType[k].length) ? (k === 'iron' ? 0.10 : 0.07) : 0; let n = f0 * N - cur[k]; if (stock[k] > 500) n -= 3; need[k] = f0 ? n : -9; });")
# deposits are mined from the mining camp
open('/tmp/p64_ok','w').write('ok')
# ---- AI: bigger, growing armies and more production
rep("""        t = Math.max(t, (a.minArmy || 0));
        return clamp(Math.round(t), 5, 70);""","""        t = Math.max(t, (a.minArmy || 0));
        t += Math.floor(gameTime / 60) * 2.2 * Math.sqrt(d.army);
        const cap64 = Math.max(70, Math.min(300, Math.round(Math.min(window.AICAP51 || 200, window.POPCAP51 || 200) * 0.5)));
        return clamp(Math.round(t), 5, cap64);""")
rep("const lim = fac.age >= 3 ? 3 : 2;","const lim = fac.age >= 3 ? 4 : 3;")
rep("const base = fac.age === 1 ? 22 : fac.age === 2 ? 34 : 46;","const base = fac.age === 1 ? 26 : fac.age === 2 ? 46 : 64;")
rep("return Math.min(Math.round(base * k), 80);","return Math.min(Math.round(base * k), 110);")
rep("if (st.saving && gameTime - st.saving > 100) { st.saving = 0;","if (st.saving && gameTime - st.saving > 170) { st.saving = 0;")
# ---- AI: can save up for the last age too (gunpowder!)
rep("        if (st.saving > 0 && fac.age < 3) {\n            const ac = AGES[fac.age].cost;","        if ((st.saving > 0 && fac.age < 3) || (fac.save64 && fac.age === 3)) {\n            const ac = AGES[fac.age].cost;")
# ---- AI: more farmers (a big army eats food), less idle gold
rep(": { food: 0.33, wood: 0.24, gold: 0.34, stone: 0.09 };",": { food: 0.43, wood: 0.24, gold: 0.24, stone: 0.09 };")
rep("a === 2 ? { food: 0.38, wood: 0.31, gold: 0.25, stone: 0.06 }","a === 2 ? { food: 0.45, wood: 0.28, gold: 0.21, stone: 0.06 }")
