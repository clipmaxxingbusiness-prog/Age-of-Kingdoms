// 0.5.0 — Ancient Era switch (main menu chip). Off by default.
//   off: late-medieval / Renaissance peoples, iron & coal economy
//   on : all 64 peoples incl. the 17 ancient ones, no iron & coal — everything else (big queues, counters, formations) stays
(function () {
    'use strict';
    const on = !!(window.G64 && G64.ancient);
    const chip = document.createElement('div');
    chip.id = 'ancient-chip64';
    chip.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:60;background:rgba(26,21,16,.92);border:1px solid #8a6d2f;color:#e9d9a8;border-radius:8px;padding:8px 12px;font:600 13px system-ui,sans-serif;cursor:pointer;max-width:290px;box-shadow:0 2px 10px rgba(0,0,0,.5);user-select:none';
    const paint = () => { chip.innerHTML = (on ? '🏺 Ancient Era mode: <span style="color:#7be07b">ON</span>' : '🏺 Ancient Era mode: <span style="color:#d98a8a">OFF</span>') + '<div style="font-weight:400;font-size:11px;opacity:.8;margin-top:3px">' + (on ? 'All 64 peoples, no iron &amp; coal. Click to go back to the Cossacks-style game.' : 'Click to also play the 17 ancient peoples (Romans, Greeks, Huns, Vikings…) without iron &amp; coal.') + '</div>'; };
    paint();
    chip.addEventListener('click', () => {
        if (!confirm(on ? 'Switch back to the late-medieval game with iron & coal?\n\nThe page reloads.' : 'Turn on Ancient Era mode?\n\nAll 64 peoples including the 17 ancient ones become playable, and there is no iron or coal (the other new mechanics stay).\n\nThe page reloads.')) return;
        try { G64.setEra(!on); } catch (e) { }
        try { location.reload(); } catch (e) { }
    });
    document.body.appendChild(chip);
    let sp = null;
    setInterval(() => {
        const m = document.getElementById('main-menu-overlay'); let show = !!(m && getComputedStyle(m).display !== 'none');
        if (show) {      // only on the first menu screen (the one with Single Player), not in the setup screens
            if (!sp || !sp.isConnected) sp = [...m.querySelectorAll('*')].find(e => e.children.length < 3 && /^\s*single player\s*$/i.test(e.textContent || '')) || null;
            show = !!(sp && sp.getBoundingClientRect().width > 0);
        }
        chip.style.display = show ? 'block' : 'none';
        if (window.MOBILE65) { chip.style.left = 'auto'; chip.style.right = '10px'; chip.style.bottom = '8px'; chip.style.maxWidth = '210px'; chip.style.padding = '5px 8px'; chip.style.fontSize = '11px'; const d = chip.querySelector('div'); if (d) d.style.display = 'none'; }
    }, 400);
})();
