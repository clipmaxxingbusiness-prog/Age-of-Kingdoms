// ======================================================================
// EMPIRES AT WAR: MEDIEVAL — Beta 0.2.0 (part D)  — the Royal Levy screen: coins, not cards
// ======================================================================
(function () {
    'use strict';
    const L = window.LEVY51; if (!L) return;

    // ------------------------------------------------------------------ little engraved pictures (32 x 32)
    const GL = {
        villager: '<circle cx="16" cy="9.5" r="4.6"/><path d="M6.5 8.2h19l-3.6-4.2h-11.8z"/><path d="M7 29c0-8.5 4-13 9-13s9 4.5 9 13z"/>',
        wheat: '<path d="M16 30V9M9.5 30V13M22.5 30V13" stroke="currentColor" stroke-width="2" fill="none"/><ellipse cx="16" cy="6.5" rx="2.6" ry="4.6"/><ellipse cx="9.5" cy="10.5" rx="2.4" ry="4.2"/><ellipse cx="22.5" cy="10.5" rx="2.4" ry="4.2"/><path d="M12.5 17l3.5-3 3.5 3-3.5 3z"/>',
        log: '<rect x="3" y="11" width="26" height="12" rx="6"/><circle cx="25" cy="17" r="4.2" fill="#fff" fill-opacity=".45"/><circle cx="25" cy="17" r="1.8"/><path d="M8 11.5v11M13 11.5v11M18 11.5v11" stroke="#fff" stroke-opacity=".3" stroke-width="1.3"/>',
        coins: '<ellipse cx="16" cy="24" rx="11" ry="4.4"/><path d="M5 20v4c0 2.4 4.9 4.4 11 4.4s11-2 11-4.4v-4z"/><ellipse cx="16" cy="17" rx="11" ry="4.4" fill="#fff" fill-opacity=".35"/><path d="M5 13v4c0 2.4 4.9 4.4 11 4.4s11-2 11-4.4v-4z"/><ellipse cx="16" cy="10.5" rx="11" ry="4.4"/><circle cx="16" cy="10.5" r="2.2" fill="#fff" fill-opacity=".5"/>',
        stone: '<path d="M3 26l4-11 8-4 6 3 7 3 1 9z"/><path d="M12 12l5-8 8 5-2 8z" fill-opacity=".8"/><path d="M7 15l8 2 8-3" stroke="#fff" stroke-opacity=".35" fill="none" stroke-width="1.2"/>',
        sword: '<path d="M16 1.5l3.3 18.5h-6.6z"/><rect x="8.5" y="20" width="15" height="3.2" rx="1"/><rect x="14.4" y="23" width="3.2" height="6"/><circle cx="16" cy="30" r="1.6"/>',
        axe: '<path d="M14.5 5h3l.8 24h-4.6z"/><path d="M17.5 5c6 .5 10 3 11 8-4 2.5-8 2.8-11 2z"/>',
        basket: '<path d="M5 14h22l-3 14H8z"/><path d="M8 14c0-10 16-10 16 0" stroke="currentColor" stroke-width="2.4" fill="none"/><path d="M9 19h14M10 23.5h12" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/><circle cx="13" cy="12" r="2.2"/><circle cx="19" cy="11" r="2.2"/>',
        plow: '<path d="M3 23l15-5 11 9H10z"/><path d="M18 18L22 5h3.2l-2.8 14z"/><path d="M3 29h26" stroke="currentColor" stroke-width="1.6"/>',
        spear: '<path d="M16 1.5l4.4 10h-8.8z"/><rect x="14.8" y="11" width="2.4" height="19"/><path d="M12 12.5h8v2h-8z"/>',
        bow: '<path d="M10 3c13 6 13 20 0 26" stroke="currentColor" stroke-width="2.6" fill="none"/><path d="M10 3v26" stroke="currentColor" stroke-width="1"/><path d="M5 16h22" stroke="currentColor" stroke-width="1.8"/><path d="M27 16l-5-3.2v6.4z"/>',
        dart: '<path d="M3 29L25 7" stroke="currentColor" stroke-width="2.4"/><path d="M25 7l5-5-1 8z"/><path d="M5 27l-3-8 8 3z"/><path d="M9 23l-3-8 8 3z" fill-opacity=".8"/>',
        horse: '<path d="M9 29l1.5-9c-3-2-5-5-5-9l8-8 3-2 2 3-1 3 5 3 1 4-4 1-2 3-1 9z"/><circle cx="14" cy="11" r="1.4" fill="#fff" fill-opacity=".8"/><path d="M13 5l-3-3-1 5z"/>',
        pick: '<path d="M14.8 9h2.4l.8 21h-4z"/><path d="M2 12c4-7 24-7 28 0-6-3.5-22-3.5-28 0z"/>',
        shield: '<path d="M16 2l11 4v9c0 8-5 12-11 15C10 27 5 23 5 15V6z"/><path d="M16 2v28M5 13h22" stroke="#fff" stroke-opacity=".4" stroke-width="1.4"/>',
        hammer: '<rect x="14.4" y="10" width="3.2" height="20"/><rect x="6" y="3.5" width="20" height="8" rx="1.5"/>',
        scales: '<path d="M16 3v24M8 28h16" stroke="currentColor" stroke-width="2.4" fill="none"/><path d="M5 9h22" stroke="currentColor" stroke-width="2.2"/><path d="M5 9l-3.5 9a4 4 0 0 0 7 0zM27 9l-3.5 9a4 4 0 0 0 7 0z"/>',
        banner: '<rect x="6" y="2" width="2.6" height="28"/><path d="M8.6 4h17l-4 6 4 6h-17z"/><circle cx="7.3" cy="2.5" r="2"/>',
        arrow: '<path d="M4 28L24 8" stroke="currentColor" stroke-width="2.4"/><path d="M28 4l-1 9-4-4z"/><path d="M6 26l-4-1 3-4zM10 22l-4-1 3-4z"/>',
        tower: '<path d="M7 29V9h3V5h3v4h2V5h3v4h2V5h3v4h3v20z"/><path d="M13 29v-8a3 3 0 0 1 6 0v8z" fill="#000" fill-opacity=".4"/><rect x="14.8" y="12" width="2.4" height="4" fill="#000" fill-opacity=".4"/>',
        cannon: '<path d="M3 11l19 5-1.7 5.2L2.5 16z" transform="translate(0 -1)"/><circle cx="21" cy="22" r="6.6"/><circle cx="21" cy="22" r="2.4" fill="#fff" fill-opacity=".45"/><path d="M4 27h22" stroke="currentColor" stroke-width="2.2"/>',
        cross: '<path d="M13.2 2h5.6v8H27v5.6h-8.2V30h-5.6V15.6H5V10h8.2z"/>',
        helm: '<path d="M5 18c0-8 5-14 11-14s11 6 11 14v10H5z"/><path d="M5 18h22" stroke="#fff" stroke-opacity=".4" stroke-width="1.4"/><rect x="9" y="19" width="14" height="3.4" fill="#000" fill-opacity=".45"/><rect x="14.4" y="19" width="3.2" height="9" fill="#000" fill-opacity=".35"/>',
        gun: '<path d="M2 14l22-5 1 3-22 5z"/><path d="M20 12l9 6-3 7-6-6z"/><circle cx="8" cy="19" r="1.6" fill="#fff" fill-opacity=".6"/>',
        anvil: '<path d="M2 8h22c0 5-3 7-8 7v3h7v6H9v-6h5v-3C9 15 4 14 2 8z"/>',
        crown: '<path d="M3 11l6 5 7-10 7 10 6-5-2 17H5z"/><circle cx="3" cy="10" r="2"/><circle cx="16" cy="5" r="2"/><circle cx="29" cy="10" r="2"/>'
    };
    L.GL = GL;

    // gradients shared by all coins
    const defs = document.createElement('div'); defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    const rim = (id, a, b, c, d) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".35" stop-color="${b}"/><stop offset=".7" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>`;
    defs.innerHTML = `<svg width="0" height="0"><defs>
${rim('lvr_gold', '#fff1a8', '#f1c64a', '#b98318', '#6b4508')}${rim('lvr_green', '#d7ffd9', '#52d77a', '#1d9047', '#0d4a24')}${rim('lvr_purple', '#f1dcff', '#b07cf0', '#6f35bf', '#34115f')}
<radialGradient id="lvf" cx=".35" cy=".28" r=".95"><stop offset="0" stop-color="#f7e3a0"/><stop offset=".45" stop-color="#d4a640"/><stop offset=".85" stop-color="#9c6c1d"/><stop offset="1" stop-color="#6d4710"/></radialGradient>
<radialGradient id="lvs" cx=".3" cy=".2" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs></svg>`;
    document.body.appendChild(defs);

    const ROM = ['', 'I', 'II', 'III', 'IV'];
    function coinSVG(c, size) {
        const g = GL[c.ico] || GL.crown, k = c.kind;
        return `<svg viewBox="0 0 80 80" width="${size}" height="${size}">
<circle cx="40" cy="40" r="39" fill="url(#lvr_${k})" stroke="#2a1804" stroke-width="1.3"/>
<circle cx="40" cy="40" r="34.2" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" stroke-dasharray=".1 4.1" stroke-linecap="round"/>
<circle cx="40" cy="40" r="30.5" fill="url(#lvf)" stroke="#4a2e08" stroke-opacity=".8" stroke-width="1.4"/>
<circle cx="40" cy="40" r="28.6" fill="none" stroke="#fff3c0" stroke-opacity=".5" stroke-width=".8"/>
<g transform="translate(21.5 17.5) scale(1.17)" color="#f7e8b0" fill="#f7e8b0" fill-opacity=".85" stroke="none" style="color:#f7e8b0">${g}</g>
<g transform="translate(20.5 16.5) scale(1.17)" color="#5a3a08" fill="#5a3a08" stroke="none" style="color:#5a3a08">${g}</g>
<circle cx="40" cy="40" r="39" fill="url(#lvs)"/>
<text x="40" y="66" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="8.5" fill="#4a2e08" fill-opacity=".9">${ROM[c.age]}</text>
${c.n ? `<g><circle cx="66" cy="14" r="9.2" fill="#2a1804" stroke="#f1c64a" stroke-width="1.4"/><text x="66" y="17.4" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="11" fill="#ffe9a8">${c.n}</text></g>` : ''}
${c.endless ? '<g transform="translate(5 56)"><circle cx="8" cy="8" r="8.5" fill="#34115f" stroke="#c9a0ff" stroke-width="1.2"/><path d="M3.5 8c0-2.6 2-3.6 3.4-3.6S9.6 6 8 8s-1.6 3.6-3.2 3.6S2 10.6 3.5 8z M12.5 8c0 2.6-2 3.6-3.4 3.6S6.4 10 8 8s1.6-3.6 3.2-3.6S14 5.4 12.5 8z" fill="none" stroke="#e8d4ff" stroke-width="1.3" transform="translate(0 0)"/></g>' : ''}
${c.team ? '<g transform="translate(55 56)"><circle cx="8" cy="8" r="8.5" fill="#0d4a24" stroke="#b6ffc8" stroke-width="1.2"/><circle cx="5.6" cy="6.4" r="2" fill="#d7ffd9"/><circle cx="10.4" cy="6.4" r="2" fill="#d7ffd9"/><path d="M2.5 13c0-3 2.4-4 3.1-4h4.8c.7 0 3.1 1 3.1 4z" fill="#d7ffd9"/></g>' : ''}
</svg>`;
    }
    L.coinSVG = coinSVG;

    // ------------------------------------------------------------------ styles
    const css = document.createElement('style'); css.id = 'levy51css';
    css.textContent = `
#btn-levy51{position:relative;display:inline-flex;align-items:center;justify-content:center;padding:2px 5px !important}
#btn-levy51 .ci{width:22px;height:22px;display:block;filter:drop-shadow(0 1px 1px rgba(0,0,0,.6))}
#btn-levy51 .lvb{position:absolute;top:-7px;right:-7px;min-width:18px;height:18px;border-radius:9px;background:#b8201a;border:1.5px solid #ffe08a;color:#fff;font:700 11px/15px Georgia,serif;text-align:center;padding:0 3px;box-shadow:0 1px 4px rgba(0,0,0,.7);display:none}
#btn-levy51.has .lvb{display:block}
@keyframes lvpulse51{0%,100%{transform:scale(1)}50%{transform:scale(1.22)}}
#lv51{position:fixed;inset:0;z-index:100020;display:none;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 40%,rgba(30,18,6,.55),rgba(6,4,2,.82));font-family:'IM Fell English',Georgia,serif;color:#f1e2bd;user-select:none}
#lv51.on{display:flex}
#lv51 .box{position:relative;width:min(1040px,96vw);height:min(660px,92vh);display:flex;flex-direction:column;border-radius:10px;border:3px solid #c99a3b;
  box-shadow:0 0 0 2px #2a1707,0 0 0 6px #7e5a1d,0 0 0 8px #1a0f04,0 24px 60px rgba(0,0,0,.85);background:linear-gradient(180deg,#34261b,#1b120c);overflow:hidden}
#lv51 .hd{display:flex;align-items:center;gap:18px;padding:12px 22px 10px;border-bottom:2px solid #7e5a1d;background:linear-gradient(180deg,rgba(255,220,140,.08),rgba(0,0,0,.25))}
#lv51 .hd h2{margin:0;font-family:var(--hf);font-weight:800;font-size:34px;letter-spacing:.07em;color:#e6c46c;text-shadow:0 2px 0 #3b2406,0 3px 6px rgba(0,0,0,.7);white-space:nowrap}
#lv51 .hd .rk{flex:1;min-width:150px}
#lv51 .hd .rk b{display:block;font-family:'Texturina',Georgia,serif;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#d9ac45}
#lv51 .bar{height:10px;border-radius:5px;margin-top:5px;background:#120b05;border:1px solid #6a4b17;overflow:hidden;box-shadow:inset 0 1px 3px #000}
#lv51 .bar i{display:block;height:100%;background:linear-gradient(90deg,#8a5a14,#f1c64a);width:0;transition:width .4s}
#lv51 .wr{display:flex;align-items:center;gap:8px;font-family:'Texturina',Georgia,serif;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#d9ac45;white-space:nowrap}
#lv51 .wr .n{display:inline-block;min-width:44px;text-align:center;font-size:28px;font-weight:700;color:#ffe9a8;background:#120b05;border:2px solid #c99a3b;border-radius:8px;padding:0 8px;line-height:38px;letter-spacing:0;box-shadow:inset 0 2px 5px #000}
#lv51 .wr.z .n{color:#8b7a57;border-color:#5a4619}
#lv51 .x{position:absolute;right:12px;top:6px;cursor:pointer;font-size:26px;color:#e6c675;line-height:1;z-index:2}
#lv51 .lg{display:flex;gap:26px;padding:7px 22px;font-size:13.5px;color:#cdb98a;border-bottom:1px solid rgba(201,154,59,.25);flex-wrap:wrap}
#lv51 .lg span{display:flex;align-items:center;gap:7px}
#lv51 .lg svg{flex:none}
#lv51 .bd{flex:1;overflow-y:auto;padding:6px 22px 14px}
#lv51 .ag{margin-top:10px}
#lv51 .ag h3{display:flex;align-items:center;gap:12px;margin:0 0 8px;font-family:'Texturina',Georgia,serif;font-size:14px;letter-spacing:.22em;text-transform:uppercase;color:#e6c46c;font-weight:700}
#lv51 .ag h3:after{content:'';flex:1;height:1px;background:linear-gradient(90deg,#c99a3b,transparent)}
#lv51 .ag.lockd h3{color:#8b7a57}
#lv51 .gr{display:flex;flex-wrap:wrap;gap:10px 12px}
#lv51 .cn{position:relative;width:74px;cursor:pointer;text-align:center;transition:transform .13s,filter .13s}
#lv51 .cn svg{display:block;margin:0 auto;filter:drop-shadow(0 3px 3px rgba(0,0,0,.65))}
#lv51 .cn small{display:block;margin-top:2px;font-size:10.5px;line-height:1.05;color:#d8c79b;height:22px;overflow:hidden}
#lv51 .cn:hover:not(.used):not(.age){transform:translateY(-4px) scale(1.07)}


@keyframes lvglow51{0%,100%{filter:drop-shadow(0 3px 3px rgba(0,0,0,.65))}50%{filter:drop-shadow(0 0 7px rgba(255,230,140,.8))}}
#lv51 .cn.used svg{filter:grayscale(.9) brightness(.5);opacity:.7}
#lv51 .cn.used{cursor:default}
#lv51 .cn.age svg{filter:grayscale(.55) brightness(.62);opacity:.7}
#lv51 .cn.age{cursor:not-allowed}
#lv51 .cn.cd svg{filter:grayscale(.6) brightness(.6)}
#lv51 .cn .ov{position:absolute;left:0;right:0;top:0;height:74px;display:flex;align-items:center;justify-content:center;pointer-events:none;font:700 22px Georgia,serif;color:#fff;text-shadow:0 1px 4px #000,0 0 8px #000}
#lv51 .ft{padding:8px 22px 10px;font-size:13.5px;color:#cdb98a;border-top:1px solid rgba(201,154,59,.25);text-align:center;font-style:italic}
#lvtip51{position:fixed;z-index:100030;max-width:290px;padding:10px 14px 11px;border-radius:6px;pointer-events:none;display:none;background:linear-gradient(180deg,#f7e8c0,#e2cb96);color:#2e1d0b;border:1px solid #5e4115;box-shadow:0 0 0 2px #1a0f04,0 0 0 3px #b98c34,0 10px 24px rgba(0,0,0,.65);font-family:'IM Fell English',Georgia,serif;font-size:14.5px;line-height:1.3}
#lvtip51 b{display:block;font-family:'Texturina',Georgia,serif;font-size:15px;letter-spacing:.05em;color:#5a1510}
#lvtip51 i{display:block;margin-top:5px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-style:normal;color:#6a4b17}
#lvtip51 i.g{color:#18703a}#lvtip51 i.p{color:#6a2fb0}
`;
    document.head.appendChild(css);

    // ------------------------------------------------------------------ the screen
    const root = document.createElement('div'); root.id = 'lv51';
    root.innerHTML = `<div class="box"><div class="x" title="Close (Esc or H)">×</div>
<div class="hd"><h2>ROYAL LEVY</h2><div class="rk"><b class="rt"></b><div class="bar"><i></i></div></div><div class="wr"><span>Writs</span><span class="n">0</span></div></div>
<div class="lg"><span class="l1"></span><span class="l2"></span><span class="l3"></span></div>
<div class="bd"></div><div class="ft">Every rank, and every new age, gives you one Writ. Spend a Writ on a coin and its shipment marches in a few seconds later.</div></div>`;
    document.body.appendChild(root);
    const tip = document.createElement('div'); tip.id = 'lvtip51'; document.body.appendChild(tip);
    const bd = root.querySelector('.bd'), bar = root.querySelector('.bar i'), rt = root.querySelector('.rt'), wr = root.querySelector('.wr'), wn = wr.querySelector('.n');
    const leg = { l1: { kind: 'gold', ico: 'coins', age: 1, t: 'Gold coin: a gift for you.' }, l2: { kind: 'green', ico: 'banner', age: 1, t: 'Green coin: the whole team shares it.' }, l3: { kind: 'purple', ico: 'villager', age: 1, t: 'Purple coin: endless, send it again and again.' } };
    Object.keys(leg).forEach(k => { root.querySelector('.' + k).innerHTML = coinSVG(leg[k], 26) + leg[k].t; });

    let lastSig = '', open = false;
    function me() { return factions && factions.player; }
    function render(force) {
        const f = me(); if (!f) return; const s = L.state(f), deck = L.deckOf(f);
        const sig = [s.writs, s.lvl, f.age, s.sent, Object.keys(s.used).length, deck.length, Math.floor(gameTime / 1), (s.q || []).length].join('|');
        const r = s.lvl, a = L.need(r), b = L.need(r + 1), xp = L.state(f).xp || 0;
        rt.textContent = 'Rank ' + r + ' — ' + xp + ' / ' + b + ' xp';
        bar.style.width = Math.max(0, Math.min(100, (xp - a) / (b - a) * 100)) + '%';
        wn.textContent = s.writs; wr.classList.toggle('z', s.writs < 1);
        if (!force && sig === lastSig) return; lastSig = sig;
        const scroll = bd.scrollTop; let html = '';
        for (let age = 1; age <= 4; age++) {
            const cs = deck.filter(c => c.age === age); if (!cs.length) continue; const locked = (f.age || 1) < age;
            html += `<div class="ag${locked ? ' lockd' : ''}"><h3>${L.AGE_N[age]}${locked ? ' — not yet reached' : ''}</h3><div class="gr">`;
            cs.forEach(c => {
                const st = L.cardState(f, c), cls = [c.kind, st === 'used' ? 'used' : '', st === 'age' ? 'age' : '', st === 'cd' ? 'cd' : '', st === 'ok' && s.writs > 0 ? 'nw' : ''].join(' ');
                const ov = st === 'used' ? '✔' : st === 'cd' ? L.cdLeft(f, c) + 's' : st === 'age' ? '🔒' : '';
                html += `<div class="cn ${cls}" data-id="${c.id}">${coinSVG(c, 74)}${ov ? `<div class="ov">${ov}</div>` : ''}<small>${c.name}</small></div>`;
            });
            html += '</div></div>';
        }
        bd.innerHTML = html; bd.scrollTop = scroll;
    }
    bd.addEventListener('click', e => {
        const t = e.target.closest('.cn'); if (!t) return; const f = me(); if (!f) return; const c = L.CARDS[t.dataset.id]; if (!c) return;
        const was = L.state(f).writs; try { window.pickCard51(c.id); } catch (x) { console.warn(x); }
        lastSig = ''; setTimeout(() => render(true), 60); setTimeout(() => render(true), 400);
        if (was < 1) wr.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], { duration: 220 });
    });
    bd.addEventListener('mousemove', e => {
        const t = e.target.closest('.cn'); if (!t) { tip.style.display = 'none'; return; }
        const c = L.CARDS[t.dataset.id], f = me(); if (!c || !f) return; const st = L.cardState(f, c);
        const kindT = c.kind === 'green' ? '<i class="g">Team coin — your allies get it too</i>' : c.kind === 'purple' ? '<i class="p">Endless coin — can be sent again and again</i>' : '<i>Gold coin</i>';
        const stT = st === 'used' ? '<i>Already sent</i>' : st === 'age' ? '<i>Needs the ' + L.AGE_N[c.age] + '</i>' : st === 'cd' ? '<i>Ready again in ' + L.cdLeft(f, c) + ' seconds</i>' : '';
        tip.innerHTML = `<b>${c.name}</b>${c.text}${kindT}${stT}`; tip.style.display = 'block';
        const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.min(innerWidth - w - 10, e.clientX + 16) + 'px'; tip.style.top = Math.min(innerHeight - h - 10, e.clientY + 18) + 'px';
    });
    bd.addEventListener('mouseleave', () => { tip.style.display = 'none'; });
    function show(on) { open = on === undefined ? !open : on; root.classList.toggle('on', open); tip.style.display = 'none'; if (open) { lastSig = ''; render(true); } }
    L.show = show;
    root.addEventListener('mousedown', e => { if (e.target === root || e.target.classList.contains('x')) show(false); });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && open) { show(false); e.stopPropagation(); e.preventDefault(); return; }
        if ((e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.altKey && !e.metaKey) {
            const t = e.target; if (t && /INPUT|SELECT|TEXTAREA/.test(t.tagName)) return;
            if (typeof gameStarted === 'undefined' || !gameStarted || document.body.classList.contains('fight52')) return; show(); e.preventDefault(); e.stopPropagation();
        }
    }, true);
    setInterval(() => { if (open) render(false); }, 500);

    // ------------------------------------------------------------------ the button in the top bar
    function addButton() {
        if (document.getElementById('btn-levy51')) return true;
        const ref = document.getElementById('btn-center-tc') || document.getElementById('btn-idle-vills'); if (!ref) return false;
        const b = document.createElement('button'); b.id = 'btn-levy51'; b.className = ref.className; b.title = 'Royal Levy (H)';
        b.innerHTML = `<span class="ci">${coinSVG({ kind: 'gold', ico: 'crown', age: 0 }, 22)}</span><span class="lvb">0</span>`;
        b.addEventListener('click', () => show()); ref.parentElement.insertBefore(b, ref); return true;
    }
    let tries = 0; const bt = setInterval(() => { if (addButton() || ++tries > 40) clearInterval(bt); }, 400);
    let lastW = -1;
    setInterval(() => {
        try {
            const b = document.getElementById('btn-levy51'); if (!b) return; const f = me(); if (!f || typeof gameStarted === 'undefined' || !gameStarted) return;
            const w = L.state(f).writs; if (w === lastW) return; lastW = w; b.classList.toggle('has', w > 0); b.querySelector('.lvb').textContent = w;
        } catch (e) { }
    }, 700);
})();
