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
