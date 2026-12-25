// v80 — parchment-tile engraved icons (style C) replacing resource / worker emojis in every DOM label
(function () {
    'use strict';
    try {
        const G={
 food:(f,g)=>`<path d="M12 21 V8" stroke="${g}" stroke-width="1.6" fill="none"/>${[[-4,10],[-4,14],[-3,6],[4,10],[4,14],[3,6]].map(([x,y])=>`<ellipse cx="${12+x*0.9}" cy="${y}" rx="1.7" ry="3" fill="${f}" transform="rotate(${x<0?-30:30} ${12+x*0.9} ${y})"/>`).join('')}<ellipse cx="12" cy="4.2" rx="1.6" ry="3" fill="${f}"/>`,
 wood:(f,g)=>`<rect x="3" y="8" width="18" height="9" rx="2" fill="${f}"/><ellipse cx="19" cy="12.5" rx="2.6" ry="4.5" fill="${g}"/><ellipse cx="19" cy="12.5" rx="1.2" ry="2.4" fill="none" stroke="${f}" stroke-width=".9"/><path d="M5 11 H14 M5 14 H12" stroke="${g}" stroke-width=".8" opacity=".6"/>`,
 gold:(f,g)=>`<path d="M3 18 L6 10 H18 L21 18Z" fill="${f}"/><path d="M6 10 L9 5 H15 L18 10Z" fill="${g}"/><path d="M9 18 L11 13 H14 L16 18Z" fill="${g}" opacity=".8"/>`,
 stone:(f,g)=>`<path d="M3 18 L5 10 L10 5 L16 6 L21 12 L20 18Z" fill="${f}"/><path d="M10 5 L12 11 L5 10 M12 11 L20 18 M12 11 L16 6" stroke="${g}" stroke-width="1" fill="none"/>`,
 iron:(f,g)=>`<path d="M3 15 L7 9 H20 L17 15Z" fill="${f}"/><path d="M3 15 H17 V19 H3Z" fill="${g}"/><path d="M17 15 L20 9 V13 L17 19Z" fill="${g}" opacity=".7"/>`,
 coal:(f,g)=>`<path d="M4 17 L6 9 L11 5 L17 7 L20 13 L17 19 L8 19Z" fill="${f}"/><path d="M8 9 L12 8 L14 12 L9 13Z" fill="${g}" opacity=".5"/>`,
 farmer:(f,g)=>`<path d="M12 21 V6" stroke="${g}" stroke-width="1.4"/><path d="M5 6 Q12 -1 19 6 L12 9Z" fill="${f}"/><path d="M5 13 Q12 6 19 13 L12 16Z" fill="${f}" opacity=".85"/>`,
 lumber:(f,g)=>`<path d="M6 21 L16 5" stroke="${g}" stroke-width="2.2" stroke-linecap="round"/><path d="M13 3 Q21 4 21 9 Q16 9 13 8Z" fill="${f}"/>`,
 miner:(f,g)=>`<path d="M5 21 L16 8" stroke="${g}" stroke-width="2.2" stroke-linecap="round"/><path d="M3 9 Q12 0 21 9 Q12 5 3 9Z" fill="${f}"/>`,
 builder:(f,g)=>`<path d="M7 21 L15 9" stroke="${g}" stroke-width="2.4" stroke-linecap="round"/><rect x="9" y="3" width="12" height="6" rx="1.2" fill="${f}" transform="rotate(-30 15 6)"/>`,
 hunter:(f,g)=>`<path d="M6 3 Q20 12 6 21" stroke="${f}" stroke-width="2" fill="none"/><path d="M6 3 V21" stroke="${g}" stroke-width=".9"/><path d="M5 12 H22 M22 12 L18 9 M22 12 L18 15" stroke="${f}" stroke-width="1.5" fill="none"/>`,
 fisher:(f,g)=>`<path d="M3 12 Q10 4 17 12 Q10 20 3 12Z" fill="${f}"/><path d="M17 12 L22 7 V17Z" fill="${f}"/><circle cx="7" cy="11" r="1.1" fill="${g}"/>`,
 idle:(f,g)=>`<text x="4" y="12" font-size="9" font-weight="900" font-family="Arial" fill="${f}">Z</text><text x="11" y="18" font-size="11" font-weight="900" font-family="Arial" fill="${g}">Z</text>`
}
        const F = '#4b2f14', A = '#8a6a3a';
        const svg = k => '<svg viewBox="0 0 32 32" width="100%" height="100%" style="display:block"><rect x="1.5" y="1.5" width="29" height="29" rx="3.5" fill="#dcc79d" stroke="#5a3a1a" stroke-width="1.8"/><rect x="4" y="4" width="24" height="24" rx="2" fill="none" stroke="#8a6a3a" stroke-width=".7"/><g transform="translate(4 4)">' + G[k](F, A) + '</g></svg>';
        const html = (k, em) => '<span class="ic78" data-k="' + k + '" style="display:inline-block;width:' + (em || 1.25) + 'em;height:' + (em || 1.25) + 'em;vertical-align:-0.28em;margin:0 .12em">' + svg(k) + '</span>';
        window.ICON78 = { html, svg };
        const MAP = { '🌾': 'food', '🥩': 'food', '🍖': 'food', '🪵': 'wood', '🪨': 'stone', '🪙': 'gold', '💰': 'gold', '⛓': 'iron', '⚫': 'coal', '⛏': 'miner', '🪓': 'lumber', '🔨': 'builder', '🐟': 'fisher', '💤': 'idle', '👷': 'builder' };
        const RX = /(👷|🌾|🥩|🍖|🪵|🪨|🪙|💰|⛓️?|⚫|⛏️?|🪓|🔨|🐟|💤)\uFE0F?/g;
        const skip = n => { const p = n.parentElement; return !p || /^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION|TITLE|SVG|CANVAS)$/i.test(p.tagName) || p.closest('.ic78,svg,textarea,input'); };
        function fix(root) {
            if (!root) return;
            if (root.nodeType === 3) { one(root); return; }
            if (root.nodeType !== 1 || /^(SCRIPT|STYLE|SVG|CANVAS)$/i.test(root.tagName)) return;
            e52(root);
            const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = []; let n; while ((n = w.nextNode())) { if (RX.test(n.nodeValue)) list.push(n); RX.lastIndex = 0; }
            list.forEach(one);
        }
        function e52(root) {
            const els = root.classList && root.classList.contains('e52') ? [root] : [...root.querySelectorAll('.e52')];
            els.forEach(e => { const em = (e.textContent || '').replace(/\uFE0F/g, ''), k = MAP[em]; if (!k || !e.parentNode) return; if (e.closest && e.closest('.vc22')) { e.remove(); return; } const sp = document.createElement('span'); sp.innerHTML = (e.closest && e.closest('.vc22')) ? html(WK[e.closest('.vc22').dataset.k] || 'builder', 1.6) : html(k); e.parentNode.replaceChild(sp.firstChild, e); });
        }
        function one(n) {
            if (!n.parentNode || skip(n)) return; const t = n.nodeValue; RX.lastIndex = 0; if (!RX.test(t)) return; RX.lastIndex = 0;
            const sp = document.createElement('span'); sp.innerHTML = t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(RX, (m, e) => html(MAP[e.replace('\uFE0F', '')] || 'food'));
            n.parentNode.replaceChild(sp, n); while (sp.firstChild) sp.parentNode.insertBefore(sp.firstChild, sp); sp.remove();
        }
        // villager-working counters: one tool per resource
        const WK = { food: 'farmer', wood: 'lumber', gold: 'miner', stone: 'miner', iron: 'miner', coal: 'miner' };
        function counters(root) {
            (root.querySelectorAll ? root.querySelectorAll('.vc22') : []).forEach(s => {
                if (s.querySelector('.ic78')) return; const ii = s.querySelector('i'); if (!ii) return;
                [...s.childNodes].forEach(n => { if (n.nodeType === 3 && /👷/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/👷/g, ''); });
                s.style.cssText += ';display:inline-flex;flex-direction:row-reverse;align-items:center;gap:3px';
                const sp = document.createElement('span'); sp.innerHTML = html(WK[s.dataset.k] || 'builder', 1.7); ii.after(sp.firstChild);
            });
        }
        const TK = { wood: 'wood', food: 'food', gold: 'gold', stone: 'stone', iron: 'iron', coal: 'coal' };
        function pills(root) {
            (root.querySelectorAll ? root.querySelectorAll('.res-pill') : []).forEach(p => {
                const k = TK[(p.getAttribute('title') || '').split(/[\s—-]/)[0].toLowerCase()]; if (!k) return;
                const im = p.querySelector('img.rs28, [id^="icon-res-"]'); if (!im || im.querySelector('.ic78')) return;
                const sp = document.createElement('span'); sp.innerHTML = html(k, 1.75);
                if (im.id) { im.innerHTML = ''; im.appendChild(sp.firstChild); } else im.parentNode.replaceChild(sp.firstChild, im);
            });
        }
        let q = new Set(), tm = 0;
        const run = () => { tm = 0; const a = [...q]; q = new Set(); a.forEach(x => { if (x.isConnected !== false) { fix(x); if (x.nodeType === 1) { counters(x); pills(x); } } }); };
        new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') q.add(m.target); else m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.classList && n.classList.contains('ic78')) return; q.add(n); }); } if (!tm) tm = setTimeout(run, 60); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
        const boot = () => { fix(document.body); counters(document.body); pills(document.body); };
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
        setInterval(() => { fix(document.body); counters(document.body); pills(document.body); }, 2500);
        console.log('v80 icons ok');
    } catch (e) { console.warn('icons80', e); }
})();
;