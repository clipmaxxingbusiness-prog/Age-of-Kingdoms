// v47a — nameplates over named characters + frameless waving flags on buildings
(function () {
    // ------------------------------------------------------------------ nameplate (campaign heroes)
    function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function star(c, cx, cy, R, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; c.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } c.closePath(); }
    window.nameplate47 = function (u) {
        const name = String(u.name33 || ''); if (!name) return;
        const c = ctx, fs = 11, h = 17, padL = 20, padR = 10, top = u.y - (u.naval ? 62 : 49);
        c.save();
        c.font = '700 ' + fs + 'px Texturina,Georgia,serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
        try { c.letterSpacing = '0.6px'; } catch (e) { }
        const tw = c.measureText(name).width, w = Math.ceil(tw + padL + padR), x = Math.round(u.x - w / 2), y = Math.round(top);
        // soft drop shadow
        c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 6; c.shadowOffsetY = 2;
        const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(38,28,20,.94)'); g.addColorStop(1, 'rgba(14,10,7,.94)');
        rr(c, x, y, w, h, 8); c.fillStyle = g; c.fill();
        c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
        c.lineWidth = 1; c.strokeStyle = 'rgba(224,182,92,.9)'; c.stroke();
        c.beginPath(); c.moveTo(x + 9, y + 1.6); c.lineTo(x + w - 9, y + 1.6); c.strokeStyle = 'rgba(255,235,170,.18)'; c.stroke();
        // pointer to the unit
        c.beginPath(); c.moveTo(u.x - 4, y + h - .5); c.lineTo(u.x, y + h + 4.5); c.lineTo(u.x + 4, y + h - .5); c.closePath(); c.fillStyle = 'rgba(14,10,7,.94)'; c.fill();
        c.beginPath(); c.moveTo(u.x - 4, y + h); c.lineTo(u.x, y + h + 4.5); c.lineTo(u.x + 4, y + h); c.strokeStyle = 'rgba(224,182,92,.9)'; c.stroke();
        // star badge
        c.beginPath(); c.arc(x + 11, y + h / 2, 5.6, 0, 6.3); c.fillStyle = 'rgba(224,182,92,.16)'; c.fill();
        star(c, x + 11, y + h / 2 + .3, 4.2, 1.8); c.fillStyle = '#ffd36b'; c.fill(); c.strokeStyle = 'rgba(80,50,8,.8)'; c.lineWidth = .6; c.stroke();
        // text
        c.fillStyle = '#f6e9c4'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 2; c.fillText(name, x + padL, y + h / 2 + .5);
        c.restore();
    };
    window.vetStar47 = function (u) {
        const c = ctx; c.save(); star(c, u.x, u.y - 21, 4.6, 2); c.fillStyle = '#ffd36b'; c.fill(); c.strokeStyle = 'rgba(40,24,4,.9)'; c.lineWidth = 1; c.stroke(); c.restore();
    };

    // ------------------------------------------------------------------ flags: cloth only, waving, no frame
    const CL = {};   // civ -> {src:Image|null, frames:[canvas], banner:bool}
    const F = 8, N = 14;
    function strip(svg) {
        // drop every outline/border path and the shadow filter; tighten the view box around the cloth
        svg = svg.replace(/<path d="[^"]*" fill="none" stroke="[^"]*" stroke-width="[^"]*"[^>]*\/>/g, '');
        svg = svg.replace(/<g filter="url\(#sd\)">/g, '<g>');
        const banner = /viewBox="6 8 64 124"/.test(svg);
        const vb = banner ? '11 8 54 124' : '12 8 104 76', [vx, vy, vw, vh] = vb.split(' ').map(Number);
        svg = svg.replace(/viewBox="[^"]*"/, 'viewBox="' + vb + '"').replace(/ width="\d+"/, ' width="' + vw * 4 + '"').replace(/ height="\d+"/, ' height="' + vh * 4 + '"');
        return { svg, banner, vw, vh };
    }
    function make(civ) {
        if (CL[civ]) return CL[civ];
        const e = CL[civ] = { src: null, frames: null, banner: false, bad: false };
        try {
            const raw = window.FLAGS34 && FLAGS34.svg(civ, true); if (!raw) { e.bad = true; return e; }
            const s = strip(raw); e.banner = s.banner; e.vw = s.vw; e.vh = s.vh;
            const im = new Image(); im.onload = () => { try { build(e, im); } catch (x) { e.bad = true; } }; im.onerror = () => { e.bad = true; };
            im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.svg);
        } catch (x) { e.bad = true; }
        return e;
    }
    function build(e, im) {
        const W = im.naturalWidth, H = im.naturalHeight, sw = W / N; e.frames = []; e.W = W; e.H = H;
        const amp = (e.banner ? 0.020 : 0.034) * H;
        for (let f = 0; f < F; f++) {
            const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
            const ph = f / F * Math.PI * 2;
            for (let i = 0; i < N; i++) {
                const k = (i + .5) / N, dy = Math.sin(ph - k * 5.2) * amp * (0.15 + k * 0.85), d = Math.cos(ph - k * 5.2) * (0.15 + k * 0.85);
                c.drawImage(im, i * sw, 0, sw + 0.7, H, i * sw, dy, sw + 0.7, H);
                c.globalCompositeOperation = 'source-atop';
                c.fillStyle = d > 0 ? 'rgba(255,255,255,' + (d * 0.16).toFixed(3) + ')' : 'rgba(0,0,0,' + (-d * 0.26).toFixed(3) + ')';
                c.fillRect(i * sw, 0, sw + 0.7, H); c.globalCompositeOperation = 'source-over';
            }
            // thin dark rim so the cloth reads against grass
            const o = document.createElement('canvas'); o.width = W; o.height = H; const q = o.getContext('2d');
            for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) q.drawImage(cv, dx * 1.6, dy * 1.6);
            q.globalCompositeOperation = 'source-in'; q.fillStyle = 'rgba(28,16,8,.75)'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-over'; q.drawImage(cv, 0, 0);
            e.frames.push(o);
        }
    }
    function nowT() { return (typeof nowS === 'function') ? nowS() : performance.now() / 1000; }
    window.drawFlag47 = function (x, y, civ, col, id, tall) {
        const e = make(civ); if (!e.frames) return false;
        const t = nowT(), ban = e.banner, H = (tall || 28) + (ban ? 6 : 0);
        const c = ctx;
        // pole
        c.lineCap = 'round'; c.strokeStyle = '#2a1b10'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - H - 2); c.stroke();
        c.strokeStyle = '#8a5f33'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - .4, y); c.lineTo(x - .4, y - H - 2); c.stroke();
        // cloth
        const s = ban ? 0.2 : 0.17, dw = e.vw * s, dh = e.vh * s;
        const fr = e.frames[Math.floor(((t * 3.2 + id * 0.37) % 1 + 1) % 1 * F) % F];
        c.drawImage(fr, x + 1 - (ban ? 3 : 2) * s, y - H - 1 - 6 * s, dw, dh);
        // finial + team-colour pennon
        const py = y - H - 3, w2 = Math.sin(t * 5 + id) * 1.1;
        c.beginPath(); c.moveTo(x, py - 3); c.lineTo(x + 8, py - 2 + w2 * .5); c.lineTo(x + 5.5, py - .8 + w2); c.lineTo(x + 8, py + .6 + w2 * .6); c.lineTo(x, py + 1.6); c.closePath();
        c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(24,14,6,.75)'; c.lineWidth = .6; c.stroke();
        c.fillStyle = '#e8c04a'; c.beginPath(); c.arc(x, py - 4.2, 1.7, 0, 6.3); c.fill(); c.strokeStyle = 'rgba(70,44,6,.8)'; c.lineWidth = .5; c.stroke();
        return true;
    };
    try { const _op = FLAGS34.pole; FLAGS34.pole = function (x, y, civ, col, id, tall) { return drawFlag47(x, y, civ, col, id, tall) || _op.apply(this, arguments); }; } catch (e) { }
    try {
        const _pen = pennant19;
        pennant19 = function (x, y, col, id) {
            const b = (typeof curB25 !== 'undefined') ? curB25 : null;
            if (b) { const fac = factions[b.owner] || factions.player; if (fac && drawFlag47(x, y, fac.civ, col, id, 28)) return; }
            return _pen.apply(this, arguments);
        };
        const _ss = startSkirmishBattle; startSkirmishBattle = function () { const r = _ss.apply(this, arguments); try { Object.values(factions).forEach(f => make(f.civ)); } catch (e) { } return r; };
    } catch (e) { console.warn('flags47', e); }
    console.log('v47a flags/nameplates ok');
})();
