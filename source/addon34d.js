// v39: pause button next to the age tab + wood-and-gold pause menu (auto scout / auto gather / settings / codex live there)
(function () {
    const age = document.getElementById('age-display'); if (!age) return;
    const pill = age.parentElement;
    const css = document.createElement('style'); css.textContent = `
#btn-pause34{margin-left:2px;padding:3px 11px;border-radius:5px;font-family:'Texturina',Georgia,serif;font-weight:700;font-size:13px;letter-spacing:.08em;color:#f6dc92;cursor:pointer;
 background:linear-gradient(180deg,#5b3d1e,#2a1a0b);border:1px solid #c79a44;box-shadow:inset 0 1px 0 rgba(255,225,150,.25),0 1px 3px #000;white-space:nowrap}
#btn-pause34:hover{background:linear-gradient(180deg,#7a5128,#3a2410);color:#fff0b8}
#btn-pause34.on{border-color:#ffe08a;color:#ffe9a8;box-shadow:0 0 8px rgba(255,210,100,.6)}
#pm34{display:none;position:fixed;inset:0;z-index:44;align-items:center;justify-content:center;background:rgba(8,5,2,.55);backdrop-filter:blur(1.5px)}
#pm34 .box{width:min(340px,88vw);padding:20px 24px 22px;border-radius:10px;text-align:center;color:#f2dca0;
 background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(0,0,0,.1)),repeating-linear-gradient(90deg,#4a3018 0 38px,#42291a 38px 40px,#4d331b 40px 77px,#3a2413 77px 79px);
 border:3px solid #c79a44;box-shadow:0 0 0 2px #2a1a0b,0 0 0 5px #8a6428,0 14px 40px #000,inset 0 0 40px rgba(0,0,0,.45)}
#pm34 h2{margin:0 0 4px;font-family:'Texturina',Georgia,serif;font-size:25px;letter-spacing:.22em;color:#f2cf6e;text-shadow:0 2px 0 #1a0f06,0 0 12px rgba(240,190,80,.35)}
#pm34 .sub{font-size:12px;color:#b89a60;margin-bottom:14px;letter-spacing:.06em}
#pm34 .rule{height:2px;margin:0 0 14px;background:linear-gradient(90deg,transparent,#c79a44,transparent)}
#pm34 .list{display:flex;flex-direction:column;gap:9px}
#pm34 button{display:block;width:100%;margin:0;padding:10px 14px;border-radius:6px;cursor:pointer;font-family:'Texturina',Georgia,serif;font-weight:700;font-size:16px;letter-spacing:.07em;color:#f6dc92;
 background:linear-gradient(180deg,#6a4624,#33200f);border:1px solid #d0a24c;box-shadow:inset 0 1px 0 rgba(255,225,150,.28),0 2px 4px #000;text-align:center}
#pm34 button:hover{background:linear-gradient(180deg,#8a5d2e,#442b14);color:#fff3c4}
#pm34 button.on22{border-color:#7fe08a;color:#c9f5c4;background:linear-gradient(180deg,#3e5a2a,#1f3317);box-shadow:inset 0 0 10px rgba(120,230,130,.25),0 2px 4px #000}
#pm34 button.res{background:linear-gradient(180deg,#b8872d,#6e4a14);color:#2a1706;border-color:#ffe08a;font-size:18px;margin-bottom:6px}
#pm34 button.res:hover{background:linear-gradient(180deg,#d9a53c,#85591a);color:#1a0e04}
#pm34 .hint{margin-top:12px;font-size:11px;color:#a58a58}
#pause22{display:none!important}`;
    document.head.appendChild(css);

    const pb = document.createElement('button'); pb.id = 'btn-pause34'; pb.type = 'button'; pb.title = 'Pause menu (F3)'; pb.textContent = '⏸ Pause';
    pill.insertAdjacentElement('afterend', pb);

    const menu = document.createElement('div'); menu.id = 'pm34';
    menu.innerHTML = '<div class="box"><h2>PAUSED</h2><div class="sub">The realm waits for your command</div><div class="rule"></div><div class="list"><button class="res" id="pm34-resume">▶ Resume</button></div><div class="hint">F3 or Esc to resume</div></div>';
    document.body.appendChild(menu);
    const list = menu.querySelector('.list');
    // move the real buttons (their click handlers and on/off state come with them)
    ['btn-autoscout', 'btn-autogather', 'btn-settings-ingame', 'btn-help'].forEach(id => { const b = document.getElementById(id); if (b) { b.className = ''; list.appendChild(b); } });

    const isPaused = () => { try { return !!paused22; } catch (e) { return false; } };
    const setPaused = v => { try { if (isPaused() !== v) togglePause22(); } catch (e) { } sync(); };
    function sync() {
        const on = isPaused() && gameStarted && !gameOver;
        menu.style.display = on ? 'flex' : 'none'; pb.classList.toggle('on', on); pb.textContent = on ? '▶ Resume' : '⏸ Pause';
    }
    pb.addEventListener('click', () => { try { SoundEngine.playSFX('ui'); } catch (e) { } setPaused(!isPaused()); });
    menu.querySelector('#pm34-resume').addEventListener('click', () => setPaused(false));
    menu.addEventListener('mousedown', e => e.stopPropagation()); menu.addEventListener('contextmenu', e => e.preventDefault());
    // Esc closes the menu (only if no other window is on top of it)
    window.addEventListener('keydown', e => {
        if (e.key === 'Escape' && isPaused() && menu.style.display === 'flex') {
            const open = ['settings-modal', 'help-modal'].some(id => { const m = document.getElementById(id); return m && !m.classList.contains('hidden'); });
            if (!open) { setPaused(false); e.stopImmediatePropagation(); }
        }
    }, true);
    setInterval(sync, 100);
    window.PAUSE34 = { sync, setPaused };
})();
