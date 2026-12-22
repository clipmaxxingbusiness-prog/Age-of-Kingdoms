# 0.2.0 performance patches on the base text
_old = """            ctx.save(); ctx.translate(u.x + r * 0.9, u.y + r * 0.55);
            const g = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 2.1 * big); g.addColorStop(0, 'rgba(6,10,4,0.34)'); g.addColorStop(0.65, 'rgba(6,10,4,0.14)'); g.addColorStop(1, 'rgba(6,10,4,0)');
            ctx.rotate(0.38); ctx.scale(1.45, 0.52); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 2.1 * big, 0, 6.3); ctx.fill(); ctx.restore();"""
_new = """            const key = Math.round(r * big * 2), sp = SHADOW27.get(key) || mkShadow27(key, r * big);
            ctx.drawImage(sp, u.x + r * 0.9 - sp.width / 2, u.y + r * 0.55 - sp.height / 2);"""
assert h.count(_old) == 1, 'shadow27'
h = h.replace(_old, _new)
_old2 = "    const _du27 = drawUnit;"
assert h.count(_old2) == 1, 'du27'
h = h.replace(_old2, """    const SHADOW27 = new Map();
    function mkShadow27(key, rb) {
        const R = rb * 2.1, w = Math.ceil(R * 2 * 1.45 * .95) + 4, hh = Math.ceil(R * 2 * 1.2) + 4, c = document.createElement('canvas'), n = Math.ceil(Math.hypot(w, hh)) + 2; c.width = n; c.height = n;
        const x = c.getContext('2d'); x.translate(n / 2, n / 2); const g = x.createRadialGradient(0, 0, 1, 0, 0, R); g.addColorStop(0, 'rgba(6,10,4,0.34)'); g.addColorStop(0.65, 'rgba(6,10,4,0.14)'); g.addColorStop(1, 'rgba(6,10,4,0)');
        x.rotate(0.38); x.scale(1.45, 0.52); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R, 0, 6.3); x.fill(); SHADOW27.set(key, c); return c;
    }
    const _du27 = drawUnit;""")

# ---- population cap: no fixed 200 any more (the lobby decides, 200 for campaigns), AI is kept to a sensible size
for _a, _b in [
    ("f.maxPop = Math.min(200, f.maxPop);", "f.maxPop = Math.min(window.POPCAP51 || 200, f.maxPop);"),
    ("if (civFlag(fac.civ, 'noHouses')) fac.maxPop = 200;", "if (civFlag(fac.civ, 'noHouses')) fac.maxPop = (window.POPCAP51 || 200);"),
    ("if (fac.maxPop < 200 && head <=", "if (fac.maxPop < Math.min(window.AICAP51 || 200, window.POPCAP51 || 200) && head <="),
    ("let room = fac.maxPop - fac.pop - queued;", "let room = Math.min(fac.maxPop, window.AICAP51 || 200) - fac.pop - queued;"),
    ("text: 'Houses support 10 population'", "text: 'Houses support twice the population'"),
]:
    assert h.count(_a) >= 1, ('pop', _a[:50])
    h = h.replace(_a, _b)

# ---- path finding: the open list is a typed-array heap (the old one allocated two arrays per swap)
_o1 = "    const heapI = [], heapF = [];\n    const push = (i, f) => {\n        let k = heapI.length; heapI.push(i); heapF.push(f);\n        while (k > 0) { const p = (k - 1) >> 1; if (heapF[p] <= heapF[k]) break; [heapF[p], heapF[k]] = [heapF[k], heapF[p]]; [heapI[p], heapI[k]] = [heapI[k], heapI[p]]; k = p; }\n    };\n"
assert h.count(_o1) == 1, 'heap1'
_n1 = """    let hn = 0;
    const push = (i, f) => {
        if (hn >= HEAP_CAP51 - 1) return;
        let k = hn++;
        while (k > 0) { const p = (k - 1) >> 1; if (HEAP_F51[p] <= f) break; HEAP_F51[k] = HEAP_F51[p]; HEAP_I51[k] = HEAP_I51[p]; k = p; }
        HEAP_F51[k] = f; HEAP_I51[k] = i;
    };
"""
h = h.replace(_o1, _n1)
_i = h.index("    const pop = () => {\n        const top = heapI[0], li = heapI.pop(), lf = heapF.pop();")
_j = h.index("        return top;\n    };\n", _i) + len("        return top;\n    };\n")
h = h[:_i] + """    const pop = () => {
        const top = HEAP_I51[0]; hn--;
        if (hn > 0) {
            const li = HEAP_I51[hn], lf = HEAP_F51[hn]; let k = 0;
            for (;;) { const l = 2 * k + 1; if (l >= hn) break; let m = l; const r = l + 1; if (r < hn && HEAP_F51[r] < HEAP_F51[l]) m = r; if (HEAP_F51[m] >= lf) break; HEAP_F51[k] = HEAP_F51[m]; HEAP_I51[k] = HEAP_I51[m]; k = m; }
            HEAP_F51[k] = lf; HEAP_I51[k] = li;
        }
        return top;
    };
""" + h[_j:]
assert h.count("while (heapI.length && expanded < 45000) {") == 1, 'heap3'
h = h.replace("while (heapI.length && expanded < 45000) {", "while (hn > 0 && expanded < 45000) {")
assert h.count("function navPath(x0, y0, x1, y1) {") == 1
h = h.replace("function navPath(x0, y0, x1, y1) {", "const HEAP_CAP51 = 1 << 20, HEAP_I51 = new Int32Array(HEAP_CAP51), HEAP_F51 = new Float32Array(HEAP_CAP51);\nfunction navPath(x0, y0, x1, y1) {", 1)

# ---- path finding: a goal that cannot be reached is noticed at once (it used to be found out by searching the whole map, again and again)
_p = "    aStampId++;\n    const heapI"
_p = "    aStampId++;\n    let hn = 0;"
assert h.count(_p) == 1, 'navpath-stamp'
h = h.replace(_p, "    if (navCompVer51 !== navVer || navCompRef51 !== nav) navComps51();\n    if (navComp51[sc] !== navComp51[gc]) return null;\n" + _p)
h = h.replace("const HEAP_CAP51 = 1 << 20,", """let navComp51 = null, navCompVer51 = -1, navCompRef51 = null, navQ51 = null;
function navComps51() {
    const W = navW, H = navH, n = W * H;
    if (!navComp51 || navComp51.length !== n) { navComp51 = new Int32Array(n); navQ51 = new Int32Array(n); }
    navComp51.fill(0); let id = 0;
    for (let s = 0; s < n; s++) {
        if (nav[s] || navComp51[s]) continue;
        id++; let qh = 0, qt = 0; navQ51[qt++] = s; navComp51[s] = id;
        while (qh < qt) {
            const c = navQ51[qh++], cx = c % W, cy = (c / W) | 0;
            for (let dy = -1; dy <= 1; dy++) { const ny = cy + dy; if (ny < 0 || ny >= H) continue; for (let dx = -1; dx <= 1; dx++) { const nx = cx + dx; if (nx < 0 || nx >= W || (dx === 0 && dy === 0)) continue; const ni = ny * W + nx; if (nav[ni] || navComp51[ni]) continue; if (dx !== 0 && dy !== 0 && (nav[cy * W + nx] || nav[ny * W + cx])) continue; navComp51[ni] = id; navQ51[qt++] = ni; } }
        }
    }
    navCompVer51 = navVer; navCompRef51 = nav;
}
const HEAP_CAP51 = 1 << 20,""", 1)
