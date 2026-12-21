// v28.0 — "Random" button as the first entry of the civ picker (players and every AI)
(function () {
    if (typeof openCivPicker16 !== 'function') return;
    const _open = openCivPicker16;
    openCivPicker16 = function (current, color, onPick, anchor) {
        _open(current, color, onPick, anchor);
        const panel = document.getElementById('civ-picker-16'); if (!panel || panel.querySelector('.rnd28')) return;
        const grid = panel.children[0], info = panel.children[1]; if (!grid || !info) return;
        const cell = document.createElement('button'); cell.type = 'button'; cell.className = 'rnd28';
        cell.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 2px 5px;border-radius:8px;cursor:pointer;background:transparent;border:2px solid transparent;font-family:inherit;min-width:0;';
        cell.innerHTML = `<div style="width:92px;height:96px;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 3px 3px rgba(0,0,0,0.45))"><svg viewBox="0 0 100 100" style="width:84px;height:84px"><defs><linearGradient id="rg28" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".35" stop-color="#e0b04a"/><stop offset=".65" stop-color="#8a5c1c"/><stop offset="1" stop-color="#e8bf55"/></linearGradient><radialGradient id="rb28" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#3a3a40"/><stop offset=".55" stop-color="#121214"/><stop offset="1" stop-color="#000"/></radialGradient></defs><circle cx="50" cy="50" r="46" fill="url(#rg28)" stroke="#1a0f04" stroke-width="2"/><circle cx="50" cy="50" r="38" fill="url(#rb28)" stroke="#1a0f04" stroke-width="2"/><circle cx="50" cy="50" r="36" fill="none" stroke="rgba(255,225,140,.55)" stroke-width="1.2"/><text x="50" y="66" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-weight="900" font-size="52" fill="url(#rg28)" stroke="#3a2208" stroke-width="1.2">?</text></svg></div><div style="font-size:12px;font-weight:bold;color:#f2c94c;text-shadow:0 1px 2px #000;text-align:center;line-height:1.1">Random</div>`;
        const base = info.innerHTML;
        cell.onmouseenter = () => { cell.style.background = 'rgba(212,175,55,0.20)'; info.innerHTML = '<div style="font-size:18px;font-weight:bold;color:#facc15;margin-bottom:8px">Random</div><div>A civilization is picked for you at random.</div>'; };
        cell.onmouseleave = () => { cell.style.background = 'transparent'; info.innerHTML = base; };
        cell.onclick = () => {
            try { SoundEngine.unlock(); SoundEngine.playSFX('ui'); } catch (e) { }
            const keys = Object.keys(CIV_DEFS), k = keys[Math.floor(Math.random() * keys.length)];
            panel.remove(); onPick(k);
        };
        grid.insertBefore(cell, grid.firstChild);
    };
})();
