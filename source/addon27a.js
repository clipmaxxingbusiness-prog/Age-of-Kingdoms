// ======================================================================
// v27.0 — INSTANT MUSIC: try to start the moment the page loads; if the browser blocks it, the very first click / key / touch starts it
// ======================================================================
(function () {
    const SE = SoundEngine; let started = false, armed = false, banner = null;
    const showBanner = on => {
        if (on && !banner && !started) { banner = document.createElement('div'); banner.id = 'musicHint27'; banner.textContent = '🔊 Click anywhere to start the music'; banner.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:9999;background:linear-gradient(180deg,#4b3525,#2a1d14);border:2px solid #b98a3e;color:#f2d27a;font:600 14px Georgia,serif;padding:8px 18px;border-radius:6px;box-shadow:0 4px 18px #000;pointer-events:none;animation:mh27 1.1s infinite alternate'; const st = document.createElement('style'); st.textContent = '@keyframes mh27{to{box-shadow:0 0 16px #ffd36b}}'; document.head.appendChild(st); document.body.appendChild(banner); }
        else if (!on && banner) { banner.remove(); banner = null; }
    };
    function gesture() { if (started) return; try { SE.init(); } catch (e) { } if (!SE.musicPlaying) SE.startMusic(); else SE.playCustomTrackOrFallback(); watch(true); }
    function arm() { if (armed) return; armed = true; ['pointerdown', 'mousedown', 'keydown', 'touchstart', 'click'].forEach(ev => window.addEventListener(ev, gesture, { capture: true })); showBanner(true); }
    function watch(fromGesture) {
        const a = SE.audioEl; if (!a) return;
        if (!a.__w27) { a.__w27 = 1; a.addEventListener('playing', () => { started = true; showBanner(false); if (armed) { armed = false; ['pointerdown', 'mousedown', 'keydown', 'touchstart', 'click'].forEach(ev => window.removeEventListener(ev, gesture, { capture: true })); } }); }
        setTimeout(() => { if (!started && a.paused) { SE.musicPlaying = false; arm(); } }, fromGesture ? 1500 : 600);
    }
    let waited = 0;
    function boot() { const ready = typeof SE.playlists.menu[0] === 'string' && SE.playlists.menu[0].startsWith('blob:'); if (!ready && waited++ < 40) return setTimeout(boot, 100); if (SE.muted) return; SE.musicPlaying = false; SE.startMusic(); watch(false); }
    if (document.readyState === 'complete') boot(); else window.addEventListener('load', () => setTimeout(boot, 50));
    // a muted chrome tab / user-muted button must still win
    const _tm = SE.toggleMute.bind(SE); SE.toggleMute = function () { _tm(); if (!SE.muted) { started = false; watch(true); } };
})();
