// ======================================================================
// Beta 0.3.0 — flags first.  Wherever a people is shown (picker, lobby, viewer, war room ...) it is shown by its flag.
// The old shield emblem remains only where a flag would be too small to read (the title coin, tiny markers).
// ======================================================================
(function () {
    'use strict';
    const orig = window.CREST28; if (!orig || !window.FLAGS34) return;
    let UID52 = 0;
    const flagSvg = civ => {
        try {
            if (typeof CIV_DEFS === 'undefined' || !CIV_DEFS[civ]) return null;
            let s = FLAGS34.svg(civ, true); if (!s) return null;
            s = s.replace(/<svg\b([^>]*)>/, (m, at) => '<svg' + at.replace(/\s(width|height)="[^"]*"/g, '') + ' width="100%" height="100%" preserveAspectRatio="xMidYMid meet" class="flag52">');
            // every copy of a flag must own its ids: a repeated id inside a hidden element makes the later copies draw empty
            const n = ++UID52, ids = [];
            s.replace(/\sid="([^"]+)"/g, (m, i) => { ids.push(i); return m; });
            ids.sort((a, b) => b.length - a.length).forEach(i => { const q = i.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); s = s.replace(new RegExp('id="' + q + '"', 'g'), 'id="' + i + '_u' + n + '"').replace(new RegExp('url\\(#' + q + '\\)', 'g'), 'url(#' + i + '_u' + n + ')').replace(new RegExp('href="#' + q + '"', 'g'), 'href="#' + i + '_u' + n + '"'); });
            return s;
        } catch (e) { return null; }
    };
    window.CREST28 = function (svg, civ, color) {
        if (!window.__keepCrest52 && civ) { const f = flagSvg(civ); if (f) return f; }
        return orig.apply(this, arguments);
    };
    window.FLAG52 = flagSvg;
    // the crown on the age pill becomes the player's flag
    setInterval(() => { try {
        const f = typeof factions !== 'undefined' && factions.player; const pill = document.getElementById('age-display'); if (!f || !pill || !window.gameStarted && typeof gameStarted !== 'undefined' && !gameStarted) return;
        const host = pill.previousElementSibling; if (!host || host.dataset.c52 === f.civ) return; const s = flagSvg(f.civ); if (!s) return;
        host.dataset.c52 = f.civ; host.className = 'noe52'; host.style.cssText = 'display:inline-block;width:34px;height:24px;vertical-align:middle'; host.innerHTML = s;
    } catch (e) { } }, 800);
    const st = document.createElement('style');
    st.textContent = '.flag52{display:block;filter:drop-shadow(0 2px 2px rgba(0,0,0,.55))}#m29 .strip{display:none!important}#player-crest-slot{width:96px!important;height:68px!important;flex:none}#player-crest-slot svg{width:96px;height:68px}div:has(>svg.flag52).w-8{width:64px!important;height:46px!important}';
    document.head.appendChild(st);
})();
