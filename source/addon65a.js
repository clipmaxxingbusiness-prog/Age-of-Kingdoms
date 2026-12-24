// ======================================================================
// Beta 0.5.2 — MOBILE VERSION. Only active on touch phones/tablets (or with ?mobile=1 in the address). Desktop is untouched.
//  - compact layout (the page is laid out 980 px wide and scaled to the phone by the viewport tag set in <head>)
//  - touch controls turned into the normal mouse events, so every other feature of the game works unchanged:
//      tap = select / command, drag = move the map, two fingers = zoom + move, hold then drag = selection box,
//      double-tap a unit = select all of that kind on screen
//  - on-screen buttons: Army, Idle villager, Deselect, Place / Cancel (buildings), Fullscreen
// ======================================================================
(function () {
    'use strict';
    if (!window.MOBILE65) return;
    const B = document.body; B.classList.add('mobile65');
    const css = document.createElement('style'); css.id = 'mob65css';
    css.textContent = `
    html,body{overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
    body.mobile65 #gameCanvas{touch-action:none}
    /* top bar: one slim row */
    body.mobile65 header{flex-wrap:nowrap!important;overflow:hidden;padding:2px 6px!important;gap:5px!important;min-height:0!important}
    body.mobile65 header>*{flex-shrink:0}
    body.mobile65 header .res-pill{padding:1px 6px!important}
    body.mobile65 header button,body.mobile65 header .medieval-btn{padding:2px 7px!important;font-size:10px!important;line-height:1.2!important;white-space:nowrap}
    body.mobile65 header *{font-size:11px}
    body.mobile65 header .res-pill>*:nth-child(n+3){display:none!important}
    body.mobile65 header>div:nth-child(2){gap:6px;--tw-space-x-reverse:0}
    body.mobile65 header svg,body.mobile65 header img{max-height:18px;width:auto}
    body.mobile65 #btn-autoscout,body.mobile65 #btn-autogather,body.mobile65 #btn-help,body.mobile65 #btn-idle-vills,body.mobile65 #btn-audio,body.mobile65 #game-timer,body.mobile65 header .md\\:flex{display:none!important}
    /* bottom bar: short */
    body.mobile65 footer{height:98px!important;padding:3px 6px!important;gap:5px!important;display:grid!important;grid-template-columns:3fr 7fr 94px!important}
    body.mobile65 footer>div{grid-column:auto!important;min-width:0}
    body.mobile65 footer>div{padding:4px 6px!important}
    body.mobile65 footer #empty-selection p:last-child,body.mobile65 footer #empty-selection span{display:none}
    body.mobile65 #sel-icon{width:30px!important;height:30px!important;font-size:16px!important}
    body.mobile65 #sel-name{font-size:12px!important}
    body.mobile65 #sel-stats{display:none!important}
    body.mobile65 #command-grid{display:flex!important;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;gap:4px;align-items:stretch;-webkit-overflow-scrolling:touch}
    body.mobile65 #command-grid>*{flex:0 0 auto;min-width:54px;max-width:84px;font-size:9px!important;padding:2px 3px!important}
    body.mobile65 #command-grid img,body.mobile65 #command-grid canvas{max-height:34px;width:auto}
    body.mobile65 #command-title{font-size:10px!important}
    body.mobile65 #queue-panel{min-height:18px!important;margin-top:2px!important;padding-top:2px!important}
    body.mobile65 #multi-grid{grid-template-columns:repeat(8,minmax(0,1fr))!important}
    /* things that cover the map */
    body.mobile65 #res-strip22{display:none!important}
    body.mobile65 #score48{transform:scale(.62);transform-origin:top right;top:4px!important}
    body.mobile65 #flag54{transform:scale(.5);transform-origin:bottom right}
    body.mobile65 #toast-container{top:6px!important}
    /* floating buttons */
    #mob65{position:absolute;inset:0;pointer-events:none;z-index:15}
    #mob65 .mb{pointer-events:auto;position:absolute;min-width:46px;height:40px;padding:0 10px;border-radius:10px;border:2px solid #b98a3a;background:linear-gradient(#3a2713,#1d130a);color:#f2d68a;font:700 13px Georgia,serif;display:flex;align-items:center;justify-content:center;gap:5px;box-shadow:0 2px 8px #000a;opacity:.93}
    #mob65 .mb:active{transform:scale(.94);background:#5a3c1c}
    #mob65 .mb.hide{display:none}
    #mob65 #mb-army{left:8px;bottom:104px}
    #mob65 #mb-idle{left:8px;bottom:56px}
    #mob65 #mb-desel{left:8px;bottom:8px}
    #mob65 #mb-zin{right:8px;top:50%;margin-top:-44px;min-width:40px;height:36px}
    #mob65 #mb-zout{right:8px;top:50%;margin-top:2px;min-width:40px;height:36px}
    #mob65 #mb-fs{left:8px;top:8px;min-width:40px;height:34px}
    #mob65 #mb-ok{left:50%;bottom:10px;transform:translateX(-120%);height:46px;min-width:110px;background:linear-gradient(#2f6a2f,#16360f);border-color:#7fd07f;color:#e8ffe8;font-size:15px}
    #mob65 #mb-no{left:50%;bottom:10px;transform:translateX(20%);height:46px;min-width:110px;background:linear-gradient(#7a2a1f,#3a100b);border-color:#e08a7a;color:#ffe8e4;font-size:15px}
    #mob65 .tapfx{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:3px solid #ffe08a;pointer-events:none;animation:tfx65 .45s ease-out forwards}
    @keyframes tfx65{from{transform:scale(.4);opacity:1}to{transform:scale(1.6);opacity:0}}
    #rot65{display:none;position:fixed;left:0;right:0;top:0;z-index:2147483000;background:#2b1c10;color:#f2d68a;font:600 14px Georgia,serif;text-align:center;padding:8px 36px 8px 10px;border-bottom:2px solid #b98a3a}
    #rot65 b{position:absolute;right:10px;top:6px;font-size:18px;cursor:pointer}
    @media (orientation:portrait){#rot65.on{display:block}}
    `;
    document.head.appendChild(css);

    // ---------------------------------------------------------------- helpers
    const cv = document.getElementById('gameCanvas'); if (!cv) return;
    const ctr = document.createElement('div'); ctr.id = 'mob65';
    ctr.innerHTML = '<div class="mb" id="mb-army" title="Select all soldiers">⚔ Army</div><div class="mb" id="mb-idle" title="Idle villager">🧑‍🌾 Idle</div><div class="mb" id="mb-desel" title="Deselect">✕ Clear</div>' +
        '<div class="mb" id="mb-zin">＋</div><div class="mb" id="mb-zout">－</div><div class="mb" id="mb-fs" title="Fullscreen">⛶</div><div class="mb hide" id="mb-ok">✓ Build</div><div class="mb hide" id="mb-no">✕ Cancel</div>';
    const main = cv.parentElement; main.appendChild(ctr);
    const rot = document.createElement('div'); rot.id = 'rot65'; rot.innerHTML = 'Turn your phone sideways for the best view <b>×</b>'; document.body.appendChild(rot);
    rot.querySelector('b').onclick = () => rot.classList.remove('on'); setTimeout(() => rot.classList.add('on'), 1500);
    const $ = id => document.getElementById(id);
    const mine = u => u && u.owner === 'player';
    const placing = () => { try { return !!buildPlacementType; } catch (e) { return false; } };
    function mev(type, x, y, btn) {
        cv.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y, button: btn || 0, buttons: type === 'mouseup' ? 0 : (btn === 2 ? 2 : 1), bubbles: true, cancelable: true, view: window }));
    }
    function fx(x, y) {
        const r = main.getBoundingClientRect(), d = document.createElement('div'); d.className = 'tapfx'; d.style.left = (x - r.left) + 'px'; d.style.top = (y - r.top) + 'px'; ctr.appendChild(d); setTimeout(() => d.remove(), 500);
    }
    // layout px (what the game uses) -> the page may be scaled by the viewport tag; clientX/Y are already in layout px, so nothing to convert
    const world = (x, y) => { const r = cv.getBoundingClientRect(); return { x: (x - r.left) / cameraZoom + camera.x, y: (y - r.top) / cameraZoom + camera.y }; };
    const ZMIN = () => (window.S22 && S22.zoomMin) || 0.5, ZMAX = () => (window.S22 && S22.zoomMax) || 2.5;
    function setZoom(z, ax, ay) {
        const r = cv.getBoundingClientRect(), w = world(ax, ay); cameraZoom = Math.max(ZMIN(), Math.min(ZMAX(), z));
        camera.x = w.x - (ax - r.left) / cameraZoom; camera.y = w.y - (ay - r.top) / cameraZoom; clampCamera();
    }

    // ---------------------------------------------------------------- tap logic
    let lastTap = { t: 0, x: 0, y: 0 };
    function ownAt(wx, wy) {
        const u = units.find(q => mine(q) && Math.hypot(q.x - wx, q.y - wy) <= q.radius + 14);
        if (u) return { u };
        const b = buildings.find(q => mine(q) && Math.abs(wx - q.x) <= q.size / 2 && Math.abs(wy - q.y) <= q.size / 2);
        return b ? { b } : null;
    }
    function tap(x, y) {
        const w = world(x, y), own = ownAt(w.x, w.y), sel = (typeof selectedEntities !== 'undefined' ? selectedEntities : []);
        const myUnits = sel.filter(s => s.entityType === 'unit' && mine(s));
        const now = performance.now();
        if (own && own.u && now - lastTap.t < 320 && Math.hypot(x - lastTap.x, y - lastTap.y) < 30) {            // double tap: every unit of that kind on screen
            const r = cv.getBoundingClientRect(), x0 = camera.x, y0 = camera.y, x1 = camera.x + r.width / cameraZoom, y1 = camera.y + r.height / cameraZoom;
            selectedEntities = units.filter(q => mine(q) && q.type === own.u.type && q.x >= x0 && q.x <= x1 && q.y >= y0 && q.y <= y1);
            try { updateSelectionUI(); } catch (e) { } lastTap.t = 0; fx(x, y); return;
        }
        lastTap = { t: now, x, y };
        let cmd = myUnits.length > 0 && !own;
        if (own && own.b && myUnits.length > 0 && (!own.b.built || own.b.hp < own.b.maxHp) && myUnits.some(q => UNIT_DEFS[q.type].canBuild)) cmd = true;     // repair / help build
        if (window.FIRE65 && FIRE65.armed) cmd = false;       // aiming artillery: a tap is the target
        fx(x, y);
        if (cmd) { mev('mousedown', x, y, 2); mev('mouseup', x, y, 2); }
        else { mev('mousedown', x, y, 0); mev('mouseup', x, y, 0); }
    }

    // ---------------------------------------------------------------- touch gestures
    let T = null, P = null, ghost = null;
    const dist = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    cv.addEventListener('touchstart', e => {
        e.preventDefault(); try { SoundEngine.unlock(); } catch (er) { }
        if (e.touches.length === 1) {
            const t = e.touches[0];
            T = { x0: t.clientX, y0: t.clientY, x: t.clientX, y: t.clientY, mode: 'wait', t0: performance.now() };
            T.lp = setTimeout(() => { if (T && T.mode === 'wait' && !placing()) { T.mode = 'box'; try { navigator.vibrate && navigator.vibrate(15); } catch (er) { } mev('mousedown', T.x0, T.y0, 0); } }, 380);
        } else if (e.touches.length >= 2) {
            if (T) { clearTimeout(T.lp); if (T.mode === 'box') { try { isDraggingSelect = false; } catch (er) { } } T = null; }
            const a = e.touches[0], b = e.touches[1], mx = (a.clientX + b.clientX) / 2, my = (a.clientY + b.clientY) / 2;
            P = { d0: dist(a, b) || 1, z0: cameraZoom, w: world(mx, my) };
        }
    }, { passive: false });
    cv.addEventListener('touchmove', e => {
        e.preventDefault();
        if (P && e.touches.length >= 2) {
            const a = e.touches[0], b = e.touches[1], mx = (a.clientX + b.clientX) / 2, my = (a.clientY + b.clientY) / 2, r = cv.getBoundingClientRect();
            cameraZoom = Math.max(ZMIN(), Math.min(ZMAX(), P.z0 * dist(a, b) / P.d0));
            camera.x = P.w.x - (mx - r.left) / cameraZoom; camera.y = P.w.y - (my - r.top) / cameraZoom; clampCamera(); return;
        }
        if (!T || e.touches.length !== 1) return;
        const t = e.touches[0], dx = t.clientX - T.x, dy = t.clientY - T.y; T.x = t.clientX; T.y = t.clientY;
        if (T.mode === 'wait' && Math.hypot(t.clientX - T.x0, t.clientY - T.y0) > 10) { clearTimeout(T.lp); T.mode = placing() ? 'ghost' : 'pan'; }
        if (T.mode === 'pan') { camera.x -= dx / cameraZoom; camera.y -= dy / cameraZoom; clampCamera(); }
        else if (T.mode === 'ghost') { mev('mousemove', T.x, T.y, 0); ghost = { x: T.x, y: T.y }; }
        else if (T.mode === 'box') mev('mousemove', T.x, T.y, 0);
    }, { passive: false });
    function end(e) {
        e.preventDefault();
        if (e.touches.length < 2) P = null;
        if (!T || e.touches.length > 0) { if (e.touches.length === 0) T = null; return; }
        clearTimeout(T.lp); const m = T.mode, x = T.x, y = T.y; T = null;
        if (m === 'wait') { if (placing()) { mev('mousemove', x, y, 0); ghost = { x, y }; fx(x, y); } else tap(x, y); }
        else if (m === 'box') mev('mouseup', x, y, 0);
    }
    cv.addEventListener('touchend', end, { passive: false });
    cv.addEventListener('touchcancel', e => { if (T) { clearTimeout(T.lp); if (T.mode === 'box') { try { isDraggingSelect = false; } catch (er) { } } T = null; } P = null; }, { passive: false });
    ['gesturestart', 'gesturechange'].forEach(n => document.addEventListener(n, e => e.preventDefault()));
    document.addEventListener('dblclick', e => e.preventDefault());

    // ---------------------------------------------------------------- minimap: tap or drag to jump (the game only listens to the mouse)
    const mm = document.getElementById('minimapCanvas');
    if (mm) {
        const jump = t => { const r = mm.getBoundingClientRect(); const fx_ = (t.clientX - r.left) / r.width, fy_ = (t.clientY - r.top) / r.height; try { centerCameraOn(fx_ * MAP_WIDTH, fy_ * MAP_HEIGHT); } catch (er) { mev('mousedown', t.clientX, t.clientY, 0); } };
        mm.addEventListener('touchstart', e => { e.preventDefault(); jump(e.touches[0]); }, { passive: false });
        mm.addEventListener('touchmove', e => { e.preventDefault(); jump(e.touches[0]); }, { passive: false });
    }

    // ---------------------------------------------------------------- buttons
    const press = (id, fn) => { const el = $(id); const h = e => { e.preventDefault(); e.stopPropagation(); try { fn(e); } catch (er) { console.warn('mob65', er); } }; el.addEventListener('touchstart', h, { passive: false }); el.addEventListener('click', e => { if (e.pointerType !== 'touch') h(e); }); };
    const centre = () => { const r = cv.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    press('mb-army', () => {
        selectedEntities = units.filter(u => mine(u) && !(UNIT_DEFS[u.type].canGather || UNIT_DEFS[u.type].isPriest));
        if (!selectedEntities.length) selectedEntities = units.filter(u => mine(u) && !UNIT_DEFS[u.type].canGather);
        updateSelectionUI();
    });
    press('mb-idle', () => { const b = $('btn-idle-vills'); if (b) b.click(); });
    press('mb-desel', () => { selectedEntities = []; updateSelectionUI(); });
    press('mb-zin', () => { const c = centre(); setZoom(cameraZoom * 1.25, c.x, c.y); });
    press('mb-zout', () => { const c = centre(); setZoom(cameraZoom / 1.25, c.x, c.y); });
    press('mb-ok', () => { const g = ghost || centre(); mev('mousemove', g.x, g.y, 0); mev('mousedown', g.x, g.y, 0); mev('mouseup', g.x, g.y, 0); });
    press('mb-no', () => { const b = $('btn-cancel-build'); if (b) b.click(); else { try { cancelBuildPlacement(); } catch (er) { } } });
    const fs = $('mb-fs');
    if (!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)) fs.classList.add('hide');
    press('mb-fs', () => {
        const d = document, el = d.documentElement;
        if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
        const r = (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
        Promise.resolve(r).then(() => { try { screen.orientation.lock('landscape'); } catch (er) { } }).catch(() => { });
    });
    // show the build buttons only while placing; hide the army/idle buttons outside a match
    let wasPlacing = false, ran = false;
    setInterval(() => {
        const pl = placing(), run = (typeof gameStarted !== 'undefined' && gameStarted);
        if (run && !ran) { ran = true; setTimeout(() => { try { resizeCanvas(); } catch (e) { } }, 300); } if (!run) ran = false;
        if (pl !== wasPlacing) { wasPlacing = pl; if (!pl) ghost = null; }
        $('mb-ok').classList.toggle('hide', !pl); $('mb-no').classList.toggle('hide', !pl);
        ctr.style.display = run ? 'block' : 'none';
        const mmenu = document.getElementById('main-menu-overlay'); if (mmenu && mmenu.style.display !== 'none' && getComputedStyle(mmenu).display !== 'none') ctr.style.display = 'none';
    }, 200);
    window.addEventListener('resize', () => { try { resizeCanvas(); } catch (e) { } });
})();
