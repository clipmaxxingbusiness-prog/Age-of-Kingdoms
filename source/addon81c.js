// ===== Victorian mode: every nation shows a plain, flat, period flag (no waving, no gold frames)
(function () {
  'use strict';
  if (!window.FLAGS34) return;
  const W = '#f4f1e6', R = '#c8202a', B = '#1f3f94', K = '#17171b', G = '#1f7a3a', Y = '#f2c230', O = '#e07a1c', P = '#5a2d82';
  const r = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
  const star = (cx, cy, R0, f) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R0 * 0.4 : R0; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * q).toFixed(1) + ' ' + (cy + Math.sin(a) * q).toFixed(1); } return `<path d="${d}Z" fill="${f}"/>`; };
  const nordic = (bg, cr, ci) => r(0, 0, 150, 100, bg) + (ci ? r(42, 0, 26, 100, ci) + r(0, 37, 150, 26, ci) : '') + r(46, 0, 18, 100, cr) + r(0, 41, 150, 18, cr);
  const tri = (a, b, c) => r(0, 0, 50, 100, a) + r(50, 0, 50, 100, b) + r(100, 0, 50, 100, c);
  const hor = (a, b, c, h2) => { const t = (100 - (h2 || 33.4) ) / 2; return r(0, 0, 150, 100, b) + r(0, 0, 150, h2 ? t : 33.4, a) + r(0, h2 ? 100 - t : 66.6, 150, h2 ? t : 33.4, c); };
  const cross8 = (cx, cy, s, f) => `<path transform="translate(${cx} ${cy}) scale(${s})" d="M-3 -16 L0 -12 L3 -16 L6 -6 L16 -3 L12 0 L16 3 L6 6 L3 16 L0 12 L-3 16 L-6 6 L-16 3 L-12 0 L-16 -3 L-6 -6Z" fill="${f}"/>`;
  const ART = {
    britons: () => r(0, 0, 150, 100, B) + `<path d="M0 0L150 100M150 0L0 100" stroke="${W}" stroke-width="18"/><path d="M0 0L150 100M150 0L0 100" stroke="${R}" stroke-width="6"/>` + r(60, 0, 30, 100, W) + r(0, 35, 150, 30, W) + r(65, 0, 20, 100, R) + r(0, 40, 150, 20, R),
    franks: () => tri(B, W, R),
    spanish: () => hor(R, Y, R, 50) + r(30, 34, 20, 32, '#a4472a') + r(33, 38, 14, 24, '#e8c34a'),
    portuguese: () => r(0, 0, 75, 100, B) + r(75, 0, 75, 100, W) + `<circle cx="75" cy="50" r="22" fill="${Y}"/><path d="M62 34h26v18c0 9-8 14-13 17-5-3-13-8-13-17z" fill="${R}" stroke="${W}" stroke-width="2"/><circle cx="75" cy="46" r="3" fill="${W}"/>`,
    burgundians: () => hor(R, W, B),
    teutons: () => hor(K, W, R),
    slavs: () => hor(W, B, R),
    turks: () => r(0, 0, 150, 100, R) + `<circle cx="62" cy="50" r="24" fill="${W}"/><circle cx="70" cy="50" r="20" fill="${R}"/>` + star(86, 50, 10, W),
    danes: () => nordic(B, Y),
    italians: () => tri(G, W, R) + `<path d="M64 36h22v18c0 8-6 12-11 15-5-3-11-7-11-15z" fill="${R}" stroke="${W}" stroke-width="2.5"/>` + r(73, 38, 4, 24, W) + r(66, 46, 18, 4, W),
    papal: () => r(0, 0, 150, 100, R) + r(0, 40, 150, 20, W) + r(52, 0, 20, 100, W),
    poles: () => { let s = ''; for (let i = 0; i < 13; i++) s += r(0, i * 100 / 13, 150, 100 / 13, i % 2 ? W : R); s += r(0, 0, 68, 54, B); for (let a = 0; a < 4; a++) for (let b = 0; b < 5; b++) s += star(8 + b * 13 + (a % 2) * 6, 8 + a * 13, 4, W); return s; },
    lithuanians: () => nordic(R, W),
    catalans: () => tri(G, W, R) + `<circle cx="75" cy="50" r="13" fill="#8a6a2a"/><circle cx="75" cy="50" r="8" fill="${G}"/>`,
    japanese: () => r(0, 0, 150, 100, W) + `<circle cx="75" cy="50" r="27" fill="${R}"/>`,
    chinese: () => r(0, 0, 150, 100, Y) + `<path d="M30 70C45 20 70 80 90 40S120 30 122 52" fill="none" stroke="${B}" stroke-width="9" stroke-linecap="round"/><circle cx="104" cy="30" r="9" fill="${R}"/>`,
    indians: () => `<path d="M0 0H150L125 50L150 100H0Z" fill="${O}"/>` + `<circle cx="40" cy="50" r="12" fill="${W}"/>`,
    ethiopians: () => hor(G, Y, R),
    malians: () => r(0, 0, 150, 100, W) + `<circle cx="70" cy="50" r="26" fill="${G}"/><circle cx="80" cy="50" r="22" fill="${W}"/>` + star(92, 50, 9, G),
    cumans: () => r(0, 0, 150, 100, '#8e2a22') + `<circle cx="75" cy="50" r="24" fill="none" stroke="${Y}" stroke-width="5"/>` + r(70, 20, 10, 60, W),
    mapuche: () => r(0, 0, 150, 100, P) + r(72, 22, 6, 56, W) + `<path d="M75 16L58 40H92Z" fill="${W}"/>` + r(18, 44, 16, 12, W) + r(116, 44, 16, 12, W) + r(34, 49, 38, 3, W) + r(78, 49, 38, 3, W)
  };
  const cache = {};
  const isV = () => { try { return !!(window.G66 && G66.on) || localStorage.getItem('eaw_victorian') === '1'; } catch (e) { return false; } };
  const svgOf = c => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 100" width="150" height="100">${ART[c]()}<rect x=".6" y=".6" width="148.8" height="98.8" fill="none" stroke="rgba(0,0,0,.55)" stroke-width="1.2"/></svg>`;
  const urlOf = c => cache[c] || (cache[c] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgOf(c)));
  const F = window.FLAGS34, o = { svg: F.svg, url: F.url, img: F.img, html: F.html };
  const imgs = {};
  F.svg = function (c, cl) { return isV() && ART[c] ? svgOf(c) : o.svg.apply(this, arguments); };
  F.url = function (c, cl) { return isV() && ART[c] ? urlOf(c) : o.url.apply(this, arguments); };
  F.img = function (c, cl) { if (isV() && ART[c]) { if (!imgs[c]) { const im = new Image(); im.src = urlOf(c); imgs[c] = im; } return imgs[c]; } return o.img.apply(this, arguments); };
  F.html = function (c, h, cl) { return isV() && ART[c] ? '<img class="flag34" alt="" style="height:' + (h || 90) + 'px;border-radius:2px;box-shadow:0 1px 4px rgba(0,0,0,.5)" src="' + urlOf(c) + '">' : o.html.apply(this, arguments); };
  window.VICFLAG81 = { svg: svgOf, ART };
  // Victorian defaults for a new skirmish: you are British, the first rival is French
  const _ss = window.startSkirmishBattle;
  function defaults() { try { if (!isV()) return; if (!skirmishConfig.__d81) { skirmishConfig.__d81 = 1; skirmishConfig.playerCiv = 'britons'; if (skirmishConfig.bots && skirmishConfig.bots[0]) skirmishConfig.bots[0].civ = 'franks'; } } catch (e) { } }
  setTimeout(defaults, 0); setInterval(defaults, 1500);
})();
