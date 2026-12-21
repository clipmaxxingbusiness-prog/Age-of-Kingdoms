// ======================================================================
// v28.0 — RELIC LANTERNS + CAMPAIGN BUTTON ("coming soon" screen)
// ======================================================================
(function () {
    // ------------------------------------------------------------------ relic = little golden lantern
    if (typeof drawRelic === 'function') {
        drawRelic = function (rl) {
            const t = (typeof gameTime === 'number' ? gameTime : 0), ph = (rl.id || 0) * 1.7;
            const flick = 0.82 + 0.18 * Math.sin(t * 9 + ph) * Math.sin(t * 5.3 + ph * 2) + 0.06 * Math.sin(t * 17 + ph);
            const pulse = 0.65 + 0.35 * Math.sin(t * 2.6 + ph), bob = Math.sin(t * 1.8 + ph) * 0.8;
            ctx.save(); ctx.translate(rl.x, rl.y);
            // warm pool of light on the ground
            let g = ctx.createRadialGradient(0, 3, 1, 0, 3, 34); g.addColorStop(0, `rgba(255,214,110,${0.42 * pulse})`); g.addColorStop(0.5, `rgba(255,190,70,${0.16 * pulse})`); g.addColorStop(1, 'rgba(255,190,70,0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 3, 34, 20, 0, 0, 7); ctx.fill();
            // ground shadow
            ctx.fillStyle = 'rgba(0,0,0,0.30)'; ctx.beginPath(); ctx.ellipse(1, 9, 9, 3.2, 0, 0, 7); ctx.fill();
            ctx.translate(0, bob * 0.5);
            const O = '#2a1706';
            // little stone/wood foot
            ctx.fillStyle = '#6b4a26'; ctx.beginPath(); ctx.moveTo(-7, 9); ctx.lineTo(7, 9); ctx.lineTo(5.5, 6.5); ctx.lineTo(-5.5, 6.5); ctx.closePath(); ctx.fill(); ctx.strokeStyle = O; ctx.lineWidth = 1.1; ctx.stroke();
            // glass body with glowing flame
            const gl = ctx.createLinearGradient(0, -8, 0, 7); gl.addColorStop(0, '#fff3b0'); gl.addColorStop(0.55, `rgba(255,${190 + 30 * flick | 0},80,1)`); gl.addColorStop(1, '#d9801f');
            ctx.beginPath(); ctx.moveTo(-5.2, 6.5); ctx.lineTo(-6.4, -5); ctx.lineTo(6.4, -5); ctx.lineTo(5.2, 6.5); ctx.closePath(); ctx.fillStyle = gl; ctx.fill();
            // flame
            ctx.fillStyle = 'rgba(255,255,235,0.95)'; ctx.beginPath(); ctx.ellipse(0, 0.5, 1.9 * flick, 4.4 * flick, 0, 0, 7); ctx.fill();
            ctx.fillStyle = 'rgba(255,230,140,0.7)'; ctx.beginPath(); ctx.ellipse(0, 1, 3.4, 5.4, 0, 0, 7); ctx.fill();
            // golden frame: corner posts, rings
            ctx.strokeStyle = O; ctx.lineWidth = 2.6; ctx.lineJoin = 'round';
            ctx.beginPath(); ctx.moveTo(-5.2, 6.5); ctx.lineTo(-6.4, -5); ctx.lineTo(6.4, -5); ctx.lineTo(5.2, 6.5); ctx.closePath(); ctx.stroke();
            ctx.strokeStyle = '#e8b83c'; ctx.lineWidth = 1.4; ctx.stroke();
            ctx.strokeStyle = '#e8b83c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(0, 6.5); ctx.moveTo(-5.8, 0.5); ctx.lineTo(5.8, 0.5); ctx.stroke();
            // roof cap
            ctx.beginPath(); ctx.moveTo(-8, -5); ctx.lineTo(0, -11.5); ctx.lineTo(8, -5); ctx.closePath(); ctx.fillStyle = '#d9a52e'; ctx.fill(); ctx.strokeStyle = O; ctx.lineWidth = 1.4; ctx.stroke();
            ctx.fillStyle = 'rgba(255,248,200,0.7)'; ctx.beginPath(); ctx.moveTo(-6, -5.6); ctx.lineTo(-0.6, -10); ctx.lineTo(-1.4, -10); ctx.lineTo(-7, -5.6); ctx.fill();
            // carrying ring
            ctx.beginPath(); ctx.arc(0, -13.4, 2.6, 0, 7); ctx.strokeStyle = O; ctx.lineWidth = 2.2; ctx.stroke(); ctx.strokeStyle = '#f2cf5a'; ctx.lineWidth = 1.1; ctx.stroke();
            // additive glow + sparkles
            ctx.globalCompositeOperation = 'lighter';
            g = ctx.createRadialGradient(0, 0, 1, 0, 0, 20); g.addColorStop(0, `rgba(255,220,120,${0.42 * flick})`); g.addColorStop(1, 'rgba(255,200,80,0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fill();
            for (let i = 0; i < 3; i++) { const a = t * 0.9 + i * 2.1 + ph, r = 12 + 3 * Math.sin(t * 2 + i), sx = Math.cos(a) * r, sy = -4 + Math.sin(a) * r * 0.5 - ((t * 6 + i * 5) % 10); ctx.fillStyle = `rgba(255,235,160,${0.5 * (0.5 + 0.5 * Math.sin(t * 6 + i))})`; ctx.beginPath(); ctx.arc(sx, sy, 0.9, 0, 7); ctx.fill(); }
            ctx.globalCompositeOperation = 'source-over';
            ctx.restore();
        };
    }

    // ------------------------------------------------------------------ campaign button + coming-soon screen
    const css = document.createElement('style');
    css.textContent = `
#btn-menu-campaign28{background:linear-gradient(180deg,#8a8d92 0%,#64676c 45%,#46484c 100%) !important;border:1px solid #1b1c1e !important;color:#e6e8ea !important;text-shadow:0 1px 0 #000;box-shadow:0 0 0 1px #9a9da2,inset 0 1px 0 rgba(255,255,255,.35),inset 0 -2px 0 rgba(0,0,0,.4),0 3px 5px rgba(0,0,0,.6) !important;cursor:pointer;opacity:1 !important}
#btn-menu-campaign28:hover{filter:brightness(1.12)}
#camp28{position:fixed;inset:0;z-index:100000;display:none;align-items:center;justify-content:center;background:rgba(8,5,2,.72);backdrop-filter:blur(2px)}
#camp28.on{display:flex;animation:c28in .25s ease-out}
@keyframes c28in{from{opacity:0}to{opacity:1}}
#camp28 .board{position:relative;width:min(640px,88vw);padding:54px 28px 34px;text-align:center;border-radius:10px;
 background:
  repeating-linear-gradient(90deg,rgba(0,0,0,0) 0,rgba(0,0,0,0) 118px,rgba(20,10,2,.75) 118px,rgba(20,10,2,.75) 121px,rgba(255,200,120,.08) 121px,rgba(255,200,120,.08) 122px),
  repeating-linear-gradient(0deg,rgba(60,30,8,.18) 0,rgba(60,30,8,.18) 2px,rgba(0,0,0,0) 2px,rgba(0,0,0,0) 7px),
  linear-gradient(180deg,#7a5230 0%,#5e3d20 50%,#472d16 100%);
 border:3px solid #c99a3b;box-shadow:0 0 0 2px #2a1707,0 0 0 6px #7e5a1d,0 0 0 8px #1a0f04,0 20px 60px rgba(0,0,0,.8),inset 0 0 60px rgba(0,0,0,.55)}
#camp28 .board:before,#camp28 .board:after{content:'';position:absolute;top:10px;width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff2b8,#c0902d 60%,#6d4a10);box-shadow:0 1px 2px #000}
#camp28 .board:before{left:12px}#camp28 .board:after{right:12px}
#camp28 .crest{font-size:40px;line-height:1;filter:drop-shadow(0 2px 3px #000)}
#camp28 h2{margin:6px 0 4px;font-family:'Cinzel','Trajan Pro',Georgia,serif;font-weight:900;font-size:clamp(28px,6vw,52px);letter-spacing:.14em;text-transform:uppercase;
 background:linear-gradient(180deg,#fff3b0 0%,#f2c744 42%,#b07a1c 60%,#f7d768 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 0 #3a2208) drop-shadow(0 4px 6px rgba(0,0,0,.7))}
#camp28 .sub{font-family:Georgia,serif;font-style:italic;color:#f0d9a0;opacity:.92;margin:10px 0 22px;font-size:15px;text-shadow:0 1px 2px #000}
#camp28 .rule{height:2px;margin:12px auto;width:70%;background:linear-gradient(90deg,transparent,#d9ac45,transparent)}
#camp28 button{font-family:'Cinzel',Georgia,serif;font-weight:700;letter-spacing:.2em;text-transform:uppercase;font-size:13px;color:#fbe9b4;padding:10px 34px;cursor:pointer;border-radius:4px;border:1px solid #1a0f04;
 background:linear-gradient(180deg,#8a5d33,#5a3a1d 55%,#3f2610);box-shadow:0 0 0 1px #c99a3b,inset 0 1px 0 rgba(255,225,160,.45),0 3px 6px rgba(0,0,0,.7);text-shadow:0 1px 0 #000}
#camp28 button:hover{filter:brightness(1.15)}`;
    document.head.appendChild(css);

    const ov = document.createElement('div'); ov.id = 'camp28';
    ov.innerHTML = `<div class="board"><div class="crest">⚜️</div><h2>Campaigns</h2><div class="rule"></div><h2 style="font-size:clamp(22px,4.6vw,38px);margin-top:14px">Coming Soon</h2><div class="sub">Tales of kings, conquests and glory are being written.</div><div class="rule"></div><button id="camp28-back">Back</button></div>`;
    document.body.appendChild(ov);
    const close = () => ov.classList.remove('on');
    ov.querySelector('#camp28-back').addEventListener('click', close);
    ov.addEventListener('click', e => { if (e.target === ov) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov.classList.contains('on')) { close(); e.stopPropagation(); } }, true);

    function wire() {
        const btns = [...document.querySelectorAll('button')].filter(b => /Campaigns/i.test(b.textContent) && b.id !== 'camp28-back');
        const b = btns.find(x => x.disabled) || btns[0]; if (!b || b.id === 'btn-menu-campaign28') return !!b;
        b.id = 'btn-menu-campaign28'; b.disabled = false; b.textContent = 'Campaigns';
        b.addEventListener('click', () => ov.classList.add('on'));
        return true;
    }
    if (!wire()) { let n = 0; const iv = setInterval(() => { if (wire() || ++n > 20) clearInterval(iv); }, 300); }
})();
