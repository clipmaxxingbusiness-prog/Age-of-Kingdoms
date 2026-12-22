// Beta 0.3.1 — campaign flags: the realms of 1190 need their own banners (England, Holy Roman Empire) and Wales borrows the dragon
(function () {
    'use strict';
    let N = 0;
    const cloth = (field, emblem, edge) => {
        const u = ++N, P = 'M6 14 C26 6 40 22 64 14 S104 8 124 14 L124 74 C104 82 90 66 64 74 S26 82 6 74 Z';
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 90" class="flag52" width="100%" height="100%" preserveAspectRatio="xMidYMid meet"><defs>
<linearGradient id="f${u}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".18" stop-color="#fff" stop-opacity=".22"/><stop offset=".42" stop-color="#000" stop-opacity=".22"/><stop offset=".62" stop-color="#fff" stop-opacity=".2"/><stop offset=".85" stop-color="#000" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".05"/></linearGradient>
<clipPath id="c${u}"><path d="${P}"/></clipPath><filter id="s${u}" x="-10%" y="-10%" width="125%" height="135%"><feDropShadow dx="1.5" dy="2.5" stdDeviation="2" flood-opacity=".5"/></filter></defs>
<g filter="url(#s${u})"><path d="${P}" fill="${field}"/></g><g clip-path="url(#c${u})">${emblem}<rect x="0" y="0" width="130" height="90" fill="url(#f${u})"/></g>
<path d="${P}" fill="none" stroke="${edge || '#d9a93a'}" stroke-width="3.2"/><path d="${P}" fill="none" stroke="rgba(20,8,0,.55)" stroke-width=".8"/></svg>`;
    };
    const lion = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" fill="#f2c63c" stroke="#5a3d06" stroke-width=".7" stroke-linejoin="round" stroke-linecap="round">
<path d="M-11 -1 C-11 -6 -5 -7 0 -6 C5 -6 9 -6 11 -3 L11 2 C9 4 6 3 4 3 L4 8 L1 8 L0 4 L-4 4 L-4 8 L-7 8 L-8 3 C-10 3 -11 1 -11 -1 Z"/>
<path d="M-11 -2 C-15 -5 -15 -11 -12 -14 C-12 -10 -9 -9 -9 -6" fill="none"/>
<path d="M11 -3 C10 -9 14 -12 18 -10 C21 -8 21 -4 18 -3 L19 0 L15 -1 C14 0 12 0 11 -3 Z"/>
<path d="M10 -9 C8 -13 13 -15 15 -12 C12 -11 12 -10 10 -9 Z" fill="#c8982a"/>
<path d="M11 -5 C9 -3 9 0 11 1" fill="none"/>
<circle cx="17.2" cy="-7.2" r=".9" fill="#2a1400" stroke="none"/>
<path d="M18 -4 l2 .5 M-8 3 l-2 4 M4 3 l3 4" fill="none"/></g>`;
    const wing = `<path d="M0 0 C-6 -6 -16 -8 -26 -14 C-24 -10 -22 -9 -21 -8 C-27 -8 -33 -11 -39 -17 C-36 -12 -34 -10 -32 -8 C-38 -5 -43 -6 -49 -10 C-45 -5 -41 -2 -38 0 C-42 2 -46 6 -50 6 C-44 9 -39 9 -35 8 C-32 12 -26 14 -20 13 C-14 14 -8 12 -4 8 C-2 5 0 3 0 0 Z"/>`;
    const eagle = `<g fill="#18130d" stroke="#000" stroke-width=".7" stroke-linejoin="round">
<g transform="translate(62 38) scale(.95)">${wing}</g><g transform="translate(68 38) scale(-.95 .95)">${wing}</g>
<path d="M65 24 C60 24 58 28 60 31 C58 34 57 38 58 42 C56 48 56 54 59 58 L57 68 L61 65 L65 73 L69 65 L73 68 L71 58 C74 54 74 48 72 42 C73 38 72 34 70 31 C72 28 70 24 65 24 Z"/>
<path d="M63 25 L56 25 L61 29 Z" fill="#c9302a" stroke="none"/></g>
<g stroke="#d9a02a" stroke-width="1.5" fill="none" stroke-linecap="round"><path d="M59 67 l-4 5 M71 67 l4 5 M59 67 l-1 6 M71 67 l1 6"/></g>`;
    const FL = {
        saxons: () => cloth('#b3221f', lion(55, 31, 1.2) + lion(55, 49, 1.2) + lion(55, 67, 1.2), '#e0b23a'),
        teutons: () => cloth('#e3b52a', eagle, '#2a2218')
    };
    const ALIAS = { britons: 'saxons' };               // Wales flies the dragon
    window.CFLAG54 = function (civ) {
        if (civ === 'saxons' || civ === 'teutons') return FL[civ]();
        const k = ALIAS[civ] || civ;
        return (window.FLAG52 && FLAG52(k)) || '';
    };
})();
