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
    britons: () => r(0, 0, 150, 100, '#1b2f7a') + `<path d="M0 0L150 100M150 0L0 100" stroke="${W}" stroke-width="17"/><path d="M0 0L70 47M150 100L80 53" stroke="${R}" stroke-width="5.5"/><path d="M150 0L80 47M0 100L70 53" stroke="${R}" stroke-width="5.5"/>` + r(58, 0, 34, 100, W) + r(0, 33, 150, 34, W) + r(64, 0, 22, 100, R) + r(0, 39, 150, 22, R),
    franks: () => tri(B, W, R),
    spanish: () => hor(R, Y, R, 50) + `<g transform="translate(40 50)"><rect x="-14" y="-9" width="3" height="22" fill="#b9b5a8"/><rect x="11" y="-9" width="3" height="22" fill="#b9b5a8"/><path d="M-8 -8h16v14c0 6-5 9-8 11-3-2-8-5-8-11z" fill="#fff" stroke="#8a6a14" stroke-width="1"/><path d="M-8 -8h8v9h-8z" fill="#b9302a"/><path d="M0 1h8v5c0 3-3 5-4 6-1-1-4-3-4-6z" fill="#b9302a"/><path d="M-7 -13l2-3 2 3 2-3 2 3 2-3 2 3v4h-12z" fill="${Y}" stroke="#8a6a14" stroke-width=".7"/></g>`,
    portuguese: () => r(0, 0, 75, 100, B) + r(75, 0, 75, 100, W) + `<g transform="translate(75 52)"><path d="M-15 -16h30v24c0 12-10 18-15 21-5-3-15-9-15-21z" fill="${W}" stroke="#6a4a10" stroke-width="1.5"/><path d="M-12 -13h24v21c0 9-7 14-12 17-5-3-12-8-12-17z" fill="${R}"/><path d="M-7 -9h14v14c0 6-4 9-7 11-3-2-7-5-7-11z" fill="${W}"/><path d="M-5 -7h10v11c0 4-2 6-5 8-3-2-5-4-5-8z" fill="${B}"/><path d="M-12 -22l4 5 4-5 4 5 4-5 4 5 4-5v7h-24z" fill="${Y}" stroke="#8a6a14" stroke-width=".8"/></g>`,
    burgundians: () => hor(R, W, B),
    teutons: () => hor(K, W, R),
    slavs: () => hor(W, B, R),
    turks: () => r(0, 0, 150, 100, R) + `<circle cx="68" cy="50" r="25" fill="${W}"/><circle cx="77" cy="50" r="21" fill="${R}"/>` + star(93, 50, 11, W),
    danes: () => nordic(B, Y),
    italians: () => tri(G, W, R) + `<g transform="translate(75 50)"><path d="M-12 -13h24v17c0 8-6 13-12 16-6-3-12-8-12-16z" fill="${R}" stroke="#c9a23a" stroke-width="2"/><rect x="-2" y="-11" width="4" height="24" fill="${W}"/><rect x="-9" y="-4" width="18" height="4" fill="${W}"/><path d="M-10 -19l3 4 4-5 3 5 3-5 4 5 3-4v6h-20z" fill="#c9a23a"/></g>`,
    papal: () => r(0, 0, 150, 100, R) + [0, 90, 180, 270].map(a => `<path transform="translate(75 50) rotate(${a})" d="M-5 -5L-12 -31L0 -25L12 -31L5 -5Z" fill="${W}"/>`).join('') + `<rect x="-5" y="-5" width="10" height="10" transform="translate(75 50)" fill="${W}"/>`,
    poles: () => { let s = ''; for (let i = 0; i < 13; i++) s += r(0, i * 100 / 13, 150, 100 / 13 + .3, i % 2 ? W : R); s += r(0, 0, 66, 53.9, B); for (let a = 0; a < 5; a++) for (let b = 0; b < 6; b++) if (a % 2 === 0 || b < 5) s += star(a % 2 ? 14 + b * 10.4 : 8.8 + b * 10.4, 6 + a * 9.6, 3.6, W); return s; },
    lithuanians: () => nordic(R, W),
    catalans: () => tri(G, W, R) + `<g transform="translate(75 50)"><path d="M-12 8c2 8 9 11 12 11s10-3 12-11" fill="none" stroke="${G}" stroke-width="2.2"/><path d="M-3 -8c4-6 12-5 13 0 1 4-3 7-6 8l-2 9h-5l1-10c-3-1-4-3-1-7z" fill="#8a5a28"/><path d="M10 -5l5 1-4 2z" fill="${Y}"/><path d="M-12 6c4-2 8-6 11-14" stroke="#6a4420" stroke-width="3.5" fill="none"/><ellipse cx="0" cy="15" rx="7" ry="3" fill="#7a9a5a"/></g>`,
    japanese: () => r(0, 0, 150, 100, W) + `<circle cx="75" cy="50" r="28" fill="#bc002d"/>`,
    chinese: () => r(0, 0, 150, 100, '#f0c020') + `<path d="M26 72C34 38 56 34 60 52S78 78 90 56 104 34 120 44" fill="none" stroke="#1c4aa0" stroke-width="10" stroke-linecap="round"/><path d="M26 72C34 38 56 34 60 52S78 78 90 56 104 34 120 44" fill="none" stroke="#4f86d8" stroke-width="3" stroke-linecap="round"/><path d="M112 36c6-6 14-4 16 2l-5 4c0 5-5 8-11 6z" fill="#1c4aa0"/><circle cx="122" cy="39" r="1.6" fill="#fff"/><path d="M118 33l-4-7M123 34l1-8" stroke="#1c4aa0" stroke-width="2"/><circle cx="106" cy="22" r="7" fill="#c8202a"/><path d="M40 40l-6-4M64 62l-2 7M96 60l4 6" stroke="#1c4aa0" stroke-width="3" stroke-linecap="round"/>`,
    indians: () => `<path d="M0 0H150L122 50L150 100H0Z" fill="#e8801e"/>` + `<circle cx="44" cy="50" r="15" fill="#f6d24a"/><circle cx="44" cy="50" r="10" fill="#e8801e"/><circle cx="44" cy="50" r="5" fill="#f6d24a"/>`,
    ethiopians: () => hor(G, Y, R),
    malians: () => r(0, 0, 150, 100, W) + `<circle cx="70" cy="50" r="26" fill="${G}"/><circle cx="80" cy="50" r="22" fill="${W}"/>` + star(92, 50, 9, G),
    cumans: () => r(0, 0, 150, 100, '#7a1f1a') + `<g transform="translate(75 54)"><circle r="23" fill="${W}"/><path d="M0 0V-23A23 23 0 0 1 23 0Z" fill="#c8202a"/><path d="M0 0H23A23 23 0 0 1 0 23Z" fill="${K}"/><path d="M0 0V23A23 23 0 0 1 -23 0Z" fill="${Y}"/><circle r="23" fill="none" stroke="#3a2a14" stroke-width="2"/></g><g fill="${W}" stroke="#3a2a14" stroke-width=".8">${[-24, -12, 0, 12, 24].map((d, i) => '<path transform="translate(' + (75 + d) + ' 26) rotate(' + d * 0.7 + ')" d="M0 0c3-6 3-14 0-20-3 6-3 14 0 20z"/>').join('')}</g>`,
    mapuche: () => r(0, 0, 150, 100, '#4b2a7a') + `<g fill="${W}"><path d="M75 14l-14 20h6l-10 16h8l-12 18h44l-12-18h8l-10-16h6z"/><rect x="72" y="66" width="6" height="14"/></g>` + [[16, 42], [30, 58], [108, 58], [122, 42]].map(q => r(q[0] - 6, q[1] - 6, 12, 12, W)).join('') + r(22, 47, 40, 3, W) + r(88, 47, 40, 3, W),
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
