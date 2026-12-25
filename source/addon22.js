// ======================================================================
// v22.0 — SMARTER RAID AI, SETTINGS MENU, HOTKEYS, AUTO SCOUT, AUTO GATHER,
//         resource bar with villager counts (classic / alternate)
// ======================================================================

// ------------------------------------------------------------ settings storage
const DEF22 = {
    kbScroll: 1, edgeScroll: true, edgeSpeed: 1, edgeMargin: 8,
    zoomOn: true, zoomStep: 0.1, zoomInvert: false, zoomMin: 0.6, zoomMax: 1.8,
    dblSelect: true, dblCenter: false, keepPlacing: false,
    resStyle: 'classic', speed: 1, showFps: false, pauseMenu: true, agNew: true,
    pixel: false, light: true, gridPlace: true, res: 'auto'
};
const HKDEF22 = {
    idleVill: '.', idleMil: ',', allMil: 'm', selTC: 'h', stop: 'x',
    autoScout: 'z', autoGather: 'c', pause: 'F3', speedUp: '=', speedDown: '-', settings: 'F10'
};
const HKNAME22 = {
    idleVill: 'Next idle villager', idleMil: 'Select idle soldiers', allMil: 'Select all soldiers', selTC: 'Select Town Center',
    stop: 'Stop / halt selected units', autoScout: 'Auto Scout on/off', autoGather: 'Auto Gather on/off',
    pause: 'Pause the game', speedUp: 'Game speed up', speedDown: 'Game speed down', settings: 'Open settings'
};
const S22 = Object.assign({}, DEF22), HK22 = Object.assign({}, HKDEF22);
try {
    const j = JSON.parse(localStorage.getItem('aok22') || 'null');
    if (j) { Object.assign(S22, j.s || {}); Object.assign(HK22, j.h || {}); }
} catch (e) { }
function save22() { try { localStorage.setItem('aok22', JSON.stringify({ s: S22, h: HK22 })); } catch (e) { } }
const isTyping22 = e => !!(e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName));
const keyName22 = k => !k ? '—' : (k === ' ' ? 'Space' : (k.length === 1 ? k.toUpperCase() : k));
const normKey22 = e => e.key.length === 1 ? e.key.toLowerCase() : e.key;
let paused22 = false;
const settingsEl22 = () => document.getElementById('settings-modal');
const settingsOpen22 = () => { const m = settingsEl22(); return !!m && !m.classList.contains('hidden'); };

// ------------------------------------------------------------ camera, pause, game speed (one wrapper around the simulation)
let ex22 = 0, ey22 = 0;
window.addEventListener('mousemove', e => {
    const m = S22.edgeMargin;
    ex22 = e.clientX <= m ? -1 : (e.clientX >= innerWidth - m ? 1 : 0);
    ey22 = e.clientY <= m ? -1 : (e.clientY >= innerHeight - m ? 1 : 0);
});
document.addEventListener('mouseleave', () => { ex22 = ey22 = 0; });
window.addEventListener('blur', () => { ex22 = ey22 = 0; });
function panCamera22(dt) {
    const k = keysPressed, z = 1 / Math.max(0.5, cameraZoom);
    const sp = 560 * z * dt * S22.kbScroll * (k['shift'] ? 2 : 1);
    if (k['w'] || k['keyw'] || k['arrowup']) camera.y -= sp;
    if (k['s'] || k['keys'] || k['arrowdown']) camera.y += sp;
    if (k['a'] || k['keya'] || k['arrowleft']) camera.x -= sp;
    if (k['d'] || k['keyd'] || k['arrowright']) camera.x += sp;
    if (S22.edgeScroll && (ex22 || ey22) && !isDraggingSelect && !settingsOpen22()) {
        const s = 520 * z * dt * S22.edgeSpeed;
        camera.x += ex22 * s; camera.y += ey22 * s;
    }
    clampCamera();
}
const _us22 = updateSimulation;
updateSimulation = function (dt) {
    if (!gameStarted || gameOver) { _us22(dt); return; }
    panCamera22(dt);
    edgeVX = edgeVY = 0;
    const halted = paused22 || (S22.pauseMenu && settingsOpen22());
    const pw = document.getElementById('pause22'); if (pw) pw.style.display = paused22 ? 'flex' : 'none';
    if (halted) return;
    // the original code also scrolls the camera from the keyboard; we already did that, so hide the keys from it
    const held = []; for (const key in keysPressed) if (keysPressed[key]) { held.push(key); keysPressed[key] = false; }
    try {
        let rem = S22.speed;
        while (rem > 0.001) { const f = Math.min(1, rem); _us22(dt * f); rem -= f; }
    } finally { held.forEach(key => { keysPressed[key] = true; }); }
    tick22(dt * S22.speed);
};

// ------------------------------------------------------------ hotkeys
function togglePause22() {
    if (!gameStarted || gameOver) return;
    paused22 = !paused22;
    const pw = document.getElementById('pause22'); if (pw) pw.style.display = paused22 ? 'flex' : 'none';
}
function setSpeed22(v) {
    const L = [0.5, 0.75, 1, 1.5, 2, 3], i = L.indexOf(S22.speed), cur = i < 0 ? 2 : i;
    S22.speed = L[Math.max(0, Math.min(L.length - 1, typeof v === 'number' ? v : cur))]; save22();
    try { showToast('Game speed ×' + S22.speed, 'amber'); } catch (e) { }
}
function selectIdleMil22() {
    const mil = units.filter(u => u.owner === 'player' && u.type !== 'villager' && !UNIT_DEFS[u.type].canGather && u.state === 'idle');
    if (!mil.length) { showToast('No idle soldiers', 'amber'); return; }
    selectedEntities = mil; centerCameraOn(mil[0].x, mil[0].y); updateSelectionUI(); SoundEngine.playSFX('select_unit');
}
function selectAllMil22() {
    const mil = units.filter(u => u.owner === 'player' && u.type !== 'villager' && !UNIT_DEFS[u.type].canGather);
    if (!mil.length) { showToast('You have no soldiers yet', 'amber'); return; }
    selectedEntities = mil; updateSelectionUI(); SoundEngine.playSFX('select_unit');
}
function selectTC22() {
    const tc = buildings.find(b => b.owner === 'player' && b.type === 'town_center');
    if (tc) { selectedEntities = [tc]; updateSelectionUI(); centerCameraOn(tc.x, tc.y); }
}
function stopSelected22() {
    selectedEntities.filter(u => u.entityType === 'unit' && u.owner === 'player').forEach(u => { u.state = 'idle'; u.targetPos = null; u.targetEntityId = null; u.noAuto22 = true; });
    SoundEngine.playSFX('ui');
}
const ACT22 = {
    idleVill: () => document.getElementById('btn-idle-vills')?.click(), idleMil: selectIdleMil22, allMil: selectAllMil22, selTC: selectTC22, stop: stopSelected22,
    autoScout: () => setAutoScout22(!sc22.on), autoGather: () => setAutoGather22(!ag22.on), pause: togglePause22,
    speedUp: () => { const L = [0.5, 0.75, 1, 1.5, 2, 3]; setSpeed22(Math.min(L.length - 1, L.indexOf(S22.speed) + 1)); },
    speedDown: () => { const L = [0.5, 0.75, 1, 1.5, 2, 3]; setSpeed22(Math.max(0, L.indexOf(S22.speed) - 1)); },
    settings: () => toggleSettings22()
};
let recording22 = null;
const RESERVED22 = new Set(['w', 'a', 's', 'd', 'p', 'g', ' ', 'Escape', 'Shift', 'Control', 'Alt', 'Meta', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Delete', 'Enter', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0']);
window.addEventListener('keydown', e => {
    if (!recording22) return;
    e.preventDefault(); e.stopPropagation();
    if (['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
    const act = recording22, msg = document.getElementById('s22-hkmsg'); recording22 = null;
    if (e.key === 'Escape') { refreshHotkeys22(); if (msg) msg.textContent = ''; return; }
    if (e.key === 'Backspace') { HK22[act] = ''; save22(); refreshHotkeys22(); if (msg) msg.textContent = HKNAME22[act] + ' is now unbound.'; return; }
    const k = normKey22(e);
    if (RESERVED22.has(k)) { refreshHotkeys22(); if (msg) msg.textContent = keyName22(k) + ' is reserved (camera, grid, pixel mode, groups) — pick another key.'; return; }
    let swapped = '';
    Object.keys(HK22).forEach(o => { if (o !== act && HK22[o] === k) { HK22[o] = ''; swapped = ' (taken from "' + HKNAME22[o] + '")'; } });
    HK22[act] = k; save22(); refreshHotkeys22();
    if (msg) msg.textContent = HKNAME22[act] + ' = ' + keyName22(k) + swapped;
}, true);
window.addEventListener('keydown', e => {
    if (recording22 || isTyping22(e)) return;
    if (e.key === 'Escape' && settingsOpen22()) { settingsEl22().classList.add('hidden'); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = normKey22(e);
    for (const act in HK22) {
        if (HK22[act] && HK22[act] === k) {
            if (!gameStarted && act !== 'settings') return;
            if (/^F\d+$/.test(k)) e.preventDefault();
            if (e.repeat) return;
            ACT22[act](); return;
        }
    }
});
canvas.addEventListener('dblclick', () => {
    if (!S22.dblCenter) return;
    const b = buildings.find(b => b.owner === 'player' && Math.abs(mouseWorld.x - b.x) <= b.size / 2 && Math.abs(mouseWorld.y - b.y) <= b.size / 2);
    if (b) centerCameraOn(b.x, b.y);
});

// ------------------------------------------------------------ styles
(function () {
    const st = document.createElement('style');
    st.textContent = `
.s22-tabs{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:10px}
.s22-tab{background:linear-gradient(180deg,#4b3525,#2a1d14);border:1.5px solid #8a6a2a;color:#f2d27a;font-family:inherit;font-size:12px;padding:5px 12px;border-radius:5px;cursor:pointer}
.s22-tab.on{background:linear-gradient(180deg,#7a5a2a,#4a3318);border-color:#f0cf86;color:#fff3c8;box-shadow:0 0 8px rgba(240,207,134,.35)}
.s22-body{overflow-y:auto;flex:1;padding-right:6px;min-height:120px}
.s22-page{display:none;flex-direction:column;gap:8px}.s22-page.on{display:flex}
.s22-row{display:flex;align-items:center;justify-content:space-between;gap:12px;background:linear-gradient(180deg,rgba(17,13,10,.88),rgba(28,21,16,.92));border:1px solid rgba(197,155,67,.4);border-radius:7px;padding:8px 12px}
.s22-lab{display:flex;flex-direction:column;font-size:12px;color:#f2d27a;text-transform:none;line-height:1.25}.s22-lab b{font-weight:700;letter-spacing:.02em}.s22-lab small{color:rgba(242,210,122,.62);font-size:10.5px;margin-top:2px}
.s22-ctl{display:flex;align-items:center;gap:8px;flex-shrink:0}
.s22-ctl input[type=range]{width:150px;accent-color:#d4af37}.s22-ctl input[type=checkbox]{width:19px;height:19px;accent-color:#d4af37;cursor:pointer}
.s22-ctl span{font-size:11px;color:#f1e3bd;min-width:38px;text-align:right}
.s22-ctl select{background:#14100b;color:#f1e3bd;border:1px solid #b98a3e;border-radius:4px;padding:3px 6px;font-size:12px}
.s22-key{min-width:86px;background:linear-gradient(180deg,#4b3525,#2a1d14);border:1.5px solid #b88c3a;color:#fff3c8;border-radius:5px;padding:4px 10px;font-size:12px;cursor:pointer;font-family:monospace}
.s22-key.rec{background:#7a2a1a;border-color:#ffb36b;animation:s22p .8s infinite alternate}@keyframes s22p{to{box-shadow:0 0 10px #ffb36b}}
.s22-note{font-size:11px;color:rgba(242,210,122,.75);padding:4px 6px;line-height:1.5}.s22-note kbd{font-size:10px;padding:0 4px}
.s22-btn{background:linear-gradient(180deg,#4b3525,#2a1d14);border:1.5px solid #b88c3a;color:#f2d27a;border-radius:5px;padding:4px 12px;font-size:12px;cursor:pointer}
#btn-autoscout.on22,#btn-autogather.on22{background:linear-gradient(180deg,#7a5a1a,#4a3310);border-color:#ffe08a;color:#fff3c8;box-shadow:0 0 9px rgba(255,214,120,.55),inset 0 1px 0 rgba(255,236,170,.5)}
.vc22{font-size:11px;font-weight:700;color:#e8d8a8;background:rgba(0,0,0,.35);border:1px solid rgba(197,155,67,.35);border-radius:9px;padding:0 6px;margin-left:3px;white-space:nowrap}
#res-strip22{display:none;flex:none;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;padding:4px 10px;background:linear-gradient(180deg,#2b1c10,#1a1109);border-top:2px solid #b98a3e;border-bottom:1px solid #000;box-shadow:inset 0 1px 0 rgba(240,207,134,.25),0 -4px 10px rgba(0,0,0,.5);position:relative;z-index:15}
.rs22{display:flex;align-items:center;gap:7px;padding:3px 12px 3px 8px;background:linear-gradient(180deg,rgba(0,0,0,.45),rgba(30,20,10,.55));border:1px solid rgba(197,155,67,.5);border-radius:6px;box-shadow:inset 0 1px 4px rgba(0,0,0,.8);min-width:150px}
.rs22 .ic{width:22px;height:22px;display:flex;align-items:center;justify-content:center;font-size:17px}.rs22 .ic svg{width:22px;height:22px}
.rs22 .amt{font-family:Georgia,serif;font-size:17px;font-weight:700;min-width:46px;text-align:right}
.rs22 .col{display:flex;flex-direction:column;line-height:1.05;font-size:11px}.rs22 .vl{color:#e8d8a8}.rs22 .rt{color:#8fe08a;font-weight:700}
.rs22.pop{min-width:110px}.rs22.misc{min-width:0;font-size:12px;color:#e8d8a8;gap:12px}
body.res-alt22 header>div:first-child{display:none}
body.res-alt22 header{justify-content:space-between}
#pause22{display:none;position:fixed;inset:0;z-index:45;align-items:center;justify-content:center;pointer-events:none;background:rgba(0,0,0,.28)}
#pause22 div{background:linear-gradient(180deg,#3d2917,#1b1209);border:3px solid #b98a3e;color:#f2d27a;font-family:Georgia,serif;font-size:28px;letter-spacing:.2em;padding:16px 38px;border-radius:6px;box-shadow:0 8px 30px #000}
#fps22{position:absolute;left:8px;top:6px;z-index:12;font:11px monospace;color:#f2d27a;background:rgba(0,0,0,.45);padding:1px 6px;border-radius:3px;display:none;pointer-events:none}
`;
    document.head.appendChild(st);
    const pw = document.createElement('div'); pw.id = 'pause22'; pw.innerHTML = '<div>PAUSED</div>'; document.body.appendChild(pw);
    const main = document.querySelector('main'); if (main) { const f = document.createElement('div'); f.id = 'fps22'; main.appendChild(f); }
})();

// ------------------------------------------------------------ settings window (tabs)
const syncs22 = [];
function toggleSettings22() {
    const m = settingsEl22(); if (!m) return;
    if (m.classList.contains('hidden')) { S22.pixel = !!pixel19; m.classList.remove('hidden'); try { SoundEngine.playSFX('ui'); } catch (e) { } syncs22.forEach(f => f()); }
    else m.classList.add('hidden');
}
function refreshHotkeys22() {
    document.querySelectorAll('.s22-key').forEach(b => { b.classList.remove('rec'); b.textContent = keyName22(HK22[b.dataset.act]); });
    document.querySelectorAll('.s22-hkhint').forEach(h => { h.textContent = keyName22(HK22[h.dataset.act]); });
    const bs = document.getElementById('btn-autoscout'), bg = document.getElementById('btn-autogather');
    if (bs) bs.title = 'Idle Scout Cavalry explore the map on their own and run from enemy bases (' + keyName22(HK22.autoScout) + ')';
    if (bg) bg.title = 'Villagers that run out of resources move to the resource you have the least of (' + keyName22(HK22.autoGather) + ')';
}
function buildSettings22() {
    const modal = settingsEl22(); if (!modal || modal._b22) return; modal._b22 = true;
    const panel = modal.firstElementChild, body = panel.querySelector('.space-y-4');
    const [bRes, bZoom, bMix] = [...body.children];
    panel.classList.remove('max-w-md'); panel.style.maxWidth = '780px'; panel.style.width = '100%'; panel.style.maxHeight = '92vh'; panel.style.display = 'flex'; panel.style.flexDirection = 'column';
    body.className = 's22-body'; body.innerHTML = '';
    const el = (t, c, h) => { const d = document.createElement(t); if (c) d.className = c; if (h !== undefined) d.innerHTML = h; return d; };
    const tabs = el('div', 's22-tabs'), pages = {};
    const names = [['controls', '🖱️ Controls'], ['hotkeys', '⌨️ Hotkeys'], ['interface', '🧭 Interface'], ['graphics', '🎨 Graphics'], ['audio', '🔊 Audio']];
    names.forEach(([k, label]) => {
        const t = el('button', 's22-tab', label); t.type = 'button'; t.onclick = () => { show(k); try { SoundEngine.playSFX('ui'); } catch (e) { } }; t.dataset.k = k; tabs.appendChild(t);
        pages[k] = el('div', 's22-page'); body.appendChild(pages[k]);
    });
    function show(k) { Object.keys(pages).forEach(x => pages[x].classList.toggle('on', x === k)); tabs.querySelectorAll('.s22-tab').forEach(t => t.classList.toggle('on', t.dataset.k === k)); }
    body.parentElement.insertBefore(tabs, body);
    const row = (page, label, desc, ctrl) => { const r = el('div', 's22-row'); r.appendChild(el('div', 's22-lab', `<b>${label}</b>${desc ? `<small>${desc}</small>` : ''}`)); const c = el('div', 's22-ctl'); [].concat(ctrl).forEach(x => c.appendChild(x)); r.appendChild(c); pages[page].appendChild(r); return r; };
    const chk = (key, after) => { const i = el('input'); i.type = 'checkbox'; i.checked = !!S22[key]; i.onchange = () => { S22[key] = i.checked; save22(); after && after(); }; syncs22.push(() => { i.checked = !!S22[key]; }); return i; };
    const sld = (key, min, max, step, fmt, after) => { const i = el('input'); i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = S22[key]; const v = el('span', '', fmt(S22[key])); i.oninput = () => { S22[key] = +i.value; v.textContent = fmt(S22[key]); save22(); after && after(); }; syncs22.push(() => { i.value = S22[key]; v.textContent = fmt(S22[key]); }); return [i, v]; };
    const sel = (key, opts, after) => { const s = el('select'); opts.forEach(([v, t]) => { const o = el('option', '', t); o.value = v; s.appendChild(o); }); s.value = String(S22[key]); s.onchange = () => { const v = opts.find(o => String(o[0]) === s.value)[0]; S22[key] = v; save22(); after && after(); }; syncs22.push(() => { s.value = String(S22[key]); }); return s; };
    const x = v => v.toFixed(1) + '×';
    // --- controls
    row('controls', 'Keyboard scroll speed', 'How fast W A S D / arrow keys move the camera (Shift = double).', sld('kbScroll', 0.4, 3, 0.1, x));
    row('controls', 'Edge scrolling', 'Move the camera by pushing the mouse against the window edge.', chk('edgeScroll'));
    row('controls', 'Edge scroll speed', '', sld('edgeSpeed', 0.4, 3, 0.1, x));
    row('controls', 'Edge scroll zone', 'How close to the edge the mouse must be (pixels).', sld('edgeMargin', 2, 40, 1, v => v + ' px'));
    row('controls', 'Mouse wheel zoom', 'Zoom with the mouse wheel.', (() => { const c = bZoom.querySelector('input'); c.style.cssText = 'width:19px;height:19px'; c.addEventListener('change', () => { S22.zoomOn = c.checked; save22(); }); syncs22.push(() => { c.checked = zoomEnabled; }); return c; })());
    row('controls', 'Zoom sensitivity', 'How much each wheel notch zooms.', sld('zoomStep', 0.03, 0.3, 0.01, v => v.toFixed(2)));
    row('controls', 'Invert zoom wheel', '', chk('zoomInvert'));
    row('controls', 'Furthest zoom-out', 'Lower = see more of the map.', sld('zoomMin', 0.45, 0.9, 0.05, v => v.toFixed(2) + '×'));
    row('controls', 'Closest zoom-in', '', sld('zoomMax', 1.2, 2.6, 0.1, v => v.toFixed(1) + '×'));
    row('controls', 'Double-click selects same type', 'Double-click a unit to select every unit of that type on screen.', chk('dblSelect'));
    row('controls', 'Double-click a building to centre', 'Double-click one of your buildings to move the camera to it.', chk('dblCenter'));
    row('controls', 'Keep placing buildings', 'Stay in build mode after each click (Shift does this too).', chk('keepPlacing'));
    // --- hotkeys
    const hk = pages.hotkeys;
    hk.appendChild(el('div', 's22-note', 'Click a key, then press the new key. <b>Backspace</b> removes a binding, <b>Esc</b> cancels.'));
    Object.keys(HKNAME22).forEach(act => { const b = el('button', 's22-key', keyName22(HK22[act])); b.type = 'button'; b.dataset.act = act; b.onclick = () => { document.querySelectorAll('.s22-key').forEach(q => q.classList.remove('rec')); recording22 = act; b.classList.add('rec'); b.textContent = 'press a key…'; }; row('hotkeys', HKNAME22[act], '', b); });
    const rs = el('button', 's22-btn', 'Reset hotkeys to defaults'); rs.type = 'button'; rs.onclick = () => { Object.assign(HK22, HKDEF22); save22(); refreshHotkeys22(); document.getElementById('s22-hkmsg').textContent = 'Hotkeys reset.'; };
    hk.appendChild(el('div', 's22-note', '')).id = 's22-hkmsg'; hk.appendChild(rs);
    hk.appendChild(el('div', 's22-note', '<b>Fixed keys:</b> <kbd>W A S D</kbd>/arrows scroll (hold <kbd>Shift</kbd> to go faster) · <kbd>Space</kbd> jump to Town Center · <kbd>Ctrl</kbd>+<kbd>1-9</kbd> set a control group, <kbd>1-9</kbd> recall it (twice = centre) · <kbd>Delete</kbd> delete selection · <kbd>G</kbd> grid · <kbd>P</kbd> pixel mode · <kbd>Esc</kbd> cancel building'));
    // --- interface
    row('interface', 'Resource bar style', '<b>Classic</b>: top bar like Age of Empires II. <b>Alternate</b>: a bar above the command panel like Age of Empires III, with gather rates. Both show how many villagers work each resource.', sel('resStyle', [['classic', 'Classic'], ['alternate', 'Alternate']], applyStyle22));
    row('interface', 'Game speed', 'Also changes with the speed hotkeys.', sel('speed', [[0.5, '0.5×'], [0.75, '0.75×'], [1, '1× (normal)'], [1.5, '1.5×'], [2, '2×'], [3, '3×']], null));
    row('interface', 'Pause while settings are open', '', chk('pauseMenu'));
    row('interface', 'Auto Gather: include new villagers', 'Freshly trained villagers also go to work on the resource you lack.', chk('agNew'));
    row('interface', 'Show FPS counter', '', chk('showFps'));
    // --- graphics
    pages.graphics.appendChild(bRes);
    row('graphics', 'Pixel-art mode', 'Chunky retro look (also the P key).', chk('pixel', () => { pixel19 = S22.pixel; }));
    row('graphics', 'Warm sunlight overlay', 'The soft warm / cool lighting over the map.', chk('light'));
    row('graphics', 'Show grid while placing buildings', '', chk('gridPlace'));
    row('graphics', 'Always show the grid', 'Also the G key.', (() => { const i = el('input'); i.type = 'checkbox'; i.checked = !!showGrid21; i.onchange = () => { showGrid21 = i.checked; }; syncs22.push(() => { i.checked = !!showGrid21; }); return i; })());
    // --- audio
    pages.audio.appendChild(bMix);
    const sr = document.getElementById('setting-resolution'); if (sr) sr.addEventListener('change', () => { S22.res = sr.value; save22(); });
    show('controls'); refreshHotkeys22();
}

// ------------------------------------------------------------ resource bar: villager counts, gather rates, two styles
const gain22 = { wood: 0, food: 0, gold: 0, stone: 0 }, hist22 = [], RK22 = ['wood', 'food', 'gold', 'stone'];
let trackedRes22 = null, histT22 = 0;
function trackRes22() {
    const f = factions && factions.player; if (!f) return;
    if (f.resources === trackedRes22) return;
    trackedRes22 = f.resources; hist22.length = 0; histT22 = 0; RK22.forEach(k => { gain22[k] = 0; });
    RK22.forEach(k => {
        let val = f.resources[k];
        Object.defineProperty(f.resources, k, { get() { return val; }, set(v) { if (v > val) gain22[k] += v - val; val = v; }, enumerable: true, configurable: true });
    });
}
function rates22() {
    const r = { wood: 0, food: 0, gold: 0, stone: 0 }, n = hist22.length;
    if (n < 2) return r;
    const a = hist22[Math.max(0, n - 21)], b = hist22[n - 1], dt = Math.max(1, b.t - a.t);
    RK22.forEach(k => { r[k] = (b.g[k] - a.g[k]) / dt; });
    return r;
}
function stats22() {
    const c = { wood: 0, food: 0, gold: 0, stone: 0, build: 0, idle: 0, vills: 0 };
    for (const u of units) {
        if (u.owner !== 'player' || !(u.type === 'villager' || (UNIT_DEFS[u.type] && UNIT_DEFS[u.type].canGather))) continue;   // v78: every kind of worker counts (other peoples' villagers, Coureurs…)
        c.vills++;
        const s = u.state;
        if (s === 'idle') c.idle++;
        else if (s === 'building') c.build++;
        else if (s === 'hunting') c.food++;
        else if (s === 'gathering' || s === 'returning' || (s === 'moving' && u.gatherType && u.carryAmount > 0)) { let t = u.gatherType || u.carryType || 'wood'; if (t === 'carcass') t = 'food'; if (c[t] !== undefined) c[t]++; }
    }
    return c;
}
function initBars22() {
    // classic pills get a villager counter
    RK22.forEach(k => {
        const pill = document.getElementById('res-' + k)?.parentElement; if (!pill || pill.querySelector('.vc22')) return;
        const s = document.createElement('span'); s.className = 'vc22'; s.dataset.k = k; s.innerHTML = '👷 <i style="font-style:normal">0</i>'; s.title = 'Villagers working on this resource'; pill.appendChild(s);
    });
    // alternate strip
    const strip = document.getElementById('res-strip22'); if (!strip || strip.dataset.built) return; strip.dataset.built = 1;
    const icon = { wood: RES_SVGS.wood, food: '🥩', gold: RES_SVGS.gold, stone: RES_SVGS.stone }, nm = { wood: 'Wood', food: 'Food', gold: 'Gold', stone: 'Stone' }, colr = { wood: '#6ee7b7', food: '#fda4af', gold: '#fcd34d', stone: '#e2e8f0' };
    RK22.forEach(k => {
        const d = document.createElement('div'); d.className = 'rs22'; d.dataset.k = k; d.title = nm[k];
        d.innerHTML = `<span class="ic">${icon[k]}</span><b class="amt" style="color:${colr[k]}">0</b><span class="col"><span class="vl">👷 0</span><span class="rt">+0.0/s</span></span>`;
        strip.appendChild(d);
    });
    const p = document.createElement('div'); p.className = 'rs22 pop'; p.innerHTML = '<span class="ic">👥</span><b class="amt" style="color:#fde7b0">0/0</b>'; strip.appendChild(p);
    const m = document.createElement('div'); m.className = 'rs22 misc'; m.innerHTML = '<span class="bld" title="Villagers building">🔨 0</span><span class="idl" title="Idle villagers">💤 0</span>'; strip.appendChild(m);
}
function applyStyle22() {
    const alt = S22.resStyle === 'alternate';
    document.body.classList.toggle('res-alt22', alt);
    const strip = document.getElementById('res-strip22'); if (strip) strip.style.display = alt ? 'flex' : 'none';
    window.dispatchEvent(new Event('resize'));
}
function updateBars22() {
    if (!gameStarted || !factions.player) return;
    trackRes22();
    const f = factions.player, c = stats22(), r = rates22();
    document.querySelectorAll('.vc22').forEach(s => { const k = s.dataset.k; s.firstElementChild.textContent = c[k]; s.title = `${c[k]} villager${c[k] === 1 ? '' : 's'} working on ${k} · ${r[k] >= 0 ? '+' : ''}${r[k].toFixed(1)}/s`; });
    if (S22.resStyle === 'alternate') {
        document.querySelectorAll('#res-strip22 .rs22[data-k]').forEach(d => {
            const k = d.dataset.k; d.querySelector('.amt').textContent = Math.floor(f.resources[k]);
            d.querySelector('.vl').textContent = '👷 ' + c[k]; d.querySelector('.rt').textContent = '+' + r[k].toFixed(1) + '/s';
        });
        const p = document.querySelector('#res-strip22 .pop .amt'); if (p) { p.textContent = f.pop + '/' + f.maxPop; p.style.color = f.pop >= f.maxPop ? '#f87171' : '#fde7b0'; }
        const b = document.querySelector('#res-strip22 .bld'), i = document.querySelector('#res-strip22 .idl');
        if (b) b.textContent = '🔨 ' + c.build; if (i) i.textContent = '💤 ' + c.idle;
    }
}
setInterval(() => { try { updateBars22(); } catch (e) { } }, 250);

// ------------------------------------------------------------ AUTO SCOUT
const sc22 = { on: false, danger: [], msgT: -99 };
function setAutoScout22(on) {
    sc22.on = !!on;
    document.getElementById('btn-autoscout')?.classList.toggle('on22', sc22.on);
    showToast(sc22.on ? 'Auto Scout ON — idle scouts explore the map and run from enemy bases' : 'Auto Scout OFF', 'amber');
    if (sc22.on && !units.some(u => u.owner === 'player' && u.type === 'scout')) showToast('You have no Scout Cavalry yet — train one at the Town Center or Stable', 'amber');
    SoundEngine.playSFX('ui');
}
const exploredAt22 = (x, y) => { const c = Math.floor(x / TILE_SIZE), r = Math.floor(y / TILE_SIZE); return !!(fogGrid[r] && fogGrid[r][c] > 0); };
const visibleAt22 = (x, y) => { const c = Math.floor(x / TILE_SIZE), r = Math.floor(y / TILE_SIZE); return !!(fogGrid[r] && fogGrid[r][c] === 2); };
function unexp22(x, y) {
    const c = Math.floor(x / TILE_SIZE), r = Math.floor(y / TILE_SIZE); let n = 0, t = 0;
    for (let dr = -6; dr <= 6; dr += 2) for (let dc = -6; dc <= 6; dc += 2) { const rr = r + dr, cc = c + dc; if (rr < 0 || cc < 0 || rr >= MAP_ROWS || cc >= MAP_COLS) continue; t++; if (fogGrid[rr][cc] === 0) n++; }
    return t ? n / t : 0;
}
function inDanger22(x, y) {
    for (const d of sc22.danger) if (d.until > gameTime && Math.hypot(d.x - x, d.y - y) < d.r) return true;
    for (const b of buildings) {
        if (isAllied(b.owner, 'player')) continue; const def = BUILDING_DEFS[b.type]; if (def.isWall || def.isGate || def.isFarm) continue;
        if (exploredAt22(b.x, b.y) && Math.hypot(b.x - x, b.y - y) < 640) return true;
    }
    return false;
}
function threatsNear22(u) {
    let sx = 0, sy = 0, n = 0, big = false;
    for (const b of buildings) {
        if (isAllied(b.owner, 'player')) continue; const def = BUILDING_DEFS[b.type]; if (def.isWall || def.isGate || def.isFarm) continue;
        const R = Math.max(500, (def.range || 0) + 150);
        if (Math.hypot(b.x - u.x, b.y - u.y) < R && exploredAt22(b.x, b.y)) { sx += b.x; sy += b.y; n++; big = true; }
    }
    for (const e of units) {
        if (isAllied(e.owner, 'player')) continue; const def = UNIT_DEFS[e.type]; if (def.canGather) continue;
        if (Math.hypot(e.x - u.x, e.y - u.y) < 380 && visibleAt22(e.x, e.y)) { sx += e.x; sy += e.y; n++; }
    }
    return n ? { x: sx / n, y: sy / n, n, big } : null;
}
function landNear22(x, y) { x = Math.max(70, Math.min(MAP_WIDTH - 70, x)); y = Math.max(70, Math.min(MAP_HEIGHT - 70, y)); return isWaterAt(x, y) ? null : { x, y }; }
function pickExplore22(u, scouts) {
    let best = null, bs = -1, bestUn = 0;
    for (let i = 0; i < 40; i++) {
        const x = 150 + Math.random() * (MAP_WIDTH - 300), y = 150 + Math.random() * (MAP_HEIGHT - 300);
        if (isWaterAt(x, y) || inDanger22(x, y)) continue;
        const un = unexp22(x, y), d = Math.hypot(x - u.x, y - u.y);
        let sc = (un + 0.03) / (1 + d / 1800);
        for (const o of scouts) if (o !== u && o.sc22 && o.sc22.tpos && Math.hypot(o.sc22.tpos.x - x, o.sc22.tpos.y - y) < 700) sc *= 0.35;
        sc *= 0.85 + Math.random() * 0.3;
        if (sc > bs) { bs = sc; best = { x, y }; bestUn = un; }
    }
    return best ? { p: best, un: bestUn } : null;
}
function scoutTick22() {
    const scouts = units.filter(u => u.owner === 'player' && u.type === 'scout');
    const tc = buildings.find(b => b.owner === 'player' && b.type === 'town_center');
    for (const u of scouts) {
        const d = u.sc22 || (u.sc22 = { tpos: null, fail: 0, still: 0, px: u.x, py: u.y });
        const auto = u.state === 'idle' || (u.state === 'moving' && d.tpos && u.targetPos === d.tpos);
        if (!auto) { d.tpos = null; continue; }                 // the player gave an order: leave the scout alone
        // danger check
        const th = threatsNear22(u);
        if (th) {
            let dx = u.x - th.x, dy = u.y - th.y; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
            let tgt = null;
            for (const a of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) {
                const ca = Math.cos(a), sa = Math.sin(a), px = dx * ca - dy * sa, py = dx * sa + dy * ca;
                const p = landNear22(u.x + px * 850, u.y + py * 850); if (p && !inDanger22(p.x, p.y)) { tgt = p; break; }
            }
            if (!tgt && tc) tgt = { x: tc.x, y: tc.y };
            if (tgt) { d.tpos = tgt; u.state = 'moving'; u.targetPos = tgt; u.targetEntityId = null; d.flee = gameTime + 3; }
            sc22.danger.push({ x: th.x, y: th.y, r: th.big ? 600 : 380, until: gameTime + (th.big ? 220 : 50) });
            if (sc22.danger.length > 40) sc22.danger.shift();
            if (gameTime - sc22.msgT > 20) { sc22.msgT = gameTime; showToast(th.big ? '🧭 Scout found an enemy settlement — turning back' : '🧭 Scout spotted enemy troops — turning back', 'amber'); }
            continue;
        }
        if (d.flee && gameTime < d.flee && u.state === 'moving') continue;
        // stuck check
        if (u.state === 'moving') {
            if (Math.hypot(u.x - d.px, u.y - d.py) < 6) d.still++; else d.still = 0;
            d.px = u.x; d.py = u.y;
            if (d.still < 6) continue;                            // 3 seconds without moving: choose a new place
            d.still = 0; d.tpos = null;
        }
        if (d.doneUntil && gameTime < d.doneUntil) continue;
        const pick = pickExplore22(u, scouts);
        if (!pick || pick.un < 0.02) {
            d.fail++;
            if (d.fail >= 4) {
                d.fail = 0; d.doneUntil = gameTime + 30;
                if (tc) { const t = { x: tc.x + 60, y: tc.y + 60 }; d.tpos = t; u.state = 'moving'; u.targetPos = t; }
                if (gameTime - sc22.msgT > 25) { sc22.msgT = gameTime; showToast('🧭 Auto Scout: everywhere safe has been explored', 'amber'); }
            }
            continue;
        }
        d.fail = 0; d.tpos = pick.p; u.state = 'moving'; u.targetPos = pick.p; u.targetEntityId = null;
    }
}

// ------------------------------------------------------------ AUTO GATHER
const ag22 = { on: false, seen: new Set(), msgT: -99 };
function setAutoGather22(on) {
    ag22.on = !!on;
    document.getElementById('btn-autogather')?.classList.toggle('on22', ag22.on);
    showToast(ag22.on ? 'Auto Gather ON — villagers with nothing left to do go to the resource you have least of' : 'Auto Gather OFF', 'amber');
    SoundEngine.playSFX('ui');
    if (ag22.on) { units.forEach(u => { if (u.owner === 'player' && u.type === 'villager' && u.state === 'idle') { u.prev22 = 'gathering'; delete u.noAuto22; } }); }
}
const NCAP22 = 3;
function nodeLoad22() {
    const m = new Map();
    for (const u of units) if (u._node != null && (u.state === 'gathering' || u.state === 'returning')) m.set(u._node, (m.get(u._node) || 0) + 1);
    return m;
}
function pickWork22(v, load, counts, stock) {
    const types = RK22.slice().sort((a, b) => (stock[a] + 120 * counts[a]) - (stock[b] + 120 * counts[b]));
    for (const t of types) {
        if (t === 'food') {
            // wild food first (berries, carcasses) — then a farm with a free spot
            let best = null, bd = Infinity;
            for (const r of resourcesList) {
                if (!(r.type === 'food' || r.type === 'carcass') || r.amount <= 0 || (load.get(r.id) || 0) >= NCAP22 || !exploredAt22(r.x, r.y)) continue;
                const dr = findNearestDropoff(r.x, r.y, 'player', 'food'); if (!dr || Math.hypot(dr.x - r.x, dr.y - r.y) > 650) continue;
                const d = Math.hypot(r.x - v.x, r.y - v.y) + Math.hypot(dr.x - r.x, dr.y - r.y) * 0.5;
                if (d < bd && Math.hypot(r.x - v.x, r.y - v.y) < 1600) { bd = d; best = r; }
            }
            if (best) return { res: best, type: 'food' };
            let farm = null, fd = Infinity;
            for (const b of buildings) {
                if (b.owner !== 'player' || !BUILDING_DEFS[b.type].isFarm || !b.built || !(b.foodRemaining > 0) || farmersOn(b) >= 1) continue;
                const d = Math.hypot(b.x - v.x, b.y - v.y); if (d < fd) { fd = d; farm = b; }
            }
            if (farm) return { farm, type: 'food' };
            continue;
        }
        let best = null, bd = Infinity;
        for (const r of resourcesList) {
            if (r.type !== t || r.amount <= 0 || (load.get(r.id) || 0) >= NCAP22 || !exploredAt22(r.x, r.y)) continue;
            const dr = findNearestDropoff(r.x, r.y, 'player', t); if (!dr || Math.hypot(dr.x - r.x, dr.y - r.y) > 650) continue;
            const dv = Math.hypot(r.x - v.x, r.y - v.y); if (dv > 1600) continue;
            const d = dv + Math.hypot(dr.x - r.x, dr.y - r.y) * 0.5; if (d < bd) { bd = d; best = r; }
        }
        if (best) return { res: best, type: t };
    }
    return null;
}
function autoGatherTick22() {
    const f = factions.player; if (!f) return;
    const stock = f.resources, vs = units.filter(u => u.owner === 'player' && u.type === 'villager' && UNIT_DEFS[u.type].canGather);
    const counts = { wood: 0, food: 0, gold: 0, stone: 0 };
    vs.forEach(v => { if (v.state === 'gathering' || v.state === 'returning' || v.state === 'hunting') { let t = v.gatherType || 'wood'; if (t === 'carcass') t = 'food'; if (counts[t] !== undefined) counts[t]++; } });
    const load = nodeLoad22(); let failed = 0;
    for (const v of vs) {
        const was = v.prev22; v.prev22 = v.state;
        const fresh = !ag22.seen.has(v.id); ag22.seen.add(v.id);
        if (v.state !== 'idle') { delete v.noAuto22; continue; }
        if (!ag22.on || v.noAuto22) continue;
        const eligible = ['gathering', 'returning', 'hunting', 'building'].includes(was) || (fresh && S22.agNew);
        if (!eligible) continue;
        const w = pickWork22(v, load, counts, stock);
        if (!w) { failed++; continue; }
        v.carryAmount = (v.carryType && v.carryType !== w.type && v.carryAmount) ? 0 : v.carryAmount;
        if (w.farm) { v.state = 'gathering'; v.targetEntityId = w.farm.id; v.gatherType = 'food'; v.lastFarmId = w.farm.id; }
        else { v.state = 'gathering'; v.targetEntityId = w.res.id; v.gatherType = w.type; v.lastFarmId = null; load.set(w.res.id, (load.get(w.res.id) || 0) + 1); }
        v.actionTimer = 0; v.prev22 = 'gathering'; counts[w.type]++;
    }
    if (ag22.on && failed && gameTime - ag22.msgT > 30) { ag22.msgT = gameTime; showToast('Auto Gather: no reachable resources — build a camp near new resources or explore', 'amber'); }
}

// ------------------------------------------------------------ one place for all timed player helpers
let t22 = { sc: 0, ag: 0, hist: 0, fps: 0 };
function tick22(dt) {
    t22.sc += dt; t22.ag += dt; t22.hist += dt;
    trackRes22();
    if (t22.hist >= 1) { t22.hist = 0; hist22.push({ t: gameTime, g: Object.assign({}, gain22) }); if (hist22.length > 40) hist22.shift(); }
    if (t22.ag >= 0.5) { t22.ag = 0; try { autoGatherTick22(); } catch (e) { console.error(e); } }
    if (sc22.on && t22.sc >= 0.5) { t22.sc = 0; try { scoutTick22(); } catch (e) { console.error(e); } }
}
const _ssb22 = startSkirmishBattle;
startSkirmishBattle = function () {
    _ssb22();
    paused22 = false; sc22.on = false; sc22.danger = []; ag22.on = false; ag22.seen = new Set(); trackedRes22 = null; hist22.length = 0;
    document.getElementById('btn-autoscout')?.classList.remove('on22'); document.getElementById('btn-autogather')?.classList.remove('on22');
    try { trackRes22(); } catch (e) { }
};

// FPS counter
const _rg22 = renderGame; let lastRender22 = 0, fpsAvg22 = 16, fpsT22 = 0;
renderGame = function () {
    _rg22();
    const now = performance.now(), d = now - lastRender22; lastRender22 = now;
    if (d > 0 && d < 500) fpsAvg22 += (d - fpsAvg22) * 0.1;
    const el = document.getElementById('fps22'); if (el) { if (S22.showFps) { el.style.display = 'block'; if (now - fpsT22 > 400) { fpsT22 = now; el.textContent = Math.round(1000 / fpsAvg22) + ' FPS'; } } else el.style.display = 'none'; }
};

// ------------------------------------------------------------ SMARTER RAIDS: the army keeps choosing sensible targets until the job is done
function aiRaidMin22(fac) { return (fac.army22 && fac.army22.minArmy) || 5; }
const MIL_BLD22 = new Set(['barracks', 'archery_range', 'stable', 'siege_workshop']);
function aiLaunchRaid22(fac, raiders) {
    raiders = raiders.filter(u => !UNIT_DEFS[u.type].isPriest && !UNIT_DEFS[u.type].canGather);
    if (!raiders.length) return false;
    const a = fac.army22 || (fac.army22 = { mode: 'idle', start: 0, t: 0, minArmy: 5 });
    const fresh = a.mode !== 'raid';
    raiders.forEach(u => { u.army22 = true; });
    if (fresh) { a.mode = 'raid'; a.start = raiders.length; a.since = gameTime; a.t = 99; }
    return fresh;
}
function targetScore22(u, e, cx) {
    const d = Math.hypot(e.x - u.x, e.y - u.y), uDef = UNIT_DEFS[u.type], isB = e.entityType === 'building';
    if (u.ban22 && u.ban22[e.id] > gameTime) return -1;
    let v;
    if (!isB) {
        if (d > 700) return -1;                              // the AI only reacts to units it can see
        const eDef = UNIT_DEFS[e.type];
        if (e.type === 'villager') v = 50;
        else if (eDef.isPriest) v = 70;
        else if (eDef.isSiege) v = 85;
        else { v = 90 + (eDef.isRanged ? 8 : 0); }
        if (!eDef.canGather && e.state === 'attacking' && cx.mine.has(e.targetEntityId)) v += 40;   // it is hitting us right now
    } else {
        const bd = BUILDING_DEFS[e.type];
        if (bd.isWall || bd.isGate) { if (u.stuck22 && gameTime - u.stuck22 < 14 && d < 240) v = 80; else return -1; }
        else if (MIL_BLD22.has(e.type)) v = 60;
        else if (e.type === 'castle') v = (uDef.isSiege || cx.size >= 12) ? 62 : 28;
        else if (e.type === 'watch_tower') v = uDef.isSiege ? 45 : (cx.size >= 8 ? 30 : 15);
        else if (e.type === 'town_center') v = 34;
        else if (['monastery', 'university', 'blacksmith', 'market'].includes(e.type)) v = 30;
        else if (bd.isFarm) v = 14;
        else if (e.type === 'house') v = 20;
        else v = 26;
        if (!e.built) v *= 0.5;
    }
    let m = 1;
    if (uDef.isSiege) m = isB ? 1.8 : 0.15;
    else {
        const bonus = Math.max(0, bonusDamage(u, e)) / Math.max(1, u.atk);
        m = 1 + Math.min(1.5, bonus);
        if (isB) m *= uDef.isRanged ? 0.6 : 0.85;
        else if (uDef.isRanged) m *= 1.05;
    }
    const focus = 1 + Math.min(4, cx.cnt.get(e.id) || 0) * 0.05, hurt = 1 + (1 - Math.max(0, e.hp) / (e.maxHp || e.hp || 1)) * 0.35;
    return v * m * focus * hurt / (1 + d / 450);
}
function retarget22(fac, army, force) {
    const fId = fac.id, enemies = [];
    const mine = new Set();
    for (const x of units) { if (isAllied(x.owner, fId)) mine.add(x.id); else enemies.push(x); }
    for (const b of buildings) { if (isAllied(b.owner, fId)) mine.add(b.id); else enemies.push(b); }
    if (!enemies.length) return false;
    const byId = new Map(enemies.map(e => [e.id, e])), cnt = new Map();
    army.forEach(u => { if (u.state === 'attacking' && byId.has(u.targetEntityId)) cnt.set(u.targetEntityId, (cnt.get(u.targetEntityId) || 0) + 1); });
    const cx = { mine, cnt, size: army.length };
    for (const u of army) {
        if (u.state === 'moving' && !force) continue;
        const cur = byId.get(u.targetEntityId), has = u.state === 'attacking' && cur;
        if (has && !force && gameTime - (u.tgtT22 || 0) < 2.5) continue;
        let best = null, bs = 0;
        for (const e of enemies) { const s = targetScore22(u, e, cx); if (s > bs) { bs = s; best = e; } }
        if (!best) continue;
        const curS = has ? targetScore22(u, cur, cx) : -1;
        if (!has || curS < 0 || bs > curS * 1.35) {
            if (has) cnt.set(cur.id, Math.max(0, (cnt.get(cur.id) || 1) - 1));
            u.state = 'attacking'; u.targetEntityId = best.id; u.targetPos = null; cnt.set(best.id, (cnt.get(best.id) || 0) + 1);
        }
        u.tgtT22 = gameTime;
    }
    return true;
}
function aiArmy22(fac, dt) {
    const a = fac.army22; if (!a || a.mode === 'idle') return;
    a.t = (a.t || 0) + dt; if (a.t < 0.8) return; a.t = 0;
    const fId = fac.id, tc = buildings.find(b => b.owner === fId && b.type === 'town_center');
    let army = units.filter(u => u.owner === fId && u.army22);
    if (!army.length) { a.mode = 'idle'; return; }
    if (a.mode === 'retreat') {
        const home = tc ? army.filter(u => Math.hypot(u.x - tc.x, u.y - tc.y) < 380).length : army.length;
        if (gameTime > a.until || home >= army.length * 0.7) { army.forEach(u => { delete u.army22; }); a.mode = 'idle'; }
        return;
    }
    // reinforcements: soldiers waiting at home join an ongoing raid
    const idleHome = units.filter(u => u.owner === fId && !u.army22 && u.type !== 'villager' && !UNIT_DEFS[u.type].canGather && !UNIT_DEFS[u.type].isPriest && u.state === 'idle');
    if (idleHome.length >= 4) { idleHome.forEach(u => { u.army22 = true; }); army = army.concat(idleHome); a.start = Math.max(a.start, army.length); }
    // stuck units (blocked by walls, water...) drop that target for a while
    army.forEach(u => {
        if (u.state !== 'attacking') { u.still22 = 0; return; }
        if (u.lx22 !== undefined && Math.hypot(u.x - u.lx22, u.y - u.ly22) < 6) u.still22 = (u.still22 || 0) + 1; else u.still22 = 0;
        u.lx22 = u.x; u.ly22 = u.y;
        if (u.still22 >= 5) {
            const tg = units.find(x => x.id === u.targetEntityId) || buildings.find(x => x.id === u.targetEntityId);
            if (tg && Math.hypot(tg.x - u.x, tg.y - u.y) > u.range + (tg.size ? tg.size / 2 : tg.radius || 10) + 14) {
                (u.ban22 || (u.ban22 = {}))[tg.id] = gameTime + 25; u.stuck22 = gameTime; u.still22 = 0; u.tgtT22 = 0;
            }
        }
    });
    // would we win this fight? if not, pull back and come again with more
    let cxs = 0, cys = 0; army.forEach(u => { cxs += u.x; cys += u.y; }); cxs /= army.length; cys /= army.length;
    let mine = 0, foe = 0;
    army.forEach(u => { mine += u.hp * (u.atk + 2); });
    units.forEach(e => { if (!isAllied(e.owner, fId) && !UNIT_DEFS[e.type].canGather && Math.hypot(e.x - cxs, e.y - cys) < 520) foe += e.hp * (e.atk + 2); });
    buildings.forEach(b => { if (!isAllied(b.owner, fId) && (b.type === 'castle' || b.type === 'watch_tower' || b.type === 'town_center') && b.built && Math.hypot(b.x - cxs, b.y - cys) < 420) foe += (b.type === 'castle' ? 9000 : b.type === 'town_center' ? 5000 : 2500); });
    const sieged = army.some(u => UNIT_DEFS[u.type].isSiege);
    if (tc && foe > 0 && mine < foe * (sieged ? 0.3 : 0.45) && gameTime - (a.since || 0) > 6) {
        a.mode = 'retreat'; a.until = gameTime + 40; a.minArmy = Math.min(24, Math.ceil(a.start * 1.3) + 1);
        army.forEach(u => { u.state = 'moving'; u.targetEntityId = null; u.targetPos = { x: tc.x + (Math.random() - 0.5) * 140, y: tc.y + (Math.random() - 0.5) * 140 }; });
        if (!isAllied(fId, 'player')) showToast(`${fac.name} pulls its army back to regroup`, 'amber');
        return;
    }
    if (!retarget22(fac, army, false)) { army.forEach(u => { delete u.army22; }); a.mode = 'idle'; a.minArmy = 5; }
}
const _ai22 = updateEnemyAI;
updateEnemyAI = function (fac, dt) {
    _ai22(fac, dt);
    try { aiArmy22(fac, dt); } catch (e) { console.error(e); }
};

// ------------------------------------------------------------ start-up
function init22() {
    buildSettings22(); initBars22();
    // the in-game buttons
    document.getElementById('btn-autoscout')?.addEventListener('click', () => setAutoScout22(!sc22.on));
    document.getElementById('btn-autogather')?.addEventListener('click', () => setAutoGather22(!ag22.on));
    document.getElementById('btn-settings-ingame')?.addEventListener('click', toggleSettings22);
    // apply saved options
    pixel19 = !!S22.pixel; zoomEnabled = !!S22.zoomOn;
    const zc = document.getElementById('setting-zoom-enabled'); if (zc) zc.checked = zoomEnabled;
    const sr = document.getElementById('setting-resolution'); if (sr && S22.res && S22.res !== 'auto') { sr.value = S22.res; sr.dispatchEvent(new Event('change')); }
    applyStyle22(); refreshHotkeys22();
    // codex entry
    const help = document.getElementById('help-modal');
    if (help && !help.querySelector('.codex22')) { const n = document.createElement('div'); n.className = 'codex22'; n.style.cssText = 'margin-top:10px;font-size:12px;color:#f2d27a;line-height:1.5'; n.innerHTML = '<b>New:</b> ⚙️ Settings (<span class="s22-hkhint" data-act="settings"></span>) — hotkeys, scroll speed, resource bar style · 🧭 Auto Scout (<span class="s22-hkhint" data-act="autoScout"></span>) · 🌾 Auto Gather (<span class="s22-hkhint" data-act="autoGather"></span>) · Pause (<span class="s22-hkhint" data-act="pause"></span>)'; const target = help.querySelector('.medieval-panel') || help; target.appendChild(n); refreshHotkeys22(); }
}
if (document.readyState === 'complete') setTimeout(init22, 0); else window.addEventListener('load', () => setTimeout(init22, 50));
