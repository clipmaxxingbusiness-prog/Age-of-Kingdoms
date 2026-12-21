// v36.0 — more human proportions: smaller heads (scaled about the neck), slightly taller legs
(function () {
    const HS = 0.76;
    let inVill = false; const _pv = paintVillager24;
    paintVillager24 = function () { inVill = true; try { return _pv.apply(this, arguments); } finally { inVill = false; } };
    const _h = head24;
    head24 = function (u, civ, sk, y, helmKind, col, opts) {
        if (inVill) return _h(u, civ, sk, y, helmKind, col, opts);
        ctx.save(); ctx.translate(0, y + 5.2); ctx.scale(HS, HS); ctx.translate(0, -(y + 5.2));
        try { _h(u, civ, sk, y, helmKind, col, opts); } finally { ctx.restore(); }
    };
})();
