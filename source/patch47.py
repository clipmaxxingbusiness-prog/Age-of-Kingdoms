# v47 physics: replace the O(n^2) hard-snap unit separation with a hook (soft, spatial-hash) and let addons own it
_a = "    for (let i = 0; i < units.length; i++) {\n        const u1 = units[i];\n        for (let j = i + 1; j < units.length; j++) {"
_b = "    for (let i = units.length - 1; i >= 0; i--) {\n        const u = units[i];\n        const def = UNIT_DEFS[u.type];\n        u.attackCooldown"
ia = h.find(_a); ib = h.find(_b)
assert ia > 0 and ib > ia, ('sep block', ia, ib)
h = h[:ia] + "    if (window.SEP47) window.SEP47(dt);\n\n" + h[ib:]
