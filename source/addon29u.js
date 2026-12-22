// =====================================================================
// v29.0 — new title screen
//   AoE2 Definitive-style: big carved logo, tall menu column, painted backdrop
//   classic AoE2-style: crimson enamel buttons in gold frames, heraldic shields
//   + civilization browser (all crests), tips, embers.  Built with plain CSS (no framework needed)
// =====================================================================
(function () {
    'use strict';
    const ov = document.getElementById('main-menu-overlay'), title = document.getElementById('menu-title-view');
    if (!ov || !title) return;

    // ------------------------------------------------------------------ fonts (they load from Google Fonts when you are online)
    const link = document.createElement('link'); link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Grenze+Gotisch:wght@600;800&family=IM+Fell+English+SC&family=IM+Fell+English:ital@0;1&family=Texturina:wght@500;700;900&family=Abril+Fatface&family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Montserrat:wght@600;800&display=swap';
    document.head.appendChild(link);
    let uid = 0;
    const crestOf = (civ, col) => {
        try {
            let s = window.CREST28('<svg viewBox="0 0 10 10"></svg>', civ, col || '#3b82f6'); const n = ++uid;
            const ids = []; s.replace(/\bid="([^"]+)"/g, (m, i) => { ids.push(i); return m; });
            ids.forEach(i => { s = s.split('id="' + i + '"').join('id="' + i + '_m' + n + '"').split('url(#' + i + ')').join('url(#' + i + '_m' + n + ')').split('href="#' + i + '"').join('href="#' + i + '_m' + n + '"'); });
            return s;
        } catch (e) { return ''; }
    };

    const css = document.createElement('style');
    css.textContent = `
.font-display{font-family:'Texturina','IM Fell English SC',Georgia,serif !important;letter-spacing:.04em}
.font-medieval{font-family:'Texturina','IM Fell English SC',Georgia,serif !important}
#menu-title-view{background:none !important;border:0 !important;box-shadow:none !important;pointer-events:none;max-width:0 !important;min-width:0;margin:0 !important;padding:0 !important;overflow:hidden;visibility:hidden}
#menu-title-view *{visibility:hidden}
#m29{position:fixed;inset:0;z-index:45;display:none;font-family:'IM Fell English',Georgia,serif;color:#f1e2bd;user-select:none;overflow:hidden}
#m29.on{display:block}
#m29:not(.rdy48){visibility:hidden}
#m29 .shade{position:absolute;inset:0;background:
  radial-gradient(ellipse at 70% 55%,rgba(0,0,0,0) 30%,rgba(8,4,1,.55) 100%),
  linear-gradient(90deg,rgba(14,8,3,.93) 0,rgba(18,10,4,.84) 330px,rgba(18,10,4,.25) 560px,rgba(0,0,0,0) 800px)}
#m29 canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:screen}
#m29 .col{position:absolute;left:0;top:0;bottom:0;width:min(400px,92vw);padding:22px 30px 18px;display:flex;flex-direction:column;align-items:stretch;
  background:linear-gradient(90deg,rgba(0,0,0,.35),rgba(0,0,0,0));border-right:1px solid rgba(201,154,59,.35)}
#m29 .col:after{content:'';position:absolute;right:-1px;top:0;bottom:0;width:3px;background:linear-gradient(180deg,#6a4712,#d9ac45 20%,#7a5316 50%,#d9ac45 80%,#6a4712);opacity:.85}
#m29 .logo{text-align:center;margin:4px 0 10px;position:relative}
#m29 .logo .emb{width:74px;height:84px;margin:0 auto 2px;filter:drop-shadow(0 4px 5px rgba(0,0,0,.8))}
#m29 .logo .emb svg{width:100%;height:100%}
#m29 .logo .pre{font-family:'IM Fell English SC',Georgia,serif;letter-spacing:.42em;font-size:13px;color:#d9b567;text-shadow:0 1px 0 #000;margin-bottom:2px}
#m29 .logo .age{white-space:nowrap;font-family:var(--hf);font-weight:600;font-size:25px;letter-spacing:.2em;color:#d8b25a;line-height:1;
  text-shadow:0 -1px 0 #fff0b8,0 1px 0 #6a4510,0 2px 0 #3b2406,0 3px 0 #251503,0 5px 7px rgba(0,0,0,.85)}
#m29 .logo .king{font-family:var(--hf);font-weight:800;font-size:56px;letter-spacing:.04em;color:#e0ba60;line-height:.95;margin-top:-1px;
  text-shadow:0 -1px 0 #fff0b8,0 1px 0 #7a5214,0 2px 0 #5a3a0d,0 3px 0 #3b2406,0 4px 0 #251503,0 6px 8px rgba(0,0,0,.9)}

#m29.tf-victorian .logo .age{font-family:'Playfair Display','Abril Fatface',Georgia,serif;font-style:italic;font-weight:700;letter-spacing:.22em;font-size:28px}
#m29.tf-victorian .logo .king{font-family:'Abril Fatface','Playfair Display',Georgia,serif;font-weight:400;letter-spacing:.01em;font-size:58px}
#m29.tf-sans .logo .age{font-family:'Montserrat','Segoe UI',Arial,sans-serif;font-weight:600;letter-spacing:.5em;font-size:24px}
#m29.tf-sans .logo .king{font-family:'Montserrat','Segoe UI',Arial,sans-serif;font-weight:800;letter-spacing:.06em;font-size:46px;text-transform:uppercase}
#m29 .logo .rule{display:flex;align-items:center;gap:8px;margin:8px 8px 0;color:#c99a3b;font-size:10px}
#m29 .logo .rule i{flex:1;height:1px;background:linear-gradient(90deg,transparent,#c99a3b 40%,#c99a3b 60%,transparent)}
#m29 .logo .tag{font-style:italic;font-size:13.5px;color:#cdb98a;margin-top:5px;text-shadow:0 1px 2px #000}
#m29 .btns{display:flex;flex-direction:column;gap:9px;margin-top:14px}
#m29 .b{position:relative;display:flex;align-items:center;gap:13px;text-align:left;cursor:pointer;padding:11px 14px 11px 12px;border-radius:3px;border:1px solid #14090a;
  font-family:'Texturina','IM Fell English SC',Georgia,serif;font-weight:700;font-size:17px;letter-spacing:.1em;text-transform:uppercase;color:#fbe9b8;text-shadow:0 1px 0 #1a0505,0 0 8px rgba(0,0,0,.6);
  background:linear-gradient(180deg,#9c2a22 0%,#7a1d18 45%,#531210 100%);box-shadow:0 0 0 1px #c99a3b,0 0 0 3px #1c0f05,0 0 0 4px #7a5719,inset 0 1px 0 rgba(255,190,150,.45),inset 0 -8px 14px rgba(0,0,0,.35),0 5px 9px rgba(0,0,0,.6);transition:transform .12s,filter .12s}
#m29 .b:before{content:'';position:absolute;inset:3px;border-radius:2px;border:1px solid rgba(255,214,140,.28);pointer-events:none}
#m29 .b:hover:not(.off){filter:brightness(1.2) saturate(1.1);transform:translateX(5px);box-shadow:0 0 0 1px #f0cf74,0 0 0 3px #1c0f05,0 0 0 4px #c99a3b,0 0 20px rgba(255,190,80,.45),inset 0 1px 0 rgba(255,190,150,.5),0 5px 9px rgba(0,0,0,.6)}
#m29 .b:active:not(.off){transform:translateX(3px) scale(.99)}
#m29 .b svg{width:26px;height:26px;flex:none;filter:drop-shadow(0 1px 1px #000)}
#m29 .b small{display:block;font-family:'IM Fell English',Georgia,serif;font-style:italic;font-weight:400;font-size:12px;letter-spacing:.02em;text-transform:none;color:#f0cf9a;opacity:.85;margin-top:1px}
#m29 .b.off{cursor:default;background:linear-gradient(180deg,#6d6a66 0%,#4d4a47 50%,#33312f 100%);color:#bdb8ae;box-shadow:0 0 0 1px #8a8378,0 0 0 3px #1c1a18,0 0 0 4px #5a554c,inset 0 1px 0 rgba(255,255,255,.2),0 5px 9px rgba(0,0,0,.6)}
#m29 .b.off small{color:#a9a396}
#m29 .foot{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;font-family:'IM Fell English SC',Georgia,serif;font-size:11px;letter-spacing:.25em;color:#a98d52;text-transform:uppercase}
#m29 .tip{position:absolute;right:28px;bottom:112px;width:min(420px,40vw);padding:14px 20px 14px 20px;border-radius:4px;
  background:linear-gradient(180deg,rgba(247,232,192,.95),rgba(226,203,150,.95));color:#2e1d0b;border:1px solid #5e4115;box-shadow:0 0 0 2px #1a0f04,0 0 0 4px #b98c34,0 12px 26px rgba(0,0,0,.65),inset 0 0 28px rgba(120,80,20,.35);font-size:15.5px;line-height:1.35}
#m29 .tip b{display:block;font-family:'Texturina','IM Fell English SC',Georgia,serif;letter-spacing:.2em;font-size:11px;text-transform:uppercase;color:#7a1d18;margin-bottom:4px}
#m29 .strip{position:absolute;left:402px;right:0;bottom:0;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;align-content:flex-end;gap:5px 6px;padding:10px 24px 10px 18px;
  background:linear-gradient(0deg,rgba(10,5,2,.94) 55%,rgba(10,5,2,0));overflow:hidden}
#m29 .strip .sh{width:var(--sw,40px);height:calc(var(--sw,40px)*1.12);flex:none;opacity:.8;cursor:pointer;filter:drop-shadow(0 3px 3px rgba(0,0,0,.8));transition:transform .2s,opacity .2s}
#m29 .strip .sh:hover{opacity:1;transform:translateY(-6px) scale(1.25);z-index:2}
#m29 .strip .sh svg{width:100%;height:100%}
#civ29{position:fixed;inset:0;z-index:100001;display:none;align-items:center;justify-content:center;background:rgba(8,5,2,.82);font-family:'IM Fell English',Georgia,serif}
#civ29.on{display:flex}
#civ29 .box{position:relative;width:min(1080px,96vw);height:min(660px,92vh);display:grid;grid-template-columns:1fr 340px;border-radius:8px;border:3px solid #c99a3b;box-shadow:0 0 0 2px #2a1707,0 0 0 6px #7e5a1d,0 0 0 8px #1a0f04,0 24px 60px rgba(0,0,0,.85);
  background:linear-gradient(180deg,#31231a,#1a110b);overflow:hidden;color:#f1e2bd}
#civ29 .grid{padding:16px;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:12px;align-content:start}
#civ29 .grid div{cursor:pointer;text-align:center;font-size:12.5px;line-height:1.1;padding:6px 2px;border-radius:4px;border:1px solid transparent}
#civ29 .grid div:hover,#civ29 .grid div.sel{background:rgba(201,154,59,.18);border-color:#c99a3b}
#civ29 .grid svg{width:78px;height:70px;display:block;margin:0 auto 3px;filter:drop-shadow(0 2px 2px #000)}
#civ29 .side{padding:18px 20px;border-left:2px solid #7e5a1d;background:rgba(0,0,0,.28);overflow-y:auto;font-size:15px;line-height:1.35}
#civ29 .side h3{font-family:'Texturina',Georgia,serif;font-size:26px;margin:0 0 6px;color:#f3cf7a;letter-spacing:.06em}
#civ29 .side .big svg{width:250px;height:190px;display:block;margin:0 auto 8px;filter:drop-shadow(0 3px 3px #000)}
#civ29 .side p{margin:6px 0;white-space:pre-line}
#civ29 .side .k{font-family:'Texturina',Georgia,serif;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#d9ac45;margin-top:10px}
#civ29 .x{position:absolute;right:12px;top:8px;cursor:pointer;font-size:26px;color:#e6c675;z-index:3;line-height:1}
@media (max-width:900px){#m29 .tip{display:none}#m29 .strip{left:0}#civ29 .box{grid-template-columns:1fr}#civ29 .side{display:none}}
`;
    document.head.appendChild(css);

    // ------------------------------------------------------------------ the screen
    const SV = {
        swords: '<svg viewBox="0 0 32 32"><g fill="none" stroke="#f3cf7a" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l14 14M26 6L12 20"/><path d="M4 22l6 6M28 22l-6 6M3 27l3-3M29 27l-3-3"/></g><g fill="#fbe9b8"><circle cx="6" cy="6" r="1.8"/><circle cx="26" cy="6" r="1.8"/></g></svg>',
        scroll: '<svg viewBox="0 0 32 32"><path d="M7 5h17a3 3 0 013 3v16a3 3 0 01-3 3H10a3 3 0 01-3-3z" fill="#e9d3a1" stroke="#f3cf7a" stroke-width="1.6"/><path d="M11 11h11M11 15h11M11 19h7" stroke="#6b4a1e" stroke-width="1.6" stroke-linecap="round"/></svg>',
        horn: '<svg viewBox="0 0 32 32"><path d="M4 20c10 1 14-4 20-12l3 4c-3 9-10 14-21 14z" fill="#e9c872" stroke="#3a2406" stroke-width="1.4"/><circle cx="26" cy="9" r="2.4" fill="#d6b65e"/></svg>',
        book: '<svg viewBox="0 0 32 32"><path d="M5 7c4-2 8-2 11 1 3-3 7-3 11-1v18c-4-2-8-2-11 1-3-3-7-3-11-1z" fill="#e9d3a1" stroke="#f3cf7a" stroke-width="1.5"/><path d="M16 8v18" stroke="#6b4a1e" stroke-width="1.5"/></svg>',
        shield: '<svg viewBox="0 0 32 32"><path d="M16 2.5l12 4.2v9.6c0 7.2-5.2 11.6-12 13.7C9.2 27.9 4 23.5 4 16.3V6.7z" fill="#a8181a" stroke="#f3cf7a" stroke-width="1.9"/><path d="M16 5.8l8.6 3v7.4c0 5.2-3.7 8.6-8.6 10.3-4.9-1.700-8.6-5.100-8.6-10.300V8.8z" fill="none" stroke="#f3cf7a" stroke-width=".9" opacity=".7"/><path d="M16 7v18" stroke="#f3cf7a" stroke-width="1.7"/><path d="M8.500 13.500h15" stroke="#f3cf7a" stroke-width="1.700"/><circle cx="16" cy="13.500" r="2.200" fill="#f3cf7a" stroke="#7a1d18" stroke-width=".8"/></svg>',
        gear: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="5" fill="none" stroke="#f3cf7a" stroke-width="2.4"/><g stroke="#f3cf7a" stroke-width="3.6" stroke-linecap="round"><path d="M16 4v4M16 24v4M4 16h4M24 16h4M7.5 7.5l2.8 2.8M21.7 21.7l2.8 2.8M7.5 24.5l2.8-2.8M21.7 10.3l2.8-2.8"/></g></svg>'
    };
    const emblemCivs = Object.keys(CIV_DEFS); const syncCivs = () => { emblemCivs.length = 0; Object.keys(CIV_DEFS).forEach(k => emblemCivs.push(k)); };
    const root = document.createElement('div'); root.id = 'm29'; setTimeout(() => { root.classList.add('rdy48'); document.documentElement.classList.add('rdy48h'); }, 6000);   // v48: stays invisible until the last menu style has loaded
    root.innerHTML = `<div class="shade"></div><canvas></canvas>
<div class="col">
  <div class="logo"><div class="emb"></div><div class="age">EMPIRES AT WAR:</div><div class="king">Medieval</div>
    <div class="rule"><i></i><span>◆</span><i></i></div></div>
  <div class="btns">
    <div class="b" data-go="sp">${SV.swords}<span>Single Player<small>Skirmish against the AI, up to 7 rivals</small></span></div>
    <div class="b off" data-go="camp">${SV.scroll}<span>Campaigns<small>Coming soon</small></span></div>
    <div class="b off" data-go="mp">${SV.horn}<span>Multiplayer<small>Not in this version</small></span></div>
    <div class="b" data-go="learn">${SV.book}<span>Learn to Play<small>Controls and tips</small></span></div>
    <div class="b" data-go="civs">${SV.shield}<span>Civilizations<small>All ${emblemCivs.length} peoples, units and wonders</small></span></div>
    <div class="b" data-go="set">${SV.gear}<span>Settings<small>Sound, graphics, comforts</small></span></div>
  </div>
  <div class="foot"><span>Beta 0.3.1</span><span>A student project</span></div>
</div>
<div class="tip"><b>Did you know?</b><span></span></div>
<div class="strip"></div>`;
    document.body.appendChild(root);
    const cv = root.querySelector('canvas'), tipEl = root.querySelector('.tip span'), strip = root.querySelector('.strip');

    const TIPS = [
        'Press H in a game to open the Royal Levy. Every rank and every new age gives you a Writ to spend on a coin.',
        'Gold coins in the Royal Levy are for you, green coins help your whole team, and purple coins can be sent again and again.',
        'The population limit can be 200, 300, 500 or 1000. Build many houses: a house now holds 10 people.',
        'A Tavern hires mercenaries from peoples who share your religion. Trade Posts on the map pay gold or let you hire natives.',
        'Every civilization trains its own unique unit in the Castle. Reach the Castle Age and build one.',
        'Walls are built by dragging: click, drag, click again. Leave a Gate so your own army can get out.',
        'Houses give 10 population. Keep building them before you are blocked.',
        'Hit G while placing a building to see the grid. P turns pixel mode on or off.',
        'Cliffs and mountains cannot be crossed. Look for passes between the rocks.',
        'The Aztecs, Maya, Inca, Muisca and Tupi have no horses. Their Eagle Scouts walk instead.',
        'A Wonder standing for 10 minutes wins the game. Destroy it or defend it.',
        'Spearmen are strong against cavalry. Skirmishers are strong against archers.',
        'Press Shift while scrolling to move the camera twice as fast.',
        'Open Civilizations on the title screen to read every bonus before you pick.'
    ];
    let tipI = Math.floor(Math.random() * TIPS.length);
    const setTip = () => { tipEl.textContent = TIPS[tipI++ % TIPS.length]; };
    setTip(); setInterval(() => { if (root.classList.contains('on')) setTip(); }, 9000);

    // emblem and crest strip: a different one each visit
    const pick = n => { const a = emblemCivs.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
    function fill() {
        syncCivs(); try { const sm = root.querySelector('[data-go="civs"] small'); if (sm) sm.textContent = `All ${emblemCivs.length} peoples, units and wonders`; } catch (e) { }
        root.querySelector('.emb').innerHTML = crestOf(pick(1)[0], '#3b82f6');
        const keys = emblemCivs.slice().sort((x, y) => CIV_DEFS[x].name.localeCompare(CIV_DEFS[y].name));
        const avail = Math.max(300, innerWidth - (innerWidth < 900 ? 44 : 444)), maxH = Math.min(150, innerHeight * 0.22);
        const per = Math.ceil(keys.length / 2);
        const sw = Math.max(16, Math.min(32, Math.floor((avail - 30) / per) - 6)), side = Math.max(10, Math.floor((avail - (per * (sw + 6) - 6)) / 2));
        strip.style.paddingLeft = (side + 12) + 'px'; strip.style.paddingRight = (side + 24) + 'px';
        strip.style.setProperty('--sw', sw + 'px');
        /* Beta 0.3.1: the strip of civ crests along the bottom is gone */ strip.style.display = 'none';
        const tp = root.querySelector('.tip'); if (tp) tp.style.bottom = '22px';
    }


    // ------------------------------------------------------------------ title font choice (Settings)
    const TF = { victorian: 'Victorian (main)', gothic: 'Gothic', sans: 'Sans-serif' };
    const getTF = () => { try { return localStorage.getItem('aok_titlefont') || 'victorian'; } catch (e) { return 'victorian'; } };
    const applyTF = v => { root.classList.remove('tf-gothic', 'tf-victorian', 'tf-sans'); root.classList.add('tf-' + v); document.documentElement.classList.remove('hf-gothic', 'hf-victorian', 'hf-sans'); document.documentElement.classList.add('hf-' + v); };
    applyTF(getTF());
    function addFontSetting() {
        const pages = document.querySelectorAll('.s22-page'); if (pages.length < 4) return false;
        const page = pages[3]; if (page.querySelector('#tf29row')) return true;
        const r = document.createElement('div'); r.className = 's22-row'; r.id = 'tf29row';
        r.innerHTML = '<div class="s22-lab"><b>Title font</b><small>The lettering on the title screen and the big headings. Victorian is the main look; Gothic is a second choice.</small></div><div class="s22-ctl"></div>';
        const sel = document.createElement('select'); sel.id = 'setting-titlefont';
        Object.keys(TF).forEach(k => { const o = document.createElement('option'); o.value = k; o.textContent = TF[k]; sel.appendChild(o); });
        sel.value = getTF();
        sel.addEventListener('change', () => { try { localStorage.setItem('aok_titlefont', sel.value); } catch (e) { } applyTF(sel.value); });
        r.lastChild.appendChild(sel); page.insertBefore(r, page.firstChild.nextSibling || null); return true;
    }
    let tfTries = 0; const tfTimer = setInterval(() => { if (addFontSetting() || ++tfTries > 60) clearInterval(tfTimer); }, 500);

    // ------------------------------------------------------------------ buttons
    const click = id => { const e = document.getElementById(id); if (e) e.click(); };
    root.addEventListener('click', e => {
        const b = e.target.closest('.b'); if (!b) return;
        try { SoundEngine.unlock(); SoundEngine.playSFX('ui'); } catch (x) { }
        const go = b.dataset.go;
        if (go === 'sp') click('btn-menu-singleplayer');
        else if (go === 'set') click('btn-menu-settings');
        else if (go === 'camp') click('btn-menu-campaign28');
        else if (go === 'learn') { const m = document.getElementById('help-modal'); if (m) m.classList.remove('hidden'); }
        else if (go === 'civs') openCivs();
        else if (go === 'mp') { try { showToast('Multiplayer is not part of this version.', 'amber'); } catch (x) { } }
    });
    // the old title button for campaigns may not be wired yet: make sure the coming-soon board opens
    const campBoard = () => document.getElementById('camp28');
    root.querySelector('[data-go="camp"]').addEventListener('click', () => { const c = campBoard(); if (c) c.classList.add('on'); });

    // ------------------------------------------------------------------ civilization browser
    const civ = document.createElement('div'); civ.id = 'civ29';
    civ.innerHTML = `<div class="box"><div class="x">×</div><div class="grid"></div><div class="side"></div></div>`;
    document.body.appendChild(civ);
    const grid = civ.querySelector('.grid'), side = civ.querySelector('.side');
    function showCiv(k) {
        const d = CIV_DEFS[k]; if (!d) return;
        [...grid.children].forEach(c => c.classList.toggle('sel', c.dataset.k === k));
        const uus = Object.keys(UNIT_DEFS).filter(u => UNIT_DEFS[u].isUnique === k).map(u => UNIT_DEFS[u].name);
        const w = (window.WONDER29 || {})[k];
        let txt = (d.bonusText || '').replace(/</g, '&lt;');
        side.innerHTML = `<div class="big">${crestOf(k, '#3b82f6')}</div><h3>${d.name}</h3>
<div class="k">Unique unit</div><p>${uus.join(', ') || '—'}</p>${w ? `<div class="k">Wonder</div><p>${w}</p>` : ''}<div class="k">Bonuses</div><p>${txt}</p>`;
    }
    strip.addEventListener('click', e => { const t = e.target.closest('.sh'); if (t) { openCivs(); showCiv(t.dataset.k); } });
    let rzT; addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { if (root.classList.contains('on')) fill(); }, 200); });
    function openCivs() {
        if (!grid.children.length) {
            const keys = Object.keys(CIV_DEFS).sort((a, b) => CIV_DEFS[a].name.localeCompare(CIV_DEFS[b].name));
            grid.innerHTML = keys.map(k => `<div data-k="${k}">${crestOf(k, '#3b82f6')}${CIV_DEFS[k].name}</div>`).join('');
            grid.addEventListener('click', e => { const t = e.target.closest('[data-k]'); if (t) showCiv(t.dataset.k); });
            showCiv(keys[0]);
        }
        civ.classList.add('on');
    }
    civ.addEventListener('click', e => { if (e.target === civ || e.target.classList.contains('x')) civ.classList.remove('on'); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && civ.classList.contains('on')) { civ.classList.remove('on'); e.stopPropagation(); } }, true);

    // ------------------------------------------------------------------ show only while the old title view would be shown
    function sync() {
        const vis = !title.classList.contains('hidden') && !ov.classList.contains('hidden') && ov.style.display !== 'none' && typeof gameStarted !== 'undefined' && !gameStarted;
        if (vis && !root.classList.contains('on')) { fill(); root.classList.add('on'); }
        else if (!vis && root.classList.contains('on')) root.classList.remove('on');
    }
    new MutationObserver(sync).observe(title, { attributes: true, attributeFilter: ['class', 'style'] });
    new MutationObserver(sync).observe(ov, { attributes: true, attributeFilter: ['class', 'style'] });
    setInterval(sync, 400); sync();

    // ------------------------------------------------------------------ embers drifting over the painting
    const g = cv.getContext('2d'); let parts = [];
    function size() { cv.width = innerWidth; cv.height = innerHeight; }
    size(); addEventListener('resize', size);
    function spawn() { return { x: Math.random() * cv.width, y: cv.height + 10, vx: (Math.random() - 0.3) * 0.35, vy: -(0.25 + Math.random() * 0.7), r: 0.8 + Math.random() * 1.9, life: 0, max: 380 + Math.random() * 420, ph: Math.random() * 6 }; }
    for (let i = 0; i < 46; i++) { const p = spawn(); p.y = Math.random() * cv.height; p.life = Math.random() * p.max; parts.push(p); }
    function frame() {
        requestAnimationFrame(frame);
        if (!root.classList.contains('on')) return;
        g.clearRect(0, 0, cv.width, cv.height);
        for (const p of parts) {
            p.life++; p.x += p.vx + Math.sin(p.life * 0.02 + p.ph) * 0.3; p.y += p.vy;
            if (p.life > p.max || p.y < -10) Object.assign(p, spawn());
            const a = Math.sin(Math.PI * p.life / p.max) * 0.85, gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
            gr.addColorStop(0, `rgba(255,214,120,${a})`); gr.addColorStop(0.35, `rgba(255,140,40,${a * 0.45})`); gr.addColorStop(1, 'rgba(255,100,20,0)');
            g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, p.r * 5, 0, 6.3); g.fill();
        }
    }
    frame();
    // slow push-in on the painting
    const img = document.getElementById('menu-bg-image');
    if (img) { img.style.transition = 'transform 40s ease-out'; img.style.transform = 'scale(1.02)'; setTimeout(() => { img.style.transform = 'scale(1.09)'; }, 60); }
    console.log('v29 menu ok');
})();
