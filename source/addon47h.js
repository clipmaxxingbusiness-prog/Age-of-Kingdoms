// ======================================================================
// v47.1 — LOW-KEY MENU + painted menu backgrounds (one of five scenes each launch)
// ======================================================================
(function () {
    const css = `
#m29 .b{background:linear-gradient(180deg,rgba(38,30,24,.82),rgba(22,17,13,.86))!important;border:1px solid rgba(217,178,94,.28)!important;border-radius:8px!important;color:#eadfc4!important;
  box-shadow:0 4px 14px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,236,190,.07)!important;backdrop-filter:blur(6px);text-shadow:none!important;overflow:hidden}
#m29 .b:before{inset:0!important;border:0!important;border-left:3px solid rgba(160,52,40,.75)!important;border-radius:8px 0 0 8px!important}
#m29 .b:hover:not(.off){filter:none!important;transform:translateX(4px)!important;background:linear-gradient(180deg,rgba(52,42,32,.9),rgba(30,24,18,.92))!important;border-color:rgba(217,178,94,.7)!important;box-shadow:0 6px 18px rgba(0,0,0,.55),0 0 0 1px rgba(217,178,94,.15)!important}
#m29 .b small{color:#b9a98a!important;opacity:1!important}
#m29 .b svg{filter:none!important;opacity:.9}
#m29 .b.off{opacity:.55;background:rgba(30,26,22,.7)!important;box-shadow:none!important}
`;
    const st = document.createElement('style'); st.id = 'menu47'; st.textContent = css; document.head.appendChild(st);

    const SCENES = [
        { name: 'dusk keep', sp: { tone: 'dusk', ground: 'land', horizon: .62, mountains: 1.3, sunX: .3, sunH: .12, clouds: 9, items: [
            { k: 'castle', x: .66, y: .72, s: 2.7, col: '#2a2430', flag: true }, { k: 'tree', x: .1, y: .9, s: 3 }, { k: 'tree', x: .2, y: .84, s: 2.2 }, { k: 'tree', x: .93, y: .88, s: 2.8 },
            { k: 'army', x: .12, y: .94, w: 14, rows: 2, s: 1.8, col: '#6a2a22', shield: '#c9b27a' }, { k: 'smoke', x: .58, y: .72, s: 1.6 }, { k: 'path', x0: .4, x1: .66 }] } },
        { name: 'fleet at dawn', sp: { tone: 'dawn', ground: 'sea', horizon: .56, mountains: .9, sunX: .62, sunH: .1, clouds: 8, items: [
            { k: 'ship', x: .3, y: .8, s: 2.6, flag: true }, { k: 'ship', x: .62, y: .7, s: 1.9, flag: true }, { k: 'ship', x: .84, y: .64, s: 1.3 }] } },
        { name: 'steppe riders', sp: { tone: 'day', ground: 'land', horizon: .55, mountains: .8, sunX: .78, sunH: .3, clouds: 11, items: [
            { k: 'army', x: .12, y: .86, w: 12, rows: 2, s: 2.2, col: '#3a2a1a', horse: true, dir: 1 }, { k: 'army', x: .55, y: .7, w: 10, rows: 2, s: 1.4, col: '#3a2a1a', horse: true, dir: 1 },
            { k: 'tent', x: .8, y: .64, s: 2 }, { k: 'tent', x: .88, y: .68, s: 1.6 }, { k: 'flag', x: .46, y: .8, s: 2.4, col: '#a8201a' }] } },
        { name: 'winter siege', sp: { tone: 'storm', ground: 'snow', horizon: .58, mountains: 1.5, sunX: .5, sunH: .2, clouds: 10, items: [
            { k: 'castle', x: .72, y: .66, s: 2.2, col: '#2c313a', flag: true }, { k: 'tent', x: .18, y: .8, s: 2.4 }, { k: 'tent', x: .3, y: .86, s: 2.1, col: '#c9b996' }, { k: 'fire', x: .24, y: .9, s: 1.4 },
            { k: 'smoke', x: .24, y: .88, s: 1.4 }, { k: 'treb', x: .46, y: .76, s: 2.2 }] } },
        { name: 'night camp', sp: { tone: 'night', ground: 'land', horizon: .6, mountains: 1.4, sunX: .75, sunH: .3, clouds: 4, items: [
            { k: 'tent', x: .2, y: .78, s: 2.8 }, { k: 'tent', x: .38, y: .86, s: 2.4 }, { k: 'fire', x: .3, y: .92, s: 2 }, { k: 'hero', x: .56, y: .9, s: 2.6, cloak: '#7a1c16' }, { k: 'tree', x: .9, y: .8, s: 3 }, { k: 'tree', x: .96, y: .86, s: 2.4 }, { k: 'flag', x: .7, y: .84, s: 2.6, col: '#7a1c16' }] } }
    ];
    function paint() {
        try {
            const img = document.getElementById('menu-bg-image'); if (!img || !window.paintScene33) return;
            const k = Math.floor(Math.random() * SCENES.length), sc = SCENES[k];
            const cv = document.createElement('canvas'); window.paintScene33(cv, Object.assign({ w: 1600, h: 900, seed: 11 + k * 7, noFrame: true }, sc.sp));
            img.src = cv.toDataURL('image/jpeg', 0.88); img.style.filter = 'brightness(.92) saturate(.9)';
        } catch (e) { console.warn('menu bg', e); }
    }
    // (painted backgrounds are kept in the file but switched off — the original menu picture stays)
})();
