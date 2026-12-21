// ======================================================================
// v47.0 — SLEEK UI: glass panels, thin gold hairlines, rounded chips and buttons (replaces the heavy bronze bevel)
// ======================================================================
(function () {
    const css = `
:root{--g47:#d9b25e;--g47-lo:rgba(217,178,94,.34);--g47-faint:rgba(217,178,94,.16);--ink47:#0f0d0a;--glass47:rgba(18,15,12,.86);--parch:#f4e8c6;--r47:10px}
body{background:#07060a}
/* panels */
.medieval-panel{background:linear-gradient(180deg,rgba(33,27,21,.97),rgba(19,15,12,.98))!important;border:1px solid var(--g47-lo)!important;border-image:none!important;border-radius:var(--r47)!important;
  box-shadow:0 12px 34px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,236,190,.09)!important}
header.medieval-panel,footer.medieval-panel{border-radius:0!important;background:linear-gradient(180deg,rgba(24,19,15,.95),rgba(14,11,9,.92))!important;backdrop-filter:blur(8px)}
header.medieval-panel{border-width:0 0 1px!important;box-shadow:0 6px 22px rgba(0,0,0,.5)!important}
footer.medieval-panel{border-width:1px 0 0!important;box-shadow:0 -6px 22px rgba(0,0,0,.5)!important}
.ornate-frame::before,.ornate-frame::after{display:none!important}
/* resource chips and insets */
.res-pill{background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.025))!important;border:1px solid rgba(255,255,255,.09)!important;border-radius:999px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.06)!important}
.vellum-inset{background:rgba(0,0,0,.3)!important;border:1px solid rgba(255,255,255,.07)!important;border-radius:var(--r47)!important;box-shadow:inset 0 2px 12px rgba(0,0,0,.55)!important}
/* buttons */
.medieval-btn{background:linear-gradient(180deg,#463a2d,#2e261d)!important;border:1px solid var(--g47-lo)!important;border-radius:8px!important;color:var(--parch)!important;text-shadow:none!important;
  box-shadow:inset 0 1px 0 rgba(255,236,190,.14),0 2px 6px rgba(0,0,0,.4)!important;transition:transform .12s,box-shadow .12s,background .12s}
.medieval-btn:hover:not(:disabled){background:linear-gradient(180deg,#5a4a37,#3a3025)!important;border-color:var(--g47)!important;box-shadow:inset 0 1px 0 rgba(255,236,190,.22),0 0 0 1px var(--g47-faint),0 4px 14px rgba(217,178,94,.18)!important;transform:translateY(-1px)!important}
.medieval-btn:active:not(:disabled){transform:translateY(0)!important;box-shadow:inset 0 2px 6px rgba(0,0,0,.6)!important}
.medieval-btn-primary{background:linear-gradient(180deg,#b23a2d,#7d1f18)!important;border:1px solid rgba(255,214,150,.55)!important;border-radius:8px!important;letter-spacing:.12em!important;
  box-shadow:inset 0 1px 0 rgba(255,210,180,.35),0 4px 14px rgba(120,20,12,.5)!important}
.medieval-btn-primary:hover{background:linear-gradient(180deg,#c9473a,#8f251c)!important;box-shadow:inset 0 1px 0 rgba(255,225,200,.45),0 6px 20px rgba(180,40,25,.5)!important;transform:translateY(-1px)!important}
#command-grid>button{border-radius:8px!important}
/* small bits */
#toast-container>div{background:rgba(20,16,12,.92)!important;border:1px solid var(--g47-lo)!important;border-radius:999px!important;backdrop-filter:blur(6px);box-shadow:0 6px 20px rgba(0,0,0,.55)!important;padding:6px 18px!important}
#build-banner{border-radius:999px!important;border:1px solid var(--g47-lo)!important;background:rgba(20,16,12,.92)!important}
select,input[type=text],input[type=number],textarea{background:#14100c!important;border:1px solid var(--g47-lo)!important;border-radius:8px!important;color:var(--parch)!important}
kbd{border-radius:5px!important;border:1px solid var(--g47-lo)!important;background:#1a1510!important}
#minimapCanvas{border:1px solid var(--g47)!important;border-radius:10px!important;box-shadow:0 0 0 3px rgba(0,0,0,.5),0 8px 22px rgba(0,0,0,.6)!important}
.viewport-vignette{box-shadow:inset 0 0 90px rgba(0,0,0,.55)!important}
::-webkit-scrollbar{width:7px;height:7px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:rgba(217,178,94,.35);border:0;border-radius:6px}
::-webkit-scrollbar-thumb:hover{background:rgba(217,178,94,.6)}
/* modals */
#help-modal .medieval-panel,#settings-modal .medieval-panel,#gameover-modal .medieval-panel,#menu-skirmish-view{border-radius:16px!important}
`;
    const st = document.createElement('style'); st.id = 'ui47'; st.textContent = css; document.head.appendChild(st);
})();
