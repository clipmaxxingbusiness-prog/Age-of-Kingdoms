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
    setInterval(() => { const m = document.getElementById('main-menu-overlay'); chip.style.display = (m && getComputedStyle(m).display !== 'none') ? 'block' : 'none'; }, 400);
})();
