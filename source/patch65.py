# 0.5.2 — mobile version: viewport bootstrap, install-to-home-screen tags, render-resolution cap
BOOT = '''<script>(function(){var q=/[?&]mobile=1/.test(location.search),nq=/[?&]mobile=0/.test(location.search),c=false;try{c=matchMedia('(pointer:coarse)').matches&&matchMedia('(hover:none)').matches}catch(e){}
window.MOBILE65=!nq&&(q||(c&&Math.min(screen.width,screen.height)<=1000));window.DPRCAP65=window.MOBILE65?1.3:2;
var m=document.createElement('meta');m.name='viewport';document.head.appendChild(m);
function fit(){var land=true;try{land=matchMedia('(orientation:landscape)').matches}catch(e){}
m.content=window.MOBILE65&&land?'width=980,minimum-scale=0.2,maximum-scale=1,user-scalable=no,viewport-fit=cover':'width=device-width,initial-scale=1,viewport-fit=cover'}
fit();window.addEventListener('orientationchange',function(){setTimeout(fit,50)});window.addEventListener('resize',fit);window.__fit65=fit;})();</script>
<link rel="manifest" href="manifest.json"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="theme-color" content="#0d0a07"><link rel="apple-touch-icon" href="icon-192.png">'''
rep('<meta name="viewport" content="width=device-width, initial-scale=1.0">', BOOT)
rep("const dpr = Math.min(window.devicePixelRatio || 1, 2);\n        viewportWidth", "const dpr = Math.min(window.devicePixelRatio || 1, window.DPRCAP65 || 2);\n        viewportWidth")
