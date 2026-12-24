// ======================================================================
// v39.0 — civ flags (FLAGS34): real flags for every civ, used on the campaign screens and on buildings in the world
// ======================================================================
(function () {
    'use strict';
    const BANNER = 'japanese chinese vietnamese burmese malay jurchens khitans wei wu shu tatars khmer aztecs mayans incas mapuche muisca tupi taino'.split(' ');
    const SWALLOW = 'vikings danes varangians goths lithuanians carthaginians'.split(' ');
    const PENNANT = 'turks saracens persians berbers malians'.split(' ');
    let D = '';
    function defs() { if (!D) D = NEWCREST28.build('franks', '#fff').match(/<defs>[\s\S]*?<\/defs>/g).join(''); }
      const FIELD = { red: ['#e2493b', '#b01d1b', '#650c0e'], purple: ['#8a4cc0', '#5a2a86', '#2c1048'], green: ['#3fa052', '#1f7034', '#0d4120'], blue: ['#3a78d6', '#1f50ae', '#0c2c6e'], white: ['#fffef8', '#ece8d8', '#bdb7a2'], gold: ['#f7d868', '#dba823', '#9c6e10'], black: ['#4a4a50', '#202024', '#07070a'], mblue: ['#1a6ad2', '#004db0', '#00337a'] };
      const CHG = { gold: ['.30 .62 .90 1', '.20 .45 .74 .94', '.04 .10 .24 .58'], white: ['.72 .86 .96 1', '.72 .86 .96 1', '.74 .88 .97 1'], black: ['.04 .07 .11 .17', '.04 .07 .11 .17', '.05 .08 .12 .2'], red: ['.55 .76 .9 .98', '.05 .10 .15 .2', '.05 .08 .12 .16'], blue: ['.04 .07 .11 .18', '.14 .24 .34 .44', '.42 .58 .72 .84'] };
      const BORD = { gold: ['#fff0a8', '#e2b13a', '#9a6a14'], white: ['#ffffff', '#d9dee6', '#8f98a6'], black: ['#555', '#1d1d20', '#000'], red: ['#e2493b', '#b01d1b', '#650c0e'], blue: ['#4a86e0', '#1f50ae', '#0c2c6e'] };
      const PAL0 = { bohemians: ['red', 'white'], britons: ['red', 'white'], burgundians: ['white', 'red'], byzantines: ['purple', 'gold'], celts: ['green', 'gold'], danes: ['red', 'white'], ethiopians: ['green', 'gold'], franks: ['blue', 'gold'], georgians: ['white', 'red'], hindustanis: ['green', 'gold'], italians: ['gold', 'black'], catalans: ['gold', 'red'], japanese: ['black', 'gold'], koreans: ['white', 'black'], magyars: ['red', 'white'], mongols: ['mblue', 'white'], poles: ['red', 'white'], portuguese: ['white', 'blue'], saracens: ['green', 'gold'], saxons: ['white', 'gold'], teutons: ['gold', 'black'], turks: ['red', 'white'] };
      const PAL = Object.assign({}, PAL0, { papal: ['gold', 'white'], athenians: ['blue', 'white'], spartans: ['red', 'gold'], syracusans: ['gold', 'red'], carthaginians: ['purple', 'white'], numidians: ['green', 'gold'], taino: ['green', 'gold'], britons: ['white', 'red'], bohemians: ['red', 'gold', 'white'], poles: ['red', 'gold'], teutons: ['white', 'black'], portuguese: ['white', 'blue'], koreans: ['white', 'black'], saxons: ['white', 'gold'], danes: ['red', 'white'], italians: ['white', 'red'], georgians: ['white', 'red'], burgundians: ['white', 'red'] });

      // artwork drawn for the whole cloth (so crosses and stripes run edge to edge instead of floating in the middle)
      const CUSTOM = (() => {
        const X0 = 14, Y0 = 14, W = 100, H = 60, X = u => X0 + W * u, Y = v => Y0 + H * v, WH = '#f6f3e8', RD = '#c8202a', BL = '#1f4ea8', BK = '#15151a';
        const rect = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
        const cross = (cx, cy, bw, f, len) => rect(cx - bw / 2, Y0 - 20, bw, H + 40, f) + rect(X0 - 20, cy - bw / 2, W + 40, bw, f);
        const bar = (x1, y1, x2, y2, w, f) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${f}" stroke-width="${w}"/>`;
        const trig = (cx, cy, ang, ln) => { let o = `<g transform="translate(${cx} ${cy}) rotate(${ang})">`; ln.forEach((t, i) => { const y = (i - 1) * 4.1; if (t) o += rect(-6.5, y - 1.2, 13, 2.4, BK); else o += rect(-6.5, y - 1.2, 5.6, 2.4, BK) + rect(0.9, y - 1.2, 5.6, 2.4, BK); }); return o + '</g>'; };
        const stroked = (d, w, c) => `<path d="${d}" fill="none" stroke="#5a0a0e" stroke-width="${w + 1.7}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c || WH}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
        const castle = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-3.2 3 V-1 H-3.2 V-3 H-2 V-2 H-0.8 V-3 H0.8 V-2 H2 V-3 H3.2 V-1 V3Z" fill="#e8c34a" stroke="#8a6a14" stroke-width=".35"/><rect x="-.8" y=".6" width="1.6" height="2.4" fill="#1d2b66"/></g>`;
        const esc = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-2.3 -2.8 H2.3 V.6 C2.3 2.2 .8 3 0 3.4 C-.8 3 -2.3 2.2 -2.3 .6Z" fill="#1d2b66" stroke="#0c1640" stroke-width=".3"/><g fill="#fff"><circle cx="-1" cy="-1.5" r=".42"/><circle cx="1" cy="-1.5" r=".42"/><circle cx="0" cy="-.3" r=".42"/><circle cx="-1" cy=".9" r=".42"/><circle cx="1" cy=".9" r=".42"/></g></g>`;

        // 0.5.0 — historical-style flags for the peoples of Asia (drawn for both the wide flag and the tall banner)
        const ASIA = (() => {
          const G = (kind) => kind === 'banner' ? { cx: 37, cy: 52, s: 0.55, ax: 14, ay: 12, aw: 46, ah: 104 } : { cx: 64, cy: 44, s: 1, ax: 14, ay: 14, aw: 100, ah: 60 };
          const F = (c) => `<rect x="-40" y="-40" width="400" height="400" fill="${c}"/>`;
          const wrap = (kind, body) => { const g = G(kind); return `<g transform="translate(${g.cx} ${g.cy}) scale(${g.s})">${body}</g>`; };
          const GOLD = '#f0c23a', GOLD2 = '#b8860b', RED = '#c8202a', WHITE = '#f6f3e8', BLACK = '#15151a';
          return {
            japanese: k => F(WHITE) + (k === 'banner' ? `<rect x="14" y="0" width="3.2" height="300" fill="${BLACK}"/><rect x="56.8" y="0" width="3.2" height="300" fill="${BLACK}"/>` : '') + wrap(k, `<circle cx="0" cy="${k === 'banner' ? -22 : 0}" r="21" fill="${RED}"/>`) + (k === 'banner' ? `<g transform="translate(37 98)" fill="${BLACK}"><rect x="-9" y="-1" width="18" height="1.6"/><rect x="-9" y="3" width="18" height="1.6"/><rect x="-9" y="7" width="18" height="1.6"/></g>` : ''),
            chinese: k => F('#b3171f') + wrap(k, `<g fill="${GOLD}"><circle cx="0" cy="${k === 'banner' ? -26 : 0}" r="17"/></g><circle cx="0" cy="${k === 'banner' ? -26 : 0}" r="10" fill="#b3171f"/><circle cx="0" cy="${k === 'banner' ? -26 : 0}" r="5.5" fill="${GOLD}"/><g fill="${GOLD}" transform="translate(0 ${k === 'banner' ? -26 : 0})">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path transform="rotate(${i * 45})" d="M-3 -17 Q0 -30 3 -17Z"/>`).join('')}</g>`) + (k === 'banner' ? '' : `<g fill="${GOLD}" opacity=".95">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<rect x="${14 + i * 10 + 1}" y="16" width="6" height="3" /><rect x="${14 + i * 10 + 1}" y="69" width="6" height="3" />`).join('')}</g>`),
            mongols: k => F('#171821') + wrap(k, `<circle cx="0" cy="${k === 'banner' ? -30 : -17}" r="6" fill="none" stroke="${GOLD}" stroke-width="2.4"/>` + [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(i => `<path d="M${i * 2.2} ${(k === 'banner' ? -30 : -17) + 5} C${i * 6} ${(k === 'banner' ? -30 : -17) + 20} ${i * 8 + 2} ${(k === 'banner' ? -30 : -17) + 34} ${i * 10} ${(k === 'banner' ? -30 : -17) + 52}" stroke="#fffdf4" stroke-width="2.3" fill="none" stroke-linecap="round"/>`).join('')),
            vietnamese: k => F('#e9b923') + wrap(k, `<path d="M-24 ${k === 'banner' ? -48 : -22} C10 ${k === 'banner' ? -48 : -22} 10 ${k === 'banner' ? -22 : 0} -4 ${k === 'banner' ? -18 : 2} C-22 ${k === 'banner' ? -14 : 6} -20 ${k === 'banner' ? 14 : 26} 14 ${k === 'banner' ? 18 : 28}" stroke="${RED}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="-24" cy="${k === 'banner' ? -48 : -22}" r="5" fill="${RED}"/>` + (k === 'banner' ? '' : `<path d="M14 28 l10 -5 l-3 9z" fill="${RED}"/>`)) + `<rect x="-40" y="${k === 'banner' ? 112 : 17}" width="400" height="3" fill="${RED}" opacity="0"/>`,
            burmese: k => F('#a3161f') + wrap(k, `<g transform="translate(0 ${k === 'banner' ? -6 : 4})">${[-60, -42, -24, -8, 8, 24, 42, 60].map(a => `<g transform="rotate(${a} 0 6)"><ellipse cx="0" cy="-22" rx="3.6" ry="11" fill="${GOLD}"/><circle cx="0" cy="-27" r="3" fill="#1f6fb2"/></g>`).join('')}<ellipse cx="0" cy="8" rx="8" ry="11" fill="${WHITE}"/><path d="M0 -2 C6 -8 8 -14 4 -19" stroke="${WHITE}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="4" cy="-20" r="2.6" fill="${WHITE}"/></g>`),
            malay: k => (k === 'banner' ? [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<rect x="0" y="${12 + i * 12}" width="100" height="12.2" fill="${i % 2 ? WHITE : RED}"/>`).join('') : [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<rect x="0" y="${14 + i * 6.7}" width="400" height="6.8" fill="${i % 2 ? WHITE : RED}"/>`).join('')),
            khmer: k => F('#9b1b26') + wrap(k, `<g fill="${GOLD}" stroke="${GOLD2}" stroke-width=".8"><path d="M-4 ${k === 'banner' ? 20 : 20} V-4 C-4 -14 -1 -22 0 -30 C1 -22 4 -14 4 -4 V20Z"/><path d="M-20 20 V2 C-20 -4 -17 -10 -15 -16 C-13 -10 -10 -4 -10 2 V20Z"/><path d="M10 20 V2 C10 -4 13 -10 15 -16 C17 -10 20 -4 20 2 V20Z"/><rect x="-26" y="19" width="52" height="5"/></g><path d="M-30 28 H30" stroke="${GOLD}" stroke-width="2"/>`),
            jurchens: k => F('#e0b02a') + wrap(k, `<g fill="${BLACK}"><path d="M0 ${k === 'banner' ? -40 : -22} L7 ${k === 'banner' ? -32 : -14} L26 ${k === 'banner' ? -38 : -22} L12 ${k === 'banner' ? -20 : -2} L4 ${k === 'banner' ? 10 : 24} L0 ${k === 'banner' ? 4 : 18} L-4 ${k === 'banner' ? 10 : 24} L-12 ${k === 'banner' ? -20 : -2} L-26 ${k === 'banner' ? -38 : -22} L-7 ${k === 'banner' ? -32 : -14}Z"/></g><circle cx="0" cy="${k === 'banner' ? -30 : -12}" r="2.2" fill="${GOLD}"/>`),
            tatars: k => F('#2a6db0') + wrap(k, `<g stroke="${GOLD}" stroke-width="4.6" fill="none" stroke-linecap="round"><path d="M0 ${k === 'banner' ? 16 : 22} V${k === 'banner' ? -26 : -22}"/><path d="M-14 ${k === 'banner' ? -22 : -18} Q-14 ${k === 'banner' ? -4 : 0} 0 ${k === 'banner' ? 0 : 4} Q14 ${k === 'banner' ? -4 : 0} 14 ${k === 'banner' ? -22 : -18}"/></g><circle cx="0" cy="${k === 'banner' ? -30 : -26}" r="4.4" fill="${GOLD}"/>`),
            persians: k => (k === 'banner' ? '' : `<rect x="-40" y="-40" width="400" height="400" fill="#239f40"/><rect x="-40" y="31" width="400" height="14" fill="${WHITE}"/><rect x="-40" y="45" width="400" height="60" fill="#da0000"/>`) + wrap(k, `<circle r="10.5" fill="${GOLD}" stroke="${GOLD2}" stroke-width="1"/>` + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => `<path transform="rotate(${i * 30})" d="M-2.4 -11 L0 -17 L2.4 -11Z" fill="${GOLD}"/>`).join('')),
            indians: k => F('#e8762b') + wrap(k, `<circle r="12" fill="${GOLD}" stroke="#a65a0a" stroke-width="1"/>` + [...Array(16).keys()].map(i => `<path transform="rotate(${i * 22.5})" d="M-2.6 -13 L0 -24 L2.6 -13Z" fill="${i % 2 ? '#fff3c2' : GOLD}"/>`).join('') + `<circle r="5" fill="#e8762b"/>`),
            bengalis: k => F('#1c7a3e') + wrap(k, `<path d="M-14 -2 A14 14 0 1 0 6 12 A11 11 0 1 1 -14 -2Z" fill="${WHITE}" transform="translate(4 ${k === 'banner' ? -14 : -6})"/>` + [-1, 0, 1].map(i => `<path transform="translate(${i * 16} ${k === 'banner' ? 26 : 22})" d="M0 -6 L1.7 -1.8 L6.4 -1.8 L2.7 1 L4 5.6 L0 2.9 L-4 5.6 L-2.7 1 L-6.4 -1.8 L-1.7 -1.8Z" fill="${GOLD}"/>`).join('')),
            dravidians: k => F('#8c1218') + wrap(k, [-1, 1].map(d => `<g transform="translate(${k === 'banner' ? 0 : d * 18} ${k === 'banner' ? d * 24 : 0}) scale(${d} 1)"><path d="M-17 0 C-8 -13 8 -13 17 0 C8 13 -8 13 -17 0Z" fill="${GOLD}" stroke="${GOLD2}" stroke-width="1"/><path d="M17 0 L26 -9 L26 9Z" fill="${GOLD}" stroke="${GOLD2}" stroke-width="1"/><circle cx="-9" cy="-2" r="1.8" fill="${BLACK}"/></g>`).join(''))
          };
        })();
        return Object.assign({}, ASIA, {
          danes: () => rect(X0 - 20, Y0 - 20, W + 40, H + 40, RD) + cross(X(0.34), Y(0.5), 0.17 * H, WH),
          italians: () => {
            const GO = '#ffd500', BK2 = '#111114', SN = '#1493c9', SO = '#0b4a6a';
            const eagle = (cx, cy, k) => { const wing = `<polygon points="-3,-4 -9,-12 -15,-19 -21,-22 -24,-12 -22,-8 -25,-3 -21,0 -23,5 -18,6 -17,11 -12,9 -9,13 -5,7 -4,2" fill="${BK2}"/><path d="M-5 -3 L-16 -14 M-6 0 L-20 -5 M-6 3 L-19 3 M-7 6 L-15 9" stroke="${GO}" stroke-width=".9" stroke-linecap="round"/>`; return `<g transform="translate(${cx} ${cy}) scale(${k})">${wing}<g transform="scale(-1 1)">${wing}</g><path d="M-4.5 -6 L4.5 -6 L6.5 6 L3 12 L5 18 L0 15 L-5 18 L-3 12 L-6.5 6Z" fill="${BK2}"/><path d="M0 4 L0 14" stroke="${GO}" stroke-width=".9"/><circle cx="-0.5" cy="-9.5" r="3.4" fill="${BK2}"/><path d="M-3.6 -10.6 L-9.6 -8.6 L-3.8 -7.2Z" fill="${BK2}"/><path d="M-9.6 -8.6 L-4.4 -8.8" stroke="#e03030" stroke-width="1"/><path d="M-8 13 L-12 17 M8 13 L12 17" stroke="${BK2}" stroke-width="2.2" stroke-linecap="round"/></g>`; };
            const snake = (cx, cy, k) => `<g transform="translate(${cx} ${cy}) scale(${k})"><path d="M0 19 C-8 19 -10 12 -2 11 C8 10 10 3 1 2 C-8 1 -9 -6 -1 -8" fill="none" stroke="${SO}" stroke-width="6" stroke-linecap="round"/><path d="M0 19 C-8 19 -10 12 -2 11 C8 10 10 3 1 2 C-8 1 -9 -6 -1 -8" fill="none" stroke="${SN}" stroke-width="4.2" stroke-linecap="round"/><path d="M0 19 C-8 19 -10 12 -2 11 C8 10 10 3 1 2 C-8 1 -9 -6 -1 -8" fill="none" stroke="#fff" stroke-width=".8" stroke-linecap="round"/><ellipse cx="3" cy="-10.5" rx="5.2" ry="3.4" fill="${SN}" stroke="${SO}" stroke-width=".8"/><circle cx="-6" cy="-12.5" r="2.1" fill="#b4592c"/><path d="M-5 -11 L1 -8.5" stroke="#b4592c" stroke-width="2.2" stroke-linecap="round"/><path d="M-8 -12 L-11.5 -10.5" stroke="#b4592c" stroke-width="1.5" stroke-linecap="round"/></g>`;
            const mx = X(0.5), my = Y(0.5), qx = X0 - 20;
            return rect(X0 - 20, Y0 - 20, W / 2 + 20, H / 2 + 20, GO) + rect(mx, Y0 - 20, W / 2 + 20, H / 2 + 20, WH) + rect(X0 - 20, my, W / 2 + 20, H / 2 + 20, WH) + rect(mx, my, W / 2 + 20, H / 2 + 20, GO) +
                eagle(X(0.25), Y(0.28), .72) + snake(X(0.75), Y(0.26), .66) + snake(X(0.25), Y(0.76), .66) + eagle(X(0.75), Y(0.78), .72);
        },
          catalans: () => { let o = rect(X0 - 20, Y0 - 20, W + 40, H + 40, '#fcdd09'); for (let i = 0; i < 4; i++) o += rect(X0 - 20, Y0 + H * (2 * i + 1) / 9, W + 40, H / 9, '#da121a'); return o; },
          georgians: () => cross(X(0.5), Y(0.5), 0.15 * H, RD) + [[0.25, 0.27], [0.75, 0.27], [0.25, 0.73], [0.75, 0.73]].map(([u, v]) => rect(X(u) - 1.6, Y(v) - 7, 3.2, 14, RD) + rect(X(u) - 7, Y(v) - 1.6, 14, 3.2, RD)).join(''),
          burgundians: () => bar(X0 - 8, Y0 - 8, X0 + W + 8, Y0 + H + 8, 0.17 * H, RD) + bar(X0 - 8, Y0 + H + 8, X0 + W + 8, Y0 - 8, 0.17 * H, RD) + [0.18, 0.34, 0.66, 0.82].map(t => { const px = X0 + W * t, py = Y0 + H * t; return bar(px - 3, py - 8.5, px + 4, py - 3, 3.2, RD) + bar(px + 3, py + 8.5, px - 4, py + 3, 3.2, RD) + bar(X0 + W * t, Y0 + H * (1 - t), X0 + W * t - 4, Y0 + H * (1 - t) - 9, 3.2, RD); }).join(''),
          britons: () => cross(X(0.5), Y(0.5), 0.2 * H, RD),
          teutons: () => { const cx = X(0.5), cy = Y(0.5), L = 0.4 * H, a = 0.075 * H, b = 0.2 * H; const p = [[-b, -L], [b, -L], [a, -a], [L, -b], [L, b], [a, a], [b, L], [-b, L], [-a, a], [-L, b], [-L, -b], [-a, -a]].map(q => (cx + q[0]) + ',' + (cy + q[1])).join(' '); return `<polygon points="${p}" fill="${BK}" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/><polygon points="${p}" fill="${BK}"/>`; },
          portuguese: () => { const cx = X(0.5); return rect(X0 - 20, Y0 - 20, W / 2 + 20, H + 40, '#1b2c68') + `<g transform="translate(${cx} ${Y0})"><path d="M-13.5 15 H13.5 V37 C13.5 47 5 52.5 0 55 C-5 52.5 -13.5 47 -13.5 37Z" fill="#c8202a" stroke="#6a0c12" stroke-width=".6"/><path d="M-8.6 20 H8.6 V36 C8.6 42 3 45.5 0 47 C-3 45.5 -8.6 42 -8.6 36Z" fill="#fff" stroke="#9aa" stroke-width=".4"/>${esc(0, 24.5)}${esc(-4.8, 31.5)}${esc(0, 31.5)}${esc(4.8, 31.5)}${esc(0, 38.5)}${castle(-10, 20)}${castle(0, 17.7)}${castle(10, 20)}${castle(-10.8, 30)}${castle(10.8, 30)}${castle(-9, 41)}${castle(9, 41)}<path d="M-9 12.5 C-9 4 9 4 9 12.5 Z" fill="#c8202a" stroke="#6a0c12" stroke-width=".4"/><path d="M-10 14.8 L-9.2 10 L-5.5 12.5 L-2.6 8.3 L0 12 L2.6 8.3 L5.5 12.5 L9.2 10 L10 14.8Z" fill="#e8c34a" stroke="#8a6a14" stroke-width=".45"/><path d="M-6.4 9 C-5 1.5 5 1.5 6.4 9" fill="none" stroke="#e8c34a" stroke-width="1.3"/><rect x="-.5" y="-2.2" width="1" height="4" fill="#e8c34a"/><rect x="-1.6" y="-.8" width="3.2" height="1" fill="#e8c34a"/></g>`; },
          koreans: () => { const cx = X(0.5), cy = Y(0.5), r = 0.25 * H; return `<g transform="translate(${cx} ${cy}) rotate(-33.7)"><circle r="${r}" fill="#1f4ea8"/><path d="M${-r} 0 A${r} ${r} 0 0 1 ${r} 0 Z" fill="#d6262f"/><circle cx="${r / 2}" r="${r / 2}" fill="#1f4ea8"/><circle cx="${-r / 2}" r="${r / 2}" fill="#d6262f"/></g>` + trig(X(0.17), Y(0.22), -33.7, [1, 1, 1]) + trig(X(0.83), Y(0.78), -33.7, [0, 0, 0]) + trig(X(0.83), Y(0.22), 33.7, [0, 1, 0]) + trig(X(0.17), Y(0.78), 33.7, [1, 0, 1]); },
          saxons: () => { const O = '#3a0b0b', st = (d, w) => stroked(d, w, RD); const poly = (p, w) => `<polygon points="${p}" fill="${RD}" stroke="${O}" stroke-width="${w || .9}" stroke-linejoin="round"/>`;
            return `<g transform="translate(${X0} ${Y0})">` +
              poly('36,33 43,16 62,1.5 60,10.5 81,3 71,13 84,15 67,23 72,31 54,27 48,34') +
              `<path d="M46 22 L61 8 M50 26 L68 14 M54 28 L75 17 M58 28 L70 24" stroke="${O}" stroke-width=".7" fill="none"/>` +
              st('M73 38 C82 44 90 41 88 33 C87 27 80 28 82 33', 3.6) + poly('86,22 91,31 83,29', .8) +
              st('M36 42 L33 51 L26 54 M46 42 L47 51 L40 55 M62 42 L63 51 L71 54 M70 41 L76 50 L83 52', 4.4) +
              st('M31 14 C25 22 27 28 32 33', 8.5) +
              poly('34,10 37,3 40,11 43,6 44,14 48,12 44,20') +
              st('M30 32 C44 38 60 36 73 39', 11.5) +
              st('M35 36 L27 30 L22 34', 3.8) +
              poly('13,12 24,6 33,5 41,9 36,16 30,17 24,15.5', 1) +
              `<path d="M13 12.5 L24 15.5 L30 17 L26 20 L17 16Z" fill="${RD}" stroke="${O}" stroke-width=".9" stroke-linejoin="round"/>` +
              `<path d="M29 6 L33 -1 L35 6.5 M36 7 L42 2.5 L40 9" fill="${RD}" stroke="${O}" stroke-width=".8" stroke-linejoin="round"/>` +
              `<path d="M13 12 L6 11 L8.4 8.6 M6 11 L8.4 13.4" fill="none" stroke="${RD}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>` +
              `<circle cx="26.5" cy="10" r="1.2" fill="${O}"/><path d="M15 13.6 L16.6 16 L18.4 14.2 L20.2 16.4 L22 14.6" fill="none" stroke="${O}" stroke-width=".6"/></g>`; }
        });
      })();
      const wave = (t, ph, amp) => amp * Math.sin(t * 6.8 + ph) * (0.25 + 0.75 * t);
      const MONG = c => '<g fill="#fff"><circle cx="18" cy="8.6" r="2"/><path d="M18 2.6 C19.5 4.3 20 5.4 19.4 6.6 C19 7.4 19.2 7.5 18.9 7.8 L17.1 7.8 C16.8 7.5 17 7.4 16.6 6.6 C16 5.4 16.5 4.3 18 2.6Z"/><path d="M13.9 5.2 C14.9 6.2 15.1 6.9 14.7 7.5 C14.5 7.9 14.6 8 14.4 8.1 L13.3 8.1 C13 7.8 13.2 7.7 12.9 7.2 C12.5 6.5 12.9 5.8 13.9 5.2Z"/><path d="M22.1 5.2 C21.1 6.2 20.9 6.9 21.3 7.5 C21.5 7.9 21.4 8 21.6 8.1 L22.7 8.1 C23 7.8 22.8 7.7 23.1 7.2 C23.5 6.5 23.1 5.8 22.1 5.2Z"/><circle cx="18" cy="17.6" r="6.3"/><path d="M6.8 21.4 A11.2 11.2 0 0 0 29.2 21.4 A11.2 7.3 0 0 1 6.8 21.4 Z"/></g>';
      function flag(k, cloth) {
        const emb = (k === 'mongols' ? MONG : NEWCREST28.E[k])('#3b82f6'), kind = BANNER.includes(k) ? 'banner' : SWALLOW.includes(k) ? 'swallow' : PENNANT.includes(k) ? 'pennant' : 'flag';
        let path = '', cx, cy, sc, bbox, folds = '', pole = '';
        const N = 24, ph = k.length * 0.7;
        if (kind === 'banner') {
          const x0 = 14, w = 46, y0 = 12, h = 104; cx = x0 + w / 2; cy = y0 + h * 0.4; sc = 1.2;
          const L = [], R = [];
          for (let i = 0; i <= N; i++) { const t = i / N, y = y0 + h * t, dx = 2.6 * Math.sin(t * 9 + ph) * (0.3 + 0.7 * t); L.push([x0 + dx * 0.4, y]); R.push([x0 + w + dx, y]); }
          const bot = y0 + h; path = 'M' + L.map(p => p.join(' ')).join('L') + 'L' + [x0 + w / 2 + 2.6 * Math.sin(9 + ph) * 0.5, bot + 12].join(' ') + 'L' + R.reverse().map(p => p.join(' ')).join('L') + 'Z';
          for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6; folds += `<rect x="${x0 - 4}" y="${y0 + h * t - 6}" width="${w + 10}" height="12" fill="url(#fv)" opacity=".55"/>`; }
          pole = `<rect x="9" y="4" width="4" height="150" rx="2" fill="url(#pl)"/><circle cx="11" cy="4" r="4" fill="url(#gr29)" stroke="#5a3a08" stroke-width=".6"/>`;
          bbox = [x0 - 6, y0, w + 14, h + 20];
        } else {
          const x0 = 14, w = 100, y0 = 14, h = 60; cx = x0 + w * 0.5; cy = y0 + h / 2; sc = kind === 'pennant' ? 1.15 : 1.65;
          const T = [], B = [];
          for (let i = 0; i <= N; i++) { const t = i / N, x = x0 + w * t, d = wave(t, ph, 4); T.push([x, y0 + d]); B.push([x, y0 + h + d - (kind === 'pennant' ? h * 0.5 * t * t : 0) - (kind === 'pennant' ? 0 : 0)]); }
          if (kind === 'pennant') { const d = wave(1, ph, 4); path = 'M' + T.map(p => p.join(' ')).join('L') + 'L' + [x0 + w + 10, y0 + h * 0.5 + d].join(' ') + 'L' + B.slice().reverse().map(p => p.join(' ')).join('L') + 'Z'; cx = x0 + w * 0.36; sc = 1.15; }
          else if (kind === 'swallow') { const dT = wave(1, ph, 4); path = 'M' + T.map(p => p.join(' ')).join('L') + 'L' + [x0 + w + 6, y0 + dT].join(' ') + 'L' + [x0 + w - 20, y0 + h / 2 + dT].join(' ') + 'L' + [x0 + w + 6, y0 + h + dT].join(' ') + 'L' + B.slice().reverse().map(p => p.join(' ')).join('L') + 'Z'; cx = x0 + w * 0.46; sc = 1.5; }
          else path = 'M' + T.map(p => p.join(' ')).join('L') + 'L' + B.slice().reverse().map(p => p.join(' ')).join('L') + 'Z';
          for (let i = 0; i < 4; i++) { const xx = x0 + w * (0.12 + i * 0.25); folds += `<rect x="${xx - 7}" y="${y0 - 10}" width="14" height="${h + 24}" fill="url(#fh)" opacity="${i % 2 ? .5 : .65}"/>`; }
          pole = `<rect x="9" y="6" width="4" height="116" rx="2" fill="url(#pl)"/><circle cx="11" cy="5" r="4.4" fill="url(#gr29)" stroke="#5a3a08" stroke-width=".6"/>`;
          bbox = [x0, y0 - 8, w + 14, h + 20];
        }
        const id = 'c' + k, pl = PAL[k] || ['red', 'gold'], fc = FIELD[pl[0]], ch = CHG[pl[1]], bd = BORD[pl[2] || pl[1]];
        const pdefs = `<linearGradient id="bf${k}" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="${fc[0]}"/><stop offset=".5" stop-color="${fc[1]}"/><stop offset="1" stop-color="${fc[2]}"/></linearGradient><linearGradient id="bd${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bd[0]}"/><stop offset=".5" stop-color="${bd[1]}"/><stop offset="1" stop-color="${bd[2]}"/></linearGradient><filter id="cf${k}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".4 .45 .15 0 0  .4 .45 .15 0 0  .4 .45 .15 0 0  0 0 0 1 0"/><feComponentTransfer><feFuncR type="table" tableValues="${ch[0]}"/><feFuncG type="table" tableValues="${ch[1]}"/><feFuncB type="table" tableValues="${ch[2]}"/></feComponentTransfer></filter>`;
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${cloth ? (kind === 'banner' ? '6 8 64 124' : '6 8 118 84') : '0 0 130 ' + (kind === 'banner' ? 150 : 124)}" width="${cloth ? 236 : 170}" height="${cloth ? (kind === 'banner' ? 248 : 168) : (kind === 'banner' ? 196 : 162)}">${D}
<defs>${pdefs}<clipPath id="${id}"><path d="${path}"/></clipPath>
<linearGradient id="pl" x1="0" x2="1"><stop offset="0" stop-color="#8a5a2a"/><stop offset=".5" stop-color="#5a3414"/><stop offset="1" stop-color="#2e1a08"/></linearGradient>
<linearGradient id="fh" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff" stop-opacity=".22"/><stop offset=".7" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
<linearGradient id="fv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff" stop-opacity=".2"/><stop offset=".7" stop-color="#000" stop-opacity=".26"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
<filter id="sd" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="2" dy="3" stdDeviation="2.2" flood-opacity=".55"/></filter></defs>
${cloth ? '' : pole}
<g filter="url(#sd)"><path d="${path}" fill="url(#bf${k})"/></g>
<g clip-path="url(#${id})">
 ${CUSTOM[k] ? CUSTOM[k](kind) : `<g filter="url(#cr28)"><g filter="url(#cf${k})"><g transform="translate(${cx} ${cy}) scale(${sc}) translate(-18 -18)">${emb}</g></g></g>`}
 ${folds}
 <path d="${path}" fill="none" stroke="rgba(30,14,0,.55)" stroke-width="7"/>
 <path d="${path}" fill="none" stroke="url(#bd${k})" stroke-width="4.6"/>
 <path d="${path}" fill="none" stroke="rgba(255,240,170,.5)" stroke-width=".7" transform="translate(0 0)"/>
</g>
<path d="${path}" fill="none" stroke="rgba(20,8,0,.6)" stroke-width=".7"/></svg>`;
      }

    // strict XML (an <img> source) rejects a repeated attribute that the HTML parser forgives
    const dedupe = s => s.replace(/<([a-zA-Z][\w:-]*)((?:\s+[\w:-]+\s*=\s*(?:"[^"]*"|'[^']*'))+)\s*(\/?)>/g, (m, tag, attrs, sl) => { const seen = new Set(); let out = ''; attrs.replace(/\s+([\w:-]+)\s*=\s*("[^"]*"|'[^']*')/g, (mm, n, v) => { if (!seen.has(n)) { seen.add(n); out += ' ' + n + '=' + v; } return mm; }); return '<' + tag + out + sl + '>'; });
    const SVG = {}, URL = {}, IMG = {};
    function svg(k, cloth) { defs(); const key = k + (cloth ? '|c' : ''); if (!SVG[key]) { try { SVG[key] = dedupe(flag(k, cloth)); } catch (e) { SVG[key] = ''; console.warn('flag', k, e); } } return SVG[key]; }
    function url(k, cloth) { const s = svg(k, cloth); return s ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) : ''; }
    function img(k, cloth) { const key = k + (cloth ? '|c' : ''); let im = IMG[key]; if (!im) { im = IMG[key] = new Image(); im.src = url(k, cloth); } return im; }
    window.FLAGS34 = { svg, url, img, inWorld: true, html: (k, h, cloth) => '<img class="flag34" alt="" style="height:' + (h || 90) + 'px" src="' + url(k, cloth) + '">' };

    // ---- in the world: buildings fly their civ's own flag, with a team-colour pennon on top of the pole
    // x,y = foot of the pole; returns false when the flag picture is not loaded yet
    function drawFlagPole(x, y, civ, col, id, tall) {
        const F = window.FLAGS34; if (!F || !F.inWorld) return false;
        const im = F.img(civ, true); if (!(im.complete && im.naturalWidth)) return false;
        const t = nowS(), banner = im.naturalHeight > im.naturalWidth, H = (tall || 28) + (banner ? 8 : 0), ch = banner ? 25 : 16, cw = Math.round(ch * im.naturalWidth / im.naturalHeight), yT = y - H + 2;
        ctx.strokeStyle = '#3b2a1a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - H - 2); ctx.stroke();
        const N = 10, iw = im.naturalWidth / N;
        ctx.save();
        for (let i = 0; i < N; i++) {
            const k = i / N, off = Math.sin(t * 3.1 + id + i * 0.75) * (banner ? 0.8 : 1.5) * (0.25 + k) + Math.sin(t * 5 + id * 2 + i) * 0.4 * k;
            ctx.drawImage(im, i * iw, 0, iw + 0.6, im.naturalHeight, x + 1 + k * cw, yT + off, cw / N + 0.7, ch);
        }
        ctx.strokeStyle = 'rgba(30,18,10,0.65)'; ctx.lineWidth = 0.7; ctx.strokeRect(x + 1, yT, cw, ch);
        ctx.restore();
        const w2 = Math.sin(t * 4 + id) * 1.2, py = y - H - 1;
        ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x + 11, py + 1 + w2 * 0.5); ctx.lineTo(x + 8, py + 3 + w2); ctx.lineTo(x + 11, py + 5 + w2 * 0.6); ctx.lineTo(x, py + 5); ctx.closePath();
        ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = 'rgba(30,18,10,0.7)'; ctx.lineWidth = 0.6; ctx.stroke();
        ctx.fillStyle = '#e2b93b'; ctx.beginPath(); ctx.arc(x, py - 1.6, 1.8, 0, 6.3); ctx.fill();
        return true;
    }
    window.FLAGS34.pole = drawFlagPole;
    try {
        const _pen = pennant19;
        pennant19 = function (x, y, col, id) {
            const b = (typeof curB25 !== 'undefined') ? curB25 : null;
            if (b) { const fac = factions[b.owner] || factions.player; if (drawFlagPole(x, y, fac.civ, col, id, 28)) return; }
            return _pen.apply(this, arguments);
        };
    } catch (e) { console.warn('in-world flags', e); }
    // load every civ's flag picture as soon as a game starts
    try { const _ss = startSkirmishBattle; startSkirmishBattle = function () { const r = _ss.apply(this, arguments); try { Object.values(factions).forEach(f => FLAGS34.img(f.civ, true)); } catch (e) { } return r; }; } catch (e) { }
})();
