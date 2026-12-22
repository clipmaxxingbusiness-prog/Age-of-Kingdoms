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
