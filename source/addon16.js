// ======================================================================
// v16.0 — big civ picker (5 wide), cleaner notifications, Shift = fast scroll
// ======================================================================
function civArticle16(name) { return /^[aeiou]/i.test(name) ? 'an' : 'a'; }

function openCivPicker16(current, color, onPick) {
    const old = document.getElementById('civ-picker-16'); if (old) old.remove();
    const keys = Object.keys(CIV_DEFS).sort((a, b) => CIV_DEFS[a].name.localeCompare(CIV_DEFS[b].name));
    const ov = document.createElement('div'); ov.id = 'civ-picker-16';
    ov.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(8,5,2,0.86);display:flex;align-items:center;justify-content:center;font-family:Cinzel,serif;';
    const panel = document.createElement('div');
    panel.style.cssText = 'display:flex;gap:18px;max-width:96vw;max-height:94vh;background:linear-gradient(#e9e2c2,#d9d0a8);border:3px solid #8a6a2a;border-radius:10px;padding:16px;box-shadow:0 10px 50px #000;';
    const left = document.createElement('div'); left.style.cssText = 'display:flex;flex-direction:column;min-width:0;';
    const title = document.createElement('div'); title.textContent = 'Choose a Civilization'; title.style.cssText = 'font-size:22px;font-weight:bold;color:#4a2c0a;text-align:center;margin-bottom:10px;letter-spacing:2px;';
    const grid = document.createElement('div'); grid.style.cssText = 'display:grid;grid-template-columns:repeat(5,142px);gap:10px 8px;overflow-y:auto;padding:4px 8px 4px 4px;';
    const info = document.createElement('div'); info.style.cssText = 'width:290px;background:#2a1a0d;color:#f3e3b8;border:2px solid #8a6a2a;border-radius:8px;padding:14px;overflow-y:auto;font-size:13px;line-height:1.45;';
    const close = () => { ov.remove(); document.removeEventListener('keydown', onKey, true); };
    const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    const show = k => {
        const c = CIV_DEFS[k];
        info.innerHTML = `<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><div class="cp16-big" style="width:54px">${getCivCrestSVG(k, color)}</div><div style="font-size:20px;font-weight:bold;color:#facc15">${c.name}</div></div>` +
            (c.bonusText || '').split('\n').map(l => `<div style="margin:3px 0">${l.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</div>`).join('');
        info.querySelectorAll('svg').forEach(s => { s.style.width = '54px'; s.style.height = 'auto'; });
    };
    keys.forEach(k => {
        const cell = document.createElement('button'); cell.type = 'button';
        const cur = k === current;
        cell.style.cssText = `display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px 6px;border-radius:8px;cursor:pointer;background:${cur ? 'rgba(212,175,55,0.45)' : 'transparent'};border:2px solid ${cur ? '#b8860b' : 'transparent'};font-family:inherit;`;
        cell.innerHTML = `<div style="width:100px;height:104px;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 3px 3px rgba(0,0,0,0.45))">${getCivCrestSVG(k, color)}</div><div style="font-size:13px;font-weight:bold;color:#2f6b6b;text-align:center;line-height:1.1">${CIV_DEFS[k].name}</div>`;
        cell.querySelector('svg').style.cssText = 'width:98px;height:auto;max-height:104px;';
        cell.onmouseenter = () => { cell.style.background = 'rgba(255,255,255,0.45)'; show(k); };
        cell.onmouseleave = () => { cell.style.background = cur ? 'rgba(212,175,55,0.45)' : 'transparent'; show(current); };
        cell.onclick = () => { try { SoundEngine.unlock(); SoundEngine.playSFX('ui'); } catch (e) {} close(); onPick(k); };
        grid.appendChild(cell);
    });
    left.appendChild(title); left.appendChild(grid);
    panel.appendChild(left); panel.appendChild(info); ov.appendChild(panel);
    ov.addEventListener('mousedown', e => { if (e.target === ov) close(); });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(ov); show(current);
}

function makeCivButton16(civKey, color, onPick) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'civ-btn-16';
    b.title = 'Click to choose a civilization';
    b.style.cssText = 'display:flex;align-items:center;gap:6px;background:#0c0a09;border:1px solid rgba(180,120,40,0.8);border-radius:6px;padding:2px 8px 2px 4px;color:#fde68a;font-size:12px;cursor:pointer;min-width:130px;';
    b.innerHTML = `<span style="width:26px;height:28px;display:inline-flex;align-items:center">${getCivCrestSVG(civKey, color)}</span><span style="flex:1;text-align:left;font-weight:bold">${CIV_DEFS[civKey].name}</span><span style="opacity:.7">▾</span>`;
    b.querySelector('svg').style.cssText = 'width:24px;height:auto;';
    b.onclick = () => { try { SoundEngine.unlock(); SoundEngine.playSFX('ui'); } catch (e) {} openCivPicker16(civKey, color, onPick); };
    return b;
}

function refreshPlayerCivBtn16() {
    const slot = document.getElementById('player-civ-btn-slot'); if (!slot) return;
    slot.innerHTML = '';
    slot.appendChild(makeCivButton16(skirmishConfig.playerCiv, skirmishConfig.playerColor, k => {
        const sel = document.getElementById('select-player-civ'); sel.value = k; sel.dispatchEvent(new Event('change'));
    }));
}

// Shift = double-speed keyboard scrolling
const _us16 = updateSimulation;
updateSimulation = function (dt) {
    if (keysPressed['shift'] && !gameOver) {
        const bx = camera.x, by = camera.y;
        _us16(dt);
        // the original already moved the camera once at normal speed; repeat that same move once more
        const dx = camera.x - bx, dy = camera.y - by;
        camera.x += dx; camera.y += dy; clampCamera();
        return;
    }
    _us16(dt);
};
