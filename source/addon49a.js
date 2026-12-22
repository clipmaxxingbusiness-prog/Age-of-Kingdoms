// v49 — when the game is paused every person and animal stands still (not only the clock stops)
(function () {
    'use strict';
    const frozen = () => { try { return !!paused22; } catch (e) { return false; } };
    function wrap(name) {
        const f = window[name]; if (typeof f !== 'function') return;
        const w = function (u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
            if (!frozen() || !u) return f.apply(this, arguments);
            const s = u.state, c = u.attackCooldown; u.state = 'idle'; u.attackCooldown = 0;
            try { return f.call(this, u, def, fac, col, civ, false, 0, 0, 0, false, 0); } finally { u.state = s; u.attackCooldown = c; }
        };
        window[name] = w; try { (0, eval)(name + ' = window.' + name); } catch (e) { }
    }
    wrap('drawFoot9'); wrap('drawRider9');
    // ---- graphics-memory care (Chromebooks and phones run out of it in long games on big maps)
    try {
        const rel = v => { try { v.width = v.height = 0; } catch (e) { } };
        tcache21.clear = function () { for (const v of this.values()) rel(v); Map.prototype.clear.call(this); };
    } catch (e) { }
    function heal() { try { if (typeof SPR48 !== 'undefined') SPR48.forEach(rel); SPR48.clear(); } catch (e) { } try { tcache21.clear(); } catch (e) { } }
    // if the browser throws away the graphics (it can when memory is low), the ground and people are redrawn from scratch
    setInterval(() => {
        try {
            if (typeof gameStarted === 'undefined' || !gameStarted || document.hidden) return;
            let last = null; for (const v of tcache21.values()) last = v;
            if (last && last.width) { const d = last.getContext('2d').getImageData(240, 240, 1, 1).data; if (d[3] === 0) { console.warn('v49: ground graphics were lost, redrawing'); heal(); } }
        } catch (e) { }
    }, 7000);
    try { const cvs = document.getElementById('gameCanvas') || document.querySelector('main canvas'); if (cvs) { cvs.addEventListener('contextlost', () => { }); cvs.addEventListener('contextrestored', heal); } } catch (e) { }
    window.HEAL49 = heal;
    // ---- the ground must never turn black: if a ground tile cannot be painted (graphics memory full), free memory and try again
    window.ERR49 = { terrain: 0, last: '', times: [] };
    const freeMem = () => { try { if (window.SPR48) { for (const v of window.SPR48.values()) { try { v.width = v.height = 0; } catch (e) { } } window.SPR48.clear(); } } catch (e) { } try { tcache21.clear(); } catch (e) { } };
    const blank = cv => { try { const g = cv.getContext('2d'); if (!g) return true; for (const [x, y] of [[240, 240], [60, 60], [420, 90], [90, 420], [420, 420]]) if (g.getImageData(x, y, 1, 1).data[3] > 0) return false; return true; } catch (e) { return true; } };
    if (typeof bakeChunk21 === 'function') {
        const _bk = bakeChunk21;
        bakeChunk21 = function (cx, cy) {
            let cv = null;
            try { cv = _bk(cx, cy); } catch (e) { window.ERR49.last = 'ground: ' + (e && e.message); }
            if (cv && cv.width && !blank(cv)) return cv;
            window.ERR49.terrain++; freeMem();
            try { cv = _bk(cx, cy); } catch (e) { cv = null; }
            if (cv && cv.width && !blank(cv)) return cv;
            const fb = document.createElement('canvas'); fb.width = fb.height = (typeof CH21 === 'number' ? CH21 : 480);
            try { const g = fb.getContext('2d'); g.fillStyle = '#4f6e2c'; g.fillRect(0, 0, fb.width, fb.height); } catch (e) { }
            setTimeout(() => { try { tcache21.delete(cx + ',' + cy); } catch (e) { } }, 4000);   // look again a little later
            return fb;
        };
    }
    // ---- memory valve: if the browser reports the page is close to its limit, throw the picture caches away (they are rebuilt on demand)
    setInterval(() => { try { const m = performance.memory; if (m && m.usedJSHeapSize > 0.82 * m.jsHeapSizeLimit) freeMem(); } catch (e) { } }, 15000);
    // ---- if something keeps going wrong, say so on screen (so a screenshot tells me what it was)
    let box = null;
    function note(msg) {
        const t = performance.now(), L = window.ERR49; L.last = String(msg).slice(0, 160); L.times.push(t); L.times = L.times.filter(x => t - x < 6000);
        if (L.times.length < 8) return;
        if (!box) { box = document.createElement('div'); box.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99999;max-width:60vw;background:rgba(90,10,10,.92);color:#ffe9e0;font:12px sans-serif;padding:6px 10px;border:1px solid #ff9a8a;border-radius:6px;pointer-events:none'; document.body.appendChild(box); }
        box.textContent = '⚠ game error: ' + L.last + '  — please screenshot this'; box.style.display = 'block'; clearTimeout(box._h); box._h = setTimeout(() => { box.style.display = 'none'; }, 12000);
    }
    window.addEventListener('error', e => note(e.message || 'error'));
    window.addEventListener('unhandledrejection', e => note((e.reason && e.reason.message) || 'promise error'));
    console.log('v49a ok');
})();
