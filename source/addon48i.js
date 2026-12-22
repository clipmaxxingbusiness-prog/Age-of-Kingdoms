// v48i — the classic bottom bar is back; only the minimap got bigger (and the footer a little taller to fit it)
(function () {
    'use strict';
    const st = document.createElement('style'); st.id = 'ui48i';
    st.textContent = `
footer.medieval-panel{--mm:clamp(196px,30vh,272px);height:var(--mm)!important;grid-template-columns:27% 1fr var(--mm)!important}
footer.medieval-panel>*{grid-column:auto!important}
footer.medieval-panel>div:nth-child(3){display:flex!important}
@media (max-width:640px){footer.medieval-panel{grid-template-columns:40% 60%!important}}
`;
    document.head.appendChild(st);
    function fit() { try { if (typeof resizeCanvas === 'function') resizeCanvas(); } catch (e) { } }
    window.addEventListener('load', () => { setTimeout(fit, 50); setTimeout(fit, 600); }); setTimeout(fit, 100);
})();
