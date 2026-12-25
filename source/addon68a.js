// addon68a — multiplayer chat (0.7.4). Press Enter to talk, Enter again to send, Esc to cancel.
(function () {
    'use strict';
    const MP = () => window.MP38;
    const css = document.createElement('style');
    css.textContent = '#chat68{position:fixed;left:12px;bottom:236px;width:360px;max-width:44vw;z-index:9500;pointer-events:none;font:14px/1.3 Georgia,serif}' +
        '#chat68 .ln{background:rgba(12,8,4,.72);color:#f4e6bf;border-left:3px solid #c9a227;padding:3px 8px;margin-top:3px;border-radius:3px;text-shadow:0 1px 2px #000;transition:opacity 1.2s;word-wrap:break-word}' +
        '#chat68 .ln b{color:#ffd76a}#chat68 .ln.me{border-left-color:#5fbf6a}#chat68 .ln.sys{border-left-color:#888;font-style:italic;opacity:.9}#chat68 .ln.old{opacity:0}' +
        '#chat68 input{pointer-events:auto;display:none;width:100%;box-sizing:border-box;margin-top:5px;background:rgba(12,8,4,.92);color:#fff;border:1px solid #c9a227;border-radius:4px;padding:6px 8px;font:15px Georgia,serif;outline:none}' +
        '#chat68.open input{display:block}#chat68.open .ln.old{opacity:.85}#chatbtn68{position:fixed;left:12px;bottom:198px;z-index:9500;display:none;background:rgba(12,8,4,.8);color:#f4e6bf;border:1px solid #8a6d2e;border-radius:5px;padding:4px 10px;font:13px Georgia,serif;cursor:pointer}';
    document.head.appendChild(css);
    const box = document.createElement('div'); box.id = 'chat68'; box.innerHTML = '<div id="cl68"></div><input id="ci68" maxlength="200" placeholder="Say something... (Enter to send, Esc to close)" autocomplete="off">';
    document.body.appendChild(box);
    const btn = document.createElement('button'); btn.id = 'chatbtn68'; btn.textContent = '💬 Chat (Enter)'; document.body.appendChild(btn);
    const log = box.querySelector('#cl68'), inp = box.querySelector('#ci68');
    const myName = () => { try { const a = JSON.parse(localStorage.getItem('eaw_accounts67') || 'null'); if (a && a.cur) return a.cur; } catch (e) { } const m = MP(); return m && m.role === 'host' ? 'Host' : 'Guest'; };
    const live = () => { const m = MP(); return !!(m && m.live && m.link); };
    function add(who, text, cls) {
        const d = document.createElement('div'); d.className = 'ln ' + (cls || ''); if (who) { const b = document.createElement('b'); b.textContent = who + ': '; d.appendChild(b); } d.appendChild(document.createTextNode(text));
        log.appendChild(d); while (log.children.length > 40) log.removeChild(log.firstChild);
        setTimeout(() => d.classList.add('old'), 14000);
    }
    function open() { if (!live()) return; box.classList.add('open'); inp.value = ''; inp.focus(); }
    function close() { box.classList.remove('open'); inp.blur(); inp.value = ''; }
    function sendNow() {
        const t = inp.value.replace(/\s+/g, ' ').trim().slice(0, 200); close(); if (!t) return;
        const n = myName(); add(n, t, 'me'); try { MP().send({ t: 'chat', n, s: t }); } catch (e) { }
    }
    ['keydown', 'keyup', 'keypress'].forEach(ev => inp.addEventListener(ev, e => { e.stopPropagation(); if (ev === 'keydown') { if (e.key === 'Enter') { sendNow(); e.preventDefault(); } else if (e.key === 'Escape') { close(); e.preventDefault(); } } }));
    window.addEventListener('keydown', e => {
        if (e.key !== 'Enter' || e.target === inp || !live()) return; const tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return; open(); e.preventDefault();
    });
    btn.onclick = () => (box.classList.contains('open') ? close() : open());
    let was = false;
    setInterval(() => {
        const l = live(); btn.style.display = l ? 'block' : 'none'; box.style.display = l ? 'block' : 'none';
        if (l && !was) { add('', 'Chat is on. Press Enter to talk to your friend.', 'sys'); }
        if (!l && was) close(); was = l;
    }, 700);
    window.CHAT68 = { recv(m) { const n = String(m.n || 'Friend').slice(0, 24), s = String(m.s || '').slice(0, 200); add(n, s, ''); try { SoundEngine.playSFX('ui'); } catch (e) { } }, say: (t) => { inp.value = t; sendNow(); } };
})();
