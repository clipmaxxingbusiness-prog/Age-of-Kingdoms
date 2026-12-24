// ======================================================================
// Beta 0.3.0 — Grand Campaign, part C: the screens (choose a people, the map, provinces, armies, battles, news).
// ======================================================================
(function () {
    'use strict';
    const C = window.CAMP52, M = window.MAP52; if (!C || !M) return;
    const GLY = () => window.GLYPH28 && window.GLYPH28.glyphIcon;
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const flag = (civ, h) => { try { return window.FLAGS34 ? FLAGS34.html(civ, h || 40, true) : ''; } catch (e) { return ''; } };
    const cflag = c => (window.CFLAG54 ? CFLAG54(c) : (window.FLAG52 && FLAG52(c)) || '');
    const nm = c => c === 'rebels' || !c ? 'Rebels' : C.civName(c);
    const col = c => (c && C.COLORS[c]) || '#8a8a80';
    const hexRgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const AGES = { 2: 'Feudal Age', 3: 'Castle Age', 4: 'Imperial Age' };
    const $ = (s, r) => (r || document).querySelector(s);

    // ------------------------------------------------------------------ styles
    const css = document.createElement('style'); css.id = 'camp52css';
    css.textContent = `
#camp52{position:fixed;inset:0;z-index:60;background:#14100a;color:#f1e2bd;font-family:'IM Fell English',Georgia,serif;display:none;user-select:none;overflow:hidden}
#camp52.on{display:block}
#camp52 .top52{position:absolute;left:0;right:0;top:0;height:56px;display:flex;align-items:center;gap:14px;padding:0 14px;z-index:5;background:linear-gradient(180deg,#2a1d0e,#171008);border-bottom:2px solid #8a6528;box-shadow:0 4px 14px rgba(0,0,0,.6)}
#camp52 .top52 .who{display:flex;align-items:center;gap:10px;font-family:var(--hf);font-size:21px;font-weight:700;color:#f0d78e;letter-spacing:.04em}
#camp52 .top52 .who .fl{width:50px;height:34px}#camp52 .fl svg,#camp52 .fl img{width:100%;height:100%;display:block}
#camp52 .pill{padding:5px 12px;border:1px solid #8a6528;border-radius:4px;background:rgba(0,0,0,.35);font-size:14px;white-space:nowrap;color:#f1e2bd}
#camp52 .pill b{color:#ffe08a;font-weight:700}
#camp52 .sp{flex:1}
#camp52 .btn52{display:inline-block;padding:7px 16px;border:1px solid #c99a3b;border-radius:4px;background:linear-gradient(180deg,#4a3418,#2b1d0c);color:#f6e3b0;font:700 13px 'IM Fell English SC',Georgia,serif;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,235,170,.25),0 2px 4px rgba(0,0,0,.5)}
#camp52 .btn52:hover{background:linear-gradient(180deg,#6a4a20,#3a2812);color:#fff}
#camp52 .btn52.dis{opacity:.4;pointer-events:none}
#camp52 .btn52.red{background:linear-gradient(180deg,#a8321f,#6a1a0e);border-color:#e0a050;font-size:15px;padding:9px 22px}
#camp52 .btn52.red:hover{background:linear-gradient(180deg,#c64228,#7e2012)}
#camp52 .btn52.sm{padding:3px 9px;font-size:11px;letter-spacing:.08em}
#camp52 .view52{position:absolute;left:0;right:0;top:56px;bottom:0;overflow:hidden;cursor:grab;background:#0b2a44}
#camp52 .view52.drag{cursor:grabbing}
#camp52 #mw52{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform}
#camp52 #mw52 canvas{position:absolute;left:0;top:0;pointer-events:none}
#camp52 #mk52{position:absolute;left:0;top:0;width:100%;height:100%}
#camp52 .nm52{position:absolute;white-space:nowrap;transform-origin:0 0;transform:translate(calc(var(--ms,1) * -50%),calc(var(--ms,1) * 15px)) scale(var(--ms,1));font:400 11px 'IM Fell English SC',Georgia,serif;letter-spacing:1.2px;color:rgba(46,28,8,.92);text-shadow:0 0 3px rgba(250,240,205,.8),0 0 1px rgba(250,240,205,.9);pointer-events:none}
#camp52 .nm52.sel{color:#5a0e08}
#camp52 .ct52{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;transform:scale(var(--ms,1));pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.7))}
#camp52 .ar52{position:absolute;width:46px;height:34px;margin:-30px 0 0 -4px;transform-origin:4px 30px;transform:scale(var(--ms,1));cursor:pointer;filter:drop-shadow(0 3px 3px rgba(0,0,0,.75))}
#camp52 .ar52:hover{filter:drop-shadow(0 0 5px #ffe08a)}
#camp52 .ar52 .fl{width:100%;height:100%}
#camp52 .ar52 .n{position:absolute;right:-8px;bottom:-8px;min-width:19px;height:19px;border-radius:10px;background:#1b130a;border:1.5px solid #e6c46c;color:#ffe9a8;font:700 11px/16px Georgia,serif;text-align:center;padding:0 3px}
#camp52 .ar52.go:before{content:'';position:absolute;inset:-8px;border-radius:50%;border:2px solid rgba(255,230,120,.9);animation:pulse52 1.3s ease-out infinite}
@keyframes pulse52{from{transform:scale(.6);opacity:1}to{transform:scale(1.4);opacity:0}}
#camp52 .panel{position:absolute;top:66px;bottom:12px;width:330px;z-index:4;background:linear-gradient(180deg,rgba(30,21,11,.96),rgba(17,12,6,.96));border:1px solid #8a6528;box-shadow:0 0 0 2px #0e0905,0 0 0 4px rgba(122,87,25,.7),0 10px 30px rgba(0,0,0,.6);padding:14px 16px;overflow-y:auto;display:none}
#camp52 #pl52{left:12px}#camp52 #pr52{right:12px}
#camp52 .panel h2{margin:0;font:800 26px var(--hf);color:#f0d78e;letter-spacing:.03em;line-height:1.05}
#camp52 .panel h3{margin:14px 0 6px;font:700 11px 'IM Fell English SC',Georgia,serif;letter-spacing:.24em;color:#c99a3b;text-transform:uppercase;border-bottom:1px solid rgba(201,154,59,.35);padding-bottom:3px}
#camp52 .panel .own{display:flex;align-items:center;gap:10px;margin:8px 0}
#camp52 .panel .own .fl{width:54px;height:38px}
#camp52 .panel small{color:#c9b27a}
#camp52 .row52{display:flex;align-items:center;gap:8px;padding:5px 6px;border:1px solid rgba(201,154,59,.18);border-radius:3px;margin-bottom:4px;background:rgba(0,0,0,.22);font-size:14px}
#camp52 .row52 .sp{flex:1}
#camp52 .row52 img{width:30px;height:30px;border-radius:5px}
#camp52 .row52.sel{border-color:#ffe08a;background:rgba(201,154,59,.2)}
#camp52 .row52.mv{opacity:.5}
#camp52 .row52.hit:hover{background:rgba(201,154,59,.18);cursor:pointer}
#camp52 .lv{color:#ffd45a;letter-spacing:2px}
#camp52 .bar52{height:7px;border-radius:4px;background:#3b2a14;overflow:hidden;margin:3px 0}
#camp52 .bar52 i{display:block;height:100%;background:linear-gradient(90deg,#a8321f,#e6b84a,#4fae4f)}
#camp52 .hint52{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);z-index:3;padding:5px 16px;background:rgba(14,10,5,.8);border:1px solid #8a6528;border-radius:20px;font-size:13px;color:#e8d6a0;pointer-events:none;white-space:nowrap}
#camp52 .tt52{position:absolute;z-index:6;pointer-events:none;padding:6px 10px;background:rgba(14,10,5,.92);border:1px solid #c99a3b;border-radius:4px;font-size:13px;display:none;max-width:260px}
#camp52 .md52{position:absolute;inset:0;z-index:20;background:rgba(5,3,1,.62);display:none;align-items:center;justify-content:center}
#camp52 .md52.on{display:flex}
#camp52 .box52{width:min(760px,94vw);max-height:88vh;overflow:auto;background:linear-gradient(180deg,#2a1d0e,#150e06);border:3px solid #c99a3b;box-shadow:0 0 0 2px #2a1707,0 0 0 6px #7e5a1d,0 24px 60px rgba(0,0,0,.85);padding:22px 28px;text-align:center}
#camp52 .box52 h1{margin:0 0 4px;font:800 34px var(--hf);color:#f0d78e}
#camp52 .box52 p{margin:6px 0;color:#e2d2a8;font-size:16px}
#camp52 .vs52{display:flex;align-items:stretch;justify-content:center;gap:18px;margin:14px 0}
#camp52 .vs52 .side{flex:1;padding:10px;border:1px solid rgba(201,154,59,.4);background:rgba(0,0,0,.28);border-radius:4px}
#camp52 .vs52 .side .fl{width:96px;height:66px;margin:0 auto 6px}
#camp52 .vs52 .mid{align-self:center;font:800 30px var(--hf);color:#e0a050}
#camp52 .news52{text-align:left;margin:10px 0;max-height:46vh;overflow:auto}
#camp52 .news52 div{padding:4px 4px;border-bottom:1px solid rgba(201,154,59,.18);font-size:15px}
#camp52 .grid52{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px;max-height:50vh;overflow:auto;padding:4px}
#camp52 .card52{padding:8px 4px 6px;border:1px solid transparent;border-radius:4px;cursor:pointer;text-align:center;font-size:13.5px;line-height:1.1}
#camp52 .card52 .fl{width:86px;height:60px;margin:0 auto 4px}
#camp52 .card52:hover,#camp52 .card52.sel{background:rgba(201,154,59,.2);border-color:#c99a3b}
#camp52 select{background:#2b1d0c;color:#f6e3b0;border:1px solid #8a6528;border-radius:3px;padding:5px 8px;font:14px 'IM Fell English',Georgia,serif}
#camp52 .tabs52{display:flex;gap:6px;margin:6px 0}
@media (max-width:1100px){#camp52 .panel{width:270px}}
`;
    document.head.appendChild(css);

    // ------------------------------------------------------------------ the shell
    const root = document.createElement('div'); root.id = 'camp52';
    root.innerHTML = `<div class="top52" id="top52"></div><div class="view52" id="v52"><div id="mw52"><canvas id="cT52"></canvas><canvas id="cO52"></canvas><canvas id="cH52"></canvas><div id="mk52"></div></div></div>
<div class="panel" id="pl52"></div><div class="panel" id="pr52"></div><div class="hint52" id="hint52"></div><div class="tt52" id="tt52"></div><div class="md52" id="md52"></div>`;
    document.body.appendChild(root);
    const v52 = $('#v52'), mw = $('#mw52'), cT = $('#cT52'), cO = $('#cO52'), cH = $('#cH52'), mk = $('#mk52'), md = $('#md52'), tt = $('#tt52');
    let S = null, sel = null, armySel = new Set(), cam = { x: 0, y: 0, k: 1 }, painted = false, paintedCamp = null, ready = false;
    const W = M.W, H = M.H;
    const Q = M.Q || 1; [cT, cO, cH].forEach(c => { c.width = W * Q; c.height = H * Q; c.style.width = W + 'px'; c.style.height = H + 'px'; });
    mw.style.width = W + 'px'; mw.style.height = H + 'px';

    function modal(html, wide) { md.innerHTML = `<div class="box52" ${wide ? 'style="width:min(940px,96vw)"' : ''}>${html}</div>`; md.classList.add('on'); return md.firstChild; }
    function closeModal() { md.classList.remove('on'); md.innerHTML = ''; }
    const toast = (t) => { const h = $('#hint52'); h.textContent = t; h.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(setHint, 3200); };
    function setHint() { const h = $('#hint52'); if (!S) return; h.textContent = sel && S.prov[sel].army && S.prov[sel].army.civ === S.civ ? 'Right-click a neighbouring province to march there  ·  or use the buttons in the army panel' : 'Click a province to see it  ·  drag to move the map  ·  wheel to zoom'; }

    // ------------------------------------------------------------------ painting the overlay (owners, borders, names)
    const NAMEFONT = '400 10px "IM Fell English SC", Georgia, serif';
    function drawOverlay() {
        if (!S) return; const hw = M.hw, hh = M.hh, id = M.id, o = cO.getContext('2d');
        const im = new ImageData(hw, hh), D = im.data, ids = C.IDS;
        const colOf = ids.map(pid => { const ow = S.prov[pid].owner; return hexRgb(ow ? col(ow) : '#7c7468'); });
        const own = ids.map(pid => S.prov[pid].owner || '-');
        const selIdx = sel ? ids.indexOf(sel) : -1;
        const put = (x, y, r, g, b, a) => { const k = (y * hw + x) * 4; D[k] = r; D[k + 1] = g; D[k + 2] = b; D[k + 3] = a; };
        for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) {
            const a = id[y * hw + x]; if (a >= 254) continue;
            const c = colOf[a];
            if (a === selIdx) put(x, y, 255, 244, 190, 64); else put(x, y, c[0], c[1], c[2], own[a] === '-' ? 30 : 92);
        }
        o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W * Q, H * Q); o.setTransform(Q, 0, 0, Q, 0, 0); { const oc = document.createElement('canvas'); oc.width = hw; oc.height = hh; oc.getContext('2d').putImageData(im, 0, 0); o.imageSmoothingEnabled = true; o.imageSmoothingQuality = 'high'; o.drawImage(oc, 0, 0, W, H); }
        // borders: smooth vector lines (crisp at any zoom)
        try {
            const B = M.buildBorders(); o.lineJoin = 'round'; o.lineCap = 'round';
            const trace = pts => { o.beginPath(); pts.forEach((p, i) => i ? o.lineTo(p[0], p[1]) : o.moveTo(p[0], p[1])); };
            const kindOf = b => { if (b.b === 254 || b.a === 254) return 'out'; return own[b.a] !== own[b.b] ? 'foe' : 'in'; };
            B.forEach(b => { const k = kindOf(b); if (k !== 'in') return; trace(b.pts); o.strokeStyle = 'rgba(50,34,16,.42)'; o.lineWidth = 1; o.setLineDash([3.5, 3]); o.stroke(); });
            o.setLineDash([]);
            B.forEach(b => { const k = kindOf(b); if (k !== 'out') return; const pi = b.a === 254 ? b.b : b.a, c = colOf[pi] || [90, 80, 60]; trace(b.pts); o.strokeStyle = `rgba(${c[0] * .5 | 0},${c[1] * .5 | 0},${c[2] * .5 | 0},.55)`; o.lineWidth = 1.5; o.stroke(); });
            B.forEach(b => { const k = kindOf(b); if (k !== 'foe') return; const ca = colOf[b.a], cb = colOf[b.b]; trace(b.pts); o.strokeStyle = 'rgba(36,22,10,.82)'; o.lineWidth = 2.6; o.stroke(); trace(b.pts); o.strokeStyle = `rgba(${(ca[0] + cb[0]) / 2 | 0},${(ca[1] + cb[1]) / 2 | 0},${(ca[2] + cb[2]) / 2 | 0},.9)`; o.lineWidth = 1.1; o.stroke(); });
        } catch (e) { console.warn('borders54', e); }
        drawMarkers();
    }
    function cityIcon(tier, lvl, own, capital) {
        const c = own ? col(own) : '#8a8478', s = 14 + tier * 3 + lvl * 2;
        return `<svg viewBox="0 0 40 40" width="${s}" height="${s}"><g stroke="#2a1706" stroke-width="1.6" stroke-linejoin="round"><path d="M4 36V18h5v-4h4v4h3v-6h-0 4v6h3v-4h4v4h5v-4h4v4h0V36z" fill="#e8d7ae"/><path d="M8 36V22h24v14z" fill="#d4bd8a"/><path d="M16 36V27a4 4 0 0 1 8 0v9z" fill="#3a2410"/>${lvl >= 2 ? '<path d="M17 12l3-8 3 8z" fill="' + c + '"/>' : ''}${lvl >= 3 ? '<path d="M3 20l4-7 4 7zM29 20l4-7 4 7z" fill="' + c + '"/>' : ''}</g>${capital ? '<circle cx="31" cy="9" r="5" fill="#ffd45a" stroke="#6a4a08" stroke-width="1.2"/>' : ''}</svg>`;
    }
    function drawMarkers() {
        if (!S) return; let h = ''; const caps = {}; Object.keys(S.fac).forEach(c => { const own = C.owned(c); let best = null; own.forEach(i => { if (!best || C.BYID[i].tier > C.BYID[best].tier) best = i; }); if (best) caps[best] = 1; });
        C.IDS.forEach((pid, i) => { const p = S.prov[pid], s = M.seeds[i], r = C.BYID[pid]; if (M.bb[i] && M.bb[i].n) h += `<div class="nm52${pid === sel ? ' sel' : ''}" style="left:${s.x}px;top:${s.y}px">${esc(r.name.toUpperCase())}</div>`; h += `<div class="ct52" style="left:${s.x}px;top:${s.y}px">${cityIcon(r.tier, p.lvl, p.owner, caps[pid])}</div>`;
            const a = p.army; if (a && a.sq.length) { const mine = a.civ === S.civ, go = mine && a.sq.some(q => !q.mv); h += `<div class="ar52 ${go ? 'go' : ''}" data-p="${pid}" style="left:${s.x}px;top:${s.y}px"><div class="fl">${a.civ === 'rebels' ? rebelFlag() : cflag(a.civ) || ''}</div><div class="n">${a.sq.length}</div></div>`; } });
        mk.innerHTML = h;
    }
    const rebelFlag = () => '<svg viewBox="0 0 60 40" width="100%" height="100%"><path d="M3 4C20 -2 34 12 56 4V30C34 38 20 24 3 32Z" fill="#6a6258" stroke="#1a1410" stroke-width="2"/><path d="M12 12l36 14M48 12L12 26" stroke="#d8d0c0" stroke-width="3"/></svg>';
    function drawHi(pid, kind) {
        const o = cH.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W * Q, H * Q); o.setTransform(Q, 0, 0, Q, 0, 0); o.imageSmoothingEnabled = true; if (!pid) return; const i = C.IDS.indexOf(pid), b = M.bb[i]; if (!b || !b.n) return;
        const hw = M.hw, id = M.id, w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1, im = new ImageData(w, h), D = im.data;
        const c = kind === 'go' ? [255, 90, 60] : kind === 'ok' ? [120, 230, 120] : [255, 240, 170];
        for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) { if (id[y * hw + x] !== i) continue; { const k = ((y - b.y0) * w + (x - b.x0)) * 4; D[k] = c[0]; D[k + 1] = c[1]; D[k + 2] = c[2]; D[k + 3] = 70; } }
        const t = document.createElement('canvas'); t.width = w; t.height = h; t.getContext('2d').putImageData(im, 0, 0); o.imageSmoothingQuality = 'high'; o.drawImage(t, b.x0 * 2, b.y0 * 2, w * 2, h * 2);
        try { const A = C.IDS.indexOf(pid); o.lineJoin = 'round'; o.lineCap = 'round'; M.buildBorders().forEach(bd => { if (bd.a !== A && bd.b !== A) return; o.beginPath(); bd.pts.forEach((p, q) => q ? o.lineTo(p[0], p[1]) : o.moveTo(p[0], p[1])); o.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},.95)`; o.lineWidth = 3; o.stroke(); o.strokeStyle = 'rgba(30,18,6,.55)'; o.lineWidth = 1; o.stroke(); }); } catch (e) { }
    }

    // ------------------------------------------------------------------ camera
    function applyCam() { mw.style.setProperty('--ms', Math.max(.12, Math.min(1.05, 1.15 / Math.pow(cam.k, .9))).toFixed(3)); mw.style.transform = `translate(${cam.x}px,${cam.y}px) scale(${cam.k})`; }
    function fit() { const vw = v52.clientWidth, vh = v52.clientHeight; cam.k = Math.max(vw / W, vh / H); cam.k = Math.min(Math.max(cam.k, .35), 6); cam.x = (vw - W * cam.k) / 2; cam.y = (vh - H * cam.k) / 2; applyCam(); }
    function clampCam() { const vw = v52.clientWidth, vh = v52.clientHeight, mwid = W * cam.k, mh = H * cam.k; cam.x = mwid <= vw ? (vw - mwid) / 2 : Math.min(0, Math.max(vw - mwid, cam.x)); cam.y = mh <= vh ? (vh - mh) / 2 : Math.min(0, Math.max(vh - mh, cam.y)); }
    function centerOn(pid) { const i = C.IDS.indexOf(pid), s = M.seeds[i], vw = v52.clientWidth, vh = v52.clientHeight; cam.k = Math.max(cam.k, Math.max(vw / W, vh / H) * 2.1); cam.x = vw / 2 - s.x * cam.k; cam.y = vh / 2 - s.y * cam.k; clampCam(); applyCam(); }
    const toMap = (cx, cy) => { const r = v52.getBoundingClientRect(); return [(cx - r.left - cam.x) / cam.k, (cy - r.top - cam.y) / cam.k]; };
    const provAt = (mx, my) => { const x = Math.floor(mx / 2), y = Math.floor(my / 2); if (x < 0 || y < 0 || x >= M.hw || y >= M.hh) return null; const a = M.id[y * M.hw + x]; return a < 254 ? C.IDS[a] : null; };
    let drag = null, moved = 0;
    v52.addEventListener('pointerdown', e => { if (e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y }; moved = 0; v52.setPointerCapture(e.pointerId); });
    v52.addEventListener('pointermove', e => {
        if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) { moved = 1; v52.classList.add('drag'); } if (moved) { cam.x = drag.cx + dx; cam.y = drag.cy + dy; clampCam(); applyCam(); } return; }
        hover(e);
    });
    v52.addEventListener('pointerup', e => { const was = drag; drag = null; v52.classList.remove('drag'); if (was && !moved) { const [mx, my] = toMap(e.clientX, e.clientY); const arm = e.target.closest && e.target.closest('.ar52'); const pid = arm ? arm.dataset.p : provAt(mx, my); if (pid) select(pid); else select(null); } });
    v52.addEventListener('wheel', e => { e.preventDefault(); const r = v52.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, k0 = cam.k, k1 = Math.min(6, Math.max(Math.max(r.width / W, r.height / H), k0 * (e.deltaY < 0 ? 1.18 : 1 / 1.18))); cam.x = mx - (mx - cam.x) * k1 / k0; cam.y = my - (my - cam.y) * k1 / k0; cam.k = k1; clampCam(); applyCam(); }, { passive: false });
    v52.addEventListener('contextmenu', e => { e.preventDefault(); if (!S || !sel) return; const [mx, my] = toMap(e.clientX, e.clientY), pid = provAt(mx, my); if (pid && pid !== sel) tryMove(sel, pid); });
    addEventListener('resize', () => { if (root.classList.contains('on') && ready) { clampCam(); applyCam(); } });
    let lastHover = null;
    function hover(e) {
        if (!S) return; const [mx, my] = toMap(e.clientX, e.clientY), pid = provAt(mx, my);
        if (pid !== lastHover) { lastHover = pid; let kind = ''; if (pid && sel && pid !== sel && C.adj(sel).includes(pid) && S.prov[sel].army && S.prov[sel].army.civ === S.civ) kind = S.prov[pid].owner === S.civ ? 'ok' : 'go'; drawHi(pid, kind); }
        if (!pid) { tt.style.display = 'none'; return; }
        const p = S.prov[pid], r = C.BYID[pid], ow = p.owner, rel = ow ? C.relation(S.civ, ow) : 'war';
        tt.innerHTML = `<b style="font-size:16px;color:#f0d78e">${esc(r.name)}</b><br>${esc(nm(ow))}${ow && ow !== S.civ ? ' · ' + (rel === 'war' ? '<span style="color:#ff9a80">at war</span>' : '<span style="color:#a8e0a8">at peace</span>') : ''}<br><small>${p.army ? p.army.sq.length + ' divisions' : 'no army'} · income ${C.income(pid)}</small>`;
        const rc = root.getBoundingClientRect(); tt.style.left = Math.min(rc.width - 270, e.clientX + 16) + 'px'; tt.style.top = Math.min(rc.height - 90, e.clientY + 12) + 'px'; tt.style.display = 'block';
    }
    v52.addEventListener('pointerleave', () => { tt.style.display = 'none'; });

    // ------------------------------------------------------------------ top bar
    function drawTop() {
        if (!S) return; const f = S.fac[S.civ], inc = C.facIncome(S.civ) - C.upkeep(S.civ), n = C.owned(S.civ).length;
        $('#top52').innerHTML = `<div class="who"><div class="fl">${cflag(S.civ) || ''}</div>${esc(nm(S.civ))}</div>
<div class="pill">Turn <b>${S.turn}</b> · Year <b>${S.year}</b> · ${AGES[C.ageOf(S.year)]}</div><div class="pill">Gold <b>${Math.round(f.gold)}</b> <small style="color:${inc >= 0 ? '#9ad39a' : '#ff9a80'}">(${inc >= 0 ? '+' : ''}${inc}/turn)</small></div><div class="pill">Provinces <b>${n}</b> / ${S.goal}</div><div class="sp"></div>
<span class="btn52" id="b-dip">Diplomacy</span><span class="btn52" id="b-realm">Realms</span><span class="btn52" id="b-menu">Menu</span><span class="btn52 red" id="b-end">End Turn</span>`;
        $('#b-dip').onclick = diplomacy; $('#b-realm').onclick = realms; $('#b-menu').onclick = menu; $('#b-end').onclick = endTurn;
    }

    // ------------------------------------------------------------------ side panels
    const unitIcon = t => { try { const g = GLY(); if (!g) return ''; const e = /^(scout|knight|paladin|cataphract|camel|cavalry|sipahi|mangudai|tarkan|boyar|mameluke|konnik|keshik|huszar|ratha|imperial|winged)/.test(t) ? '🐎' : /^(trebuchet|battering|mangonel|scorpion|bombard)/.test(t) ? '🏰' : /^(archer|skirmisher|crossbow|longbow|composite|plumed|chukonu|genoese|scythian|kakatiya|chakram|arquebus|hand_c)/.test(t) ? '🏹' : /spear|pike|halberd|kamayuk/.test(t) ? '⚔️' : '🗡️'; return `<img src="${g(e)}" alt="">`; } catch (x) { return ''; } };
    const stars = n => '★'.repeat(n) + '<span style="opacity:.3">' + '★'.repeat(Math.max(0, 3 - n)) + '</span>';
    const uname = t => (UNIT_DEFS[t] && UNIT_DEFS[t].name) || t;
    function drawLeft() {
        const el = $('#pl52'); if (!sel) { el.style.display = 'none'; return; } el.style.display = 'block';
        const p = S.prov[sel], r = C.BYID[sel], mine = p.owner === S.civ, ow = p.owner, rel = ow ? C.relation(S.civ, ow) : 'war';
        let h = `<h2>${esc(r.name)}</h2><small>${esc(r.city)} · ${esc(({ plains: 'plains', river: 'river country', woodland: 'forest', mountain: 'mountains', coast: 'coast', steppe: 'steppe', oasis: 'oasis', savanna: 'dry land', snow: 'cold north', nile: 'the Nile' })[r.map] || r.map)}</small>
<div class="own"><div class="fl">${ow ? cflag(ow) || '' : rebelFlag()}</div><div><b style="font-size:18px">${esc(nm(ow))}</b><br><small>${mine ? 'your realm' : !ow ? 'unruled — fair game' : rel === 'war' ? 'at war with you' : 'at peace with you'}</small></div></div>
<div class="row52"><span>Settlement</span><span class="sp"></span><span class="lv">${stars(p.lvl)}</span></div><div class="row52"><span>Income</span><span class="sp"></span><b style="color:#ffe08a">${C.income(sel)}</b> gold</div>`;
        const a = p.army, pw = a ? Math.round(C.armyPower(a.sq)) : 0;
        h += `<div class="row52"><span>${a ? esc(nm(a.civ)) + ' army' : 'No army'}</span><span class="sp"></span>${a ? a.sq.length + ' divisions · ' + C.menOf(a.sq) + ' men' : ''}</div>`;
        if (mine) {
            h += `<h3>Buildings</h3>`;
            [['farm', 'Farms', '+22% income'], ['market', 'Market', '+28% income'], ['barracks', 'Barracks', 'better troops'], ['walls', 'Walls', 'defence in siege']].forEach(([k, n, d]) => { const lv = p.b[k], cost = C.buildCost(sel, k); h += `<div class="row52"><div><b>${n}</b> <span class="lv">${'■'.repeat(lv)}<span style="opacity:.25">${'■'.repeat(3 - lv)}</span></span><br><small>${d}</small></div><span class="sp"></span>${cost == null ? '<small>' + (lv >= 3 ? 'finest' : 'upgrade town') + '</small>' : `<span class="btn52 sm ${S.fac[S.civ].gold < cost ? 'dis' : ''}" data-b="${k}">${cost}</span>`}</div>`; });
            const uc = C.upgradeCost(sel); h += `<div class="row52"><div><b>Settlement</b><br><small>more income, bigger buildings</small></div><span class="sp"></span>${uc == null ? '<small>greatest</small>' : `<span class="btn52 sm ${S.fac[S.civ].gold < uc ? 'dis' : ''}" data-u="1">${uc}</span>`}</div>`;
            h += `<h3>Raise a division</h3>`;
            C.roster(S.civ, S.year, p.b.barracks).forEach(t => { const c = C.price(t); h += `<div class="row52 hit ${S.fac[S.civ].gold < c ? 'mv' : ''}" data-r="${t}">${unitIcon(t)}<div><b>${esc(window.CAMPUNAME61 ? CAMPUNAME61(t, S.civ) : uname(t))}</b><br><small>${C.fullMen(t)} men</small></div><span class="sp"></span><b style="color:#ffe08a">${c}</b></div>`; });
            h += `<small>Barracks ${window.CAMPTIERTEXT61 ? CAMPTIERTEXT61(p.b.barracks) : 'level ' + p.b.barracks} (the best barracks in your realm sets your army's grade).</small>`;
        } else if (a) { h += `<h3>Garrison</h3>`; a.sq.slice(0, 10).forEach(q => { h += `<div class="row52">${unitIcon(q.t)}<div>${esc(window.CAMPUNAME61 ? CAMPUNAME61(q.t, a.civ) : uname(q.t))}<br><small>${C.men(q)} men</small></div><span class="sp"></span><span class="lv">${stars(q.xp || 0)}</span></div>`; }); if (a.sq.length > 10) h += `<small>…and ${a.sq.length - 10} more</small>`; }
        el.innerHTML = h;
        el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const r2 = C.build(S.civ, sel, b.dataset.b); if (r2 !== 'ok') toast(r2); refresh(); });
        const u = el.querySelector('[data-u]'); if (u) u.onclick = () => { const r2 = C.upgrade(S.civ, sel); if (r2 !== 'ok') toast(r2); refresh(); };
        el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const r2 = C.recruit(S.civ, sel, b.dataset.r); if (r2 !== 'ok') toast(r2); refresh(); });
    }
    function drawRight() {
        const el = $('#pr52'); const p = sel && S.prov[sel]; if (!p || !p.army || p.army.civ !== S.civ) { el.style.display = 'none'; return; } el.style.display = 'block';
        const a = p.army; let h = `<h2>Your army</h2><small>${a.sq.length} divisions · ${C.menOf(a.sq)} men · upkeep ${a.sq.reduce((s, q) => s + Math.round(C.price(q.t) * 0.03), 0)}/turn</small><h3>Divisions</h3>`;
        a.sq.forEach(q => { const on = armySel.has(q.id); h += `<div class="row52 hit ${on ? 'sel' : ''} ${q.mv ? 'mv' : ''}" data-q="${q.id}">${unitIcon(q.t)}<div>${esc(uname(q.t))}<br><small>${C.men(q)}/${C.fullMen(q.t)} men${q.mv ? ' · marched' : ''}</small></div><span class="sp"></span><span class="lv">${stars(q.xp || 0)}</span></div>`; });
        h += `<div style="margin:8px 0"><span class="btn52 sm" id="a-all">All ready</span> <span class="btn52 sm" id="a-none">None</span> <span class="btn52 sm" id="a-dis">Disband</span></div><h3>March to</h3>`;
        C.adj(sel).forEach(n => { const q = S.prov[n], ow = q.owner, rel = ow ? C.relation(S.civ, ow) : 'war', r = C.BYID[n]; let tag, cls = ''; if (ow === S.civ) { tag = 'your land'; } else if (rel === 'war') { const ids = [...armySel].filter(i => a.sq.some(x => x.id === i && !x.mv)); const e = ids.length ? C.engagement(S.civ, sel, n, ids) : null; const od = e && q.army ? Math.round(C.estimate(e).odds * 100) : e ? 100 : null; tag = (q.army ? '⚔ attack' : 'walk in') + (od != null ? ` · ${od}%` : ''); cls = 'color:#ff9a80'; } else { tag = 'peace · declare war'; cls = 'color:#c9b27a'; }
            h += `<div class="row52 hit" data-m="${n}"><div><b>${esc(r.name)}</b><br><small style="${cls}">${esc(nm(ow))} — ${tag}</small></div><span class="sp"></span><span class="btn52 sm">Go</span></div>`; });
        el.innerHTML = h;
        el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const i = +b.dataset.q; armySel.has(i) ? armySel.delete(i) : armySel.add(i); drawRight(); });
        $('#a-all').onclick = () => { armySel = new Set(a.sq.filter(q => !q.mv).map(q => q.id)); drawRight(); }; $('#a-none').onclick = () => { armySel.clear(); drawRight(); };
        $('#a-dis').onclick = () => { if (!armySel.size) return; if (confirm('Disband the chosen divisions?')) { [...armySel].forEach(i => C.disband(sel, i)); armySel.clear(); refresh(); } };
        el.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => tryMove(sel, b.dataset.m); b.onmouseenter = () => drawHi(b.dataset.m, S.prov[b.dataset.m].owner === S.civ ? 'ok' : 'go'); b.onmouseleave = () => drawHi(null); });
    }
    function select(pid) { sel = pid; armySel = new Set(); if (pid && S.prov[pid].army && S.prov[pid].army.civ === S.civ) S.prov[pid].army.sq.forEach(q => { if (!q.mv) armySel.add(q.id); }); drawHi(null); refresh(); setHint(); }
    function refresh() { if (!S) return; drawTop(); drawOverlay(); drawLeft(); drawRight(); }

    // ------------------------------------------------------------------ moving, battles
    function tryMove(from, to) {
        const ids = [...armySel].filter(i => S.prov[from].army && S.prov[from].army.sq.some(q => q.id === i && !q.mv)); if (!ids.length) { toast('Choose divisions that have not marched yet.'); return; }
        if (!C.adj(from).includes(to)) { toast('That province is not next to this one.'); return; }
        const ow = S.prov[to].owner;
        if (ow && ow !== S.civ && C.relation(S.civ, ow) === 'peace') { const bx = modal(`<h1>Break the peace?</h1><p>You are at peace with <b>${esc(nm(ow))}</b>. To march into ${esc(C.BYID[to].name)} you must declare war.</p><div style="margin-top:14px"><span class="btn52 red" id="m-yes">Declare war</span> <span class="btn52" id="m-no">Not now</span></div>`); $('#m-yes').onclick = () => { C.declareWar(S.civ, ow); closeModal(); tryMove(from, to); }; $('#m-no').onclick = closeModal; return; }
        const r = C.order(S.civ, from, to, ids);
        if (r === 'moved') { select(to); toast('Army marches to ' + C.BYID[to].name + '.'); }
        else if (r === 'battle') battleModal(C.engagement(S.civ, from, to, ids), false);
        else toast(r === 'peace' ? 'You are at peace.' : r);
    }
    function battleModal(e, defending, after) {
        const est = C.estimate(e), pct = Math.round(est.odds * 100), a = e.att.civ, d = e.def.civ, pr = C.BYID[e.id];
        const side = (civ, sq, extra) => `<div class="side"><div class="fl">${civ === 'rebels' ? rebelFlag() : cflag(civ) || ''}</div><b style="font-size:19px">${esc(nm(civ))}</b><br><small>${sq.length} divisions · ${C.menOf(sq)} men</small><br><small>${extra}</small></div>`;
        const sg = e.siege ? `A walled place: the defenders have ${e.walls ? 'walls (level ' + e.walls + ')' : 'a town centre'} and towers.` : 'An open field.';
        modal(`<h1>${defending ? 'You are attacked!' : 'To battle!'}</h1><p>${esc(pr.name)} — ${sg}</p><div class="vs52">${side(a, e.att.sq, defending ? 'attacking' : 'your army')}<div class="mid">⚔</div>${side(d, e.def.sq, defending ? 'your garrison' : 'defending')}</div>
<p>Your chances in a fight: <b>${defending ? 100 - pct : pct}%</b></p><div class="bar52"><i style="width:${defending ? 100 - pct : pct}%"></i></div>
<div style="margin-top:16px"><span class="btn52 red" id="m-fight">Fight the battle</span> <span class="btn52" id="m-auto">Auto-resolve</span>${defending ? '' : ' <span class="btn52" id="m-cancel">Call off</span>'}</div>`);
        $('#m-fight').onclick = () => { closeModal(); C.startRealBattle(e, !!defending); };
        $('#m-auto').onclick = () => { closeModal(); const res = C.autoResolve(e), rep = C.finishBattle(e, res); S.pending = null; C.save(); report(rep, e, () => { if (S.queue) resumeTurn(); else refresh(); }); };
        const cn = $('#m-cancel'); if (cn) cn.onclick = closeModal;
    }
    function report(rep, e, then) {
        const mine = rep.att.civ === S.civ || rep.def.civ === S.civ, won = (rep.att.civ === S.civ && rep.win === 'att') || (rep.def.civ === S.civ && rep.win === 'def');
        const ln = (x) => `${esc(nm(x.civ))}: ${x.before} → <b>${x.after}</b> men`;
        modal(`<h1>${mine ? (won ? 'Victory!' : 'Defeat') : 'Battle'}</h1><p>${esc(C.BYID[rep.prov].name)}</p><p>${ln(rep.att)}<br>${ln(rep.def)}</p>${rep.lines.map(l => '<p>' + esc(l) + '</p>').join('')}<div style="margin-top:14px"><span class="btn52 red" id="m-ok">Continue</span></div>`);
        $('#m-ok').onclick = () => { closeModal(); refresh(); if (S.over) overScreen(); else if (then) then(); };
    }
    C.showReport = (rep, e) => report(rep, e, () => { if (S.queue) resumeTurn(); else refresh(); });

    function endTurn() {
        if (!S || S.over) return; const idle = C.owned(S.civ).filter(i => S.prov[i].army && S.prov[i].army.civ === S.civ && S.prov[i].army.sq.some(q => !q.mv)).length;
        const go = () => { closeModal(); sel = null; armySel.clear(); refresh(); setTimeout(() => resumeTurn(true), 30); };
        if (idle > 0 && !endTurn.warned) { endTurn.warned = 1; toast(`${idle} province${idle > 1 ? 's have' : ' has'} an army that has not moved. Press End Turn again to go on.`); setTimeout(() => endTurn.warned = 0, 4000); return; }
        endTurn.warned = 0; go();
    }
    function resumeTurn(fresh) {
        const r = fresh ? C.endTurn() : C.continueTurn();
        if (r.over) { overScreen(); return; }
        if (r.battle) { sel = null; refresh(); centerOn(r.battle.id); battleModal(r.battle, true); return; }
        refresh(); if (S.over) { overScreen(); return; }
        const important = S.news.filter(n => n.length).slice(-16);
        const bx = modal(`<h1>Year ${S.year}</h1><p>News of the realm</p><div class="news52">${important.length ? important.map(n => '<div>' + esc(n) + '</div>').join('') : '<div>A quiet season.</div>'}</div><div style="margin-top:10px"><span class="btn52 red" id="m-ok">On with the game</span></div>`);
        $('#m-ok').onclick = closeModal;
    }
    C.resume = resumeTurn;

    function overScreen() {
        const win = S.over === 'win';
        modal(`<h1>${win ? 'THE REALM IS YOURS' : 'YOUR REALM HAS FALLEN'}</h1><p>${win ? `${esc(nm(S.civ))} now rules ${C.owned(S.civ).length} provinces in the year ${S.year}.` : `${esc(nm(S.civ))} has lost its last province in the year ${S.year}.`}</p><div style="margin-top:16px"><span class="btn52 red" id="m-end">To the title screen</span></div>`);
        $('#m-end').onclick = () => { C.clear(); location.reload(); };
    }
    function diplomacy() {
        const rows = Object.keys(S.fac).filter(c => c !== S.civ && S.fac[c].alive).map(c => ({ c, n: C.owned(c).length, pw: C.power(c), rel: C.relation(S.civ, c), near: C.owned(S.civ).some(i => C.adj(i).some(j => S.prov[j].owner === c)) })).sort((a, b) => (b.near - a.near) || b.n - a.n);
        const my = C.power(S.civ);
        modal(`<h1>Diplomacy</h1><div class="news52" style="max-height:58vh">${rows.map(r => `<div style="display:flex;align-items:center;gap:10px"><div class="fl" style="width:50px;height:34px">${cflag(r.c) || ''}</div><div style="flex:1"><b>${esc(nm(r.c))}</b>${r.near ? ' <small>(neighbour)</small>' : ''}<br><small>${r.n} provinces · ${r.pw > my * 1.3 ? 'stronger than you' : r.pw < my * .75 ? 'weaker than you' : 'about your strength'}</small></div><span style="color:${r.rel === 'war' ? '#ff9a80' : '#a8e0a8'}">${r.rel === 'war' ? 'at war' : 'at peace'}</span>${r.rel === 'war' ? `<span class="btn52 sm" data-p="${r.c}">Offer peace</span>` : `<span class="btn52 sm" data-w="${r.c}">Declare war</span>`}</div>`).join('')}</div><div style="margin-top:10px"><span class="btn52" id="m-ok">Close</span></div>`, true);
        md.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const r = C.offerPeace(S.civ, b.dataset.p); toast(r === 'ok' ? 'Peace is made.' : r === 'refused' ? 'They refuse.' : r); diplomacy(); refresh(); });
        md.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { C.declareWar(S.civ, b.dataset.w); diplomacy(); refresh(); });
        $('#m-ok').onclick = closeModal;
    }
    function realms() {
        const rows = Object.keys(S.fac).filter(c => S.fac[c].alive).map(c => ({ c, n: C.owned(c).length, g: Math.round(S.fac[c].gold), pw: Math.round(C.power(c) / 100) })).sort((a, b) => b.n - a.n);
        modal(`<h1>The Realms</h1><p>First to hold ${S.goal} provinces wins.</p><div class="news52" style="max-height:58vh">${rows.map(r => `<div style="display:flex;align-items:center;gap:10px;${r.c === S.civ ? 'background:rgba(201,154,59,.2)' : ''}"><div class="fl" style="width:46px;height:32px">${cflag(r.c) || ''}</div><b style="flex:1">${esc(nm(r.c))}</b><span>${r.n} provinces</span><span style="width:110px;text-align:right"><small>strength ${r.pw}</small></span></div>`).join('')}</div><div style="margin-top:10px"><span class="btn52" id="m-ok">Close</span></div>`, true);
        $('#m-ok').onclick = closeModal;
    }
    function menu() {
        modal(`<h1>Campaign</h1><div style="display:flex;flex-direction:column;gap:12px;align-items:center;margin-top:12px"><span class="btn52" id="m-go">Back to the map</span><span class="btn52" id="m-save">Save and go to the title screen</span><span class="btn52" id="m-quit" style="border-color:#a8321f">Abandon this campaign</span></div>`);
        $('#m-go').onclick = closeModal; $('#m-save').onclick = () => { C.save(); location.reload(); };
        $('#m-quit').onclick = () => { if (confirm('Abandon the campaign and erase its save?')) { C.clear(); location.reload(); } };
    }

    // ------------------------------------------------------------------ starting a campaign
    function ensureMap(cb) {
        if (painted && paintedCamp === C.camp) { try { fit(); } catch (e) { } cb(); return; } painted = false; const bx = modal('<h1>Unrolling the map…</h1><p>The cartographers are at work.</p>'); root.classList.add('on');
        setTimeout(() => { try { M.setView && M.setView(C.view); cT.getContext('2d').clearRect(0, 0, cT.width, cT.height); cT.getContext('2d').drawImage(M.paint(), 0, 0); painted = true; paintedCamp = C.camp; M.borders = null; try { cH.getContext('2d').clearRect(0, 0, cH.width, cH.height); } catch (e) { } } catch (e) { console.error('map52', e); } try { fit(); } catch (e) { } closeModal(); cb(); }, 60);
    }
    function chooseView() {
        const CF = C.cfg || {}; const civs = [...new Set(C.PR.map(r => r[5]).filter(c => c && (CF.mongolsPlayable || c !== 'mongols')))].sort((a, b) => nm(a).localeCompare(nm(b)));
        let pick = civs.includes(CF.defaultCiv || 'franks') ? (CF.defaultCiv || 'franks') : civs[0], diff = 'normal', goal = 24;
        const draw = () => {
            const own = C.PR.filter(r => r[5] === pick), land = own.map(r => r[1]).join(', ');
            modal(`<h1>The Grand Campaign</h1><p>${CF.intro || 'The year is 1190, the Third Crusade. Choose a realm and conquer the old world, province by province. (The Mongols ride out of the steppe around 1219.)'}</p>
<div class="grid52">${civs.map(c => `<div class="card52 ${c === pick ? 'sel' : ''}" data-c="${c}"><div class="fl">${cflag(c) || ''}</div>${esc(nm(c))}</div>`).join('')}</div>
<p><b style="font-size:20px;color:#f0d78e">${esc(nm(pick))}</b> — ${own.length} province${own.length > 1 ? 's' : ''}: ${esc(land)}</p>
<div style="margin:10px 0;display:flex;gap:18px;justify-content:center;flex-wrap:wrap"><label>Difficulty <select id="s-d"><option value="easy">Easy</option><option value="normal" selected>Normal</option><option value="hard">Hard</option></select></label><label>To win, hold <select id="s-g"><option value="16">16 provinces (short)</option><option value="24" selected>24 provinces</option><option value="34">34 provinces (long)</option></select></label></div>
<div><span class="btn52 red" id="m-start">Begin the campaign</span> <span class="btn52" id="m-back">Back</span></div>`, true);
            md.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { diff = $('#s-d').value; goal = +$('#s-g').value; pick = b.dataset.c; draw(); $('#s-d').value = diff; $('#s-g').value = goal; });
            $('#s-d').value = diff; $('#s-g').value = goal; $('#m-back').onclick = () => { closeModal(); root.classList.remove('on'); };
            $('#m-start').onclick = () => { C.newGame(pick, { diff: $('#s-d').value, goal: +$('#s-g').value }); closeModal(); enterMap(true); };
        };
        draw();
    }
    function enterMap(fresh, back) {
        S = C.state(); try { if (S && !S.over && !C.owned(S.civ).length) { S.over = 'lose'; C.save(); } } catch (x) { } sel = null; armySel.clear(); root.classList.add('on'); ready = true; document.body.classList.add('camp52on');
        fit(); const mine = C.owned(S.civ); let cap = mine[0]; mine.forEach(i => { if (C.BYID[i].tier > C.BYID[cap].tier) cap = i; }); centerOn(cap); refresh(); setHint();
        if (S.pending && !S.queue) { S.pending = null; C.save(); }
        if (back) { report(back.report, back.e, () => { if (S.queue) resumeTurn(false); else refresh(); }); return; }
        if (S.queue) { if (S.pending) { const p = S.pending; battleModal(C.engagement(p.att.civ, p.att.from, p.id, p.att.sq.map(q => q.id)), true); } else setTimeout(() => resumeTurn(false), 50); }
        else if (fresh) { modal(`<h1>${esc(nm(S.civ))}</h1><p>Year ${S.year}. Your people hold ${mine.length} province${mine.length > 1 ? 's' : ''}. Raise divisions in a province, march them against a neighbour and win battles. Take ${S.goal} provinces to win the campaign.</p><p><small>Drag to move the map · wheel to zoom · click a province · right-click a neighbour to march there.</small></p><div style="margin-top:12px"><span class="btn52 red" id="m-ok">To the map</span></div>`); $('#m-ok').onclick = closeModal; }
    }
    window.CAMP52UI = {
        open() { const CS = (C.camps || {}); const ids = Object.keys(CS); if (ids.length < 2) return this.open2(); const bx = modal(`<h1>The Grand Campaign</h1><p>Choose your theatre of war.</p><div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap;margin-top:12px">${ids.map(i => `<div class="card52" data-k="${i}" style="width:250px;padding:14px"><b style="font-size:18px;color:#f0d78e">${CS[i].title}</b><br><small>${CS[i].blurb}</small>${C.hasSaveKey(CS[i].ls) ? '<br><small style="color:#9ad39a">Campaign in progress</small>' : ''}</div>`).join('')}</div><div style="margin-top:14px"><span class="btn52" id="m-back">Back</span></div>`, true); md.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { closeModal(); C.setCamp(b.dataset.k); this.open2(); }); $('#m-back').onclick = () => { closeModal(); root.classList.remove('on'); }; root.classList.add('on'); },
        open2() { ensureMap(() => { if (C.hasSave()) { const bx = modal(`<h1>The Grand Campaign</h1><p>You have a campaign in progress.</p><div style="margin-top:14px;display:flex;gap:10px;justify-content:center"><span class="btn52 red" id="m-cont">Continue</span><span class="btn52" id="m-new">New campaign</span><span class="btn52" id="m-back">Back</span></div>`); $('#m-cont').onclick = () => { closeModal(); C.loadGame(); enterMap(false); }; $('#m-new').onclick = () => { if (confirm('Start over? The old campaign will be erased.')) { C.clear(); closeModal(); chooseView(); } }; $('#m-back').onclick = () => { closeModal(); root.classList.remove('on'); }; } else chooseView(); }); },
        resume() { ensureMap(() => { if (C.loadGame()) { const back = window.CAMP52_BACK ? window.CAMP52_BACK() : null; enterMap(false, back); } else chooseView(); }); }
    };
    // coming back from a real-time battle (the page is reloaded after each one)
    try { if (sessionStorage.getItem('eaw_camp52_open')) { sessionStorage.removeItem('eaw_camp52_open'); const go = () => window.CAMP52UI.resume(); if (document.readyState === 'complete') setTimeout(go, 400); else addEventListener('load', () => setTimeout(go, 400)); } } catch (e) { }

    // ------------------------------------------------------------------ the entry: Campaigns on the title screen
    addEventListener('click', ev => {
        const t = ev.target && ev.target.closest && ev.target.closest('#m29 [data-go="camp"]'); if (!t) return;
        ev.stopImmediatePropagation(); ev.preventDefault();
        const bx = $('#md52'); root.classList.add('on'); modal(`<h1>Campaigns</h1><p>Choose your way to war.</p><div style="display:flex;gap:18px;justify-content:center;flex-wrap:wrap;margin:16px 0"><div class="card52" id="k-grand" style="width:300px;padding:16px"><div style="font:800 24px var(--hf);color:#f0d78e">THE GRAND CAMPAIGN</div><p style="font-size:14px">A strategy map of the old world, 1066 onward. Rule provinces, raise armies, make war and peace — and fight the battles yourself.</p></div><div class="card52" id="k-story" style="width:300px;padding:16px"><div style="font:800 24px var(--hf);color:#f0d78e">STORY CAMPAIGNS</div><p style="font-size:14px">Tales of kings, companies and crusaders: mission after mission.</p></div></div><span class="btn52" id="k-back">Back</span>`);
        $('#k-grand').onclick = () => { closeModal(); window.CAMP52UI.open(); }; $('#k-story').onclick = () => { closeModal(); root.classList.remove('on'); try { window.CAMP33.viewList(); } catch (e) { } }; $('#k-back').onclick = () => { closeModal(); root.classList.remove('on'); };
    }, true);
})();
// the title-screen button now leads to both kinds of campaign
(function () { let n = 0; const iv = setInterval(() => { const b = document.querySelector('#m29 [data-go="camp"] small'); if (b) { b.textContent = 'The Grand Campaign · story campaigns'; clearInterval(iv); } else if (++n > 60) clearInterval(iv); }, 400); })();
