// v80 — real period flags for the Victorian-era peoples (drawn from their actual specifications), picked by the people's display name
(function () {
    'use strict';
    try {
        const F = window.FLAGS34; if (!F || typeof CIV_DEFS === 'undefined') return;
        const X = 12, Y = 11, W = 104, Hh = 70;
        const star = (cx, cy, R) => { let p = []; for (let i = 0; i < 10; i++) { const a = (-90 + i * 36) * Math.PI / 180, q = i % 2 ? R * 0.4 : R; p.push((cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1)); } return '<path d="M' + p.join('L') + 'Z"/>'; };
        const R = (x, y, w, h, f) => '<rect x="' + (X + x * W) + '" y="' + (Y + y * Hh) + '" width="' + w * W + '" height="' + h * Hh + '" fill="' + f + '"/>';
        const emb = {
            hausa: f => '<g fill="' + f + '"><path d="M64 22 L74 36 L64 45 L54 36Z"/><path d="M92 46 L78 56 L69 46 L78 36Z"/><path d="M64 70 L54 56 L64 47 L74 56Z"/><path d="M36 46 L50 36 L59 46 L50 56Z"/><path d="M64 40 L70 46 L64 52 L58 46Z" fill="#f4efe0"/></g>',
            lakota: f => '<g fill="none" stroke="' + f + '" stroke-width="3.4"><circle cx="64" cy="46" r="20"/><path d="M64 26 V66 M44 46 H84"/></g><g fill="' + f + '"><path d="M64 20 L67 26 H61Z"/><path d="M90 46 L84 49 V43Z"/><path d="M64 72 L61 66 H67Z"/><path d="M38 46 L44 43 V49Z"/></g>',
            haude: f => '<g fill="' + f + '"><path d="M64 22 L76 40 H70 L80 54 H71 V70 H57 V54 H48 L58 40 H52Z"/><rect x="22" y="40" width="12" height="12"/><rect x="38" y="40" width="12" height="12" transform="translate(-2 0)"/><rect x="82" y="40" width="12" height="12" transform="translate(2 0)"/><rect x="98" y="40" width="12" height="12"/></g><path d="M34 46 H36 M80 46 H84 M94 46 H98" stroke="' + f + '" stroke-width="3"/>',
            mexican: f => '<g fill="#2f7d4a"><ellipse cx="54" cy="70" rx="8" ry="4.5"/><ellipse cx="74" cy="70" rx="8" ry="4.5"/><ellipse cx="64" cy="66" rx="6" ry="4.5"/></g><g fill="#7a5a14"><path d="M64 36 C72 36 75 44 74 54 C73 62 68 66 64 66 C60 66 55 62 54 54 C53 44 56 36 64 36Z"/><circle cx="58" cy="32" r="5.2"/><path d="M54 31 L46 34 L54 36Z" fill="#d9a21b"/><path d="M58 44 C50 36 40 34 33 24 C34 34 36 42 42 48 C38 50 36 54 36 58 C44 56 50 56 56 56Z"/><path d="M70 44 C78 36 88 34 95 24 C94 34 92 42 86 48 C90 50 92 54 92 58 C84 56 78 56 72 56Z"/><path d="M60 66 L56 78 L64 72 L72 78 L68 66Z"/></g>',
            maltese: f => '<g fill="' + f + '" transform="translate(64 46)">' + [0, 90, 180, 270].map(r => '<path transform="rotate(' + r + ')" d="M-5.5 -5.5 L-14.5 -30 L0 -23.5 L14.5 -30 L5.5 -5.5Z"/>').join('') + '<rect x="-6.4" y="-6.4" width="12.8" height="12.8"/></g>'
        };
        const stars = (() => { let s = ''; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) s += star(X + 4.2 + c * 6.4, Y + 4.4 + r * 5.6, 2.1); return s; })();
        const FLAGS = {
            'Dutch': () => R(0, 0, 1, 1 / 3, '#ae1c28') + R(0, 1 / 3, 1, 1 / 3, '#ffffff') + R(0, 2 / 3, 1, 1 / 3, '#21468b'),
            'Americans': () => { let s = R(0, 0, 1, 1, '#ffffff'); for (let i = 0; i < 7; i++) s += R(0, i * 2 / 13, 1, 1 / 13, '#b22234'); return s + '<rect x="' + X + '" y="' + Y + '" width="' + W * 0.42 + '" height="' + Hh * 7 / 13 + '" fill="#3c3b6e"/><g fill="#fff">' + stars + '</g>'; },
            'Swedes': () => R(0, 0, 1, 1, '#006aa7') + R(5 / 16, 0, 2 / 16, 1, '#fecc00') + R(0, 0.4, 1, 0.2, '#fecc00'),
            'Danes': () => R(0, 0, 1, 1, '#c8102e') + R(12 / 37, 0, 3 / 37, 1, '#ffffff') + R(0, 12 / 28, 1, 4 / 28, '#ffffff'),
            'Hausa': () => R(0, 0, 1, 1, '#f4efe0') + R(0, 0, 1, 0.08, '#1f7a3d') + R(0, 0.92, 1, 0.08, '#1f7a3d') + emb.hausa('#1f7a3d'),
            'Lakota': () => R(0, 0, 1, 1, '#d8c29a') + R(0, 0, 1, 0.06, '#a0301c') + R(0, 0.94, 1, 0.06, '#a0301c') + emb.lakota('#a0301c'),
            'Haudenosaunee': () => R(0, 0, 1, 1, '#5a2f7a') + emb.haude('#ffffff'),
            'Mexicans': () => R(0, 0, 1, 1, '#ffffff') + R(0, 0, 1 / 3, 1, '#006847') + R(2 / 3, 0, 1 / 3, 1, '#ce1126') + emb.mexican(),
            'Maltese': () => R(0, 0, 1, 1, '#cf142b') + emb.maltese('#ffffff')
        };
        const cache = {};
        const vic = () => { try { return (window.G66 && G66.on) || localStorage.getItem('eaw_victorian') === '1'; } catch (e) { return false; } };
        const mine = (k) => { if (!vic()) return null; const n = CIV_DEFS[k] && CIV_DEFS[k].name; if (!FLAGS[n]) return null; if (!cache[n]) cache[n] = '<svg xmlns="http://www.w3.org/2000/svg" width="416" height="304" viewBox="12 8 104 76"><defs><linearGradient id="fs78" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".0"/><stop offset="1" stop-color="#000" stop-opacity=".10"/></linearGradient></defs>' + FLAGS[n]() + '<rect x="' + X + '" y="' + Y + '" width="' + W + '" height="' + Hh + '" fill="url(#fs78)"/></svg>'; return cache[n]; };
        const o = { svg: F.svg, url: F.url, img: F.img }, IM = {};
        F.svg = (k, c) => mine(k) || o.svg(k, c);
        F.url = (k, c) => { const s = mine(k); return s ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) : o.url(k, c); };
        F.img = (k, c) => { const s = mine(k); if (!s) return o.img(k, c); if (!IM[k]) { const im = IM[k] = new Image(); im.src = F.url(k, c); } return IM[k]; };
        F.html = (k, h, c) => '<img class="flag34" alt="" style="height:' + (h || 90) + 'px" src="' + F.url(k, c) + '">';
        F.pole = F.pole;
        console.log('v80 flags ok');
    } catch (e) { console.warn('flags80', e); }
})();
