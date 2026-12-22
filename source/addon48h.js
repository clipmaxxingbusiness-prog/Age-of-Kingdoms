// ======================================================================
// v48h — AoE3-style HUD: the map fills the whole screen; a compact resource strip floats top-left, menu buttons top-right,
//        the selection + command panels sit bottom-left, and a round minimap sits bottom-right.
// ======================================================================
(function () {
    'use strict';
    const css = `
html,body{overflow:hidden}
body{position:relative}
main.relative{position:fixed!important;inset:0!important;z-index:0}
header.medieval-panel{position:fixed!important;top:0;left:0;right:0;z-index:30;background:transparent!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;padding:6px 8px!important;pointer-events:none;align-items:flex-start!important;flex-wrap:nowrap!important}
header.medieval-panel>*{pointer-events:auto}
header.medieval-panel>div:first-child{background:linear-gradient(180deg,rgba(32,24,16,.88),rgba(16,12,8,.86));border:1px solid #8a6a30;border-radius:8px;padding:3px 5px;box-shadow:0 2px 10px rgba(0,0,0,.55);gap:2px!important;flex-wrap:wrap}
header.medieval-panel .res-pill{padding:2px 6px!important;background:rgba(0,0,0,.28)!important;border:1px solid rgba(138,106,48,.55)!important;border-radius:6px!important;font-size:12px!important;margin:1px 2px!important}
header.medieval-panel>div:nth-child(2){position:fixed;top:50px;left:8px;z-index:30;background:linear-gradient(180deg,rgba(32,24,16,.9),rgba(16,12,8,.88));border:1px solid #8a6a30;border-radius:8px;padding:2px 8px;box-shadow:0 2px 10px rgba(0,0,0,.55);gap:8px!important}
header.medieval-panel>div:nth-child(2) *{font-size:11px!important}
header.medieval-panel>div:last-child{background:linear-gradient(180deg,rgba(32,24,16,.88),rgba(16,12,8,.86));border:1px solid #8a6a30;border-radius:8px;padding:3px 4px;box-shadow:0 2px 10px rgba(0,0,0,.55);flex-wrap:wrap;justify-content:flex-end;max-width:min(52vw,520px);gap:3px}
header.medieval-panel>div:last-child .medieval-btn{padding:2px 7px!important;font-size:11px!important;margin:1px!important;line-height:1.25}
#score48{top:52px!important}
footer.medieval-panel{position:fixed!important;left:0;right:0;bottom:0;z-index:30;height:auto!important;background:transparent!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;padding:0 8px 8px 8px!important;display:flex!important;align-items:flex-end;gap:6px!important;pointer-events:none}
footer.medieval-panel>*{pointer-events:auto;grid-column:auto!important}
footer.medieval-panel>div:nth-child(1){flex:0 0 auto;width:min(210px,30vw);height:190px;background:linear-gradient(180deg,rgba(34,26,17,.93),rgba(18,13,9,.93))!important;border:1px solid #8a6a30!important;border-radius:8px 0 0 8px;box-shadow:0 3px 14px rgba(0,0,0,.6)}
footer.medieval-panel>div:nth-child(2){flex:0 1 auto;width:min(440px,calc(100vw - 480px));min-width:280px;height:190px;background:linear-gradient(180deg,rgba(34,26,17,.93),rgba(18,13,9,.93))!important;border:1px solid #8a6a30!important;border-left:0!important;border-radius:0 8px 8px 0;box-shadow:0 3px 14px rgba(0,0,0,.6);margin-left:-6px}
footer.medieval-panel>div:nth-child(3){display:flex!important;flex:0 0 auto;margin-left:auto;width:206px;height:206px;border-radius:50%!important;padding:0!important;align-items:center;justify-content:center;background:radial-gradient(circle,#1b2a3a 0,#0d141c 70%)!important;border:3px solid #b98a3e!important;box-shadow:0 0 0 2px #000,0 3px 16px rgba(0,0,0,.7),inset 0 0 18px #000;overflow:hidden}
footer.medieval-panel>div:nth-child(3)>div{width:146px!important;height:146px!important;flex:none}
#minimapCanvas{border-radius:6px!important;border:1px solid #6a5226!important}
#res-strip22{display:none!important}
#empty-selection p.italic,#empty-selection .text-2xl{display:none}
footer.medieval-panel:has(#empty-selection:not(.hidden))>div:nth-child(1),footer.medieval-panel:has(#empty-selection:not(.hidden))>div:nth-child(2){display:none!important}
#command-grid{grid-template-columns:repeat(5,minmax(0,1fr))!important}
@media (max-width:820px){
 footer.medieval-panel>div:nth-child(1){width:128px;height:128px}
 footer.medieval-panel>div:nth-child(2){width:calc(100vw - 340px);min-width:210px;height:128px}
 footer.medieval-panel>div:nth-child(3){width:140px;height:140px}
 footer.medieval-panel>div:nth-child(3)>div{width:98px!important;height:98px!important}
 header.medieval-panel>div:last-child{max-width:46vw}
}
@media (max-height:520px){
 footer.medieval-panel>div:nth-child(1),footer.medieval-panel>div:nth-child(2){height:132px;padding:5px!important}
 #command-grid{gap:3px!important}
 #command-grid>button{padding:1px 2px!important}
 #command-grid>button>span:first-child{font-size:13px!important;margin:0!important}
 #command-grid>button>span:nth-child(2){font-size:9px!important}
 #command-grid>button>span:nth-child(3){font-size:8px!important}
 #command-title{font-size:10px!important}
}
`;
    const st = document.createElement('style'); st.id = 'ui48'; st.textContent = css; document.head.appendChild(st);
    function fit() { try { if (typeof resizeCanvas === 'function') resizeCanvas(); } catch (e) { } }
    window.addEventListener('load', () => { setTimeout(fit, 50); setTimeout(fit, 600); });
    setTimeout(fit, 100);
    // the main viewport now spans the whole window: keep world-edge scrolling away from the floating panels
    console.log('v48h hud ok');
})();
