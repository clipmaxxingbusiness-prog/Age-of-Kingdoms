// ======================================================================
// EMPIRES AT WAR: MEDIEVAL — Beta 0.2.0 (part A)  — Rome II-style title screen
//   (Beta 0.3.0: the painted harbour-and-arch scene from addon52c replaces the old world map) + a big gold civ coin
// ======================================================================
(function () {
    'use strict';
    const root = document.getElementById('m29'); if (!root) return;

    // ---------------------------------------------------------------- page pieces
    const css = document.createElement('style'); css.id = 'menu51';
    css.textContent = `
#menu-bg-image{display:none !important}
#m29 .map51{position:absolute;inset:0;overflow:hidden;background:#26301f}
#m29 .map51 canvas{position:absolute;left:50%;top:50%;mix-blend-mode:normal;opacity:0;transition:opacity 1.2s;transform:translate(-50%,-50%)}
#m29 .map51 canvas.on{opacity:1}
#m29 .shade{background:radial-gradient(ellipse at 56% 52%,rgba(0,0,0,0) 45%,rgba(10,14,8,.4) 100%),linear-gradient(90deg,rgba(8,8,6,.55) 0,rgba(8,8,6,.15) 430px,rgba(0,0,0,0) 620px),linear-gradient(180deg,rgba(6,10,20,.40) 0,rgba(6,10,20,0) 190px)!important}
#m29>canvas:not(.mp){display:none !important}
#m29 .col{background:none !important;border-right:0 !important;width:min(380px,92vw) !important;padding:34px 22px 18px 26px !important;justify-content:flex-start}
#m29 .col:after{display:none !important}
#m29 .col .btns{margin-top:0 !important;padding:16px 14px 16px;background:linear-gradient(180deg,rgba(26,26,27,.88),rgba(16,16,17,.9));border:1px solid rgba(201,154,59,.7);box-shadow:0 0 0 1px #0b0b0c,0 0 0 3px rgba(122,87,25,.8),0 12px 30px rgba(0,0,0,.55)}
#m29 .tip{left:430px !important;right:auto !important;bottom:20px !important;width:min(520px,44vw) !important}
#m29 .col .btns:before{content:'';display:block;height:1px;background:linear-gradient(90deg,transparent,#c99a3b,transparent);margin:-4px 0 6px}
#m29 .logo51{position:absolute;left:400px;right:0;top:14px;text-align:center;pointer-events:none}
#m29 .logo51 .age{font-family:var(--hf);font-weight:600;font-size:23px;letter-spacing:.52em;margin-right:-.52em;color:#e3bf68;white-space:nowrap;
  text-shadow:0 -1px 0 #fff3c4,0 1px 0 #6a4510,0 2px 0 #3b2406,0 3px 0 #251503,0 5px 8px rgba(0,0,0,.6)}
#m29 .logo51 .king{font-family:var(--hf);font-weight:800;font-size:clamp(56px,9.2vh,96px);line-height:.98;letter-spacing:.05em;color:#e6c46c;text-transform:uppercase;
  text-shadow:0 -1px 0 #fff3c4,0 1px 0 #7a5214,0 2px 0 #5a3a0d,0 3px 0 #3b2406,0 4px 0 #251503,0 6px 10px rgba(0,0,0,.65)}
#m29.tf-victorian .logo51 .age{font-family:'Playfair Display','Abril Fatface',Georgia,serif;font-style:italic;font-weight:700;letter-spacing:.4em;margin-right:-.4em;font-size:22px}
#m29.tf-victorian .logo51 .king{font-family:'Abril Fatface','Playfair Display',Georgia,serif;font-weight:400;letter-spacing:.02em;font-size:clamp(50px,8.4vh,86px)}
#m29.tf-sans .logo51 .age{font-family:'Montserrat','Segoe UI',Arial,sans-serif;font-weight:600;letter-spacing:.45em;font-size:20px}
#m29.tf-sans .logo51 .king{font-family:'Montserrat','Segoe UI',Arial,sans-serif;font-weight:800;letter-spacing:.05em;font-size:clamp(44px,7.4vh,76px)}
#m29 .logo51 .sub{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:6px;font-family:'IM Fell English SC',Georgia,serif;font-size:15px;letter-spacing:.34em;color:#f0d78e;text-shadow:0 1px 3px #000,0 0 6px rgba(0,0,0,.7)}
#m29 .logo51 .sub i{width:min(130px,12vw);height:1px;background:linear-gradient(90deg,transparent,#e3bf68)}#m29 .logo51 .sub i+span+i{transform:scaleX(-1)}
#m29 .coin51{position:absolute;left:calc(100vw - var(--cd) * .5 - max(3vw,26px));top:calc(58% + 10px);width:var(--cd);height:var(--cd);margin:calc(var(--cd) / -2) 0 0 calc(var(--cd) / -2);--cd:min(32vh,300px);cursor:pointer;perspective:900px;filter:drop-shadow(0 22px 26px rgba(0,0,0,.5))}
#m29 .coin51 .face{position:absolute;inset:0;border-radius:50%;transition:transform .26s ease-in;
  background:radial-gradient(circle at 34% 28%,#fbe8a0 0,#e1b24a 26%,#b9852a 58%,#8a5f19 82%,#6e4a12 100%);
  box-shadow:0 0 0 3px #7a5416,0 0 0 4px rgba(255,235,160,.55),inset 0 0 0 2px rgba(255,240,170,.35),inset 0 0 34px rgba(80,48,4,.75),inset 0 4px 8px rgba(255,248,205,.7)}
#m29 .coin51.flip .face{transform:rotateY(90deg)}
#m29 .coin51 svg.rim51{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
#m29 .coin51 .crest{position:absolute;left:19%;right:19%;top:15%;bottom:15%;display:flex;align-items:center;justify-content:center;filter:url(#gold51) drop-shadow(0 2px 1px rgba(60,35,0,.7))}
#m29 .coin51 .crest svg{width:100%;height:100%}
#m29 .coin51 .nm{position:absolute;left:0;right:0;bottom:-34px;text-align:center;font-family:'IM Fell English SC',Georgia,serif;letter-spacing:.3em;font-size:13px;color:#fff3cf;text-shadow:0 1px 4px #000,0 0 8px #000;opacity:.9;pointer-events:none}
@media (max-width:900px){#m29 .logo51{left:0}#m29 .coin51{left:78%;top:70%;--cd:min(24vh,34vw)}}
`;
    document.head.appendChild(css);

    const map = document.createElement('div'); map.className = 'map51'; const cv = document.createElement('canvas'); map.appendChild(cv); root.insertBefore(map, root.firstChild);
    const logo = root.querySelector('.logo'); const logo51 = document.createElement('div'); logo51.className = 'logo51';
    logo51.innerHTML = '<div class="age">EMPIRES AT WAR:</div><div class="king">Medieval</div><div class="sub"><i></i><span>BETA 0.3</span><i></i></div>'; root.appendChild(logo51); if (logo) logo.style.display = 'none';
    const tag = root.querySelector('.tag'); if (tag) tag.remove();

    // gold gradient-map filter (turns any coloured crest into relief gold)
    const defs = document.createElement('div'); defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    defs.innerHTML = `<svg width="0" height="0"><defs><filter id="gold51" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
<feColorMatrix type="matrix" values=".4 .4 .2 0 0  .4 .4 .2 0 0  .4 .4 .2 0 0  0 0 0 1 0" result="g"/>
<feComponentTransfer in="g" result="gold"><feFuncR type="table" tableValues=".30 .62 .95 1"/><feFuncG type="table" tableValues=".17 .43 .80 .97"/><feFuncB type="table" tableValues=".03 .12 .36 .74"/></feComponentTransfer>
<feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="b"/>
<feSpecularLighting in="b" surfaceScale="5" specularConstant="1" specularExponent="24" lighting-color="#fff6d0" result="spec"><feDistantLight azimuth="235" elevation="50"/></feSpecularLighting>
<feComposite in="spec" in2="SourceAlpha" operator="in" result="si"/>
<feComposite in="gold" in2="si" operator="arithmetic" k1="0" k2="1" k3=".7" k4="0"/></filter></defs></svg>`;
    root.appendChild(defs);

    const coin = document.createElement('div'); coin.className = 'coin51'; root.appendChild(coin);
    let curCiv = null, uid2 = 0;
    function ringSVG(name) {
        const R = 100, id = 'cr51_' + (++uid2); const circ = 2 * Math.PI * 84;
        const txt = (name.toUpperCase() + '   ✦   EMPIRES AT WAR   ✦   ');
        return `<svg class="rim51" viewBox="0 0 200 200"><defs><path id="${id}" d="M100,100 m-84,0 a84,84 0 1,1 168,0 a84,84 0 1,1 -168,0"/></defs>
<circle cx="100" cy="100" r="95.5" fill="none" stroke="#fff0b0" stroke-opacity=".75" stroke-width="3.6" stroke-dasharray=".1 6.0" stroke-linecap="round"/>
<circle cx="100" cy="100" r="95.5" fill="none" stroke="#6e4a12" stroke-opacity=".6" stroke-width="3.6" stroke-dasharray=".1 6.0" stroke-linecap="round" transform="translate(.9 1.1)"/>
<circle cx="100" cy="100" r="90" fill="none" stroke="#6e4a12" stroke-opacity=".75" stroke-width="1.2"/><circle cx="100" cy="100" r="90" fill="none" stroke="#ffeeb0" stroke-opacity=".55" stroke-width=".8" transform="translate(-.5 -.7)"/>
<circle cx="100" cy="100" r="75" fill="none" stroke="#6e4a12" stroke-opacity=".75" stroke-width="1.2"/><circle cx="100" cy="100" r="75" fill="none" stroke="#ffeeb0" stroke-opacity=".55" stroke-width=".8" transform="translate(-.5 -.7)"/>
<text font-family="'Grenze Gotisch','IM Fell English SC',Georgia,serif" font-weight="800" font-size="12.5" fill="#fff0b0" transform="translate(-.6 -.8)"><textPath href="#${id}" textLength="${circ.toFixed(1)}" lengthAdjust="spacing">${txt}</textPath></text>
<text font-family="'Grenze Gotisch','IM Fell English SC',Georgia,serif" font-weight="800" font-size="12.5" fill="#5a3a0a"><textPath href="#${id}" textLength="${circ.toFixed(1)}" lengthAdjust="spacing">${txt}</textPath></text></svg>`;
    }
    function crestHTML(k) {
        try { window.__keepCrest52 = 1; let s; try { s = window.CREST28('<svg viewBox="0 0 10 10"></svg>', k, '#c9a03c'); } finally { window.__keepCrest52 = 0; } const ids = []; s.replace(/\bid="([^"]+)"/g, (m, i) => { ids.push(i); return m; }); const n = ++uid2;
            ids.forEach(i => { s = s.split('id="' + i + '"').join('id="' + i + '_c' + n + '"').split('url(#' + i + ')').join('url(#' + i + '_c' + n + ')').split('href="#' + i + '"').join('href="#' + i + '_c' + n + '"'); }); return s; } catch (e) { return ''; }
    }
    function setCoin(k) { curCiv = k; const d = (typeof CIV_DEFS !== "undefined" ? CIV_DEFS : {})[k]; const nm = d ? d.name : k; coin.innerHTML = `<div class="face">${ringSVG(nm)}<div class="crest">${crestHTML(k)}</div></div><div class="nm">${nm.toUpperCase()}</div>`; }
    function pickCiv() { const ks = Object.keys(typeof CIV_DEFS !== "undefined" ? CIV_DEFS : {}).filter(k => k !== curCiv); return ks[Math.floor(Math.random() * ks.length)]; }
    coin.addEventListener('click', () => { coin.classList.add('flip'); setTimeout(() => { setCoin(pickCiv()); coin.classList.add('flip'); void coin.offsetWidth; coin.classList.remove('flip'); }, 270); });
    window.setMenuCoin51 = setCoin;

    // paint once (after the page has settled so loading is not slowed)
    function layout() {
        const vw = innerWidth, vh = innerHeight, k = Math.max(vw / cv.width, vh / cv.height);
        cv.style.width = Math.round(cv.width * k) + 'px'; cv.style.height = Math.round(cv.height * k) + 'px';
    }
    let painted = false;
    function build() {
        if (painted) return; painted = true;
        try { cv.width = 1600; cv.height = 900; window.SCENE52(cv); layout(); requestAnimationFrame(() => cv.classList.add('on')); } catch (e) { console.warn('scene52', e); map.style.background = 'linear-gradient(180deg,#5f9fd8,#2d4a20)'; }
        setCoin(pickCiv());
    }
    addEventListener('resize', () => { if (painted) layout(); });
    (window.requestIdleCallback || (f => setTimeout(f, 80)))(build, { timeout: 1200 });
    setTimeout(build, 1500);
})();
