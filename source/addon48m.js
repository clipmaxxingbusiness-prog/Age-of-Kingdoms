// ======================================================================
// v48m — NEW UNIT MODELS: every person is drawn with the "concept sketch" paper-doll painter
//        (tapered limbs, shaded cloth/steel, faces, proper helmets, shields and weapons) and baked into sprites.
// ======================================================================
(function () {
    'use strict';
    const OLK = 0.95;                          // outline thickness multiplier (the figure is drawn in ~540-unit space)
function hx(h){return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
function sh(h,n){const [r,g,b]=hx(h);const f=v=>Math.max(0,Math.min(255,Math.round(v+n)));return '#'+[f(r),f(g),f(b)].map(v=>v.toString(16).padStart(2,'0')).join('')}
let c; const INK='#1a110a';
function rng(s){return()=>(s=(s*1664525+1013904223)>>>0)/4294967296}
function lg(x0,x1,col,a=30,b=-38){const g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,sh(col,a));g.addColorStop(.45,col);g.addColorStop(1,sh(col,b));return g}
function limb(a,b,w1,w2,col){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;
 c.beginPath();c.moveTo(a[0]+nx*w1/2,a[1]+ny*w1/2);c.lineTo(b[0]+nx*w2/2,b[1]+ny*w2/2);c.arc(b[0],b[1],w2/2,Math.atan2(ny,nx),Math.atan2(ny,nx)+Math.PI,true);c.lineTo(a[0]-nx*w1/2,a[1]-ny*w1/2);c.arc(a[0],a[1],w1/2,Math.atan2(-ny,-nx),Math.atan2(-ny,-nx)+Math.PI,true);c.closePath();
 const mx=Math.min(a[0],b[0])-Math.max(w1,w2)/2,Mx=Math.max(a[0],b[0])+Math.max(w1,w2)/2;c.fillStyle=lg(mx,Mx,col);c.fill();c.lineWidth=3;c.strokeStyle=INK;c.lineJoin='round';c.stroke()}
function poly(pts,col,o={}){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();
 let x0=1e9,x1=-1e9;pts.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0])});c.fillStyle=o.flat?col:lg(x0,x1,col,o.a??26,o.b??-34);c.fill();if(!o.noOut){c.lineWidth=o.w||3;c.strokeStyle=INK;c.lineJoin='round';c.stroke()}}
function curve(pts,col,o={}){ // smooth closed shape through points
 c.beginPath();const n=pts.length;const m=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2];let s=m(pts[n-1],pts[0]);c.moveTo(s[0],s[1]);
 for(let i=0;i<n;i++){const e=m(pts[i],pts[(i+1)%n]);c.quadraticCurveTo(pts[i][0],pts[i][1],e[0],e[1])}c.closePath();
 let x0=1e9,x1=-1e9;pts.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0])});c.fillStyle=o.flat?col:lg(x0,x1,col,o.a??26,o.b??-34);c.fill();if(!o.noOut){c.lineWidth=o.w||3;c.strokeStyle=INK;c.stroke()}}
function ell(x,y,rx,ry,col,o={}){c.beginPath();c.ellipse(x,y,rx,ry,o.rot||0,0,6.3);c.fillStyle=o.flat?col:lg(x-rx,x+rx,col,o.a??30,o.b??-36);c.fill();if(!o.noOut){c.lineWidth=o.w||3;c.strokeStyle=INK;c.stroke()}}
function line(a,b,w,col){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}
function folds(x,y0,y1,w,n,alpha=.22){c.strokeStyle='rgba(0,0,0,'+alpha+')';c.lineWidth=2.2;for(let i=0;i<n;i++){const x0=x-w/2+w*(i+.5)/n;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x0+(i%2?6:-6),(y0+y1)/2,x0+(i-n/2)*3,y1);c.stroke()}}
function face(x,y,sk,o={}){ // head ~ 36 wide, 44 tall
 const hr=o.hr||1; ell(x,y,34*hr,40*hr,sk,{a:26,b:-40});
 c.fillStyle='rgba(180,70,50,.16)';c.beginPath();c.ellipse(x-14*hr,y+10*hr,9*hr,6*hr,0,0,6.3);c.ellipse(x+14*hr,y+10*hr,9*hr,6*hr,0,0,6.3);c.fill();
 if(!o.hideEyes){for(const s of[-1,1]){const ex=x+s*13*hr,ey=y-2*hr;c.fillStyle='#f4ead8';c.beginPath();c.ellipse(ex,ey,7*hr,4.2*hr,0,0,6.3);c.fill();c.fillStyle=o.eye||'#3a2a1a';c.beginPath();c.arc(ex+s*0.5,ey,3.2*hr,0,6.3);c.fill();c.fillStyle=INK;c.beginPath();c.arc(ex+s*.5,ey,1.5*hr,0,6.3);c.fill();
  c.strokeStyle=o.brow||'#2a1a0e';c.lineWidth=3.6*hr;c.lineCap='round';c.beginPath();c.moveTo(ex-s*8*hr,ey-8*hr+(s>0?-1:1));c.quadraticCurveTo(ex,ey-12*hr,ex+s*8*hr,ey-8*hr+(o.fierce?5*hr:0));c.stroke();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1.4;c.beginPath();c.ellipse(ex,ey,7*hr,4.2*hr,0,Math.PI,6.28);c.stroke()}}
 c.strokeStyle=sh(sk,-52);c.lineWidth=2.4;c.beginPath();c.moveTo(x-1,y+2*hr);c.quadraticCurveTo(x-5*hr,y+14*hr,x+1,y+16*hr);c.stroke();
 c.strokeStyle=sh(sk,-62);c.lineWidth=2.6;c.beginPath();c.moveTo(x-9*hr,y+25*hr);c.quadraticCurveTo(x,y+(o.smile?29:26)*hr,x+9*hr,y+25*hr);c.stroke();
 if(o.beard){const bc=o.beard;c.fillStyle=bc;c.beginPath();c.moveTo(x-32*hr,y+4*hr);c.quadraticCurveTo(x-30*hr,y+50*hr,x,y+(o.beardLen||52)*hr);c.quadraticCurveTo(x+30*hr,y+50*hr,x+32*hr,y+4*hr);c.quadraticCurveTo(x+22*hr,y+24*hr,x,y+22*hr);c.quadraticCurveTo(x-22*hr,y+24*hr,x-32*hr,y+4*hr);c.fill();c.lineWidth=2.5;c.strokeStyle=INK;c.stroke();
  c.strokeStyle='rgba(255,255,255,.14)';c.lineWidth=1.6;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(x+i*8*hr,y+26*hr);c.lineTo(x+i*9*hr,y+44*hr);c.stroke()}}
 if(o.stache){c.fillStyle=o.stache;c.beginPath();c.moveTo(x,y+17*hr);c.quadraticCurveTo(x-16*hr,y+14*hr,x-22*hr,y+26*hr);c.quadraticCurveTo(x-8*hr,y+22*hr,x,y+22*hr);c.quadraticCurveTo(x+8*hr,y+22*hr,x+22*hr,y+26*hr);c.quadraticCurveTo(x+16*hr,y+14*hr,x,y+17*hr);c.fill()}}
function hair(x,y,col,o={}){c.fillStyle=col;c.beginPath();c.moveTo(x-37,y+4);c.quadraticCurveTo(x-42,y-48,x,y-46);c.quadraticCurveTo(x+42,y-48,x+37,y+4);c.quadraticCurveTo(x+30,y-22,x,y-28);c.quadraticCurveTo(x-30,y-22,x-37,y+4);c.fill();c.lineWidth=2.5;c.strokeStyle=INK;c.stroke();if(o.long){c.beginPath();c.moveTo(x-37,y+4);c.quadraticCurveTo(x-48,y+40,x-30,y+66);c.lineTo(x-26,y+10);c.fill();c.stroke()}}
// ---- helmets (head centre x,y)
const HELM={
 corinthian(x,y,col,cr){ // bronze dome, cheek guards, T slit, crest
  curve([[x-40,y-4],[x-42,y-40],[x,y-58],[x+42,y-40],[x+40,y-4],[x+36,y+34],[x+20,y+52],[x+10,y+30],[x-10,y+30],[x-20,y+52],[x-36,y+34]],col,{a:44,b:-46});
  c.fillStyle='#120b06';c.beginPath();c.moveTo(x-26,y-8);c.lineTo(x+26,y-8);c.lineTo(x+22,y+4);c.lineTo(x+5,y+4);c.lineTo(x+5,y+30);c.lineTo(x-5,y+30);c.lineTo(x-5,y+4);c.lineTo(x-22,y+4);c.closePath();c.fill();
  c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=3;c.beginPath();c.moveTo(x-28,y-34);c.quadraticCurveTo(x-18,y-50,x-2,y-52);c.stroke();
  if(cr){c.fillStyle=cr;c.beginPath();c.moveTo(x-46,y-34);c.quadraticCurveTo(x,y-120,x+50,y-34);c.lineTo(x+40,y-40);c.quadraticCurveTo(x,y-100,x-38,y-40);c.closePath();c.fill();c.lineWidth=2.5;c.strokeStyle=INK;c.stroke();c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=1.5;for(let i=-4;i<=4;i++){c.beginPath();c.moveTo(x+i*9,y-96+Math.abs(i)*6);c.lineTo(x+i*10,y-42);c.stroke()}}},
 galea(x,y,col){curve([[x-38,y-6],[x-40,y-38],[x,y-54],[x+40,y-38],[x+38,y-6],[x+40,y+34],[x+26,y+40],[x+24,y+6],[x-24,y+6],[x-26,y+40],[x-40,y+34]],col,{a:40,b:-44});c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=3;c.beginPath();c.moveTo(x-28,y-32);c.quadraticCurveTo(x-14,y-48,x,y-48);c.stroke();poly([[x-42,y-26],[x+42,y-26],[x+40,y-16],[x-40,y-16]],sh(col,-12),{});poly([[x-44,y+14],[x-62,y+54],[x-30,y+54],[x-24,y+14]],sh(col,-26),{noOut:false})},
 phrygian(x,y,col){curve([[x-42,y+8],[x-44,y-34],[x-8,y-62],[x+38,y-60],[x+78,y-30],[x+66,y-18],[x+40,y-34],[x+38,y+8],[x,y-12]],col,{a:30,b:-40});c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=2;c.beginPath();c.moveTo(x-30,y-20);c.quadraticCurveTo(x,y-44,x+44,y-40);c.stroke()},
 kettle(x,y,col){curve([[x-42,y-8],[x-36,y-46],[x,y-58],[x+36,y-46],[x+42,y-8],[x+74,y-2],[x+60,y+6],[x-60,y+6],[x-74,y-2]],col,{a:40,b:-44});c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=3;c.beginPath();c.moveTo(x-26,y-38);c.quadraticCurveTo(x-10,y-52,x+6,y-52);c.stroke()},
 greathelm(x,y,col){poly([[x-46,y-52],[x+46,y-52],[x+48,y+40],[x+30,y+54],[x-30,y+54],[x-48,y+40]],col,{a:44,b:-46});c.fillStyle='#120b06';c.fillRect(x-36,y-6,72,9);c.fillRect(x-3,y-6,6,52);for(let i=0;i<5;i++){c.beginPath();c.arc(x+16+(i%2)*10,y+14+Math.floor(i/2)*10,2.2,0,6.3);c.fill()}c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=3;c.beginPath();c.moveTo(x-38,y-40);c.lineTo(x-38,y+30);c.stroke();poly([[x-44,y-52],[x+44,y-52],[x+40,y-40],[x-40,y-40]],sh(col,10),{})},
 kabuto(x,y,col){curve([[x-44,y-2],[x-40,y-44],[x,y-58],[x+40,y-44],[x+44,y-2]],col,{a:38,b:-44});poly([[x-52,y+4],[x-64,y+46],[x-30,y+52],[x-30,y+4]],sh(col,-8),{});poly([[x+52,y+4],[x+64,y+46],[x+30,y+52],[x+30,y+4]],sh(col,-8),{b:-50});poly([[x-52,y-8],[x+52,y-8],[x+62,y+2],[x-62,y+2]],sh(col,-14),{});c.strokeStyle='#e0b43a';c.lineWidth=6;c.lineCap='round';c.beginPath();c.arc(x,y-70,34,Math.PI*.12,Math.PI*.88);c.stroke();c.strokeStyle=INK;c.lineWidth=1.5;c.stroke()},
 hood(x,y,col){curve([[x-46,y+12],[x-48,y-36],[x,y-66],[x+48,y-36],[x+46,y+14],[x+30,y+40],[x,y+34],[x-30,y+40]],col,{a:24,b:-40});ell(x,y+2,28,32,'#1a110a',{flat:true,noOut:true});},
 straw(x,y,col){curve([[x-80,y-12],[x-40,y-20],[x-30,y-52],[x,y-64],[x+30,y-52],[x+40,y-20],[x+80,y-12],[x+50,y-2],[x-50,y-2]],col,{a:36,b:-36});c.strokeStyle='rgba(90,60,20,.5)';c.lineWidth=1.5;for(let i=-6;i<=6;i++){c.beginPath();c.moveTo(x+i*12,y-6);c.lineTo(x+i*5,y-56);c.stroke()}c.fillStyle='#b83a2a';c.fillRect(x-38,y-22,76,7)},
};
const rnd=rng(7);

    // --- ctx proxy: scales every lineWidth so thin sketch strokes stay visible at game size
    function wrapCtx(real) {
        const cache = {};
        return new Proxy({}, {
            get(_, k) { const v = real[k]; if (typeof v === 'function') return cache[k] || (cache[k] = v.bind(real)); return v; },
            set(_, k, v) { if (k === 'strokeStyle' && typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) { const n = parseInt(v.slice(1), 16), L = ((n >> 16) + ((n >> 8) & 255) + (n & 255)) / 3; if (L < 70) v = 'rgba(46,32,22,.5)'; } real[k] = k === 'lineWidth' ? v * OLK : v; return true; }
        });
    }
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
    const mixc = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + [0, 1, 2].map(i => Math.round(A[i] + (B[i] - A[i]) * t).toString(16).padStart(2, '0')).join(''); };
    const tone = h => { const [r, g, b] = hx(h); return (r + g + b) / 3; };
    const satur = h => { const [r, g, b] = hx(h); return Math.max(r, g, b) - Math.min(r, g, b); };
    const fixHex = col => { if (!col) return '#808080'; if (col[0] === '#') return col.length === 4 ? '#' + col[1] + col[1] + col[2] + col[2] + col[3] + col[3] : col.slice(0, 7); const m = String(col).match(/\d+/g); if (m) return '#' + m.slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join(''); return '#808080'; };

    // ------------------------------------------------------------------ helmets (centre of head = x,y)
    const H2 = {};
    H2.nasal = (x, y, col) => { curve([[x - 38, y - 4], [x - 38, y - 40], [x, y - 56], [x + 38, y - 40], [x + 38, y - 4], [x + 30, y - 14], [x, y - 20], [x - 30, y - 14]], '#a9b2bc', { a: 40, b: -44 }); poly([[x - 4, y - 22], [x + 5, y - 22], [x + 6, y + 14], [x - 3, y + 14]], '#8a929a', {}); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 26, y - 36); c.quadraticCurveTo(x - 14, y - 50, x + 2, y - 52); c.stroke(); };
    H2.cap = (x, y, col) => { curve([[x - 38, y - 12], [x - 40, y - 38], [x, y - 56], [x + 40, y - 38], [x + 38, y - 12], [x, y - 22]], '#7a5530', { a: 24, b: -36 }); poly([[x - 40, y - 24], [x + 40, y - 24], [x + 40, y - 15], [x - 40, y - 15]], '#5a3d20', { w: 2 }); };
    H2.leather = H2.cap;
    H2.kettle = (x, y) => HELM.kettle(x, y, '#9aa2ac');
    H2.cone = (x, y) => { curve([[x - 38, y - 4], [x - 28, y - 44], [x, y - 82], [x + 28, y - 44], [x + 38, y - 4], [x + 30, y - 12], [x, y - 18], [x - 30, y - 12]], '#a9b2bc', { a: 44, b: -44 }); poly([[x - 4, y - 18], [x + 5, y - 18], [x + 6, y + 16], [x - 3, y + 16]], '#8a929a', {}); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 16, y - 36); c.lineTo(x - 4, y - 70); c.stroke(); };
    H2.huskhelm = (x, y) => { H2.cone(x, y); c.fillStyle = 'rgba(255,255,255,.18)'; for (let i = -3; i <= 3; i++) for (let j = 0; j < 3; j++) c.fillRect(x + i * 11 - 2, y + 8 + j * 11, 3, 3); poly([[x - 42, y - 2], [x - 34, y + 38], [x + 34, y + 38], [x + 42, y - 2], [x + 30, y + 6], [x - 30, y + 6]], '#8f98a2', { a: 20, b: -30 }); };
    H2.sallet = (x, y) => { curve([[x - 40, y - 2], [x - 42, y - 42], [x, y - 58], [x + 44, y - 40], [x + 50, y + 4], [x + 46, y + 34], [x + 30, y + 44], [x - 30, y + 44], [x - 42, y + 30]], '#a6aeb7', { a: 40, b: -48 }); c.fillStyle = '#120b06'; c.fillRect(x - 34, y - 6, 74, 9); };
    H2.coif = (x, y) => { c.save(); c.beginPath(); c.ellipse(x, y - 2, 52, 62, 0, 0, 6.3); c.ellipse(x, y + 4, 31, 38, 0, 0, 6.3); const g = c.createLinearGradient(x - 50, y - 60, x + 50, y + 60); g.addColorStop(0, '#c4ccd4'); g.addColorStop(.5, '#98a1ab'); g.addColorStop(1, '#555d66'); c.fillStyle = g; c.fill('evenodd'); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.restore(); c.fillStyle = 'rgba(255,255,255,.2)'; for (let yy = y - 56; yy < y + 56; yy += 8) for (let xx = x - 48 + ((yy / 8 | 0) % 2) * 4; xx < x + 50; xx += 8) { if (Math.pow((xx - x) / 33, 2) + Math.pow((yy - y - 4) / 40, 2) > 1) c.fillRect(xx, yy, 2.4, 2.4); } curve([[x - 44, y - 22], [x - 42, y - 48], [x, y - 62], [x + 42, y - 48], [x + 44, y - 22], [x, y - 30]], '#a9b2bc', { a: 40, b: -44 }); };
    H2.greathelm = (x, y) => HELM.greathelm(x, y, '#a8b0ba');
    H2.morion = (x, y) => { curve([[x - 36, y - 6], [x - 34, y - 36], [x - 6, y - 50], [x + 34, y - 36], [x + 36, y - 6]], '#a9b2bc', { a: 40, b: -44 }); poly([[x - 4, y - 66], [x + 6, y - 66], [x + 8, y - 36], [x - 6, y - 36]], '#8f99a3', {}); curve([[x - 62, y - 4], [x - 20, y - 14], [x + 20, y - 14], [x + 62, y - 4], [x + 40, y + 6], [x - 40, y + 6]], '#a9b2bc', { a: 40, b: -44 }); };
    H2.galea = (x, y, col) => HELM.galea(x, y, '#b9a060');
    H2.crest = (x, y, col) => { H2.galea(x, y); c.fillStyle = col || '#b3231c'; c.beginPath(); c.moveTo(x - 46, y - 40); c.quadraticCurveTo(x, y - 120, x + 46, y - 40); c.lineTo(x + 38, y - 44); c.quadraticCurveTo(x, y - 96, x - 36, y - 44); c.closePath(); c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); };
    H2.corinthian = (x, y, col) => HELM.corinthian(x, y, '#c89a4a', col || '#a32a22');
    H2.attic = (x, y, col) => { curve([[x - 40, y - 4], [x - 42, y - 38], [x, y - 54], [x + 42, y - 38], [x + 40, y - 4], [x + 34, y + 30], [x + 22, y + 34], [x + 20, y - 6], [x - 20, y - 6], [x - 22, y + 34], [x - 34, y + 30]], '#c89a4a', { a: 44, b: -46 }); c.fillStyle = col || '#a32a22'; c.beginPath(); c.moveTo(x - 36, y - 44); c.quadraticCurveTo(x, y - 100, x + 40, y - 44); c.lineTo(x + 30, y - 46); c.quadraticCurveTo(x, y - 84, x - 28, y - 46); c.closePath(); c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); };
    H2.petasos = (x, y) => { curve([[x - 92, y - 14], [x - 40, y - 24], [x - 30, y - 52], [x, y - 60], [x + 30, y - 52], [x + 40, y - 24], [x + 92, y - 14], [x + 52, y - 2], [x - 52, y - 2]], '#d6c08a', { a: 36, b: -36 }); };
    H2.punic = (x, y, col) => { curve([[x - 40, y - 2], [x - 40, y - 40], [x, y - 58], [x + 40, y - 40], [x + 40, y - 2], [x + 36, y + 22], [x + 22, y + 26], [x - 22, y + 26], [x - 36, y + 22]], '#b88a46', { a: 44, b: -46 }); c.fillStyle = '#120b06'; c.fillRect(x - 26, y - 8, 52, 9); poly([[x - 6, y - 82], [x + 6, y - 82], [x + 8, y - 54], [x - 8, y - 54]], col || '#7a2a8a', {}); };
    H2.turban = (x, y, col) => { const t = col || '#efe6cd'; curve([[x - 48, y - 8], [x - 50, y - 40], [x - 14, y - 66], [x + 24, y - 66], [x + 50, y - 40], [x + 48, y - 8], [x, y - 18]], t, { a: 30, b: -40 }); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 2.4; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x - 46, y - 14 - i * 12); c.quadraticCurveTo(x, y - 30 - i * 13, x + 46, y - 14 - i * 12); c.stroke(); } };
    H2.persian = (x, y, col) => { H2.turban(x, y, '#e6d9b0'); poly([[x - 5, y - 64], [x + 5, y - 64], [x + 1, y - 96]], '#cfd6dd', { w: 2 }); };
    H2.headwrap = (x, y, col) => { curve([[x - 40, y - 14], [x - 42, y - 42], [x, y - 58], [x + 42, y - 42], [x + 40, y - 14], [x, y - 26]], col || '#d9c9a0', { a: 30, b: -36 }); poly([[x - 40, y - 24], [x + 40, y - 24], [x + 40, y - 14], [x - 40, y - 14]], '#efe6cd', { w: 2 }); line([x - 38, y - 18], [x - 70, y + 30], 16, '#efe6cd'); };
    H2.band = (x, y, col) => { poly([[x - 40, y - 28], [x + 40, y - 28], [x + 40, y - 17], [x - 40, y - 17]], col, { w: 2.5 }); c.fillStyle = '#e8c04a'; c.beginPath(); c.arc(x, y - 22, 5, 0, 6.3); c.fill(); for (const [dx, dh, cc] of [[-14, 62, '#2a9d6a'], [0, 76, '#d63a3a'], [14, 62, '#2a7fd0']]) { c.strokeStyle = cc; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + dx, y - 28); c.quadraticCurveTo(x + dx * 1.4, y - 28 - dh * .6, x + dx * 2.2, y - 28 - dh); c.stroke(); } };
    H2.feather = H2.band;
    H2.plume = (x, y, col) => { H2.band(x, y, col); for (const [dx, cc] of [[-28, '#2a9d6a'], [28, '#e8c04a']]) { c.strokeStyle = cc; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + dx * .4, y - 16); c.quadraticCurveTo(x + dx * 1.4, y - 70, x + dx * 2, y - 56); c.stroke(); } };
    H2.jaguar = (x, y) => { curve([[x - 52, y + 4], [x - 52, y - 40], [x, y - 70], [x + 52, y - 40], [x + 52, y + 4], [x + 30, y - 14], [x - 30, y - 14]], '#d8a03a', { a: 30, b: -40 }); c.fillStyle = '#3a2410'; for (const [a, b] of [[-30, -40], [0, -54], [28, -42], [-14, -24], [16, -24]]) { c.beginPath(); c.ellipse(x + a, y + b, 7, 5, .3, 0, 6.3); c.fill(); } poly([[x - 40, y - 26], [x - 56, y - 58], [x - 22, y - 42]], '#d8a03a', { w: 2 }); poly([[x + 40, y - 26], [x + 56, y - 58], [x + 22, y - 42]], '#d8a03a', { w: 2 }); c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * 16, y - 14); c.lineTo(x + s * 22, y + 14); c.lineTo(x + s * 10, y - 10); c.fill(); } };
    H2.eagle = (x, y) => { curve([[x - 50, y + 4], [x - 52, y - 36], [x, y - 66], [x + 52, y - 36], [x + 50, y + 4], [x + 26, y - 12], [x - 26, y - 12]], '#7a5a2a', { a: 30, b: -40 }); poly([[x - 16, y - 52], [x + 16, y - 52], [x + 12, y - 12], [x, y - 2]], '#f0e4c0', { w: 2 }); poly([[x - 6, y - 34], [x + 6, y - 34], [x, y - 6]], '#e8b020', { w: 2 }); for (let i = -2; i <= 2; i++) { c.strokeStyle = i % 2 ? '#e6e0d0' : '#4a3216'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + i * 18, y - 40); c.lineTo(x + i * 26, y - 84 + Math.abs(i) * 8); c.stroke(); } };
    H2.hood = (x, y, col) => { const t = col || '#6b7a4a'; c.save(); c.beginPath(); c.moveTo(x - 56, y + 36); c.bezierCurveTo(x - 62, y - 30, x - 30, y - 70, x, y - 72); c.bezierCurveTo(x + 30, y - 70, x + 62, y - 30, x + 56, y + 36); c.lineTo(x + 40, y + 52); c.lineTo(x - 40, y + 52); c.closePath(); c.ellipse(x, y + 2, 32, 40, 0, 0, 6.3); const g = c.createLinearGradient(x - 56, y - 70, x + 56, y + 52); g.addColorStop(0, sh(t, 34)); g.addColorStop(.5, t); g.addColorStop(1, sh(t, -46)); c.fillStyle = g; c.fill('evenodd'); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.restore(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 40, y - 50); c.quadraticCurveTo(x - 50, y, x - 46, y + 40); c.stroke(); };
    H2.fur = (x, y) => { curve([[x - 52, y - 14], [x - 54, y - 46], [x, y - 68], [x + 54, y - 46], [x + 52, y - 14], [x, y - 26]], '#6a4a2c', { a: 30, b: -36 }); c.fillStyle = '#d9cdb0'; c.beginPath(); c.ellipse(x, y - 22, 56, 13, 0, 0, 6.3); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); };
    H2.steppe = (x, y) => { H2.fur(x, y); poly([[x - 5, y - 60], [x + 5, y - 60], [x + 7, y - 84], [x - 3, y - 80]], '#6a4a2c', { w: 2 }); poly([[x - 52, y - 4], [x - 64, y + 40], [x - 44, y + 40], [x - 40, y - 4]], '#6a4a2c', { w: 2 }); poly([[x + 52, y - 4], [x + 64, y + 40], [x + 44, y + 40], [x + 40, y - 4]], '#6a4a2c', { w: 2 }); };
    H2.borek = H2.steppe;
    H2.chinhat = (x, y, col) => { curve([[x - 66, y - 8], [x - 30, y - 24], [x, y - 80], [x + 30, y - 24], [x + 66, y - 8], [x + 30, y - 2], [x - 30, y - 2]], '#3a3f4a', { a: 30, b: -30 }); c.fillStyle = '#c0392b'; c.beginPath(); c.arc(x, y - 82, 7, 0, 6.3); c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); };
    H2.rattan = (x, y) => { curve([[x - 70, y - 8], [x - 30, y - 24], [x, y - 70], [x + 30, y - 24], [x + 70, y - 8], [x + 30, y - 2], [x - 30, y - 2]], '#c9a85a', { a: 30, b: -36 }); c.strokeStyle = 'rgba(80,50,10,.45)'; c.lineWidth = 2; for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(x, y - 70); c.lineTo(x + i * 13, y - 6); c.stroke(); } };
    H2.conehat = H2.rattan;
    H2.kabuto = (x, y, col) => HELM.kabuto(x, y, '#3a3f4a');
    H2.woad = (x, y) => { hair(x, y, '#b5541f', {}); };
    H2.wild = (x, y) => { hair(x, y, '#7a4a22', { long: true }); };
    H2.tricorn = (x, y, col) => { curve([[x - 80, y - 10], [x - 20, y - 44], [x, y - 20], [x + 20, y - 44], [x + 80, y - 10], [x + 50, y + 2], [x, y - 6], [x - 50, y + 2]], '#2a2420', { a: 24, b: -20 }); c.strokeStyle = '#d6b24a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 76, y - 8); c.lineTo(x - 46, y + 2); c.stroke(); };
    H2.phrygian = (x, y, col) => HELM.phrygian(x, y, col || '#b83a2a');
    H2.straw = (x, y) => HELM.straw(x, y, '#d8c070');
    H2.wool = (x, y, col) => { curve([[x - 40, y - 14], [x - 40, y - 40], [x, y - 58], [x + 40, y - 40], [x + 40, y - 14], [x, y - 24]], col || '#9a3a2a', { a: 26, b: -34 }); c.fillStyle = '#e8e0cc'; c.beginPath(); c.ellipse(x, y - 20, 44, 8, 0, 0, 6.3); c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); };
    H2.topknot = (x, y) => { hair(x, y, '#0f0c0a', {}); c.fillStyle = '#0f0c0a'; c.beginPath(); c.arc(x, y - 56, 14, 0, 6.3); c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); };
    function helm48(kind, x, y, col) { const f = H2[kind] || H2.cap; f(x, y, col); }

    // ------------------------------------------------------------------ shields (hand = grip position)
    function shield48(kind, h, col, civ) {
        const [x, y] = h; c.save(); c.translate(x - 6, y - 70);
        const rimc = '#d6b24a';
        const round = (r, base, boss, pat) => { ell(0, 0, r, r, base, { a: 30, b: -44 }); c.lineWidth = 4; c.strokeStyle = rimc; c.beginPath(); c.arc(0, 0, r - 4, 0, 6.3); c.stroke(); if (pat) pat(r); ell(0, 0, r * .2, r * .2, boss || '#d6b24a', {}); };
        switch (kind) {
            case 'kite': case 'heater': case 'almond': case 'pavise': {
                const tall = kind === 'pavise', w = tall ? 44 : 50, t = -62, b = kind === 'almond' ? 86 : tall ? 80 : 74;
                curve([[-w, t], [w, t], [w + 2, t + 40], [w * .5, b - 22], [0, b], [-w * .5, b - 22], [-w - 2, t + 40]], kind === 'pavise' ? '#8a6a3a' : col, { a: 30, b: -44, w: 4 });
                c.fillStyle = '#e9eef2'; c.fillRect(-5, t + 6, 10, b - t - 20); c.fillRect(-w * .6, -22, w * 1.2, 10);
                ell(0, -14, 10, 10, '#d6b24a', {}); break;
            }
            case 'scutum': poly([[-46, -86], [46, -86], [46, 86], [-46, 86]], col, { a: 30, b: -44, w: 4 }); c.strokeStyle = rimc; c.lineWidth = 4; c.strokeRect(-42, -82, 84, 164); ell(0, 0, 14, 14, '#d6b24a', {}); c.strokeStyle = '#d6b24a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-30, -60); c.lineTo(0, -34); c.lineTo(30, -60); c.moveTo(-30, 60); c.lineTo(0, 34); c.lineTo(30, 60); c.stroke(); break;
            case 'hoplon': round(64, '#b88a42', '#8a5a1a', r => { ell(0, 0, r * .6, r * .6, col, { a: 20, b: -30 }); c.strokeStyle = '#f4e8c0'; c.lineWidth = 5; c.beginPath(); c.moveTo(-14, 18); c.lineTo(0, -22); c.lineTo(14, 18); c.stroke(); }); break;
            case 'aztec': round(54, '#c0392b', '#e8c04a', r => { c.strokeStyle = '#2a9d6a'; c.lineWidth = 6; for (let a = 0; a < 6.28; a += .5) { c.beginPath(); c.moveTo(Math.cos(a) * (r - 4), Math.sin(a) * (r - 4)); c.lineTo(Math.cos(a) * (r + 10), Math.sin(a) * (r + 10)); c.stroke(); } ell(0, 0, r * .55, r * .55, '#f2e8c8', { a: 10, b: -20 }); }); break;
            case 'oval': case 'rattan': case 'dhal': case 'kalkan': case 'steppe': case 'buckler': case 'round': default: {
                const r = kind === 'buckler' || kind === 'kalkan' || kind === 'dhal' || kind === 'steppe' ? 40 : kind === 'oval' ? 46 : 52;
                const base = kind === 'rattan' ? '#c9a85a' : kind === 'steppe' ? '#7a5530' : kind === 'dhal' || kind === 'kalkan' ? '#8a8f96' : col;
                if (kind === 'oval') { curve([[-34, -86], [34, -86], [38, 0], [34, 86], [-34, 86], [-38, 0]], base, { a: 30, b: -44, w: 4 }); c.fillStyle = '#f2e8c8'; c.fillRect(-4, -74, 8, 148); ell(0, 0, 10, 10, '#d6b24a', {}); }
                else round(r, base, '#d6b24a', kind === 'dhal' ? rr => { c.fillStyle = '#d6b24a'; for (let a = 0; a < 6.28; a += .8) { c.beginPath(); c.arc(Math.cos(a) * rr * .7, Math.sin(a) * rr * .7, 3.4, 0, 6.3); c.fill(); } } : kind === 'rattan' ? rr => { c.strokeStyle = 'rgba(80,50,10,.5)'; c.lineWidth = 2; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 11, -rr); c.lineTo(i * 11, rr); c.moveTo(-rr, i * 11); c.lineTo(rr, i * 11); c.stroke(); } } : null);
            }
        }
        c.restore();
    }

    // ------------------------------------------------------------------ weapons (hand = grip; ang = rotation from "pointing up")
    const steelc = '#c9d0d6', wood = '#7a5530';
    function shaft(len, w, col) { limb([0, 40], [0, -len], w, w * .9, col || wood); }
    function blade(len, w, curveAmt, col) { const k = curveAmt || 0; c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(-w - k * .4, -len * .5, k * 1.2, -len); c.quadraticCurveTo(w + k * .6, -len * .5, w, 0); c.closePath(); const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#f2f5f7'); g.addColorStop(.5, col || steelc); g.addColorStop(1, '#6a727a'); c.fillStyle = g; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-w * .2, -8); c.lineTo(k * .8, -len + 14); c.stroke(); }
    function weapon48(kind, h, ang, o) {
        o = o || {}; const [x, y] = h; c.save(); c.translate(x, y); c.rotate(ang || 0);
        const gold = '#d6a82c';
        switch (kind) {
            case 'sword': case 'xiphos': case 'jian': case 'cutlass': case 'seax': case 'dao': case 'scimitar': case 'tulwar': case 'kris': case 'katana': case 'claymore': case 'shotel': case 'longsword': {
                const long = kind === 'claymore' ? 260 : kind === 'katana' ? 200 : kind === 'xiphos' || kind === 'seax' || kind === 'kris' ? 120 : 170, cv = (kind === 'scimitar' || kind === 'tulwar' || kind === 'dao' || kind === 'cutlass' || kind === 'katana') ? 22 : kind === 'shotel' ? 40 : 0;
                limb([0, 30], [0, -6], 8, 8, '#5a3a22'); ell(0, 34, 10, 10, gold, {}); poly([[-26, -8], [26, -8], [24, -16], [-24, -16]], gold, { w: 2.5 });
                c.save(); c.translate(0, -14); blade(long, kind === 'claymore' ? 12 : 9, cv, steelc); c.restore(); break;
            }
            case 'axe': case 'hatchet': case 'twoaxe': case 'daneaxe': {
                const L = kind === 'daneaxe' || kind === 'twoaxe' ? 250 : 170; shaft(L - 40, 8, wood);
                const hw = kind === 'hatchet' ? 36 : 56; poly([[0, -L + 10], [hw, -L - 26], [hw + 8, -L + 54], [0, -L + 40]], steelc, { w: 2.5 }); if (kind === 'twoaxe') poly([[0, -L + 10], [-hw, -L - 26], [-hw - 8, -L + 54], [0, -L + 40]], steelc, { w: 2.5 }); break;
            }
            case 'spear': case 'dory': case 'javelin': case 'pike': case 'bill': case 'naginata': case 'firelance': case 'halberd': {
                const L = kind === 'pike' ? 560 : kind === 'dory' ? 400 : kind === 'javelin' ? 250 : kind === 'naginata' ? 340 : 360;
                limb([0, 90], [0, -L], 9, 7.5, '#8a6238');
                if (kind === 'pike') { poly([[-9, -L], [9, -L], [0, -L - 70]], steelc, { w: 2.5 }); poly([[-12, -L + 8], [12, -L + 8], [10, -L - 8], [-10, -L - 8]], '#a9b2bc', {}); }
                else if (kind === 'bill') { poly([[-9, -L], [9, -L], [8, -L - 50], [0, -L - 70], [-8, -L - 50]], steelc, { w: 2.5 }); poly([[8, -L - 14], [44, -L - 30], [40, -L - 6], [8, -L + 10]], steelc, { w: 2.5 }); }
                else if (kind === 'naginata') { c.save(); c.translate(0, -L); blade(120, 11, 24, steelc); c.restore(); }
                else if (kind === 'firelance') { limb([-6, -L + 40], [-6, -L - 20], 12, 10, '#6a4a2a'); poly([[-9, -L - 20], [9, -L - 20], [0, -L - 80]], steelc, { w: 2.5 }); }
                else if (kind === 'javelin') { poly([[-7, -L], [7, -L], [0, -L - 46]], steelc, { w: 2 }); }
                else { poly([[-16, -L + 6], [16, -L + 6], [0, -L - 66]], steelc, { w: 2.5 }); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-3, -L - 6); c.lineTo(0, -L - 54); c.stroke(); if (kind === 'dory') { poly([[-8, 100], [8, 100], [0, 130]], '#8a929a', { w: 2 }); } }
                break;
            }
            case 'mace': case 'club': case 'macuahuitl': case 'walkstick': {
                const L = kind === 'walkstick' ? 300 : 170; limb([0, 36], [0, -L], 11, 10, kind === 'macuahuitl' ? '#8a5a2a' : wood);
                if (kind === 'mace') { ell(0, -L - 22, 28, 30, '#9aa2ac', {}); c.fillStyle = '#6a727a'; for (let a = 0; a < 6.28; a += 1) { c.beginPath(); c.arc(Math.cos(a) * 28, -L - 22 + Math.sin(a) * 30, 7, 0, 6.3); c.fill(); } }
                else if (kind === 'macuahuitl') { poly([[-20, -L + 20], [20, -L + 20], [22, -L - 60], [-22, -L - 60]], '#8a5a2a', { w: 2.5 }); c.fillStyle = '#10100c'; for (let i = 0; i < 6; i++) { poly([[-24, -L + 14 - i * 14], [-34, -L + 8 - i * 14], [-24, -L + 2 - i * 14]], '#10100c', { w: 1.5 }); poly([[24, -L + 14 - i * 14], [34, -L + 8 - i * 14], [24, -L + 2 - i * 14]], '#10100c', { w: 1.5 }); } }
                else if (kind === 'club') { ell(0, -L - 10, 22, 44, '#6a4a2a', {}); }
                else { limb([0, -L], [18, -L - 22], 9, 9, wood); }
                break;
            }
            case 'lance': { limb([0, 140], [0, -520], 11, 8, '#8a6238'); poly([[-14, -520], [14, -520], [0, -590]], steelc, { w: 2.5 }); c.fillStyle = o.pennon || '#c0392b'; c.beginPath(); c.moveTo(-3, -430); c.quadraticCurveTo(-20, -420, -46, -424); c.lineTo(-46, -388); c.quadraticCurveTo(-20, -392, -3, -400); c.closePath(); c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); break; }
            case 'pick': { limb([0, 36], [0, -170], 9, 8, wood); curve([[-52, -150], [-14, -190], [14, -190], [52, -150], [48, -140], [14, -172], [-14, -172], [-48, -140]], '#9aa4ae', { a: 30, b: -40 }); break; }
            case 'hoe': { limb([0, 36], [0, -190], 9, 8, wood); poly([[0, -190], [46, -176], [50, -150], [0, -164]], '#9aa4ae', { w: 2.5 }); break; }
            case 'hammer': { limb([0, 36], [0, -150], 9, 8, wood); poly([[-34, -150], [34, -150], [34, -190], [-34, -190]], '#8a949e', { w: 2.5 }); break; }
            case 'basket': { curve([[-34, -6], [34, -6], [40, -50], [-40, -50]], '#9b6a36', { a: 20, b: -30 }); c.fillStyle = '#d4143f'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-26 + i * 10, -54 - (i % 2) * 5, 7, 0, 6.3); c.fill(); } break; }
            case 'chakram': { limb([0, 30], [0, -30], 8, 8, wood); c.strokeStyle = steelc; c.lineWidth = 8; c.beginPath(); c.arc(0, -64, 42, 0, 6.3); c.stroke(); c.lineWidth = 3; c.strokeStyle = INK; c.beginPath(); c.arc(0, -64, 46, 0, 6.3); c.stroke(); break; }
            default: { limb([0, 30], [0, -6], 8, 8, '#5a3a22'); poly([[-22, -8], [22, -8], [20, -16], [-20, -16]], gold, { w: 2.5 }); c.save(); c.translate(0, -14); blade(160, 9, 0, steelc); c.restore(); }
        }
        c.restore();
    }
    // bows, crossbows and guns are held across the body, not swung
    function bow48(kind, h, pull, ang) {
        const [x, y] = h; c.save(); c.translate(x, y); c.rotate(ang || 0);
        if (kind === 'musket' || kind === 'crossbow' || kind === 'chukonu') {
            const gun = kind === 'musket';
            if (gun) { limb([-90, 6], [150, -8], 20, 14, '#6a4423'); limb([20, -6], [210, -16], 9, 8, '#4a4f55'); ell(160, -14, 8, 8, '#2a2d30', {}); poly([[-96, -6], [-64, -14], [-60, 30], [-100, 22]], '#5a3a1c', { w: 2 }); }
            else { limb([-60, 4], [60, -2], 22, 18, '#6a4423'); limb([46, -90], [60, -2], 12, 12, '#4a3216'); limb([60, -2], [46, 90], 12, 12, '#4a3216'); c.strokeStyle = '#e8e0c8'; c.lineWidth = 2; c.beginPath(); c.moveTo(46, -90); c.lineTo(pull ? 10 : 46, -2); c.lineTo(46, 90); c.stroke(); if (!pull) { line([0, -4], [120, -4], 5, '#d9c27a'); poly([[120, -9], [140, -4], [120, 1]], steelc, { w: 1.5 }); } }
        } else {
            const rec = kind === 'recurve', R = kind === 'longbow' ? 190 : 150;
            c.strokeStyle = kind === 'longbow' ? '#6a4a22' : '#8a5a2b'; c.lineWidth = kind === 'longbow' ? 11 : 10; c.lineCap = 'round';
            c.beginPath(); c.moveTo(-18, -R); c.bezierCurveTo(rec ? 42 : 66, -R * .6, rec ? 42 : 66, R * .6, -18, R); c.stroke();
            c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
            c.strokeStyle = '#e8e0c8'; c.lineWidth = 2; c.beginPath(); c.moveTo(-18, -R); c.lineTo(-18 - pull, 0); c.lineTo(-18, R); c.stroke();
            line([-18 - pull, 0], [80, 0], 4, '#d9c27a'); poly([[78, -8], [100, 0], [78, 8]], steelc, { w: 1.5 });
        }
        c.restore();
    }
    window.FIG48H = { H2, helm48, shield48, weapon48, bow48 };

    // ------------------------------------------------------------------ the figure
    // s = spec, P = pose { mv, ph, bob, atk (-1 or 0..1), task, carry }
    const ease = k => k * k * (3 - 2 * k);
    function weaponClass(w) {
        if (['longbow', 'recurve', 'shortbow'].includes(w)) return 'bow';
        if (['musket', 'crossbow', 'chukonu'].includes(w)) return 'gun';
        if (['spear', 'dory', 'pike', 'bill', 'naginata', 'firelance', 'halberd', 'javelin', 'lance'].includes(w)) return 'pole';
        return 'melee';
    }
    function figure48(s, P, rider) {
        const sk = s.sk, T = s.torso || { type: 'cloth', col: '#8a6a44' }, hipY = -262, stance = s.stance || 30;
        const sw = P.mv ? Math.sin(P.ph) : 0, liftL = Math.max(0, sw) * 56, liftR = Math.max(0, -sw) * 56;   // v49: bigger steps
        const bobY = P.bob || 0, k = P.atk >= 0 ? P.atk : -1, atkS = k >= 0 ? Math.sin(k * 6.2832 - 1.57) * .5 + .5 : 0;   // 0..1 swing
        const wc = weaponClass(s.wpn);
        c.save();
        if (!rider) { c.fillStyle = 'rgba(0,0,0,0)'; }
        if (s.cloakBack) { const cc = s.cloakBack; curve([[-48, -410], [-92, -320], [-100, -120], [-84, -40], [-30, -60], [30, -60], [84, -40], [100, -120], [92, -320], [48, -410]], cc, { a: 20, b: -50 }); folds(0, -390, -60, 170, 6, .3); }
        if (s.quiver) { c.save(); c.translate(-60, -330); c.rotate(-.35); poly([[-14, 0], [14, 0], [12, 130], [-12, 130]], '#6a4423', { w: 2.5 }); for (let i = -1; i <= 1; i++) line([i * 7, 0], [i * 9 - 4, -50], 3, '#d9c27a'); c.restore(); }
        if (s.backBundle) { c.save(); c.translate(-62, -330 + bobY); c.rotate(-.2); const bc = s.backBundle; if (bc === 'wood') { for (let i = 0; i < 4; i++) limb([-12 + i * 9, 50], [-30 + i * 9, -70], 18, 16, i % 2 ? '#7a4a22' : '#946033'); } else { curve([[-50, -50], [48, -50], [58, 40], [-8, 70], [-58, 40]], bc === 'gold' ? '#e0b72a' : bc === 'stone' ? '#8b95a0' : '#c9a45a', { a: 24, b: -36 }); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-20, -30, 20, 8); } c.restore(); }
        // ---- legs
        if (!rider) {
            const L1 = [-stance * .8, hipY + bobY * .4], L2 = [-stance - 6 - sw * 9, -140 - liftL * .55 + bobY * .3], L3 = [-stance - 8 + sw * 6, -22 - liftL];
            const R1 = [stance * .8, hipY + bobY * .4], R2 = [stance + 8 - sw * 9, -140 - liftR * .55 + bobY * .3], R3 = [stance + 12 + sw * 6, -22 - liftR];
            const lcol = s.legs === 'bare' || s.legs === 'greaves' ? sk : s.legCol;
            for (const [A, B, C] of [[L1, L2, L3], [R1, R2, R3]]) { limb(A, B, 46, 34, lcol); limb(B, C, 34, 22, lcol); }
            if (s.legs === 'greaves') { const g = s.greave || '#c89a4a'; for (const [B, C] of [[L2, L3], [R2, R3]]) { limb([B[0], B[1] + 8], [C[0], C[1] - 10], 34, 24, g); ell(B[0], B[1], 19, 15, g, {}); } }
            if (s.legs === 'wraps') { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; for (const [a, b] of [[L2, L3], [R2, R3]]) for (let i = 0; i < 5; i++) { const t = .15 + i * .17, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; c.beginPath(); c.moveTo(x - 14, y - 3); c.lineTo(x + 14, y + 4); c.stroke(); } }
            for (const [a, dir] of [[L3, -1], [R3, 1]]) {
                curve([[a[0] - dir * 14, a[1] - 10], [a[0] + dir * 8, a[1] - 12], [a[0] + dir * 34, a[1] + 6], [a[0] + dir * 30, a[1] + 14], [a[0] - dir * 14, a[1] + 14]], s.sandal ? sk : s.boot, { a: 20, b: -30 });
                if (s.sandal) { c.strokeStyle = '#4a3018'; c.lineWidth = 2.5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(a[0] - dir * 6 + i * dir * 8, a[1] - 12); c.lineTo(a[0] - dir * 2 + i * dir * 8, a[1] + 8); c.stroke(); } }
            }
        } else {   // seated: just the near thigh and boot over the saddle flap
            limb([-20, hipY + 6], [34, -140], 46, 34, s.legs === 'bare' ? sk : s.legCol); limb([34, -140], [10, -40], 34, 24, s.legs === 'bare' ? sk : s.legCol);
            curve([[-6, -52], [18, -54], [44, -34], [40, -22], [-4, -22]], s.boot, { a: 20, b: -30 });
        }
        // ---- skirt / robe layer between legs and torso
        c.save(); c.translate(0, bobY * .5);
        if (s.long) {   // v49: the hem swings with the stride, and sits a little higher so the boots show
            const hem = rider ? -60 : -46, hl = rider ? hem : hem - liftL * .62, hr = rider ? hem : hem - liftR * .62, sx = rider ? 0 : sw * 7, xl = -s.long - 10 + sx, xr = s.long + 10 + sx, hm = rider ? hem : hem - Math.max(liftL, liftR) * .18 + 6;
            poly([[-46, -286], [46, -286], [xr, hr], [sx, hm], [xl, hl]], s.longCol || T.col, {}); folds(0, -280, hem, 90, 6, .22);
            if (s.longTrim) { poly([[xl, hl - 14], [sx, hm - 14], [xr, hr - 14], [xr, hr], [sx, hm], [xl, hl]], s.longTrim, {}); }
        }
        if (s.skirt === 'kilt') { poly([[-44, -284], [44, -284], [50, -190], [-50, -190]], s.skirtCol, {}); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2; for (let x = -38; x < 46; x += 14) { c.beginPath(); c.moveTo(x, -284); c.lineTo(x * 1.1, -190); c.stroke(); } c.fillStyle = s.skirtStripe || 'rgba(200,50,40,.7)'; for (let x = -34; x < 46; x += 22) c.fillRect(x, -284, 5, 94); }
        else if (s.skirt === 'fur') { poly([[-44, -284], [44, -284], [50, -196], [-50, -196]], '#6b4a2b', {}); c.fillStyle = '#8a6238'; for (let i = -46; i < 50; i += 10) { poly([[i, -202], [i + 9, -202], [i + 4, -176]], '#8a6238', { w: 1.5 }); } }
        else if (s.skirt === 'loin') { poly([[-34, -284], [34, -284], [26, -170], [0, -150], [-26, -170]], s.skirtCol, {}); c.fillStyle = '#e8d089'; c.fillRect(-34, -284, 68, 10); }
        else if (s.skirt === 'pteryges') { for (let i = -4; i <= 4; i++) poly([[i * 10 - 5, -278], [i * 10 + 5, -278], [i * 10 + 6, -224], [i * 10, -214], [i * 10 - 6, -224]], s.skirtCol, { w: 2 }); }
        // ---- torso
        const tcol = T.type === 'bare' ? sk : T.col;
        if (T.type === 'bare') poly([[-52, -414], [-36, -292], [-42, -250], [42, -250], [36, -292], [52, -414], [0, -426]], sk, {}); else poly([[-54, -414], [-36, -292], [-42, -250], [42, -250], [36, -292], [54, -414], [0, -426]], tcol, {});
        if (T.type === 'bare') { c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-24, -378); c.quadraticCurveTo(-8, -352, -12, -326); c.moveTo(24, -378); c.quadraticCurveTo(8, -352, 12, -326); c.moveTo(0, -396); c.lineTo(0, -290); c.stroke(); }
        if (T.type === 'muscle') { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-26, -380); c.quadraticCurveTo(-12, -350, -14, -320); c.moveTo(26, -380); c.quadraticCurveTo(12, -350, 14, -320); c.moveTo(0, -396); c.lineTo(0, -290); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.moveTo(-34, -340); c.quadraticCurveTo(0, -326, 34, -340); c.moveTo(-32, -312); c.quadraticCurveTo(0, -300, 32, -312); c.stroke(); }
        if (T.type === 'mail') { c.fillStyle = 'rgba(255,255,255,.16)'; for (let y = -410; y < -256; y += 8) for (let x = -44 + ((y / 8 | 0) % 2) * 4; x < 44; x += 8) c.fillRect(x, y, 2.6, 2.6); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 1.4; for (let y = -404; y < -256; y += 14) { c.beginPath(); c.moveTo(-46, y); c.lineTo(46, y); c.stroke(); } }
        if (T.type === 'segmentata') { for (let i = 0; i < 7; i++) { const y = -398 + i * 19, w = 44 - i * 1.6; poly([[-w - 3, y], [w + 3, y], [w + 1, y + 14], [-w - 1, y + 14]], sh(T.col, i % 2 ? -6 : 6), { w: 2 }); c.fillStyle = 'rgba(255,255,255,.32)'; c.fillRect(-w, y + 1, 2 * w, 2.4); } }
        if (T.type === 'lamellar') { c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.6; for (let y = -408; y < -262; y += 11) { c.beginPath(); c.moveTo(-46, y); c.lineTo(46, y); c.stroke(); for (let x = -42; x < 46; x += 11) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 11); c.stroke(); } } c.fillStyle = '#d4af37'; for (let x = -40; x < 44; x += 14) c.fillRect(x, -300, 3, 3); }
        if (T.type === 'gambeson') { c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 2; for (let x = -40; x < 44; x += 13) { c.beginPath(); c.moveTo(x, -408); c.lineTo(x * .8, -262); c.stroke(); } for (let y = -380; y < -270; y += 36) { c.beginPath(); c.moveTo(-46, y); c.lineTo(46, y); c.stroke(); } }
        if (T.type === 'cloth') folds(0, -400, -270, 80, 5, .2);
        if (s.surcoat) { poly([[-42, -410], [-38, -170], [-14, -150], [14, -150], [38, -170], [42, -410]], s.surcoat, {}); folds(0, -400, -160, 70, 4, .22); if (s.cross) { c.fillStyle = s.cross; c.fillRect(-5, -396, 10, 140); c.fillRect(-26, -362, 52, 10); } }
        if (s.sash) { poly([[-52, -408], [-36, -408], [46, -272], [30, -262]], s.sash, { w: 2 }); }
        if (s.belt !== false) { poly([[-42, -296], [42, -296], [43, -278], [-43, -278]], s.belt || '#3a2616', { w: 2.5 }); c.fillStyle = '#d9b24a'; c.fillRect(-7, -296, 14, 18); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-7, -296, 14, 18); }
        if (s.waistBand) { poly([[-42, -300], [42, -300], [44, -270], [-44, -270]], s.waistBand, { w: 2.5 }); }
        c.restore();
        // ---- neck
        limb([0, -420 + bobY * .5], [0, -446 + bobY * .5], 26, 24, sk);
        // ---- arms
        c.save(); c.translate(0, bobY * .5);
        const sl = [-54, -402], sr = [54, -402], sleeve = s.sleeve || null, armC = s.armCol || sk;
        const armSw = P.mv ? sw * 16 : 0;
        let el = [-84, -332], hl = [-88, -262 + armSw], er = [86, -336], hr = [100, -268 - armSw], wAng = .35, pull = 0;
        if (s.shield) { el = [-92, -350]; hl = [-90, -300]; }
        if (rider) { el = [-80, -340]; hl = [-70, -296]; er = [86, -350]; hr = [110, -318]; }
        if (wc === 'melee' && s.wpn) { hr = [104, -300]; er = [90, -340]; wAng = .3; if (k >= 0) { const a = ease(atkS); hr = [100 + 26 * a, -420 + 130 * a]; er = [90 + 10 * a, -390 + 60 * a]; wAng = -.9 + 1.9 * a; } }
        else if (wc === 'pole') { hr = [102, -300]; er = [92, -342]; wAng = .1; if (k >= 0) { const a = ease(atkS); hr = [102 + 50 * a, -306 - 20 * a]; er = [92 + 30 * a, -340]; wAng = .1 + .5 * a; } }
        if (rider && wc === 'pole') { hr = [104, -320]; er = [92, -346]; wAng = 1.52; if (k >= 0) { const a = ease(atkS); hr[0] += 16 * a; wAng = 1.52 - .1 * a; } }
        if (wc === 'bow') { hr = [134, -372]; er = [98, -352]; pull = k >= 0 ? 16 + 58 * atkS * (k < .7 ? 1 : 0.1) : 14; hl = [hr[0] - 18 - pull, hr[1]]; el = [(sl[0] + hl[0]) / 2 - 4, -338]; }
        if (wc === 'gun') { hr = [50, -322]; er = [86, -330]; hl = [138, -340]; el = [90, -300]; }
        // far (viewer-left) arm
        limb(sl, el, 32, 24, sleeve || armC); limb(el, hl, 24, 17, s.bracer || armC); if (!s.shield || wc === 'bow' || wc === 'gun') ell(hl[0], hl[1], 11, 12, sk, {});
        if (s.shield && wc !== 'bow' && wc !== 'gun') { ell(hl[0], hl[1], 11, 12, sk, {}); shield48(s.shield, hl, s.team, s.civ); }
        // weapon arm
        limb(sr, er, 32, 24, sleeve || armC); limb(er, hr, 24, 17, s.bracer || armC);
        if (s.wpn) {
            if (wc === 'bow') { bow48(s.wpn, hr, pull, 0); }
            else if (wc === 'gun') { bow48(s.wpn, [(hr[0] + 40), hr[1] - 10], P.atk >= 0 && atkS > .8 ? 0 : 1, -.08); }
            else weapon48(s.wpn, hr, wAng, {});
        }
        ell(hr[0], hr[1], 11, 12, sk, {});
        if (s.pauldron) { for (const sx of [-1, 1]) ell(sx * 56, -404, 25, 17, s.pauldron, { rot: sx * .3 }); }
        if (s.teamBand) { c.save(); poly([[-62, -388], [-40, -392], [-42, -360], [-66, -356]], s.team, { w: 2 }); c.restore(); }
        c.restore();
        // ---- head
        c.save(); c.translate(0, bobY * .6);
        const hy = -478;
        if (s.hairCol && !s.noHair) hair(0, hy, s.hairCol, { long: s.longHair });
        face(0, hy, sk, s.faceOpts || {});
        if (s.helm) helm48(s.helm, 0, hy, s.helmCol || s.team);
        c.restore();
        c.restore();
    }
    window.FIG48 = { figure48, wrapCtx };

    // ------------------------------------------------------------------ resolving a spec from the game's data
    const HERO = { columbus: 'admiral35', bartolome: 'captain35', ojeda: 'ojeda35' };
    const FALL = { body: '#8a8f96', cloth: 'half', helm: 'nasal', shield: null, wpn: 'sword' };
    function look(u, def, civ) {
        let L = null; const t = (u.tag33 && HERO[u.tag33]) || u.type;
        if (window.LOOK29 && !u.tag33) { try { L = LOOK29(u, civ); } catch (e) { } }
        if (!L) L = (typeof SOLDIER !== 'undefined' && SOLDIER[t]) || FALL;
        return L;
    }
    function hairOf(civ) { try { return HAIR24[civ] || '#4a2f1a'; } catch (e) { return '#4a2f1a'; } }
    function beardy(u, civ) { try { return BEARD24.has(civ) && (u.id % 3 !== 0 || civ === 'vikings' || civ === 'teutons'); } catch (e) { return false; } }
    function specSoldier(u, def, civ, team, Lover) {
        let L = Lover || look(u, def, civ); if (window.TIER48) L = window.TIER48(u, L, civ); const cul = window.CUL29 ? CUL29(civ) : 'west';
        const sk = fixHex(skin9(civ)), hairCol = fixHex(hairOf(civ));
        let helm = L.helm; if (window.MAPHELM29 && helm) helm = MAPHELM29(helm, civ);
        const body = L.body ? fixHex(L.body) : null, cloth = L.cloth || 'half';
        let tt = 'bare';
        if (body) {
            const sat = satur(body), lum = tone(body);
            if (cul === 'japan') tt = 'lamellar'; else if (cul === 'roman' && L.shield === 'scutum') tt = 'segmentata'; else if (cul === 'greek' && L.shield === 'hoplon') tt = 'muscle';
            else if (cloth === 'robe' || cloth === 'kilt') tt = 'cloth'; else if (sat < 34 && lum > 112) tt = 'mail'; else tt = (def.armor || 0) >= 2 ? 'gambeson' : 'cloth';
        }
        const s = { sk, hairCol, team, civ, wpn: L.wpn, shield: L.shield, helm, noHair: false, faceOpts: {} };
        s.torso = { type: tt, col: tt === 'muscle' ? '#c89a4a' : tt === 'segmentata' ? '#b9bfc6' : (body || sk) };
        if (tt === 'mail') s.torso.col = '#8f98a3';
        const bodyC = body || '#8a6a44';
        s.legCol = body ? mixc(sh(bodyC, -20), '#5a4630', .4) : sk; s.legs = body ? 'trousers' : 'bare'; s.boot = '#3a2616';
        if (cul === 'greek' && L.shield === 'hoplon') { s.legs = 'greaves'; s.sandal = true; s.greave = '#c89a4a'; s.pteryges = null; s.skirt = 'pteryges'; s.skirtCol = u.type === 'spearman' ? '#c9b27a' : sh(team, -10); }
        if (!body && cloth !== 'robe') { s.sandal = true; if (cul === 'africa' || cul === 'american' || cul === 'seasia') s.legs = 'bare'; }
        if (cul === 'steppe' || cul === 'turkic' || cul === 'persian' || cul === 'indic') { s.legs = 'trousers'; s.legCol = sh(body || '#6a5a3a', -30); s.boot = '#4a2c18'; }
        if (cul === 'japan') { s.legs = 'trousers'; s.legCol = '#2f3a5a'; s.sandal = false; s.boot = '#e8e0cc'; }
        if (cul === 'roman') { s.legs = 'bare'; s.sandal = true; s.skirt = 'pteryges'; s.skirtCol = '#a8302a'; }
        if (cul === 'punic' || cul === 'greek' && !s.skirt) { s.legs = body ? 'trousers' : 'bare'; }
        switch (cloth) {
            case 'tabard': s.surcoat = team; s.cross = (cul === 'west' || cul === 'iberia' || cul === 'italy') ? 'rgba(240,236,224,.85)' : null; break;
            case 'half': s.waistBand = mixc(team, '#3a2616', .15); s.teamBand = true; break;
            case 'cloak': s.cloakBack = team; s.teamBand = true; break;
            case 'robe': s.long = 62; s.longCol = body || team; s.longTrim = team; s.legs = 'trousers'; s.sash = team; s.boot = '#3a2616'; break;
            case 'loin': s.skirt = 'loin'; s.skirtCol = team; s.teamBand = true; break;
            case 'fur': s.skirt = 'fur'; s.waistBand = team; s.pauldron = '#6b4a2b'; break;
            case 'kilt': s.skirt = 'kilt'; s.skirtCol = '#2f6b3a'; s.sash = team; break;
        }
        if (def.isRanged && (s.wpn === 'longbow' || s.wpn === 'recurve' || s.wpn === 'crossbow')) s.quiver = (s.wpn !== 'crossbow');
        if (tt === 'lamellar' || tt === 'segmentata') s.pauldron = (tt === 'lamellar') ? '#7a2e2e' : null;
        if (beardy(u, civ) && !['greathelm', 'sallet', 'kabuto'].includes(helm)) s.faceOpts.beard = sh(hairCol, -6);
        else if (['turkic', 'persian', 'indic', 'steppe'].includes(cul)) s.faceOpts.stache = sh(hairCol, -10);
        if (['greathelm', 'sallet'].includes(helm)) s.noHair = true;
        if (helm === 'corinthian') s.faceOpts.hideMouth = false;
        s.helmCol = helm === 'attic' || helm === 'corinthian' || helm === 'crest' ? (cul === 'greek' ? team : '#b3231c') : helm === 'turban' ? mixc('#efe6cd', team, .12) : helm === 'headwrap' ? mixc('#d9c9a0', team, .1) : helm === 'band' || helm === 'plume' || helm === 'feather' ? team : helm === 'hood' ? mixc(bodyC, '#4a5a3a', .4) : helm === 'punic' ? team : null;
        if (u.type === 'archer' || u.type === 'skirmisher') s.sleeve = null;
        return s;
    }
    const VIL = (() => { try { return VIL24; } catch (e) { return null; } })();
    function specVillager(u, civ, team, ib) {
        const S = (window.CIV19 && CIV19[civ]) || { fam: 'gothic' }, P = (VIL && (VIL[S.fam] || VIL.gothic)) || ['#9b6b3d', '#5a4630', 'cap'];
        const sk = fixHex(skin9(civ)), hairCol = fixHex(hairOf(civ)), fem = ib === 2;
        const tun = [mixc(P[0], '#000000', .08), P[0], mixc(P[0], '#ffffff', .12)][ib];
        const s = { sk, hairCol, team, civ, shield: null, wpn: null, torso: { type: 'cloth', col: fixHex(tun) }, legCol: fixHex(P[1]), legs: 'trousers', boot: '#4a3320', sandal: false, faceOpts: {}, belt: '#4a3320', teamBand: true, sash: team };
        const longFam = ['dome', 'arab', 'persian', 'pagoda', 'japan', 'burma', 'indian', 'bengal'].includes(S.fam);
        if (longFam || fem) { s.long = fem ? 58 : 52; s.longCol = fem ? mixc(fixHex(P[0]), '#9a3a4a', .35) : fixHex(tun); s.longTrim = null; s.sash = fem ? null : team; if (fem) { s.faceOpts.female = true; s.torso.col = s.longCol; } }
        if (!fem && beardy(u, civ) && u.id % 4 !== 0) s.faceOpts.beard = sh(hairCol, -6);
        s.longHair = fem;
        const kind = P[2];
        s.helm = fem ? 'headwrap' : kind === 'cap' ? 'wool' : kind === 'wool' ? 'wool' : kind === 'fur' ? 'fur' : kind === 'broad' ? 'straw' : kind === 'turban' ? 'turban' : kind === 'cone' ? 'conehat' : kind === 'topknot' ? 'topknot' : kind === 'feather' ? 'band' : kind === 'wrap' ? 'headwrap' : 'wool';
        s.helmCol = fem ? '#e8e0cc' : kind === 'cap' ? '#8a4a1f' : team;
        return s;
    }
    function toolOf(task) { return task === 'wood' ? 'axe' : task === 'mine' ? 'pick' : task === 'farm' ? 'hoe' : task === 'build' ? 'hammer' : task === 'hunt' ? 'bow' : task === 'forage' ? 'basket' : ''; }
    function villagerArms(s, P) {
        // custom arm/tool drawing for villagers; returns true when it drew the arms itself
        return false;
    }
    function specMonk(u, civ, team) {
        const sk = fixHex(skin9(civ)), S = (window.CIV19 && CIV19[civ]) || { fam: 'gothic' };
        const robeC = ['dome', 'arab', 'persian'].includes(S.fam) ? '#e8e2cc' : ['pagoda', 'japan', 'burma'].includes(S.fam) ? '#c9741a' : '#d9ceb0';
        return { sk, hairCol: null, noHair: true, team, civ, shield: null, wpn: 'walkstick', torso: { type: 'cloth', col: robeC }, long: 60, longCol: robeC, longTrim: team, legs: 'trousers', legCol: robeC, boot: '#4a3320', sandal: true, sash: team, belt: false, waistBand: team, faceOpts: { beard: u.id % 2 ? '#d9d4c4' : null }, helm: 'hood', helmCol: robeC };
    }
    window.SPEC48 = { specSoldier, specVillager, specMonk, look };

    // ------------------------------------------------------------------ baking
    const SPR48 = new Map();
    // v49: on small computers (Chromebooks, phones, 4 GB or less) the sprites are baked smaller, so a long game cannot run the graphics memory out
    const Q48 = (() => { try { const q = localStorage.getItem('aok49_q'); if (q === 'high') return 1; if (q === 'low') return 0.62; } catch (e) { } const ua = navigator.userAgent || ''; return ((navigator.deviceMemory || 8) <= 4 || /CrOS|Android|Mobile|iPhone|iPad/.test(ua) || (navigator.hardwareConcurrency || 8) <= 4) ? 0.62 : 1; })();
    window.Q48 = Q48;
    const scaleD = D => { D.W = Math.round(D.W * Q48); D.H = Math.round(D.H * Q48); D.PX *= Q48; D.OX *= Q48; D.OY *= Q48; return D; };
    const DF = scaleD({ W: 208, H: 232, PX: 3.1, OX: 104, OY: 178, S: 0.074, FY: 10.6 });
    const DR = scaleD({ W: 336, H: 300, PX: 2.9, OX: 150, OY: 222, S: 0.088 });
    const SPR_CAP = Q48 < 1 ? 360 : 700;
    function rngS(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
    function hashS(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]];
    function finish(cv, D, seedKey) {
        const W = D.W, H = D.H, out = document.createElement('canvas'); out.width = W; out.height = H; const o = out.getContext('2d');
        const ow = 0.5 * D.PX;
        for (const [dx, dy] of DIRS) o.drawImage(cv, dx * ow, dy * ow);
        o.globalCompositeOperation = 'source-in'; o.fillStyle = 'rgba(16,10,6,0.92)'; o.fillRect(0, 0, W, H);
        o.globalCompositeOperation = 'source-over'; o.drawImage(cv, 0, 0);
        o.globalCompositeOperation = 'source-atop';
        let g = o.createLinearGradient(0, D.OY - 44 * D.PX, 0, D.OY + 12 * D.PX); g.addColorStop(0, 'rgba(255,240,205,0.20)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(24,14,44,0.30)');
        o.fillStyle = g; o.fillRect(0, 0, W, H);
        g = o.createLinearGradient(D.OX - 24 * D.PX, 0, D.OX + 24 * D.PX, 0); g.addColorStop(0, 'rgba(255,250,225,0.12)'); g.addColorStop(.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,40,0.16)');
        o.fillStyle = g; o.fillRect(0, 0, W, H);
        const rnd = rngS(hashS(seedKey));
        for (let i = 0; i < 140; i++) { const x = D.OX + (rnd() - .5) * 44 * D.PX, y = D.OY + (rnd() * 48 - 38) * D.PX, r = (.3 + rnd() * .6) * D.PX; o.fillStyle = rnd() < .5 ? 'rgba(20,12,6,0.14)' : 'rgba(255,245,220,0.12)'; o.fillRect(x, y, r, r); }
        const e = document.createElement('canvas'); e.width = W; e.height = H; const ec = e.getContext('2d');
        ec.drawImage(cv, 0, 0); ec.globalCompositeOperation = 'destination-out'; ec.drawImage(cv, 1.1 * D.PX * .5, 1.1 * D.PX * .5); ec.globalCompositeOperation = 'source-in'; ec.fillStyle = 'rgba(255,246,222,0.5)'; ec.fillRect(0, 0, W, H);
        o.drawImage(e, 0, 0);
        const s2 = document.createElement('canvas'); s2.width = W; s2.height = H; const sc = s2.getContext('2d');
        sc.drawImage(cv, 0, 0); sc.globalCompositeOperation = 'destination-out'; sc.drawImage(cv, -1.1 * D.PX * .5, -1.1 * D.PX * .5); sc.globalCompositeOperation = 'source-in'; sc.fillStyle = 'rgba(10,6,30,0.34)'; sc.fillRect(0, 0, W, H);
        o.drawImage(s2, 0, 0); o.globalCompositeOperation = 'source-over';
        e.width = e.height = 0; s2.width = s2.height = 0; cv.width = cv.height = 0;   // v49: give the graphics memory back right away
        return out;
    }
    function mk(D) { const cv = document.createElement('canvas'); cv.width = D.W; cv.height = D.H; const g = cv.getContext('2d'); g.setTransform(D.PX, 0, 0, D.PX, D.OX, D.OY); return [cv, g]; }
    function sig(s) { return [s.helm, s.helmCol, s.shield, s.wpn, s.torso && s.torso.type, s.torso && s.torso.col, s.legCol, s.legs, s.long, s.skirt, s.skirtCol, s.faceOpts && s.faceOpts.beard, s.faceOpts && s.faceOpts.female, s.surcoat, s.cross, s.cloakBack, s.sash, s.quiver, s.backBundle, s.pauldron, s.waistBand, s.sk].join('|'); }
    function putSprite(spr, D) { if (!spr.width) return; ctx.imageSmoothingEnabled = true; ctx.drawImage(spr, -D.OX / D.PX, -D.OY / D.PX, D.W / D.PX, D.H / D.PX); }
    function cacheGet(key, make) {
        let s = SPR48.get(key); if (s && s.width) { SPR48.delete(key); SPR48.set(key, s); return s; }   // (re-inserted = most recently used)
        s = make();
        if (SPR48.size > SPR_CAP) { let n = SPR48.size - Math.round(SPR_CAP * 0.8); for (const [k, v] of SPR48) { if (n-- <= 0) break; try { v.width = v.height = 0; } catch (e) { } SPR48.delete(k); } }   // v49: drop the oldest 140 and free their memory
        SPR48.set(key, s); return s;
    }
    window.SPR48 = SPR48;

    function poseOf(moving, attacking, working, ph, t, ib) {
        const P = { mv: false, ph: 0, bob: 0, atk: -1 };
        let fk;
        if (moving) { const pk = Math.round(((ph % 6.2832) + 6.2832) % 6.2832 / 6.2832 * 8) % 8; P.mv = true; P.ph = pk * 6.2832 / 8; P.bob = -Math.abs(Math.sin(P.ph)) * 15; fk = 'm' + pk; }
        else if (attacking || working) { const tk = Math.floor(t * 9 + ib * 3) % 8; P.atk = tk / 8; P.bob = 0; fk = 'a' + tk; }
        else { const tk = Math.floor(t * 1.4 + ib) % 2; P.bob = tk ? -4 : 0; fk = 'i' + tk; }
        return [P, fk];
    }
    const isNewFoot = (u, def) => !def.isSiege && !def.naval && (u.type === 'villager' || def.isPriest || (typeof SOLDIER !== 'undefined' && SOLDIER[(u.tag33 && HERO[u.tag33]) || u.type]));
    const GS = 1.3;   // legacy art (siege, elephants, wagons, ...) is scaled up to match the bigger people

    const _foot = drawFoot9, _rider = drawRider9;
    drawFoot9 = function (u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
        if (!isNewFoot(u, def)) { ctx.save(); ctx.scale(GS, GS); try { _foot(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t); } finally { ctx.restore(); } return; }
        const team = fixHex(col), ib = u.id % 3;
        let task = '', carry = '';
        if (u.type === 'villager') { task = moving ? '' : (typeof villTask24 === 'function' ? villTask24(u) : ''); carry = (u.carryAmount > 0 && u.carryType) ? (u.carryType === 'carcass' ? 'food' : u.carryType) : ''; if (u.carryingRelicId) carry = 'relic'; }
        const working = !!task && !moving;
        let s;
        if (u.type === 'villager') {
            s = specVillager(u, civ, team, ib);
            const tool = toolOf(task);
            s.wpn = tool === 'axe' ? 'axe' : tool === 'pick' ? 'pick' : tool === 'hoe' ? 'hoe' : tool === 'hammer' ? 'hammer' : tool === 'bow' ? 'shortbow' : tool === 'basket' ? 'basket' : (!moving && !carry ? 'hoe' : null);
            if (carry === 'wood' || carry === 'gold' || carry === 'stone' || carry === 'food') s.backBundle = carry;
        } else if (def.isPriest) { s = specMonk(u, civ, team); }
        else { s = specSoldier(u, def, civ, team); }
        const [P, fk] = poseOf(moving, attacking || (u.state === 'attacking' && u.attackCooldown > 0), working, ph, t, ib);
        if (s.wpn && (s.wpn === 'basket') && P.atk >= 0) { /* forage: bob only */ }
        const key = 'F|' + u.type + '|' + team + '|' + fk + '|' + (task || '') + carry + '|' + sig(s) + '|' + ib + (u.state === 'hunting' ? 'H' : '') + (u.attackCooldown > 0.6 ? 'p' : '');
        const spr = cacheGet(key, () => {
            const [cv, g] = mk(DF); const saved = c; c = wrapCtx(g);
            try { c.save(); c.translate(0, DF.FY); c.scale(DF.S, DF.S); figure48(s, P, false); c.restore(); } finally { c = saved; }
            return finish(cv, DF, u.type + civ);
        });
        putSprite(spr, DF);
    };
    drawRider9 = function (u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
        const H = HORSE[u.type];
        const RD = (typeof RIDER24 !== 'undefined' && H && !H.mount) ? RIDER24[H.rider] : null;
        if (!RD || typeof horse24 !== 'function') { ctx.save(); ctx.scale(GS, GS); try { _rider(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t); } finally { ctx.restore(); } return; }
        const team = fixHex(col), ib = u.id % 3;
        const Lr = { body: RD.body, cloth: RD.cloth, helm: RD.helm, shield: RD.shield || null, wpn: RD.wpn === 'longbow' ? 'longbow' : RD.wpn === 'musket' ? 'musket' : RD.wpn === 'javelin' ? 'javelin' : 'lance' };
        const s = specSoldier(u, def, civ, team, Lr); s.pennon = RD.pennon; s.plume = RD.plume; s.quiver = false;
        const cul = window.CUL29 ? CUL29(civ) : 'west'; s.legs = 'trousers'; s.legCol = sh(fixHex(RD.body), -40); if (s.skirt) s.skirt = null; s.pteryges = null;
        if (RD.cloth === 'tabard' && (cul === 'west' || cul === 'iberia' || cul === 'italy')) s.cross = 'rgba(240,236,224,.85)';
        const attackingNow = attacking || (u.state === 'attacking' && u.attackCooldown > 0);
        const gp = moving ? Math.round(((ph % 6.2832) + 6.2832) % 6.2832 / 6.2832 * 8) % 8 : 0, gph = gp * 6.2832 / 8;
        const tk = attackingNow ? Math.floor(t * 9) % 6 : (moving ? 0 : Math.floor(t * 1.4 + ib) % 2);
        const key = 'R|' + u.type + '|' + team + '|' + civ + '|' + (moving ? 'm' + gp : attackingNow ? 'a' + tk : 'i' + tk) + '|' + sig(s) + '|' + ib;
        const spr = cacheGet(key, () => {
            const [cv, g] = mk(DR); const saved = ctx; ctx = g; const savedc = c;
            try {
                const hh = H.size * 1.22; g.save(); g.scale(hh, hh);
                horse24(u, H, col, civ, moving, gph, 1000 + (attackingNow ? tk / 6 : tk / 2), attackingNow);
                const gg = moving ? gph * 0.9 : 0, hb = moving ? -Math.abs(Math.sin(gg)) * 1.6 : 0, camUp = H.camel ? 4.5 : 0;
                const rs = DR.S / hh; c = wrapCtx(g); c.save(); c.translate(-1.5, 1.4 + 262 * rs - camUp + hb); c.scale(rs, rs);
                const P = { mv: false, ph: 0, bob: 0, atk: attackingNow ? tk / 6 : -1 };
                figure48(s, P, true); c.restore(); g.restore();
            } finally { ctx = saved; c = savedc; }
            return finish(cv, DR, u.type + civ);
        });
        putSprite(spr, DR);
    };
    // the old SLIM47 shrink is not wanted for the new figures
    window.SLIM47 = { foot: 1, rider: 1, tall: 1 };
    // taller units: health bars and nameplates sit higher
    window.UNITH48 = 1.3;

    // ------------------------------------------------------------------ siege engines and war elephants in the same sketch style
    const DS = scaleD({ W: 320, H: 280, PX: 3.0, OX: 160, OY: 204 });           // siege
    const DE = scaleD({ W: 360, H: 340, PX: 2.8, OX: 180, OY: 262 });           // elephants
    const WOOD = '#9a7040', WOOD_D = '#5a3d20', WOOD_L = '#c09860', IRON = '#6c7680', IRON_L = '#a8b2bc', ROPE = '#c8b27a';
    const rr = (g, x, y, w, h, f, grain) => {
        g.fillStyle = f; g.fillRect(x, y, w, h);
        if (grain) { g.strokeStyle = 'rgba(40,24,10,.32)'; g.lineWidth = 0.35; for (let i = 1; i < (grain === true ? 3 : grain); i++) { g.beginPath(); g.moveTo(x + 0.4, y + h * i / (grain === true ? 3 : grain)); g.lineTo(x + w - 0.4, y + h * i / (grain === true ? 3 : grain)); g.stroke(); } }
        g.fillStyle = 'rgba(255,240,200,.16)'; g.fillRect(x, y, w, Math.min(1, h / 3)); g.strokeStyle = 'rgba(20,12,6,.65)'; g.lineWidth = 0.5; g.strokeRect(x, y, w, h);
    };
    const beam = (g, x1, y1, x2, y2, w, f) => { g.lineCap = 'round'; g.strokeStyle = '#1c120a'; g.lineWidth = w + 1; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.strokeStyle = f || WOOD; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.strokeStyle = 'rgba(255,240,200,.25)'; g.lineWidth = w * 0.28; g.beginPath(); g.moveTo(x1 - 0.3, y1 - 0.3); g.lineTo(x2 - 0.3, y2 - 0.3); g.stroke(); };
    const disc = (g, x, y, r, f, s) => { g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fillStyle = f; g.fill(); if (s) { g.strokeStyle = s; g.lineWidth = 0.55; g.stroke(); } };
    const poly2 = (g, pts, f, s, lw) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = f; g.fill(); if (s) { g.strokeStyle = s; g.lineWidth = lw || 0.6; g.stroke(); } };
    const wheel = (g, x, y, r, rot) => {
        disc(g, x, y, r, '#2c1c0e', '#120a04'); disc(g, x, y, r - 1.2, WOOD, 'rgba(0,0,0,.4)');
        g.strokeStyle = WOOD_D; g.lineWidth = 0.9; for (let k = 0; k < 4; k++) { const a = rot + k * Math.PI / 4; g.beginPath(); g.moveTo(x - Math.cos(a) * (r - 1.2), y - Math.sin(a) * (r - 1.2)); g.lineTo(x + Math.cos(a) * (r - 1.2), y + Math.sin(a) * (r - 1.2)); g.stroke(); }
        g.strokeStyle = IRON; g.lineWidth = 0.6; g.beginPath(); g.arc(x, y, r - 0.5, 0, 6.2832); g.stroke(); disc(g, x, y, 1.5, IRON, '#101418'); disc(g, x - 0.4, y - 0.4, 0.5, IRON_L);
    };
    const rock = (g, x, y, r) => { disc(g, x, y, r, '#8f8a80', '#2a2622'); disc(g, x - r * 0.3, y - r * 0.3, r * 0.4, '#b9b3a6'); };
    const banner = (g, x, y, w, h, col, wave) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + wave); g.lineTo(x + w * 0.85, y + h * 0.5 + wave); g.lineTo(x + w, y + h + wave); g.lineTo(x, y + h); g.closePath(); g.fill(); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 0.4; g.stroke(); };

    function crewFigure(g, u, civ, team, x, y, s, pose, hold) {
        const fk = { id: u.id + 11, type: 'militia', owner: u.owner };
        let spec; try { spec = specSoldier(fk, UNIT_DEFS.militia, civ, team); } catch (e) { return; }
        spec.shield = null; spec.wpn = hold || null; spec.quiver = false; spec.helm = spec.helm === 'greathelm' ? 'kettle' : spec.helm;
        const saved = c; c = wrapCtx(g);
        try { c.save(); c.translate(x, y + 10.6 * s / 0.074); c.scale(s, s); figure48(spec, pose || { mv: false, ph: 0, bob: 0, atk: -1 }, false); c.restore(); } finally { c = saved; }
    }

    function drawSiege48(g, type, team, civ, u, P) {
        const roll = P.roll, a = P.atk, att = a >= 0, th = att ? Math.sin(a * 6.2832) : 0;
        g.lineJoin = 'round';
        if (type === 'battering_ram') {
            const thrust = att ? Math.max(0, th) * 8 : 0, sw = att ? Math.sin(a * 6.2832) * 0.0 : 0;
            wheel(g, -16, 9, 5.4, roll); wheel(g, 15, 9, 5.4, roll);
            rr(g, -23, 4, 46, 5, WOOD_D, 2);
            // the log on chains
            beam(g, -19 + thrust, 1, 24 + thrust, 1.2, 6.4, '#7a5530'); disc(g, 25 + thrust, 1.2, 3.8, IRON, '#10141a'); poly2(g, [[27 + thrust, -2], [33 + thrust, 1.2], [27 + thrust, 4.4]], IRON_L, '#10141a');
            g.strokeStyle = IRON; g.lineWidth = 0.9; for (const x of [-9, 8]) { g.beginPath(); g.moveTo(x, -13); g.lineTo(x + thrust * 0.2, -1); g.stroke(); }
            // posts and the pitched roof
            beam(g, -20, 5, -16, -14, 2.6, WOOD_D); beam(g, 20, 5, 16, -14, 2.6, WOOD_D);
            poly2(g, [[-25, -11], [0, -25], [25, -11], [21, -8], [0, -19], [-21, -8]], '#8d6a3d', 'rgba(20,10,4,.8)', 0.7);
            for (let k = -20; k <= 20; k += 5) { g.strokeStyle = 'rgba(40,24,10,.4)'; g.lineWidth = 0.4; g.beginPath(); g.moveTo(k, -8 - Math.abs(k) * 0.12); g.lineTo(k * 0.9, -21 + Math.abs(k) * 0.2); g.stroke(); }
            g.fillStyle = team; g.fillRect(-14, -17, 28, 2.4); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 0.3; g.strokeRect(-14, -17, 28, 2.4);
            crewFigure(g, u, civ, team, -17, 5, 0.052, { mv: false, ph: 0, bob: 0, atk: att ? a : -1 }); crewFigure(g, u, civ, team, 15, 5, 0.052, { mv: false, ph: 0, bob: 0, atk: att ? (a + 0.5) % 1 : -1 });
        } else if (type === 'mangonel') {
            wheel(g, -15, 10, 5.2, roll); wheel(g, 14, 10, 5.2, roll);
            rr(g, -22, 3, 44, 6, '#7a5530', 3);
            beam(g, -10, 4, -3, -16, 3.2, WOOD_D); beam(g, 12, 4, 5, -16, 3.2, WOOD_D); beam(g, -6, -8, 9, -8, 1.8, WOOD_D);
            const ang = att ? -2.2 + Math.max(0, th) * 2.7 : -0.9;   // arm
            g.save(); g.translate(1, -15); g.rotate(ang);
            beam(g, -18, 0, 14, 0, 3, '#7a5530'); rr(g, -22, -3, 7, 6.5, '#5a3d20', 2);
            g.fillStyle = '#6a4a28'; g.beginPath(); g.moveTo(12, -2); g.lineTo(21, -4.5); g.lineTo(21, 4.5); g.lineTo(12, 2); g.closePath(); g.fill(); g.strokeStyle = '#120a04'; g.lineWidth = 0.55; g.stroke();
            if (!att || th < 0.2) rock(g, 17, 0, 3.4);
            g.restore();
            g.strokeStyle = ROPE; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-18, 2); g.lineTo(-4, -12); g.stroke(); disc(g, -19, 3, 2, WOOD_D, '#120a04');
            crewFigure(g, u, civ, team, -20, 4, 0.052, { mv: false, ph: 0, bob: 0, atk: att ? a : -1 });
        } else if (type === 'scorpion' || type === 'polybolos') {
            wheel(g, -9, 9, 4.6, roll); wheel(g, 11, 9, 4.6, roll);
            rr(g, -17, 3, 34, 5, '#7a5530', 2);
            beam(g, -14, 3, -4, -3, 2.6, WOOD_D); beam(g, 12, 3, 3, -3, 2.6, WOOD_D);
            const pull = att ? (1 - Math.abs(th)) * 5 : 0;
            g.strokeStyle = '#1c120a'; g.lineWidth = 4.2; g.beginPath(); g.moveTo(10, -14); g.quadraticCurveTo(19, -3, 10, 8); g.stroke(); g.strokeStyle = '#8a5f30'; g.lineWidth = 2.8; g.stroke();
            g.strokeStyle = '#efe6cc'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(10, -14); g.lineTo(1 - pull, -3); g.lineTo(10, 8); g.stroke();
            beam(g, -13, -3, 24, -3, 2.4, '#6a4a28'); poly2(g, [[24, -4.4], [31, -3], [24, -1.6]], IRON_L, '#10141a'); beam(g, 1 - pull, -3, 25, -3, 0.9, '#d8dde2');
            if (type === 'polybolos') rr(g, -8, -11, 12, 7, '#6a4a28', 2);
            crewFigure(g, u, civ, team, -11, 4, 0.05, { mv: false, ph: 0, bob: 0, atk: att ? a : -1 });
        } else if (type === 'trebuchet') {
            g.save(); g.scale(1.22, 1.22);
            wheel(g, -17, 9.5, 4.8, roll); wheel(g, 17, 9.5, 4.8, roll);
            rr(g, -27, 3, 54, 6, '#7a5530', 3);
            beam(g, -14, 4, 0, -27, 3.4, WOOD_D); beam(g, 14, 4, 0, -27, 3.4, WOOD_D); beam(g, -8, -10, 8, -10, 2, WOOD_D); beam(g, -11, -3, 11, -3, 1.8, WOOD_D);
            const ang = att ? -0.35 + Math.max(0, th) * 2.2 : -0.45;
            g.save(); g.translate(0, -26); g.rotate(ang);
            beam(g, -29, 0, 17, 0, 3.4, '#7a5530');
            rr(g, -37, -3, 12, 13, '#4a4540', 3); g.fillStyle = IRON; g.fillRect(-37, 0, 12, 1.2);
            g.strokeStyle = ROPE; g.lineWidth = 0.7; g.beginPath(); g.moveTo(17, 0); g.quadraticCurveTo(22, 8, 21, 14); g.stroke(); if (!att || th < 0.25) rock(g, 21, 15.5, 3.4);
            g.restore();
            g.restore();
            crewFigure(g, u, civ, team, -26, 4, 0.054, { mv: false, ph: 0, bob: 0, atk: att ? a : -1 }); crewFigure(g, u, civ, team, 24, 4, 0.054, { mv: false, ph: 0, bob: 0, atk: att ? (a + .5) % 1 : -1 });
        } else if (type === 'bombard_cannon') {
            const rec = att && th > 0.6 ? 4 : 0;
            wheel(g, -10, 10, 6, roll); wheel(g, 11, 10, 6, roll);
            rr(g, -21, 2, 42, 6, '#6a4a28', 3);
            g.save(); g.translate(-rec, 0);
            beam(g, -17, -1, 21, -4, 8, '#7a5a2a'); g.strokeStyle = '#d0a548'; g.lineWidth = 0.6; for (const x of [-9, 0, 9]) { g.beginPath(); g.moveTo(x, -9); g.lineTo(x + 0.8, 3); g.stroke(); }
            poly2(g, [[19, -9], [27, -10], [27, 3], [19, 4]], '#6a4a1c', '#1c120a', 0.7); g.fillStyle = '#10100f'; g.beginPath(); g.ellipse(27, -3.4, 1.8, 5, 0, 0, 6.28); g.fill();
            g.restore();
            if (att && th > 0.5) { disc(g, 33, -4, 4.8 + th * 2, 'rgba(255,214,110,.95)'); disc(g, 31, -4, 3, '#fff7d0'); disc(g, 38, -6, 5, 'rgba(210,210,210,.5)'); }
            crewFigure(g, u, civ, team, -17, 5, 0.052, { mv: false, ph: 0, bob: 0, atk: att ? a : -1 });
        } else if (type === 'hwacha') {
            wheel(g, -11, 10, 5.4, roll); wheel(g, 12, 10, 5.4, roll);
            rr(g, -21, 3, 42, 5, '#7a5530', 2);
            g.save(); g.translate(0, -8); g.rotate(-0.42);
            rr(g, -15, -11, 30, 19, '#a0794a', 3); g.fillStyle = team; g.fillRect(-15, -11, 30, 2.4);
            for (let r = 0; r < 4; r++) for (let q = 0; q < 7; q++) { disc(g, -12 + q * 4, -5.5 + r * 4, 1.45, '#1c120a'); if (att && th > 0.55 && (r + q) % 2 === 0) disc(g, -12 + q * 4 + 1.2, -5.5 + r * 4, 1.1, '#ffd36a'); }
            g.restore();
            if (att && th > 0.6) { disc(g, 16, -18, 5, 'rgba(215,215,215,.55)'); disc(g, 22, -23, 4, 'rgba(215,215,215,.4)'); }
            crewFigure(g, u, civ, team, -17, 5, 0.052, { mv: false, ph: 0, bob: 0, atk: att ? a : -1 });
        }
    }

    function drawElephant48(g, u, H, team, civ, P) {
        const t = u.type, ph = P.ph, mv = P.mv, att = P.atk >= 0, ath = att ? Math.sin(P.atk * 6.2832) : 0;
        const body = '#8e8e98', bodyD = '#6c6c78', bodyL = '#aeaeb8';
        const swing = k => mv ? Math.sin(ph + k) : 0;
        g.lineJoin = 'round'; g.lineCap = 'round';
        // far legs, body, near legs
        const leg = (x, k, far) => { const s = swing(k), lift = mv ? Math.max(0, s) * 3 : 0; rr(g, x + s * 3 - 4, -9 - lift, 8.5, 21, far ? bodyD : body, false); rr(g, x + s * 3 - 4.4, 9.5 - lift, 9.3, 3, '#cfc6b4', false); };
        leg(-19, 0, true); leg(12, Math.PI, true);
        g.beginPath(); g.ellipse(0, -17 + (mv ? Math.sin(ph * 2) * -0.8 : 0), 27, 17.5, 0, 0, 6.2832); const gr = g.createLinearGradient(0, -34, 0, 2); gr.addColorStop(0, bodyL); gr.addColorStop(1, bodyD); g.fillStyle = gr; g.fill(); g.strokeStyle = '#1c1c22'; g.lineWidth = 0.7; g.stroke();
        leg(-12, Math.PI, false); leg(19, 0, false);
        // tail
        g.strokeStyle = bodyD; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-26, -20); g.quadraticCurveTo(-31, -12 + Math.sin(P.t * 3) * 1.5, -29, -6); g.stroke();
        // head, ear, trunk, tusks
        const hx = 29, hy = -24 + (att ? ath * -1.5 : 0);
        g.beginPath(); g.ellipse(hx, hy, 12.5, 12, 0, 0, 6.2832); const g2 = g.createLinearGradient(hx - 10, hy - 12, hx + 10, hy + 12); g2.addColorStop(0, bodyL); g2.addColorStop(1, bodyD); g.fillStyle = g2; g.fill(); g.strokeStyle = '#1c1c22'; g.lineWidth = 0.7; g.stroke();
        const tr = att ? ath * 7 : (mv ? Math.sin(ph) * 1.5 : Math.sin(P.t * 1.6) * 1.2);
        g.strokeStyle = '#1c1c22'; g.lineWidth = 7.2; g.beginPath(); g.moveTo(hx + 7, hy + 2); g.quadraticCurveTo(hx + 17 + tr, hy + 8, hx + 14 + tr * 1.4, hy + 21 - (att ? ath * 6 : 0)); g.stroke();
        g.strokeStyle = body; g.lineWidth = 5.8; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(hx + 7, hy + 0.5); g.quadraticCurveTo(hx + 16 + tr, hy + 6, hx + 13 + tr * 1.4, hy + 19 - (att ? ath * 6 : 0)); g.stroke();
        for (const dy of [0, 4]) { g.strokeStyle = '#1c1812'; g.lineWidth = 3.1; g.beginPath(); g.moveTo(hx + 8, hy + 5 + dy * 0.4); g.quadraticCurveTo(hx + 20, hy + 10 + dy, hx + 24, hy + 3 + dy); g.stroke(); g.strokeStyle = '#f2e9cf'; g.lineWidth = 2; g.stroke(); }
        g.beginPath(); g.ellipse(hx - 8, hy - 3, 6.5, 9.5, 0.2, 0, 6.2832); g.fillStyle = bodyD; g.fill(); g.strokeStyle = '#1c1c22'; g.lineWidth = 0.7; g.stroke(); g.fillStyle = 'rgba(214,150,150,.35)'; g.beginPath(); g.ellipse(hx - 7.4, hy - 2, 3.4, 6, 0.2, 0, 6.2832); g.fill();
        disc(g, hx + 5, hy - 3.5, 1.3, '#0c0c0e'); disc(g, hx + 5.4, hy - 3.9, 0.4, '#fff');
        // war blanket
        poly2(g, [[-18, -31], [10, -33], [12, -14], [8, -6], [-14, -6], [-22, -14]], team, 'rgba(0,0,0,.7)', 0.6); g.fillStyle = '#d9b84a'; for (let k = -16; k <= 8; k += 4.5) { g.beginPath(); g.moveTo(k, -6); g.lineTo(k + 2.2, -2.5); g.lineTo(k + 4.4, -6); g.fill(); }
        g.strokeStyle = '#d9b84a'; g.lineWidth = 1; g.beginPath(); g.moveTo(-20, -14); g.lineTo(11, -14); g.stroke();
        // armour plate on the head for the big ones
        if (t !== 'carthaginian_elephant') { poly2(g, [[hx - 2, hy - 12], [hx + 9, hy - 8], [hx + 6, hy + 4], [hx - 3, hy - 1]], '#b9962e', '#241a08', 0.6); }
        // the platform
        const bx = -2, by = -34;
        if (t === 'carthaginian_elephant') {
            rr(g, bx - 8, by - 1.5, 16, 3.4, '#7a5530', false);
            crewFigure(g, u, civ, team, bx, by + 1.5, 0.062, { mv: false, ph: 0, bob: 0, atk: att ? P.atk : -1 }, 'javelin');
        } else {
            rr(g, bx - 14, by - 2, 28, 4, '#7a5530', 2); for (const x of [-13, -4.5, 4.5, 13]) beam(g, bx + x, by - 2, bx + x, by - 26, 1.4, WOOD_D);
            g.fillStyle = 'rgba(40,24,10,.9)'; g.fillRect(bx - 14, by - 7, 28, 0.9);
            rr(g, bx - 14, by - 8, 28, 6, '#8d6a3d', 2); g.fillStyle = team; g.fillRect(bx - 14, by - 8, 28, 1.6);
            if (t === 'ballista_elephant') {
                beam(g, bx - 8, by - 12, bx + 18, by - 15, 2.4, '#6a4a28'); g.strokeStyle = '#1c120a'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(bx + 11, by - 21); g.quadraticCurveTo(bx + 17, by - 14, bx + 11, by - 6); g.stroke(); g.strokeStyle = '#8a5f30'; g.lineWidth = 1.6; g.stroke();
                poly2(g, [[bx + 18, by - 16.4], [bx + 25, by - 15], [bx + 18, by - 13.6]], IRON_L, '#10141a');
                crewFigure(g, u, civ, team, bx - 5, by - 2, 0.06, { mv: false, ph: 0, bob: 0, atk: att ? P.atk : -1 });
            } else {
                banner(g, bx + 13, by - 40, 7, 9, team, Math.sin(P.t * 4) * 1.2); beam(g, bx + 13, by - 26, bx + 13, by - 42, 1, '#3a2514');
                crewFigure(g, u, civ, team, bx - 8, by - 2, 0.06, { mv: false, ph: 0, bob: 0, atk: att ? P.atk : -1 }, t === 'war_elephant' ? 'spear' : 'spear');
                crewFigure(g, u, civ, team, bx + 7, by - 2, 0.06, { mv: false, ph: 0, bob: 0, atk: att ? (P.atk + 0.4) % 1 : -1 }, 'spear');
            }
            poly2(g, [[bx - 16, by - 26], [bx + 16, by - 26], [bx + 11, by - 32], [bx - 11, by - 32]], team, 'rgba(0,0,0,.7)', 0.6);
        }
        // mahout on the neck
        crewFigure(g, u, civ, team, hx - 3, hy - 11, 0.052, { mv: false, ph: 0, bob: 0, atk: -1 }, 'walkstick');
    }

    // ---- wrappers: foot-class siege and mounted elephants use the new art
    const SIEGE48 = new Set(['battering_ram', 'mangonel', 'scorpion', 'polybolos', 'trebuchet', 'bombard_cannon', 'hwacha']);
    const _foot2 = drawFoot9;
    drawFoot9 = function (u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
        if (!SIEGE48.has(u.type)) return _foot2.apply(this, arguments);
        const team = fixHex(col), at = attacking || (u.state === 'attacking' && u.attackCooldown > 0);
        const wr = moving ? Math.round(((ph % 6.2832) + 6.2832) % 6.2832 / 6.2832 * 8) % 8 : 0, ak = at ? Math.floor(t * 7 + (u.id % 5)) % 8 : -1;
        const key = 'S|' + u.type + '|' + team + '|' + civ + '|' + wr + '|' + ak + '|' + (u.id % 3);
        const spr = cacheGet(key, () => {
            const cv = document.createElement('canvas'); cv.width = DS.W; cv.height = DS.H; const g = cv.getContext('2d'); g.setTransform(DS.PX * 1.3, 0, 0, DS.PX * 1.3, DS.OX, DS.OY - 2);
            drawSiege48(g, u.type, team, civ, u, { roll: wr * 0.785, atk: ak < 0 ? -1 : ak / 8, t: 0 });
            return finish(cv, DS, u.type + civ);
        });
        putSprite(spr, DS);
    };
    const _rider2 = drawRider9;
    drawRider9 = function (u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
        const H = HORSE[u.type];
        if (!H || H.mount !== 'elephant') return _rider2.apply(this, arguments);
        const team = fixHex(col), at = attacking || (u.state === 'attacking' && u.attackCooldown > 0);
        const gp = moving ? Math.round(((ph % 6.2832) + 6.2832) % 6.2832 / 6.2832 * 8) % 8 : 0, ak = at ? Math.floor(t * 7 + (u.id % 5)) % 8 : -1, ik = (!moving && !at) ? Math.floor(t * 1.2 + u.id) % 2 : 0;
        const key = 'E|' + u.type + '|' + team + '|' + civ + '|' + gp + '|' + ak + '|' + ik;
        const spr = cacheGet(key, () => {
            const cv = document.createElement('canvas'); cv.width = DE.W; cv.height = DE.H; const g = cv.getContext('2d'); g.setTransform(DE.PX * (H.size || 1) * 1.12, 0, 0, DE.PX * (H.size || 1) * 1.12, DE.OX, DE.OY);
            drawElephant48(g, u, H, team, civ, { mv: moving, ph: gp * 0.785, atk: ak < 0 ? -1 : ak / 8, t: ik * 1.5 });
            return finish(cv, DE, u.type + civ);
        });
        putSprite(spr, DE);
    };

    console.log('v48m models ok');
})();
