// addon37k — Brightness and Contrast sliders (Settings > Graphics). Saved per browser; applied to the whole page.
(function () {
    const KEY = 'aok_bc45';
    let V = { b: 1, c: 1 };
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && isFinite(s.b) && isFinite(s.c)) V = { b: +s.b, c: +s.c }; } catch (e) { }
    function apply() {
        const root = document.documentElement;
        if (Math.abs(V.b - 1) < .005 && Math.abs(V.c - 1) < .005) root.style.filter = '';
        else root.style.filter = 'brightness(' + V.b.toFixed(2) + ') contrast(' + V.c.toFixed(2) + ')';
        try { localStorage.setItem(KEY, JSON.stringify(V)); } catch (e) { }
    }
    apply();
    function addRows() {
        const page = document.querySelector('.s22-page'); const gfx = [...document.querySelectorAll('.s22-page')].find((p, i) => (document.querySelectorAll('.s22-tab')[i] || {}).dataset && document.querySelectorAll('.s22-tab')[i].dataset.k === 'graphics');
        if (!gfx || gfx.dataset.bc45) return; gfx.dataset.bc45 = 1;
        const mk = (label, desc, key, min, max) => {
            const r = document.createElement('div'); r.className = 's22-row';
            r.innerHTML = `<div class="s22-lab"><b>${label}</b><small>${desc}</small></div><div class="s22-ctl"><input type="range" min="${min}" max="${max}" step="0.05"><span></span></div>`;
            const i = r.querySelector('input'), s = r.querySelector('span'); i.value = V[key]; s.textContent = Math.round(V[key] * 100) + '%';
            i.oninput = () => { V[key] = +i.value; s.textContent = Math.round(V[key] * 100) + '%'; apply(); };
            r._sync = () => { i.value = V[key]; s.textContent = Math.round(V[key] * 100) + '%'; };
            return r;
        };
        const rb = mk('Brightness', 'Lighter or darker picture. 100% is normal.', 'b', 0.6, 1.8), rc = mk('Contrast', 'Stronger or softer colours. 100% is normal.', 'c', 0.7, 1.6);
        const rs = document.createElement('button'); rs.type = 'button'; rs.className = 's22-btn'; rs.textContent = 'Reset brightness and contrast';
        rs.onclick = () => { V = { b: 1, c: 1 }; apply(); rb._sync(); rc._sync(); };
        gfx.insertBefore(rc, gfx.firstChild); gfx.insertBefore(rb, gfx.firstChild); gfx.appendChild(rs);
    }
    const prev = window.buildSettings22;
    if (typeof prev === 'function') window.buildSettings22 = function () { const r = prev.apply(this, arguments); try { addRows(); } catch (e) { console.error(e); } return r; };
    // fallback: if the panel was built before this script ran
    const t = setInterval(() => { if (document.querySelector('.s22-tab')) { addRows(); clearInterval(t); } }, 400); setTimeout(() => clearInterval(t), 15000);
})();
