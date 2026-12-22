# v48 patches on the base text
# 1. people are bigger (collision radius x1.2)
_a = "radius: def.radius || (def.isCavalry ? 14 : 10),"
assert h.count(_a) >= 1, 'radius'
h = h.replace(_a, "radius: Math.round((def.radius || (def.isCavalry ? 14 : 10)) * 1.2),", 1)
# 2. economy score: count what villagers deliver
_b = "factions[u.owner].resources[u.carryType] += u.carryAmount;"
assert h.count(_b) >= 1, 'deposit'
h = h.replace(_b, "factions[u.owner].resources[u.carryType] += u.carryAmount; factions[u.owner].gathered48 = (factions[u.owner].gathered48 || 0) + u.carryAmount;", 1)
# 3. shooters in a formation deal their formation bonus/penalty with every shot
_c = "dmg: hitDmg,\n                    kind: def.projKind || null, splash: def.splash || 0, owner: u.owner,"
assert h.count(_c) == 1, 'proj'
h = h.replace(_c, "dmg: hitDmg * ((u._f48 && u._f48.atk) || 1),\n                    kind: def.projKind || null, splash: def.splash || 0, owner: u.owner,", 1)
# 4. health bars sit above the taller figures
_d = "const bw = 24, by = u.y - u.radius - (def.isCavalry ? 20 : 15);"
assert h.count(_d) >= 1, 'hpbar'
h = h.replace(_d, "const bw = 26, by = u.y - u.radius - (def.isCavalry ? 27 : (def.isSiege ? 16 : 24));")

# 5. chunk seams: the smoothed ground layers are sampled one pixel beyond each chunk edge, so neighbouring chunks join without a visible line
import re as _re
def _pad(h, start_marker, names, size_expr, bs_expr, loop_old, loop_new_fn, o_old, o_new, draw_old, draw_new):
    i = h.index(start_marker); j = i + 9000
    seg = h[i:j]
    for nm in names:
        seg = seg.replace("%s.width = %s.height = n;" % (nm, nm), "%s.width = %s.height = n + 2;" % (nm, nm))
    seg = seg.replace("createImageData(n, n)", "createImageData(n + 2, n + 2)")
    assert loop_old in seg, 'loop ' + start_marker
    seg = seg.replace(loop_old, loop_new_fn, 1)
    assert o_old in seg, 'o ' + start_marker
    seg = seg.replace(o_old, o_new)
    for a, b in zip(draw_old, draw_new):
        assert a in seg, 'draw ' + a
        seg = seg.replace(a, b)
    return h[:i] + seg + h[j:]
_L = "for (let by = 0; by < n; by++) for (let bx = 0; bx < n; bx++) {"
_LN = "for (let by = -1; by <= n; by++) for (let bx = -1; bx <= n; bx++) {"
_O = "(by * n + bx) * 4"; _ON = "((by + 1) * (n + 2) + bx + 1) * 4"
h = _pad(h, "function bakeChunk21(cx, cy) {", ['small'], None, None, _L, _LN, _O, _ON,
         ["c2.drawImage(small, 0, 0, CH21, CH21);"], ["c2.drawImage(small, 0, 0, n + 2, n + 2, -BS21, -BS21, CH21 + 2 * BS21, CH21 + 2 * BS21);"])
h = _pad(h, "function reliefChunk(cv, cx, cy) {", ['sm', 'tn'], None, None, _L, _LN, _O, _ON,
         ["c2.drawImage(sm, 0, 0, CH21, CH21);", "c2.drawImage(tn, 0, 0, CH21, CH21);"],
         ["c2.drawImage(sm, 0, 0, n + 2, n + 2, -BS21, -BS21, CH21 + 2 * BS21, CH21 + 2 * BS21);", "c2.drawImage(tn, 0, 0, n + 2, n + 2, -BS21, -BS21, CH21 + 2 * BS21, CH21 + 2 * BS21);"])

# 6. v49: the ground-block cache keeps the blocks in use, drops only the oldest ones, and gives their graphics memory back at once
_e = "if (tcache21.size > 70) tcache21.clear();"
assert h.count(_e) == 1, 'tcache cap'
h = h.replace(_e, "if (tcache21.size > 84) { let n = tcache21.size - 60; for (const [k, v] of tcache21) { if (n-- <= 0) break; try { v.width = v.height = 0; } catch (e) { } tcache21.delete(k); } }")
_g = "let ch = tcache21.get(k); if (!ch) { ch = bakeChunk21(cx, cy); tcache21.set(k, ch); }"
assert h.count(_g) == 1, 'tcache get'
h = h.replace(_g, "let ch = tcache21.get(k); if (!ch) { ch = bakeChunk21(cx, cy); tcache21.set(k, ch); } else { tcache21.delete(k); tcache21.set(k, ch); }")
