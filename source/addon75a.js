/* addon75a — 3D view (step 1: watch-only). Plain WebGL2, no libraries. The 2D game keeps running underneath; this layer reads its state and draws it.
   Models come from packs/m3d.js (window.M3D), loaded the first time the 3D view is opened. */
(function () {
'use strict';
const SC = 0.1; const VWc = () => ((typeof viewportWidth !== 'undefined' && viewportWidth) || canvas.width) / cameraZoom, VHc = () => ((typeof viewportHeight !== 'undefined' && viewportHeight) || canvas.height) / cameraZoom;
                                  // game pixels -> 3D units
const E3 = window.EAW3D = window.EAW3D || {};
let gl = null, cv = null, ui = null, ov = null, ovx = null, on = false, ready = false, loadingM = false, reveal = false;
const cam = { tx: 256, tz: 256, D: 70, az: 0.0, pol: 0.95, fov: 0.62 };
const LOOK = { name: 'normal' };
// ---------------------------------------------------------------- biome looks
const BIOMES = {
  normal: { g1: '#2a4d1e', g2: '#4a6c2a', dirt: '#8c6c46', sand: '#d2c18c', rock: '#7e7a70', fol: [0.68, 0.78, 0.62], sky: '#a9cde6', fog: '#c4d4d8', water: '#3a7fa8', sun: [1.0, 0.91, 0.76], exp: 1.0 },
  autumn: { g1: '#7d6e30', g2: '#a8903c', dirt: '#8f6a3c', sand: '#cdb27a', rock: '#7a7064', fol: [1.55, 0.78, 0.30], sky: '#d6c7a6', fog: '#dccaa2', water: '#4a7d96', sun: [1.0, 0.86, 0.68], exp: 1.0 },
  jungle: { g1: '#235a2a', g2: '#3a7a30', dirt: '#7c5c36', sand: '#c4b57e', rock: '#66705f', fol: [0.55, 0.80, 0.50], sky: '#9fd0c8', fog: '#a9d2c2', water: '#2f8a86', sun: [0.95, 1.0, 0.82], exp: 0.95 },
  snow:   { g1: '#dfe7ef', g2: '#f2f6fa', dirt: '#9aa0a6', sand: '#c8ccd2', rock: '#8b9097', fol: [0.85, 0.95, 1.0], sky: '#c4d4e6', fog: '#d4e0ec', water: '#4a7fa8', sun: [0.92, 0.96, 1.0], exp: 1.05 },
  desert: { g1: '#cdb274', g2: '#dcc487', dirt: '#b08a52', sand: '#e1cf9b', rock: '#a58c6a', fol: [0.98, 0.88, 0.5], sky: '#e3d2a8', fog: '#e8d8b0', water: '#3f9aa6', sun: [1.0, 0.92, 0.74], exp: 1.05 },
  dusk:   { g1: '#4d7a3e', g2: '#6f8f46', dirt: '#7e6446', sand: '#b9a67c', rock: '#6c6a70', fol: [0.95, 0.85, 0.7], sky: '#e0a77f', fog: '#d9a07c', water: '#3b6f94', sun: [1.0, 0.62, 0.36], exp: 0.9 }
};
const GRADES = {
  normal: { at: [1.0, 0.5], a: [1.0, 0.34], s: [0.95, 1.0, 1.06], h: [1.05, 1.0, 0.92], bio: 0 },
  autumn: { at: [1.1, 0.6], a: [1.05, 0.38], s: [1.02, 0.94, 0.97], h: [1.10, 1.0, 0.84], bio: 1 },
  jungle: { at: [0.6, 0.45], a: [0.98, 0.36], s: [0.86, 1.0, 0.98], h: [1.0, 1.04, 0.90], bio: 2 },
  snow:   { at: [0.6, 0.8], a: [0.92, 0.28], s: [0.88, 0.97, 1.13], h: [1.0, 1.02, 1.07], bio: 3 },
  desert: { at: [1.2, 0.45], a: [0.98, 0.42], s: [1.0, 0.91, 0.88], h: [1.13, 1.04, 0.85], bio: 4 },
  dusk:   { at: [1.7, 0.7], a: [1.12, 0.46], s: [0.84, 0.87, 1.16], h: [1.20, 0.97, 0.78], bio: 5 }
};
const PAL_TO_LOOK = { euro: 'normal', alpine: 'normal', oasis: 'desert', steppe: 'normal', snow: 'snow', jungle: 'jungle', deccan: 'desert' };
// ---------------------------------------------------------------- math
const M4 = {
  mul(a, b, o) { o = o || new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  persp(fy, asp, n, f) { const t = 1 / Math.tan(fy / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; },
  ortho(l, r, b, t, n, f) { const o = new Float32Array(16); o[0] = 2 / (r - l); o[5] = 2 / (t - b); o[10] = -2 / (f - n); o[12] = -(r + l) / (r - l); o[13] = -(t + b) / (t - b); o[14] = -(f + n) / (f - n); o[15] = 1; return o; },
  look(e, c, up) {
    let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2], l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
    let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx; l = Math.hypot(xx, xy, xz); xx /= l; xy /= l; xz /= l;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx, o = new Float32Array(16);
    o[0] = xx; o[1] = yx; o[2] = zx; o[4] = xy; o[5] = yy; o[6] = zy; o[8] = xz; o[9] = yz; o[10] = zz;
    o[12] = -(xx * e[0] + xy * e[1] + xz * e[2]); o[13] = -(yx * e[0] + yy * e[1] + yz * e[2]); o[14] = -(zx * e[0] + zy * e[1] + zz * e[2]); o[15] = 1; return o;
  },
  // M = T(x,y,z) * Ry(yaw) * S(sx,sy,sz)   (column major)
  trs(o, x, y, z, yaw, sx, sy, sz) { const c = Math.cos(yaw), s = Math.sin(yaw); o[0] = c * sx; o[1] = 0; o[2] = -s * sx; o[3] = 0; o[4] = 0; o[5] = sy; o[6] = 0; o[7] = 0; o[8] = s * sz; o[9] = 0; o[10] = c * sz; o[11] = 0; o[12] = x; o[13] = y; o[14] = z; o[15] = 1; return o; },
  // local = T(tx,ty,tz) * T(p) * Rz(a) * T(-p)   (affine, column major)
  pivz(o, tx, ty, tz, px, py, a) { const c = Math.cos(a), s = Math.sin(a); o[0] = c; o[1] = s; o[2] = 0; o[3] = 0; o[4] = -s; o[5] = c; o[6] = 0; o[7] = 0; o[8] = 0; o[9] = 0; o[10] = 1; o[11] = 0; o[12] = tx + px - (c * px - s * py); o[13] = ty + py - (s * px + c * py); o[14] = tz; o[15] = 1; return o; }
};
const hex3 = h => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255]; };
const lin = c => c.map(v => Math.pow(v, 2.2));
const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function hash2(ix, iy) { let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967295; }
function vnoise(x, y) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1); return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy; }
const fbm = (x, y) => vnoise(x, y) * 0.62 + vnoise(x * 2.07, y * 2.07) * 0.28 + vnoise(x * 4.3, y * 4.3) * 0.1;
// ---------------------------------------------------------------- shaders
const GLSL_COMMON = `
vec3 aces(vec3 x){ x*=0.85; return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0); }
uniform vec3 uGS,uGH; uniform vec2 uGA; uniform float uQL;
vec3 grade(vec3 c){ float l=dot(c,vec3(0.299,0.587,0.114)); c=mix(vec3(l),c,uGA.x); c=mix(c,c*c*(3.0-2.0*c),uGA.y); c*=mix(uGS,uGH,smoothstep(0.18,0.78,l)); return clamp(c,0.0,1.0); }
float cH(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); float a=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453),b=fract(sin(dot(i+vec2(1,0),vec2(127.1,311.7)))*43758.5453),c=fract(sin(dot(i+vec2(0,1),vec2(127.1,311.7)))*43758.5453),d=fract(sin(dot(i+vec2(1,1),vec2(127.1,311.7)))*43758.5453); return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float cloudSh(vec2 w, float t){ vec2 q=w*0.0085+vec2(t*0.012,t*0.006); float n=cH(q)*0.6+cH(q*2.3+7.0)*0.4; return 1.0-0.30*smoothstep(0.50,0.74,n); }
`;
const VS_INST = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec3 aCol; layout(location=3) in vec2 aSl;
layout(location=4) in vec4 aM0; layout(location=5) in vec4 aM1; layout(location=6) in vec4 aM2; layout(location=7) in vec4 aM3; layout(location=8) in vec4 aInst;
uniform mat4 uVP; uniform mat4 uLVP; uniform float uQ; uniform float uTime; uniform vec3 uFam[216]; uniform vec3 uFix[20]; uniform vec3 uFol;
out vec3 vC; out vec3 vN; out vec3 vW; out vec4 vL; out vec3 vMt;
void main(){
  mat4 M=mat4(aM0,aM1,aM2,aM3); vec4 wp=M*vec4(aPos*uQ,1.0);
  float s=aSl.x; if(s>10.5 && s<11.5 && aSl.y>200.0){ float k=aPos.y*aPos.y; wp.x+=sin(uTime*1.9+wp.x*0.8+wp.z*0.5)*0.11*k; wp.z+=cos(uTime*1.5+wp.z*0.7+wp.x*0.4)*0.07*k; } float m=aSl.y*0.01; vec3 c=aCol;
  if(s>0.5 && s<9.5) c=uFam[int(aInst.x)*9+int(s+0.5)-1]*m;
  else if(s>9.5 && s<10.5) c=aInst.yzw*m;
  else if(s>10.5 && s<11.5) c=aCol*uFol*(vec3(1.0)+aInst.yzw);
  else if(s>11.5) c=uFix[int(s+0.5)-12]*m;
  vC=pow(clamp(c,0.0,1.0),vec3(2.2)); vN=normalize(mat3(M)*aNrm); vW=wp.xyz; vL=uLVP*wp; vMt=vec3(s<0.5?floor(aSl.y/1000.0+0.001):0.0, M[3].y, length(M[0].xyz)*uQ); gl_Position=uVP*wp;
}`;
const VS_SHADOW = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos; layout(location=4) in vec4 aM0; layout(location=5) in vec4 aM1; layout(location=6) in vec4 aM2; layout(location=7) in vec4 aM3;
uniform mat4 uLVP; uniform float uQ;
void main(){ mat4 M=mat4(aM0,aM1,aM2,aM3); gl_Position=uLVP*(M*vec4(aPos*uQ,1.0)); }`;
const FS_SHADOW = `#version 300 es
precision mediump float; out vec4 o; void main(){ o=vec4(1.0); }`;
const LIGHT_FN = `
uniform highp sampler2DShadow uSh; uniform float uTime; uniform float uNoCloud; uniform float uTexel; uniform vec3 uSunDir, uSunCol, uSkyCol, uGndCol, uFogCol, uCamPos; uniform float uFogN, uFogF, uExp, uAmb, uSunI; uniform vec2 uAtm;
float shadowAt(vec4 l, float ndl){
  vec3 p=l.xyz/l.w*0.5+0.5; if(p.z>=1.0||p.x<0.0||p.x>1.0||p.y<0.0||p.y>1.0) return 1.0;
  float b=0.0016+0.0022*(1.0-ndl); float s=0.0;
  for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) s+=texture(uSh, vec3(p.xy+vec2(float(i),float(j))*uTexel, p.z-b));
  return s/9.0;
}
vec3 shade(vec3 c, vec3 n, vec3 w, vec4 l){
  float ndl=max(dot(n,uSunDir),0.0); float sh=shadowAt(l,ndl)*mix(cloudSh(w.xz,uTime),1.0,uNoCloud);
  vec3 amb=mix(uGndCol,uSkyCol,n.y*0.5+0.5)*uAmb;
  vec3 col=c*(amb+uSunCol*uSunI*ndl*sh);
  float d=length(w-uCamPos); float f=smoothstep(uFogN,uFogF,d);
  vec3 vd=(w-uCamPos)/max(d,0.001); float sg=pow(max(dot(vd,uSunDir),0.0),6.0);
  vec3 fc=pow(uFogCol,vec3(2.2))+uSunCol*sg*0.30*uAtm.x;                         // sun-side glow in the haze
  float hf=uAtm.y*(1.0-smoothstep(-0.5,14.0,w.y))*smoothstep(8.0,80.0,d)*0.5;    // low ground haze that thickens with distance
  col=mix(col,fc,clamp(f+hf,0.0,1.0));
  if(uQL>1.5){ float ray=cH(vec2(atan(vd.x,vd.z)*26.0,w.y*0.04+uTime*0.02))*smoothstep(10.0,60.0,d)*sg*(1.0-f); col+=uSunCol*ray*0.07*uAtm.x; }
  return col;
}`;
const FS_INST = `#version 300 es
precision highp float;
in vec3 vC; in vec3 vN; in vec3 vW; in vec4 vL; in vec3 vMt; out vec4 o;
${GLSL_COMMON}
${LIGHT_FN}
vec3 matTex(vec3 c, float mt, vec3 n){
  float sc=max(vMt.z,0.0001); vec2 tg=normalize(vec2(-n.z,n.x)+vec2(1e-4)); float u=dot(vW.xz,tg)/sc, v=(vW.y-vMt.y)/sc;
  float fade=1.0-smoothstep(14.0,34.0,length(vW-uCamPos)); float lowv=1.0-smoothstep(0.0,1.1,v);
  if(mt<1.5){ float row=v/0.20; float r0=floor(row); float cu=u/0.46+0.5*mod(r0,2.0); vec2 f=vec2(fract(cu),fract(row)); float h=cH(vec2(floor(cu),r0)*1.7);
    float mor=1.0-(step(f.y,0.12)+step(f.x,0.06)>0.5?1.0:0.0); c*=mix(1.0,(0.62+0.5*mor)*(0.82+0.34*h),fade); }
  else if(mt<2.5){ float row=v/0.42; float r0=floor(row); float cu=u/(0.8+0.5*cH(vec2(r0,3.0)))+cH(vec2(r0,7.0))*3.0; vec2 f=vec2(fract(cu),fract(row)); float h=cH(vec2(floor(cu),r0)*2.3);
    float mor=(step(f.y,0.08)+step(f.x,0.05)>0.5)?0.55:1.0; c*=mix(1.0,mor*(0.80+0.36*h)*(0.9+0.2*cH(vec2(u,v)*9.0)),fade); c=mix(c,c*vec3(0.62,0.85,0.45),lowv*smoothstep(0.45,0.75,cH(vec2(u,v)*4.0))*0.7); }
  else if(mt<3.5){ float s2=v*1.35+u*0.0; float row=s2/0.30; float r0=floor(row); float cu=u/0.36+0.5*mod(r0,2.0); vec2 f=vec2(fract(cu),fract(row)); float h=cH(vec2(floor(cu),r0));
    float edge=smoothstep(0.0,0.18,f.y)*0.55+0.45; c*=mix(1.0,edge*(0.78+0.4*h)*(0.94+0.1*step(0.5,f.x)),fade); }
  else { float st=cH(vec2(u*3.0,v*0.35)); float g=cH(vec2(u,v)*3.0)*0.6+cH(vec2(u,v)*11.0)*0.4; c*=mix(1.0,(0.84+0.28*g)*(1.0-0.22*st*smoothstep(1.2,3.0,v)),fade); c*=1.0-0.38*lowv*(0.5+0.5*cH(vec2(u*2.0,0.0))); float cr=smoothstep(0.93,0.97,cH(vec2(u*5.0,v*2.0)));c*=1.0-0.35*cr*fade; }
  return c; }
void main(){ vec3 n=normalize(vN); float gn=cH(vW.xz*9.0+vW.y*5.0)*0.6+cH(vW.xz*33.0+vW.y*19.0)*0.4; vec3 bc=vC; if(vMt.x>0.5) bc=matTex(bc,vMt.x,n); vec3 col=shade(bc*(0.88+0.24*gn),n,vW,vL); o=vec4(grade(pow(aces(col*uExp),vec3(1.0/2.2))),1.0); }`;
const VS_TERR = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec4 aMat;
uniform mat4 uVP; uniform mat4 uLVP;
out vec3 vN; out vec3 vW; out vec4 vL; out vec4 vMat;
void main(){ vN=aNrm; vW=aPos; vMat=aMat; vL=uLVP*vec4(aPos,1.0); gl_Position=uVP*vec4(aPos,1.0); }`;
const FS_TERR = `#version 300 es
precision highp float;
in vec3 vN; in vec3 vW; in vec4 vL; in vec4 vMat; out vec4 o;
uniform float uBio; uniform vec3 uG1,uG2,uDirt,uSand,uRock; uniform sampler2D uFog; uniform sampler2D uDirtM; uniform sampler2D uPatch; uniform vec2 uMapSize; uniform float uReveal;
${GLSL_COMMON}
${LIGHT_FN}
float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float hgt(vec2 p){ return vn(p*2.3)*0.5+vn(p*6.1)*0.32+vn(p*15.0)*0.18; }
void main(){
  vec3 n=normalize(vN); vec2 p=vW.xz; float dist=length(vW-uCamPos);
  float near=1.0-smoothstep(40.0,150.0,dist);                                   // fine detail fades with distance (no shimmer)
  float n0=vn(p*0.011+9.0), n1=vn(p*0.045), n2=vn(p*0.35), n3=vn(p*1.7), n4=vn(p*5.0);
  float pn=vn(p*0.09+3.0), cl=vn(p*0.8+11.0), bl=vn(vec2(p.x*11.0,p.y*2.6)+5.0);
  // ---- grass: deep / mid / sunlit / dry meadow, with big soft patches and fine clumps
  vec3 deep=uG1*vec3(0.62,0.74,0.58), mid=mix(uG1,uG2,0.5), lit=uG2*vec3(1.02,1.04,0.92), dry=mix(uG2,uDirt,0.50)*vec3(1.08,1.04,0.84);
  vec3 grass=mix(deep,mid,smoothstep(0.25,0.65,n1*0.8+n0*0.5));
  grass=mix(grass,lit,smoothstep(0.52,0.85,n0*0.55+n2*0.45)*0.75);
  grass=mix(grass,dry,smoothstep(0.58,0.82,pn+(n3-0.5)*0.16)*0.55);              // sun-dried meadows
  grass*=0.84+0.32*n3; grass*=mix(1.0,0.92+0.16*n4,near); grass*=mix(1.0,0.96+0.08*bl,near);
  grass=mix(grass,grass*0.66,smoothstep(0.60,0.76,cl)*0.75);                      // dark tufts
    // ---- earth: warm brown with pebbles and drying cracks
  float crk=smoothstep(0.46,0.5,abs(vn(p*2.2)-0.5)+vn(p*6.0)*0.08);
  vec3 dirt=uDirt*(0.78+0.34*n2)*(0.90+0.2*n4); 
  
  vec3 sand=uSand*(0.9+0.16*n3)*(0.95+0.1*n4);
  float wd=clamp(vMat.x+vMat.y+vMat.z,0.0,1.0);
  vec3 c=grass*vMat.x+dirt*vMat.y+sand*vMat.z; c/=max(wd,0.001); c=mix(grass,c,step(0.001,wd));
  // earth patches wander over open grass, ragged edge with a fringe of tall grass
  float dpv=texture(uPatch,vW.xz/uMapSize).r+(n3-0.5)*0.12+(n4-0.5)*0.05; float dp=smoothstep(0.60,0.66,dpv);
  c=mix(c,dirt*0.98,dp*0.85*vMat.x); c=mix(c,grass*1.08,smoothstep(0.55,0.59,dpv)*(1.0-dp)*0.5*vMat.x);
  // trampled yard around buildings
  float dm=texture(uDirtM,vW.xz/uMapSize).r; float dk=smoothstep(0.26,0.56,dm+(n3-0.5)*0.36+(n2-0.5)*0.28);
  vec3 yard=uDirt*vec3(0.95,0.86,0.76)*(0.80+0.26*n2)*(0.9+0.18*n4); 
  
  c=mix(c,yard,dk*(1.0-vMat.z));
  // wet verges, shores, rock
  c=mix(c,c*vec3(0.7,0.76,0.7),(1.0-smoothstep(0.0,0.7,vW.y))*0.5*vMat.x);
  c=mix(c,sand,(1.0-smoothstep(-0.3,0.25,vW.y))*0.95);
  c=mix(c,uRock*(0.8+0.3*n3)*(0.9+0.2*n4),(1.0-smoothstep(0.62,0.80,n.y))*0.85);
  c=mix(c,uRock*(0.6+0.3*n3)*0.8,1.0-smoothstep(-1.2,-0.2,vW.y));
  // ---- variety: broad colour drift, shaded undergrowth, and a signature look per biome (all low-frequency: no speckle)
  float mac=vn(p*0.006+40.0), mac2=vn(p*0.02+17.0), mac3=vn(p*0.0035+90.0);
  c*=mix(vec3(0.93,1.0,0.92),vec3(1.07,1.02,0.90),mac);
  c=mix(c,c*vec3(0.80,0.87,0.74),smoothstep(0.55,0.76,mac2)*0.55*vMat.x);
  c*=0.94+0.12*smoothstep(0.3,0.7,mac3);
  if(uBio>2.5&&uBio<3.5){ float dr=sin(p.x*0.30+vn(p*0.04)*9.0)*0.5+0.5; c*=0.95+0.07*dr; c=mix(c,c*vec3(0.86,0.93,1.05),smoothstep(0.5,0.72,mac2)*0.8); }
  else if(uBio>3.5&&uBio<4.5){ float rp=sin((p.x*0.8+p.y*0.45)*0.5+vn(p*0.05)*7.0)*0.5+0.5; c*=0.93+0.10*rp; c=mix(c,c*vec3(1.06,0.90,0.78),smoothstep(0.55,0.72,mac2)*0.7); }
  else if(uBio>1.5&&uBio<2.5){ c=mix(c,c*vec3(0.70,0.90,0.68),smoothstep(0.42,0.68,mac2)*0.75*vMat.x); c=mix(c,c*vec3(1.05,1.1,0.8),smoothstep(0.7,0.85,mac)*0.4*vMat.x); }
  else if(uBio>0.5&&uBio<1.5){ c=mix(c,c*vec3(1.06,0.70,0.48),smoothstep(0.52,0.74,mac2)*0.65*vMat.x); }
  else if(uBio>4.5){ c=mix(c,c*vec3(0.85,0.82,1.0),smoothstep(0.5,0.72,mac2)*0.5); }
  // ---- micro relief: the lighting sees little bumps in the grass and dirt
  float e=0.06; float h0=hgt(p); vec2 gr=vec2(hgt(p+vec2(e,0.0))-h0,hgt(p+vec2(0.0,e))-h0)/e;
  float bump=0.10*near*(0.5+0.5*vMat.x); vec3 nn=normalize(n-vec3(gr.x,0.0,gr.y)*bump);
  c*=0.9+0.2*h0;                                                                 // cavities a touch darker
  vec3 lc=pow(clamp(c,0.0,1.0),vec3(2.2));
  vec3 col=shade(lc,nn,vW,vL);
  // sun-lit grass tips glow a little against the light
  vec3 V=normalize(uCamPos-vW); col+=lc*vec3(1.0,0.9,0.5)*pow(max(dot(V,-uSunDir),0.0),3.0)*0.10*vMat.x*near;
  float fg=texture(uFog,vW.xz/uMapSize).r; fg=mix(fg,1.0,uReveal);
  col*=mix(0.0,1.0,smoothstep(0.05,0.45,fg))*mix(0.5,1.0,smoothstep(0.55,0.95,fg));
  o=vec4(grade(pow(aces(col*uExp),vec3(1.0/2.2))),1.0);
}`;
const VS_WATER = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos; layout(location=1) in float aDepth;
uniform mat4 uVP; uniform float uTime; out vec3 vW; out float vD;
void main(){ vec3 p=aPos; p.y+=0.04*sin(p.x*0.9+uTime*1.3)+0.03*cos(p.z*1.1+uTime*1.1); vW=p; vD=aDepth; gl_Position=uVP*vec4(p,1.0); }`;
const FS_WATER = `#version 300 es
precision highp float;
in vec3 vW; in float vD; out vec4 o; uniform vec3 uWater, uFogCol, uCamPos, uSunDir; uniform float uTime, uFogN, uFogF, uExp; uniform sampler2D uFog; uniform vec2 uMapSize; uniform float uReveal;
${GLSL_COMMON}
float wv(vec2 q,float t){ return cH(q*0.9+vec2(t*0.35,t*0.22))*0.5+cH(q*2.1-vec2(t*0.5,-t*0.3)+7.0)*0.3+cH(q*5.3+vec2(-t*0.8,t*0.6)+3.0)*0.2; }
void main(){
  vec2 p=vW.xz; float t=uTime; float e=0.06;
  float h0=wv(p,t), hx=wv(p+vec2(e,0.0),t), hz=wv(p+vec2(0.0,e),t);
  vec3 n=normalize(vec3(-(hx-h0)/e*0.16, 1.0, -(hz-h0)/e*0.16));
  vec3 V=normalize(uCamPos-vW); float fr=pow(1.0-max(dot(n,V),0.0),3.0);
  vec3 R=reflect(-uSunDir,n); float rv=max(dot(R,V),0.0); float sp=pow(rv,140.0)*2.2+pow(rv,18.0)*0.28;
  vec3 deep=pow(uWater,vec3(2.2))*0.55, shal=pow(uWater,vec3(2.2))*vec3(1.35,1.55,1.4)+vec3(0.02,0.05,0.04); vec3 sky=pow(uFogCol,vec3(2.2));
  float dep=smoothstep(0.0,1.4,vD);
  vec3 col=mix(shal,deep,dep);
  col=mix(col,sky*1.05,0.12+0.55*fr);
  col+=vec3(1.0,0.95,0.8)*sp;
  if(uQL>0.5){ float gl=smoothstep(0.80,0.95,cH(p*7.0+vec2(t*0.9,-t*0.6)))*smoothstep(0.78,0.95,cH(p*3.3-vec2(t*0.5,t*0.7)+9.0)); col+=vec3(1.0,0.97,0.85)*gl*0.9*(0.3+fr); }
  float fw=0.28+0.1*sin(p.x*2.1+t*1.3)+0.07*cH(p*2.7+t*0.4); float foam=1.0-smoothstep(fw*0.55,fw,vD); float fl=smoothstep(0.35,0.6,cH(p*5.0+vec2(t*0.3)))*(1.0-smoothstep(fw,fw*2.4,vD))*0.45;
  col=mix(col,vec3(0.93,0.95,0.93),clamp(foam*0.85+fl,0.0,0.8));
  float a=smoothstep(0.0,0.30,vD)*0.84+0.14; if(vD<=0.0) discard;
  float d=length(vW-uCamPos); float fgd=smoothstep(uFogN,uFogF,d); col=mix(col,sky,fgd);
  float fg=texture(uFog,vW.xz/uMapSize).r; fg=mix(fg,1.0,uReveal); col*=mix(0.0,1.0,smoothstep(0.05,0.45,fg))*mix(0.5,1.0,smoothstep(0.55,0.95,fg));
  o=vec4(grade(pow(aces(col*uExp),vec3(1.0/2.2))),a);
}`;
// ---------------------------------------------------------------- GL helpers
function mkShader(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(s) + '\n' + src.split('\n').slice(0, 3).join('|')); return s; }
function mkProg(vs, fs) { const p = gl.createProgram(); gl.attachShader(p, mkShader(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mkShader(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(p)); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), nm = a.name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, a.name); } p.u = u; return p; }
let progI, progS, progT, progW, shFBO, shTex, SH = 2048;
// ---------------------------------------------------------------- mesh store (decoded models + procedural parts)
const GEOS = {};          // key -> {vao, n, q, h, ...}
const dec = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
const instBuf = { buf: null, cap: 0 };
function makeVAO(pos, nrm, col, sl, n, q) {
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const mk = (data, loc, size, type, norm) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, type, norm, 0, 0); };
  mk(pos, 0, 3, pos instanceof Float32Array ? gl.FLOAT : gl.SHORT, false);
  mk(nrm, 1, 3, nrm instanceof Float32Array ? gl.FLOAT : gl.BYTE, !(nrm instanceof Float32Array));
  mk(col, 2, 3, col instanceof Float32Array ? gl.FLOAT : gl.UNSIGNED_BYTE, !(col instanceof Float32Array));
  mk(sl, 3, 2, sl instanceof Float32Array ? gl.FLOAT : gl.UNSIGNED_BYTE, false);
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, 80 * 64, gl.DYNAMIC_DRAW);
  const st = 80; for (let k = 0; k < 4; k++) { gl.enableVertexAttribArray(4 + k); gl.vertexAttribPointer(4 + k, 4, gl.FLOAT, false, st, k * 16); gl.vertexAttribDivisor(4 + k, 1); }
  gl.enableVertexAttribArray(8); gl.vertexAttribPointer(8, 4, gl.FLOAT, false, st, 64); gl.vertexAttribDivisor(8, 1);
  gl.bindVertexArray(null);
  return { vao, ib, n, q, cap: 64, data: new Float32Array(20 * 64), cnt: 0, bufBytes: 80 * 64 };
}
function geo(key) {
  if (GEOS[key]) return GEOS[key];
  if (PRK[key]) return (GEOS[key] = propGeo(key));
  const m = window.M3D && window.M3D.models[key]; if (!m) return (GEOS[key] = null);
  const n = m.n, pos = dec(m.p, Int16Array), nrm = dec(m.nm, Int8Array), c = dec(m.c, Uint8Array), s = dec(m.sl, Uint8Array);
  const col = new Uint8Array(n * 3), sl = new Uint8Array(n * 2);
  for (let t = 0; t < n / 3; t++) for (let v = 0; v < 3; v++) { const o = t * 3 + v; col[o * 3] = c[t * 3]; col[o * 3 + 1] = c[t * 3 + 1]; col[o * 3 + 2] = c[t * 3 + 2]; sl[o * 2] = s[t * 2]; sl[o * 2 + 1] = s[t * 2 + 1]; }
  const g = makeVAO(pos, nrm, col, sl, n, m.s); g.h = m.h; g.fp = m.fp; g.size = m.size; g.key = key; return (GEOS[key] = g);
}
// ---------------------------------------------------------------- procedural unit parts
const FIX = [ // slots 12.. (sRGB hex)
  '#d9a679', '#4a3a2a', '#aab2bb', '#8a5f33', '#e9e2cf', '#7a5232', '#3a2a1c', '#f2f2f0', '#d6b04a', '#6a4a2c', '#8b8f96', '#5a4a3a',
  '#9a8a76', '#b8a888', '#6f777f', '#c0392b', '#1c1814', '#dccfb4'];
// 12 skin, 13 dark cloth, 14 metal, 15 wood, 16 light cloth, 17 horse brown, 18 mane/dark, 19 white, 20 gold, 21 leather, 22 grey stone, 23 hull
function MB() { return { p: [], n: [], c: [], s: [] }; }
function qv(m, p, n, slot, mult) { m.p.push(p[0], p[1], p[2]); m.n.push(n[0], n[1], n[2]); m.s.push(slot, mult); }
function tri(m, a, b, c, slot, mult) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; const n = [nx / l, ny / l, nz / l]; qv(m, a, n, slot, mult); qv(m, b, n, slot, mult); qv(m, c, n, slot, mult); }
function box(m, cx, cy, cz, w, h, d, slot, mult = 100, rz = 0, tx = 0, tz2 = 0) {
  const hx = w / 2, hy = h / 2, hz = d / 2, cr = Math.cos(rz), sr = Math.sin(rz);
  const V = []; for (const [x, y, z] of [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, hy, -hz], [-hx, hy, -hz], [-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]]) {
    let X = x * (1 + 0) , Y = y; if (tx) X += tx * (y > 0 ? 1 : -1) * 0;   // (taper handled via tapered())
    V.push([cx + X * cr - Y * sr, cy + X * sr + Y * cr, cz + z]);
  }
  const F = [[0, 3, 2, 1, 100], [4, 5, 6, 7, 100], [0, 4, 7, 3, 86], [1, 2, 6, 5, 92], [3, 7, 6, 2, 112], [0, 1, 5, 4, 70]];
  for (const [a, b, c, d2, k] of F) { tri(m, V[a], V[b], V[c], slot, mult * k / 100); tri(m, V[a], V[c], V[d2], slot, mult * k / 100); }
}
// frustum-like prism: bottom radius rb (x,z half sizes), top rt, height h (used for robes, hulls, roofs)
function taper(m, cx, y0, cz, wb, db, wt, dt, h, slot, mult = 100) {
  const B = [[-wb / 2, -db / 2], [wb / 2, -db / 2], [wb / 2, db / 2], [-wb / 2, db / 2]], T = [[-wt / 2, -dt / 2], [wt / 2, -dt / 2], [wt / 2, dt / 2], [-wt / 2, dt / 2]];
  const P = (i, t) => t ? [cx + T[i][0], y0 + h, cz + T[i][1]] : [cx + B[i][0], y0, cz + B[i][1]];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; tri(m, P(i, 0), P(j, 0), P(j, 1), slot, mult * (0.75 + 0.12 * i)); tri(m, P(i, 0), P(j, 1), P(i, 1), slot, mult * (0.75 + 0.12 * i)); }
  tri(m, P(0, 1), P(1, 1), P(2, 1), slot, mult * 1.1); tri(m, P(0, 1), P(2, 1), P(3, 1), slot, mult * 1.1);
}
function prism(m, cx, cy, cz, r, h, seg, slot, mult = 100, axis = 'y', rt = null) {        // cylinder / cone
  const R2 = rt === null ? r : rt;
  const pt = (a, rr, hh) => { const x = Math.cos(a) * rr, z = Math.sin(a) * rr; return axis === 'y' ? [cx + x, cy + hh, cz + z] : axis === 'x' ? [cx + hh, cy + x, cz + z] : [cx + x, cy + z, cz + hh]; };
  for (let i = 0; i < seg; i++) {
    const a0 = i / seg * 6.2832, a1 = (i + 1) / seg * 6.2832, k = mult * (0.8 + 0.25 * Math.cos((a0 + a1) / 2 - 0.8));
    tri(m, pt(a0, r, -h / 2), pt(a1, r, -h / 2), pt(a1, R2, h / 2), slot, k); tri(m, pt(a0, r, -h / 2), pt(a1, R2, h / 2), pt(a0, R2, h / 2), slot, k);
    if (R2 > 0) tri(m, pt(0, 0, h / 2), pt(a0, R2, h / 2), pt(a1, R2, h / 2), slot, mult * 1.1);
    tri(m, pt(0, 0, -h / 2), pt(a1, r, -h / 2), pt(a0, r, -h / 2), slot, mult * 0.7);
  }
}
function fin(m) {
  const n = m.p.length / 3, pos = new Float32Array(m.p), nrm = new Float32Array(m.n), col = new Float32Array(n * 3), sl = new Float32Array(m.s);
  for (let i = 0; i < n; i++) { col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 0.5; }
  const g = makeVAO(pos, nrm, col, sl, n, 1); return g;
}
const PARTS = {};
function part(key, fn) { const m = MB(); fn(m); PARTS[key] = fin(m); PARTS[key].key = key; return PARTS[key]; }
function buildParts() {
  const T = 10, SK = 12, DK = 13, MT = 14, WD = 15, LC = 16, HB = 17, HM = 18, WH = 19, GD = 20, LT = 21, ST = 22, HU = 23;
  // ---- humanoid
  part('torso', m => { box(m, 0, 1.3, 0, 0.34, 0.72, 0.6, T, 100); box(m, 0, 0.98, 0, 0.37, 0.1, 0.63, LT, 100); });
  part('torso_mail', m => { box(m, 0, 1.3, 0, 0.36, 0.74, 0.62, MT, 100); box(m, 0.19, 1.28, 0, 0.04, 0.6, 0.4, T, 100); box(m, 0, 0.98, 0, 0.39, 0.1, 0.65, LT, 100); box(m, 0, 1.0, 0, 0.4, 0.34, 0.66, T, 100, 0); });
  part('torso_plate', m => { box(m, 0, 1.3, 0, 0.38, 0.76, 0.66, MT, 118); box(m, 0.2, 1.32, 0, 0.05, 0.56, 0.5, T, 100); box(m, 0, 0.98, 0, 0.41, 0.1, 0.69, LT, 100); box(m, 0, 1.68, 0.4, 0.3, 0.14, 0.18, MT, 118); box(m, 0, 1.68, -0.4, 0.3, 0.14, 0.18, MT, 118); });
  part('torso_robe', m => { taper(m, 0, 0.1, 0, 0.62, 0.7, 0.38, 0.56, 1.62, T, 100); box(m, 0, 1.0, 0, 0.44, 0.09, 0.62, GD, 100); });
  part('torso_vill', m => { box(m, 0, 1.3, 0, 0.34, 0.72, 0.6, LC, 100); box(m, 0.19, 1.3, 0, 0.04, 0.72, 0.18, T, 100); box(m, 0, 0.98, 0, 0.37, 0.1, 0.63, LT, 100); });
  part('head_bare', m => { box(m, 0, 1.84, 0, 0.32, 0.34, 0.32, SK, 100); box(m, 0, 1.99, 0, 0.34, 0.1, 0.34, HM, 100); });
  part('head_cap', m => { box(m, 0, 1.84, 0, 0.32, 0.34, 0.32, SK, 100); box(m, 0, 2.0, 0, 0.36, 0.14, 0.36, LT, 100); });
  part('head_helm', m => { box(m, 0, 1.84, 0, 0.32, 0.34, 0.32, SK, 100); box(m, 0, 2.0, 0, 0.38, 0.2, 0.38, MT, 100); box(m, 0.2, 1.88, 0, 0.04, 0.22, 0.07, MT, 100); box(m, 0, 2.14, 0, 0.1, 0.12, 0.34, T, 100); });
  part('head_kettle', m => { box(m, 0, 1.84, 0, 0.32, 0.34, 0.32, SK, 100); prism(m, 0, 2.02, 0, 0.3, 0.07, 8, MT, 100); prism(m, 0, 2.08, 0, 0.17, 0.12, 8, MT, 110); });
  part('head_great', m => { box(m, 0, 1.88, 0, 0.4, 0.5, 0.4, MT, 100); box(m, 0.21, 1.9, 0, 0.03, 0.06, 0.28, DK, 100); box(m, 0, 2.2, 0, 0.12, 0.22, 0.12, T, 100); });
  part('head_turban', m => { box(m, 0, 1.84, 0, 0.32, 0.34, 0.32, SK, 100); prism(m, 0, 2.03, 0, 0.26, 0.2, 8, WH, 100); prism(m, 0, 2.17, 0, 0.12, 0.1, 6, WH, 100); });
  part('head_hood', m => { box(m, 0, 1.84, 0, 0.32, 0.34, 0.32, SK, 100); box(m, -0.04, 1.95, 0, 0.4, 0.36, 0.4, DK, 100); });
  part('head_straw', m => { box(m, 0, 1.84, 0, 0.32, 0.34, 0.32, SK, 100); prism(m, 0, 2.0, 0, 0.42, 0.04, 8, LC, 100); prism(m, 0, 2.06, 0, 0.18, 0.1, 8, LC, 100); });
  part('head_feather', m => { box(m, 0, 1.84, 0, 0.32, 0.34, 0.32, SK, 100); box(m, 0, 2.0, 0, 0.36, 0.14, 0.36, DK, 100); box(m, -0.05, 2.18, 0, 0.06, 0.34, 0.06, T, 100, -0.4); box(m, -0.12, 2.3, 0, 0.05, 0.2, 0.05, WH, 100, -0.8); });
  part('head_crown', m => { box(m, 0, 1.84, 0, 0.32, 0.34, 0.32, SK, 100); prism(m, 0, 2.03, 0, 0.2, 0.1, 6, GD, 100); });
  part('leg', m => { box(m, 0, 0.5, 0, 0.22, 0.86, 0.24, DK, 100); box(m, 0.04, 0.09, 0, 0.32, 0.16, 0.26, LT, 100); });
  part('leg_mail', m => { box(m, 0, 0.5, 0, 0.24, 0.86, 0.26, ST, 95); box(m, 0.04, 0.09, 0, 0.32, 0.16, 0.27, LT, 100); });
  // arms (pivot at shoulder (0,1.62,*); the hanging arm points down -y)
  const arm = (m, z, slot) => { box(m, 0, 1.3, z, 0.2, 0.66, 0.2, slot, 100); box(m, 0, 0.94, z, 0.16, 0.14, 0.16, SK, 100); };
  const armT = (key, z, extra) => part(key, m => { arm(m, z, T); if (extra) extra(m, z); });
  const hand = 0.92;
  armT('armL', -0.4); armT('armR', 0.4);
  part('armL_shield', m => { arm(m, -0.4, T); box(m, 0.14, 1.12, -0.52, 0.07, 0.66, 0.52, WD, 100); box(m, 0.18, 1.12, -0.52, 0.04, 0.5, 0.36, T, 100); box(m, 0.215, 1.12, -0.52, 0.04, 0.12, 0.12, MT, 100); });
  part('armL_round', m => { arm(m, -0.4, T); prism(m, 0.16, 1.1, -0.5, 0.36, 0.07, 10, T, 100, 'x'); prism(m, 0.2, 1.1, -0.5, 0.1, 0.05, 6, MT, 100, 'x'); });
  part('armL_kite', m => { arm(m, -0.4, T); taper(m, 0.15, 0.72, -0.52, 0.06, 0.06, 0.06, 0.5, 0.0001, T, 100); box(m, 0.15, 1.2, -0.52, 0.07, 0.5, 0.5, T, 100); box(m, 0.15, 0.82, -0.52, 0.07, 0.3, 0.3, T, 100); box(m, 0.19, 1.14, -0.52, 0.03, 0.12, 0.34, GD, 100); });
  part('armL_bow', m => { arm(m, -0.4, LC); box(m, 0.05, 0.98, -0.42, 0.06, 1.1, 0.06, WD, 100); box(m, 0.18, 1.42, -0.42, 0.06, 0.42, 0.06, WD, 100, -0.5); box(m, 0.18, 0.54, -0.42, 0.06, 0.42, 0.06, WD, 100, 0.5); box(m, 0.28, 0.98, -0.42, 0.02, 1.1, 0.02, WH, 100); });
  part('armL_hold', m => { arm(m, -0.4, T); });
  part('armR_sword', m => { arm(m, 0.4, T); box(m, 0.0, 0.88, 0.4, 0.06, 0.14, 0.3, MT, 100); box(m, 0.0, 0.4, 0.4, 0.05, 0.9, 0.12, MT, 118); box(m, 0.0, 0.84, 0.4, 0.1, 0.1, 0.1, GD, 100); });
  part('armR_axe', m => { arm(m, 0.4, T); box(m, 0, 0.35, 0.4, 0.07, 1.1, 0.07, WD, 100); box(m, 0.0, 0.18, 0.54, 0.05, 0.4, 0.34, MT, 118); box(m, 0.0, 0.2, 0.34, 0.07, 0.18, 0.1, MT, 100); });
  part('armR_club', m => { arm(m, 0.4, T); box(m, 0, 0.4, 0.4, 0.09, 1.0, 0.09, WD, 100); box(m, 0, 0.0, 0.4, 0.2, 0.34, 0.2, WD, 82); });
  part('armR_spear', m => { arm(m, 0.4, T); box(m, 0.9, 0.9, 0.4, 2.7, 0.07, 0.07, WD, 100); box(m, 2.35, 0.9, 0.4, 0.36, 0.14, 0.05, MT, 118); box(m, 2.25, 0.9, 0.4, 0.2, 0.2, 0.2, MT, 100, 0.0); });
  part('armR_pike', m => { arm(m, 0.4, T); box(m, 1.1, 0.9, 0.4, 3.6, 0.07, 0.07, WD, 100); box(m, 3.0, 0.9, 0.4, 0.4, 0.1, 0.05, MT, 118); box(m, 2.5, 0.9, 0.4, 0.1, 0.22, 0.04, T, 100); });
  part('armR_jav', m => { arm(m, 0.4, T); box(m, 0.8, 0.9, 0.4, 1.9, 0.05, 0.05, WD, 100); box(m, 1.8, 0.9, 0.4, 0.3, 0.1, 0.04, MT, 118); });
  part('armR_staff', m => { arm(m, 0.4, T); box(m, 0.1, 0.5, 0.4, 0.07, 2.3, 0.07, WD, 100); prism(m, 0.1, 1.68, 0.4, 0.13, 0.04, 6, GD, 100); box(m, 0.1, 1.76, 0.4, 0.04, 0.2, 0.04, GD, 100); box(m, 0.1, 1.76, 0.4, 0.2, 0.04, 0.04, GD, 100); });
  part('armR_tool', m => { arm(m, 0.4, LC); box(m, 0, 0.5, 0.4, 0.06, 0.95, 0.06, WD, 100); box(m, 0.04, 0.0, 0.4, 0.34, 0.07, 0.07, MT, 100); box(m, 0.2, -0.04, 0.4, 0.07, 0.2, 0.07, MT, 100); });
  part('armR_draw', m => { arm(m, 0.4, T); box(m, 0.2, 0.92, 0.4, 0.5, 0.025, 0.025, WD, 100); box(m, 0.45, 0.92, 0.4, 0.14, 0.05, 0.05, WH, 100); });
  part('armR_xbow', m => { arm(m, 0.4, T); box(m, 0.45, 0.94, 0.2, 0.9, 0.1, 0.1, WD, 100); box(m, 0.8, 0.94, 0.2, 0.1, 0.1, 0.8, MT, 100); box(m, 0.8, 0.94, 0.2, 0.02, 0.02, 0.7, WH, 100); });
  part('armR_gun', m => { arm(m, 0.4, T); box(m, 0.75, 0.96, 0.22, 1.7, 0.1, 0.1, MT, 110); box(m, 0.0, 0.95, 0.24, 0.5, 0.16, 0.1, WD, 100); box(m, 0.35, 0.99, 0.22, 0.1, 0.1, 0.12, MT, 100); });
  part('armR_bomb', m => { arm(m, 0.4, T); prism(m, 0.15, 0.9, 0.4, 0.16, 0.26, 8, DK, 100); box(m, 0.15, 1.08, 0.4, 0.03, 0.12, 0.03, GD, 100); });
  part('armR_hold', m => { arm(m, 0.4, T); });
  // ---- mounts
  part('horse_body', m => {
    box(m, 0, 1.2, 0, 1.2, 0.66, 0.54, HB, 100); box(m, 0.55, 1.25, 0, 0.5, 0.7, 0.5, HB, 106); box(m, -0.55, 1.2, 0, 0.5, 0.66, 0.5, HB, 96);
    box(m, 0.88, 1.52, 0, 0.34, 0.74, 0.28, HB, 100, -0.42); box(m, 1.16, 1.88, 0, 0.5, 0.26, 0.24, HB, 108, -0.1); box(m, 1.4, 1.82, 0, 0.18, 0.16, 0.2, DK, 100);
    box(m, 0.8, 1.7, 0, 0.1, 0.55, 0.06, HM, 100, -0.42); box(m, -0.95, 1.18, 0, 0.1, 0.6, 0.1, HM, 100, 0.6);
    box(m, 1.05, 2.04, 0.1, 0.06, 0.13, 0.05, HB, 90); box(m, 1.05, 2.04, -0.1, 0.06, 0.13, 0.05, HB, 90);
    box(m, 0.05, 1.56, 0, 0.7, 0.08, 0.6, T, 100); box(m, 0.05, 1.46, 0.28, 0.7, 0.34, 0.05, T, 100); box(m, 0.05, 1.46, -0.28, 0.7, 0.34, 0.05, T, 100); });
  part('horse_leg', m => { box(m, 0, 0.0, 0, 0.16, 0.9, 0.16, HB, 100); box(m, 0.02, -0.5, 0, 0.18, 0.1, 0.18, LT, 100); }, 0);
  part('camel_body', m => {
    box(m, 0, 1.45, 0, 1.3, 0.72, 0.58, HB, 128); box(m, -0.2, 1.95, 0, 0.36, 0.4, 0.4, HB, 122); box(m, 0.35, 1.85, 0, 0.3, 0.3, 0.4, HB, 122);
    box(m, 0.95, 1.9, 0, 0.3, 1.0, 0.26, HB, 128, -0.28); box(m, 1.3, 2.38, 0, 0.5, 0.24, 0.24, HB, 132); box(m, 1.52, 2.34, 0, 0.16, 0.15, 0.2, DK, 100);
    box(m, 0.05, 1.7, 0, 0.7, 0.07, 0.6, T, 100); box(m, -1.0, 1.4, 0, 0.08, 0.6, 0.08, HM, 100, 0.5); });
  part('camel_leg', m => { box(m, 0, 0.0, 0, 0.13, 1.25, 0.13, HB, 120); box(m, 0.02, -0.68, 0, 0.2, 0.12, 0.2, LT, 100); });
  part('ele_body', m => {
    box(m, 0, 2.0, 0, 2.5, 1.35, 1.25, ST, 90); box(m, 1.1, 2.2, 0, 0.9, 1.2, 1.1, ST, 94); box(m, 1.55, 2.0, 0, 0.5, 0.9, 0.6, ST, 96);
    box(m, 1.9, 1.35, 0, 0.3, 1.2, 0.3, ST, 96, 0.15); box(m, 2.0, 0.78, 0, 0.22, 0.7, 0.22, ST, 96, 0.5); box(m, 1.8, 2.0, 0.28, 0.9, 0.08, 0.08, WH, 100, -0.3); box(m, 1.8, 2.0, -0.28, 0.9, 0.08, 0.08, WH, 100, -0.3);
    box(m, 1.1, 2.55, 0.62, 0.6, 0.9, 0.08, ST, 80, 0.2); box(m, 1.1, 2.55, -0.62, 0.6, 0.9, 0.08, ST, 80, -0.2);
    box(m, 0.0, 2.75, 0, 1.5, 0.12, 1.1, T, 100); box(m, 0.0, 2.95, 0.55, 1.5, 0.4, 0.08, T, 100); box(m, 0.0, 2.95, -0.55, 1.5, 0.4, 0.08, T, 100); box(m, -0.75, 2.95, 0, 0.08, 0.4, 1.1, T, 100);
    box(m, -1.3, 1.8, 0, 0.1, 0.9, 0.1, ST, 80, 0.2); });
  part('ele_leg', m => { box(m, 0, 0.0, 0, 0.5, 1.5, 0.5, ST, 92); box(m, 0.0, -0.8, 0, 0.56, 0.12, 0.56, LT, 80); });
  part('rider_torso', m => { box(m, 0, 1.3, 0, 0.34, 0.72, 0.6, T, 100); box(m, 0, 0.98, 0, 0.37, 0.1, 0.63, LT, 100); box(m, 0.12, 0.62, 0.33, 0.3, 0.7, 0.22, DK, 100); box(m, 0.12, 0.62, -0.33, 0.3, 0.7, 0.22, DK, 100); box(m, 0.2, 0.3, 0.33, 0.3, 0.14, 0.24, LT, 100); box(m, 0.2, 0.3, -0.33, 0.3, 0.14, 0.24, LT, 100); });
  part('rider_torso_mail', m => { box(m, 0, 1.3, 0, 0.36, 0.74, 0.62, MT, 100); box(m, 0.19, 1.28, 0, 0.04, 0.6, 0.4, T, 100); box(m, 0, 0.98, 0, 0.39, 0.1, 0.65, LT, 100); box(m, 0.12, 0.62, 0.33, 0.3, 0.7, 0.22, ST, 100); box(m, 0.12, 0.62, -0.33, 0.3, 0.7, 0.22, ST, 100); box(m, 0.2, 0.3, 0.33, 0.3, 0.14, 0.24, LT, 100); box(m, 0.2, 0.3, -0.33, 0.3, 0.14, 0.24, LT, 100); });
  // ---- carts / siege / ships
  part('wheel', m => { prism(m, 0, 0, 0, 0.5, 0.12, 10, WD, 100, 'z'); prism(m, 0, 0, 0, 0.14, 0.2, 6, LT, 100, 'z'); });
  part('cart_body', m => { box(m, 0, 0.9, 0, 1.9, 0.4, 1.2, WD, 100); box(m, 0, 1.25, 0.58, 1.9, 0.3, 0.07, WD, 90); box(m, 0, 1.25, -0.58, 1.9, 0.3, 0.07, WD, 90); taper(m, 0, 1.1, 0, 1.8, 1.1, 1.6, 0.9, 0.9, LC, 100); box(m, 0, 1.6, 0, 1.5, 0.05, 0.8, T, 100); });
  part('siege_base', m => { box(m, 0, 0.75, 0, 2.6, 0.3, 1.5, WD, 100); box(m, 0, 0.58, 0, 2.2, 0.1, 1.9, WD, 80); });
  part('ram_top', m => { taper(m, 0, 0.9, 0, 2.6, 1.5, 2.4, 1.1, 1.0, WD, 100); box(m, 0, 1.0, 0, 2.7, 0.08, 1.6, T, 100); box(m, 0.5, 1.02, 0, 3.4, 0.4, 0.4, WD, 85); box(m, 2.3, 1.02, 0, 0.35, 0.5, 0.5, MT, 100); });
  part('cata_top', m => { box(m, 0, 1.2, 0.6, 1.2, 1.0, 0.1, WD, 100, 0.0); box(m, 0, 1.2, -0.6, 1.2, 1.0, 0.1, WD, 100); box(m, 0, 1.75, 0, 0.12, 0.12, 1.3, WD, 100); box(m, 0.4, 0.95, 0.0, 1.2, 0.1, 0.4, T, 100); });
  part('cata_arm', m => { box(m, 0.0, 0.0, 0, 0.14, 2.2, 0.16, WD, 110); box(m, 0.0, 1.15, 0, 0.5, 0.2, 0.5, LT, 100); });
  part('treb_top', m => { box(m, 0, 1.9, 0.9, 0.22, 2.2, 0.22, WD, 100, 0.0); box(m, 0, 1.9, -0.9, 0.22, 2.2, 0.22, WD, 100); box(m, 0, 3.0, 0, 0.2, 0.2, 2.0, WD, 100); box(m, 0.7, 1.4, 0.9, 0.2, 1.8, 0.2, WD, 90, -0.6); box(m, 0.7, 1.4, -0.9, 0.2, 1.8, 0.2, WD, 90, -0.6); box(m, -0.8, 1.4, 0.9, 0.2, 1.8, 0.2, WD, 90, 0.6); box(m, -0.8, 1.4, -0.9, 0.2, 1.8, 0.2, WD, 90, 0.6); });
  part('treb_arm', m => { box(m, 0.0, 0.2, 0, 0.16, 3.2, 0.16, WD, 110); box(m, 0.0, -1.6, 0, 0.6, 0.6, 0.5, ST, 90); box(m, 0.0, 1.8, 0, 0.3, 0.14, 0.3, LT, 100); });
  part('cannon_top', m => { prism(m, 0.2, 1.1, 0, 0.32, 2.2, 10, MT, 80, 'x', 0.24); prism(m, 1.3, 1.1, 0, 0.36, 0.14, 10, MT, 100, 'x'); box(m, -0.1, 0.9, 0.0, 1.8, 0.3, 1.0, WD, 100); });
  part('ballista_top', m => { box(m, 0.2, 1.15, 0, 1.6, 0.14, 0.14, WD, 100); box(m, 0.9, 1.15, 0, 0.16, 0.16, 1.9, WD, 100); box(m, 0.9, 1.15, 0, 0.04, 0.04, 1.8, WH, 100); box(m, 0.4, 1.3, 0, 1.0, 0.06, 0.06, MT, 100); box(m, -0.3, 0.9, 0, 0.6, 0.5, 0.5, WD, 90); });
  part('hull', m => { taper(m, 0, 0, 0, 3.4, 1.5, 3.6, 2.2, 0.9, HU, 100); box(m, 0, 0.92, 0, 3.4, 0.06, 2.0, WD, 120); box(m, 1.9, 0.5, 0, 0.9, 0.9, 0.9, HU, 96, 0.6); box(m, -1.9, 0.8, 0, 0.5, 1.2, 1.2, HU, 90); box(m, -1.7, 1.5, 0, 0.8, 0.5, 1.3, WD, 100); });
  part('mast', m => { box(m, 0, 2.2, 0, 0.14, 3.2, 0.14, WD, 100); box(m, 0.05, 3.2, 0, 0.1, 0.1, 2.2, WD, 100); box(m, 0.08, 2.4, 0, 0.04, 1.7, 2.0, LC, 100); box(m, 0.1, 2.4, 0, 0.04, 0.5, 2.0, T, 100); box(m, 0, 4.0, 0.0, 0.5, 0.3, 0.04, T, 100); });
  part('oars', m => { for (let i = -3; i <= 3; i++) { box(m, i * 0.45, 0.5, 1.5, 0.08, 0.08, 1.2, WD, 100); box(m, i * 0.45, 0.5, -1.5, 0.08, 0.08, 1.2, WD, 100); } });
  part('arrow', m => { box(m, 0, 0, 0, 0.9, 0.05, 0.05, WD, 100); box(m, 0.5, 0, 0, 0.16, 0.08, 0.08, MT, 100); box(m, -0.42, 0, 0, 0.14, 0.14, 0.02, WH, 100); box(m, -0.42, 0, 0, 0.14, 0.02, 0.14, WH, 100); });
  part('ball', m => { prism(m, 0, 0, 0, 0.3, 0.6, 8, DK, 100, 'y'); prism(m, 0, 0, 0, 0.6 * 0.5, 0.3, 8, DK, 120, 'x'); });
  part('rock', m => { prism(m, 0, 0, 0, 0.3, 0.55, 7, ST, 100); prism(m, 0, 0, 0, 0.45, 0.28, 7, ST, 110, 'x'); });
  part('bar', m => { box(m, 0, 0, 0, 1, 1, 1, 14, 100); });
  part('disc', m => { prism(m, 0, 0.05, 0, 1.0, 0.1, 14, WH, 100); });
}
// ===== NAP BEGIN
/* ================================================================
   3D MODELS
   Horses, riders, soldiers and guns, built from code (no downloads).
   Units are metres. Every model faces +X, Y is up, +Z is its right.
   sculpt() turns a list of rounded shapes into one smooth skin.
   ================================================================ */
const MDL=(()=>{
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>Math.hypot(a[0],a[1],a[2]),nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const cl=(x,a,b)=>x<a?a:x>b?b:x,sst=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);

/* ---- bone matrices: 3 rows of 4 ---- */
const I34=()=>[1,0,0,0,0,1,0,0,0,0,1,0];
const mm=(A,B)=>{const o=[];for(let r=0;r<3;r++)for(let c=0;c<4;c++)o.push(A[r*4]*B[c]+A[r*4+1]*B[4+c]+A[r*4+2]*B[8+c]+(c===3?A[r*4+3]:0));return o};
const mp=(A,p)=>[A[0]*p[0]+A[1]*p[1]+A[2]*p[2]+A[3],A[4]*p[0]+A[5]*p[1]+A[6]*p[2]+A[7],A[8]*p[0]+A[9]*p[1]+A[10]*p[2]+A[11]];
const about=(R,p,q)=>{q=q||p;const t=[R[0]*p[0]+R[1]*p[1]+R[2]*p[2],R[3]*p[0]+R[4]*p[1]+R[5]*p[2],R[6]*p[0]+R[7]*p[1]+R[8]*p[2]];return[R[0],R[1],R[2],q[0]-t[0],R[3],R[4],R[5],q[1]-t[1],R[6],R[7],R[8],q[2]-t[2]]};
const rZ=(a,p,q)=>{const c=Math.cos(a),s=Math.sin(a);return about([c,-s,0,s,c,0,0,0,1],p,q)},rX=(a,p,q)=>{const c=Math.cos(a),s=Math.sin(a);return about([1,0,0,0,c,-s,0,s,c],p,q)},rY=(a,p,q)=>{const c=Math.cos(a),s=Math.sin(a);return about([c,0,s,0,1,0,-s,0,c],p,q)};
const tr=(x,y,z)=>[1,0,0,x,0,1,0,y,0,0,1,z];
/* rotation that carries the rest segment a0-b0 onto a1-b1 */
function seg(a0,b0,a1,b1){const u=nrm(sub(b0,a0)),v=nrm(sub(b1,a1)),k=cross(u,v),c=dot(u,v);if(c<-.9999)return rX(Math.PI,a0,a1);const f=1/(1+c),[x,y,z]=k;
 return about([1-f*(y*y+z*z),-z+f*x*y,y+f*x*z,z+f*x*y,1-f*(x*x+z*z),-x+f*y*z,-y+f*x*z,x+f*y*z,1-f*(x*x+y*y)],a0,a1)}
/* two-bone reach: where the elbow or knee goes */
function ik(s,t,l1,l2,pole){let d=sub(t,s),L=len(d);const mx=(l1+l2)*.999;if(L>mx){d=mul(d,mx/L);L=mx;t=add(s,d)}const u=nrm(d),a=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-a*a));let p=sub(pole,mul(u,dot(pole,u)));p=nrm(p);return[add(add(s,mul(u,a)),mul(p,h)),t]}

/* ---- mesh container ---- */
/* vertex: position, normal, colour rgb + gloss, two bones + weight, colour slot, shade */
const mesh=()=>({p:[],n:[],c:[],b:[],a:[],i:[]});
function vert(m,p,n,c,b,ao){m.p.push(p[0],p[1],p[2]);m.n.push(n[0],n[1],n[2]);m.c.push(c[0],c[1],c[2],c[4]===undefined?.15:c[4]);m.b.push(b[0],b[1],b[2],c[3]||0);m.a.push(ao===undefined?1:ao);return m.p.length/3-1}
const B=b=>typeof b==='number'?()=>[b,b,1]:b;

/* ---- distance fields ---- */
function pd(q,x,y,z){
 if(q.c){const X=x-q.c[0],Y=y-q.c[1],Z=z-q.c[2],r=q.r;let px=X,py=Y;if(q.t){const c=Math.cos(q.t),s=Math.sin(q.t);px=X*c+Y*s;py=-X*s+Y*c}const a=px/r[0],b=py/r[1],c=Z/r[2],k0=Math.sqrt(a*a+b*b+c*c),a2=a/r[0],b2=b/r[1],c2=c/r[2],k1=Math.sqrt(a2*a2+b2*b2+c2*c2);return k1<1e-6?-Math.min(r[0],r[1],r[2]):k0*(k0-1)/k1}
 const a=q.a,b=q.b,bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],t=cl((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz||1),0,1),sz=q.sz||1,sx=q.sx||1;
 const dx=(px-bx*t)/sx,dy=py-by*t,dz=(pz-bz*t)/sz;return(Math.sqrt(dx*dx+dy*dy+dz*dz)-(q.r[0]+(q.r[1]-q.r[0])*t))*Math.min(1,sz,sx)}
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const field=P=>(x,y,z)=>{let f=9;for(const q of P)f=smin(f,pd(q,x,y,z),q.k||.05);return f};
const grad=(f,p,e)=>nrm([f(p[0]+e,p[1],p[2])-f(p[0]-e,p[1],p[2]),f(p[0],p[1]+e,p[2])-f(p[0],p[1]-e,p[2]),f(p[0],p[1],p[2]+e)-f(p[0],p[1],p[2]-e)]);
function boneOf(P,soft){return(x,y,z)=>{const d={};let mn=9;for(const q of P){const v=pd(q,x,y,z);if(d[q.b0]===undefined||v<d[q.b0])d[q.b0]=v;if(v<mn)mn=v}let a=0,b=0,wa=0,wb=0;for(const k in d){const w=Math.exp(-(d[k]-mn)/soft);if(w>wa){b=a;wb=wa;a=+k;wa=w}else if(w>wb){b=+k;wb=w}}return[a,b,wa/(wa+wb)]}}

/* smooth skin over the shapes (surface nets) */
function sculpt(m,P0,cell,colf,o={}){
 const P=P0.map(q=>q.c?{...q,r:q.r.map(v=>Math.max(v,cell*.62))}:{...q,r:q.r.map(v=>Math.max(v,cell*.62/Math.min(1,(q.sz||1)*1.25)))});
 let lo=[9,9,9],hi=[-9,-9,-9];const bx=P.map(q=>{const e=(q.k||.05)+cell*2;let a,b;if(q.c){const r=Math.max(...q.r);a=q.c.map(v=>v-r-e);b=q.c.map(v=>v+r+e)}else{const r=Math.max(q.r[0],q.r[1])*Math.max(1,q.sz||1,q.sx||1)+e;a=q.a.map((v,i)=>Math.min(v,q.b[i])-r);b=q.a.map((v,i)=>Math.max(v,q.b[i])+r)}for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],a[i]);hi[i]=Math.max(hi[i],b[i])}return[a,b]});
 const nx=Math.ceil((hi[0]-lo[0])/cell)+1,ny=Math.ceil((hi[1]-lo[1])/cell)+1,nz=Math.ceil((hi[2]-lo[2])/cell)+1,F=new Float32Array(nx*ny*nz).fill(1),X=nx,Y=nx*ny;
 P.forEach((q,n)=>{const[a,b]=bx[n],i0=a.map((v,i)=>Math.max(0,Math.floor((v-lo[i])/cell))),i1=[nx,ny,nz].map((v,i)=>Math.min(v-1,Math.ceil((b[i]-lo[i])/cell)));const k=q.k||.05;
  for(let z=i0[2];z<=i1[2];z++)for(let y=i0[1];y<=i1[1];y++)for(let x=i0[0];x<=i1[0];x++){const i=x+y*X+z*Y;F[i]=smin(F[i],pd(q,lo[0]+x*cell,lo[1]+y*cell,lo[2]+z*cell),k)}});
 if(o.y0!==undefined)for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const i=x+y*X+z*Y;F[i]=Math.max(F[i],o.y0-(lo[1]+y*cell))}
 const id=new Int32Array(F.length).fill(-1),f=field(P),bw=boneOf(P,o.soft||.035),C=[0,1,X,X+1,Y,Y+1,Y+X,Y+X+1],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){const i=x+y*X+z*Y;let s=0;for(let k=0;k<8;k++)if(F[i+C[k]]<0)s|=1<<k;if(!s||s===255)continue;
  let px=0,py=0,pz=0,c=0;for(const[u,v]of E){const a=F[i+C[u]],b=F[i+C[v]];if((a<0)===(b<0))continue;const t=a/(a-b);px+=(u&1)+((v&1)-(u&1))*t;py+=(u>>1&1)+((v>>1&1)-(u>>1&1))*t;pz+=(u>>2&1)+((v>>2&1)-(u>>2&1))*t;c++}
  const p=[lo[0]+(x+px/c)*cell,lo[1]+(y+py/c)*cell,lo[2]+(z+pz/c)*cell],n=o.y0!==undefined&&p[1]<o.y0+cell*.4?[0,-1,0]:grad(f,p,Math.min(.012,cell*.4));
  let bi=0,bd=9;P.forEach((q,k)=>{const d=pd(q,p[0],p[1],p[2]);if(d<bd){bd=d;bi=k}});
  const ao=cl(.35+.65*(f(p[0]+n[0]*.1,p[1]+n[1]*.1,p[2]+n[2]*.1)/.1),.25,1);
  id[i]=vert(m,p,n,colf(p,P[bi],n),bw(p[0],p[1],p[2]),ao)}
 const quad=(a,b,c,d)=>{if(a<0||b<0||c<0||d<0)return;const g=k=>[m.p[k*3],m.p[k*3+1],m.p[k*3+2]],N=k=>[m.n[k*3],m.n[k*3+1],m.n[k*3+2]],fn=cross(sub(g(b),g(a)),sub(g(c),g(a)));if(dot(fn,add(N(a),N(c)))<0)m.i.push(a,c,b,a,d,c);else m.i.push(a,b,c,a,c,d)};
 for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){const i=x+y*X+z*Y,s=F[i]<0;if(s!==F[i+1]<0)quad(id[i],id[i-X],id[i-X-Y],id[i-Y]);if(s!==F[i+X]<0)quad(id[i],id[i-Y],id[i-1-Y],id[i-1]);if(s!==F[i+Y]<0)quad(id[i],id[i-1],id[i-1-X],id[i-X])}
 return m}

/* ---- hard shapes ---- */
function tube(m,pts,rad,sg,c,b,o={}){b=B(b);const R=i=>Array.isArray(rad)?rad[i]:rad;let N=null;const rings=[];
 pts.forEach((p,i)=>{const d=nrm(sub(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)]));if(!N){N=Math.abs(d[1])<.9?[0,1,0]:[1,0,0];if(o.up)N=o.up}N=nrm(sub(N,mul(d,dot(N,d))));const T=cross(d,N),ring=[];
  for(let k=0;k<sg;k++){const a=k/sg*6.2832,ca=Math.cos(a),sa=Math.sin(a),fl=o.flat||1,n=nrm(add(mul(N,ca/fl),mul(T,sa))),q=add(p,add(mul(N,ca*R(i)*fl),mul(T,sa*R(i))));ring.push(vert(m,q,n,typeof c==='function'?c(i/(pts.length-1),k):c,b(q[0],q[1],q[2])))}rings.push(ring);
  if((i===0||i===pts.length-1)&&!o.open){const n=mul(d,i?1:-1),cc=typeof c==='function'?c(i?1:0,0):c,m0=vert(m,p,n,cc,b(...p)),rg=ring.map((v,k)=>{const q=[m.p[v*3],m.p[v*3+1],m.p[v*3+2]];return vert(m,q,n,cc,b(...q))});for(let k=0;k<sg;k++){const e=rg[k],f=rg[(k+1)%sg];i?m.i.push(m0,e,f):m.i.push(m0,f,e)}}});
 for(let i=0;i<rings.length-1;i++)for(let k=0;k<sg;k++){const a=rings[i][k],e=rings[i][(k+1)%sg],f=rings[i+1][k],g=rings[i+1][(k+1)%sg];m.i.push(a,e,g,a,g,f)}return m}
/* spin a profile [[along,radius],...] round an axis; repeat a point for a hard edge */
function lathe(m,o,ax,pf,sg,c,b){b=B(b);ax=nrm(ax);const N=Math.abs(ax[1])<.9?nrm(cross(ax,[0,1,0])):nrm(cross(ax,[1,0,0])),T=cross(ax,N),rows=[];
 for(let i=0;i<pf.length;i++){const same=(u,v)=>u&&v&&u[0]===v[0]&&u[1]===v[1];let A=pf[i-1],Z=pf[i+1];if(!A||same(A,pf[i]))A=pf[i];if(!Z||same(Z,pf[i]))Z=pf[i];const dx=Z[0]-A[0],dr=Z[1]-A[1],l=Math.hypot(dx,dr)||1,nr=dx/l,na=-dr/l,row=[];
  for(let k=0;k<=sg;k++){const a=k/sg*6.2832,r=add(mul(N,Math.cos(a)),mul(T,Math.sin(a))),p=add(add(o,mul(ax,pf[i][0])),mul(r,pf[i][1]));row.push(vert(m,p,nrm(add(mul(r,nr),mul(ax,na))),typeof c==='function'?c(i,k):c,b(...p),pf[i][2]))}rows.push(row)}
 for(let i=0;i<rows.length-1;i++)for(let k=0;k<sg;k++){const a=rows[i][k],e=rows[i][k+1],f=rows[i+1][k],g=rows[i+1][k+1];m.i.push(a,g,e,a,f,g)}return m}
/* bevelled box from centre, half sizes and three axes */
function box(m,o,h,c,b,ax){b=B(b);const[A,U,W]=ax||[[1,0,0],[0,1,0],[0,0,1]],D=[A,U,W];for(let f=0;f<6;f++){const k=f>>1,s=f&1?1:-1,u=(k+1)%3,w=(k+2)%3,n=mul(D[k],s),e=[];const be=Math.min(.012,Math.min(...h)*.35);for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const q=add(o,add(mul(D[k],s*h[k]),add(mul(D[u],x*(h[u]-be)),mul(D[w],y*(h[w]-be)))));e.push(vert(m,q,nrm(add(n,add(mul(D[u],x*.25),mul(D[w],y*.25)))),c,b(...q)))}s>0?m.i.push(e[0],e[1],e[2],e[0],e[2],e[3]):m.i.push(e[0],e[2],e[1],e[0],e[3],e[2])}return m}
/* flat outline in XY given thickness in Z */
function slab(m,poly,z0,z1,c,b){b=B(b);const n=poly.length,zz=(t,z)=>typeof z==='function'?z(t):z;let ar=0;poly.forEach((p,i)=>{const q=poly[(i+1)%n];ar+=p[0]*q[1]-q[0]*p[1]});if(ar<0)poly=[...poly].reverse();
 const tri=earcut(poly);for(const s of[0,1]){const v=poly.map(p=>{const q=[p[0],p[1],zz(p[0],s?z1:z0)];return vert(m,q,[0,0,s?1:-1],c,b(...q))});for(const[a,e,f]of tri)s?m.i.push(v[a],v[e],v[f]):m.i.push(v[a],v[f],v[e])}
 for(let i=0;i<n;i++){const p=poly[i],q=poly[(i+1)%n],nn=nrm([q[1]-p[1],p[0]-q[0],0]),a=[p,q].flatMap(r=>[[r[0],r[1],zz(r[0],z0)],[r[0],r[1],zz(r[0],z1)]]).map(r=>vert(m,r,nn,c,b(...r)));m.i.push(a[0],a[2],a[3],a[0],a[3],a[1])}return m}
function earcut(P){const id=P.map((_,i)=>i),o=[],cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let g=0;while(id.length>3&&g++<400){for(let i=0;i<id.length;i++){const n=id.length,a=id[(i+n-1)%n],b=id[i],c=id[(i+1)%n];if(cr(P[a],P[b],P[c])<=1e-9)continue;if(id.some(k=>k!==a&&k!==b&&k!==c&&cr(P[a],P[b],P[k])>=0&&cr(P[b],P[c],P[k])>=0&&cr(P[c],P[a],P[k])>=0))continue;o.push([a,b,c]);id.splice(i,1);break}}o.push([...id]);return o}
/* a strap that hugs the skin: points are pulled onto the surface */
function strap(m,f,bw,pts,w,c,off,o={}){const Q=[];const n=o.n||Math.max(6,pts.length*4);for(let i=0;i<=n;i++){const t=i/n*(pts.length-1),k=Math.min(pts.length-2,Math.floor(t));Q.push(mix(pts[k],pts[k+1],t-k))}
 const S=Q.map(p=>{for(let k=0;k<6;k++){const d=f(...p)-off,g=grad(f,p,.01);p=sub(p,mul(g,d))}return p}),L=[];
 S.forEach((p,i)=>{const d=nrm(sub(S[Math.min(i+1,S.length-1)],S[Math.max(i-1,0)])),g=grad(f,p,.012),s=nrm(cross(d,g)),b=bw(...p);L.push([-1,1].map(e=>{const q=add(p,mul(s,e*w/2));return[vert(m,q,nrm(add(g,mul(s,e*.35))),c,b),vert(m,sub(q,mul(g,off*1.5)),mul(s,e),c,b)]}))});
 for(let i=0;i<L.length-1;i++){const[a,b]=L[i],[e,g]=L[i+1];m.i.push(a[0],b[0],g[0],a[0],g[0],e[0],a[0],e[0],e[1],a[0],e[1],a[1],b[0],b[1],g[1],b[0],g[1],g[0])}return m}

/* ================= HORSE ================= */
/* bones: 0 body 1 neck 2 head | legs 4 each from 3: FL FR HL HR | 19 20 tail | 21 torso 22 rider head 23 24 right arm 25 26 left arm 27 weapon */
const HN=28,LEG=[3,7,11,15],LZ=[-.155,.155,-.15,.15];
const FJ=[[.50,1.24],[.40,.90],[.425,.50],[.42,.175]],HJ=[[-.50,1.22],[-.34,.92],[-.69,.565],[-.655,.175]];
const COAT=[0,0,0,3,.36],PT=[0,0,0,4,.3];
function horsePrims(){
 const P=[],e=(c,r,b0,k,t)=>P.push({c,r,b0,k,t}),n=(a,b,r,b0,k,sz,g)=>P.push({a,b,r,b0,k,sz,g});
 e([.14,1.155,0],[.52,.305,.250],0,.1);e([-.16,1.185,0],[.44,.262,.248],0,.1);e([.45,1.18,0],[.23,.285,.195],0,.12);e([-.50,1.23,0],[.32,.245,.215],0,.12);
 n([.50,1.415,0],[.16,1.375,0],[.095,.085],0,.14,.7);n([.20,1.36,0],[-.42,1.375,0],[.09,.095],0,.12,1.0);n([-.40,1.40,0],[-.68,1.36,0],[.085,.085],0,.12,1.1);
 e([.655,1.125,-.08],[.115,.135,.09],0,.07);e([.655,1.125,.08],[.115,.135,.09],0,.07);
 for(const s of[-1,1]){e([-.56,1.27,s*.125],[.22,.16,.105],0,.08);n([-.70,1.20,s*.12],[-.62,.86,s*.13],[.125,.075],0,.10,.72)}
 n([.52,1.25,0],[.76,1.52,0],[.245,.165],1,.14,.60);n([.76,1.52,0],[.94,1.755,0],[.165,.108],1,.09,.66);n([.46,1.43,0],[.80,1.70,0],[.085,.075],1,.12,.55);n([.80,1.70,0],[.94,1.83,0],[.07,.05],1,.09,.6);n([.92,1.735,0],[1.0,1.80,0],[.105,.09],2,.07,.7);
 n([1.0,1.80,0],[1.10,1.70,0],[.088,.10],2,.06,.72);e([1.085,1.675,0],[.115,.095,.062],2,.05,-.75);n([1.06,1.80,0],[1.31,1.455,0],[.083,.052],2,.05,.80);n([1.30,1.465,0],[1.355,1.40,0],[.056,.052],2,.045,.92);e([1.325,1.375,0],[.042,.028,.036],2,.03);
 for(const s of[-1,1]){n([1.09,1.79,s*.045],[1.17,1.68,s*.045],[.030,.022],2,.035);n([.985,1.865,s*.045],[1.0,1.985,s*.06],[.032,.007],2,.025,.6,'ear');e([1.352,1.425,s*.036],[.02,.024,.014],2,.02)}
 for(let l=0;l<4;l++){const z=LZ[l],s=z<0?-1:1,b=LEG[l];if(l<2){const J=FJ;
   e([.52,1.15,z*.97],[.125,.235,.085],b,.055,.38);n([.50,1.10,z],[.405,.92,z],[.125,.09],b,.1,.72);
   n([.405,.90,z],[.42,.66,z],[.082,.056],b+1,.05,.82);n([.42,.66,z],[.425,.50,z],[.054,.045],b+1,.03,.9);
   e([.43,.50,z],[.05,.058,.047],b+2,.03);n([.425,.46,z],[.42,.21,z],[.037,.032],b+2,.03,.82);n([.398,.44,z],[.392,.22,z],[.016,.018],b+2,.02);
   e([.418,.178,z],[.045,.042,.038],b+3,.025);n([.42,.17,z],[.465,.085,z],[.034,.037],b+3,.025);n([.463,.085,z],[.487,.028,z],[.046,.062],b+3,.012,.92,'hoof')
  }else{
   e([-.50,1.12,z*1.0],[.185,.24,.10],b,.075,.4);n([-.50,1.12,z],[-.37,.94,z],[.17,.12],b,.09,.64);
   n([-.39,.93,z],[-.57,.70,z],[.125,.072],b+1,.07,.70);n([-.55,.90,z],[-.63,.70,z],[.075,.045],b+1,.08,.8);n([-.56,.69,z],[-.68,.575,z],[.062,.046],b+1,.04,.8);n([-.62,.76,z],[-.735,.60,z],[.028,.024],b+1,.03);
   e([-.695,.56,z],[.052,.062,.044],b+2,.03);n([-.69,.52,z],[-.657,.21,z],[.043,.034],b+2,.03,.82);n([-.722,.50,z],[-.686,.22,z],[.017,.019],b+2,.02);
   e([-.655,.178,z],[.046,.043,.039],b+3,.025);n([-.65,.17,z],[-.607,.085,z],[.035,.037],b+3,.025);n([-.609,.085,z],[-.585,.028,z],[.045,.060],b+3,.012,.92,'hoof')}}
 return P}
function horseCol(p,q,n){const[x,y,z]=p;if(q.g==='hoof'&&y<.078)return[.10,.085,.07,0,.35];
 const nose=x>1.0?sst(1.50,1.40,y+(x-1.33)*.3):0,sock=y<.62&&x<.9?sst(.62,.40,y):0;
 if(x>1.05&&y<1.445&&Math.abs(z)>.03&&Math.abs(x-1.362)<.018&&Math.abs(y-1.428)<.014)return[.03,.02,.02,0,.2];
 if(nose>.5||sock>.5)return PT;if(q.g==='ear'&&y>1.95)return PT;
 return COAT}
function blaze(q){const m=mesh(),P=horsePrims(),f=field(P);const y0=[1.14,1.79],y1=[1.375,1.455],n=q>1?12:5,L=[];for(let i=0;i<=n;i++){const t=i/n,w=(.012+.018*Math.sin(Math.min(1,t*2.2)*1.57))*(t>.85?(1-t)*5+.25:1)*(1+.18*Math.sin(t*17)),r=[];for(let k=-2;k<=2;k++){let p=[y0[0]+(y1[0]-y0[0])*t+.06,y0[1]+(y1[1]-y0[1])*t+.05,k/2*w];for(let j=0;j<6;j++){const g=grad(f,p,.01),d=f(...p)-.0022;p=sub(p,mul([g[0],g[1],0],d))}r.push(vert(m,p,grad(f,p,.012),[.90,.87,.82,0,.25],[2,2,1]))}L.push(r)}for(let i=0;i<n;i++)for(let k=0;k<4;k++)m.i.push(L[i][k],L[i][k+1],L[i+1][k+1],L[i][k],L[i+1][k+1],L[i+1][k]);return m}
/* hanging locks for mane and tail */
function hair(m,q){const locks=q>1?40:q?18:9;
 for(let i=0;i<locks;i++){const t=i/(locks-1),a=t<.5?mix([.44,1.495,0],[.78,1.745,0],t*2):mix([.78,1.745,0],[.995,1.905,0],t*2-1),bl=t>.88?2:1,h=Math.sin(i*7.3)*.5+.5,L=.14+.13*Math.sin(t*2.9+.15)+h*.05,s=1,dn=[-.05-.05*t,-L,s*(.075+.02*h)];
  const w=q>1?.024:q?.045:.08,p1=add(a,[.0,.012,s*.055]),p2=add(add(a,mul(dn,.6)),[0,0,s*.075]),p3=add(add(a,dn),[0,-.03,s*.055]);tube(m,[a,p1,p2,p3],[w*.6,w,w*.85,.004],q>1?5:4,[.0,.0,.0,4,.35],(x,y)=>[bl,0,1],{flat:.42,up:[0,0,1]})}
 if(q)for(let i=0;i<4;i++){const z=(i-1.5)*.02;tube(m,[[1.005,1.90,z],[1.07,1.875,z*1.2],[1.125,1.78,z*1.5],[1.14,1.70,z*1.3]],[.018,.02,.014,.003],4,PT,2,{flat:.5})}
 const tl=q>1?17:q?8:4;for(let i=0;i<tl;i++){const a=i/tl*6.283,h=Math.sin(i*5.1)*.5+.5,r=.018+.035*(i%3)/2,o=[Math.cos(a)*r*.7,0,Math.sin(a)*r],k=q>1?1:1.6;
  const pts=[[-.76,1.40,0],[-.86,1.36,0],[-.94,1.18,0],[-.975,.90,0],[-.965,.66,0],[-.93,.50-h*.12,0]].map((p,j)=>add(p,mul(o,[.3,.7,1.2,1.6,1.7,1.4][j])));
  tube(m,pts,[.022,.028*k,.03*k,.03*k,.022*k,.003],q>1?5:4,PT,(x,y)=>y>1.30?[0,19,cl((y-1.30)/.12,0,1)]:y>.95?[19,20,cl((y-.85)/.3,0,1)]:[20,20,1],{flat:.6})}}
const LTH=[.16,.10,.06,0,.3],BLK=[.07,.06,.055,0,.35],BRASS=[.66,.50,.20,0,.88],STEEL=[.72,.74,.77,0,.95],WHT=[.58,.55,.48,0,.08],SKIN=[.80,.60,.47,0,.2];
function tack(m,P,q){const f=field(P),bw=boneOf(P,.035);
 for(const s of[-1,1]){lathe(m,[1.105,1.775,s*.052],[.25,.1,s],[[-.012,.0],[-.008,.014],[.004,.016],[.010,.010],[.012,0]],8,[.05,.03,.02,0,1],2)}
 if(!q)return;
 for(const s of[-1,1]){strap(m,f,bw,[[1.02,1.88,s*.06],[1.07,1.75,s*.09],[1.16,1.62,s*.08],[1.27,1.46,s*.07]],.022,LTH,.006);strap(m,f,bw,[[1.02,1.86,s*.06],[1.0,1.74,s*.09],[1.02,1.66,s*.06],[1.03,1.62,0]],.016,LTH,.006);
  if(q>1)lathe(m,[1.275,1.455,s*.058],[0,0,s],[[-.006,.016],[0,.021],[.006,.016]],10,BRASS,2)}
 const loop=(cx,cy,tilt,r,w,c)=>{const pts=[];for(let k=0;k<=14;k++){const a=k/14*6.2832;pts.push([cx+Math.cos(a)*r*Math.sin(tilt),cy+Math.cos(a)*r*Math.cos(tilt),Math.sin(a)*r])}strap(m,f,bw,pts,w,c,.007,{n:28})};
 loop(1.215,1.585,.85,.09,.022,LTH);strap(m,f,bw,[[1.05,1.84,-.07],[1.09,1.86,0],[1.05,1.84,.07]],.022,LTH,.007);
 strap(m,f,bw,[[.16,1.36,-.2],[.62,1.24,-.2],[.78,1.12,0],[.62,1.24,.2],[.16,1.36,.2]],.034,LTH,.010,{n:26});
 for(const s of[-1,1])strap(m,f,bw,[[.12,1.2,s*.3],[.12,.95,s*.25],[.12,.80,s*.05]],.075,[.55,.48,.36,0,.1],.012);
 if(q>1)lathe(m,[.765,1.125,0],[1,0,0],[[-.01,.03],[.012,.026],[.02,0]],12,BRASS,0)}
function shabraque(m,P,q){const f=field(P),nx=q>1?18:10,na=q>1?22:12,off=.022;
 const lim=x=>x<-.42?1.72-.5*sst(-.42,-.72,x)*0:1.62+.12*sst(-.1,-.42,x),pt=(x,a,o)=>{const L=lim(x),th=a*L,d=[0,Math.cos(th),Math.sin(th)],c=[x,1.14,0];let t=.62;for(let k=0;k<26;k++){const v=f(c[0],c[1]+d[1]*t,d[2]*t)-o;t-=v*.85;if(Math.abs(v)<.001)break}return[c[0]-(Math.abs(a)>.75&&x<-.3?(Math.abs(a)-.75)*.55:0),c[1]+d[1]*t,d[2]*t]};
 const x0=-.60,x1=.33,g=[];for(let i=0;i<=nx;i++){const r=[];for(let k=0;k<=na;k++)r.push(pt(x0+(x1-x0)*i/nx,k/na*2-1,off));g.push(r)}
 const grid=(G,c,edge)=>{const id=G.map((r,i)=>r.map((p,k)=>{const a=G[Math.min(i+1,G.length-1)][k],b=G[Math.max(i-1,0)][k],e=r[Math.min(k+1,r.length-1)],h=r[Math.max(k-1,0)],n=nrm(cross(sub(e,h),sub(a,b)));return vert(m,p,n,c,[0,0,1],1)}));for(let i=0;i<G.length-1;i++)for(let k=0;k<G[0].length-1;k++)m.i.push(id[i][k],id[i+1][k+1],id[i+1][k],id[i][k],id[i][k+1],id[i+1][k+1])};
 grid(g,[0,0,0,1,.08]);
 const rim=(fn,n,w)=>{const G=[[],[]];for(let i=0;i<=n;i++){const[A,C]=fn(i/n,w);G[0].push(A);G[1].push(C)}grid(G,[0,0,0,2,.12]);grid([G[1],G[0]],[0,0,0,2,.12])};
 const X=t=>x0+(x1-x0)*t;for(const s of[-1,1])rim((t,w)=>[pt(X(t),s*.97,off+.006),pt(X(t),s*.86,off+.006)],nx*1.5|0);
 rim(t=>[pt(x0+.012,t*1.94-.97,off+.006),pt(x0+.055,t*1.94-.97,off+.006)],na);rim(t=>[pt(x1-.012,t*1.94-.97,off+.006),pt(x1-.05,t*1.94-.97,off+.006)],na);
 /* saddle, holsters, rolled cloak, stirrups */
 sculpt(m,[{a:[-.20,1.485,0],b:[.16,1.475,0],r:[.085,.075],k:.05,sz:1.7,b0:0},{a:[-.27,1.545,-.07],b:[-.27,1.545,.07],r:[.045,.045],k:.06,b0:0},{a:[.20,1.55,-.03],b:[.20,1.55,.03],r:[.042,.042],k:.06,b0:0}],q>1?.028:.05,()=>LTH);
 tube(m,[[-.40,1.565,-.30],[-.40,1.60,-.1],[-.40,1.60,.1],[-.40,1.565,.30]],.075,q>1?12:7,[0,0,0,1,.05],0);if(q>1)for(const s of[-1,1]){tube(m,[[-.40,1.59,s*.17],[-.40,1.59,s*.195]],.079,12,WHT,0);lathe(m,[-.40,1.565,s*.302],[0,0,s],[[-.004,.066],[.004,.066],[.004,.066],[.004,.04]],12,[0,0,0,2,.05],0);
   tube(m,[[.27,1.50,s*.15],[.33,1.30,s*.265],[.35,1.16,s*.285]],[.055,.048,.03],9,LTH,0);tube(m,[[.05,1.40,s*.27],[.13,.96,s*.335]],.008,5,LTH,0);tube(m,[[.13,.96,s*.335],[.17,.86,s*.36],[.17,.80,s*.36],[.10,.80,s*.35],[.10,.86,s*.345],[.13,.96,s*.335]],.007,5,STEEL,0)}}

/* ================= PEOPLE ================= */
/* one body builder for foot soldiers and riders; J holds joint positions, K bone numbers */
function figure(J,K,o={}){const P=[],n=(a,b,r,b0,g,k,sz)=>P.push({a,b,r,b0,g,k:k||.03,sz}),e=(c,r,b0,g,k)=>P.push({c,r,b0,g,k:k||.03});
 const pv=J.pel,ch=J.ch;
 e(add(pv,[0,.02,0]),[.115,.11,.155],K.pel,'coat',.05);n(add(pv,[.0,.10,0]),add(ch,[.0,-.02,0]),[.110,.130],K.ch,'coat',.05,1.22);e(add(ch,[o.hem?.004:.02,.04,0]),[o.hem?.118:.125,.15,.175],K.ch,'coat',.06);n([J.sh[0][0],J.sh[0][1]-.005,-.14],[J.sh[0][0],J.sh[0][1]-.005,.14],[.068,.068],K.ch,'coat',.05);
 n(add(J.hd,[-.02,-.17,0]),add(J.hd,[-.01,-.09,0]),[.066,.055],K.ch,'collar',.012);
 e(add(J.hd,[-.012,.02,0]),[.098,.108,.08],K.hd,'skin',.02);n(add(J.hd,[.02,-.01,0]),add(J.hd,[.052,-.075,0]),[.064,.040],K.hd,'skin',.03);n(add(J.hd,[.082,.005,0]),add(J.hd,[.108,-.028,0]),[.012,.017],K.hd,'skin',.02);for(const s of[-1,1])e(add(J.hd,[-.005,-.005,s*.080]),[.02,.03,.012],K.hd,'skin',.012);
 for(let s=0;s<2;s++){const S=J.sh[s],E=J.el[s],H=J.ha[s],b=s?K.aR:K.aL;n(S,E,[.060,.049],b,'coat',.035);const w=mix(E,H,.72);n(E,w,[.048,.038],b+1,'coat',.02);n(mix(E,H,.66),mix(E,H,.90),[.050,.046],b+1,'cuff',.008);e(add(H,mul(nrm(sub(H,E)),.015)),[.042,.045,.034],b+1,'skin',.015)}
 for(let s=0;s<2;s++){const A=J.hip[s],k=J.kn[s],a=J.an[s],b=K.lg[s];n(A,k,[.088,.062],b,'leg',.045);n(k,mix(k,a,.35),[.060,.057],b+(K.lg1||0),'leg',.03);n(mix(k,a,.30),a,[.057,.043],b+(K.lg1||0),'boot',.014);const F=add(a,J.ft||[.13,-.055,s?.02:-.02]);n(add(a,[-.02,-.045,0]),F,[.044,.036],b+(K.lg1||0),'boot',.03)}
 if(o.tails)for(const s of[-1,1])n(add(pv,[-.085,-.02,s*.075]),add(pv,[-.13,-.32,s*.06]),[.06,.035],K.pel,'tail',.03,.95);
 return P}
const figCol=(J,o)=>(p,q,n)=>{let G=q.g;if(o.hem&&(G==='leg'||(G==='coat'&&q.b0===0))){const cut=J.pel[1]-.045-.13*sst(-.01,-.09,p[0]);G=p[1]>cut?'coat':'leg'}switch(G){case'coat':{const f=p[0]-J.ch[0];if(o.cuir&&p[1]>J.pel[1]+.10&&Math.abs(p[2])<.185&&p[1]<J.sh[0][1]+.03)return[.74,.76,.79,0,1];if(f>.055&&Math.abs(p[2])<.085-.03*(J.ch[1]+.12-p[1])&&p[1]>J.pel[1]+.10&&p[1]<J.ch[1]+.15&&o.lapel)return[0,0,0,2,.1];return[0,0,0,1,.08]}
 case'collar':case'cuff':return[0,0,0,2,.1];case'tail':return n[0]<0||Math.abs(p[2])>.10?[0,0,0,1,.08]:[0,0,0,2,.08];case'leg':return o.leg||[.52,.49,.42,0,.05];case'boot':return o.boot||BLK;
 default:{const y=p[1]-J.hd[1],x=p[0]-J.hd[0];if(x>.055&&y<-.032&&y>-.046&&Math.abs(p[2])<.045)return[.20,.12,.08,0,.1];if(x>.05&&y>.012&&y<.034&&Math.abs(Math.abs(p[2])-.035)<.014)return[.10,.07,.05,0,.6];if((x<-.03||(x<.02&&Math.abs(p[2])>.06&&y<.0&&y>-.06))&&y>-.09&&p[1]>J.sh[0][1]+.06)return[.20,.13,.08,0,.2];return SKIN}}};
/* hats: h is the head centre */
function hat(m,k,h,b,q){const c=add(h,[-.012,.055,0]),s=q>1?18:q?10:6;
 const plume=(x,y,L,r)=>{const p=add(h,[x,y,0]);tube(m,[p,add(p,[-.005,L*.35,0]),add(p,[-.02,L*.75,0]),add(p,[-.05,L,0])],[r*.45,r,r*.95,r*.25],q>1?8:5,[0,0,0,3,.05],b)};
 if(k==='shako'){lathe(m,c,[-.03,1,0],[[-.01,.098],[.03,.101],[.03,.101],[.20,.118],[.20,.118],[.215,.120],[.225,.115],[.225,.115],[.214,0]],s,(i)=>i>3?[.16,.13,.10,0,.3]:BLK,b);
  tube(m,[add(c,[.06,-.005,-.085]),add(c,[.145,-.028,-.045]),add(c,[.158,-.032,0]),add(c,[.145,-.028,.045]),add(c,[.06,-.005,.085])],[.02,.028,.03,.028,.02],5,[.05,.045,.04,0,.6],b,{flat:.25});
  if(q){lathe(m,add(c,[.098,.10,0]),[1,.1,0],[[0,.045],[.010,.042],[.014,.02],[.016,0]],q>1?12:6,BRASS,b);plume(.085,.265,.20,.026);if(q>1){tube(m,[add(c,[.03,.012,-.098]),add(c,[.09,.03,-.05]),add(c,[.10,.03,.05]),add(c,[.03,.012,.098])],.007,5,BRASS,b);tube(m,[add(c,[.11,.17,-.03]),add(c,[.10,.10,-.085]),add(c,[.02,.16,-.115]),add(c,[-.09,.19,-.06])],.009,5,WHT,b)}}}
 else if(k==='bear'){sculpt(m,[{c:add(h,[-.01,.17,0]),r:[.135,.175,.125],b0:b,k:.03},{c:add(h,[-.02,.08,0]),r:[.125,.09,.115],b0:b,k:.05}],q>1?.028:.05,(p)=>[.07+.03*Math.sin(p[1]*160+p[2]*90),.055+.02*Math.sin(p[1]*160),.045,0,.12]);if(q){lathe(m,add(h,[.118,.12,0]),[1,.15,0],[[0,.05],[.012,.045],[.018,0]],8,BRASS,b);plume(.02,.28,.26,.03)}}
 else if(k==='bicorne'){sculpt(m,[{a:add(h,[.0,.10,-.17]),b:add(h,[.0,.17,0]),r:[.02,.07],b0:b,k:.05,sx:1.2},{a:add(h,[.0,.10,.17]),b:add(h,[.0,.17,0]),r:[.02,.07],b0:b,k:.05,sx:1.2},{c:add(h,[-.01,.10,0]),r:[.105,.07,.095],b0:b,k:.05}],q>1?.022:.045,(p)=>p[1]>h[1]+.215?[.80,.62,.24,0,.6]:BLK)}
 else if(k==='tricorn'){sculpt(m,[{c:add(h,[-.01,.10,0]),r:[.098,.06,.092],b0:b,k:.04},{a:add(h,[.17,.13,0]),b:add(h,[-.09,.13,-.16]),r:[.02,.02],b0:b,k:.04},{a:add(h,[-.09,.13,-.16]),b:add(h,[-.09,.13,.16]),r:[.02,.02],b0:b,k:.04},{a:add(h,[-.09,.13,.16]),b:add(h,[.17,.13,0]),r:[.02,.02],b0:b,k:.04}],q>1?.02:.04,(p)=>p[1]>h[1]+.12&&Math.hypot(p[0]-h[0]+.01,p[2])>.13?[.78,.64,.28,0,.5]:BLK);lathe(m,add(h,[-.01,.075,0]),[0,1,0],[[0,.15],[.008,.15],[.02,.09],[.06,.0]],s,BLK,b)}
 else if(k==='pot'){lathe(m,add(h,[-.012,.06,0]),[0,1,0],[[0,.185],[.012,.185],[.024,.115],[.07,.108],[.14,.085],[.185,.03],[.195,0]],s,[.40,.41,.44,0,1],b);tube(m,[add(h,[.11,.17,0]),add(h,[.03,.255,0]),add(h,[-.06,.245,0]),add(h,[-.12,.16,0])],[.012,.02,.02,.012],5,[.40,.41,.44,0,1],b,{})}
 else if(k==='mitre'){lathe(m,add(h,[-.012,.07,0]),[0,1,0],[[0,.10],[.10,.108],[.22,.082],[.31,.04],[.33,0]],s,[.12,.10,.09,0,.3],b);box(m,add(h,[.095,.19,0]),[.012,.125,.085],[.75,.60,.22,0,.9],b);box(m,add(h,[.105,.14,0]),[.008,.04,.05],[.55,.08,.06,0,.2],b);if(q)plume(-.02,.36,.10,.022)}
 else if(k==='slouch'){lathe(m,add(h,[-.012,.07,0]),[0,1,0],[[0,.235],[.010,.235],[.024,.11],[.10,.095],[.135,.0]],s,[.30,.22,.14,0,.8],b);if(q)tube(m,[add(h,[-.10,.15,.02]),add(h,[-.20,.20,.12]),add(h,[-.24,.14,.20])],[.014,.02,.012],5,[.92,.90,.82,0,.5],b)}
 else if(k==='helm'){sculpt(m,[{c:add(h,[-.012,.055,0]),r:[.113,.105,.096],b0:b,k:.02}],q>1?.018:.04,(p)=>p[1]<h[1]+.045?[.10,.08,.06,0,.2]:[.78,.80,.83,0,1]);tube(m,[add(h,[.10,.115,0]),add(h,[.075,.205,0]),add(h,[-.04,.215,0]),add(h,[-.115,.12,0])],[.012,.02,.022,.012],6,BRASS,b,{});tube(m,[add(h,[.085,.235,0]),add(h,[-.05,.245,0]),add(h,[-.15,.14,0]),add(h,[-.17,-.02,0]),add(h,[-.15,-.18,0])],[.02,.03,.035,.032,.008],7,[.06,.05,.045,0,.2],b);tube(m,[add(h,[.06,.02,-.095]),add(h,[.10,.055,-.06]),add(h,[.125,.055,0]),add(h,[.10,.055,.06]),add(h,[.06,.02,.095])],.014,5,BRASS,b);if(q){const p=add(h,[.02,.08,-.115]);tube(m,[p,add(p,[0,.14,-.01]),add(p,[-.02,.26,-.01])],[.012,.024,.006],6,[0,0,0,3,.05],b)}}
 else if(k==='czap'){lathe(m,add(h,[-.012,.05,0]),[-.03,1,0],[[-.01,.098],[.05,.10],[.05,.10],[.11,.075]],s,BLK,b);const y=h[1]+.24,r=.135,t=[[1,0],[0,1],[-1,0],[0,-1]].map(d=>[h[0]-.015+d[0]*r,d[1]*r]);const v=(p,n,c)=>vert(m,p,nrm(n),c,[b,b,1]);for(let i=0;i<4;i++){const a=t[i],d=t[(i+1)%4],n=[a[0]+d[0]-2*h[0],-.3,a[1]+d[1]],lo=.075,A=[h[0]-.012+(a[0]-h[0])/r*lo,h[1]+.155,a[1]/r*lo],D=[h[0]-.012+(d[0]-h[0])/r*lo,h[1]+.155,d[1]/r*lo],q4=[v(A,n,[0,0,0,2,.08]),v(D,n,[0,0,0,2,.08]),v([d[0],y,d[1]],n,[0,0,0,2,.08]),v([a[0],y,a[1]],n,[0,0,0,2,.08])];m.i.push(q4[0],q4[2],q4[1],q4[0],q4[3],q4[2])}const T=t.map(d=>v([d[0],y,d[1]],[0,1,0],[0,0,0,2,.08]));m.i.push(T[0],T[2],T[1],T[0],T[3],T[2]);for(let i=0;i<4;i++)tube(m,[[t[i][0],y,t[i][1]],[t[(i+1)%4][0],y,t[(i+1)%4][1]]],.007,4,BRASS,b);if(q)plume(-.0,.24,.22,.026)}
 else if(k==='turban'){sculpt(m,[{a:add(h,[.07,.06,-.05]),b:add(h,[.07,.075,.05]),r:[.05,.05],b0:b},{a:add(h,[-.08,.07,-.06]),b:add(h,[-.08,.07,.06]),r:[.055,.055],b0:b},{c:add(h,[-.01,.085,0]),r:[.135,.065,.13],b0:b,k:.03}],q>1?.022:.045,(p)=>Math.sin(p[1]*170+p[0]*40+p[2]*30)>.75?[.62,.58,.50,0,.05]:WHT);lathe(m,add(h,[-.01,.12,0]),[0,1,0],[[0,.075],[.06,.06],[.09,0]],s,[.62,.10,.08,0,.08],b)}
 else{lathe(m,c,[0,1,0],[[-.01,.10],[.05,.105],[.05,.105],[.075,.12],[.095,.115],[.10,0]],s,[0,0,0,1,.05],b)}
 return m}
/* ----- rider ----- */
const RJ={pel:[-.02,1.60,0],ch:[-.01,1.86,0],hd:[.02,2.235,0],sh:[[-.01,2.02,-.185],[-.01,2.02,.185]],el:[[.02,1.76,-.255],[-.02,1.76,.265]],ha:[[.27,1.70,-.06],[.22,1.66,.30]],hip:[[0,1.585,-.13],[0,1.585,.13]],kn:[[.32,1.33,-.30],[.32,1.33,.30]],an:[[.13,.895,-.335],[.13,.895,.335]],ft:[.14,-.04,0]};
const RK={pel:0,ch:21,hd:22,aR:23,aL:25,lg:[0,0]};
function riderMesh(q,kind){const m=mesh(),cell=q>1?.021:q?.042:.085,cuir=kind==='cuir',P=figure(RJ,RK),o={cuir,lapel:kind==='lancer',leg:cuir?[.56,.53,.46,0,.05]:[.33,.33,.35,0,.06]};sculpt(m,P,cell,figCol(RJ,o),{soft:.02});
 if(q){const f=field(P),bw=boneOf(P,.02);strap(m,f,bw,[[.12,1.72,.12],[.13,1.86,0],[.05,2.04,-.14],[-.12,1.92,-.06],[-.14,1.74,.10]],.045,WHT,.008);strap(m,f,bw,[[.14,1.66,0],[.0,1.66,.18],[-.15,1.66,0],[.0,1.66,-.18],[.14,1.66,0]],.04,cuir?[.45,.08,.06,0,.2]:WHT,.010,{n:24});
  for(let s=0;s<2;s++){const S=RJ.sh[s],g=s?1:-1;lathe(m,add(S,[0,.035,g*.02]),[0,1,g*.35],[[-.012,.075],[.012,.072],[.022,.05],[.024,0]],q>1?12:7,cuir?[.40,.06,.045,0,.10]:BRASS,21);if(q>1)for(let k=0;k<9;k++){const a=(k/8-.5)*2.6,d=[Math.sin(a)*.07,0,g*(.02+Math.cos(a)*.07)];tube(m,[add(S,add(d,[0,.03,0])),add(S,add(mul(d,1.12),[0,-.03,0]))],.009,4,cuir?[.40,.06,.045,0,.10]:BRASS,21)}}
  if(q>1&&!cuir)for(let k=0;k<7;k++)lathe(m,[.126-.004*Math.abs(k-4),1.70+k*.045,0],[1,0,0],[[0,.011],[.006,.009],[.009,0]],7,BRASS,21);
  /* scabbard, carbine butt */
  tube(m,[[.02,1.60,-.19],[-.18,1.30,-.36],[-.44,1.0,-.42]],[.018,.018,.014],6,STEEL,0)}
 hat(m,cuir?'helm':kind==='lancer'?'czap':kind==='turban'?'turban':kind==='tri'?'tricorn':'shako',RJ.hd,22,q);return m}
function pike(q){const m=mesh();tube(m,[[0,-.3,0],[0,3.9,0]],.021,q>1?7:4,[.36,.22,.12,0,.2],11);lathe(m,[0,3.9,0],[0,1,0],[[0,.02],[.045,.03],[.26,0]],6,STEEL,11);return m}
function matchlock(q){const m=musket(q);tube(m,[[0,1.28,0],[0,1.9,0]],.014,4,STEEL,11);return m}
function reins(q){const m=mesh();for(const s of[-1,1]){const A=[1.275,1.455,s*.062],B=[.27,1.70,-.06],n=q>1?8:4,p=[];for(let i=0;i<=n;i++){const t=i/n;p.push([A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t-.05*Math.sin(t*3.14),A[2]+(s*.05-A[2])*t+s*.125*Math.pow(Math.sin(t*3.14),.8)])}tube(m,p,.0085,4,LTH,(x,y,z)=>[2,26,cl((x-.27)/1.0,0,1)],{open:1})}return m}
/* weapons live in their own space: grip at 0, pointing up +Y */
function sabre(q,B0){const B27=B0||27,m=mesh();tube(m,[[0,.04,0],[.012,.30,0],[.002,.62,0],[-.045,.88,0]],[.017,.017,.014,.002],q>1?6:4,[.80,.82,.85,0,1],B27,{flat:.28,up:[0,0,1]});if(q){tube(m,[[0,-.08,0],[0,.03,0]],.015,6,BLK,B27);tube(m,[[.0,-.085,0],[.055,-.04,0],[.055,.02,0],[0,.045,0]],.007,5,BRASS,B27);lathe(m,[0,.035,0],[0,1,0],[[0,.03],[.008,.03],[.01,0]],8,BRASS,B27)}return m}
function lance(q){const m=mesh();tube(m,[[0,-.95,0],[0,1.75,0]],.017,q>1?7:4,[.36,.22,.12,0,.2],27);lathe(m,[0,1.75,0],[0,1,0],[[0,.02],[.05,.028],[.22,0]],6,STEEL,27);
 for(const[y,c]of[[1.64,2],[1.50,1]]){const n=q>1?8:4;for(let k=0;k<n;k++){const v=(t,d,s)=>vert(m,[-t*.62,y-d*.14-(c===1?0:0)+(c===2?-t*0:0),0],[0,0,s],[c===1?.92:0,c===1?.90:0,c===1?.85:0,c===1?0:2,.05],[27,27,1]);const t0=k/n,t1=(k+1)/n,cut=t=>t>.62?(t-.62)/.38:0;const lo=(t)=>c===2?1:1-cut(t),hi=t=>c===2?cut(t):0;for(const s of[1,-1]){const a=v(t0,hi(t0),s),b=v(t1,hi(t1),s),e=v(t1,lo(t1),s),f=v(t0,lo(t0),s);s>0?m.i.push(a,b,e,a,e,f):m.i.push(a,e,b,a,f,e)}}}return m}

/* ----- horse animation ----- */
const HOOF=[[.487,.0],[-.585,.0]];
function legPose(l,a){/* a: four joint angles */const fr=l<2,J=fr?FJ:HJ,z=LZ[l],R=[];let M=I34();for(let k=0;k<4;k++){M=mm(M,rZ(a[k],[J[k][0],J[k][1],z]));R.push(M)}const h=HOOF[fr?0:1],y=Math.min(mp(M,[h[0]+.05,0,z])[1],mp(M,[h[0]-.055,0,z])[1]);return[R,y]}
const RFK={UA:len(sub(RJ.el[1],RJ.sh[1])),LA:len(sub(RJ.ha[1],RJ.el[1]))};
function riderPose(out,root,o){const pv=[-.02,1.62,0],tor=mm(root,mm(tr(0,o.up||0,0),rZ(-(o.lean||0),pv)));out[21]=tor;out[22]=mm(tor,rZ((o.lean||0)*.75,add(RJ.hd,[-.02,-.13,0])));
 const w=o.wp||{h:[.22,1.66,.30],d:[-.14,1,.05]},dn=nrm(w.d);let[e,h]=ik(RJ.sh[1],w.h,RFK.UA,RFK.LA,[-.6,-.5,.7]);out[23]=mm(tor,seg(RJ.sh[1],RJ.el[1],RJ.sh[1],e));out[24]=mm(tor,seg(RJ.el[1],RJ.ha[1],e,h));out[27]=mm(tor,mm(tr(...h),seg([0,0,0],[0,1,0],[0,0,0],dn)));
 [e,h]=ik(RJ.sh[0],o.rein||RJ.ha[0],RFK.UA,len(sub(RJ.ha[0],RJ.el[0])),[-.5,-.7,-.5]);out[25]=mm(tor,seg(RJ.sh[0],RJ.el[0],RJ.sh[0],e));out[26]=mm(tor,seg(RJ.el[0],RJ.ha[0],e,h))}
/* one leg through a stride: st = share of the stride on the ground */
function stride(l,ph,g){ph-=Math.floor(ph);const st=g.st,A=l<2?g.A:g.AH,on=ph<st,s=on?ph/st:(ph-st)/(1-st),sw=on?A[0]+(A[1]-A[0])*s:A[1]+(A[0]-A[1])*(.5-.5*Math.cos(Math.PI*s)),fx=on?0:Math.sin(Math.PI*Math.pow(s,.8)),ld=on?Math.sin(Math.PI*s):0;
 return l<2?[sw*.55,sw*.55+fx*g.E,-fx*g.K-(on?0:0),on?ld*.38-.12*sst(.75,1,s):-fx*g.F]:[sw+fx*g.H,-fx*g.K*.85+(on?.10*(s-.5):0),fx*g.K*.80+(on?-.12*(s-.5):0),on?ld*.34:-fx*g.F]}
const GA={walk:{st:.62,A:[.42,-.46],AH:[.34,-.38],E:.14,K:.80,H:.16,F:.75,ph:[.25,.75,0,.5],n:24,bob:.012,pit:.012,nk:.05,len:1.75},
 trot:{st:.44,A:[.52,-.52],AH:[.42,-.44],E:.30,K:1.10,H:.24,F:.95,ph:[0,.5,.5,0],n:20,bob:.035,pit:.01,nk:.02,len:2.7},
 gallop:{st:.27,A:[.86,-.82],AH:[.72,-.70],E:.42,K:1.42,H:.34,F:1.1,ph:[.46,.60,0,.13],n:20,bob:.10,pit:.085,nk:.16,len:5.2}};
function horseClips(){const F=[],C={},put=(nm,n,fn)=>{C[nm]={o:F.length,n};for(let i=0;i<n;i++)F.push(fn(i/n))};
 const build=(ang,o,rider)=>{const out=[];let low=9;const LP=[];for(let l=0;l<4;l++){const[R,y]=legPose(l,ang[l]);LP.push(R)}
  const piv=[-.05,1.15,0],rp=rZ(o.pit||0,piv);for(let l=0;l<4;l++){const h=HOOF[l<2?0:1];for(const d of[.05,-.055])low=Math.min(low,mp(mm(rp,LP[l][3]),[h[0]+d,0,LZ[l]])[1])}
  const root=mm(tr(0,(o.air||0)-low,0),rp);out[0]=root;out[1]=mm(root,rZ(o.nk||0,[.56,1.32,0]));out[2]=mm(out[1],rZ(o.hd||0,[.98,1.82,0]));for(let l=0;l<4;l++)for(let k=0;k<4;k++)out[LEG[l]+k]=mm(root,LP[l][k]);
  const T=[-.77,1.40,0];out[19]=mm(root,mm(rZ(-(o.tl||0),T),rX(o.ts||0,T)));out[20]=mm(out[19],mm(rZ(-(o.tl2||0),[-.95,1.08,0]),rX((o.ts||0)*.8,[-.95,1.08,0])));riderPose(out,root,rider);return out};
 const Z=[0,0,0,0];
 put('idle',32,t=>{const a=t*6.2832,s=Math.sin(a);return build([[0,0,0,0],[0,0,0,0],Z,[.10,-.10,.02,-.22*(.5+.5*0)]],{nk:.05*s-.04,hd:-.05*s+.05*Math.sin(a*2),ts:.16*Math.sin(a*2),tl:.03*s,tl2:.05*Math.sin(a+1)},{up:0,lean:.01*s})});
 const gait=(nm,rid)=>{const g=GA[nm];put(nm,g.n,t=>{const a=t*6.2832,ang=[0,1,2,3].map(l=>stride(l,t+1-g.ph[l],g)),gl=nm==='gallop';return build(ang,{pit:g.pit*Math.sin(a+(gl?2.6:0)),air:gl?.17*Math.pow(Math.max(0,Math.sin(a-4.75)),1):nm==='trot'?.03*(1+Math.sin(a*2)):0,nk:g.nk*Math.sin(gl?a+.6:a*2)+(gl?-.30:nm==='trot'?.02:-.05),hd:-g.nk*.6*Math.sin(gl?a+.6:a*2)+(gl?.22:0),tl:gl?.75+.12*Math.sin(a):nm==='trot'?.30:.05,tl2:gl?.35+.25*Math.sin(a-1):.1+.06*Math.sin(a*2),ts:.10*Math.sin(a)},rid(a))})};
 gait('walk',a=>({up:.004*Math.sin(a*2)}));gait('trot',a=>({up:.03*(1+Math.sin(a*2+.4)),lean:.06}));
 gait('gallop',a=>({up:.05+.03*Math.sin(a+2),lean:.42+.06*Math.sin(a),rein:[.38,1.74,-.07],wp:{h:[.36,2.02+.03*Math.sin(a),.30],d:[1,.42+.08*Math.sin(a),.10]}}));
 /* lancers couch the lance */
 put('couch',20,t=>{const o=F[C.gallop.o+Math.round(t*20)].slice(),a=t*6.2832;riderPose(o,o[0],{up:.05+.03*Math.sin(a+2),lean:.36,rein:[.36,1.74,-.07],wp:{h:[.10,1.70,.30],d:[1,.02+.03*Math.sin(a),-.06]}});return o});
 put('strike',20,t=>{const o=F[C.idle.o+Math.round(t*31)].slice(),a=t*6.2832,k=Math.sin(a);riderPose(o,o[0],{lean:.10+.18*(k>0?k:0),wp:{h:[.18+.26*k,2.05-.22*k,.34],d:[.35+.75*k,1-.95*k,.22]}});return o});
 put('lcarry',1,()=>{const o=F[C.idle.o].slice();riderPose(o,o[0],{wp:{h:[.16,1.62,.32],d:[-.03,1,.02]}});return o});
 put('dead',2,t=>{const s=t?1:-1,o=build([[-.3,.5,-1.0,-.5],[.2,.3,-.5,-.4],[.35,-.5,.5,-.4],[-.1,-.2,.2,-.2]],{nk:-.35,hd:.25,tl:.1},{});const L=mm(tr(0,.25,0),rX(s*1.5708,[0,1.12,0],[0,0,0]));for(let i=0;i<HN;i++)o[i]=i<21?mm(L,o[i]):[0,0,0,0,0,0,0,0,0,0,0,0];return o});
 return{F,C,n:HN}}

/* ----- foot soldier ----- */
/* bones 0 pelvis 1 chest 2 head 3 4 right arm 5 6 left arm 7 8 right leg 9 10 left leg 11 weapon 12 ramrod */
const MN=15,MJ={pel:[0,.96,0],ch:[0,1.24,0],hd:[.02,1.625,0],sh:[[0,1.42,-.185],[0,1.42,.185]],el:[[-.02,1.14,-.25],[-.02,1.14,.25]],ha:[[.04,.90,-.26],[.04,.90,.26]],hip:[[0,.92,-.095],[0,.92,.095]],kn:[[.02,.50,-.105],[.02,.50,.105]],an:[[-.01,.095,-.11],[-.01,.095,.11]]};
const MK={pel:0,ch:1,hd:2,aR:3,aL:5,lg:[9,7],lg1:1};
function manMesh(q,kind){const m=mesh(),cell=q>1?.019:q?.044:.088,er=kind==='early'||kind==='pike',P=figure(MJ,MK,{tails:kind!=='rifle'&&!er,hem:1}),gun=kind==='gunner',off=kind==='officer',lt=kind==='light',rf=kind==='rifle';
 sculpt(m,P,cell,figCol(MJ,{hem:1,lapel:!rf&&!lt&&!er,cuir:kind==='pike',leg:gun?[.13,.15,.22,0,.06]:lt||rf?[0,0,0,1,.06]:er?[.38,.27,.18,0,.08]:undefined}),{soft:.022});
 if(q){const f=field(P),bw=boneOf(P,.02);for(const s of off?[]:gun||lt||rf?[1]:[1,-1])strap(m,f,bw,[[.05,1.02,s*.16],[.13,1.20,s*.05],[.06,1.44,-s*.12],[-.11,1.32,-s*.03],[-.10,1.04,s*.13]],.05,rf?BLK:WHT,s>0?.008:.013);
  if(off){strap(m,f,bw,[[.14,1.04,0],[0,1.03,.17],[-.13,1.02,0],[0,1.03,-.17],[.14,1.04,0]],.075,[.50,.12,.10,0,.1],.010,{n:24});tube(m,[[.02,1.0,-.17],[-.12,.72,-.24],[-.27,.42,-.28]],[.016,.016,.011],6,BLK,0)}
  else if(!gun){box(m,[-.178,1.27,0],[.072,.14,.15],[.35,.23,.15,0,.05],1);tube(m,[[-.178,1.448,-.17],[-.178,1.448,.17]],.050,q>1?9:6,[.44,.42,.38,0,.05],1);if(q>1)for(const z of[-.08,.08])tube(m,[[-.255,1.13,z],[-.255,1.42,z],[-.205,1.50,z],[-.125,1.47,z]],.009,4,rf?BLK:WHT,1)}
  if(!off)box(m,[-.10,.93,.16],[.05,.065,.085],BLK,0);if(er)tube(m,[[.02,1.0,-.17],[-.12,.72,-.24],[-.27,.42,-.28]],[.016,.016,.011],6,BLK,0);
  if(q>1){if(!rf)for(let k=0;k<6;k++)for(const z of lt?[0]:[-.05,.05])strapButton(m,f,[.2,1.10+k*.05,z]);for(let s=0;s<2;s++){const g=s?1:-1,ec=off?BRASS:[0,0,0,lt?3:2,.08];lathe(m,add(MJ.sh[s],[0,.045,g*.015]),[0,1,g*.4],[[-.010,.062],[.010,.058],[.016,0]],10,ec,1);if(off)for(let k=0;k<8;k++){const a=(k/7-.5)*2.6,d=[Math.sin(a)*.062,0,g*(.02+Math.cos(a)*.062)];tube(m,[add(MJ.sh[s],add(d,[0,.035,0])),add(MJ.sh[s],add(mul(d,1.12),[0,-.02,0]))],.008,4,BRASS,1)}}}}
 return m}
function strapButton(m,f,p){for(let k=0;k<8;k++){const d=f(...p)-.013;p=[p[0]-d,p[1],p[2]]}lathe(m,p,[1,0,0],[[0,.009],[.005,.007],[.008,0]],6,BRASS,1)}
/* drumsticks sit in the fists */
const sticks=()=>{const m=mesh();for(const[b,z]of[[4,.26],[6,-.26]])tube(m,[[.04,.90,z],[-.02,.62,z*.80]],[.009,.007],5,[.50,.38,.24,0,.15],b);return m};
function musket(q){const m=mesh(),W=[.30,.17,.09,0,.35];if(!q){tube(m,[[0,0,0],[0,1.45,0]],.026,4,W,11);tube(m,[[0,1.45,0],[0,1.85,0]],.012,3,STEEL,11);return m}
 tube(m,[[-.055,0,0],[-.045,.10,0],[-.012,.28,0],[0,.42,0],[0,.75,0],[0,1.28,0]],[.044,.040,.026,.028,.024,.018],q>1?8:5,W,11,{flat:1.25,up:[1,0,0]});tube(m,[[.016,.40,0],[.016,1.47,0]],[.014,.011],q>1?8:5,[.60,.62,.65,0,.9],11);
 if(q>1){for(const y of[.72,1.0,1.24])tube(m,[[.006,y,0],[.006,y+.025,0]],.027,8,BRASS,11);tube(m,[[.02,.385,.026],[.05,.43,.026],[.02,.46,.026]],[.012,.016,.008],6,STEEL,11);tube(m,[[-.03,.30,0],[-.055,.35,0],[-.03,.40,0]],.006,4,BRASS,11)}
 tube(m,[[.016,1.44,.0],[.016,1.47,.022],[.016,1.53,.024],[.016,1.88,.018]],[.010,.010,.012,.001],q>1?6:3,[.78,.80,.83,0,1],11);return m}
const ramrod=()=>tube(mesh(),[[0,0,0],[0,1.05,0]],.006,4,STEEL,12);
const rammer=q=>{const m=mesh();tube(m,[[0,-1.3,0],[0,1.3,0]],.019,q>1?7:4,[.52,.38,.22,0,.15],11);lathe(m,[0,1.3,0],[0,1,0],[[-.02,.045],[.13,.048],[.13,.048],[.14,0]],q>1?10:6,[.60,.52,.40,0,.05],11);lathe(m,[0,-1.3,0],[0,-1,0],[[-.02,.03],[.02,.052],[.18,.055],[.18,.055],[.19,0]],q>1?10:6,[.30,.27,.24,0,.02],11);return m};
const linstock=q=>{const m=mesh();tube(m,[[0,-1.0,0],[0,.55,0]],.015,q>1?7:4,[.40,.27,.15,0,.15],11);tube(m,[[0,.5,0],[.05,.60,0],[.09,.62,0]],.008,5,[.85,.80,.65,0,.05],11);lathe(m,[.09,.62,0],[1,.2,0],[[0,.010],[.02,.008],[.03,0]],6,[1,.45,.10,0,0],11);return m};
function manClips(){const F=[],C={},put=(nm,n,fn)=>{C[nm]={o:F.length,n};for(let i=0;i<n;i++)F.push(fn(i/n,i))},UA=len(sub(MJ.el[1],MJ.sh[1])),LA=len(sub(MJ.ha[1],MJ.el[1])),TH=len(sub(MJ.kn[0],MJ.hip[0])),SH=len(sub(MJ.an[0],MJ.kn[0])),ZR=[0,0,0,0,0,0,0,0,0,0,0,0];
 /* o: up lean yaw head feet[L,R] weapon{p,d} hands[L,R] in chest space */
 const pose=o=>{const out=[],pel=mm(tr(o.x||0,o.up||0,0),rY(o.py||0,[0,1,0]));out[0]=pel;const ch=mm(pel,mm(rZ(-(o.lean||0),[0,1.0,0]),rY(o.yaw||0,[0,1.2,0])));out[1]=ch;out[2]=mm(ch,mm(rY(-(o.yaw||0)*.9+(o.hy||0),MJ.hd),rZ((o.lean||0)*.7+(o.hp||0),add(MJ.hd,[-.02,-.11,0]))));
  const wp=o.w;if(wp){const d=nrm(wp.d);out[11]=mm(ch,mm(tr(...wp.p),seg([0,0,0],[0,1,0],[0,0,0],d)))}else out[11]=ZR;out[12]=ZR;if(o.rod&&wp){const d=nrm(wp.d);out[12]=mm(ch,mm(tr(...add(wp.p,mul(d,o.rod))),seg([0,0,0],[0,1,0],[0,0,0],d)))}out[13]=out[11];out[14]=ZR;if(o.pull!==undefined){out[13]=mm(out[11],tr(-o.pull,0,0));if(o.arrow)out[14]=out[13]}
  for(let s=0;s<2;s++){const b=s?3:5,g=s?1:-1,t=(o.h&&o.h[s])||[.04,.90,g*.26],[e,h]=ik(MJ.sh[s],t,UA,LA,(o.pole&&o.pole[s])||[-.7,-.6,g*.5]);out[b]=mm(ch,seg(MJ.sh[s],MJ.el[s],MJ.sh[s],e));out[b+1]=mm(ch,seg(MJ.el[s],MJ.ha[s],e,h))}
  for(let s=0;s<2;s++){const b=s?7:9,hp=mp(pel,MJ.hip[s]),f=(o.f&&o.f[s])||[MJ.an[s][0],MJ.an[s][1],MJ.an[s][2]],[k,a]=ik(hp,f,TH,SH,[1,.1,0]);out[b]=seg(MJ.hip[s],MJ.kn[s],hp,k);out[b+1]=seg(MJ.kn[s],MJ.an[s],k,a)}return out};
 const on=(w,t)=>add(w.p,mul(nrm(w.d),t)),SHO={p:[.08,.84,-.175],d:[-.045,1,-.02]},feet=(t,A,lift)=>[0,1].map(s=>{let u=t+(s?.5:0);u-=Math.floor(u);const st=.56,on=u<st,v=on?u/st:(u-st)/(1-st);return[on?A-(2*A*v):-A+2*A*(.5-.5*Math.cos(Math.PI*v)),.095+(on?.03*sst(.75,1,v):lift*Math.sin(Math.PI*v)),MJ.an[s][2]]});
 put('stand',24,t=>{const a=t*6.2832;return pose({up:-.005,lean:.006*Math.sin(a),hy:.18*Math.sin(a),w:SHO,h:[add(on(SHO,.05),[0,0,-.02]),null]})});
 put('march',20,t=>{const a=t*6.2832;return pose({up:-.03+.018*Math.cos(a*2),lean:.05,yaw:.05*Math.sin(a),f:feet(t,.36,.14),w:SHO,h:[add(on(SHO,.05),[0,0,-.02]),[.04-.26*Math.sin(a+1.2),.93,.27]]})});
 const AIM={p:[.055,1.385,.135],d:[1,.0,-.09]},FA=[[.20,.095,-.14],[-.24,.095,.13]];
 put('aim',8,(t,i)=>{const k=i===1?.05:i===2?.03:i===3?.012:0,w={p:add(AIM.p,[-k,k*.4,0]),d:[1,k*1.2,-.09]};return pose({up:-.045,lean:.07-k,yaw:-.45*0,hy:-.12,hp:-.16,f:FA,w,h:[on(w,.80),on(w,.36)],pole:[[-.2,-1,-.4],[-.6,-.6,.9]]})});
 put('reload',20,t=>{const w={p:[.30,.17,-.14],d:[-.10,1,.08]},d=.5-.5*Math.cos(t*6.2832*2),r=1.02+.62*d;return pose({up:-.02,lean:.05,hp:-.12,f:[[.08,.095,-.12],[-.10,.095,.12]],w,rod:.62+.62*d,h:[on(w,.98),add(on(w,1.02+.60*d),[.02,.05,.02])],pole:[null,[-.3,-.6,1]]})});
 const run=(nm,o)=>put(nm,16,t=>{const a=t*6.2832;return pose({up:-.05+.05*Math.cos(a*2),yaw:.10*Math.sin(a),f:feet(t,.52,.34),...o(a)})});
 const CH={p:[-.12,1.06,.20],d:[1,.26,-.16]};run('charge',()=>({lean:.22,w:CH,h:[on(CH,.82),on(CH,.36)]}));run('flee',a=>({lean:.24,h:[[.18+.25*Math.sin(a),1.12,-.26],[.18-.25*Math.sin(a),1.12,.26]]}));
 put('melee',16,t=>{const k=Math.max(0,Math.sin(t*6.2832)),w={p:[-.10+.34*k,1.12+.05*k,.17],d:[1,.10,-.14]};return pose({up:-.07,lean:.12+.16*k,f:[[.26+.1*k,.095,-.12],[-.28,.095,.13]],w,h:[on(w,.82),on(w,.36)]})});
 put('ram',20,t=>{const k=.5-.5*Math.cos(t*6.2832),w={p:[-.15+1.15*k,1.215,.33],d:[1,.02,0]};return pose({up:-.05,lean:.02,f:[[.24,.095,-.13],[-.22,.095,.14]],w,h:[[.30+.26*k,1.22,.27],[.02+.30*k,1.215,.36]],pole:[[-.2,-1,-.3],null]})});
 put('hold',16,t=>{const a=t*6.2832,w={p:[.26,1.10,.30],d:[.03,1,.03]};return pose({up:-.004,lean:.008*Math.sin(a),hy:.25*Math.sin(a),w,h:[null,w.p]})});
 const POLE={p:[.25,.0,.03],d:[0,1,0]};put('carry',16,t=>{const a=t*6.2832;return pose({up:-.004,hy:.10*Math.sin(a),w:POLE,h:[[.25,1.02,.02],[.25,1.30,.04]],pole:[[-.3,-1,-.6],[-.2,-.8,.8]]})});
 run('carryrun',()=>({lean:.10,w:POLE,h:[[.25,1.02,.02],[.25,1.30,.04]],pole:[[-.3,-1,-.6],[-.2,-.8,.8]]}));
 put('drum',12,t=>{const a=t*6.2832,k=Math.sin(a);return pose({up:-.005,hp:-.05,h:[[.20,1.13+.05*k,-.24],[.20,1.13-.05*k,.08]],pole:[[-.8,-.5,-.6],[-.8,-.5,.8]]})});
 const SW={p:[.17,.98,.25],d:[-.10,1,.04]};put('officer',24,t=>{const a=t*6.2832;return pose({up:-.004,lean:.006*Math.sin(a),hy:.30*Math.sin(a),w:SW,h:[null,SW.p]})});put('offmarch',20,t=>{const a=t*6.2832;return pose({up:-.03+.018*Math.cos(a*2),lean:.05,f:feet(t,.36,.14),w:SW,h:[[.04+.24*Math.sin(a+1.2),.93,-.27],SW.p]})});
 const PT0={p:[.44,1.42,.22],d:[1,.22,-.05]};put('point',8,()=>pose({up:-.02,lean:.08,f:[[.20,.095,-.12],[-.16,.095,.12]],w:PT0,h:[null,PT0.p]}));
 put('touch',8,(t,i)=>{const w={p:[.34,1.12,.26],d:[1,.10,-.2]};return pose({up:-.03,lean:.10,f:[[.18,.095,-.12],[-.18,.095,.13]],w,h:[null,w.p]})});
 put('load',12,t=>{const a=t*6.2832;return pose({up:-.03,lean:.18+.05*Math.sin(a),f:[[.14,.095,-.12],[-.14,.095,.12]],h:[[.34,1.12,-.08],[.34,1.12,.08]]})});
 put('dead',4,(t,i)=>{const s=i&1?1:-1,back=i>1,o=pose({f:[[.10,.10,-.18-.1*(i&1)],[-.08,.20,.16+.12*(i>>1)]],h:[[.12,1.60-.3*(i&1),-.42],[.1,1.25+.3*(i&1),.46]],hy:.5*s});const L=mm(tr(0,.13,0),mm(rZ(back?1.5708:-1.5708,[0,.95,0],[0,0,0]),rY(s*.35,[0,.95,0])));for(let k=0;k<11;k++)o[k]=mm(L,o[k]);o[11]=mm(tr(.4*s,.03,.5),rX(1.5708,[0,0,0]));o[13]=o[11];return o});

 /* medieval and tool clips */
 const swing=(nm,n,o)=>put(nm,n,t=>{let ang,stk;if(t<.42)ang=o.rest+(o.up-o.rest)*sst(0,.42,t);else if(t<.56)ang=o.up+(o.down-o.up)*sst(.42,.56,t);else ang=o.down+(o.rest-o.down)*sst(.60,1,t);stk=cl((ang-o.up)/(o.down-o.up),0,1);
  const R=o.R,p=[.02+R*Math.sin(ang),1.30+R*Math.cos(ang)*.9,.20],w={p,d:[Math.sin(ang+.12),Math.cos(ang+.12),-.08]},lh=o.two?on(w,o.g2):o.lh||[.16,1.08,-.30];
  return pose({up:-.05-(o.dip||0)*stk,lean:.04+(o.lean||.2)*stk,f:[[.22+.07*stk,.095,-.12],[-.22,.095,.13]],w,h:[lh,on(w,o.g)],pole:[[-.4,-.8,-.6],[-.5,-.4,.8]]})});
 swing('slash',16,{rest:.3,up:-.5,down:1.5,R:.42,g:.06});
 swing('chop',20,{rest:.3,up:-.35,down:2.1,R:.42,g:.12,two:true,g2:.55,lean:.25});
 swing('dig',20,{rest:.3,up:-.1,down:2.35,R:.40,g:.12,two:true,g2:.55,lean:.38,dip:.06});
 swing('hammer',12,{rest:.5,up:.1,down:1.9,R:.38,g:.10,lh:[.22,1.12,-.22]});
 put('draw',24,t=>{let pull=0,arrow=0;if(t<.12){pull=.1*sst(0,.12,t);arrow=1}else if(t<.62){pull=.1+.5*sst(.12,.62,t);arrow=1}else if(t<.68){pull=.6;arrow=1}else if(t<.74){pull=.6*(1-sst(.68,.74,t))}else if(t<.84){pull=0}else{pull=.08*sst(.84,1,t);arrow=1}
  const w={p:[.44,1.40,-.16],d:[0,1,0]};return pose({up:-.04,lean:.02,yaw:.18,hy:.0,f:[[.24,.095,-.2],[-.2,.095,.2]],w,h:[w.p,[.44-pull,1.40+.12*pull/.6,-.02]],pull,arrow,pole:[[-.2,-1,-.5],[-.6,.05,1]]})});
 return{F,C,n:MN}}

/* ================= GUNS ================= */
/* bones: 0 carriage 1 barrel 2 wheels. kind: 'art' twelve-pounder, 'horse' light gun, 'howz' howitzer */
const GUN={art:{L:1,r:1,w:.74,sp:14,tr:1},horse:{L:.82,r:.80,w:.68,sp:12,tr:.86},howz:{L:.50,r:1.32,w:.68,sp:12,tr:.84}};
const PAINT=[0,0,0,1,.12],IRON=[.085,.085,.09,0,.45],BRZ=[.56,.42,.20,0,.95],GRIP=[.44,.31,.18,0,.12];
function gunMesh(kind,q){const m=mesh(),G=GUN[kind],sg=q>1?28:q?14:8,wr=G.w,ay=wr,T=[.10,ay+.40,0],k=G.tr;
 /* barrel */
 const L=G.L,R=v=>v*G.r,x=v=>v*L,pf=kind==='howz'?
  [[-.62,0],[-.61,.03],[-.58,.045],[-.55,.03],[-.53,.03],[-.50,.10],[-.47,.135],[-.47,.135],[-.42,.135],[-.42,.128],[-.42,.128],[-.12,.128],[-.12,.128],[-.10,.158],[-.06,.158],[-.06,.150],[-.06,.150],[.40,.146],[.40,.146],[.42,.160],[.45,.160],[.46,.148],[.46,.148],[.60,.150],[.64,.168],[.68,.168],[.69,.155],[.69,.155],[.69,.108],[.69,.108],[.60,.105,.2],[.42,.10,.05],[.42,0,.05]].map(p=>[p[0]*1.12,p[1],p[2]]):
  [[-.99,0],[-.985,.03],[-.95,.05],[-.915,.036],[-.90,.030],[-.87,.045],[-.85,.12],[-.835,.166],[-.835,.166],[-.80,.170],[-.78,.166],[-.77,.156],[-.77,.156],[-.42,.147],[-.42,.147],[-.40,.158],[-.37,.158],[-.36,.143],[-.36,.143],[.14,.132],[.14,.132],[.16,.144],[.19,.144],[.20,.126],[.20,.126],[.98,.102],[.98,.102],[1.0,.114],[1.03,.114],[1.04,.103],[1.12,.110],[1.18,.134],[1.215,.140],[1.23,.130],[1.23,.130],[1.23,.063],[1.23,.063],[1.12,.061,.2],[.95,.06,.05],[.95,0,.05]].map(p=>[x(p[0]),R(p[1]),p[2]]);
 lathe(m,T,[1,0,0],pf,sg,(i)=>pf[i][2]?[.03,.025,.02,0,.05]:BRZ,1);
 const tn=kind==='howz'?.15:.135*G.r;for(const s of[-1,1])lathe(m,add(T,[0,-.015,s*tn*.6]),[0,0,s],[[0,.058],[.17,.058],[.17,.058],[.175,.05],[.175,0]],q>1?14:8,BRZ,1);
 if(q>1){if(kind!=='howz')for(const s of[-1,1])tube(m,[[.10-.09*L,.13,.055],[.10-.07*L,.185,.062],[.10,.20,.064],[.10+.07*L,.185,.062],[.10+.09*L,.13,.055]].map(p=>[p[0],T[1]+p[1]*G.r,s*p[2]]),.015,7,BRZ,1);
  lathe(m,add(T,[pf[9][0]+.05,pf[9][1]-.005,0]),[0,1,0],[[0,.02],[.008,.018],[.009,.008],[.009,0]],8,IRON,1)}
 /* cheeks: narrow at the front, tapering together at the trail */
 const top=[[.52,ay+.24],[.46,ay+.34],[.20,ay+.385],[.03,ay+.385],[-.42,ay+.33],[-.78,ay+.20],[-1.15*k-.1,.60],[-2.25*k,.27],[-2.44*k,.20],[-2.50*k,.08]],bot=[[-2.46*k,.015],[-2.28*k,.02],[-2.05*k,.10],[-1.0*k,.50],[-.62,ay-.06],[-.22,ay+.06],[.40,ay+.06],[.50,ay+.12]],hw=.17*Math.max(.86,G.r),off=X=>hw*(1-.42*sst(-.7,-2.3*k,X));
 for(const s of[-1,1]){const a=X=>s*off(X),b=X=>s*(off(X)+.085);slab(m,[...top,...bot],s>0?a:b,s>0?b:a,PAINT,0);
  if(q){const st=(X,y0,y1,w)=>box(m,[X,(y0+y1)/2,s*(off(X)+.0875)],[w,(y1-y0)/2,.006],IRON,0);st(.36,ay+.06,ay+.36,.022);st(-.10,ay+.05,ay+.385,.022);st(-.50,ay-.04,ay+.31,.022);
   if(q>1){tube(m,[[.24,ay+.395,s*(hw+.045)],[.17,ay+.45,s*(hw+.045)],[.03,ay+.45,s*(hw+.045)],[-.04,ay+.392,s*(hw+.045)]],.014,6,IRON,0);
    for(const[X,Y]of[[.36,ay+.13],[.36,ay+.29],[-.10,ay+.12],[-.10,ay+.31],[-.50,ay+.02],[-.50,ay+.24],[-1.2*k,.50],[-1.8*k,.27]])lathe(m,[X,Y,s*(off(X)+.09)],[0,0,s],[[0,.022],[.010,.018],[.015,0]],8,[.14,.14,.145,0,.6],0);
    tube(m,[[-1.30*k,.52,s*(off(-1.3*k)+.09)],[-1.30*k,.52,s*(off(-1.3*k)+.17)],[-1.38*k,.50,s*(off(-1.3*k)+.17)]],.013,6,IRON,0)}}}
 for(const[X,Y,h]of[[.40,ay+.20,.09],[-.55,ay+.10,.09],[-1.35*k,.42,.06],[-2.30*k,.14,.07]])box(m,[X,Y,0],[.045,h,off(X)+.01],PAINT,0);
 if(q){/* axle, elevating screw, trail plate, handspikes, bucket */
  box(m,[0,ay,0],[.065,.075,.52],PAINT,0);tube(m,[[0,ay,-.84],[0,ay,.84]],.035,q>1?10:6,IRON,0);
  const bx=T[0]+pf[0][0]*.62;tube(m,[[bx,ay+.02,0],[bx,T[1]-.16*G.r,0]],.024,q>1?10:6,[.55,.57,.60,0,.8],0);box(m,[bx+.02,ay+.10,0],[.07,.025,off(bx)+.01],PAINT,0);if(q>1)for(let i=0;i<4;i++){const a=i*1.571+.4;tube(m,[[bx,ay+.17,0],[bx+Math.cos(a)*.10,ay+.17,Math.sin(a)*.10]],.010,5,IRON,0)}
  box(m,[-2.36*k,.13,0],[.15*k,.115,off(-2.3*k)+.10],IRON,0);tube(m,[[-2.32*k,.27,0],[-2.95*k,.47,0]],[.030,.022],7,GRIP,0);
  if(q>1){lathe(m,[-2.46*k,.29,0],[.3,1,0],[[-.02,.05],[0,.062],[.02,.05],[.02,.05],[.01,.035],[-.01,.035]],12,IRON,0);
   lathe(m,[-.32,ay-.36,.30],[0,1,0],[[0,0],[0,.085],[0,.085],[.20,.105],[.20,.105],[.195,.095],[.05,.085,.3],[.05,0,.2]],12,(i)=>i>5?[.10,.09,.08,0,.5]:[.34,.25,.16,0,.1],0);tube(m,[[-.32,ay-.17,.20],[-.32,ay-.06,.30],[-.32,ay-.17,.40]],.008,5,IRON,0);tube(m,[[-.32,ay-.06,.30],[-.20,ay+.0,.30]],.006,4,IRON,0)}}
 /* wheels */
 for(const s of[-1,1]){const zc=s*.74,C=[0,ay,zc],D=[0,0,s];const wp=(r,a,d)=>[Math.cos(a)*r,ay+Math.sin(a)*r,zc+s*d],bw=2;
  lathe(m,C,D,[[-.15,.055],[-.15,.085],[-.15,.085],[-.05,.115],[.05,.115],[.17,.075],[.17,.075],[.17,.045],[.17,.045],[.20,.045],[.20,0]],q>1?18:9,(i)=>i>6?IRON:PAINT,bw);
  if(q>1){for(const d of[-.10,.10])lathe(m,C,D,[[d-.018,.10],[d-.018,.112],[d-.018,.112],[d+.018,.110],[d+.018,.110],[d+.018,.09]],18,IRON,bw);tube(m,[wp(.0,0,.185),wp(.0,0,.187)],.0,4,IRON,bw)}
  const ns=q?G.sp:8;for(let i=0;i<ns;i++){const a=i/ns*6.2832+.11;tube(m,[wp(.09,a,0),wp(wr*.45,a,.012),wp(wr*.88,a,.035)],[.030,.024,.027],q>1?7:4,PAINT,bw,{flat:.72,up:D})}
  const fr=q>1?42:q?26:14,z0=-.005,z1=.075;lathe(m,C,D,[[z0,wr*.865],[z0,wr*.975],[z0,wr*.975],[z1,wr*.975],[z1,wr*.975],[z1,wr*.865],[z1,wr*.865],[z0,wr*.865]],fr,PAINT,bw);
  lathe(m,C,D,[[z0-.004,wr*.968],[z0-.004,wr],[z0-.004,wr],[z1+.004,wr],[z1+.004,wr],[z1+.004,wr*.968]],fr,IRON,bw);
  if(q>1)for(let i=0;i<7;i++){const a=i/7*6.2832+.3;lathe(m,wp(wr*.92,a,.078),D,[[0,.014],[.006,.011],[.009,0]],6,IRON,bw)}}
 return m}
function gunClips(){const F=[],n=12;for(let i=0;i<n;i++)F.push([I34(),I34(),I34()]);return{F,C:{roll:{o:0,n}},n:3,
 for(kind){const G=GUN[kind],p=[0,G.w,0],T=[.10,G.w+.40,0],el=kind==='howz'?.24:.035;return F.map((_,i)=>[I34(),rZ(el,T),rZ(-i/n*6.2832/(G.sp)*1,p)])}}}
/* ammunition chest and shot pile that sit behind a gun */
function chest(q){const m=mesh();box(m,[0,.24,0],[.22,.19,.40],PAINT,0);box(m,[0,.445,0],[.24,.022,.42],PAINT,0);if(q){for(const z of[-.26,.26]){box(m,[0,.255,z],[.226,.20,.02],IRON,0);box(m,[0,.47,z],[.244,.006,.02],IRON,0)}for(const s of[-1,1])tube(m,[[.05,.30,s*.41],[.05,.25,s*.44],[-.05,.25,s*.44],[-.05,.30,s*.41]],.010,5,IRON,0)}
 const r=.062,row=q>1?9:6;let y=r;for(const[n,w]of[[4,3],[3,2],[2,1]]){for(let i=0;i<n;i++)for(let k=0;k<w;k++)lathe(m,[.72+(k-(w-1)/2)*r*2,y,(i-(n-1)/2)*r*2],[0,1,0],Array.from({length:7},(_,j)=>{const a=-1.5708+j/6*3.1416;return[Math.sin(a)*r,Math.max(0,Math.cos(a)*r)]}),row,[.13,.13,.135,0,.65],0);y+=r*1.55}return m}

/* ================= BUILD ================= */
function pack(m){const n=m.p.length/3,V=new ArrayBuffer(n*24),f=new Float32Array(V),i8=new Int8Array(V),u8=new Uint8Array(V);for(let i=0;i<n;i++){f[i*6]=m.p[i*3];f[i*6+1]=m.p[i*3+1];f[i*6+2]=m.p[i*3+2];for(let k=0;k<3;k++)i8[i*24+12+k]=Math.round(cl(m.n[i*3+k],-1,1)*127);i8[i*24+15]=Math.round(cl(m.a[i],0,1)*127);for(let k=0;k<4;k++)u8[i*24+16+k]=Math.round(cl(m.c[i*4+k],0,1)*255);u8[i*24+20]=m.b[i*4];u8[i*24+21]=m.b[i*4+1];u8[i*24+22]=Math.round(m.b[i*4+2]*255);u8[i*24+23]=m.b[i*4+3]}return{v:V,i:new Uint32Array(m.i),n,t:m.i.length/3}}
function far(m,g){const k={},o=mesh(),mp=[],n=m.p.length/3,c=[];for(let i=0;i<n;i++){const y=Math.round(m.p[i*3+1]/g),x=Math.round(m.p[i*3]/g),z=Math.round(m.p[i*3+2]/g),key=[x,y,z,m.b[i*4],m.b[i*4+3]&15,m.n[i*3]>0?1:0].join();let j=k[key];if(j===undefined){j=k[key]=c.length;c.push(0);for(const[A,q]of[['p',3],['n',3],['c',4]])for(let u=0;u<q;u++)o[A].push(0);o.b.push(...m.b.slice(i*4,i*4+4));o.a.push(0)}mp.push(j);c[j]++;for(let u=0;u<3;u++){o.p[j*3+u]+=m.p[i*3+u];o.n[j*3+u]+=m.n[i*3+u]}for(let u=0;u<4;u++)o.c[j*4+u]+=m.c[i*4+u];o.a[j]+=m.a[i]}
 for(let j=0;j<c.length;j++){for(let u=0;u<3;u++)o.p[j*3+u]/=c[j];const l=Math.hypot(o.n[j*3],o.n[j*3+1],o.n[j*3+2])||1;for(let u=0;u<3;u++)o.n[j*3+u]/=l;for(let u=0;u<4;u++)o.c[j*4+u]/=c[j];o.a[j]/=c[j]}
 for(let i=0;i<m.i.length;i+=3){const a=mp[m.i[i]],b=mp[m.i[i+1]],d=mp[m.i[i+2]];if(a!==b&&b!==d&&a!==d)o.i.push(a,b,d)}return o}
/* ================= MEDIEVAL KIT: bodies, helmets, weapons, shields, tools (same skeletons and clips as the soldiers above) ================= */
const WOOD=[.40,.27,.14,0,.2],IRONM=[.58,.60,.64,0,.9],BLADE=[.80,.82,.86,0,1],MAILC=[.50,.52,.56,0,.85],STEELC=[.74,.76,.80,0,1],HOSE=[.26,.20,.15,0,.06],BOOTC=[.12,.08,.05,0,.22],ROPE=[.62,.52,.34,0,.05],STRING=[.86,.80,.62,0,.1],STRAW=[.76,.64,.34,0,.04];
/* body: kind = tunic | mail | plate | robe | vill | bare | light */
function medFig(J,K,kind){return figure(J,K,{hem:kind!=='robe'?1:0})}
function medCol(J,kind){return(p,q,n)=>{const G=q.g,b=q.b0,arm=b>=3&&b<=6||b>=23&&b<=26,tors=b===0||b===1||b===21;let g=G;
 if(G==='leg'||(G==='coat'&&(b===0||b===21))){const cut=J.pel[1]-.045-.13*sst(-.01,-.09,p[0]);g=kind==='robe'?'coat':(p[1]>cut?'coat':'leg')}
 switch(g){
  case'coat':{if(arm){if(kind==='plate')return STEELC;if(kind==='mail')return MAILC;if(kind==='bare')return SKIN;if(kind==='light'||kind==='vill'||kind==='tunic')return[0,0,0,2,.08];return[0,0,0,1,.08]}
   if(kind==='bare'){return p[1]<J.pel[1]+.06?[0,0,0,1,.08]:SKIN}
   if(kind==='plate'&&p[1]>J.pel[1]+.10&&Math.abs(p[2])<.19&&p[1]<J.sh[0][1]+.03)return STEELC;
   if(kind==='mail'&&p[1]>J.pel[1]+.20&&p[1]<J.sh[0][1]+.02&&p[0]>J.ch[0]+.06&&Math.abs(p[2])<.12)return[0,0,0,2,.1];/* chest device */
   if((kind==='tunic'||kind==='vill'||kind==='light')&&Math.abs(p[1]-(J.pel[1]+.12))<.022)return LTH;/* belt */
   if(kind==='vill'&&p[0]>J.ch[0]+.01&&p[1]<J.pel[1]+.12&&p[1]>J.pel[1]-.34)return[.58,.54,.46,0,.05];/* apron */
   return[0,0,0,1,.08]}
  case'collar':return kind==='mail'||kind==='plate'?MAILC:[0,0,0,2,.1];case'cuff':return kind==='mail'||kind==='plate'?MAILC:[0,0,0,2,.1];case'tail':return[0,0,0,1,.08];
  case'leg':return kind==='plate'?(p[1]<J.kn[0][1]+.05?STEELC:MAILC):kind==='mail'?(p[1]>J.kn[0][1]?MAILC:HOSE):kind==='bare'?SKIN:kind==='robe'?[0,0,0,1,.08]:HOSE;
  case'boot':return kind==='bare'?[.34,.24,.15,0,.1]:BOOTC;
  default:{const y=p[1]-J.hd[1],x=p[0]-J.hd[0];if(x>.055&&y<-.032&&y>-.046&&Math.abs(p[2])<.045)return[.20,.12,.08,0,.1];if(x>.05&&y>.012&&y<.034&&Math.abs(Math.abs(p[2])-.035)<.014)return[.10,.07,.05,0,.6];if((x<-.03||(x<.02&&Math.abs(p[2])>.06&&y<.0&&y>-.06))&&y>-.09&&p[1]>J.sh[0][1]+.06)return kind==='bare'?[.08,.06,.05,0,.3]:[.20,.13,.08,0,.2];return SKIN}}}}
function medMan(q,kind){const m=mesh(),cell=q>1?.019:q?.044:.088,P=medFig(MJ,MK,kind);sculpt(m,P,cell,medCol(MJ,kind),{soft:.022});
 if(q){const f=field(P),bw=boneOf(P,.02);
  if(kind==='light'){/* quiver and strap */tube(m,[[-.14,1.00,.10],[-.19,1.28,.06],[-.20,1.46,.04]],[.045,.048,.052],q>1?8:5,[.30,.18,.09,0,.15],1);if(q>1)for(let k=0;k<5;k++)tube(m,[[-.20+k*.002,1.46,.03+k*.012],[-.215,1.62+k*.01,.02+k*.014]],.006,4,[.80,.72,.55,0,.1],1);strap(m,f,bw,[[.05,1.02,-.16],[.12,1.20,-.05],[.06,1.44,.12],[-.11,1.32,.05],[-.10,1.04,-.13]],.04,LTH,.008)}
  if(kind==='mail'||kind==='plate'){strap(m,f,bw,[[.14,1.04,0],[0,1.03,.17],[-.13,1.02,0],[0,1.03,-.17],[.14,1.04,0]],.06,LTH,.010,{n:24});if(q>1){lathe(m,[.2,1.02,-.05],[1,0,.1],[[0,.02],[.01,.018],[.02,0]],6,BRASS,0)}}
  if(kind==='plate'){for(let s=0;s<2;s++){const g=s?1:-1,S=MJ.sh[s];lathe(m,add(S,[0,.03,g*.02]),[0,1,g*.4],[[-.012,.075],[.012,.072],[.022,.05],[.024,0]],q>1?12:7,STEELC,1)}}
  if(kind==='vill'){strap(m,f,bw,[[.0,1.38,-.15],[.07,1.28,0],[.0,1.38,.15]],.022,ROPE,.006)}
  if(kind==='tunic'||kind==='vill'){box(m,[-.10,.96,.15],[.045,.06,.075],[.30,.20,.11,0,.15],0)}}
 return m}
/* heads */
function hat2(m,k,h,b,q){const c=add(h,[-.012,.05,0]),s=q>1?18:q?10:6;
 if(k==='nasal'){lathe(m,c,[-.02,1,0],[[-.01,.106],[.03,.110],[.10,.092],[.17,.05],[.205,0]],s,STEELC,b);tube(m,[add(h,[.10,.12,0]),add(h,[.118,.01,0]),add(h,[.108,-.04,0])],[.011,.011,.009],5,STEELC,b);if(q)tube(m,[add(h,[.0,-.005,-.108]),add(h,[.10,.03,-.07]),add(h,[.12,.04,0]),add(h,[.10,.03,.07]),add(h,[.0,-.005,.108])],.008,6,IRONM,b)}
 else if(k==='kettle'){lathe(m,add(h,[-.012,.07,0]),[0,1,0],[[-.01,.218],[.01,.222],[.028,.20],[.07,.115],[.145,.085],[.185,.04],[.20,0]],s+4,[.52,.54,.58,0,.9],b)}
 else if(k==='great'){lathe(m,add(h,[-.012,-.10,0]),[0,1,0],[[-.0,.132],[.0,.132],[.20,.132],[.23,.115],[.245,.06],[.25,0]],s+4,STEELC,b);tube(m,[add(h,[.118,.035,-.1]),add(h,[.132,.035,0]),add(h,[.118,.035,.1])],.010,6,[.04,.04,.04,0,.2],b);tube(m,[add(h,[.132,.20,0]),add(h,[.136,.02,0]),add(h,[.13,-.12,0])],.012,5,IRONM,b);if(q)tube(m,[add(h,[.0,.15,0]),add(h,[-.04,.22,0]),add(h,[-.12,.24,0]),add(h,[-.20,.16,0])],[.03,.045,.045,.01],7,[0,0,0,3,.05],b)}
 else if(k==='coif'){lathe(m,add(h,[-.012,.045,0]),[-.01,1,0],[[-.0,.118],[.04,.118],[.10,.10],[.15,.05],[.18,0]],s,MAILC,b);lathe(m,add(h,[-.03,-.02,0]),[-.2,-1,0],[[0,.118],[.05,.125],[.11,.16],[.15,.20]],s,MAILC,b)}
 else if(k==='hood'){lathe(m,add(h,[-.014,.04,0]),[-.03,1,0],[[-.0,.122],[.05,.12],[.11,.10],[.17,.05],[.215,.0]],s,[0,0,0,2,.05],b);lathe(m,add(h,[-.04,-.03,0]),[-.1,-1,0],[[0,.118],[.06,.14],[.10,.17]],s,[0,0,0,2,.05],b)}
 else if(k==='straw'){lathe(m,add(h,[-.012,.06,0]),[0,1,0],[[.0,.24],[.01,.245],[.028,.2],[.04,.12],[.10,.10],[.12,.05],[.13,0]],s+4,STRAW,b)}
 else if(k==='bascinet'){lathe(m,c,[-.04,1,0],[[-.03,.116],[.02,.116],[.10,.098],[.18,.05],[.235,.0]],s,STEELC,b);tube(m,[add(h,[.10,.14,-.0]),add(h,[.13,.04,0]),add(h,[.12,-.06,0])],.012,5,IRONM,b);lathe(m,add(h,[-.03,-.02,0]),[-.2,-1,0],[[0,.12],[.05,.13],[.11,.15]],s,MAILC,b)}
 else if(k==='crown'){lathe(m,add(h,[-.012,.095,0]),[0,1,0],[[-.0,.108],[.045,.112],[.045,.0]],s+2,[.86,.68,.22,0,.9],b);for(let i=0;i<6;i++){const a=i/6*6.283,p=add(h,[-.012+Math.cos(a)*.108,.14,Math.sin(a)*.108]);tube(m,[p,add(p,[0,.07,0])],[.012,.002],4,[.86,.68,.22,0,.9],b)}}
 else if(k==='feather'){lathe(m,add(h,[-.012,.07,0]),[0,1,0],[[-.0,.106],[.04,.108],[.07,.095],[.08,0]],s,[.18,.13,.09,0,.15],b);for(let i=0;i<5;i++){const a=(i-2)*.22,p=add(h,[-.07,.12,(i-2)*.03]);tube(m,[p,add(p,[-.05,.1,(i-2)*.04]),add(p,[-.12,.2,(i-2)*.09])],[.012,.018,.003],5,i%2?[0,0,0,3,.05]:[.92,.9,.84,0,.05],b)}}
 else if(k==='fur'){sculpt(m,[{c:add(h,[-.012,.10,0]),r:[.13,.09,.12],b0:b,k:.03}],q>1?.022:.045,(p)=>[.17+.04*Math.sin(p[1]*110+p[2]*80),.12,.08,0,.05])}
 else if(k==='band'){tube(m,[add(h,[.0,.07,-.105]),add(h,[.095,.075,-.05]),add(h,[.105,.075,.05]),add(h,[.0,.07,.105]),add(h,[-.10,.075,.05]),add(h,[-.105,.075,-.05]),add(h,[0,.07,-.105])],.014,6,[0,0,0,2,.05],b);for(let i=0;i<7;i++){const a=(i-3)*.30,p=add(h,[-.09-Math.abs(i-3)*.012,.11,Math.sin(a)*.1]);tube(m,[p,add(p,[-.07,.12+(3-Math.abs(i-3))*.03,Math.sin(a)*.1]),add(p,[-.16,.22+(3-Math.abs(i-3))*.04,Math.sin(a)*.2])],[.014,.018,.003],5,i%2?[.92,.9,.84,0,.05]:[.55,.12,.08,0,.05],b)}}
 else if(k==='wrap'){sculpt(m,[{c:add(h,[-.012,.085,0]),r:[.128,.07,.122],b0:b,k:.03}],q>1?.022:.045,(p)=>Math.sin(p[1]*150+p[0]*50)>.55?[.55,.5,.42,0,.05]:[0,0,0,2,.05])}
 else if(k==='qing'){lathe(m,add(h,[-.012,.04,0]),[0,1,0],[[-.0,.25],[.015,.25],[.06,.17],[.12,.0]],s+2,[.14,.12,.10,0,.2],b);tube(m,[add(h,[-.012,.19,0]),add(h,[-.05,.17,0]),add(h,[-.14,.0,0]),add(h,[-.19,-.16,0])],[.02,.02,.016,.006],5,[.62,.08,.06,0,.1],b)}
 else if(k==='kepi'){lathe(m,add(h,[-.012,.06,0]),[0,1,0],[[-.0,.108],[.05,.11],[.09,.12],[.095,.125],[.10,0]],s,[0,0,0,1,.08],b);tube(m,[add(h,[.06,.05,-.085]),add(h,[.145,.045,-.04]),add(h,[.155,.045,0]),add(h,[.145,.045,.04]),add(h,[.06,.05,.085])],[.012,.02,.022,.02,.012],5,BLK,b,{flat:.25})}
 else if(k==='bare'){}
 else hat(m,k,h,b,q);
 return m}
/* weapons: weapon space, +Y along the weapon, butt (or grip) near the origin */
const spear=(q,L,B,hd)=>{const m=mesh();tube(m,[[0,B,0],[0,L,0]],.0165,q>1?7:4,WOOD,11);lathe(m,[0,L,0],[0,1,0],[[0,.017],[.05,.030],[.16,.012],[.25,0]],q>1?8:5,BLADE,11);if(q>1)lathe(m,[0,L-.02,0],[0,1,0],[[0,.025],[.01,.022],[.02,0]],8,BRASS,11);return m};
function axeM(q,L,two){const m=mesh();tube(m,[[0,-.18,0],[0,L,0]],.016,q>1?7:4,WOOD,11);slab(m,[[.0,L-.06],[.07,L-.02],[.19,L+.06],[.21,L-.12],[.19,L-.30],[.07,L-.24],[.0,L-.20]],-.011,.011,BLADE,11);if(two)slab(m,[[0,L-.06],[-.05,L-.02],[-.17,L+.05],[-.18,L-.12],[-.17,L-.28],[-.05,L-.24],[0,L-.20]],-.011,.011,BLADE,11);else tube(m,[[0,L-.1],[-.08,L-.1]],[.012,.004],4,IRONM,11);return m}
function maceM(q){const m=mesh();tube(m,[[0,-.15,0],[0,.8,0]],.016,q>1?7:4,WOOD,11);lathe(m,[0,.80,0],[0,1,0],[[-.1,.0],[-.09,.04],[-.04,.07],[.03,.07],[.08,.04],[.1,0]],q>1?10:6,IRONM,11);if(q>1)for(let i=0;i<6;i++){const a=i/6*6.283;tube(m,[[Math.cos(a)*.065,.85,Math.sin(a)*.065],[Math.cos(a)*.1,.86,Math.sin(a)*.1]],[.012,.002],4,IRONM,11)}return m}
function clubM(q){const m=mesh();tube(m,[[0,-.12,0],[0,.35,0],[0,.62,0],[0,.82,0]],[.018,.026,.042,.05],q>1?8:5,[.36,.24,.13,0,.15],11);return m}
function swordM(q){const m=mesh();tube(m,[[0,-.1,0],[0,.10,0]],.016,5,LTH,11);lathe(m,[0,-.115,0],[0,1,0],[[0,.022],[.02,.022],[.03,0]],6,BRASS,11);tube(m,[[0,.105,-.1],[0,.115,0],[0,.105,.1]],.011,5,BRASS,11);tube(m,[[0,.12,0],[.004,.45,0],[0,.82,0],[-.012,1.0,0]],[.022,.02,.013,.002],q>1?6:4,BLADE,11,{flat:.26,up:[0,0,1]});return m}
function bowM(q){const m=mesh(),pts=[];for(let i=0;i<=10;i++){const y=(i/10*2-1)*.72;pts.push([.12*(1-Math.pow(y/.72,2))-.0,y,0])}tube(m,pts,[.008,.012,.016,.018,.019,.02,.019,.018,.016,.012,.008],q>1?6:4,[.42,.28,.14,0,.25],11);tube(m,[[.13,-.06,0],[.13,.06,0]],.024,6,LTH,11);return m}
function bowstring(q){const m=mesh();tube(m,[[0,.72,0],[-.0,.36,0],[0,0,0],[0,-.36,0],[0,-.72,0]],.0045,3,STRING,(x,y,z)=>[13,11,cl(1-Math.abs(y)/.72,0,1)],{});return m}
function arrowM(q){const m=mesh();tube(m,[[-.05,0,0],[.82,0,0]],.006,4,[.72,.62,.44,0,.1],13);lathe(m,[.82,0,0],[1,0,0],[[0,.011],[.04,.006],[.07,0]],5,BLADE,13);if(q)for(const z of[-1,1])tube(m,[[-.05,0,0],[.05,.012,z*.018]],[.004,.002],3,[.9,.9,.85,0,.05],13);return m}
function xbowM(q){const m=mesh();tube(m,[[0,-.05,0],[0,.5,0],[0,1.0,0]],[.03,.034,.026],q>1?7:4,WOOD,11,{flat:1.3,up:[1,0,0]});const pts=[];for(let i=0;i<=8;i++){const z=(i/8*2-1)*.36;pts.push([.07*Math.pow(Math.abs(z)/.36,2)*-1+.0,.80,z])}tube(m,pts,[.008,.012,.016,.018,.018,.018,.016,.012,.008],q>1?6:4,[.30,.20,.11,0,.3],11);tube(m,[[-.07*0-.07,.80,-.36],[-.0,.50,0],[-.07,.80,.36]],.0035,3,STRING,11);if(q)tube(m,[[.03,.52,0],[.03,1.0,0]],.008,4,BLADE,11);return m}
const pickM=q=>{const m=mesh();tube(m,[[0,-.1,0],[0,.95,0]],.017,q>1?7:4,WOOD,11);tube(m,[[.0,.92,-.26],[.03,.97,-.1],[.04,.99,0],[.03,.97,.1],[.0,.92,.26]],[.006,.016,.02,.016,.006],q>1?6:4,IRONM,11);return m};
const hoeM=q=>{const m=mesh();tube(m,[[0,-.1,0],[0,.95,0]],.017,q>1?7:4,WOOD,11);slab(m,[[.0,.95],[.18,.90],[.20,.80],[.0,.84]],-.06,.06,IRONM,11);return m};
const hammerM=q=>{const m=mesh();tube(m,[[0,-.1,0],[0,.6,0]],.017,q>1?7:4,WOOD,11);box(m,[0,.65,0],[.05,.05,.10],IRONM,0);return m};
const staffM=q=>{const m=mesh();tube(m,[[0,-.5,0],[0,1.35,0]],.02,q>1?7:4,WOOD,11);lathe(m,[0,1.35,0],[0,1,0],[[0,.022],[.03,.04],[.08,.03],[.12,0]],8,BRASS,11);return m};
const rodM=q=>{const m=mesh();tube(m,[[0,-.2,0],[.14,.8,0],[.50,1.5,0]],[.014,.012,.005],q>1?5:3,WOOD,11);return m};
const sackM=q=>{const m=mesh();sculpt(m,[{c:[-.18,1.22,.0],r:[.12,.16,.19],b0:1,k:.05}],q>1?.03:.06,()=>[.60,.52,.38,0,.05]);return m};
/* shields: left forearm (bone 6), facing outward (-Z) */
function shieldM(q,kind,B,o){const m=mesh(),C=o||[-.01,1.03,-.34],tm=[0,0,0,1,.10],rim=[0,0,0,2,.12];
 if(kind==='round'){lathe(m,C,[0,0,-1],[[0,.0],[.002,.28],[.016,.285],[.02,.24],[.045,.15],[.055,.06],[.075,.045],[.08,.0]],q>1?18:10,(i)=>i<3?rim:i<6?tm:STEELC,B)}
 else{const x0=C[0],y0=C[1],z=C[2],P=[[x0-.17,y0+.30],[x0+.17,y0+.30],[x0+.19,y0+.12],[x0+.12,y0-.12],[x0,y0-.34],[x0-.12,y0-.12],[x0-.19,y0+.12]];slab(m,P,z-.012,z+.012,tm,B);if(q){slab(m,[[x0-.18,y0+.27],[x0+.18,y0+.27],[x0+.19,y0+.31],[x0-.19,y0+.31]],z-.018,z+.002,rim,B);box(m,[x0,y0+.04,z-.02],[.018,.20,.008],rim,B);box(m,[x0,y0+.12,z-.02],[.13,.018,.008],rim,B)}}
 return m}
/* riders */
function medRider(q,kind){const m=mesh(),cell=q>1?.021:q?.042:.085,P=figure(RJ,RK,{hem:1}),k2=kind==='knight'?'mail':kind==='plate'?'plate':'tunic';sculpt(m,P,cell,medCol(RJ,k2),{soft:.02});
 if(q){const f=field(P),bw=boneOf(P,.02);strap(m,f,bw,[[.14,1.66,0],[.0,1.66,.18],[-.15,1.66,0],[.0,1.66,-.18],[.14,1.66,0]],.05,LTH,.010,{n:24});if(kind==='knight'||kind==='plate')tube(m,[[.02,1.60,-.19],[-.18,1.30,-.36],[-.44,1.0,-.42]],[.022,.022,.016],6,IRONM,0)}
 hat2(m,kind==='plate'?'great':kind==='knight'?'great':kind==='turban'?'wrap':kind==='bow'?'kettle':'nasal',RJ.hd,22,q);return m}
const MEDLIST=[];
for(const k of['tunic','mail','plate','robe','vill','bare','light'])MEDLIST.push(['mt_'+k,'m',q=>medMan(q,k)]);
for(const k of['nasal','kettle','great','coif','hood','straw','bascinet','crown','feather','fur','band','wrap','qing','kepi'])MEDLIST.push(['hm_'+k,'m',q=>hat2(mesh(),k,MJ.hd,2,q)]);
MEDLIST.push(['w_spear','m',q=>spear(q,1.5,-.78)],['w_pike','m',q=>spear(q,2.45,-1.5)],['w_jav','m',q=>spear(q,1.1,-.45)],['w_axe','m',q=>axeM(q,.82,false)],['w_axe2','m',q=>axeM(q,.95,true)],['w_mace','m',maceM],['w_club','m',clubM],['w_sword','m',swordM],['w_bow','m',bowM],['w_string','m',bowstring],['w_arrow','m',arrowM],['w_xbow','m',xbowM],['w_pick','m',pickM],['w_hoe','m',hoeM],['w_hammer','m',hammerM],['w_staff','m',staffM],['w_rod','m',rodM],['sack','m',sackM],
 ['sh_round','m',q=>shieldM(q,'round',6)],['sh_kite','m',q=>shieldM(q,'kite',6)]);
for(const k of['knight','plate','light','turban','bow'])MEDLIST.push(['rm_'+k,'h',q=>medRider(q,k)]);
MEDLIST.push(['shc_round','h',q=>shieldM(q,'round',26,[.12,1.70,-.36])],['shc_kite','h',q=>shieldM(q,'kite',26,[.12,1.70,-.36])]);

/* list of [name, rig, function(detail)]; detail 2 close, 1 middle, 0 far */
const LIST=[...MEDLIST,
 ['horse','h',q=>{const m=mesh(),P=horsePrims();sculpt(m,P,q>1?.027:q?.052:.105,horseCol,{y0:.0,soft:.04});hair(m,q);tack(m,P,q);return m}],
 ['blaze','h',blaze],['reins','h',reins],['saddle','h',q=>{const m=mesh();shabraque(m,horsePrims(),q);return m}],
 ['r_cav','h',q=>riderMesh(q,'cav')],['r_cuir','h',q=>riderMesh(q,'cuir')],['r_lancer','h',q=>riderMesh(q,'lancer')],['r_turban','h',q=>riderMesh(q,'turban')],['r_tri','h',q=>riderMesh(q,'tri')],['sabre','h',sabre],['lance','h',lance],
 ['man','m',q=>manMesh(q,'line')],['officer','m',q=>manMesh(q,'officer')],['lightman','m',q=>manMesh(q,'light')],['sword','m',q=>sabre(q,11)],['sticks','m',sticks],['rifle','m',q=>manMesh(q,'rifle')],['pikeman','m',q=>manMesh(q,'pike')],['earlyman','m',q=>manMesh(q,'early')],['gunner','m',q=>manMesh(q,'gunner')],
 ...['shako','bear','bicorne','turban','cap','tricorn','pot','mitre','slouch'].map(k=>['h_'+k,'m',q=>hat(mesh(),k,MJ.hd,2,q)]),
 ['musket','m',musket],['pike','m',pike],['matchlock','m',matchlock],['ramrod','m',ramrod],['rammer','m',rammer],['linstock','m',linstock],
 ['g_art','art',q=>gunMesh('art',q)],['g_horse','horse',q=>gunMesh('horse',q)],['g_howz','howz',q=>gunMesh('howz',q)],['chest','art',chest]];
return{LIST,pack,far,FAR:{man:.12,officer:.12,lightman:.12,rifle:.12,gunner:.12,horse:.15,saddle:.17,r_cav:.12,r_cuir:.12,r_lancer:.12,r_turban:.12,r_tri:.12,pikeman:.12,earlyman:.12,g_art:.14,g_horse:.14,g_howz:.14,tree0:.95,tree1:.95,tree2:.95},horseClips,manClips,gunClips,GA,GUN,mesh,vert,sculpt,tube,lathe,box,slab,hex,cl,sst,field,mm,mp,rZ,rX,tr,I34,mix,nrm,sub,add,mul}})();

// ================================================================ ANI: sculpted, skinned animals (same method as the Eagle horse)
// One generator turns a species' numbers (body length, leg length, neck, head, horns ...) into a smooth skinned mesh on a shared
// 21-bone four-legged skeleton (body, neck, head, 4 legs x 4 bones, 2 tail bones) with baked idle / graze / walk / trot / gallop clips.
const ANI = (() => {
  const { mm, mp, rZ, rX, tr, I34, cl, sst, mesh, sculpt } = MDL;
  const GAIT = MDL.GA, NB = 21, LEGB = [3, 7, 11, 15];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const hexc = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const HOOFC = [.10, .085, .07, 0, .35], BONEC = [.80, .76, .66, 0, .30], IVORY = [.88, .85, .76, 0, .40], EYEC = [.03, .02, .02, 0, .08], NOSEC = [.07, .055, .05, 0, .30];
  const COAT = [0, 0, 0, 3, .30], DARK = [0, 0, 0, 4, .28], BELLY = [0, 0, 0, 1, .26], ACC = [0, 0, 0, 2, .3];
  const hs = (x, y, z) => { let h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - Math.floor(h); };

  // size of everything, in metres, from the game's own species numbers
  function geo(type, sp) {
    const f = .0975 * sp.sc / 1.34, has = k => (sp.feats || []).some(x => x === k || x.indexOf(k + ':') === 0), get = k => { const x = (sp.feats || []).find(x => x.indexOf(k + ':') === 0); return x ? x.split(':')[1] : null; };
    const bird = !!sp.biped, big = type === 'elephant' || type === 'hippo';
    const chunky = big || has('hippo') || has('tapir') || has('blunt') || has('snout') || has('hump') || type === 'capybara';
    let L = sp.bl * 1.1 * f, D = sp.bh * f * (bird ? .95 : 1);
    let legH = sp.ll * .74 * f * ({ hare: .62, hippo: .85, capybara: .85, boar: .95, peccary: .95, warthog: .95 }[type] || 1) * (bird ? 1.25 : 1);
    if (type === 'hippo') { L *= 1.0; D *= 1.08; } if (type === 'hare') { D *= 1.3; L *= .95; }
    const Wd = D * (chunky ? .47 : .36) * (type === 'hare' ? .9 : 1), yc = legH + D * .5, T = legH + D * .46;
    const nk = sp.nk, nx = nk[0] * f * 1.0, ny = Math.max(-.02 * f * 5, -nk[1] * f * .92), lw = sp.lw * f;
    return { f, has, get, bird, big, chunky, L, D, legH, Wd, yc, T, nx, ny, lw, hl: sp.hl * .62 * f * (type === 'hare' ? .7 : 1), hh: sp.hh * f, ha: sp.ha };
  }

  // ---------------------------------------------------------------- skeleton joints
  function joints(g) {
    const { L, T, bird } = g, tl = T, x0 = (bird ? .10 : .31) * L, h0 = -(bird ? .05 : .34) * L;
    const FJ = [[x0, tl], [x0 - .05 * L, tl * .70], [x0 - .03 * L, tl * .40], [x0 - .035 * L, tl * .145]];
    const HJ = [[h0, tl * .98], [h0 + .09 * L, tl * .72], [h0 - .13 * L, tl * .43], [h0 - .115 * L, tl * .13]];
    if (g.bird) { HJ[1] = [h0 + .09 * L, tl * .70]; HJ[2] = [h0 - .02 * L, tl * .36]; HJ[3] = [h0 - .01 * L, tl * .08]; }
    if (g.big || g.type_pillar) { for (let k = 1; k < 4; k++) { FJ[k][0] = x0 - .01 * L * k; HJ[k][0] = h0 - .005 * L * k; } }
    const zl = g.Wd * (g.bird ? .5 : .62), LZ = [-zl, zl, -zl * .96, zl * .96];
    const fy = Math.min(FJ[3][1] * .7, .05), rx = Math.max(.03, .05 * (L / 1.4));
    return { FJ, HJ, LZ, ft: [FJ[3][0] + rx * 1.35, HJ[3][0] + rx * 1.35], nkP: [x0 + .05 * L, g.yc + g.D * .22, 0], rx };
  }

  // ---------------------------------------------------------------- prims
  function prims(type, sp, g, J) {
    const P = [], { L, D, Wd, yc, T, f, has, get, legH } = g, hd0 = g.bird ? -.05 * L : .38 * L, X = (c, r, b, k, o) => { P.push(Object.assign({ c, r, b0: b, k: k === undefined ? .06 : k, t: 0 }, o)); return P[P.length - 1]; };
    const C = (a, b, r0, r1, bone, k, sz, gg, sx) => { P.push({ a, b, r: [r0, r1], b0: bone, k: k === undefined ? .05 : k, sz: sz || 1, sx: sx || 1, g: gg }); return P[P.length - 1]; };
    const ost0 = type === 'ostrich', bk = D * .14, sl = has('slope'), hump = has('hump');
    // ---- body
    if (g.bird) {
      X([.0, yc + D * .02, 0], [.50 * L, .46 * D, .42 * D * (type === 'turkey' ? .95 : .9)], 0, .1);
      X([-.30 * L, yc + D * .10, 0], [.30 * L, .36 * D, .34 * D], 0, .1); X([.26 * L, yc - D * .02, 0], [.28 * L, .40 * D, .36 * D], 0, .1);
    } else {
      X([.22 * L, yc + (sl ? D * .09 : 0), 0], [.32 * L, .52 * D, Wd * 1.0], 0, bk);
      X([-.04 * L, yc, 0], [.34 * L, .48 * D, Wd * .93], 0, bk);
      X([-.31 * L, yc + (sl ? -D * .07 : D * .01), 0], [.27 * L, .5 * D, Wd * 1.0], 0, bk);
      if (g.has('hippo') || g.big) X([.0, yc - D * .12, 0], [.46 * L, .5 * D, Wd * 1.08], 0, bk);
    }
    if (hump && !g.bird) { const camel = type === 'camel'; X([camel ? .0 : .22 * L, yc + D * (camel ? .52 : .42), 0], [.16 * L * (camel ? 1 : 1.2), .30 * D * (camel ? 1.1 : 1), Wd * (camel ? .55 : .8)], 0, .12); if (camel) X([-.2 * L, yc + D * .5, 0], [.12 * L, .26 * D, Wd * .5], 0, .12); }
    if (has('shaggy')) X([.30 * L, yc + D * .03, 0], [.26 * L, .62 * D, Wd * 1.05], 0, .1, { g: 'fur' });
    // ---- legs (hoofs, thick for big animals)
    const thick = g.big || type === 'hippo', ru = Math.max(.02, g.lw * (thick ? .40 : .52)), rc = ru * (thick ? .86 : .36), rm = ru * (thick ? .90 : .60);
    for (let l = 0; l < 4; l++) {
      if (g.bird && l < 2) continue; const fr = l < 2, JJ = fr ? J.FJ : J.HJ, z = J.LZ[l], b = LEGB[l], ft = fr ? J.ft[0] : J.ft[1];
      const p = k => [JJ[k][0], JJ[k][1], z];
      if (g.bird) {
        const th = type === 'turkey' ? .12 : .14; X([JJ[0][0], JJ[0][1] + D * .05, z * .9], [.2 * L, .24 * D * 1.1, Wd * .34], b, .08);
        C(p(0), p(1), th * g.D * .55, th * g.D * .34, b, .08); C(p(1), p(2), g.D * (ost0 ? .115 : .085) * (type === 'turkey' ? 1.2 : 1), g.D * (ost0 ? .07 : .05), b + 1, .04, 1, 'leg'); C(p(2), p(3), g.D * (ost0 ? .07 : .05), g.D * (ost0 ? .055 : .04), b + 2, .03, 1, 'leg');
        for (const dz of [-1, 0, 1]) C([JJ[3][0], JJ[3][1] * .9, z + dz * .02], [JJ[3][0] + (type === 'turkey' ? .10 : .13) * L * (dz ? .8 : 1), .012, z + dz * .05], g.D * .035, g.D * .02, b + 3, .02, 1, 'leg');
        continue;
      }
      if (fr) { X([JJ[0][0], JJ[0][1] + D * .02, z * .95], [.13 * L, .26 * D, Wd * .42], b, .07); } else { X([JJ[0][0], JJ[0][1] + D * .05, z * .92], [.17 * L * (type === 'hare' ? 1.5 : 1), .30 * D * (type === 'hare' ? 1.5 : 1), Wd * .48 * (type === 'hare' ? 1.3 : 1)], b, .08); }
      C(p(0), p(1), ru * 1.12, ru * .82, b, .09); C(p(1), p(2), rm * 1.05, rm * .9, b + 1, .05, 1, 'leg');
      if (thick) { C(p(2), p(3), rc, rc * .95, b + 2, .04, 1, 'leg'); }
      else { C(p(2), p(3), rc * 1.25, rc, b + 2, .03, 1, 'leg'); X([JJ[2][0], JJ[2][1], z], [rc * 1.5, rc * 1.5, rc * 1.4], b + 2, .03, { g: 'leg' }); }
      const fx = ft, fw = thick ? rc * 1.15 : rc * 1.45, fh = thick ? .06 : rc * .9;
      C(p(3), [(JJ[3][0] + fx) / 2, JJ[3][1] * .45, z], fw * .95, fw * 1.0, b + 3, .03, 1, 'leg'); C([(JJ[3][0] + fx) / 2, JJ[3][1] * .45, z], [fx, fh * .4, z], fw, fw * 1.0, b + 3, .025, 1, 'hoof', 1); X([fx - fw * .3, fh * .55, z], [fw * 1.15, fh * .6, fw * 1.0], b + 3, .02, { g: 'hoof' });
    }
    // ---- neck and head
    const nb = J.nkP, top = [nb[0] + g.nx, nb[1] + g.ny, 0], neckR = Math.max(.03, D * (g.has('longface') ? .26 : .30) * (thickN(type)));
    const sneck = type === 'camel' || type === 'ostrich' || type === 'giraffe' && false;
    if (g.bird) {
      const ost = type === 'ostrich', nbp = [.28 * L, yc + D * .2, 0], tp = [nbp[0] + g.nx * .9, nbp[1] + g.ny * 1.0, 0];
      J.nkP = nbp; J.hdP = tp; const mid = [nbp[0] + (tp[0] - nbp[0]) * .5 - (ost ? .03 : -.02) * L, nbp[1] + (tp[1] - nbp[1]) * .5, 0];
      C(nbp, mid, D * (ost ? .20 : .15), D * (ost ? .11 : .09), 1, .08); C(mid, tp, D * (ost ? .11 : .09), D * (ost ? .085 : .07), 1, .05);
      X([tp[0] + .02 * L, tp[1] + .0, 0], [D * (ost ? .12 : .09), D * (ost ? .075 : .075), D * (ost ? .07 : .06)], 2, .04);
      C([tp[0] + D * .05, tp[1] - .01, 0], [tp[0] + D * (ost ? .24 : .17), tp[1] - D * .02, 0], D * .04, D * .025, 2, .02, 1, 'beak');
      for (const s of [-1, 1]) X([tp[0] + .03 * L, tp[1] + D * .025, s * D * .055], [D * .022, D * .022, D * .015], 2, .01, { g: 'eye' });
      if (type === 'turkey') { C([tp[0] + D * .12, tp[1] - D * .06, 0], [tp[0] + D * .16, tp[1] - D * .22, 0], D * .03, D * .025, 2, .03, 1, 'wattle'); X([tp[0] + D * .02, tp[1] + D * .1, 0], [D * .05, D * .05, D * .03], 2, .03, { g: 'wattle' }); }
      // wings are rigid with the body
      for (const s of [-1, 1]) X([-.05 * L, yc + D * .06, s * D * .36], [.30 * L, .28 * D, D * .1], 0, .06, { g: 'wing' });
      // tail
      if (type === 'ostrich') { for (let i = -2; i <= 2; i++) C([-.55 * L, yc + D * .22, 0], [-.85 * L, yc + D * (.36 + .1 * (2 - Math.abs(i)) / 2), i * D * .12], D * .09, D * .03, 0, .08, 1, 'plume'); }
      else { X([-.52 * L, yc + D * .55, 0], [D * .03, D * .52, D * .50], 0, .08, { t: -.3, g: 'plume' }); X([-.47 * L, yc + D * .2, 0], [.10 * L, D * .16, D * .24], 0, .06); }
      return P;
    }
    // neck chain (two segments for a smooth curve)
    const mid = [nb[0] + (top[0] - nb[0]) * .5, nb[1] + (top[1] - nb[1]) * .5 + (sneck || type === 'camel' ? D * .15 : 0), 0];
    if (type === 'camel') { mid[0] -= .08 * L; mid[1] += .1; }
    C(nb, mid, neckR * 1.25, neckR * 1.0, 1, .09); C(mid, top, neckR * 1.0, neckR * .72, 1, .08); J.hdP = top;
    // chest-neck blend
    X([nb[0] - .02 * L, nb[1] - D * .15, 0], [.12 * L, .26 * D, Wd * .88], 1, .1);
    // ---- head
    const ha = g.ha + (has('longface') ? .35 : type === 'giraffe' ? -.1 : 0), dir = [Math.cos(ha), -Math.sin(ha), 0], hl = g.hl * (has('longface') ? 1.18 : 1) * (type === 'hippo' ? .85 : 1) * (type === 'elephant' ? 1.0 : 1);
    const hr0 = Math.max(.03, g.hh * .30) * (type === 'hippo' ? 1.5 : type === 'elephant' ? 1.7 : 1), snoutK = (has('snout') || has('tapir') || has('blunt')) ? .70 : has('bignose') ? .85 : type === 'hippo' ? .98 : type === 'elephant' ? .55 : .62;
    const hb = top, hm = add(hb, mul(dir, hl * .45)), ht = add(hb, mul(dir, hl));
    X(add(hb, mul(dir, hl * .08)), [hr0 * 1.25, hr0 * 1.12, hr0 * 1.0 * (type === 'hippo' ? 1.5 : 1)], 2, .05);
    C(hb, hm, hr0 * 1.05, hr0 * .78, 2, .06, type === 'hippo' ? 1.7 : 1); C(hm, ht, hr0 * .78, hr0 * snoutK * (type === 'hippo' ? 1.05 : 1), 2, .05, type === 'hippo' ? 1.6 : 1.0);
    if (has('snout') || has('tapir')) { X(add(ht, mul(dir, hr0 * .1)), [hr0 * .34, hr0 * .5, hr0 * .62], 2, .03, { g: 'nose' }); }
    else if (type === 'hippo') { X(add(ht, mul(dir, -hr0 * .1)), [hr0 * .7, hr0 * 1.05, hr0 * 1.6], 2, .08); for (const s of [-1, 1]) X(add(add(ht, mul(dir, -hr0 * .5)), [0, hr0 * .8, s * hr0 * .7]), [hr0 * .2, hr0 * .2, hr0 * .2], 2, .03); }
    else if (type !== 'elephant') X(add(ht, mul(dir, hr0 * .08)), [hr0 * .32, hr0 * .32, hr0 * snoutK * .82], 2, .03, { g: 'nose' });
    if (has('bignose')) { X(add(ht, mul(dir, -hr0 * .1)), [hr0 * .75, hr0 * .85, hr0 * .72], 2, .08); }
    if (type === 'elephant') {
      let p0 = add(ht, mul(dir, -.02)), seg = [[p0[0] + .05, p0[1] - .12], [p0[0] + .10, p0[1] - .45], [p0[0] + .17, p0[1] - .76]], pr = p0, rr = [hr0 * .55, hr0 * .42, hr0 * .32, hr0 * .22];
      seg.forEach((q, i) => { const pq = [q[0], Math.max(.1, q[1] - (D < 1 ? 0 : 0)), 0]; C(pr, pq, rr[i], rr[i + 1], 2, .06); pr = pq; });
      for (const s of [-1, 1]) { C([hb[0] + hl * .55, hb[1] - hr0 * 1.0, s * hr0 * .8], [hb[0] + hl * 1.02, hb[1] - hr0 * 2.5, s * hr0 * 1.2], hr0 * .20, hr0 * .045, 2, .03, 1, 'tusk'); }
      for (const s of [-1, 1]) X([hb[0] - hr0 * .1, hb[1] + hr0 * .1, s * hr0 * 2.0], [hr0 * .34, hr0 * 1.9, hr0 * .08], 2, .06, { t: .12, g: 'ear' });
    }
    if (type === 'hippo') for (const s of [-1, 1]) { C(add(ht, [-hr0 * .2, -hr0 * .6, s * hr0 * .8]), add(ht, [hr0 * .05, -hr0 * 1.1, s * hr0 * .95]), hr0 * .1, hr0 * .08, 2, .02, 1, 'tusk'); }
    if (has('tusks') || has('tusksBig')) { const big = has('tusksBig'); for (const s of [-1, 1]) { C(add(ht, [-hr0 * .2, -hr0 * .55, s * hr0 * .5]), add(ht, [hr0 * (big ? .5 : .2), hr0 * (big ? .55 : .3), s * hr0 * (big ? .85 : .6)]), hr0 * (big ? .13 : .1), hr0 * .03, 2, .02, 1, 'tusk'); } }
    // eyes
    for (const s of [-1, 1]) X(add(add(hb, mul(dir, hl * .22)), [0, hr0 * .3, s * hr0 * (type === 'hippo' ? 1.2 : .9)]), [hr0 * .2, hr0 * .2, hr0 * .15], 2, .01, { g: 'eye' });
    // ears
    const ear = g.hh * .30, E = sp.ears;
    for (const s of [-1, 1]) {
      const eb = add(hb, [-hl * .02, hr0 * .85, s * hr0 * .5]);
      if (E === 'leaf') C(eb, add(eb, [-ear * .5, ear * 1.0, s * ear * .6]), ear * .30, ear * .12, 2, .03, .35, 'ear');
      else if (E === 'long') C(eb, add(eb, [-ear * .5, ear * 4.2, s * ear * .45]), ear * .42, ear * .26, 2, .03, .38, 'ear');
      else if (E === 'tri') C(eb, add(eb, [-ear * .4, ear * .85, s * ear * .35]), ear * .28, ear * .06, 2, .03, .45, 'ear');
      else if (E === 'small' || E === 'round') X(add(eb, [0, ear * .15, s * ear * .15]), [ear * .22, ear * .30, ear * .12], 2, .03, { g: 'ear' });
    }
    // ---- horns / antlers
    const hornC = (ba, tip, w) => { C(ba, tip, w, w * .25, 2, .02, 1, 'horn'); };
    const tp = add(hb, mul(dir, hl * .12)), ht0 = [tp[0], tp[1] + hr0 * 1.0, 0];
    const antlers = has('antlers') && type !== 'deer' ? get('antlers') || 'x' : type === 'deer' ? 'small' : null;
    if (antlers) {
      const sc = antlers === 'palm' ? 1.5 : antlers === 'big' ? 1.6 : 1.0, ah = g.hh * .9 * sc;
      for (const s of [-1, 1]) {
        let p0 = [ht0[0] - hr0 * .1, ht0[1], s * hr0 * .5], p1 = [p0[0] - ah * .22, p0[1] + ah * .55, s * ah * .35], p2 = [p1[0] - ah * .05, p1[1] + ah * .5, s * ah * .55], p3 = [p2[0] + ah * .30, p2[1] + ah * .45, s * ah * .45];
        const w = Math.max(.012, hr0 * .15);
        C(p0, p1, w, w * .8, 2, .02, 1, 'horn'); C(p1, p2, w * .8, w * .65, 2, .02, 1, 'horn'); C(p2, p3, w * .65, w * .25, 2, .02, 1, 'horn');
        C(p1, [p1[0] + ah * .35, p1[1] + ah * .35, s * ah * .12], w * .6, w * .18, 2, .02, 1, 'horn');
        if (antlers === 'big') { C(p2, [p2[0] + ah * .35, p2[1] + ah * .3, s * ah * .6], w * .6, w * .2, 2, .02, 1, 'horn'); C(p1, [p1[0] - ah * .25, p1[1] + ah * .2, s * ah * .45], w * .55, w * .18, 2, .02, 1, 'horn'); }
        if (antlers === 'palm') { X([p2[0] + ah * .1, p2[1] + ah * .12, s * (ah * .85)], [ah * .38, ah * .52, ah * .05], 2, .05, { t: .35 * s, g: 'horn' }); }
      }
    }
    const hn = get('horns') || (has('horns') ? 'x' : null);
    if (hn) {
      const hw = Math.max(.014, hr0 * .17), hlen = g.hh * (hn === 'short' ? .55 : hn === 'straight' ? 2.3 : hn === 'lyre' ? 1.3 : hn === 'spiral' ? 2.2 : hn === 'back' ? 2.4 : hn === 'curved' ? 1.0 : 1.0);
      for (const s of [-1, 1]) {
        const b = [ht0[0] - hr0 * .15, ht0[1] - hr0 * .05, s * hr0 * .48];
        if (hn === 'short') { const m = [b[0] - hlen * .1, b[1] + hlen * .5, s * hlen * .5], t = [m[0] + hlen * .18, m[1] + hlen * .5, s * hlen * .45]; C(b, m, hw * 1.2, hw * .9, 2, .02, 1, 'horn'); C(m, t, hw * .9, hw * .2, 2, .02, 1, 'horn'); }
        else if (hn === 'straight') { C(b, [b[0] - hlen * .45, b[1] + hlen * .88, s * hlen * .08], hw, hw * .15, 2, .02, 1, 'horn'); }
        else if (hn === 'back') { const m = [b[0] - hlen * .25, b[1] + hlen * .42, s * hlen * .1], t = [m[0] - hlen * .38, m[1] + hlen * .1, s * hlen * .12], t2 = [t[0] - hlen * .2, t[1] - hlen * .12, s * hlen * .12]; C(b, m, hw * 1.2, hw, 2, .02, 1, 'horn'); C(m, t, hw, hw * .7, 2, .02, 1, 'horn'); C(t, t2, hw * .7, hw * .2, 2, .02, 1, 'horn'); }
        else if (hn === 'lyre') { const m = [b[0] - hlen * .1, b[1] + hlen * .5, s * hlen * .45], t = [m[0] + hlen * .05, m[1] + hlen * .45, s * hlen * .2], t2 = [t[0] + hlen * .18, t[1] + hlen * .25, s * hlen * .05]; C(b, m, hw, hw * .85, 2, .02, 1, 'horn'); C(m, t, hw * .85, hw * .55, 2, .02, 1, 'horn'); C(t, t2, hw * .55, hw * .12, 2, .02, 1, 'horn'); }
        else if (hn === 'spiral') { let pr = b; for (let i = 1; i <= 7; i++) { const t = i / 7, a = t * 8.6, rr = hlen * (.16 * (1 - t * .5)), q = [b[0] - hlen * .28 * t + Math.cos(a) * rr * .6, b[1] + hlen * .95 * t, s * (hlen * .22 * t + Math.sin(a) * rr)]; C(pr, q, hw * (1 - t * .75), hw * (1 - (i / 7 + .14) * .75) + .002, 2, .02, 1, 'horn'); pr = q; } }
        else if (hn === 'curved') { const m = [b[0] + hlen * .0, b[1] + hlen * .05, s * hlen * .7], t = [m[0] - hlen * .1, m[1] + hlen * .55, s * hlen * .75]; C(b, m, hw * 1.2, hw, 2, .03, 1, 'horn'); C(m, t, hw, hw * .2, 2, .02, 1, 'horn'); }
        else { C(b, [b[0], b[1] + hlen, s * hlen * .3], hw, hw * .2, 2, .02, 1, 'horn'); }
      }
    }
    if (type === 'bison') for (const s of [-1, 1]) { const b = [ht0[0] - hr0 * .1, ht0[1] - hr0 * .1, s * hr0 * .7], m = [b[0], b[1] + hr0 * .2, s * hr0 * 1.7], t = [m[0] + hr0 * .2, m[1] + hr0 * .9, s * hr0 * 1.8]; C(b, m, hr0 * .22, hr0 * .18, 2, .03, 1, 'horn'); C(m, t, hr0 * .18, hr0 * .04, 2, .02, 1, 'horn'); }
    if (has('ossicones')) for (const s of [-1, 1]) { const b = [ht0[0] - hr0 * .2, ht0[1] - hr0 * .1, s * hr0 * .4]; C(b, [b[0] - hr0 * .1, b[1] + hr0 * 1.2, s * hr0 * .2], hr0 * .16, hr0 * .13, 2, .02, 1, 'horn'); X([b[0] - hr0 * .1, b[1] + hr0 * 1.3, s * hr0 * .2], [hr0 * .22, hr0 * .22, hr0 * .22], 2, .02, { g: 'dark' }); }
    if (has('beard')) C(add(hb, mul(dir, hl * .85)), add(add(hb, mul(dir, hl * .8)), [0, -hr0 * 1.3, 0]), hr0 * .13, hr0 * .02, 2, .03, 1, 'fur');
    if (has('bell')) X(add(hb, [-hr0 * .4, -hr0 * 1.9, 0]), [hr0 * .28, hr0 * .85, hr0 * .22], 1, .06, { g: 'fur' });
    // ---- mane / bristles along the neck and back
    if (has('mane') || has('bristle')) {
      const n = has('bristle') ? 9 : 12, rs = has('bristle') ? .0 : 1;
      for (let i = 0; i < n; i++) { const t = i / (n - 1), x = hb[0] + (nb[0] - hb[0]) * t, y = hb[1] + (nb[1] - hb[1]) * t, ln = has('mane') && type === 'warthog' ? 1.8 : 1.0; X([x - .02, y + neckR * .75 + (has('bristle') ? .01 : 0), 0], [neckR * .6 * ln, neckR * (has('bristle') ? .55 : .85), neckR * .24], 1, .04, { g: 'mane' }); }
      if (has('bristle') || type === 'warthog') for (let i = 0; i < 8; i++) { const x = nb[0] - (i / 7) * .62 * L; X([x, yc + D * (.46 - i * .01), 0], [.045 * L, D * .13, D * .08], 0, .04, { g: 'mane' }); }
      if (type === 'zebra' || type === 'horse' || type === 'wildebeest') { }
    }
    // ---- tail
    const tb = [-.52 * L, yc + D * .26, 0], tt = sp.tail, tn = tt === 'long' ? .3 * L * 2.0 : tt === 'tuft' ? .5 * L : tt === 'curl' ? .15 * L : tt === 'short' ? .10 * L : tt === 'thin' ? .55 * L : tt === 'up' ? .3 * L : tt === 'puff' ? .06 * L : 0;
    if (tn > 0) {
      const tw = tt === 'long' ? D * .07 : tt === 'thin' ? D * .035 : tt === 'puff' ? D * .1 : D * .05;
      if (tt === 'up') { C(tb, [tb[0] - .06 * L, tb[1] + .22 * L, 0], tw, tw * .6, 19, .03); C([tb[0] - .06 * L, tb[1] + .22 * L, 0], [tb[0] + .03 * L, tb[1] + .34 * L, 0], tw * .6, tw * .3, 20, .03); X([tb[0] + .03 * L, tb[1] + .36 * L, 0], [.03 * L, .06 * L, .03 * L], 20, .03, { g: 'mane' }); }
      else if (tt === 'puff') { X([tb[0] - .03 * L, tb[1] - D * .06, 0], [tw * 1.4, tw * 1.3, tw * 1.3], 19, .03, { g: 'puff' }); }
      else if (tt === 'curl') { C(tb, [tb[0] - tn * .6, tb[1] + tn * .5, 0], tw, tw * .7, 19, .03); C([tb[0] - tn * .6, tb[1] + tn * .5, 0], [tb[0] - tn * .2, tb[1] + tn * .9, 0], tw * .7, tw * .4, 20, .03); }
      else { const seg1 = [tb[0] - tn * .45, tb[1] - tn * .4, 0], seg2 = [seg1[0] - tn * .1, seg1[1] - tn * .75, 0]; C(tb, seg1, tw * 1.3, tw, 19, .04, 1, tt === 'long' ? 'hair' : undefined); C(seg1, seg2, tw, tw * .55, 20, .04, 1, tt === 'long' ? 'hair' : undefined); if (tt === 'tuft' || tt === 'long') X([seg2[0] - tn * .02, seg2[1] - tn * .08, 0], [tw * 1.0, tn * (tt === 'long' ? .3 : .22), tw * 1.0], 20, .04, { g: 'hair' }); }
    }
    return P;
  }
  const thickN = t => ({ elephant: 1.5, hippo: 1.4, giraffe: .55, camel: .85, boar: 1.1, warthog: 1.1, peccary: 1.1, bison: 1.25, moose: 1.1, tapir: 1.1, capybara: 1.1, hare: .8 }[t] || 1);

  // ---------------------------------------------------------------- colour
  function colour(type, sp, g, J) {
    const { has, get, L, D, yc, T, Wd } = g;
    const spot = (x, y, z) => { const s = .2 * D / .7 + .06, ix = Math.floor(x / s), iy = Math.floor(y / s), iz = Math.floor(z / s); let best = 9; for (let a = -1; a <= 1; a++)for (let b = -1; b <= 1; b++)for (let c = -1; c <= 1; c++) { const cx = ix + a, cy = iy + b, cz = iz + c, px = (cx + hs(cx, cy, cz) * .7 + .15) * s, py = (cy + hs(cy, cz, cx) * .7 + .15) * s, pz = (cz + hs(cz, cx, cy) * .7 + .15) * s, d = Math.hypot(px - x, py - y, pz - z) / s; if (d < best) best = d; } return best; };
    return (p, q, n) => {
      const [x, y, z] = p, gg = q.g;
      if (gg === 'eye') return EYEC; if (gg === 'hoof') return HOOFC; if (gg === 'horn' || gg === 'tusk') return gg === 'tusk' ? IVORY : (type === 'oryx' || type === 'ibex' || type === 'wildebeest' || type === 'bison' || type === 'blackbuck' || type === 'nilgai' || type === 'saiga' || type === 'gazelle' ? [.12, .10, .08, 0, .45] : BONEC);
      if (gg === 'beak') return type === 'ostrich' ? [.62, .55, .45, 0, .3] : [.55, .40, .20, 0, .3]; if (gg === 'wattle') return [.62, .08, .06, 0, .25]; if (gg === 'nose') return NOSEC;
      if (gg === 'leg' && g.bird) return ACC; if (gg === 'plume') return type === 'ostrich' ? [.93, .92, .88, 0, .15] : DARK; if (gg === 'wing') return type === 'ostrich' ? DARK : COAT; if (gg === 'ear' && type === 'elephant') return COAT;
      if (gg === 'mane' || gg === 'hair' || gg === 'fur') return type === 'bison' || type === 'wildebeest' || type === 'warthog' || type === 'zebra' || type === 'horse' ? DARK : COAT;
      if (gg === 'puff') return BELLY; if (gg === 'dark') return DARK;
      if (g.bird) { if (type === 'ostrich') { if (y < J.HJ[1][1] * .85 && Math.abs(x) < .3 * L && y < yc - D * .3 && x > -.2 * L) return ACC; if (y < yc - D * .55 && !(q.b0 === 0)) return ACC; if (q.b0 === 1 && y < yc + D * .6) return ACC; if (q.b0 === 1 || q.b0 === 2) return ACC; return n[1] < -.3 && Math.abs(z) < D * .4 && x > -.3 * L ? BELLY : COAT; } return q.b0 === 1 || q.b0 === 2 ? ACC : (n[1] < -.4 ? BELLY : COAT); }
      if (type === 'zebra') { if (n[1] < -.45) return BELLY; if (y < T * .95 && q.b0 > 2 && q.b0 < 19) return Math.sin(y * 28 + (z > 0 ? 1.3 : 0)) > .3 ? DARK : COAT; return Math.sin(x * 14 + .7 * Math.sin(y * 9 + z * 3)) > .1 ? DARK : COAT; }
      if (type === 'giraffe') { if (q.b0 === 2 && (q.g === 'nose' || x > J.hdP[0] + g.hl * .6)) return DARK; const d = spot(x, y, z); return d < .38 ? DARK : COAT; }
      if (has('spots')) { }
      if (has('hippo') && (n[1] < -.5)) return BELLY;
      // face / head
      if (q.b0 === 2) { if (has('facemask') && x > J.hdP[0] + g.hl * .35) return DARK; if (has('blackbuck') && n[1] > .0) return DARK; if (type === 'hare') return n[1] < -.5 ? BELLY : COAT; if (type === 'tapir') return x > J.hdP[0] + g.hl * .55 ? [.78, .76, .72, 0, .3] : DARK; return n[1] < -.62 ? BELLY : (has('dark') || has('snout') || type === 'zebra' ? DARK : COAT); }
      if (q.b0 === 1 && has('whiteneck')) return BELLY;
      if (has('throatpatch') && q.b0 === 1 && n[1] < -.1) return BELLY;
      if (q.b0 >= 3 && q.b0 < 19) { // legs
        if (has('dark') && y < T * .45) return DARK; if (type === 'zebra') return COAT; if (type === 'blackbuck' || type === 'gazelle' || type === 'saiga' || type === 'oryx') return y < T * .5 ? (type === 'oryx' ? DARK : BELLY) : COAT;
        if (type === 'tapir' || type === 'peccary' || type === 'boar' || type === 'warthog' || type === 'bison' || type === 'wildebeest' || type === 'moose') return y < T * .6 ? DARK : COAT; return y < T * .38 && type !== 'camel' && type !== 'hippo' && type !== 'elephant' ? DARK : COAT;
      }
      if (type === 'tapir' && x < .3 * L && x > -.45 * L && n[1] > -.2) return n[1] > .25 && Math.abs(x) < .25 * L ? [.82, .80, .76, 0, .3] : DARK;
      if (type === 'tapir') return x > .35 * L || x < -.4 * L ? DARK : [.80, .78, .74, 0, .3];
      if (has('rump') && x < -.38 * L && y > yc - D * .15) return BELLY;
      if (has('flank') && Math.abs(y - (yc - D * .18)) < D * .09 && Math.abs(z) > Wd * .6) return DARK;
      if (has('blackbuck') && n[1] > .1) return DARK;
      if (has('collar') && x > .3 * L && x < .42 * L && n[1] > -.2) return BELLY;
      if (n[1] < -.38 && q.b0 < 3) return BELLY;
      if (has('shaggy') && x > .05 * L) return DARK; if (has('stripes')) return COAT;
      if (q.b0 === 1 && (type === 'moose' || type === 'bison' || type === 'wildebeest' || type === 'warthog')) return DARK;
      return COAT;
    };
  }

  // ---------------------------------------------------------------- clips
  const FNM = ['stand', 'walk', 'trot', 'gallop'];
  function stride(l, ph, g) { ph -= Math.floor(ph); const st = g.st, A = l < 2 ? g.A : g.AH, on = ph < st, s = on ? ph / st : (ph - st) / (1 - st), sw = on ? A[0] + (A[1] - A[0]) * s : A[1] + (A[0] - A[1]) * (.5 - .5 * Math.cos(Math.PI * s)), fx = on ? 0 : Math.sin(Math.PI * Math.pow(s, .8)), ld = on ? Math.sin(Math.PI * s) : 0;
    return l < 2 ? [sw * .55, sw * .55 + fx * g.E, -fx * g.K, on ? ld * .38 - .12 * sst(.75, 1, s) : -fx * g.F] : [sw + fx * g.H, -fx * g.K * .85 + (on ? .10 * (s - .5) : 0), fx * g.K * .80 + (on ? -.12 * (s - .5) : 0), on ? ld * .34 : -fx * g.F]; }
  function clips(g, J) {
    const F = [], Cc = {}, put = (nm, n, fn) => { Cc[nm] = { o: F.length, n }; for (let i = 0; i < n; i++) F.push(fn(i / n)); };
    const Sz = g.L / 1.4, bird = g.bird, ZS = [0, 0, 0, 0], hop = g.type === 'hare';
    const legPose = (l, a) => { const fr = l < 2, JJ = fr ? J.FJ : J.HJ, z = J.LZ[l], R = []; let M = I34(); for (let k = 0; k < 4; k++) { M = mm(M, rZ(a[k], [JJ[k][0], JJ[k][1], z])); R.push(M); } const hx = fr ? J.ft[0] : J.ft[1], y = Math.min(mp(M, [hx + J.rx, 0, z])[1], mp(M, [hx - J.rx * .8, 0, z])[1]); return [R, y]; };
    const piv = [-.05 * g.L, g.yc, 0], tb = [-.52 * g.L, g.yc + g.D * .26, 0], tb2 = [tb[0] - .2 * g.L, tb[1] - .1 * g.L, 0];
    const build = (ang, o) => {
      const out = [], LP = []; let low = 9; for (let l = 0; l < 4; l++) { if (bird && l < 2) { LP.push([I34(), I34(), I34(), I34()]); continue; } const [R] = legPose(l, ang[l]); LP.push(R); }
      const rp = rZ(o.pit || 0, piv);
      for (let l = 0; l < 4; l++) { if (bird && l < 2) continue; const hx = l < 2 ? J.ft[0] : J.ft[1]; for (const d of [J.rx, -J.rx * .8]) low = Math.min(low, mp(mm(rp, LP[l][3]), [hx + d, 0, J.LZ[l]])[1]); }
      const root = mm(tr(0, (o.air || 0) - low, 0), rp); out[0] = root; out[1] = mm(root, rZ(o.nk || 0, J.nkP)); out[2] = mm(out[1], rZ(o.hd || 0, J.hdP));
      for (let l = 0; l < 4; l++) for (let k = 0; k < 4; k++) out[LEGB[l] + k] = mm(root, LP[l][k]);
      out[19] = mm(root, mm(rZ(-(o.tl || 0), tb), rX(o.ts || 0, tb))); out[20] = mm(out[19], mm(rZ(-(o.tl2 || 0), tb2), rX((o.ts || 0) * .8, tb2))); return out;
    };
    const FS = bird ? { A: [.42, -.46], AH: [.34, -.38] } : null;
    put('idle', 32, t => { const a = t * 6.2832, s = Math.sin(a); return build([[0, 0, 0, 0], [0, 0, 0, 0], ZS, [.10, -.10, .02, -.2 * 0]], { nk: .05 * s - .02, hd: -.05 * s + .04 * Math.sin(a * 2), ts: .16 * Math.sin(a * 2), tl: .03 * s, tl2: .05 * Math.sin(a + 1) }); });
    put('graze', 40, t => { const a = t * 6.2832, s = Math.sin(a), dip = .5 + .5 * Math.sin(a * 1 - 1.4), k = g.legH > .5 ? 1 : .6; return build([[.0, 0, 0, 0], [.0, 0, 0, 0], ZS, ZS], { nk: .30 * k + .15 * k * dip * Math.sin(a * 3) * .3, hd: .52 * k + .1 * Math.sin(a * 3) * dip, ts: .2 * Math.sin(a * 2), tl: .04 * s, tl2: .06 * Math.sin(a + 1), pit: .02 }); });
    const gait = nm => { const gt = Object.assign({}, GAIT[nm]); put(nm, gt.n, t => { const a = t * 6.2832, gl = nm === 'gallop', ang = [0, 1, 2, 3].map(l => stride(l, t + 1 - gt.ph[l], gt)); if (bird) { ang[0] = [0, 0, 0, 0]; ang[1] = [0, 0, 0, 0]; }
      return build(ang, { pit: gt.pit * Math.sin(a + (gl ? 2.6 : 0)) * (hop ? 1.6 : 1), air: (gl ? .17 * Sz * Math.pow(Math.max(0, Math.sin(a - 4.75)), 1) : nm === 'trot' ? .03 * Sz * (1 + Math.sin(a * 2)) : 0) * (hop ? 1.8 : 1), nk: gt.nk * Math.sin(gl ? a + .6 : a * 2) + (gl ? -.22 : nm === 'trot' ? .02 : -.03) * (g.type === 'giraffe' ? .4 : 1) * (bird ? 1 : 1), hd: -gt.nk * .6 * Math.sin(gl ? a + .6 : a * 2) + (gl ? .15 : 0), tl: gl ? .6 + .1 * Math.sin(a) : nm === 'trot' ? .25 : .05, tl2: gl ? .3 + .2 * Math.sin(a - 1) : .1 + .06 * Math.sin(a * 2), ts: .10 * Math.sin(a) }); }); };
    gait('walk'); gait('trot'); gait('gallop');
    return { F, C: Cc, n: NB, lens: { walk: GAIT.walk.len * g.T / 1.15, trot: GAIT.trot.len * g.T / 1.15, gallop: GAIT.gallop.len * g.T / 1.15 } };
  }

  // ---------------------------------------------------------------- build everything for one species
  const CACHE = {};
  function species(type, sp) {
    if (CACHE[type]) return CACHE[type];
    const g = geo(type, sp); g.type = type; const J = joints(g), P = prims(type, sp, g, J), colf = colour(type, sp, g, J), cl0 = clips(g, J);
    const cell0 = [.105, .052, .027].map(c => c * cl(g.L / 1.4, .3, 2.1) * (g.bird ? .75 : 1));
    const rec = { g, J, P, colf, clips: cl0, build: q => { const m = mesh(); sculpt(m, P, cell0[q], colf, { y0: .0, soft: .04 }); return m; } };
    return CACHE[type] = rec;
  }
  return { species, geo };
})();

// ================================================================ NAP: Napoleonic unit renderer (sculpted skins + baked animation), ported from Eagle & Empire Battles
const NAP = (() => {
  const { cl, sst, hex } = MDL;
  const IST = 48;
  let ok = null, MSn = {}, RIGn = {}, todo = null, PGn = {}, built = 0, total = 0;
  const VS = `#version 300 es
precision highp float;precision highp int;
layout(location=0) in vec3 aP;layout(location=1) in vec4 aN;layout(location=2) in vec4 aC;layout(location=3) in uvec4 aB;
layout(location=4) in vec4 iA;layout(location=5) in vec4 iF;layout(location=6) in vec4 i0;layout(location=7) in vec4 i1;layout(location=8) in vec4 i2;layout(location=9) in vec4 i3;
uniform mat4 uVP,uSM;uniform sampler2D uB;uniform float uT,uK;
out vec3 vW,vN,vL,vC;out vec4 vX;out vec4 vS;
mat4x3 bone(int b,int f){vec4 a=texelFetch(uB,ivec2(b*3,f),0),c=texelFetch(uB,ivec2(b*3+1,f),0),d=texelFetch(uB,ivec2(b*3+2,f),0);return transpose(mat3x4(a,c,d));}
mat4x3 sk(int f){return bone(int(aB.x),f)*(float(aB.z)/255.)+bone(int(aB.y),f)*(1.-float(aB.z)/255.);}
void main(){int s=int(aB.w);bool flag=s>=16;if(flag)s-=16;
 mat4x3 M=sk(int(iF.x))*(1.-iF.z)+sk(int(iF.y))*iF.z;vec3 p=M*vec4(aP,1.),n=mat3(M)*aN.xyz;
 if(flag){float d=aC.a;p+=vec3(0.,.0,sin(uT*5.+aP.x*7.+iF.w*9.)*.16*d);p.y-=d*.10;n=normalize(vec3(cos(uT*5.+aP.x*7.+iF.w*9.)*.7*d,0.,1.));}
 float sc=(1.+i0.a*.25)*uK;p*=sc;float c=cos(iA.w),q=sin(iA.w);
 vW=vec3(p.x*c-p.z*q,p.y,p.x*q+p.z*c)+iA.xyz;vN=vec3(n.x*c-n.z*q,n.y,n.x*q+n.z*c);vL=aP;
 vec3 k=aC.rgb;if(s==1)k=i0.rgb;else if(s==2)k=i1.rgb;else if(s==3)k=i2.rgb;else if(s==4)k=i3.rgb;
 vC=k;vX=vec4(flag?.05:aC.a,aN.w,float(s),iF.w);vS=uSM*vec4(vW+normalize(vN)*.04,1.);gl_Position=uVP*vec4(vW,1.);}`;
  const FS_HEAD = `#version 300 es
precision highp float;
uniform vec3 uE,uL,uFogC,uSunC,uSky,uGnd;uniform float uT,uTexel,uFogN,uFogF,uExp;uniform highp sampler2DShadow uSh;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float shd(vec4 S){vec3 p=S.xyz/S.w*.5+.5;if(p.x<.01||p.y<.01||p.x>.99||p.y>.99||p.z>=1.)return 1.;float s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(uSh,vec3(p.xy+vec2(i,j)*uTexel*1.15,p.z-.0016));s/=9.;float e=max(abs(S.x/S.w),abs(S.y/S.w));return mix(s,1.,smoothstep(.82,.98,e));}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 acesN(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}
uniform vec3 uGS,uGH;uniform vec2 uGA;
vec3 grade(vec3 c){float l=dot(c,vec3(0.299,0.587,0.114));c=mix(vec3(l),c,uGA.x);c=mix(c,c*c*(3.0-2.0*c),uGA.y);c*=mix(uGS,uGH,smoothstep(0.18,0.78,l));return clamp(c,0.0,1.0);}
float cH(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);float a=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453),b=fract(sin(dot(i+vec2(1,0),vec2(127.1,311.7)))*43758.5453),c=fract(sin(dot(i+vec2(0,1),vec2(127.1,311.7)))*43758.5453),d=fract(sin(dot(i+vec2(1,1),vec2(127.1,311.7)))*43758.5453);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float cloudSh(vec2 w,float t){vec2 q=w*0.0085+vec2(t*0.012,t*0.006);float n=cH(q)*0.6+cH(q*2.3+7.0)*0.4;return 1.0-0.30*smoothstep(0.50,0.74,n);}
`;
  const FS = FS_HEAD + `in vec3 vW,vN,vL,vC;in vec4 vX;in vec4 vS;out vec4 o;
void main(){vec3 N=normalize(vN),V=normalize(uE-vW);if(dot(N,V)<-.25)N=-N;float g=vX.x,ao=vX.y;vec3 c=lin(vC);float lum=dot(vC,vec3(.33));int s=int(vX.z+.5);float dd=length(uE-vW);
 float fade=1.-smoothstep(25.,60.,dd);
 if(s==3){float f=n3(vL*vec3(9.,16.,16.)+vX.w*40.)*.6+n3(vL*vec3(34.,60.,60.))*.4;c*=.80+.40*f;c*=mix(1.,.72,smoothstep(.35,-.15,N.y)*.8);if(lum>.42){float d=n3(vL*21.+vX.w*70.);c*=mix(1.,.70+.45*smoothstep(.35,.62,d),.75);}}
 else if(s==4){c*=.7+.6*n3(vL*vec3(70.,10.,70.));}
 else if(g<.85)c*=mix(1.,.86+.28*n3(vL*vec3(18.,52.,52.)+vX.w*9.),fade);else c*=mix(1.,.90+.16*n3(vL*vec3(9.)),fade);
 float sh=shd(vS)*cloudSh(vW.xz,uT),nl=max(dot(N,uL),0.);
 float wr=s==3?.12:.06;float dl=max((dot(N,uL)+wr)/(1.+wr),0.)*mix(1.,sh,nl>0.?1.:.5);
 vec3 amb=mix(uGnd,uSky,N.y*.5+.5)*(.35+.65*ao);
 vec3 H=normalize(uL+V);float pw=mix(10.,130.,g*g);float sp=pow(max(dot(N,H),0.),pw)*g*mix(.35,2.6,g*g)*sh*step(0.,dot(N,uL));
 float fr=pow(1.-max(dot(N,V),0.),4.);bool metal=g>.85;vec3 R=reflect(-V,N);vec3 env=mix(uGnd*1.2,mix(lin(uFogC)*1.25,uSky*1.5,clamp(R.y,0.,1.)),smoothstep(-.12,.10,R.y));
 vec3 L=metal?c*(uSunC*dl*.45+env*1.15*(.4+.6*ao))+c*uSunC*sp*2.2:c*(uSunC*dl+amb)+uSunC*sp*(s==3?mix(c*2.,vec3(.5),.35):vec3(.35))+env*fr*(.05+.22*g)*ao;
 float f=smoothstep(uFogN,uFogF,dd);L=mix(L,lin(uFogC),f);
 o=vec4(grade(pow(acesN(L*uExp),vec3(1./2.2))),1.);}`;
  const VSH = VS.replace(/out vec3 vW[^]*?vS;/, 'vec3 vW,vN,vL,vC;vec4 vX,vS;');
  const FSH = `#version 300 es
precision mediump float;out vec4 o;void main(){o=vec4(1.);}`;
  function prog(v, f) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u };
  }
  const buf = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
  function addMesh(name, rig, q, m) {
    const a = gl.createVertexArray(); gl.bindVertexArray(a); buf(gl.ARRAY_BUFFER, m.v);
    const A = (l, n, t, nz, o) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, t, nz, 24, o); };
    A(0, 3, gl.FLOAT, false, 0); A(1, 4, gl.BYTE, true, 12); A(2, 4, gl.UNSIGNED_BYTE, true, 16); gl.enableVertexAttribArray(3); gl.vertexAttribIPointer(3, 4, gl.UNSIGNED_BYTE, 24, 20);
    buf(gl.ELEMENT_ARRAY_BUFFER, m.i);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib);
    const J = (l, n, t, nz, o) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, t, nz, IST, o); gl.vertexAttribDivisor(l, 1); };
    J(4, 4, gl.FLOAT, false, 0); J(5, 4, gl.FLOAT, false, 16); for (let k = 0; k < 4; k++) J(6 + k, 4, gl.UNSIGNED_BYTE, true, 32 + k * 4);
    gl.bindVertexArray(null);
    (MSn[name] = MSn[name] || { rig, lod: [] }).lod[q] = { vao: a, ib, n: m.i.length, cap: 0, cnt: 0, f: new Float32Array(12 * 32), u: null };
  }
  function addRig(name, k) {
    const w = k.n * 3, h = k.F.length, d = new Float32Array(w * h * 4); k.F.forEach((f, i) => { for (let b = 0; b < k.n; b++) d.set(f[b], (i * w + b * 3) * 4); });
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, d);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    RIGn[name] = { t, C: k.C };
  }
  function init() {
    if (ok !== null) return ok;
    try { PGn.m = prog(VS, FS); PGn.s = prog(VSH, FSH); } catch (e) { console.warn('NAP off: ' + e.message); ok = false; return false; }
    const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; addRig('s', { F: [[I]], C: { s: { o: 0, n: 1 } }, n: 1 });
    todo = [() => addRig('h', MDL.horseClips()), () => addRig('m', MDL.manClips()), () => { const c = MDL.gunClips(); for (const k of ['art', 'horse', 'howz']) addRig(k, { F: c.for(k), C: c.C, n: 3 }); }];
    const list = MDL.LIST.filter(x => !/^tree|house|ship|ball/.test(x[0]));
    for (const q of [0, 1, 2]) for (const [n, r, f] of list) todo.push(() => { const m = f(q); addMesh(n, r, q, MDL.pack(m)); if (!q && MDL.FAR[n]) addMesh(n, r, 3, MDL.pack(MDL.far(m, MDL.FAR[n]))); });
    nList = list.length; total = todo.length; ok = true; return true;
  }
  const atodo = [], ANIm = {};
  function prep(ms) { if (!init()) return false; const t = performance.now(); while ((atodo.length || todo.length) && performance.now() - t < ms) { (atodo.length ? atodo : todo).shift()(); built++; } return !todo.length; }
  const inited = () => ok === true;
  function animWant(type, sp) {
    if (ANIm[type] || !ok) return; const rec = ANI.species(type, sp), nm = 'an_' + type, A = ANIm[type] = { rec, ok: false, cols: null };
    const h = x => u8(x); A.cols = [h(type === 'hippo' ? '#b39a9a' : sp.bel), h(sp.dk), h(type === 'hippo' ? '#8c7d7f' : sp.col), h(type === 'ostrich' ? sp.col : sp.dk)];
    atodo.push(() => addRig(nm, rec.clips)); for (const q of [0, 1, 2]) atodo.push(() => { addMesh(nm, nm, q, MDL.pack(rec.build(q))); if (q === 1) A.ok = true; });
  }
  const animReady = type => !!(ANIm[type] && ANIm[type].ok);
  function animal(type, q, x, y, z, yaw, T, o) {
    const A = ANIm[type], R = A && RIGn['an_' + type]; if (!R) return false; const rec = A.rec, C = R.C, K = 1.3, sd = h1(o.id * 3.7 + 1.3), r = (o.v || 0) / (rec.g.T * K), L = rec.clips.lens; let nm, ph;
    if (r > 3.4) { nm = 'gallop'; ph = (o.odo || 0) / (L.gallop * K) + sd; } else if (r > 1.6) { nm = 'trot'; ph = (o.odo || 0) / (L.trot * K) + sd; } else if (r > .3) { nm = 'walk'; ph = (o.odo || 0) / (L.walk * K) + sd; }
    else if (o.graze) { nm = 'graze'; ph = T * .075 + sd; } else { nm = 'idle'; ph = T * .16 + sd * 3; }
    const f = fr(C[nm], ph), c = A.cols; put('an_' + type, q, x, y, z, yaw, f[0], f[1], f[2], sd, c[0], c[1], c[2], c[3], .05 + sd * .1); return true;
  }
  const ready = () => ok === true && todo && !todo.length;
  let nList = 0; const usable = () => ok === true && todo && !!RIGn.art && todo.length <= nList;     // LOD 0 and 1 are built, only the close-up LOD is still coming
  const RGB = {}, u8 = h => RGB[h] || (RGB[h] = hex(h).map(v => Math.round(v * 255)));
  const CL = {};
  const cloth = h => CL[h] || (CL[h] = (c => { const l = c[0] * .3 + c[1] * .55 + c[2] * .15; return c.map(v => Math.round(255 * Math.pow(v + (l - v) * .35, 1.25) * .62)); })(hex(h)));
  const K0 = [0, 0, 0];
  function put(name, q, x, y, z, yaw, f0, f1, mx, seed, c0, c1, c2, c3, sc) {
    const M = MSn[name]; if (!M) return;
    let L = q < 0 ? (M.lod[3] || M.lod[0]) : M.lod[q]; if (!L) { for (let k = Math.min(q, 2); k >= 0 && !L; k--) L = M.lod[k]; if (!L) L = M.lod[0] || M.lod[1] || M.lod[2]; if (!L) return; }
    if (L.cnt * 12 >= L.f.length) { const n = new Float32Array(L.f.length * 2); n.set(L.f); L.f = n; L.u = null; }
    if (!L.u) L.u = new Uint8Array(L.f.buffer);
    const o = L.cnt * 12, b = o * 4 + 32; L.f[o] = x; L.f[o + 1] = y; L.f[o + 2] = z; L.f[o + 3] = yaw; L.f[o + 4] = f0; L.f[o + 5] = f1; L.f[o + 6] = mx; L.f[o + 7] = seed;
    const S = (k, c) => { c = c || K0; L.u[b + k] = c[0]; L.u[b + k + 1] = c[1]; L.u[b + k + 2] = c[2]; L.u[b + k + 3] = 0; };
    S(0, c0); S(4, c1); S(8, c2); S(12, c3); L.u[b + 3] = sc ? Math.round(sc * 255) : 0; L.cnt++;
  }
  const fr = (C, t) => { t -= Math.floor(t); const f = t * C.n, a = Math.floor(f) % C.n; return [C.o + a, C.o + (a + 1) % C.n, f - Math.floor(f)]; };
  const h1 = n => { const h = Math.sin(n * 12.9898) * 43758.5453; return h - Math.floor(h); };
  const COATS = [['#523019', '#17100b'], ['#38200f', '#120c08'], ['#67371a', '#4d2912'], ['#452613', '#150e0a'], ['#8f8d88', '#45433f'], ['#1f1713', '#0b0907'], ['#5c3319', '#1a110b'], ['#6f4722', '#2c1c0f']];
  const GA3 = { gallop: 5.2 };
  function soldier(kind, hatn, clip, ph, x, y, z, yaw, q, sd, col, prop, rod) {
    const C = RIGn.m.C[clip], f = clip === 'dead' ? [C.o + ph, C.o + ph, 0] : fr(C, ph), sc = sd * .12;
    put(kind, q, x, y, z, yaw, f[0], f[1], f[2], sd, col.u, col.f, col.p, col.p, sc);
    if (hatn) put(hatn.indexOf('hm_') === 0 ? hatn : 'h_' + hatn, q, x, y, z, yaw, f[0], f[1], f[2], sd, col.u, col.f, col.p, col.p, sc);
    if (prop) put(prop, q, x, y, z, yaw, f[0], f[1], f[2], sd, col.u, col.f, col.p, col.p, sc);
    if (rod && q > 0) put('ramrod', q, x, y, z, yaw, f[0], f[1], f[2], sd, col.u, col.f, col.p, col.p, sc);
    return f;
  }
  function parts(names, clip, ph, x, y, z, yaw, q, sd, col, rod) {
    const C = RIGn.m && RIGn.m.C[clip]; if (!C) return; const f = clip === 'dead' ? [C.o + ph, C.o + ph, 0] : fr(C, ph), sc = sd * .12;
    for (const nm of names) if (nm) put(nm, q, x, y, z, yaw, f[0], f[1], f[2], sd, col.u, col.f, col.p, col.p, sc);
    if (rod && q > 0) put('ramrod', q, x, y, z, yaw, f[0], f[1], f[2], sd, col.u, col.f, col.p, col.p, sc);
  }
  function horseman(sd0, i, x, y, z, yaw, q, T, o) {
    const C = RIGn.h.C, sd = h1(i * 3.7 + sd0), coat = COATS[Math.floor(h1(i * 7.1 + sd0 * 3) * COATS.length)], t = T + sd * 7; let nm, ph;
    if (o.dead) { nm = 'dead'; ph = (i % 2) * .5; } else if (o.v > 4) { nm = 'gallop'; ph = (o.odo || 0) / (GA3.gallop * 1.3) + sd; } else if (o.v > .6) { nm = o.v > 2 ? 'trot' : 'walk'; ph = (o.odo || 0) / ((o.v > 2 ? 2.7 : 1.75) * 1.3) + sd; } else { nm = 'idle'; ph = t * .16; }
    const f = o.dead ? [C.dead.o + (i % 2), C.dead.o + (i % 2), 0] : fr(C[nm], ph); let rf = f; const lan = o.sub === 'lancer';
    if (!o.dead) { if (o.melee) rf = fr(C.strike, t * .9); else if (lan && nm === 'gallop') rf = [f[0] - C.gallop.o + C.couch.o, f[1] - C.gallop.o + C.couch.o, f[2]]; else if (lan && nm === 'idle') rf = [C.lcarry.o, C.lcarry.o, 0]; }
    const hc = u8(coat[0]), pc = u8(coat[1]), uc = cloth(o.coat), fc = cloth(o.face), pl = cloth(o.plume), bl = cloth(o.blan || o.coat), sc = .05 + sd * .10;
    put('horse', q, x, y, z, yaw, f[0], f[1], f[2], sd, uc, fc, hc, pc, sc); if (q >= 0 && sd > .45 && !(sd > .8)) put('blaze', q, x, y, z, yaw, f[0], f[1], f[2], sd, uc, fc, hc, pc, sc);
    put('saddle', q, x, y, z, yaw, f[0], f[1], f[2], sd, bl, fc, hc, pc, sc);
    if (o.dead) return; if (q > 0) put('reins', q, x, y, z, yaw, rf[0], rf[1], rf[2], sd, uc, fc, hc, pc, sc);
    const rk = o.rk || (o.sub === 'cuir' ? 'r_cuir' : lan ? 'r_lancer' : o.turban ? 'r_turban' : 'r_cav');
    put(rk, q, x, y, z, yaw, rf[0], rf[1], rf[2], sd, uc, fc, pl, pl, sc); put(o.prop || (lan ? 'lance' : 'sabre'), q, x, y, z, yaw, rf[0], rf[1], rf[2], sd, uc, fc, pl, pl, sc); if (o.shield) put(o.shield, q, x, y, z, yaw, rf[0], rf[1], rf[2], sd, uc, fc, pl, pl, sc);
  }
  function gunCrew(kind, x, y, z, yaw, q, col, paint, T, o, gnd) {
    const c = Math.cos(yaw), s = Math.sin(yaw), G = MDL.GUN[kind], rec = (o.rec || 0), bx = -rec * rec * 1.3, at = (a, b) => [x + (a * c - b * s) * 1.3, z + (a * s + b * c) * 1.3], C = RIGn[kind].C.roll, f = fr(C, o.roll || 0), gx = at(bx, 0), pc = u8(paint);
    put('g_' + kind, q, gx[0], y, gx[1], yaw, f[0], f[1], f[2], o.sd || 0, pc, pc, pc, pc, 0);
    if (!o.moving) { const h = at(-3.7 * G.tr, -1.25); put('chest', q, h[0], gnd(h[0], h[1]), h[1], yaw + .1, 0, 0, 0, .3, pc, pc, pc, pc, 0); }
    if (o.nocrew) return; const rp = o.rp === undefined ? 1 : o.rp, H = o.hat || 'shako';
    const man = (a, b, ya, clip, ph, prop, sd) => { const p = at(a, b); soldier('gunner', H, clip, ph, p[0], gnd(p[0], p[1]), p[1], yaw + ya, q, sd, col, prop); };
    const m = 1.32 * G.L + .35;
    if (o.moving) { [[.9, 1.15, 0], [.9, -1.15, 0], [-1.2, 1.0, 0], [-1.2, -1.0, 0], [-2.9 * G.tr, .55, 0]].forEach((p, i) => man(p[0], p[1], 0, 'charge', T * 1.2 + i * .3, null, i * .17)); return; }
    const ram = rp > .18 && rp < .72; if (ram) man(m + .42, .33, Math.PI, 'ram', rp * 5.6, 'rammer', .2); else man(m + .05, .95, Math.PI - .5, 'hold', T * .2, 'rammer', .2);
    man(m, -1.05, Math.PI * .75, rp < .35 ? 'load' : 'stand', T * .4, null, .5);
    man(-1.0, 1.35, -.2, rp > .93 || rp < .04 ? 'touch' : 'hold', T * .23 + .4, 'linstock', .8); man(-1.9 * G.tr, -1.05, .45, rp > .72 && rp < .9 ? 'load' : 'stand', T * .3, null, .35); man(-3.3 * G.tr, .75, -.12, 'hold', T * .17 + .7, null, .9);
  }
  // ---- per frame
  function begin() { for (const k in MSn) for (const L of MSn[k].lod) if (L) L.cnt = 0; }
  function upload() { for (const k in MSn) for (const L of MSn[k].lod) if (L && L.cnt) { gl.bindBuffer(gl.ARRAY_BUFFER, L.ib); gl.bufferData(gl.ARRAY_BUFFER, L.f.subarray(0, L.cnt * 12), gl.DYNAMIC_DRAW); } }
  function drawAll(u, shadow) {
    gl.activeTexture(gl.TEXTURE7); gl.uniform1i(u.uB, 7);
    for (const k in MSn) { const M = MSn[k]; const R = RIGn[M.rig]; if (!R) continue; gl.bindTexture(gl.TEXTURE_2D, R.t); for (let q = 0; q < 4; q++) { const L = M.lod[q]; if (!L || !L.cnt || (shadow && q % 3 === 0)) continue; gl.bindVertexArray(L.vao); gl.drawElementsInstanced(gl.TRIANGLES, L.n, gl.UNSIGNED_INT, 0, L.cnt); } }
    gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
  }
  function any() { for (const k in MSn) for (const L of MSn[k].lod) if (L && L.cnt) return true; return false; }
  function drawShadow(lvp, T, K) { if (!ok || !any()) return; gl.useProgram(PGn.s.p); const u = PGn.s.u; gl.uniformMatrix4fv(u.uVP, false, lvp); if (u.uSM) gl.uniformMatrix4fv(u.uSM, false, lvp); gl.uniform1f(u.uT, T % 1000); gl.uniform1f(u.uK, K); drawAll(u, true); }
  function drawMain(P, T) {
    if (!ok || !any()) return; gl.useProgram(PGn.m.p); const u = PGn.m.u;
    gl.uniformMatrix4fv(u.uVP, false, P.vp); gl.uniformMatrix4fv(u.uSM, false, P.lvp); gl.uniform3fv(u.uE, P.e); gl.uniform3fv(u.uL, P.sd); gl.uniform3fv(u.uFogC, P.fog); gl.uniform3fv(u.uSunC, P.sunC); gl.uniform3fv(u.uSky, P.sky); gl.uniform3fv(u.uGnd, P.gnd);
    gl.uniform1f(u.uT, T % 1000); gl.uniform1f(u.uK, P.K); gl.uniform1f(u.uTexel, P.texel); gl.uniform1f(u.uFogN, P.fogN); gl.uniform1f(u.uFogF, P.fogF); gl.uniform1f(u.uExp, P.exp);
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, P.shTex); gl.uniform1i(u.uSh, 5); drawAll(u, false);
  }
  return { init, prep, ready, usable, inited, animWant, animReady, animal, put, fr, h1, cloth, u8, soldier, parts, horseman, gunCrew, begin, upload, drawShadow, drawMain, RIG: RIGn, MS: MSn, stats: () => ({ built, total, left: todo ? todo.length + atodo.length : -1, an: atodo.length }) };
})();

// ===== NAP END
// ---------------------------------------------------------------- Napoleonic look for the Victorian European peoples
const NAPC = { britons: 1, franks: 1, spanish: 'b', portuguese: 1, burgundians: 1, teutons: 1, slavs: 1, danes: 1, italians: 'b', papal: 'b', poles: 1, lithuanians: 1, catalans: 'b', turks: 't', japanese: 'k', chinese: 'q', indians: 'w', ethiopians: 'w', malians: 'w', aztecs: 'n', incas: 'n', mapuche: 'n', cumans: 'f' };
const NT = c => typeof c === 'string' && 'tkqwnf'.indexOf(c) >= 0, HSMAP = { b: 'head_bicorn', t: 'head_turban', w: 'head_turban', k: 'head_kepi', q: 'head_qing', n: 'head_band', f: 'head_fur' };
const NAPL = {};
function look2(type, owner) {
  if (type === 'militia18') type = 'militia';
  let B = look(type); if (!isVic()) return B;
  if (B.cls === 'siege' && B.kind !== 'ram') { const key = 'gun|' + type; if (NAPL[key]) return NAPL[key]; const d1 = (typeof UNIT_DEFS !== 'undefined' && UNIT_DEFS[type]) || {}; const kind = type === 'scorpion' ? 'gun_s' : type === 'trebuchet' || (d1.range || 0) >= 330 ? 'gun_mortar' : type === 'bombard_cannon' || (d1.atk || 0) >= 36 ? 'gun_h' : (d1.atk || 0) < 16 ? 'gun_s' : 'gun_m'; return (NAPL[key] = Object.assign({}, B, { kind })); }
  let civ = null; try { civ = factions[owner] && factions[owner].civ; } catch (e) { }
  const nc = NAPC[civ]; if (!nc) return B;
  if (nc === 'n') { const d9 = (typeof UNIT_DEFS !== 'undefined' && UNIT_DEFS[type]) || {}; if (B.cls !== 'inf' || d9.canGather) return B; const key9 = 'n|' + type; if (NAPL[key9]) return NAPL[key9]; const g9 = type === 'militia' || type === 'archer' || type === 'skirmisher' || type === 'hand_cannoneer' || (d9.isRanged && /shot|ball|bullet/.test(d9.projKind || '')); return (NAPL[key9] = Object.assign({}, B, g9 ? { w: 'gun' } : {}, { head: 'head_band', torso: 'torso', sh: g9 ? null : B.sh })); }
  { const d0 = (typeof UNIT_DEFS !== 'undefined' && UNIT_DEFS[type]) || {}; if (B.mount === 'camel' && d0.isCamel === false) B = Object.assign({}, B, { mount: 'horse', cls: 'cav' }); }
  const cav = B.cls === 'cav' && B.mount === 'horse'; if (B.cls !== 'inf' && !cav) return B;
  const key = nc + '|' + type; if (NAPL[key]) return NAPL[key];
  const d = (typeof UNIT_DEFS !== 'undefined' && UNIT_DEFS[type]) || {}, rng = !!d.isRanged, hs = HSMAP[nc] || 'head_shako';
  const L = Object.assign({}, B, { nap: 1, sh: null, coat: 10, legSlot: 19, boot: 28 });
  if (!cav) {
    L.pack = 1; L.head = hs; L.plume = 10;
    if (type === 'militia') { L.w = 'gun'; L.wk = 'w_musket:1'; }
    else if (type === 'archer' || type === 'skirmisher') { L.w = 'gun'; L.wk = 'w_musket:0'; L.coat = 13; L.plume = 27; L.head = NT(nc) ? hs : 'head_shako'; }
    else if (type === 'spearman') { L.w = 'spear'; L.wk = 'w_musket:1'; L.plume = 19; }
    else if (type === 'hand_cannoneer' || type === 'grenadier') { L.w = 'bomb'; L.wk = null; L.head = NT(nc) ? hs : 'head_busby'; L.plume = 19; L.epa = 1; }
    else if (rng) { L.w = 'gun'; L.wk = 'w_musket:0'; L.head = NT(nc) ? hs : 'head_busby'; L.plume = 10; L.epa = 1; }
    else { L.w = 'sword'; L.wk = 'w_sabre:1'; L.head = NT(nc) ? hs : 'head_bicorn'; L.plume = 20; L.epa = 1; L.pack = 0; }
  } else {
    L.pack = 0;
    if (type === 'knight' || /cuirass|paladin|crusader|knight|cataphract|teutonic/.test(type)) { L.cuir = 1; L.head = 'head_chelm'; L.epa = 1; L.w = 'sword'; L.wk = 'w_sabre:0'; }
    else if (type === 'camel_rider' || rng) { L.w = 'gun'; L.wk = 'w_musket:0'; L.head = NT(nc) ? hs : 'head_shako'; L.plume = 27; }
    else { L.w = 'sword'; L.wk = 'w_sabre:1'; L.head = NT(nc) ? hs : 'head_busby'; L.plume = 19; L.braid = 1; L.legSlot = 13; }
  }
  return (NAPL[key] = L);
}
// ---------------------------------------------------------------- unit classification
let NAPCAM = [0, 0, 0], NAPTEAM = {}; E3.nap = NAP;
function napOn() { return NAP.usable(); }
function napNeeded() { if (!isVic()) return false; try { for (const k in factions) { const c = factions[k] && factions[k].civ; if (NAPC[c]) return true; } } catch (e) { } return false; }
const napLod = d => d < 17 ? 2 : d < 52 ? 1 : d < 120 ? 0 : -1;
const napHex = o => { try { const c = factions[o] && factions[o].color; if (c && /^#[0-9a-f]{6}$/i.test(c)) return c; } catch (e) { } return '#3b82f6'; };
const napRed = h => { const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16); return r > g * 1.5 && r > b * 1.5; };
const NAP_PAINT = { britons: '#565c61', franks: '#3f4a2b', slavs: '#2c4430', turks: '#5e2c20', spanish: '#5a4a2a', teutons: '#3d5669' };
const NAP_HAT = { head_shako: 'shako', head_bicorn: 'bicorne', head_turban: 'turban', head_busby: 'bear', head_chelm: 'shako', head_kepi: 'hm_kepi', head_qing: 'hm_qing', head_band: 'hm_band', head_fur: 'hm_fur' };
const NAP_LANCER = /lancer|uhlan|huszar|winged|boyar|konnik|tarkan|keshik|sipahi|kona|ratha|coustillier|leitis|druzhinnik/;
function napCols(owner, rifle) {
  const th = napHex(owner), k = th + (rifle ? 'r' : ''); if (NAPTEAM[k]) return NAPTEAM[k];
  const face = rifle ? th : napRed(th) ? '#22345f' : '#b8322a', plume = napRed(th) ? '#e9e6da' : '#c0291b';
  return (NAPTEAM[k] = { th, u: NAP.cloth(rifle ? '#2e4a2a' : th), f: NAP.cloth(face), p: NAP.cloth(plume), hexU: rifle ? '#2e4a2a' : th, hexF: face, hexP: plume });
}
function napGnd(x, z) { return gY(x / SC, z / SC); }
const eraOfT = (tp, o) => { try { const f = factions[o] || {}, d = UNIT_DEFS[tp] || {}, g = f.age | 0, c = d.cent66 || ((f.upgrades && f.upgrades.century18) ? 18 : 17); return c === 17 ? 1 : (g >= 4 ? 3 : 2); } catch (e) { return 3; } };
const eraOf = o => { try { const g = (factions[o] || {}).age | 0; return g <= 1 ? 1 : g === 2 ? 2 : 3; } catch (e) { return 3; } };
function napUnit(u, t, L, gx, gy, gz, moving, on, pp, mv) {
  const cx = NAPCAM[0], cy = NAPCAM[1], cz = NAPCAM[2], dist = Math.hypot(gx - cx, gy - cy, gz - cz) / UNIT_K, q = napLod(dist), id = u.id | 0, sd = NAP.h1(id * 0.37 + 1), yaw = -t.yaw;
  const d = (typeof UNIT_DEFS !== 'undefined' && UNIT_DEFS[u.type]) || {}, rng = !!d.isRanged, civ = (factions[u.owner] || {}).civ;
  if (moving && mv > 0.2) { t.nph = (t.nph || 0) + mv * SC / 1.9; t.nodo = (t.nodo || 0) + mv * SC; }
  if (L.kind && L.kind.indexOf('gun_') === 0) {
    const kind = L.kind === 'gun_s' ? 'horse' : L.kind === 'gun_mortar' ? 'howz' : 'art', C = napCols(u.owner), rp = on ? Math.max(0, Math.min(1, pp)) : 1, rec = on && pp < 0.2 ? 1 - pp / 0.2 : 0;
    const roll = (t.nodo || 0) / 1.3 / (6.283 * .74 / 12) * .98;
    NAP.gunCrew(kind, gx, gy, gz, yaw, q < 0 ? 0 : q, { u: C.u, f: C.f, p: C.p }, NAP_PAINT[civ] || '#3f4a2b', T, { rp, rec, roll, moving: moving ? 1 : 0, hat: NT(NAPC[civ]) ? (NAP_HAT[HSMAP[NAPC[civ]]] || 'turban') : 'shako', sd: sd, flat: 0 }, napGnd);
    return;
  }
  const T0 = T, C = napCols(u.owner, u.type === 'archer' || u.type === 'skirmisher');
  if (L.cls === 'cav') {
    const era = eraOfT(u.type, u.owner), turb = NAPC[civ] === 't' || NAPC[civ] === 'w'; let sub = L.cuir ? 'cuir' : NAP_LANCER.test(u.type) ? 'lancer' : 'cav'; if (!turb && era === 1 && sub === 'cav' && !NT(NAPC[civ])) sub = 'cuir'; const th = C.th, rkx = !turb && era === 2 && sub === 'cav' ? 'r_tri' : undefined;
    const vms = moving ? Math.min(13, (t.v || 0) * SC / 1.3) : 0;
    NAP.horseman(sd * 50, id, gx, gy, gz, yaw, q, T0, { v: vms, odo: t.nodo || 0, melee: on && !rng, coat: th, face: C.hexF, plume: sub === 'cuir' ? '#b3261e' : C.hexP, turban: turb, blan: th, sub, rk: rkx });
    return;
  }
  const rifle = u.type === 'archer' || u.type === 'skirmisher', officer = L.w === 'sword';
  const kind = rifle ? 'rifle' : officer ? 'officer' : 'man', hat = NT(NAPC[civ]) ? (NAP_HAT[L.head] || 'turban') : officer ? 'bicorne' : (NAP_HAT[L.head] || 'shako');
  let prop = officer ? 'sword' : (L.w === 'bomb' ? null : 'musket'), clip, ph, rod = 0, kind2 = kind, hat2 = hat, CC = C;
  if (!NT(NAPC[civ])) {
    const era = eraOfT(u.type, u.owner), pk = u.type === 'spearman', gr = u.type === 'hand_cannoneer' || u.type === 'grenadier';
    if (era === 1) {          // 17th century: pot helmets, breastplates, very long pikes and matchlocks, swords at the hip
      if (pk) { kind2 = 'pikeman'; hat2 = 'pot'; prop = 'pike'; CC = Object.assign({}, C, { th: [0.50, 0.36, 0.22] }); }
      else if (officer) { hat2 = 'slouch'; }
      else if (gr) { kind2 = 'earlyman'; hat2 = 'pot'; }
      else { kind2 = 'earlyman'; hat2 = rifle ? 'slouch' : 'pot'; prop = 'matchlock'; }
    } else if (era === 2) {   // 18th century: tricorns, long coats, bayonet muskets, grenadier mitre caps
      if (!officer) hat2 = gr ? 'mitre' : 'tricorn';
      if (pk) { prop = 'musket'; }
    }
  }
  if (moving) { clip = officer ? 'offmarch' : ((t.v || 0) > 70 ? 'charge' : 'march'); ph = clip === 'charge' ? (t.nph || 0) * 0.6 : (t.nph || 0); }
  else if (E3.posterAim && rng) { clip = 'aim'; ph = .6; }
  else if (on) {
    if (rng) { if (pp < 0.15) { clip = 'aim'; ph = .13 + pp * 2.2; } else if (pp < 0.85) { clip = 'reload'; ph = (pp - .15) / .7; rod = 1; } else { clip = 'aim'; ph = .6; } }
    else { clip = officer ? 'point' : 'melee'; ph = T0 * 1.1 + sd; }
  } else { clip = officer ? 'officer' : 'stand'; ph = T0 * .13 + sd; }
  NAP.soldier(kind2, hat2, clip, ph, gx, gy, gz, yaw + (sd - .5) * .08, q, sd, CC, prop, rod);
}
function napDead(p, L, gx, gy, gz) {
  const q = napLod(Math.hypot(gx - NAPCAM[0], gy - NAPCAM[1], gz - NAPCAM[2]) / UNIT_K), id = p.id | 0, sd = NAP.h1(id * 0.37 + 1), C = napCols(p.owner), yaw = -(p.yaw || 0);
  if (L.cls === 'cav') NAP.horseman(sd * 50, id, gx, gy, gz, yaw, q, T, { dead: 1, coat: C.th, face: C.hexF, plume: C.hexP, blan: C.th });
  else NAP.soldier('man', null, 'dead', id % 4, gx, gy - .02, gz, yaw, q, sd, C, 'musket');
}

// ---------------------------------------------------------------- medieval kit (same models and animations, different clothes)
const MEDK = {}, MEDC = {};
const MED_HAT = { head_great: 'great', head_helm: 'nasal', head_kettle: 'kettle', head_cap: 'hood', head_turban: 'h_turban', head_straw: 'straw', head_hood: 'hood', head_crown: 'crown', head_feather: 'feather', head_bare: null };
function civStyle(civ) {
  civ = String(civ || '');
  if (/japan/.test(civ)) return { hat: { head_helm: 'kettle', head_kettle: 'kettle', head_cap: 'kettle' } };
  if (/chin|mongol/.test(civ)) return { hat: { head_helm: 'qing', head_kettle: 'qing', head_cap: 'qing' } };
  if (/india|ethiop|mali|haus|persia|arab|saracen|berber|moor|egypt|turk/.test(civ)) return { hat: { head_helm: 'h_turban', head_kettle: 'h_turban', head_cap: 'h_turban' } };
  if (/cuman/.test(civ)) return { hat: { head_helm: 'fur', head_kettle: 'fur', head_cap: 'fur' } };
  if (/azte|inca|maya|mapuche|lakota|haude|iroq|sioux|tupi|nat_|cherok|apache|comanche/.test(civ)) return { hat: { head_helm: 'band', head_kettle: 'band', head_cap: 'band', head_great: 'band', head_hood: 'band', head_bare: 'band', head_feather: 'feather' }, bare: true };
  return {};
}
function medKit(type, L, civ, d) {
  const key = type + '|' + civ; if (MEDK[key]) return MEDK[key];
  const sty = civStyle(civ), w = L.w, t = type.toLowerCase(), k = { cav: L.cls === 'cav' };
  let hn = sty.hat && sty.hat[L.head] !== undefined ? sty.hat[L.head] : MED_HAT[L.head]; if (hn === undefined) hn = 'nasal';
  k.hat = hn ? (hn.indexOf('h_') === 0 ? hn : 'hm_' + hn) : null;
  if (k.cav) {
    const plate = /paladin|cataphract|templar|teutonic/.test(t), great = L.head === 'head_great';
    k.rider = great ? (plate ? 'rm_plate' : 'rm_knight') : (L.head === 'head_turban' || (sty.hat && /turban/.test(sty.hat.head_helm || ''))) ? 'rm_turban' : w === 'bow' ? 'rm_bow' : 'rm_light';
    k.prop = w === 'spear' || w === 'pike' ? 'lance' : 'sabre'; k.sub = k.prop === 'lance' ? 'lancer' : ''; k.shield = w === 'bow' ? null : great ? 'shc_kite' : 'shc_round';
    return MEDK[key] = k;
  }
  k.body = L.cls === 'vill' ? 'vill' : L.cls === 'priest' ? 'robe' : L.torso === 'torso_plate' ? 'plate' : L.torso === 'torso_mail' ? 'mail' : L.torso === 'torso_robe' ? 'robe' : L.torso === 'torso_vill' ? 'vill' : (sty.bare && (L.head === 'head_bare' || L.torso === 'torso')) ? 'bare' : (w === 'bow' || w === 'jav') ? 'light' : 'tunic';
  if (L.head === 'head_bare' && !sty.bare && L.cls === 'inf') k.hat = null;
  k.w = w; k.props = [];
  switch (w) {
    case 'sword': k.props = ['w_sword']; k.clip = 'slash'; break; case 'axe': k.props = [/berserk|huskarl|axe/.test(t) && !/axeman|throw/.test(t) ? 'w_axe2' : 'w_axe']; k.clip = 'slash'; break;
    case 'club': k.props = [/mace|macana|jaguar/.test(t) ? 'w_mace' : 'w_club']; k.clip = 'slash'; break; case 'spear': k.props = ['w_spear']; k.clip = 'melee'; break; case 'pike': k.props = ['w_pike']; k.clip = 'melee'; break;
    case 'jav': k.props = ['w_jav']; k.clip = 'melee'; break; case 'bow': k.props = ['w_bow', 'w_string', 'w_arrow']; k.clip = 'draw'; break; case 'xbow': k.props = ['w_xbow']; k.clip = 'gun'; break;
    case 'gun': k.props = ['musket']; k.clip = 'gun'; break; case 'staff': k.props = ['w_staff']; k.clip = 'hold'; break; case 'bomb': k.props = []; k.clip = 'melee'; break; default: k.props = []; k.clip = 'melee';
  }
  k.shield = (L.sh && (w === 'sword' || w === 'axe' || w === 'club' || w === 'spear')) ? (L.sh === 'armL_shield' ? 'sh_kite' : 'sh_round') : null;
  return MEDK[key] = k;
}
function medCols(owner) {
  const th = napHex(owner); if (MEDC[th]) return MEDC[th];
  return (MEDC[th] = { th, u: NAP.cloth(th), f: NAP.cloth('#d8d0b6'), p: NAP.cloth('#e6e0cc') });
}
function medWork(u) {
  if (u.state === 'building') return ['w_hammer', 'hammer'];
  if (u.state === 'fishing24') return ['w_rod', 'hold'];
  if (u.state === 'hunting') return ['w_jav', 'melee'];
  const g = u.gatherType; if (u.state === 'gathering') return g === 'wood' ? ['w_axe', 'chop'] : g === 'food' ? ['w_hoe', 'dig'] : ['w_pick', 'dig'];
  return null;
}
function medUnit(u, t, L, gx, gy, gz, moving, on, pp, mv) {
  const dist = Math.hypot(gx - NAPCAM[0], gy - NAPCAM[1], gz - NAPCAM[2]) / UNIT_K, q = napLod(dist), id = u.id | 0, sd = NAP.h1(id * 0.37 + 1), yaw = -t.yaw, civ = (factions[u.owner] || {}).civ;
  const d = (typeof UNIT_DEFS !== 'undefined' && UNIT_DEFS[u.type]) || {}, K = medKit(u.type, L, civ, d), C = medCols(u.owner);
  if (moving && mv > 0.2) { t.nph = (t.nph || 0) + mv * SC / 1.9; t.nodo = (t.nodo || 0) + mv * SC; }
  if (K.cav) {
    const vms = moving ? Math.min(13, (t.v || 0) * SC / 1.3) : 0;
    NAP.horseman(sd * 50, id, gx, gy, gz, yaw, q, T, { v: vms, odo: t.nodo || 0, melee: on && !d.isRanged, coat: C.th, face: '#d8d0b6', plume: '#e6e0cc', blan: C.th, rk: K.rider, prop: K.prop, shield: K.shield, sub: K.sub });
    return;
  }
  const work = !on && !moving ? medWork(u) : null, props = work ? [work[0]] : K.props.slice(), vill = L.cls === 'vill';
  let clip, ph, rod = 0;
  const names = ['mt_' + K.body, K.hat].concat(props.map(p => (q <= 0 && (p === 'w_arrow' || p === 'w_string')) ? null : p));
  if (K.shield && !work) names.push(K.shield);
  if (vill && u.carryAmount > 0 && (moving || !work)) names.push('sack');
  if (moving) { clip = 'march'; ph = t.nph || 0; if ((t.v || 0) > 70 && !vill) { clip = 'charge'; ph = (t.nph || 0) * 0.6; } }
  else if (work) { clip = work[1]; ph = T * (clip === 'hold' ? .1 : .75) + sd; }
  else if (E3.posterAim && K.clip === 'gun') { clip = 'aim'; ph = .6; }
  else if (on) {
    if (K.clip === 'gun') { if (pp < 0.15) { clip = 'aim'; ph = .13 + pp * 2.2; } else if (pp < 0.85) { clip = 'reload'; ph = (pp - .15) / .7; rod = K.w === 'gun' ? 1 : 0; } else { clip = 'aim'; ph = .6; } }
    else if (K.clip === 'hold') { clip = 'hold'; ph = T * .2 + sd; }
    else { clip = K.clip; ph = K.clip === 'melee' ? pp * 1.0 : pp; }
  } else { clip = 'stand'; ph = T * .13 + sd; }
  NAP.parts(names, clip, ph, gx, gy, gz, yaw + (sd - .5) * .08, q, sd, C, rod);
}
function medDead(p, L, gx, gy, gz) {
  const q = napLod(Math.hypot(gx - NAPCAM[0], gy - NAPCAM[1], gz - NAPCAM[2]) / UNIT_K), id = p.id | 0, sd = NAP.h1(id * 0.37 + 1), C = medCols(p.owner), yaw = -(p.yaw || 0), civ = (factions[p.owner] || {}).civ;
  const K = medKit(p.type, L, civ, {});
  if (K.cav) NAP.horseman(sd * 50, id, gx, gy, gz, yaw, q, T, { dead: 1, coat: C.th, face: '#d8d0b6', plume: '#e6e0cc', blan: C.th, rk: K.rider });
  else NAP.parts(['mt_' + K.body, K.hat].concat(K.props.filter(x => x !== 'w_string' && x !== 'w_arrow')), 'dead', id % 4, gx, gy - .02, gz, yaw, q, sd, C);
}
function napMedOK(L) { return L.cls === 'inf' || L.cls === 'vill' || L.cls === 'priest' || (L.cls === 'cav' && L.mount === 'horse'); }
const LOOKS = {};
function look(type) {
  if (LOOKS[type]) return LOOKS[type];
  const d = (typeof UNIT_DEFS !== 'undefined' && UNIT_DEFS[type]) || {}, t = type.toLowerCase();
  const L = { cls: 'inf', w: 'sword', sh: null, head: 'helm', torso: 'torso_mail', leg: 'leg', scale: 1, mount: null, big: 1 };
  const has = re => re.test(t);
  if (d.canGather || t === 'villager') { L.cls = 'vill'; L.w = 'tool'; L.head = 'head_straw'; L.torso = 'torso_vill'; }
  else if (d.naval || d.kind24) { L.cls = 'ship'; L.kind = d.kind24 || 'war'; if (d.isTrader || /trade/.test(t)) L.kind = 'trade'; }
  else if (d.isTrader || /caravan/.test(t)) { L.cls = 'cart'; }
  else if (d.isSiege) { L.cls = 'siege'; L.kind = has(/ram/) ? 'ram' : has(/trebuchet/) ? 'treb' : has(/mangonel|catapult|polybolos|hwacha|iron_pagoda/) ? 'cata' : has(/bombard|organ|cannon/) ? 'cannon' : has(/scorpion|ballista/) ? 'ballista' : 'cata'; }
  else if (d.isPriest || has(/priest|warden|monk|druid/)) { L.cls = 'priest'; L.w = 'staff'; L.head = has(/warrior/) ? 'head_helm' : 'head_hood'; L.torso = 'torso_robe'; }
  else {
    L.big = d.isUnique ? 1.06 : 1;
    const rng = d.isRanged;
    const pk = d.projKind || '';
    if (has(/elephant/)) { L.cls = 'cav'; L.mount = 'ele'; L.w = rng ? 'bow' : 'spear'; }
    else if (d.isCamel || has(/camel/)) { L.cls = 'cav'; L.mount = 'camel'; L.w = rng ? 'bow' : 'spear'; }
    else if (d.isCavalry) { L.cls = 'cav'; L.mount = 'horse'; L.w = rng ? 'bow' : has(/lance|knight|paladin|cataphract|hussar|huszar|boyar|kona|tiger|sipahi|jaguar|crusader|rider|horseman|cavalry|tarkan|mameluke|conquistador|coustillier|serjeant/) ? 'spear' : 'sword'; }
    if (L.cls === 'cav') { L.torso = 'rider_torso_mail'; if (L.w === 'bow') L.torso = 'rider_torso'; }
    if (L.w === 'bow' || rng) {
      if (L.cls !== 'cav') L.w = /bolt/.test(pk) || has(/crossbow|chukonu|arbalest|genoese/) ? 'xbow' : /shot|cannon|rocket/.test(pk) || has(/cannon|arquebus|musket|janissary|handgun|organ|bombard|conquistador|grenad/) ? 'gun' : /javelin/.test(pk) || has(/skirmisher|javelin|gaetul|massyl|numidian|plumed/) ? 'jav' : /chakram/.test(pk) ? 'jav' : 'bow';
      if (L.cls !== 'cav') { L.head = L.w === 'gun' ? 'head_kettle' : 'head_cap'; L.torso = L.w === 'gun' || L.w === 'xbow' ? 'torso_mail' : 'torso'; if (L.w === 'bomb') L.torso = 'torso'; }
      if (has(/grenad/)) L.w = 'bomb';
    } else {
      if (has(/spear|pike|kamayuk|lance|hirdman|kona|paika|gaetul|sarissa|spartiate|janissary_spear|druzhinnik|polear|halberd|swiss|thegn|hoplite|pikeman/)) L.w = has(/pike|swiss|kamayuk/) ? 'pike' : 'spear';
      else if (has(/axe|berserk|woad|huskarl|tomahawk|valiant/)) L.w = 'axe';
      else if (has(/club|macana|jaguar|tupinamba|guecha/)) L.w = 'club';
      else L.w = 'sword';
      if (L.cls !== 'cav') L.sh = has(/archer|axeman|berserk|woad|jaguar|eagle|pike|swiss|kamayuk|skirmish/) ? null : has(/militia|legion|centurion|samurai|knight|paladin|varang|teut|serj|thegn|hirdman|huskarl|spartiate|almogavar|swiss_guard/) ? 'armL_shield' : 'armL_round';
      if (L.w === 'pike') L.sh = null;
      if (L.cls !== 'cav') L.head = has(/knight|paladin|teutonic|templar|crusader/) ? 'head_great' : has(/samurai|liao|huskarl|legion|centurion|varang|spartiate|thegn|hirdman|militia/) ? 'head_helm' : has(/woad|berserk|jaguar|eagle|tupinamba|macana/) ? 'head_bare' : 'head_kettle';
      if (L.cls !== 'cav') L.torso = has(/woad|berserk|jaguar|eagle|tupinamba|macana|guecha|zanj|nat_/) ? 'torso' : has(/knight|paladin|teutonic|cataphract|templar|crusader|centurion|swiss/) ? 'torso_plate' : 'torso_mail';
      L.leg = L.torso === 'torso_plate' ? 'leg_mail' : 'leg';
    }
    if (/turk|janissary|sipahi|persian|saracen|mameluke|camel|shotelai|gbeto|sami|bedouin|arambai|rajput|nair/.test(t) && L.head !== 'head_great') L.head = 'head_turban';
    if (/knight|paladin|cataphract|hussar|huszar|boyar|plumed|winged/.test(t) && L.cls === 'cav') L.head = 'head_great';
    if (/winged|plumed|huszar/.test(t)) L.head = 'head_feather';
    if (/king|hero|centurion/.test(t)) L.head = 'head_crown';
    if (L.cls === 'cav' && !L.head) L.head = 'head_helm';
    if (L.cls === 'cav' && L.mount === 'ele') L.scale = 1.0;
  }
  L.armL = L.cls === 'cav' ? (L.sh || (L.w === 'bow' ? 'armL_bow' : 'armL_shield')) : (L.w === 'bow' ? 'armL_bow' : (L.w === 'xbow' || L.w === 'gun') ? 'armL_hold' : (L.sh || (L.cls === 'vill' || L.cls === 'priest' ? 'armL' : 'armL')));
  L.armR = L.w === 'bow' ? 'armR_draw' : 'armR_' + (L.w === 'bomb' ? 'bomb' : L.w);
  if (!PARTS[L.armR]) L.armR = 'armR_hold';
  return (LOOKS[type] = L);
}
// ---------------------------------------------------------------- terrain
const T3 = { vx: 0, vz: 0, h: null, vao: null, n: 0, wvao: null, wn: 0, fogTex: null, fogData: null, grid: null, key: '', waterY: -0.35, bio: 'normal' };
function terrainBuild() {
  const cols = MAP_COLS, rows = MAP_ROWS, vx = cols * 2 + 1, vz = rows * 2 + 1, sp = TILE_SIZE * SC / 2;
  const tile = (c, r) => { c = Math.max(0, Math.min(cols - 1, c)); r = Math.max(0, Math.min(rows - 1, r)); return mapGrid[r] ? mapGrid[r][c] : 0; };
  const samp = (fn, i, j) => { const fx = i / 2 - 0.5, fz = j / 2 - 0.5, c0 = Math.floor(fx), r0 = Math.floor(fz), tx = fx - c0, tz = fz - r0; const g = (c, r) => fn(tile(c, r)); return (g(c0, r0) * (1 - tx) + g(c0 + 1, r0) * tx) * (1 - tz) + (g(c0, r0 + 1) * (1 - tx) + g(c0 + 1, r0 + 1) * tx) * tz; };
  const h = new Float32Array(vx * vz), wat = new Float32Array(vx * vz), mat = new Float32Array(vx * vz * 4);
  for (let j = 0; j < vz; j++) for (let i = 0; i < vx; i++) {
    const k = j * vx + i, X = i * sp, Z = j * sp;
    const w = samp(t => t === 2 ? 1 : 0, i, j), d = samp(t => t === 1 ? 1 : 0, i, j), s = samp(t => t === 3 ? 1 : 0, i, j);
    wat[k] = w; mat[k * 4] = Math.max(0, 1 - d - s - w * 0.5); mat[k * 4 + 1] = d; mat[k * 4 + 2] = s + w * 0.6; mat[k * 4 + 3] = w;
    const hills = (fbm(X / 26, Z / 26) - 0.5) * 2.2 + (fbm(X / 70 + 9, Z / 70 + 4) - 0.5) * 2.6;
    const ed = Math.min(X, Z, (vx - 1) * sp - X, (vz - 1) * sp - Z), ef = sm(0, 9, ed);
    h[k] = ((hills * 0.8 + 1.1) * (1 - Math.min(1, w * 1.4)) - 1.7 * Math.min(1, w * 1.25)) * ef + (1 - ef) * -1.6; if (ed < 9) wat[k] = Math.max(wat[k], 1 - ef);
  }
  // soften once so banks slope instead of stepping
  const h2 = new Float32Array(h);
  for (let j = 1; j < vz - 1; j++) for (let i = 1; i < vx - 1; i++) { const k = j * vx + i; h2[k] = (h[k] * 4 + h[k - 1] + h[k + 1] + h[k - vx] + h[k + vx]) / 8; }
  T3.h = h2; T3.vx = vx; T3.vz = vz; T3.sp = sp;
  const pos = new Float32Array(vx * vz * 3), nrm = new Float32Array(vx * vz * 3);
  for (let j = 0; j < vz; j++) for (let i = 0; i < vx; i++) { const k = j * vx + i; pos[k * 3] = i * sp; pos[k * 3 + 1] = h2[k]; pos[k * 3 + 2] = j * sp; }
  for (let j = 0; j < vz; j++) for (let i = 0; i < vx; i++) { const k = j * vx + i, a = h2[j * vx + Math.max(0, i - 1)], b = h2[j * vx + Math.min(vx - 1, i + 1)], c = h2[Math.max(0, j - 1) * vx + i], d = h2[Math.min(vz - 1, j + 1) * vx + i]; const nx = (a - b) / (2 * sp), nz = (c - d) / (2 * sp), l = Math.hypot(nx, 1, nz); nrm[k * 3] = nx / l; nrm[k * 3 + 1] = 1 / l; nrm[k * 3 + 2] = nz / l; }
  const idx = []; const widx = [];
  for (let j = 0; j < vz - 1; j++) for (let i = 0; i < vx - 1; i++) { const a = j * vx + i, b = a + 1, c = a + vx, d = c + 1; idx.push(a, c, b, b, c, d); if (h2[a] < T3.waterY + 0.12 || h2[b] < T3.waterY + 0.12 || h2[c] < T3.waterY + 0.12 || h2[d] < T3.waterY + 0.12) widx.push(a, c, b, b, c, d); }
  if (T3.vao) gl.deleteVertexArray(T3.vao);
  T3.vao = gl.createVertexArray(); gl.bindVertexArray(T3.vao);
  const mkb = (data, loc, size, target) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); };
  mkb(pos, 0, 3); mkb(nrm, 1, 3); mkb(mat, 2, 4);
  const eb = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(idx), gl.STATIC_DRAW); T3.n = idx.length;
  gl.bindVertexArray(null);
  // water: same vertices, flat at water level, depth attribute = how far the ground is below the surface
  const wpos = new Float32Array(vx * vz * 3), dep = new Float32Array(vx * vz);
  for (let k = 0; k < vx * vz; k++) { wpos[k * 3] = pos[k * 3]; wpos[k * 3 + 1] = T3.waterY; wpos[k * 3 + 2] = pos[k * 3 + 2]; dep[k] = T3.waterY - h2[k]; }
  if (T3.wvao) gl.deleteVertexArray(T3.wvao);
  T3.wvao = gl.createVertexArray(); gl.bindVertexArray(T3.wvao);
  const mkw = (data, loc, size) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); };
  mkw(wpos, 0, 3); mkw(dep, 1, 1);
  const web = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, web); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(widx), gl.STATIC_DRAW); T3.wn = widx.length;
  gl.bindVertexArray(null);
  { const MW = (vx - 1) * sp, MH = (vz - 1) * sp, F = 900, q = [];
    const quad = (x0, z0, x1, z1) => q.push(x0, T3.waterY, z0, 2, x1, T3.waterY, z0, 2, x0, T3.waterY, z1, 2, x1, T3.waterY, z0, 2, x1, T3.waterY, z1, 2, x0, T3.waterY, z1, 2);
    quad(-F, -F, MW + F, 0); quad(-F, MH, MW + F, MH + F); quad(-F, 0, 0, MH); quad(MW, 0, MW + F, MH);
    const sp2 = new Float32Array(q.length / 4 * 3), dd = new Float32Array(q.length / 4); for (let i = 0; i < dd.length; i++) { sp2[i * 3] = q[i * 4]; sp2[i * 3 + 1] = q[i * 4 + 1]; sp2[i * 3 + 2] = q[i * 4 + 2]; dd[i] = q[i * 4 + 3]; }
    if (T3.svao) gl.deleteVertexArray(T3.svao); T3.svao = gl.createVertexArray(); gl.bindVertexArray(T3.svao);
    const mk2 = (data, loc, size) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); };
    mk2(sp2, 0, 3); mk2(dd, 1, 1); T3.sn = dd.length; gl.bindVertexArray(null); }
  T3.grid = mapGrid; T3.cols = cols; T3.rows = rows;
  if (T3.fogTex) gl.deleteTexture(T3.fogTex);
  T3.fogTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, T3.fogTex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, cols, rows, 0, gl.RED, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  T3.fogData = new Uint8Array(cols * rows);
  { const PS = 256, pa = new Uint8Array(PS * PS), MW = (vx - 1) * sp, MH = (vz - 1) * sp;
    for (let j = 0; j < PS; j++) for (let i = 0; i < PS; i++) { const x = (i + 0.5) / PS * MW, z = (j + 0.5) / PS * MH; const v = fbm(x * 0.07 + 7, z * 0.07 + 3); pa[j * PS + i] = Math.max(0, Math.min(255, (v * 1.25 - 0.12) * 255)); }
    T3.patchA = pa; T3.PS = PS; if (T3.patchTex) gl.deleteTexture(T3.patchTex);
    T3.patchTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, T3.patchTex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, PS, PS, 0, gl.RED, gl.UNSIGNED_BYTE, pa);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); T3.mapW = MW; T3.mapH = MH; }
}
function gY(gx, gy) {     // ground height at game coordinates
  if (!T3.h) return 0;
  const sp = T3.sp, fx = Math.max(0, Math.min(T3.vx - 1.001, gx * SC / sp)), fz = Math.max(0, Math.min(T3.vz - 1.001, gy * SC / sp)), i = fx | 0, j = fz | 0, tx = fx - i, tz = fz - j, h = T3.h, vx = T3.vx;
  return (h[j * vx + i] * (1 - tx) + h[j * vx + i + 1] * tx) * (1 - tz) + (h[(j + 1) * vx + i] * (1 - tx) + h[(j + 1) * vx + i + 1] * tx) * tz;
}
// packed-dirt mask under and around buildings (painted on a small canvas, uploaded when the layout changes)
const DM = 512;
function dirtMaskUpdate() {
  if (typeof buildings === 'undefined') return;
  let key = buildings.length; for (let i = 0; i < buildings.length; i++) { const b = buildings[i]; key = (key * 31 + (b.x | 0) * 7 + (b.y | 0) * 13 + (b.size | 0)) | 0; }
  key = key + '|' + (typeof MAP_WIDTH !== 'undefined' ? MAP_WIDTH : 0);
  if (T3.dirtKey === key && T3.dirtTex) return; T3.dirtKey = key;
  if (!T3.dirtCv) { T3.dirtCv = document.createElement('canvas'); T3.dirtCv.width = DM; T3.dirtCv.height = DM; }
  const cx = T3.dirtCv.getContext('2d'); cx.fillStyle = '#000'; cx.fillRect(0, 0, DM, DM);
  const kx = DM / MAP_WIDTH, ky = DM / MAP_HEIGHT;
  for (const b of buildings) {
    if (b.type === 'palisade_wall' || b.type === 'palisade_gate' || b.type === 'wall' || b.type === 'gate') continue;
    const sz = b.size || 60, farm = b.type === 'farm' || b.type === 'plantation';
    const r = sz * (farm ? 0.85 : 0.95) * kx, x = b.x * kx, y = b.y * ky, ry = r * (ky / kx);
    cx.save(); cx.translate(x, y); cx.scale(1, ry / r);
    const g = cx.createRadialGradient(0, 0, r * 0.35, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.fill(); cx.restore();
    if (b.type === 'town_center') { const g2 = cx.createRadialGradient(x, y, r * 0.6, x, y, r * 1.5); g2.addColorStop(0, 'rgba(255,255,255,0.6)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = g2; cx.beginPath(); cx.arc(x, y, r * 1.5, 0, 7); cx.fill(); }
  }
  const d = cx.getImageData(0, 0, DM, DM).data, a = new Uint8Array(DM * DM); for (let i = 0; i < a.length; i++) a[i] = d[i * 4]; T3.dirtA = a;
  if (!T3.dirtTex) { T3.dirtTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, T3.dirtTex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, DM, DM, 0, gl.RED, gl.UNSIGNED_BYTE, a);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
  else { gl.bindTexture(gl.TEXTURE_2D, T3.dirtTex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, DM, DM, gl.RED, gl.UNSIGNED_BYTE, a); }
}
function fogUpdate() {
  if (!T3.fogData || typeof fogGrid === 'undefined') return;
  const c = T3.cols, r = T3.rows, d = T3.fogData;
  for (let y = 0; y < r; y++) { const row = fogGrid[y]; if (!row) continue; for (let x = 0; x < c; x++) { const v = row[x] | 0; d[y * c + x] = v >= 2 ? 255 : v === 1 ? 150 : 0; } }
  gl.bindTexture(gl.TEXTURE_2D, T3.fogTex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, c, r, gl.RED, gl.UNSIGNED_BYTE, d);
}
// ---------------------------------------------------------------- batches (instances per mesh)
const batches = new Map();
function batchFor(g) { let b = batches.get(g); if (!b) { b = g; batches.set(g, b); } return b; }
function addInst(g, M, fam, tr, tg, tb) {
  let b = g; if (b.cnt >= b.cap) { b.cap *= 2; const nd = new Float32Array(b.cap * 20); nd.set(b.data); b.data = nd; }
  const o = b.cnt * 20, d = b.data; for (let i = 0; i < 16; i++) d[o + i] = M[i]; d[o + 16] = fam; d[o + 17] = tr; d[o + 18] = tg; d[o + 19] = tb; b.cnt++;
  if (b.cnt === 1) batches.set(g, g);
}
// ---------------------------------------------------------------- families / palettes
let famIdx = {}, famArr = new Float32Array(216 * 3);
function setupFam() {
  const P = window.M3D && window.M3D.pal || {}, names = Object.keys(P); famIdx = {};
  names.forEach((n, i) => { famIdx[n] = i; P[n].forEach((h, s) => { const c = hex3(h); famArr.set(c, (i * 9 + s) * 3); }); });
}
function famOf(owner) {
  const f = typeof factions !== 'undefined' && factions[owner]; const civ = f && f.civ; const M = window.M3D || {};
  const key = (M.fam && M.fam[civ]) || 'west'; return famIdx[key] || 0;
}
function teamRGB(owner) { const f = typeof factions !== 'undefined' && factions[owner]; const c = f && f.color || '#3b82f6'; return hex3(c.length === 7 ? c : '#3b82f6'); }
// ---------------------------------------------------------------- scene gathering
const tmpM = new Float32Array(16), tmpB = new Float32Array(16), tmpL = new Float32Array(16), tmpR = new Float32Array(16);
const trk = new Map();          // unit id -> smoothed pose / animation state
let corpses = [], frameN = 0, vpM = null, camPos = [0, 0, 0], T = 0, lastT = 0, dtF = 0.016, frustum = null;
const vis = { f: (gx, gy) => true };
function fogAt(gx, gy) { if (reveal) return 2; const r = fogGrid[Math.floor(gy / TILE_SIZE)]; return r ? (r[Math.floor(gx / TILE_SIZE)] | 0) : 0; }
function inView(x, y, z, r) {
  const m = vpM, cx = m[0] * x + m[4] * y + m[8] * z + m[12], cy = m[1] * x + m[5] * y + m[9] * z + m[13], cw = m[3] * x + m[7] * y + m[11] * z + m[15];
  if (cw < -r) return false; const k = r * 1.8 + 0.001; return Math.abs(cx) <= cw + k * m[0] + k && Math.abs(cy) <= cw + k;
}
const ISWALL = t => t === 'palisade_wall' || t === 'palisade_gate';
function isVic() { try { return !!(window.G66 && G66.on); } catch (e) { return false; } }
const BFAM = { japanese: 'as', chinese: 'as', indians: 'as', turks: 'me', ethiopians: 'me', malians: 'me', cumans: 'na', mapuche: 'na', poles: 'us', catalans: 'eu' };
const barKey = (type, civ) => (type === 'barracks18' ? 'bar18_' : 'bar17_') + (BFAM[civ] || 'eu');
function bgeo(b) { if (isVic() && (b.type === 'barracks' || b.type === 'barracks18')) { const g = geo(barKey(b.type, (factions[b.owner] || {}).civ)); if (g) return g; } if (b.type === 'mining_camp') { const g = geo('bm_mine'); if (g) return g; } if (isVic()) { const g = geo('bv_' + b.type); if (g) return g; } return geo('b_' + (b.type === 'town_center' ? tcKey(b) : b.type)) || geo('b_' + b.type); }
function gatherBuildings() {
  for (const b of buildings) {
    if (!reveal && fogAt(b.x, b.y) < 1 && !isAlly(b.owner)) continue;
    const g = bgeo(b); if (!g) continue;
    const gx = b.x * SC, gz = b.y * SC, gy = gY(b.x, b.y), sz = (b.size || g.size || 60) * SC * (b.type === 'town_center' ? 1.36 : b.type === 'house' ? 1.34 : 1.14) / (g.fp || 8), prog = b.built === false ? Math.max(0.12, (b.buildProgress || 0) / (b.buildTime || 1)) : 1;
    if (!inView(gx, gy + 3, gz, g.fp * sz)) continue;
    let yaw = -((b.rot | 0) % 8) * Math.PI / 4;
    if (ISWALL(b.type)) yaw = wallYaw(b);
    const t = teamRGB(b.owner);
    if (b.built === false && !ISWALL(b.type)) {          // a little construction yard instead of a shrunk building
      const sg = geo(prog < 0.34 ? 'site0' : prog < 0.72 ? 'site1' : 'site2'); if (sg) {
        const wsz = (b.size || g.size || 60) * SC * 1.08 / 8, sy = Math.max(0.55, Math.min(2.4, 0.72 * g.h * sz / (4 * wsz)));
        M4.trs(tmpM, gx, gy - 0.05, gz, yaw, wsz, wsz * (prog < 0.34 ? 1 : sy), wsz); addInst(sg, tmpM, famOf(b.owner), t[0], t[1], t[2]);
        if (b.maxHp && b.hp > 0) hpBars.push([gx, gy + 3.6 * wsz * (prog < 0.34 ? 1 : sy) + 1.0, gz, prog, '#fbbf24', 1]); continue;
      }
    }
    M4.trs(tmpM, gx, gy - 0.12, gz, yaw, sz, sz * (0.25 + 0.75 * prog), sz);
    addInst(g, tmpM, famOf(b.owner), t[0], t[1], t[2]);
    if (b.maxHp && b.hp > 0 && (b.hp < b.maxHp * 0.99 || b.built === false)) { const hh = g.h * sz + 1.2, fr = b.built === false ? prog : b.hp / b.maxHp; hpBars.push([gx, gy + hh, gz, fr, b.built === false ? '#fbbf24' : (isAlly(b.owner) ? '#4ade80' : '#f87171')]); }
  }
}
function tcKey(b) { const a = typeof factions !== 'undefined' && factions[b.owner] ? (factions[b.owner].age | 0) : 3; return a <= 1 ? 'town_center_a1' : a === 2 ? 'town_center_a2' : a >= 4 ? 'town_center_a4' : 'town_center'; }
function isAlly(o) { try { return o === 'player' || isAllied(o, 'player'); } catch (e) { return false; } }
function wallYaw(b) { let h = 0, v = 0; for (const o of buildings) { if (o === b || !ISWALL(o.type)) continue; const dx = Math.abs(o.x - b.x), dy = Math.abs(o.y - b.y); if (dx < 70 && dy < 20) h++; else if (dy < 70 && dx < 20) v++; } return v > h ? Math.PI / 2 : 0; }
const TREEN = { oak: 3, maple: 3, pine: 3, snowpine: 2, snowfir: 2, birch: 2, palm: 2, acacia: 2, jungle: 2, banyan: 2 };

// ---------------------------------------------------------------- ground clutter: grass tufts, flowers, pebbles (placed by hashing, nothing stored)
const CL = {};
function clutterGeo(kind) {
  if (CL[kind] !== undefined) return CL[kind];
  let rs = 12345 + kind.length * 77 + kind.charCodeAt(kind.length - 1); const rnd = () => { rs = (Math.imul(rs, 1664525) + 1013904223) | 0; return ((rs >>> 8) & 0xffff) / 65536; };
  const P = [], N = [], C = [], S = [];
  const vtx = (p, n, c, s, mlt) => { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); C.push(c[0], c[1], c[2]); S.push(s, mlt); };
  const blade = (x, z, h, w, ang, bend, c0, c1) => { const ca = Math.cos(ang), sa = Math.sin(ang); const bx = -sa * w / 2, bz = ca * w / 2; const tx = x + ca * bend * h, tz = z + sa * bend * h; const mx = x + ca * bend * h * 0.35, mz = z + sa * bend * h * 0.35; const n = [ca * 0.3, 0.9, sa * 0.3];
    const cm = [(c0[0] + c1[0]) / 2, (c0[1] + c1[1]) / 2, (c0[2] + c1[2]) / 2];
    vtx([x - bx, 0, z - bz], n, c0, 11, 255); vtx([x + bx, 0, z + bz], n, c0, 11, 255); vtx([mx - bx * 0.7, h * 0.55, mz - bz * 0.7], n, cm, 11, 255);
    vtx([x + bx, 0, z + bz], n, c0, 11, 255); vtx([mx + bx * 0.7, h * 0.55, mz + bz * 0.7], n, cm, 11, 255); vtx([mx - bx * 0.7, h * 0.55, mz - bz * 0.7], n, cm, 11, 255);
    vtx([mx - bx * 0.7, h * 0.55, mz - bz * 0.7], n, cm, 11, 255); vtx([mx + bx * 0.7, h * 0.55, mz + bz * 0.7], n, cm, 11, 255); vtx([tx, h, tz], n, c1, 11, 255); };
  const G0 = [0.16, 0.31, 0.09], G1 = [0.58, 0.78, 0.26];
  if (kind === 'tuft') { for (let i = 0; i < 11; i++) { const a = rnd() * 6.28, r = rnd() * 0.12; blade(Math.cos(a) * r, Math.sin(a) * r, 0.28 + rnd() * 0.30, 0.05, rnd() * 6.28, 0.25 + rnd() * 0.45, G0, G1); } }
  else if (kind === 'tuft2') { for (let i = 0; i < 5; i++) { const a = rnd() * 6.28, r = rnd() * 0.07; blade(Math.cos(a) * r, Math.sin(a) * r, 0.16 + rnd() * 0.14, 0.06, rnd() * 6.28, 0.2 + rnd() * 0.4, G0, [0.34, 0.52, 0.16]); } }
  else if (kind.indexOf('fl') === 0) { const FC = [[0.97, 0.97, 0.90], [0.98, 0.86, 0.22], [0.72, 0.45, 0.85], [0.92, 0.30, 0.25]][+kind[2]];
    for (let i = 0; i < 4; i++) blade(0, 0, 0.30 + rnd() * 0.08, 0.04, i * 1.57 + rnd(), 0.15, G0, G1);
    const hy = 0.40, hr = 0.075; for (let k = 0; k < 5; k++) { const a0 = k / 5 * 6.28, a1 = (k + 1) / 5 * 6.28; vtx([0, hy, 0], [0, 1, 0], [0.9, 0.75, 0.2], 0, 100); vtx([Math.cos(a0) * hr, hy + 0.01, Math.sin(a0) * hr], [0, 1, 0], FC, 0, 100); vtx([Math.cos(a1) * hr, hy + 0.01, Math.sin(a1) * hr], [0, 1, 0], FC, 0, 100); } }
  else if (kind === 'peb') { const R = 0.10, V = [[R, 0, 0], [-R, 0, 0], [0, R * 0.7, 0], [0, 0, R], [0, 0, -R]]; const cc = [0.42, 0.40, 0.36]; const F = [[0, 3, 2], [3, 1, 2], [1, 4, 2], [4, 0, 2], [3, 0, 4], [1, 3, 4]];
    for (const f of F) { const a = V[f[0]], b = V[f[1]], c = V[f[2]]; const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; if (ny < 0 && f[2] !== 2) { nx = -nx; ny = -ny; nz = -nz; } for (const v of [a, b, c]) vtx(v, [nx, ny, nz], cc, 0, 100); } }
  const n = P.length / 3; if (!n) return (CL[kind] = null);
  const g = makeVAO(new Float32Array(P), new Float32Array(N), new Float32Array(C), new Float32Array(S), n, 1); g.q = 1; g.key = 'cl_' + kind; g.noShadow = true; g.n = n; return (CL[kind] = g);
}
function gatherClutter() {
  E3.clN = 0; E3.clW = [!!T3.patchA, LOOK.name];
  if (!T3.patchA || LOOK.name === 'snow') return;
  const R = Math.max(26, Math.min(78, cam.D * 0.82)), CS = 1.0, cx0 = Math.floor((cam.tx - R) / CS), cx1 = Math.floor((cam.tx + R) / CS), cz0 = Math.floor((cam.tz - R) / CS), cz1 = Math.floor((cam.tz + R) / CS);
  const PS = T3.PS, MW = T3.mapW, MH = T3.mapH, dirtA = T3.dirtA, ex = camPos[0], ez = camPos[2], dry = LOOK.name === 'desert';
  for (let cz = cz0; cz <= cz1; cz++) for (let cx = cx0; cx <= cx1; cx++) {
    const h0 = hash2(cx, cz); const wx0 = (cx + 0.2 + 0.6 * hash2(cx + 91, cz)) * CS, wz0 = (cz + 0.2 + 0.6 * hash2(cx, cz + 57)) * CS;
    const dx = wx0 - cam.tx, dz = wz0 - cam.tz, d2 = dx * dx + dz * dz; if (d2 > R * R) continue; const fall = 1 - Math.sqrt(d2) / R;
    if (h0 > 0.78 * (0.35 + 0.65 * fall) + 0.1) continue;
    if (wx0 < 1 || wz0 < 1 || wx0 > MW - 1 || wz0 > MH - 1) continue;
    const gx = wx0 / SC, gy = wz0 / SC; const col = Math.floor(gx / TILE_SIZE), row = Math.floor(gy / TILE_SIZE); const rr = mapGrid[row]; if (!rr || rr[col] !== 0) continue;
    const y = gY(gx, gy); if (y < 0.18) continue;
    const pv = T3.patchA[Math.min(PS - 1, (wz0 / MH * PS) | 0) * PS + Math.min(PS - 1, (wx0 / MW * PS) | 0)]; const dm = dirtA ? dirtA[Math.min(DM - 1, (gy / MAP_HEIGHT * DM) | 0) * DM + Math.min(DM - 1, (gx / MAP_WIDTH * DM) | 0)] : 0;
    if (dm > 60) continue;
    if (!reveal && fogAt(gx, gy) < 1) continue;
    if (!inView(wx0, y + 0.3, wz0, 1.4)) continue;
    const r2 = hash2(cx + 17, cz + 5), r3 = hash2(cx + 5, cz + 33), onDirt = pv > 158; const yaw = r2 * 6.28; let kind, s = 1.35 + 1.0 * r3, tr = 0, tg = 0, tb = 0;
    if (onDirt) { continue; }
    else { const k = h0 * 7.3 % 1; if (k < 0.06) kind = 'fl' + ((r3 * 4) | 0); else kind = k < 0.4 ? 'tuft2' : 'tuft'; tr = (r3 - 0.5) * 0.3 + (pv > 140 ? 0.22 : 0); tg = (r2 - 0.5) * 0.22; tb = -(pv > 140 ? 0.15 : 0); if (dry) { tr += 0.1; tg -= 0.04; } if (kind === 'tuft' && fall < 0.25) kind = 'tuft2'; }
    const g = clutterGeo(kind); if (!g) continue;
    s *= (E3.clScale || 1); M4.trs(tmpM, wx0, y - 0.02, wz0, yaw, s, s, s); addInst(g, tmpM, 0, tr, tg, tb); E3.clN = (E3.clN | 0) + 1;
  }
}

// ================================================================ FX: gun smoke, muzzle flash, explosions, fire, chimney smoke, dust
const FX = { cap: 9000, n: 0, ok: null, prog: null, vao: null, buf: null, dA: null, dB: null, sT: new Set(), track: [], bld: new Map(), wind: [0.55, 0, 0.28], sunScr: [0.5, 0.8], emitT: 0 };
(function () { const c = FX.cap; for (const k of ['x', 'y', 'z', 'vx', 'vy', 'vz', 'age', 'life', 's0', 's1', 'rot', 'rv', 'kd', 'al', 'cr', 'cg', 'cb', 'gr', 'dr', 'sd']) FX[k] = new Float32Array(c); FX.dA = new Float32Array(c * 12); FX.dB = new Float32Array(c * 12); })();
const VS_FX = `#version 300 es
precision highp float;
layout(location=0) in vec4 aA; layout(location=1) in vec4 aB; layout(location=2) in vec4 aC;
uniform mat4 uVP; uniform vec3 uRight, uUp, uCam; uniform float uFogN, uFogF;
out vec2 vUV; out vec4 vB; out vec4 vC; out float vF;
void main(){
  vec2 q=vec2(float(gl_VertexID&1), float(gl_VertexID>>1))*2.0-1.0; vUV=q;
  float c=cos(aB.x), s=sin(aB.x); vec2 r=vec2(q.x*c-q.y*s, q.x*s+q.y*c);
  vec3 wp=aA.xyz+(uRight*r.x+uUp*r.y)*aA.w; vB=aB; vC=aC; vF=smoothstep(uFogN,uFogF,length(wp-uCam));
  gl_Position=uVP*vec4(wp,1.0);
}`;
const FS_FX = `#version 300 es
precision highp float;
in vec2 vUV; in vec4 vB; in vec4 vC; in float vF; uniform vec3 uFogCol; uniform vec2 uSun; out vec4 o;
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return vn(p)*0.55+vn(p*2.1+3.7)*0.3+vn(p*4.3+1.3)*0.15; }
void main(){
  float t=vB.y, kind=vB.z, al=vB.w, r=length(vUV);
  vec2 pp=vUV*1.5+vC.w*31.0; float n=fbm(pp+vec2(0.0,t*0.7));
  if(kind<0.5 || (kind>3.5 && kind<4.5)){
    float shape=1.0-r+(n-0.5)*0.95; float a=smoothstep(0.02,0.5,shape);
    a*=al*smoothstep(0.0,0.10,t)*(1.0-smoothstep(0.5,1.0,t));
    float lit=clamp(0.5+0.5*dot(vUV/max(r,0.08),uSun)*(1.0-r*0.6),0.0,1.0)*(0.55+0.45*n);
    vec3 col=vC.rgb*(0.58+0.55*lit); col=mix(col,uFogCol,vF*0.65);
    o=vec4(col,a*(1.0-vF*0.5));
  } else if(kind<1.5){
    float shape=1.0-r+(n-0.5)*0.9; float a=smoothstep(0.05,0.6,shape);
    vec3 hot=mix(vec3(1.0,0.93,0.55),vec3(1.0,0.36,0.05),smoothstep(0.0,0.75,t+(1.0-shape)*0.45)); hot=mix(hot,vec3(0.32,0.05,0.02),smoothstep(0.62,1.0,t));
    o=vec4(hot*a*al*(1.0-t*0.55)*(1.0-vF),0.0);
  } else if(kind<2.5){
    float a=exp(-r*r*3.2)*(1.0-t); float star=pow(max(0.0,1.0-abs(vUV.x*vUV.y)*7.0),3.0)*(1.0-r)*0.7;
    o=vec4(vec3(1.0,0.80,0.42)*(a*1.7+star)*al*(1.0-vF),0.0);
  } else if(kind<3.5){
    if(abs(vUV.x)>0.8||abs(vUV.y)>0.8) discard;
    o=vec4(vC.rgb*(0.7+0.4*n),al*(1.0-smoothstep(0.75,1.0,t))*(1.0-vF));
  } else {
    float a=exp(-r*r*4.0)*(1.0-t); o=vec4(vec3(1.0,0.55,0.15)*a*al*(1.0-vF),0.0);
  }
}`;
function fxInit() {
  if (FX.ok !== null) return FX.ok;
  try {
    FX.prog = mkProg(VS_FX, FS_FX); FX.vao = gl.createVertexArray(); gl.bindVertexArray(FX.vao); FX.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, FX.buf); gl.bufferData(gl.ARRAY_BUFFER, FX.cap * 48, gl.DYNAMIC_DRAW);
    for (let k = 0; k < 3; k++) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 48, k * 16); gl.vertexAttribDivisor(k, 1); }
    gl.bindVertexArray(null); FX.ok = true;
  } catch (e) { console.warn('FX off: ' + e.message); FX.ok = false; }
  return FX.ok;
}
function fxEmit(kd, x, y, z, vx, vy, vz, life, s0, s1, rv, al, c, gr, dr) {
  let i = FX.n; if (i >= FX.cap) return; FX.n++;
  FX.x[i] = x; FX.y[i] = y; FX.z[i] = z; FX.vx[i] = vx; FX.vy[i] = vy; FX.vz[i] = vz; FX.age[i] = 0; FX.life[i] = life; FX.s0[i] = s0; FX.s1[i] = s1; FX.rot[i] = Math.random() * 6.28; FX.rv[i] = rv; FX.kd[i] = kd; FX.al[i] = al;
  FX.cr[i] = c[0]; FX.cg[i] = c[1]; FX.cb[i] = c[2]; FX.gr[i] = gr; FX.dr[i] = dr; FX.sd[i] = Math.random();
}
const rr = (a, b) => a + Math.random() * (b - a);
const GUNSMOKE = [0.88, 0.88, 0.86], DARKSMOKE = [0.16, 0.15, 0.14], GREYSMOKE = [0.55, 0.54, 0.52], DUST = [0.62, 0.52, 0.38], DIRT = [0.30, 0.22, 0.14];
function fxCap() { return FX.n > FX.cap * 0.82; }
function fxShot(p) {       // musket / hand cannon / cannon / siege launches
  const gx = p.x * SC, gz = p.y * SC; const gy = gY(p.x, p.y); if (!inView(gx, gy + 2, gz, 8)) return; if (!reveal && fogAt(p.x, p.y) < 2) return;
  const dx = p.tx - p.x, dy = p.ty - p.y, dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uz = dy / dl, kind = p.kind;
  if (kind === 'shot') {
    if (fxCap()) return; const h = gy + 2.0, mx = gx + ux * 1.1, mz = gz + uz * 1.1;
    fxEmit(2, mx, h, mz, 0, 0, 0, 0.10, 1.3, 1.9, 0, 1, [1, 1, 1], 0, 0);
    const n = 3 + (Math.random() < 0.5 ? 1 : 0); for (let i = 0; i < n; i++) { const sp = rr(0.8, 2.4); fxEmit(0, mx + ux * i * 0.3, h + rr(-0.1, 0.2), mz + uz * i * 0.3, ux * sp + rr(-0.3, 0.3), rr(0.15, 0.5), uz * sp + rr(-0.3, 0.3), rr(2.6, 4.4), rr(0.3, 0.5), rr(1.3, 2.1), rr(-0.4, 0.4), rr(0.30, 0.44), GUNSMOKE, -0.12, 1.5); }
  } else if (kind === 'cannon') {
    const big = (p.splash || 0) > 0 ? 1 : 0.5; const h = gy + 1.6 * (big > 0.6 ? 1 : 1.2), mx = gx + ux * 2.0 * big, mz = gz + uz * 2.0 * big;
    fxEmit(2, mx, h, mz, 0, 0, 0, 0.14, 3.4 * big + 0.8, 5.0 * big + 1.0, 0, 1, [1, 1, 1], 0, 0);
    fxEmit(1, mx + ux * 0.6, h, mz + uz * 0.6, ux * 5, 0.4, uz * 5, 0.28, 1.0 * big + 0.4, 2.2 * big + 0.5, 0, 0.85, [1, 1, 1], 0, 2);
    const n = big > 0.6 ? 7 : 3; for (let i = 0; i < n; i++) { const sp = rr(2.0, 6.0) * big; fxEmit(0, mx, h + rr(-0.2, 0.3), mz, ux * sp + rr(-0.8, 0.8), rr(0.2, 0.9), uz * sp + rr(-0.8, 0.8), rr(3.2, 5.6), rr(0.7, 1.2) * big + 0.3, rr(2.2, 3.6) * big + 0.8, rr(-0.3, 0.3), rr(0.42, 0.58), i % 3 ? GUNSMOKE : GREYSMOKE, -0.1, 1.1); }
    if (big > 0.6) for (let i = 0; i < 4; i++) fxEmit(4, gx + ux * 1.5 + rr(-1, 1), gy + 0.3, gz + uz * 1.5 + rr(-1, 1), rr(-1.8, 1.8), rr(0.1, 0.4), rr(-1.8, 1.8), rr(1.2, 2.2), 0.8, rr(2.6, 3.6), 0, 0.4, DUST, -0.02, 1.8);
  } else if (kind === 'stone' || kind === 'rocket' || kind === 'bolt') {
    if (kind === 'rocket') { fxEmit(1, gx, gy + 1.5, gz, 0, 1, 0, 0.4, 1.4, 0.4, 0, 0.9, [1, 1, 1], -2, 2); for (let i = 0; i < 3; i++) fxEmit(0, gx, gy + 1.5, gz, rr(-.5, .5), rr(.2, .8), rr(-.5, .5), 2.8, 0.6, 2.6, 0, 0.5, GUNSMOKE, -0.1, 1.2); }
    else if (kind === 'stone') for (let i = 0; i < 3; i++) fxEmit(4, gx + rr(-1, 1), gy + 0.4, gz + rr(-1, 1), rr(-1, 1), rr(0.2, 0.7), rr(-1, 1), 1.6, 0.6, rr(1.8, 2.6), 0, 0.35, DUST, -0.02, 1.8);
  }
}
function fxImpact(p) {
  const gx = p.tx * SC, gz = p.ty * SC, gy = gY(p.tx, p.ty); if (!inView(gx, gy + 1, gz, 10)) return; if (!reveal && fogAt(p.tx, p.ty) < 2) return; const kind = p.kind;
  if (kind === 'cannon' || kind === 'rocket') {
    const big = (p.splash || 0) >= 30 ? 1 : (p.splash || 0) > 0 ? 0.75 : 0.5;
    fxEmit(2, gx, gy + 1.0, gz, 0, 0, 0, 0.2, 2.4 * big + 1, 4.4 * big + 1.5, 0, 1, [1, 1, 1], 0, 0);
    for (let i = 0; i < 5 * big + 2; i++) fxEmit(1, gx + rr(-1, 1) * big, gy + 0.5, gz + rr(-1, 1) * big, rr(-1.5, 1.5), rr(1.6, 4.2), rr(-1.5, 1.5), rr(0.5, 0.95), rr(1.2, 2.1) * big + 0.4, 0.3, 0, 0.95, [1, 1, 1], -1.0, 2);
    for (let i = 0; i < 4 * big + 2; i++) fxEmit(0, gx + rr(-1, 1), gy + 1.0, gz + rr(-1, 1), rr(-1.2, 1.2), rr(1.4, 3.4), rr(-1.2, 1.2), rr(3.0, 5.2), rr(0.8, 1.4) * big + 0.4, rr(2.6, 4.4) * big + 1.0, rr(-0.3, 0.3), rr(0.42, 0.6), i % 2 ? DARKSMOKE : GREYSMOKE, -0.18, 1.1);
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; fxEmit(4, gx, gy + 0.3, gz, Math.cos(a) * rr(2.5, 4.5) * big, rr(0.1, 0.5), Math.sin(a) * rr(2.5, 4.5) * big, rr(1.5, 2.6), 0.9, rr(3.0, 4.6) * big + 0.6, 0, 0.5, DUST, -0.02, 2.2); }
    for (let i = 0; i < 9 * big + 2; i++) { const a = Math.random() * 6.28, sp = rr(2.5, 7.5); fxEmit(3, gx, gy + 0.5, gz, Math.cos(a) * sp, rr(3, 9), Math.sin(a) * sp, rr(0.9, 1.6), rr(0.12, 0.26), rr(0.12, 0.2), rr(-8, 8), 0.95, DIRT, 14, 0.1); }
    for (let i = 0; i < 6; i++) { const a = Math.random() * 6.28, sp = rr(1, 4); fxEmit(5, gx, gy + 0.6, gz, Math.cos(a) * sp, rr(3, 7), Math.sin(a) * sp, rr(0.7, 1.4), 0.25, 0.1, 0, 1, [1, 1, 1], 9, 0.2); }
  } else if (kind === 'stone') {
    for (let i = 0; i < 4; i++) fxEmit(4, gx + rr(-1, 1), gy + 0.4, gz + rr(-1, 1), rr(-2, 2), rr(0.3, 1.2), rr(-2, 2), rr(1.4, 2.4), 0.8, rr(2.4, 3.8), 0, 0.5, DUST, -0.02, 2);
    for (let i = 0; i < 4; i++) { const a = Math.random() * 6.28, sp = rr(1.5, 4); fxEmit(3, gx, gy + 0.4, gz, Math.cos(a) * sp, rr(2, 5), Math.sin(a) * sp, 1.1, 0.12, 0.1, rr(-6, 6), 0.9, [0.45, 0.43, 0.4], 12, 0.1); }
  } else if (kind === 'shot' && (p.splash || 0) > 0) {
    fxEmit(2, gx, gy + 0.8, gz, 0, 0, 0, 0.16, 1.6, 2.8, 0, 1, [1, 1, 1], 0, 0); for (let i = 0; i < 3; i++) fxEmit(1, gx + rr(-.5, .5), gy + 0.4, gz + rr(-.5, .5), rr(-1, 1), rr(1.2, 2.6), rr(-1, 1), rr(0.4, 0.7), 1.0, 0.2, 0, 0.9, [1, 1, 1], -0.6, 2);
    for (let i = 0; i < 3; i++) fxEmit(0, gx + rr(-.6, .6), gy + 0.8, gz + rr(-.6, .6), rr(-.8, .8), rr(1.0, 2.2), rr(-.8, .8), rr(2.4, 3.8), 0.7, rr(2.0, 3.2), rr(-.3, .3), 0.45, i % 2 ? DARKSMOKE : GREYSMOKE, -0.15, 1.1);
    for (let i = 0; i < 3; i++) fxEmit(4, gx, gy + 0.3, gz, rr(-2, 2), rr(0.1, 0.4), rr(-2, 2), rr(1.2, 2.0), 0.6, rr(1.8, 2.8), 0, 0.4, DUST, -0.02, 2);
  } else if (kind === 'shot') { if (Math.random() < 0.4 && !fxCap()) fxEmit(4, gx, gy + 0.3, gz, 0, 0.3, 0, 0.9, 0.25, 0.9, 0, 0.3, DUST, 0, 2); }
}
const CHIM = { house: 1, town_center: 1.5, blacksmith: 1.3, barracks: 0.6, bakery: 1, tavern: 0.8, mill: 0.0, castle: 0.5, manor: 0.9, forge: 1.2 };
function fxBuilding(b, dt, now) {
  const sz = (b.size || 60) * SC, gx = b.x * SC, gz = b.y * SC, gy = gY(b.x, b.y); const g = bgeo(b), bh = (g && g.h ? g.h : 4) * ((g && g.size) ? 1 : 1);
  const hpf = b.maxHp ? Math.max(0, Math.min(1, b.hp / b.maxHp)) : 1;
  let st = FX.bld.get(b.id); if (!st) { st = { hp: b.hp, dmgT: -99, built: !!b.built, x: b.x, y: b.y, sz, type: b.type, seen: 0 }; FX.bld.set(b.id, st); }
  if (b.hp < st.hp - 0.01) st.dmgT = now; st.hp = b.hp; st.built = !!b.built; st.x = b.x; st.y = b.y; st.sz = sz; st.hpf = hpf; st.seen = frameN;
  if (!inView(gx, gy + 2, gz, sz * 1.5 + 4)) return; if (!reveal && fogAt(b.x, b.y) < 1) return;
  if (b.built !== false && hpf < 0.66 && !ISWALL(b.type)) {
    const dmg = Math.pow(1 - hpf, 1.15), rate = (6 + 26 * dmg) * Math.min(2.2, sz / 6) * dt;       // flames and smoke per second
    let nF = Math.floor(rate) + (Math.random() < rate % 1 ? 1 : 0);
    for (let i = 0; i < nF && !fxCap(); i++) { const x = gx + rr(-0.45, 0.45) * sz, z = gz + rr(-0.45, 0.45) * sz, y = gy + rr(0.4, 0.8) * bh;
      if (hpf < 0.5 || Math.random() < 0.5) fxEmit(1, x, y, z, rr(-0.3, 0.3), rr(1.4, 2.8), rr(-0.3, 0.3), rr(0.6, 1.1), rr(0.9, 1.5), 0.2, 0, 0.95, [1, 1, 1], -0.3, 1.5);
      if (Math.random() < 0.5) fxEmit(0, x, y + 0.5, z, rr(-0.2, 0.2) + FX.wind[0] * 0.4, rr(1.4, 2.4), rr(-0.2, 0.2) + FX.wind[2] * 0.4, rr(3.4, 5.6), rr(0.9, 1.5), rr(3.2, 5.4) * Math.min(1.6, sz / 6) + 0.6, rr(-0.3, 0.3), rr(0.5, 0.7), dmg > 0.55 ? DARKSMOKE : GREYSMOKE, -0.35, 0.5);
      if (dmg > 0.5 && Math.random() < 0.12) fxEmit(5, x, y, z, rr(-1, 1), rr(2, 4), rr(-1, 1), rr(0.8, 1.6), 0.22, 0.08, 0, 1, [1, 1, 1], 6, 0.3); }
  } else if (b.built !== false && CHIM[b.type] && hpf > 0.66) {
    const k = CHIM[b.type] * ((b.id | 0) % 3 === 0 ? 0.4 : 1); if (Math.random() < dt * 1.5 * k && !fxCap()) { const h = hash2(b.id | 0, 77); fxEmit(0, gx + (h - 0.5) * sz * 0.35, gy + bh * 0.9, gz + (hash2(b.id | 0, 78) - 0.5) * sz * 0.3, FX.wind[0] * 0.5, rr(0.7, 1.2), FX.wind[2] * 0.5, rr(3.8, 5.6), 0.35, rr(1.5, 2.3), rr(-0.2, 0.2), 0.28, b.type === 'blacksmith' ? [0.30, 0.29, 0.28] : [0.62, 0.61, 0.59], -0.05, 0.4); }
  }
}
function fxCollapse(st) {
  const gx = st.x * SC, gz = st.y * SC, gy = gY(st.x, st.y), sz = Math.max(3, st.sz); if (!inView(gx, gy + 2, gz, sz * 1.5 + 6)) return;
  fxEmit(2, gx, gy + 1.8, gz, 0, 0, 0, 0.2, sz * 0.35, sz * 0.7, 0, 0.7, [1, 1, 1], 0, 0);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + rr(0, 0.4); fxEmit(4, gx + Math.cos(a) * sz * 0.3, gy + 0.5, gz + Math.sin(a) * sz * 0.3, Math.cos(a) * rr(1.6, 3.2), rr(0.2, 0.9), Math.sin(a) * rr(1.6, 3.2), rr(2.2, 3.8), sz * 0.12, sz * rr(0.35, 0.6) + 1.3, rr(-0.3, 0.3), 0.5, i % 3 ? DUST : GREYSMOKE, -0.05, 1.4); }
  for (let i = 0; i < 7; i++) fxEmit(0, gx + rr(-0.3, 0.3) * sz, gy + 1.5, gz + rr(-0.3, 0.3) * sz, rr(-0.6, 0.6) + FX.wind[0] * 0.3, rr(1.4, 3.2), rr(-0.6, 0.6) + FX.wind[2] * 0.3, rr(4.0, 6.5), sz * 0.15, sz * rr(0.45, 0.8) + 1.5, rr(-0.2, 0.2), 0.5, [0.24, 0.23, 0.22], -0.25, 0.6);
  for (let i = 0; i < 6; i++) fxEmit(1, gx + rr(-0.3, 0.3) * sz, gy + 1.0, gz + rr(-0.3, 0.3) * sz, rr(-1, 1), rr(2, 4), rr(-1, 1), rr(0.7, 1.2), rr(1.0, 1.8), 0.3, 0, 0.9, [1, 1, 1], -0.5, 1.5);
  for (let i = 0; i < 22; i++) { const a = Math.random() * 6.28, sp = rr(2, 8); fxEmit(3, gx + Math.cos(a) * sz * 0.2, gy + 1.5, gz + Math.sin(a) * sz * 0.2, Math.cos(a) * sp, rr(4, 11), Math.sin(a) * sp, rr(1.0, 1.8), rr(0.16, 0.34), rr(0.14, 0.26), rr(-8, 8), 0.95, i % 2 ? [0.38, 0.3, 0.22] : [0.46, 0.44, 0.40], 15, 0.12); }
}
function fxUpdate(dt) {
  if (!fxInit()) return; const now = T; let paused = false; try { paused = !!paused22; } catch (e) { }
  if (paused) dt = 0;
  // --- watch projectiles: launch effects and impacts
  const cur = new Set();
  for (const p of projectiles) {
    cur.add(p);
    if (!p._fx) { p._fx = 1; const k = p.kind; if (k === 'shot' || k === 'cannon' || k === 'stone' || k === 'rocket') { try { fxShot(p); } catch (e) { } } if (k === 'cannon' || k === 'stone' || k === 'rocket' || k === 'shot') FX.track.push(p); }
  }
  for (let i = FX.track.length - 1; i >= 0; i--) { const p = FX.track[i]; if (!cur.has(p)) { try { fxImpact(p); } catch (e) { } FX.track.splice(i, 1); } }
  // --- buildings: chimneys, fires, collapse
  for (const b of buildings) fxBuilding(b, dt, now);
  if (frameN % 30 === 0) for (const [id, st] of FX.bld) if (st.seen !== frameN && st.seen < frameN - 1) { if (st.built && now - st.dmgT < 3 && st.type !== 'palisade_wall') fxCollapse(st); FX.bld.delete(id); }
  // --- cavalry kick up dust
  if (dt > 0) for (const u of units) { const t = trk.get(u.id); if (!t || t.seen !== frameN || (t.spd || 0) < 0.55) continue; const L = look2(u.type, u.owner); if (L.cls !== 'cav' && L.cls !== 'siege') continue; if (Math.random() > dt * 7 || fxCap()) continue;
    const gx = u.x * SC, gz = u.y * SC, gy = gY(u.x, u.y); if (!inView(gx, gy + 1, gz, 4)) continue; fxEmit(4, gx - Math.cos(-t.yaw) * 0.8 + rr(-0.4, 0.4), gy + 0.2, gz + Math.sin(-t.yaw) * 0.8 + rr(-0.4, 0.4), rr(-0.3, 0.3), rr(0.2, 0.6), rr(-0.3, 0.3), rr(1.0, 1.7), 0.35, rr(1.2, 1.9), rr(-0.4, 0.4), 0.28, DUST, -0.02, 2); }
  // --- simulate
  const w = FX.wind;
  for (let i = FX.n - 1; i >= 0; i--) {
    const a = (FX.age[i] += dt); if (a >= FX.life[i]) { const l = --FX.n; if (i !== l) for (const k of FXK) FX[k][i] = FX[k][l]; continue; }
    const kd = FX.kd[i], dr = Math.exp(-FX.dr[i] * dt);
    if (kd === 0 || kd === 4) { FX.vx[i] = w[0] * 0.5 + (FX.vx[i] - w[0] * 0.5) * dr; FX.vz[i] = w[2] * 0.5 + (FX.vz[i] - w[2] * 0.5) * dr; FX.vy[i] = FX.vy[i] * dr - FX.gr[i] * dt; }
    else { FX.vx[i] *= dr; FX.vz[i] *= dr; FX.vy[i] = FX.vy[i] * dr - FX.gr[i] * dt; }
    FX.x[i] += FX.vx[i] * dt; FX.y[i] += FX.vy[i] * dt; FX.z[i] += FX.vz[i] * dt; FX.rot[i] += FX.rv[i] * dt;
    if (kd === 3 || kd === 5) { const gyy = gY(FX.x[i] / SC, FX.z[i] / SC); if (FX.y[i] < gyy + 0.05) { FX.y[i] = gyy + 0.05; FX.vy[i] *= -0.25; FX.vx[i] *= 0.6; FX.vz[i] *= 0.6; FX.rv[i] = 0; } }
  }
}
const FXK = ['x', 'y', 'z', 'vx', 'vy', 'vz', 'age', 'life', 's0', 's1', 'rot', 'rv', 'kd', 'al', 'cr', 'cg', 'cb', 'gr', 'dr', 'sd'];
function fxDraw(view, SD, B) {
  if (!FX.ok || !FX.n) return;
  const R = [view[0], view[4], view[8]], U = [view[1], view[5], view[9]];
  let nA = 0, nB = 0; const dA = FX.dA, dB = FX.dB;
  for (let i = 0; i < FX.n; i++) {
    const kd = FX.kd[i], t = FX.age[i] / FX.life[i], e = 1 - (1 - t) * (1 - t), size = FX.s0[i] + (FX.s1[i] - FX.s0[i]) * (kd === 1 ? t : e);
    const add = kd === 1 || kd === 2 || kd === 5; const d = add ? dB : dA, o = (add ? nB++ : nA++) * 12;
    d[o] = FX.x[i]; d[o + 1] = FX.y[i]; d[o + 2] = FX.z[i]; d[o + 3] = size; d[o + 4] = FX.rot[i]; d[o + 5] = t; d[o + 6] = kd; d[o + 7] = FX.al[i]; d[o + 8] = FX.cr[i]; d[o + 9] = FX.cg[i]; d[o + 10] = FX.cb[i]; d[o + 11] = FX.sd[i];
  }
  gl.useProgram(FX.prog); const u = FX.prog.u; gl.uniformMatrix4fv(u.uVP, false, vpM); gl.uniform3fv(u.uRight, R); gl.uniform3fv(u.uUp, U); gl.uniform3fv(u.uCam, camPos); gl.uniform1f(u.uFogN, 110 + cam.D * 1.2); gl.uniform1f(u.uFogF, 360 + cam.D * 2.5); gl.uniform3fv(u.uFogCol, hex3(B.fog));
  let sx = SD[0] * R[0] + SD[1] * R[1] + SD[2] * R[2], sy = SD[0] * U[0] + SD[1] * U[1] + SD[2] * U[2]; const sl = Math.hypot(sx, sy) || 1; gl.uniform2f(u.uSun, sx / sl, sy / sl);
  gl.enable(gl.BLEND); gl.depthMask(false); gl.bindVertexArray(FX.vao); gl.bindBuffer(gl.ARRAY_BUFFER, FX.buf);
  if (nA) { gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dA, 0, nA * 12); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nA); }
  if (nB) { gl.blendFunc(gl.ONE, gl.ONE); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dB, 0, nB * 12); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nB); }
  gl.bindVertexArray(null); gl.depthMask(true); gl.disable(gl.BLEND);
}
E3.FXd = FX; E3.fx = { emit: fxEmit, n: () => FX.n, shot: fxShot, impact: fxImpact, collapse: fxCollapse };
// ===== PROPS BEGIN
// ================================================================ PROCEDURAL PROPS (ore piles, mine, construction yard)
// Everything here is built from low-poly rocks / beams / planks at run time, flat shaded, one colour per face.
const PRK = {};      // key -> builder
function PM() { return { P: [], N: [], C: [], S: [] }; }
function pn3(a, b, c) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; return [nx / l, ny / l, nz / l]; }
function ptri(m, a, b, c, col, slot, mult, hint) {
  let n = pn3(a, b, c);
  if (hint) { const cx = (a[0] + b[0] + c[0]) / 3 - hint[0], cy = (a[1] + b[1] + c[1]) / 3 - hint[1], cz = (a[2] + b[2] + c[2]) / 3 - hint[2]; if (n[0] * cx + n[1] * cy + n[2] * cz < 0) { n = [-n[0], -n[1], -n[2]]; const t = b; b = c; c = t; } }
  for (const v of [a, b, c]) { m.P.push(v[0], v[1], v[2]); m.N.push(n[0], n[1], n[2]); m.C.push(col[0], col[1], col[2]); m.S.push(slot || 0, mult || 100); }
}
function pq(m, a, b, c, d, col, slot, mult, hint) { ptri(m, a, b, c, col, slot, mult, hint); ptri(m, a, c, d, col, slot, mult, hint); }
function prng(seed) { let s = (seed | 0) * 2654435761 + 12345; return () => { s = (Math.imul(s ^ (s >>> 15), 2246822519) + 374761393) | 0; s ^= s >>> 13; return ((s >>> 0) % 100000) / 100000; }; }
const jc = (c, k) => [Math.max(0, Math.min(1, c[0] * k)), Math.max(0, Math.min(1, c[1] * k)), Math.max(0, Math.min(1, c[2] * k))];
// icosphere (1 subdivision) shared by every rock
let ICO0 = null;
function icoUnit() {
  if (ICO0) return ICO0; const t = (1 + Math.sqrt(5)) / 2;
  const v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(p => { const l = Math.hypot(...p); return [p[0] / l, p[1] / l, p[2] / l]; });
  let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const cache = {}; const mid = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (cache[k] !== undefined) return cache[k]; const p = [(v[a][0] + v[b][0]) / 2, (v[a][1] + v[b][1]) / 2, (v[a][2] + v[b][2]) / 2], l = Math.hypot(...p); v.push([p[0] / l, p[1] / l, p[2] / l]); return (cache[k] = v.length - 1); };
  const nf = []; for (const [a, b, c] of f) { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); nf.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
  return (ICO0 = { v, f: nf });
}
// lumpy boulder. rx,ry,rz are radii; the lower part is flattened so it sits in the ground
function prock(m, cx, cy, cz, rx, ry, rz, col, seed, o) {
  o = o || {}; const I = icoUnit(), r = prng(seed), lump = o.lump === undefined ? 0.30 : o.lump, yaw = r() * 6.28, cs = Math.cos(yaw), sn = Math.sin(yaw);
  const V = I.v.map((p, i) => { const k = 1 + (r() - 0.5) * lump * 2; let x = p[0] * k * rx, y = p[1] * k * ry, z = p[2] * k * rz; if (y < -ry * 0.25) y = -ry * 0.25 + (y + ry * 0.25) * 0.15; return [cx + x * cs - z * sn, cy + y, cz + x * sn + z * cs]; });
  for (const f of I.f) {
    const a = V[f[0]], b = V[f[1]], c = V[f[2]], n = pn3(a, b, c), h = r();
    let k = 0.80 + 0.40 * h; if (n[1] > 0.55) k *= 1.10; if (n[1] < -0.2) k *= 0.6;
    let cc = jc(col, k); if (o.tint && h > 1 - (o.tintP || 0.2)) cc = [cc[0] * 0.5 + o.tint[0] * 0.5, cc[1] * 0.5 + o.tint[1] * 0.5, cc[2] * 0.5 + o.tint[2] * 0.5];
    if (o.moss && n[1] > 0.7 && h > 0.45) cc = [cc[0] * 0.65 + 0.10, cc[1] * 0.65 + 0.20, cc[2] * 0.65 + 0.04];
    ptri(m, a, b, c, cc, o.slot || 0, o.mult || 100, [cx, cy, cz]);
  }
}
// oriented box (centre, size, yaw)
function pbox(m, cx, cy, cz, w, h, d, col, yaw, o) {
  o = o || {}; yaw = yaw || 0; const cs = Math.cos(yaw), sn = Math.sin(yaw), hx = w / 2, hy = h / 2, hz = d / 2;
  const P = (x, y, z) => [cx + x * cs - z * sn, cy + y, cz + x * sn + z * cs];
  const V = [P(-hx, -hy, -hz), P(hx, -hy, -hz), P(hx, hy, -hz), P(-hx, hy, -hz), P(-hx, -hy, hz), P(hx, -hy, hz), P(hx, hy, hz), P(-hx, hy, hz)];
  const F = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 4, 7, 3], [1, 2, 6, 5], [3, 7, 6, 2], [0, 1, 5, 4]]; const hint = [cx, cy, cz];
  for (let i = 0; i < 6; i++) { if (o.noBottom && i === 5) continue; const f = F[i]; pq(m, V[f[0]], V[f[1]], V[f[2]], V[f[3]], o.jit ? jc(col, 0.9 + o.jit * ((i * 37) % 7) / 7) : col, o.slot || 0, o.mult || 100, hint); }
}
// rectangular beam between two points; 'up' decides which way the wide face points
function pbeam(m, p0, p1, w, t, col, up, o) {
  o = o || {}; const ax = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], al = Math.hypot(...ax) || 1, a = [ax[0] / al, ax[1] / al, ax[2] / al];
  let u = up || [0, 1, 0]; if (Math.abs(a[0] * u[0] + a[1] * u[1] + a[2] * u[2]) > 0.95) u = [1, 0, 0];
  let s = [a[1] * u[2] - a[2] * u[1], a[2] * u[0] - a[0] * u[2], a[0] * u[1] - a[1] * u[0]]; const sl = Math.hypot(...s) || 1; s = [s[0] / sl, s[1] / sl, s[2] / sl];
  const v = [s[1] * a[2] - s[2] * a[1], s[2] * a[0] - s[0] * a[2], s[0] * a[1] - s[1] * a[0]];
  const C = (p, sx, sy) => [p[0] + s[0] * sx * w / 2 + v[0] * sy * t / 2, p[1] + s[1] * sx * w / 2 + v[1] * sy * t / 2, p[2] + s[2] * sx * w / 2 + v[2] * sy * t / 2];
  const A = [C(p0, -1, -1), C(p0, 1, -1), C(p0, 1, 1), C(p0, -1, 1)], B = [C(p1, -1, -1), C(p1, 1, -1), C(p1, 1, 1), C(p1, -1, 1)], hint = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; pq(m, A[i], A[j], B[j], B[i], jc(col, 0.88 + 0.16 * ((i * 3) % 4) / 3), o.slot || 0, o.mult || 100, hint); }
  if (!o.open) { pq(m, A[0], A[1], A[2], A[3], jc(col, 0.8), o.slot || 0, o.mult || 100, hint); pq(m, B[0], B[1], B[2], B[3], jc(col, 0.9), o.slot || 0, o.mult || 100, hint); }
}
function pcyl(m, cx, cy, cz, r, h, seg, col, o) {                 // upright cylinder / cone (rt = top radius)
  o = o || {}; const rt = o.rt === undefined ? r : o.rt, hint = [cx, cy + h / 2, cz];
  for (let i = 0; i < seg; i++) {
    const a0 = i / seg * 6.2832, a1 = (i + 1) / seg * 6.2832, b0 = [cx + Math.cos(a0) * r, cy, cz + Math.sin(a0) * r], b1 = [cx + Math.cos(a1) * r, cy, cz + Math.sin(a1) * r], t0 = [cx + Math.cos(a0) * rt, cy + h, cz + Math.sin(a0) * rt], t1 = [cx + Math.cos(a1) * rt, cy + h, cz + Math.sin(a1) * rt];
    pq(m, b0, b1, t1, t0, jc(col, 0.85 + 0.2 * Math.cos(a0 - 0.8)), o.slot || 0, o.mult || 100, hint);
    if (rt > 0.001) ptri(m, [cx, cy + h, cz], t0, t1, jc(col, 1.05), o.slot || 0, o.mult || 100, [cx, cy, cz]);
  }
}
function pdisc(m, cx, cy, cz, rx, rz, col, seg, seed) {              // flat ragged ground patch
  const r = prng(seed || 1); seg = seg || 14; const R = []; for (let i = 0; i < seg; i++) R.push(0.85 + r() * 0.3);
  for (let i = 0; i < seg; i++) { const a0 = i / seg * 6.2832, a1 = (i + 1) / seg * 6.2832, j = (i + 1) % seg; ptri(m, [cx, cy, cz], [cx + Math.cos(a0) * rx * R[i], cy, cz + Math.sin(a0) * rz * R[i]], [cx + Math.cos(a1) * rx * R[j], cy, cz + Math.sin(a1) * rz * R[j]], jc(col, 0.9 + 0.2 * r()), 0, 100, [cx, cy - 1, cz]); }
}
function pflag(m, x, y, z, hgt, wid, yaw) {
  const cs = Math.cos(yaw || 0), sn = Math.sin(yaw || 0), E = (dx, dy) => [x + dx * cs, y + dy, z + dx * sn];
  pbeam(m, [x, y, z], [x, y + hgt, z], 0.07, 0.07, [0.22, 0.15, 0.10], null);
  pq(m, E(0.04, hgt - 0.05), E(wid, hgt - 0.12), E(wid, hgt - wid * 0.62 - 0.12), E(0.04, hgt - wid * 0.62 - 0.05), [1, 1, 1], 10, 100, null); // flag in team colour
  pq(m, E(0.04, hgt - 0.05), E(0.04, hgt - wid * 0.62 - 0.05), E(wid, hgt - wid * 0.62 - 0.12), E(wid, hgt - 0.12), [1, 1, 1], 10, 100, null);
}
const WOODC = [0.46, 0.33, 0.21], WOODD = [0.30, 0.21, 0.13], WOODL = [0.58, 0.44, 0.28], ROPEC = [0.72, 0.62, 0.42], DARKC = [0.035, 0.03, 0.028];
// ---------------------------------------------------------------- ore piles (small, like the Cossacks stone heaps)
const ORE = {
  stone: { rock: [0.50, 0.49, 0.45], moss: 1 },
  gold: { rock: [0.40, 0.37, 0.33], gold: 1 },
  iron: { rock: [0.37, 0.32, 0.30], tint: [0.66, 0.34, 0.18], tintP: 0.35 },
  coal: { rock: [0.12, 0.12, 0.13], tint: [0.30, 0.30, 0.34], tintP: 0.25 }
};
function oreBuild(type, v) {
  const m = PM(), O = ORE[type], r = prng(1000 + v * 77 + type.length * 13), R = (a, b) => a + (b - a) * r();
  const nr = 4 + (v % 2), big = R(0.55, 0.72);
  prock(m, 0, big * 0.30, 0, big * 1.05, big * 0.92, big * 0.95, O.rock, 11 + v, { lump: 0.26, moss: O.moss, tint: O.tint, tintP: O.tintP });
  for (let i = 0; i < nr; i++) {
    const a = i / nr * 6.28 + R(-0.4, 0.4), d = R(0.55, 0.95), s = R(0.26, 0.46);
    prock(m, Math.cos(a) * d, s * 0.22, Math.sin(a) * d, s * 1.1, s * R(0.65, 0.9), s, jc(O.rock, R(0.85, 1.1)), 30 + v * 9 + i, { lump: 0.28, moss: O.moss, tint: O.tint, tintP: O.tintP });
  }
  for (let i = 0; i < 4; i++) { const a = R(0, 6.28), d = R(0.9, 1.35), s = R(0.09, 0.16); prock(m, Math.cos(a) * d, s * 0.25, Math.sin(a) * d, s, s * 0.7, s, jc(O.rock, 0.95), 80 + i + v * 5, { lump: 0.3 }); }
  if (O.gold) {            // bright gold chunks poking out of the grey rock
    for (let i = 0; i < 5; i++) { const a = R(0, 6.28), d = R(0.25, 0.75), s = R(0.12, 0.2); prock(m, Math.cos(a) * d, big * 0.62 + R(-0.05, 0.12) - d * 0.28, Math.sin(a) * d, s * 1.1, s * 0.85, s, jc([0.96, 0.76, 0.16], R(0.9, 1.15)), 120 + i + v * 7, { lump: 0.25 }); }
  }
  if (type === 'iron') { for (let i = 0; i < 3; i++) { const a = R(0, 6.28), d = R(0.3, 0.7), s = R(0.1, 0.16); prock(m, Math.cos(a) * d, big * 0.55 - d * 0.2, Math.sin(a) * d, s * 1.2, s * 0.8, s, [0.55, 0.28, 0.14], 140 + i + v * 3, { lump: 0.3 }); } }
  if (type === 'coal') { for (let i = 0; i < 4; i++) { const a = R(0, 6.28), d = R(0.2, 0.8), s = R(0.1, 0.15); prock(m, Math.cos(a) * d, big * 0.6 - d * 0.25, Math.sin(a) * d, s, s * 0.9, s, [0.20, 0.20, 0.24], 150 + i + v * 3, { lump: 0.3 }); } }
  return { m, h: big * 1.4, fp: 3.2 };
}
for (const t of ['stone', 'gold', 'iron', 'coal']) for (let v = 0; v < 3; v++) PRK['o_' + t + v] = () => oreBuild(t, v);
// ---------------------------------------------------------------- the mine: a small timber shack leaning on a rock heap, covers the vein
PRK.bm_mine = () => {
  const m = PM(), r = prng(77), R = (a, b) => a + (b - a) * r();
  // rock heap behind and to the sides
  prock(m, 0.2, 1.1, -2.2, 2.7, 2.3, 2.1, [0.45, 0.43, 0.39], 5, { lump: 0.22, moss: 1 });
  prock(m, -2.4, 0.5, -1.2, 1.5, 1.1, 1.4, [0.50, 0.48, 0.43], 6, { lump: 0.25, moss: 1 });
  prock(m, 2.6, 0.55, -1.4, 1.5, 1.2, 1.4, [0.42, 0.40, 0.37], 7, { lump: 0.25 });
  prock(m, 3.0, 0.3, 0.9, 0.8, 0.55, 0.8, [0.48, 0.46, 0.42], 8, { lump: 0.3 });
  prock(m, -3.1, 0.25, 0.8, 0.7, 0.5, 0.75, [0.44, 0.42, 0.38], 9, { lump: 0.3 });
  prock(m, -1.2, 0.2, 2.9, 0.55, 0.4, 0.5, [0.5, 0.48, 0.44], 10, { lump: 0.3 }); prock(m, 1.6, 0.18, 3.1, 0.5, 0.36, 0.5, [0.46, 0.44, 0.4], 11, { lump: 0.3 });
  // dark pit mouth
  pbox(m, 0, 0.75, -0.55, 2.3, 1.5, 1.4, DARKC, 0, { noBottom: 1 });
  // timber portal: two leaning posts, lintel, planked lean-to roof
  pbeam(m, [-1.25, 0, 0.55], [-1.2, 2.0, 0.45], 0.28, 0.28, WOODD, [0, 0, 1]); pbeam(m, [1.25, 0, 0.55], [1.2, 2.0, 0.45], 0.28, 0.28, WOODD, [0, 0, 1]);
  pbeam(m, [-1.55, 2.05, 0.45], [1.55, 2.05, 0.45], 0.30, 0.34, WOODC, [0, 0, 1]);
  pbeam(m, [-1.1, 0.0, -1.3], [-1.1, 2.2, -1.35], 0.2, 0.2, WOODD, [0, 0, 1]); pbeam(m, [1.1, 0.0, -1.3], [1.1, 2.2, -1.35], 0.2, 0.2, WOODD, [0, 0, 1]);
  for (let i = 0; i < 6; i++) { const x0 = -1.75 + i * 0.58; pbeam(m, [x0, 3.0, -1.7], [x0, 2.12, 1.15], 0.54, 0.09, jc(WOODC, R(0.8, 1.15)), [0, 1, 0]); }   // roof planks sloping to the front
  pbeam(m, [-1.9, 2.95, -1.75], [1.9, 2.95, -1.75], 0.18, 0.16, WOODD, [0, 0, 1]);
  pbeam(m, [-1.7, 2.7, -0.2], [1.7, 2.7, -0.2], 0.12, 0.14, WOODD, [0, 0, 1]);
  // braces
  pbeam(m, [-1.25, 0.6, 0.55], [-0.35, 2.0, 0.5], 0.14, 0.14, WOODD, [0, 0, 1]); pbeam(m, [1.25, 0.6, 0.55], [0.35, 2.0, 0.5], 0.14, 0.14, WOODD, [0, 0, 1]);
  // little ore cart on planks
  pbeam(m, [-0.9, 0.04, 1.2], [-0.9, 0.04, 3.4], 0.16, 0.08, WOODD, [0, 1, 0]); pbeam(m, [0.9, 0.04, 1.2], [0.9, 0.04, 3.4], 0.16, 0.08, WOODD, [0, 1, 0]);
  pbox(m, 0, 0.62, 2.1, 1.3, 0.62, 1.0, WOODC, 0, { noBottom: 1 });
  prock(m, 0, 1.0, 2.1, 0.62, 0.3, 0.45, [0.42, 0.40, 0.37], 21, { lump: 0.3 }); prock(m, 0.22, 1.08, 2.0, 0.2, 0.17, 0.2, [0.9, 0.72, 0.2], 22, { lump: 0.2 });
  for (const sx of [-0.7, 0.7]) for (const sz of [1.7, 2.5]) pcyl(m, sx * 1.02, 0.18, sz, 0.26, 0.1, 8, WOODD);
  // props: barrel, pick, lantern post
  pcyl(m, 2.2, 0, 2.2, 0.4, 0.8, 9, [0.40, 0.28, 0.17]); pcyl(m, 2.2, 0.8, 2.2, 0.36, 0.03, 9, WOODD);
  pbeam(m, [-2.0, 0.0, 2.0], [-1.5, 1.4, 1.5], 0.07, 0.07, WOODD, [0, 0, 1]); pbox(m, -1.7, 1.45, 1.55, 0.5, 0.1, 0.14, [0.5, 0.5, 0.52], 0.5);
  pflag(m, -2.7, 0, 1.3, 3.2, 1.2, 0.2);
  return { m, h: 3.6, fp: 11 };
};
// ---------------------------------------------------------------- construction yard (3 stages). footprint is 8 x 8 centred on the origin
function siteBuild(stage) {
  const m = PM(), r = prng(500 + stage), R = (a, b) => a + (b - a) * r(), H = 4.0;
  pdisc(m, 0, 0.03, 0, 4.7, 4.7, [0.27, 0.20, 0.13], 18, 3);
  pdisc(m, 0.3, 0.05, 0.2, 3.0, 3.0, [0.22, 0.16, 0.10], 14, 9);
  // fence of posts + two rope rails, gap in front
  const posts = []; for (let i = 0; i <= 4; i++) { const t = -4 + i * 2; posts.push([t, -4], [t, 4], [-4, t], [4, t]); }
  const seen = {}; const P = posts.filter(p => { const k = p[0] + ',' + p[1]; if (seen[k]) return false; seen[k] = 1; return !(p[1] === 4 && Math.abs(p[0]) < 1.5); });
  for (const p of P) { const corner = Math.abs(p[0]) === 4 && Math.abs(p[1]) === 4, hh = corner ? 1.25 : 0.95; pbeam(m, [p[0], -0.05, p[1]], [p[0] + R(-0.04, 0.04), hh, p[1]], 0.16, 0.16, WOODD, [0, 0, 1]); if (corner) pbox(m, p[0], hh + 0.07, p[1], 0.2, 0.14, 0.2, [0.72, 0.14, 0.10], 0); }
  const rail = (a, b, y) => pbeam(m, [a[0], y, a[1]], [b[0], y - 0.04, b[1]], 0.05, 0.05, ROPEC, [0, 1, 0]);
  for (const y of [0.45, 0.8]) { rail([-4, -4], [4, -4], y); rail([-4, -4], [-4, 4], y); rail([4, -4], [4, 4], y); rail([-4, 4], [-1.5, 4], y); rail([1.5, 4], [4, 4], y); }
  // materials: plank stack, stone heap, sawhorse, logs, barrels
  for (let i = 0; i < 4; i++) pbeam(m, [-3.3, 0.08 + i * 0.1, 2.0 + R(-0.05, 0.05)], [-1.5, 0.08 + i * 0.1, 2.0 + R(-0.1, 0.1)], 0.42, 0.08, jc(WOODL, R(0.85, 1.1)), [0, 1, 0]);
  for (let i = 0; i < 3; i++) pbeam(m, [-3.3, 0.5, 1.1 + i * 0.3], [-1.8, 0.5, 1.2 + i * 0.3], 0.3, 0.07, jc(WOODC, R(0.9, 1.1)), [0, 1, 0]);
  for (let i = 0; i < 5; i++) { const a = R(0, 6.28), d = R(0, 0.5), s = R(0.2, 0.34); prock(m, 2.9 + Math.cos(a) * d, s * 0.2, 2.2 + Math.sin(a) * d, s * 1.1, s * 0.75, s, jc([0.62, 0.60, 0.56], R(0.85, 1.1)), 600 + i, { lump: 0.28 }); }
  pbeam(m, [2.1, 0, -2.9], [2.5, 0.7, -2.9], 0.1, 0.1, WOODD); pbeam(m, [3.1, 0, -2.9], [2.7, 0.7, -2.9], 0.1, 0.1, WOODD); pbeam(m, [2.1, 0.75, -2.9], [3.1, 0.75, -2.9], 0.12, 0.12, WOODC);
  pbeam(m, [2.3, 0.8, -2.9], [2.3, 0.8, -1.2], 0.2, 0.08, WOODL, [0, 1, 0]);
  for (let i = 0; i < 3; i++) pbeam(m, [-3.2, 0.14 + (i > 1 ? 0.24 : 0), -3.2 + (i % 2) * 0.32 - (i > 1 ? 0.16 : 0)], [-1.9, 0.14 + (i > 1 ? 0.24 : 0), -3.2 + (i % 2) * 0.32 - (i > 1 ? 0.16 : 0)], 0.3, 0.3, jc(WOODC, R(0.8, 1.0)), null);
  pcyl(m, 3.3, 0, -0.2, 0.32, 0.6, 8, [0.40, 0.28, 0.17]); pcyl(m, 3.35, 0, 0.6, 0.3, 0.55, 8, [0.38, 0.26, 0.16]);
  if (stage >= 1) {              // timber frame going up
    const x = 2.7, z = 2.7, ys = [H, H];
    for (const [px, pz] of [[-x, -z], [x, -z], [-x, z], [x, z]]) pbeam(m, [px, -0.1, pz], [px, H, pz], 0.34, 0.34, WOODC, [0, 0, 1]);
    for (const y of [H, H * 0.5]) { pbeam(m, [-x, y, -z], [x, y, -z], 0.26, 0.26, WOODD, [0, 1, 0]); pbeam(m, [-x, y, z], [x, y, z], 0.26, 0.26, WOODD, [0, 1, 0]); pbeam(m, [-x, y, -z], [-x, y, z], 0.26, 0.26, WOODD, [0, 1, 0]); pbeam(m, [x, y, -z], [x, y, z], 0.26, 0.26, WOODD, [0, 1, 0]); }
    pbeam(m, [-x, 0, -z], [-0.2, H * 0.5, -z], 0.16, 0.16, WOODL, [0, 0, 1]); pbeam(m, [x, 0, -z], [0.2, H * 0.5, -z], 0.16, 0.16, WOODL, [0, 0, 1]);
    pbeam(m, [-x, 0, -z], [-x, H * 0.5, z * 0.2], 0.16, 0.16, WOODL, [1, 0, 0]);
    // scaffold plank
    pbeam(m, [-x - 0.9, H * 0.5, -z], [-x - 0.9, H * 0.5, z], 0.7, 0.1, WOODL, [0, 1, 0]); pbeam(m, [-x - 0.9, 0, -z + 0.1], [-x - 0.9, H * 0.5, -z + 0.1], 0.1, 0.1, WOODD, [1, 0, 0]); pbeam(m, [-x - 0.9, 0, z - 0.1], [-x - 0.9, H * 0.5, z - 0.1], 0.1, 0.1, WOODD, [1, 0, 0]);
  }
  if (stage >= 2) {              // planking and rafters
    const x = 2.7, z = 2.7;
    for (let i = 0; i < 9; i++) { const y = 0.25 + i * 0.36, c = jc(WOODC, R(0.85, 1.12)); pbeam(m, [-x, y, -z - 0.08], [x, y, -z - 0.08], 0.36, 0.09, c, [0, 0, 1]); if (i < 7) pbeam(m, [-x - 0.08, y, -z], [-x - 0.08, y, z * 0.4], 0.36, 0.09, c, [1, 0, 0]); }
    for (let i = 0; i < 7; i++) { const t = -x + i * (2 * x / 6); pbeam(m, [t, H, -z], [t, H + 1.3, 0], 0.16, 0.16, WOODC, [0, 0, 1]); pbeam(m, [t, H, z], [t, H + 1.3, 0], 0.16, 0.16, WOODC, [0, 0, 1]); }
    pbeam(m, [-x, H + 1.3, 0], [x, H + 1.3, 0], 0.2, 0.2, WOODD, [0, 1, 0]);
  }
  return { m, h: stage >= 2 ? 5.4 : stage ? 4.2 : 1.4, fp: 8 };
}
for (let s = 0; s < 3; s++) PRK['site' + s] = () => siteBuild(s);
function propGeo(key) {
  const f = PRK[key]; if (!f) return undefined;
  const o = f(), m = o.m, n = m.P.length / 3;
  const g = makeVAO(new Float32Array(m.P), new Float32Array(m.N), new Float32Array(m.C), new Float32Array(m.S), n, 1);
  g.h = o.h; g.fp = o.fp; g.size = o.fp; g.key = key; g.q = 1; return g;
}
// ================================================================ BARRACKS (17th and 18th century, four building families). footprint 8 x 8
const BSTONE = [0.60, 0.57, 0.50], BPLAS = [0.86, 0.81, 0.68], BBRICK = [0.62, 0.30, 0.22], BSLATE = [0.30, 0.33, 0.40], BTHATCH = [0.55, 0.43, 0.24], BTILER = [0.55, 0.20, 0.14], BCREAM = [0.88, 0.82, 0.66], BWHITE = [0.93, 0.92, 0.88], BDOORC = [0.22, 0.15, 0.10];
function gable(m, x0, x1, z0, z1, yE, yR, col, ov, wallCol) {                 // ridge runs along x
  const zc = (z0 + z1) / 2, hint = [(x0 + x1) / 2, yE - 1.2, zc];
  pq(m, [x0 - ov, yE, z1 + ov], [x1 + ov, yE, z1 + ov], [x1 + ov, yR, zc], [x0 - ov, yR, zc], col, 0, 100, hint);
  pq(m, [x0 - ov, yE, z0 - ov], [x1 + ov, yE, z0 - ov], [x1 + ov, yR, zc], [x0 - ov, yR, zc], jc(col, 0.9), 0, 100, hint);
  if (wallCol) { ptri(m, [x0, yE, z0], [x0, yE, z1], [x0, yR - 0.04, zc], wallCol, 0, 100, hint); ptri(m, [x1, yE, z0], [x1, yE, z1], [x1, yR - 0.04, zc], wallCol, 0, 100, hint); }
}
function hip(m, x0, x1, z0, z1, yE, yR, col, ov, rl) {                          // hip roof, rl = ridge half length (0 = pyramid)
  const xc = (x0 + x1) / 2, zc = (z0 + z1) / 2, hint = [xc, yE - 1.5, zc], A = [x0 - ov, yE, z0 - ov], B = [x1 + ov, yE, z0 - ov], C = [x1 + ov, yE, z1 + ov], D = [x0 - ov, yE, z1 + ov];
  const R0 = [xc - rl, yR, zc], R1 = [xc + rl, yR, zc];
  pq(m, D, C, R1, R0, col, 0, 100, hint); pq(m, A, B, R1, R0, jc(col, 0.88), 0, 100, hint); ptri(m, A, D, R0, jc(col, 0.8), 0, 100, hint); ptri(m, B, C, R1, jc(col, 0.95), 0, 100, hint);
}
function windows(m, xs, y, zf, w, h, frame, glass) { for (const x of xs) { pbox(m, x, y, zf + 0.02, w + 0.16, h + 0.16, 0.08, frame, 0); pbox(m, x, y, zf + 0.06, w, h, 0.06, glass || [0.10, 0.12, 0.16], 0); pbox(m, x, y, zf + 0.1, 0.05, h, 0.03, frame, 0); } }
function dome(m, cx, cy, cz, r, col, steps) { steps = steps || 6; for (let i = 0; i < steps; i++) { const a0 = i / steps * 1.5708, a1 = (i + 1) / steps * 1.5708; pcyl(m, cx, cy + Math.sin(a0) * r, cz, Math.cos(a0) * r, (Math.sin(a1) - Math.sin(a0)) * r, 10, col, { rt: Math.cos(a1) * r }); } }
function sentry(m, x, z) { pbox(m, x, 0.7, z, 0.55, 1.4, 0.55, [0.85, 0.85, 0.82], 0); for (let i = 0; i < 4; i++) pbox(m, x, 0.35 + i * 0.35, z + 0.29, 0.5, 0.18, 0.02, [0.7, 0.12, 0.1], 0); pbox(m, x, 1.5, z, 0.7, 0.12, 0.7, [0.35, 0.27, 0.2], 0); }
function ballPile(m, x, z) { const c = [0.16, 0.16, 0.17]; for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - r; i++) pcyl(m, x + (i - (2 - r) / 2) * 0.3, 0.12 + r * 0.22, z, 0.14, 0.2, 7, c, { rt: 0.1 }); }
function pikeRack(m, x, z, n) { pbeam(m, [x - n * 0.2, 0.55, z], [x + n * 0.2, 0.55, z], 0.1, 0.1, WOODD, [0, 0, 1]); for (let i = 0; i < n; i++) { const px = x + (i - (n - 1) / 2) * 0.4; pbeam(m, [px, 0, z + 0.05], [px + 0.05, 3.3, z - 0.15], 0.06, 0.06, WOODC, [0, 0, 1]); pcyl(m, px + 0.05, 3.3, z - 0.15, 0.05, 0.25, 4, [0.7, 0.72, 0.75], { rt: 0 }); } }
function yardPosts(m, pts) { for (const [x, z] of pts) pcyl(m, x, 0, z, 0.1, 1.0, 5, WOODD); }
// ---- European 17th century: Jacobite / late-medieval garrison hall, stone ground floor, plastered upper floor with dark timber frame, steep roof, round corner tower
PRK.bar17_eu = () => {
  const m = PM(); pdisc(m, 0, 0.01, 0.2, 5.2, 4.6, [0.50, 0.40, 0.27], 16, 5);
  pbox(m, 0, 0.9, 0, 6.6, 1.8, 3.8, BSTONE, 0, { jit: 0.1 });                                  // stone base
  pbox(m, 0, 2.55, 0, 6.2, 1.5, 3.4, BPLAS, 0, {});                                            // plaster upper floor
  for (const x of [-3.0, -1.5, 0, 1.5, 3.0]) pbeam(m, [x, 1.8, 1.72], [x, 3.3, 1.72], 0.16, 0.12, WOODD, [0, 0, 1]);
  pbeam(m, [-3.1, 2.6, 1.72], [3.1, 2.6, 1.72], 0.14, 0.12, WOODD, [0, 0, 1]); pbeam(m, [-3.1, 3.3, 1.72], [3.1, 3.3, 1.72], 0.2, 0.14, WOODD, [0, 0, 1]);
  for (const [a, b] of [[-3, -1.5], [1.5, 3]]) { pbeam(m, [a, 1.85, 1.74], [b, 2.6, 1.74], 0.1, 0.1, WOODD, [0, 0, 1]); pbeam(m, [b, 1.85, 1.74], [a, 2.6, 1.74], 0.1, 0.1, WOODD, [0, 0, 1]); }
  gable(m, -3.3, 3.3, -1.7, 1.7, 3.3, 5.3, BTHATCH, 0.5, BPLAS);
  pbeam(m, [-3.8, 5.3, 0], [3.8, 5.3, 0], 0.2, 0.18, WOODD, [0, 0, 1]);
  pbox(m, 1.0, 5.9, 0, 0.5, 1.2, 0.5, BSTONE, 0); pbox(m, 1.0, 6.6, 0, 0.7, 0.14, 0.7, BSTONE, 0);             // chimney
  pbox(m, 0, 0.8, 1.93, 1.3, 1.6, 0.1, BDOORC, 0); pbeam(m, [-0.7, 1.7, 1.98], [0.7, 1.7, 1.98], 0.1, 0.1, [0.2, 0.2, 0.22], [0, 0, 1]); // door
  windows(m, [-2.3, 2.3], 1.1, 1.9, 0.28, 0.6, BSTONE); windows(m, [-2.3, -0.8, 0.8, 2.3], 2.7, 1.72, 0.45, 0.55, WOODD);
  pcyl(m, -3.7, 0, 2.1, 1.1, 3.8, 12, BSTONE); pcyl(m, -3.7, 3.8, 2.1, 1.35, 0.3, 12, WOODD, { rt: 1.15 }); pcyl(m, -3.7, 4.1, 2.1, 1.25, 2.0, 12, BTILER, { rt: 0 });
  windows(m, [-3.7], 2.2, 3.15, 0.2, 0.5, BSTONE);
  pikeRack(m, 2.3, 3.3, 6); yardPosts(m, [[-1.5, 4], [-0.5, 4], [0.5, 4], [1.5, 4]]);
  pbeam(m, [-1.5, 0.8, 4], [1.5, 0.8, 4], 0.08, 0.08, ROPEC, [0, 1, 0]);
  pflag(m, 3.7, 0, 2.5, 5.2, 1.6, 0.1);
  return { m, h: 6.6, fp: 11 };
};
// ---- European 18th century: Georgian / Empire barracks, brick, white window frames, columned pediment, hip roof, cupola, sentry boxes, cannonball pyramids
PRK.bar18_eu = () => {
  const m = PM(); pdisc(m, 0, 0.01, 0.4, 5.4, 4.8, [0.58, 0.52, 0.40], 16, 9);
  pbox(m, 0, 0.35, 0, 7.6, 0.7, 4.0, BSTONE, 0);
  pbox(m, 0, 2.6, 0, 7.4, 3.9, 3.8, BBRICK, 0, { jit: 0.08 });
  pbox(m, 0, 4.58, 0, 7.6, 0.18, 4.0, BWHITE, 0);                                              // cornice
  for (const x of [-3.7, 3.7]) pbox(m, x, 2.6, 1.92, 0.3, 3.9, 0.12, BWHITE, 0);
  for (const y of [1.55, 3.4]) windows(m, [-3.0, -2.0, 2.0, 3.0], y, 1.9, 0.42, 0.9, BWHITE);
  pbox(m, 0, 2.7, 2.0, 3.0, 4.0, 0.35, BCREAM, 0);                                             // projecting centre
  for (const x of [-1.2, -0.4, 0.4, 1.2]) pcyl(m, x, 0.6, 2.55, 0.16, 3.1, 8, BWHITE);
  pbox(m, 0, 3.85, 2.55, 3.1, 0.22, 0.7, BWHITE, 0);
  ptri(m, [-1.6, 3.95, 2.9], [1.6, 3.95, 2.9], [0, 4.85, 2.9], BWHITE, 0, 100, [0, 3.5, 1.0]); ptri(m, [-1.6, 3.95, 2.2], [1.6, 3.95, 2.2], [0, 4.85, 2.2], jc(BWHITE, 0.9), 0, 100, [0, 3.5, 3.0]);
  pbox(m, 0, 1.4, 2.35, 1.0, 1.8, 0.12, BDOORC, 0);
  hip(m, -3.7, 3.7, -1.9, 1.9, 4.65, 6.4, BSLATE, 0.35, 2.4);
  pbox(m, 0, 6.8, 0, 1.2, 0.9, 1.2, BWHITE, 0); windows(m, [0], 6.85, 0.6, 0.3, 0.5, BWHITE); dome(m, 0, 7.25, 0, 0.75, [0.32, 0.4, 0.38], 5); pbeam(m, [0, 7.9, 0], [0, 8.6, 0], 0.07, 0.07, [0.8, 0.7, 0.2], null);
  for (const x of [-2.4, 2.4]) { pbox(m, x, 5.5, 0, 0.5, 1.6, 0.5, BBRICK, 0); pbox(m, x, 6.4, 0, 0.62, 0.12, 0.62, BWHITE, 0); }
  sentry(m, -1.9, 3.6); sentry(m, 1.9, 3.6); ballPile(m, -3.6, 3.4); ballPile(m, 3.6, 3.4);
  pflag(m, 4.7, 0, 2.2, 6.4, 2.0, 0.1);
  return { m, h: 7.4, fp: 11 };
};
// ---- Asian 17th: dark timber hall on a stone base, red pillars, deep curved-looking tile eaves (Japanese / Chinese / Indian garrison hall)
PRK.bar17_as = () => {
  const m = PM(); pdisc(m, 0, 0.01, 0.3, 5.3, 4.6, [0.55, 0.50, 0.40], 16, 12);
  pbox(m, 0, 0.35, 0, 7.4, 0.7, 4.8, [0.62, 0.60, 0.56], 0, { jit: 0.1 });
  pbox(m, 0, 2.0, 0, 6.0, 2.6, 3.4, [0.90, 0.86, 0.74], 0);
  for (const x of [-3, -1.5, 0, 1.5, 3]) { pcyl(m, x, 0.7, 1.75, 0.15, 2.7, 8, [0.62, 0.12, 0.08]); pcyl(m, x, 0.7, -1.75, 0.15, 2.7, 8, [0.62, 0.12, 0.08]); }
  pbeam(m, [-3.1, 3.2, 1.75], [3.1, 3.2, 1.75], 0.25, 0.2, [0.45, 0.08, 0.05], [0, 0, 1]);
  windows(m, [-2.2, -0.75, 0.75, 2.2], 2.0, 1.72, 0.7, 1.1, [0.25, 0.1, 0.06], [0.82, 0.76, 0.58]);
  pbox(m, 0, 1.45, 1.76, 1.1, 1.5, 0.1, [0.35, 0.08, 0.05], 0);
  hip(m, -3.2, 3.2, -1.8, 1.8, 3.4, 4.8, [0.20, 0.22, 0.26], 1.1, 1.8);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) pbeam(m, [sx * 4.3, 3.35, sz * 2.9], [sx * 4.8, 3.85, sz * 3.35], 0.16, 0.12, [0.2, 0.22, 0.26], [0, 1, 0]);
  hip(m, -2.2, 2.2, -1.0, 1.0, 4.85, 6.3, [0.18, 0.20, 0.24], 0.7, 0.8);
  pbox(m, 0, 4.95, 0, 4.1, 0.3, 1.9, [0.9, 0.86, 0.74], 0);
  pbox(m, 0, 6.5, 0, 0.35, 0.4, 0.35, [0.8, 0.65, 0.2], 0);
  for (const x of [-4.3, 4.3]) { pbeam(m, [x, 0, 3.4], [x, 2.6, 3.4], 0.18, 0.18, [0.5, 0.1, 0.07], [0, 0, 1]); pbox(m, x, 2.2, 3.4, 0.5, 0.6, 0.5, [0.95, 0.9, 0.7], 0); }
  pikeRack(m, -2.0, 3.4, 5); pbox(m, 2.1, 0.4, 3.4, 1.4, 0.8, 0.5, WOODC, 0);
  pflag(m, 4.6, 0, 2.6, 5.4, 1.6, 0.1);
  return { m, h: 6.6, fp: 11 };
};
// ---- Asian 18th: big white-plaster drill hall with grey tiled double roof, gatehouse arch, drill square
PRK.bar18_as = () => {
  const m = PM(); pdisc(m, 0, 0.01, 0.4, 5.5, 4.8, [0.62, 0.58, 0.48], 16, 14);
  pbox(m, 0, 0.4, 0, 7.8, 0.8, 4.2, [0.65, 0.63, 0.60], 0);
  pbox(m, 0, 2.5, 0, 7.2, 3.4, 3.7, BWHITE, 0);
  for (const x of [-3.4, -1.7, 0, 1.7, 3.4]) pbox(m, x, 2.5, 1.9, 0.3, 3.4, 0.12, [0.5, 0.12, 0.08], 0);
  windows(m, [-2.6, -0.9, 0.9, 2.6], 2.6, 1.9, 0.7, 1.3, [0.5, 0.12, 0.08], [0.15, 0.16, 0.2]);
  pbox(m, 0, 1.7, 2.0, 1.6, 1.8, 0.2, [0.45, 0.1, 0.07], 0);
  hip(m, -3.8, 3.8, -2.0, 2.0, 4.2, 5.5, [0.28, 0.30, 0.33], 1.0, 2.6);
  pbox(m, 0, 5.7, 0, 5.0, 1.0, 2.4, BWHITE, 0); hip(m, -2.7, 2.7, -1.4, 1.4, 6.2, 7.5, [0.28, 0.30, 0.33], 0.9, 1.4);
  for (const sx of [-1, 1]) pbeam(m, [sx * 4.5, 4.15, 2.5], [sx * 5.0, 4.7, 2.9], 0.16, 0.12, [0.28, 0.3, 0.33], [0, 1, 0]);
  pcyl(m, -4.4, 0, 3.3, 0.2, 2.2, 8, [0.5, 0.12, 0.08]); pcyl(m, 4.4, 0, 3.3, 0.2, 2.2, 8, [0.5, 0.12, 0.08]); pbeam(m, [-4.6, 2.2, 3.3], [4.6, 2.2, 3.3], 0.3, 0.2, [0.5, 0.12, 0.08], [0, 0, 1]);
  hip(m, -5.0, 5.0, 3.0, 3.6, 2.35, 2.9, [0.28, 0.30, 0.33], 0.2, 4.4);
  ballPile(m, -3.5, 4.2); ballPile(m, 3.5, 4.2); pflag(m, 4.9, 0, 1.6, 7.2, 2.0, 0.1);
  return { m, h: 8.0, fp: 11 };
};
// ---- Middle-East / African 17th: sun-baked mud-brick fort house, flat roof with merlons, corner towers, small slit windows
PRK.bar17_me = () => {
  const m = PM(); const MUD = [0.78, 0.62, 0.42], MUD2 = [0.70, 0.55, 0.37]; pdisc(m, 0, 0.01, 0.3, 5.4, 4.7, [0.72, 0.60, 0.40], 16, 22);
  pbox(m, 0, 1.9, 0, 6.6, 3.8, 3.8, MUD, 0, { jit: 0.1 }); pbox(m, 0, 3.95, 0, 6.8, 0.25, 4.0, MUD2, 0);
  for (let i = 0; i < 9; i++) { pbox(m, -3.2 + i * 0.8, 4.3, 1.9, 0.45, 0.5, 0.25, MUD2, 0); pbox(m, -3.2 + i * 0.8, 4.3, -1.9, 0.45, 0.5, 0.25, MUD2, 0); }
  for (const sx of [-1, 1]) { pbox(m, sx * 3.7, 2.6, 1.9, 1.5, 5.2, 1.5, MUD2, 0); pbox(m, sx * 3.7, 5.35, 1.9, 1.7, 0.25, 1.7, MUD, 0); for (let i = 0; i < 4; i++) { pbox(m, sx * 3.7 - 0.55 + (i % 2) * 1.1, 5.7, 1.9 - 0.55 + Math.floor(i / 2) * 1.1, 0.4, 0.4, 0.4, MUD2, 0); } }
  pbox(m, 0, 1.1, 1.95, 1.5, 2.2, 0.15, [0.30, 0.20, 0.12], 0); pbox(m, 0, 2.35, 1.95, 1.7, 0.3, 0.2, MUD2, 0);
  windows(m, [-1.9, 1.9], 2.6, 1.9, 0.2, 0.7, MUD2); windows(m, [-3.7, 3.7], 3.4, 2.65, 0.2, 0.6, MUD);
  for (let i = 0; i < 5; i++) pbeam(m, [-2.6 + i * 1.3, 3.8, 1.9], [-2.6 + i * 1.3, 3.75, 2.4], 0.14, 0.14, WOODD, [0, 1, 0]);      // roof beams poking out
  pbox(m, 0, 4.4, -0.2, 2.4, 0.9, 1.8, MUD, 0); pbox(m, 0, 5.0, -0.2, 2.6, 0.12, 2.0, MUD2, 0);
  pbox(m, -2.2, 0.3, 3.2, 1.3, 0.6, 0.8, [0.45, 0.17, 0.14], 0); pbox(m, 2.3, 0.15, 3.3, 1.8, 0.3, 1.2, [0.55, 0.12, 0.1], 0);
  pflag(m, 0.0, 5.0, 0.0, 2.4, 1.6, 0.1);
  return { m, h: 7.6, fp: 11 };
};
// ---- Middle-East / African 18th: whitewashed arcaded barracks with domed corner pavilions and red tile roof
PRK.bar18_me = () => {
  const m = PM(); pdisc(m, 0, 0.01, 0.4, 5.5, 4.8, [0.74, 0.66, 0.48], 16, 25);
  pbox(m, 0, 0.3, 0, 7.8, 0.6, 4.2, [0.78, 0.76, 0.70], 0); pbox(m, 0, 2.2, -0.5, 7.2, 3.3, 3.0, BWHITE, 0);
  pbox(m, 0, 1.3, 1.65, 7.2, 1.4, 1.1, jc(BWHITE, 0.96), 0, { noBottom: 1 });
  for (let i = 0; i < 6; i++) { const x = -3.0 + i * 1.2; pcyl(m, x - 0.6, 0.6, 2.25, 0.13, 1.4, 8, BWHITE); pbox(m, x, 1.45, 2.3, 0.9, 0.9, 0.04, [0.12, 0.14, 0.18], 0); pcyl(m, x, 1.9, 2.3, 0.45, 0.04, 10, BWHITE); }
  pcyl(m, 3.0, 0.6, 2.25, 0.13, 1.4, 8, BWHITE);
  pbox(m, 0, 2.05, 2.28, 7.4, 0.18, 0.5, BWHITE, 0);
  windows(m, [-2.8, -1.4, 0, 1.4, 2.8], 3.1, 1.0, 0.55, 0.9, [0.85, 0.82, 0.75], [0.1, 0.12, 0.16]);
  hip(m, -3.7, 3.7, -2.0, 1.2, 3.9, 5.0, BTILER, 0.3, 2.5);
  for (const sx of [-1, 1]) { pbox(m, sx * 3.9, 2.6, 1.4, 1.7, 5.2, 1.7, BWHITE, 0); dome(m, sx * 3.9, 5.2, 1.4, 1.0, [0.2, 0.45, 0.5], 6); pbeam(m, [sx * 3.9, 6.2, 1.4], [sx * 3.9, 7.0, 1.4], 0.06, 0.06, [0.85, 0.7, 0.2], null); windows(m, [sx * 3.9], 3.6, 2.28, 0.4, 0.9, BWHITE, [0.1, 0.12, 0.16]); }
  dome(m, 0, 4.9, -0.5, 1.3, [0.2, 0.45, 0.5], 6);
  pflag(m, 0, 6.2, -0.5, 1.9, 1.7, 0.1); ballPile(m, -3.0, 3.5); ballPile(m, 3.0, 3.5); sentry(m, -1.2, 3.9); sentry(m, 1.2, 3.9);
  return { m, h: 8.0, fp: 11 };
};
// ---- Native American 17th: big timber and bark longhouse inside a palisade ring, totem poles, hanging furs and shields
PRK.bar17_na = () => {
  const m = PM(); const BARK = [0.50, 0.37, 0.22], BARK2 = [0.42, 0.30, 0.18]; pdisc(m, 0, 0.01, 0.2, 5.4, 4.8, [0.55, 0.44, 0.30], 16, 31);
  pbox(m, 0, 0.9, 0, 6.8, 1.8, 3.2, BARK2, 0, { jit: 0.1 });
  for (let i = 0; i < 8; i++) pbeam(m, [-3.1 + i * 0.9, 0.0, 1.6], [-3.1 + i * 0.9, 1.9, 1.6], 0.28, 0.2, WOODL, [0, 0, 1]);
  const rb = (x0, x1, y0, y1, z0, z1) => { pq(m, [x0, y0, z1], [x1, y0, z1], [x1, y1, (z0 + z1) / 2], [x0, y1, (z0 + z1) / 2], BARK, 0, 100, [0, 0.5, 0]); pq(m, [x0, y0, z0], [x1, y0, z0], [x1, y1, (z0 + z1) / 2], [x0, y1, (z0 + z1) / 2], jc(BARK, 0.85), 0, 100, [0, 0.5, 0]); };
  rb(-3.7, 3.7, 1.7, 4.4, -2.0, 2.0);
  ptri(m, [-3.5, 1.8, -1.7], [-3.5, 1.8, 1.7], [-3.5, 4.2, 0], BARK2, 0, 100, [0, 1, 0]); ptri(m, [3.5, 1.8, -1.7], [3.5, 1.8, 1.7], [3.5, 4.2, 0], BARK2, 0, 100, [0, 1, 0]);
  for (let i = 0; i < 5; i++) pbeam(m, [-3.6 + i * 1.8, 4.2, 0], [-3.6 + i * 1.8 + 0.3, 3.8, 2.1], 0.12, 0.1, WOODD, [0, 1, 0]);
  pbox(m, 0, 0.8, 1.65, 1.2, 1.6, 0.12, DARKC, 0);
  for (const x of [-2.3, 2.3]) { pcyl(m, x, 1.0, 1.75, 0.55, 0.06, 10, [0.55, 0.15, 0.1]); pcyl(m, x, 1.0, 1.78, 0.4, 0.03, 10, [0.9, 0.82, 0.6]); }
  for (const x of [-4.2, 4.2]) { pcyl(m, x, 0, 3.0, 0.28, 4.2, 8, WOODC); pbox(m, x, 3.6, 3.0, 0.7, 0.45, 0.4, [0.7, 0.2, 0.15], 0); pbox(m, x, 2.9, 3.0, 0.7, 0.4, 0.4, [0.2, 0.5, 0.55], 0); pbox(m, x, 2.2, 3.0, 0.7, 0.4, 0.4, [0.9, 0.8, 0.3], 0); pbox(m, x, 4.35, 3.0, 0.6, 0.3, 0.6, [0.9, 0.9, 0.85], 0); }
  for (let i = 0; i < 18; i++) { const a = -0.25 + i / 17 * 3.64; if (Math.abs(a - 1.57) < 0.35) continue; pcyl(m, Math.cos(a + 1.57) * 5.0, 0, Math.sin(a + 1.57) * 4.4 - 0.4, 0.14, 1.9 + (i % 3) * 0.2, 6, WOODC, { rt: 0.05 }); }
  pbeam(m, [-1.8, 1.1, 3.4], [1.8, 1.1, 3.4], 0.1, 0.1, WOODD, [0, 0, 1]); pbeam(m, [-1.8, 0, 3.4], [-1.8, 1.7, 3.4], 0.1, 0.1, WOODD, [0, 0, 1]); pbeam(m, [1.8, 0, 3.4], [1.8, 1.7, 3.4], 0.1, 0.1, WOODD, [0, 0, 1]);
  pflag(m, 3.6, 0, 2.3, 5.2, 1.5, 0.1);
  return { m, h: 5.4, fp: 11 };
};
// ---- Native American 18th: stone-and-adobe stepped council hall with painted bands, flat terraced roofs, ladders and a stone-walled yard
PRK.bar18_na = () => {
  const m = PM(); const AD = [0.80, 0.66, 0.46], AD2 = [0.72, 0.58, 0.40], STP = [0.58, 0.55, 0.50]; pdisc(m, 0, 0.01, 0.3, 5.5, 4.8, [0.70, 0.58, 0.40], 16, 41);
  pbox(m, 0, 0.5, 0, 7.8, 1.0, 4.6, STP, 0, { jit: 0.12 });
  pbox(m, 0, 2.0, 0.3, 6.6, 2.0, 3.6, AD, 0, { jit: 0.06 }); pbox(m, 0, 3.7, 0.2, 4.8, 1.5, 2.8, AD2, 0); pbox(m, 0, 4.9, 0.1, 2.6, 1.1, 1.8, AD, 0);
  for (const [w, y, z, d] of [[6.8, 3.05, 0.3, 3.8], [5.0, 4.5, 0.2, 3.0], [2.8, 5.5, 0.1, 2.0]]) pbox(m, 0, y, z, w, 0.18, d, [0.62, 0.45, 0.28], 0);
  for (const y of [1.2, 2.2]) pbox(m, 0, y, 2.13, 6.6, 0.18, 0.05, [0.7, 0.22, 0.15], 0);
  pbox(m, 0, 1.55, 2.14, 1.4, 1.9, 0.12, DARKC, 0);
  windows(m, [-2.4, -1.2, 1.2, 2.4], 2.4, 2.1, 0.4, 0.5, [0.45, 0.28, 0.15]); windows(m, [-1.2, 0, 1.2], 4.1, 1.62, 0.35, 0.45, [0.45, 0.28, 0.15]);
  for (const x of [-2.5, 2.7]) pbeam(m, [x, 1.0, 2.1], [x + 0.2, 3.0, 2.0], 0.14, 0.1, WOODD, [0, 0, 1]);
  for (let i = 0; i < 5; i++) pbeam(m, [-3.2 + i * 1.6, 3.0, 2.1], [-3.2 + i * 1.6, 3.0, 2.6], 0.16, 0.16, WOODD, [0, 1, 0]);
  for (const sx of [-1, 1]) { pcyl(m, sx * 4.6, 0, 2.9, 0.4, 3.0, 10, STP); pcyl(m, sx * 4.6, 3.0, 2.9, 0.5, 0.2, 10, AD2); pcyl(m, sx * 4.6, 3.2, 2.9, 0.4, 0.8, 10, [0.7, 0.2, 0.14], { rt: 0 }); }
  for (let i = 0; i < 6; i++) pbox(m, -2.7 + i * 1.08, 0.4, 3.9, 1.0, 0.8, 0.3, STP, 0, { jit: 0.15 });
  ballPile(m, -3.3, 3.3); ballPile(m, 3.3, 3.3); pflag(m, 0, 5.4, 0.1, 2.6, 1.6, 0.1);
  return { m, h: 7.6, fp: 11 };
};
// ================================================================ BARRACKS restyle (Cossacks 3 look: 17th century = stone keeps with towers, 18th century = long rectangular palaces round a courtyard)
const BTERRA = [0.66, 0.30, 0.18], BBLUE = [0.28, 0.44, 0.52], BGREYST = [0.55, 0.53, 0.48], BSTONE2 = [0.47, 0.45, 0.40], BIVY = [0.22, 0.38, 0.16];
function ivy(m, x, y, z, w, h, side) { for (let i = 0; i < 5; i++) pbox(m, x + (i % 3 - 1) * w * 0.3, y + (i * 0.37) % h, z, w * 0.4, h * 0.3, 0.07, jc(BIVY, 0.8 + (i % 3) * 0.2), 0); }
function arch(m, x, y, z, w, h, col) { pbox(m, x, y, z, w, h, 0.14, col || [0.07, 0.06, 0.06], 0); pcyl(m, x, y + h / 2 - 0.02, z, w / 2, 0.14, 10, col || [0.07, 0.06, 0.06]); }
function merlons(m, x0, x1, y, z, col, n) { for (let i = 0; i < n; i++) pbox(m, x0 + (x1 - x0) * (i + 0.5) / n, y, z, (x1 - x0) / n * 0.55, 0.45, 0.28, col, 0); }
function rtower(m, x, z, r, h, roofH, roofCol, stoneCol) {
  pcyl(m, x, 0, z, r, h, 12, stoneCol); pcyl(m, x, h * 0.55, z, r * 1.02, 0.12, 12, jc(stoneCol, 1.25)); pcyl(m, x, h, z, r * 1.12, 0.22, 12, jc(stoneCol, 0.8));
  pcyl(m, x, h + 0.22, z, r * 1.2, roofH, 12, roofCol, { rt: 0.04 }); pbeam(m, [x, h + 0.22 + roofH, z], [x, h + 0.22 + roofH + 0.9, z], 0.06, 0.06, [0.3, 0.3, 0.32], null);
  for (let a = 0; a < 3; a++) { const an = 0.6 + a * 1.4; pbox(m, x + Math.cos(an) * r, h * 0.7, z + Math.sin(an) * r, 0.16, 0.5, 0.16, DARKC, an); }
}
PRK.bar17_eu = () => {
  const m = PM(); pdisc(m, 0, 0.01, 0.4, 5.5, 4.9, [0.46, 0.44, 0.40], 18, 5);
  pbox(m, 0.2, 1.9, -0.7, 6.2, 3.8, 3.2, BGREYST, 0, { jit: 0.1 }); pbox(m, 0.2, 3.85, -0.7, 6.4, 0.16, 3.4, jc(BGREYST, 1.2), 0);
  hip(m, -2.9, 3.3, -2.3, 0.9, 3.9, 5.5, BTERRA, 0.35, 1.5);
  for (const x of [-1.6, 1.8]) { pbox(m, x, 6.1, -0.6, 0.5, 1.2, 0.5, BSTONE, 0); pbox(m, x, 6.75, -0.6, 0.65, 0.12, 0.65, BSTONE, 0); }
  for (const y of [1.2, 2.7]) windows(m, [-2.0, -0.6, 0.8, 2.2], y, 0.92, 0.38, 0.7, BWHITE);
  pbox(m, 0, 1.55, 1.9, 2.6, 3.1, 1.7, BGREYST, 0, { jit: 0.1 }); arch(m, 0, 0.95, 2.78, 1.2, 1.9); merlons(m, -1.3, 1.3, 3.35, 2.65, BGREYST, 5);
  pbeam(m, [-0.8, 0.05, 3.1], [-0.8, 0.05, 4.7], 0.1, 0.1, WOODD, [0, 1, 0]); pbeam(m, [0.8, 0.05, 3.1], [0.8, 0.05, 4.7], 0.1, 0.1, WOODD, [0, 1, 0]); for (let i = 0; i < 6; i++) pbox(m, 0, 0.06, 3.0 + i * 0.3, 1.5, 0.08, 0.26, jc(WOODC, 0.85 + (i % 2) * 0.2), 0);
  for (const sx of [-1, 1]) { pbox(m, sx * 2.0, 0.6, 1.9, 1.3, 1.2, 0.5, BGREYST, 0); merlons(m, sx * 2.0 - 0.6, sx * 2.0 + 0.6, 1.4, 1.9, BGREYST, 3); }
  rtower(m, -3.5, 1.7, 1.15, 4.0, 3.0, BTERRA, BSTONE); rtower(m, 3.7, 1.7, 1.0, 3.6, 2.7, BTERRA, BSTONE);
  pbox(m, -2.6, 3.0, -2.2, 1.9, 6.0, 1.9, BSTONE, 0, { jit: 0.1 }); hip(m, -3.55, -1.65, -3.15, -1.25, 6.0, 7.6, BTERRA, 0.3, 0);
  pbox(m, 3.6, 2.0, -1.6, 1.8, 4.0, 1.8, BSTONE, 0); hip(m, 2.7, 4.5, -2.5, -0.7, 4.0, 5.4, [0.35, 0.33, 0.33], 0.25, 0);
  windows(m, [-3.5], 2.5, 2.8, 0.2, 0.55, BWHITE); ivy(m, -1.9, 0.4, 2.85, 1.6, 1.8); ivy(m, 2.4, 0.3, 2.2, 1.2, 1.4); ivy(m, -3.6, 0.2, -3.17, 1.0, 2.0);
  ballPile(m, 2.4, 3.9); pflag(m, 4.7, 0, 3.4, 5.4, 1.7, 0.1);
  return { m, h: 8.4, fp: 11 };
};
PRK.bar18_eu = () => {
  const m = PM(); pdisc(m, 0, 0.01, 0.2, 5.6, 5.0, [0.50, 0.48, 0.42], 18, 9);
  const W = [0.84, 0.80, 0.68]; pbox(m, 0, 0.12, 0, 6.6, 0.24, 5.2, [0.38, 0.36, 0.34], 0);
  pbox(m, 0, 2.0, 2.2, 7.6, 4.0, 1.8, W, 0, { jit: 0.04 }); pbox(m, 0, 2.0, -2.2, 7.6, 4.0, 1.8, W, 0, { jit: 0.04 });
  pbox(m, -2.9, 2.0, 0, 1.8, 4.0, 2.7, W, 0); pbox(m, 2.9, 2.0, 0, 1.8, 4.0, 2.7, W, 0);
  pbox(m, 0, 2.0, 0, 3.8, 0.1, 2.7, [0.40, 0.38, 0.35], 0);
  for (const x of [-3.8, 3.8]) for (const z of [-3.1, 3.1]) pbox(m, x, 2.0, z, 0.35, 4.1, 0.35, BWHITE, 0);
  pbox(m, 0, 4.05, 2.2, 7.9, 0.16, 2.1, BWHITE, 0); pbox(m, 0, 4.05, -2.2, 7.9, 0.16, 2.1, BWHITE, 0);
  hip(m, -3.9, 3.9, 1.2, 3.2, 4.1, 5.6, BBLUE, 0.15, 2.8); hip(m, -3.9, 3.9, -3.2, -1.2, 4.1, 5.6, BBLUE, 0.15, 2.8);
  hip(m, -3.8, -2.0, -1.2, 1.2, 4.1, 5.0, BBLUE, 0.1, 0); hip(m, 2.0, 3.8, -1.2, 1.2, 4.1, 5.0, BBLUE, 0.1, 0);
  for (const x of [-2.6, -0.9, 0.9, 2.6]) { pbox(m, x, 5.05, 2.2, 0.7, 0.7, 0.5, BWHITE, 0); gable(m, x - 0.45, x + 0.45, 1.95, 2.45, 5.4, 5.95, jc(BBLUE, 0.9), 0.05, BWHITE); }
  for (const y of [1.4, 2.9]) windows(m, [-3.0, -1.9, -0.8, 0.8, 1.9, 3.0], y, 3.08, 0.42, 0.95, BWHITE);
  pbox(m, 0, 1.5, 3.14, 1.6, 3.0, 0.14, BWHITE, 0); arch(m, 0, 1.1, 3.22, 1.0, 2.2, [0.1, 0.07, 0.05]); pbox(m, 0, 3.3, 3.2, 2.0, 0.5, 0.2, BWHITE, 0);
  pbox(m, 0, 6.2, 2.2, 1.1, 0.9, 1.1, BWHITE, 0); dome(m, 0, 6.65, 2.2, 0.75, [0.30, 0.45, 0.40], 5); pbeam(m, [0, 7.3, 2.2], [0, 8.0, 2.2], 0.06, 0.06, [0.85, 0.7, 0.2], null);
  pbox(m, 0, 1.0, 0.1, 3.6, 0.5, 2.5, [0.32, 0.30, 0.28], 0);
  for (const sx of [-1, 1]) { sentry(m, sx * 1.6, 3.9); ballPile(m, sx * 3.5, 3.8); }
  pflag(m, 4.6, 0, 3.3, 6.2, 2.0, 0.1);
  return { m, h: 8.2, fp: 11 };
};
PRK.bar17_as = () => {
  const m = PM(); pdisc(m, 0, 0.01, 0.3, 5.4, 4.8, [0.52, 0.48, 0.40], 16, 12);
  pbox(m, 0, 1.6, -0.2, 6.6, 3.2, 3.8, BGREYST, 0, { jit: 0.08 }); pbox(m, 0, 3.7, -0.2, 5.4, 1.4, 3.0, [0.90, 0.86, 0.74], 0);
  for (const x of [-2.6, -1.3, 0, 1.3, 2.6]) pbeam(m, [x, 3.0, 1.32], [x, 4.4, 1.32], 0.16, 0.1, [0.5, 0.1, 0.07], [0, 0, 1]);
  windows(m, [-2.0, -0.7, 0.7, 2.0], 3.8, 1.3, 0.5, 0.8, [0.3, 0.1, 0.07], [0.2, 0.18, 0.14]); windows(m, [-2.4, 2.4], 1.7, 1.72, 0.3, 0.6, BSTONE);
  hip(m, -3.1, 3.1, -1.9, 1.6, 4.4, 5.9, [0.20, 0.22, 0.26], 1.0, 1.7);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) pbeam(m, [sx * 4.1, 4.35, sz * 2.7 - 0.2], [sx * 4.6, 4.9, sz * 3.2 - 0.2], 0.16, 0.12, [0.2, 0.22, 0.26], [0, 1, 0]);
  pbox(m, 0, 1.3, 2.2, 2.4, 2.6, 1.6, BGREYST, 0); arch(m, 0, 0.85, 3.02, 1.2, 1.7, [0.30, 0.08, 0.05]); merlons(m, -1.2, 1.2, 2.85, 2.9, BGREYST, 5);
  pbox(m, 0, 3.4, 2.2, 2.9, 0.2, 1.9, [0.2, 0.22, 0.26], 0); pbeam(m, [-1.6, 3.5, 3.1], [1.6, 3.5, 3.1], 0.2, 0.15, [0.5, 0.1, 0.07], [0, 0, 1]);
  pbox(m, -3.9, 2.5, 1.9, 1.5, 5.0, 1.5, BSTONE, 0); hip(m, -4.9, -2.9, 0.9, 2.9, 5.0, 6.3, [0.18, 0.2, 0.24], 0.5, 0); hip(m, -4.7, -3.1, 1.1, 2.7, 5.9, 7.0, [0.18, 0.2, 0.24], 0.3, 0);
  pikeRack(m, 2.4, 3.9, 5); pflag(m, 4.6, 0, 2.6, 5.8, 1.6, 0.1);
  return { m, h: 7.2, fp: 11 };
};
PRK.bar18_as = () => {
  const m = PM(); pdisc(m, 0, 0.01, 0.4, 5.5, 4.8, [0.60, 0.56, 0.46], 16, 14);
  pbox(m, 0, 0.4, 0, 7.8, 0.8, 4.4, [0.65, 0.63, 0.60], 0);
  pbox(m, 0, 2.5, 1.3, 7.2, 3.4, 1.8, BWHITE, 0); pbox(m, 0, 2.5, -1.7, 7.2, 3.4, 1.8, BWHITE, 0); pbox(m, -3.0, 2.5, -0.2, 1.8, 3.4, 1.4, BWHITE, 0); pbox(m, 3.0, 2.5, -0.2, 1.8, 3.4, 1.4, BWHITE, 0);
  for (const x of [-3.4, -1.7, 0, 1.7, 3.4]) pbox(m, x, 2.5, 2.22, 0.3, 3.4, 0.12, [0.5, 0.12, 0.08], 0);
  windows(m, [-2.6, -0.9, 0.9, 2.6], 2.6, 2.22, 0.7, 1.3, [0.5, 0.12, 0.08], [0.15, 0.16, 0.2]);
  pbox(m, 0, 1.7, 2.3, 1.6, 1.8, 0.2, [0.45, 0.1, 0.07], 0);
  hip(m, -3.8, 3.8, 0.2, 2.4, 4.2, 5.6, [0.28, 0.30, 0.33], 0.9, 2.6); hip(m, -3.8, 3.8, -2.6, -0.8, 4.2, 5.6, [0.28, 0.30, 0.33], 0.9, 2.6);
  hip(m, -3.9, -2.1, -0.9, 0.5, 4.2, 5.2, [0.28, 0.30, 0.33], 0.5, 0); hip(m, 2.1, 3.9, -0.9, 0.5, 4.2, 5.2, [0.28, 0.30, 0.33], 0.5, 0);
  pbox(m, 0, 5.9, -0.3, 2.6, 1.0, 1.6, BWHITE, 0); hip(m, -1.5, 1.5, -1.1, 0.5, 6.4, 7.6, [0.25, 0.27, 0.31], 0.8, 0.3);
  for (const sx of [-1, 1]) pbeam(m, [sx * 4.6, 4.15, 2.9], [sx * 5.1, 4.7, 3.3], 0.16, 0.12, [0.28, 0.3, 0.33], [0, 1, 0]);
  ballPile(m, -3.5, 3.9); ballPile(m, 3.5, 3.9); pflag(m, 4.9, 0, 2.6, 7.0, 2.0, 0.1);
  return { m, h: 8.0, fp: 11 };
};
PRK.bar17_na = () => {
  const m = PM(); const AD = [0.78, 0.63, 0.44], AD2 = [0.68, 0.54, 0.37]; pdisc(m, 0, 0.01, 0.3, 5.5, 4.8, [0.62, 0.50, 0.34], 16, 31);
  pbox(m, 0, 1.9, -0.3, 6.6, 3.8, 3.6, AD, 0, { jit: 0.08 }); pbox(m, 0, 4.0, -0.3, 6.9, 0.3, 3.9, AD2, 0); merlons(m, -3.2, 3.2, 4.45, 1.5, AD2, 8);
  pbox(m, -2.5, 5.2, -0.8, 2.4, 1.8, 2.0, AD2, 0); pbox(m, -2.5, 6.2, -0.8, 2.6, 0.2, 2.2, AD, 0);
  for (let i = 0; i < 6; i++) pcyl(m, -3.1 + i * 1.25, 3.5, 1.65, 0.1, 0.8, 6, WOODD, { rt: 0.1 });
  windows(m, [-1.6, 1.6, 2.6], 2.6, 1.52, 0.4, 0.55, [0.45, 0.28, 0.15]); windows(m, [-2.5, -0.5, 1.4], 4.5, 1.52, 0.3, 0.4, [0.45, 0.28, 0.15]);
  arch(m, 0, 1.0, 1.58, 1.3, 2.0, DARKC); pbox(m, 0, 2.2, 1.6, 1.8, 0.2, 0.2, WOODD, 0);
  for (const sx of [-1, 1]) { pcyl(m, sx * 3.9, 0, 1.9, 1.0, 5.0, 12, AD2); pcyl(m, sx * 3.9, 5.0, 1.9, 1.15, 0.25, 12, AD); for (let i = 0; i < 6; i++) pcyl(m, sx * 3.9 + Math.cos(i * 1.05) * 0.8, 5.25, 1.9 + Math.sin(i * 1.05) * 0.8, 0.14, 0.4, 5, AD2); for (let i = 0; i < 4; i++) pbeam(m, [sx * 3.9 + (i - 1.5) * 0.3, 3.4, 2.9], [sx * 3.9 + (i - 1.5) * 0.3, 3.35, 3.5], 0.12, 0.12, WOODD, [0, 1, 0]); }
  pbeam(m, [-1.8, 0.0, 2.4], [-1.2, 3.3, 1.6], 0.14, 0.1, WOODD, [0, 0, 1]); pbeam(m, [-1.4, 0.0, 2.5], [-0.8, 3.3, 1.65], 0.14, 0.1, WOODD, [0, 0, 1]);
  for (const x of [-4.8, 4.8]) { pcyl(m, x, 0, 3.4, 0.26, 4.0, 8, WOODC); pbox(m, x, 3.5, 3.4, 0.7, 0.45, 0.4, [0.7, 0.2, 0.15], 0); pbox(m, x, 2.8, 3.4, 0.7, 0.4, 0.4, [0.2, 0.5, 0.55], 0); pbox(m, x, 4.15, 3.4, 0.55, 0.3, 0.55, [0.9, 0.9, 0.85], 0); }
  for (let i = 0; i < 7; i++) pcyl(m, -2.4 + i * 0.8, 0, 4.3, 0.12, 1.2 + (i % 2) * 0.3, 6, WOODC, { rt: 0.05 });
  pflag(m, 0, 6.4, -0.8, 2.4, 1.6, 0.1);
  return { m, h: 8.0, fp: 11 };
};
// ---- United States barracks: colonial brick fort-house (17th) and Federal brick barracks with portico + cupola (18th)
PRK.bar17_us = () => {
  const m = PM(); pdisc(m, 0, 0.01, 0.3, 5.5, 4.8, [0.46, 0.42, 0.32], 16, 41);
  const BR = [0.58, 0.27, 0.19], WD = [0.55, 0.42, 0.28];
  pbox(m, 0, 1.9, -0.2, 6.4, 3.8, 3.6, BR, 0, { jit: 0.06 }); pbox(m, 0, 3.85, -0.2, 6.6, 0.16, 3.8, BWHITE, 0);
  hip(m, -3.2, 3.2, -2.0, 1.6, 3.9, 6.2, [0.22, 0.24, 0.28], 0.2, 2.2);
  for (const x of [-1.8, 1.8]) { pbox(m, x, 6.1, -0.2, 0.55, 1.4, 0.55, BR, 0); }
  for (const y of [1.3, 2.9]) windows(m, [-2.4, -1.2, 1.2, 2.4], y, 1.62, 0.4, 0.8, BWHITE);
  pbox(m, 0, 1.2, 1.64, 1.2, 2.4, 0.14, WD, 0); pbox(m, 0, 2.6, 1.7, 1.8, 0.2, 0.3, BWHITE, 0);
  pbox(m, 0, 4.9, 0.4, 1.0, 0.9, 1.0, BWHITE, 0); dome(m, 0, 5.4, 0.4, 0.6, [0.25, 0.27, 0.3], 5);
  for (let i = 0; i < 14; i++) pcyl(m, -4.6 + i * 0.7, 0, 3.6, 0.13, 1.7, 6, WOODC, { rt: 0.05 }); // stockade
  for (let i = 0; i < 6; i++) pcyl(m, -4.6, 0, 0.4 - i * 0.7, 0.13, 1.7, 6, WOODC, { rt: 0.05 });
  pbox(m, 4.0, 1.4, 1.2, 1.5, 2.8, 1.5, BR, 0); hip(m, 3.2, 4.8, 0.4, 2.0, 2.8, 3.6, [0.22, 0.24, 0.28], 0.1, 0);
  ballPile(m, 2.4, 2.8); pflag(m, 4.7, 0, 3.4, 6.0, 1.8, 0.1);
  return { m, h: 7.4, fp: 11 };
};
PRK.bar18_us = () => {
  const m = PM(); pdisc(m, 0, 0.01, 0.3, 5.6, 5.0, [0.50, 0.48, 0.40], 18, 43);
  const BR = [0.62, 0.30, 0.22];
  pbox(m, 0, 0.3, 0, 7.4, 0.6, 4.6, [0.62, 0.62, 0.60], 0);
  pbox(m, 0, 2.4, -0.2, 7.0, 3.6, 3.8, BR, 0, { jit: 0.04 }); pbox(m, 0, 4.3, -0.2, 7.3, 0.2, 4.1, BWHITE, 0);
  hip(m, -3.6, 3.6, -2.2, 1.8, 4.4, 5.6, [0.30, 0.32, 0.36], 0.9, 3.0);
  for (const y of [1.6, 3.2]) windows(m, [-3.0, -1.9, -0.8, 0.8, 1.9, 3.0], y, 1.74, 0.42, 0.9, BWHITE);
  for (const x of [-1.6, -0.55, 0.55, 1.6]) pcyl(m, x, 0.6, 2.7, 0.2, 3.8, 10, BWHITE, { rt: 0.2 });
  pbox(m, 0, 4.5, 2.6, 4.6, 0.3, 1.8, BWHITE, 0); gable(m, -2.3, 2.3, 1.7, 3.5, 4.8, 5.8, BWHITE, 0.1, BWHITE);
  pbox(m, 0, 1.6, 1.94, 1.1, 2.2, 0.14, [0.18, 0.2, 0.3], 0);
  pbox(m, 0, 6.3, -0.2, 1.4, 1.4, 1.4, BWHITE, 0); dome(m, 0, 7.0, -0.2, 0.9, [0.85, 0.85, 0.82], 6); pbeam(m, [0, 7.9, -0.2], [0, 8.8, -0.2], 0.05, 0.05, [0.85, 0.7, 0.2], null);
  for (const sx of [-1, 1]) { pbox(m, sx * 3.9, 1.6, 0.4, 1.0, 3.2, 1.6, BR, 0); sentry(m, sx * 1.6, 3.5); ballPile(m, sx * 3.6, 3.7); }
  pflag(m, 4.8, 0, 3.4, 7.4, 2.2, 0.1);
  return { m, h: 8.8, fp: 11 };
};
// ---- Middle East / Africa barracks restyle: Ottoman-style stone keep (17th) and long arcaded kislasi with lead domes (18th)
PRK.bar17_me = () => {
  const m = PM(); pdisc(m, 0, 0.01, 0.3, 5.5, 4.9, [0.60, 0.54, 0.42], 18, 51);
  const ST = [0.74, 0.68, 0.54], ST2 = [0.64, 0.58, 0.46], LEAD = [0.34, 0.37, 0.40];
  pbox(m, 0, 1.8, -0.3, 6.6, 3.6, 4.0, ST, 0, { jit: 0.08 }); merlons(m, -3.2, 3.2, 3.8, 1.65, ST2, 9); merlons(m, -3.2, 3.2, 3.8, -2.25, ST2, 9);
  for (const sx of [-1, 1]) { pbox(m, sx * 3.5, 3.0, -2.2, 1.5, 6.0, 1.5, ST2, 0, { jit: 0.06 }); dome(m, sx * 3.5, 6.0, -2.2, 0.95, LEAD, 6); pbeam(m, [sx * 3.5, 6.9, -2.2], [sx * 3.5, 7.6, -2.2], 0.05, 0.05, [0.85, 0.7, 0.2], null); windows(m, [sx * 3.5], 3.8, -1.43, 0.3, 0.6, BWHITE); }
  pbox(m, 0, 2.3, 1.9, 3.6, 4.6, 1.6, ST2, 0, { jit: 0.06 }); arch(m, 0, 1.0, 2.72, 1.5, 2.0, [0.10, 0.07, 0.05]); pbox(m, 0, 2.5, 2.74, 2.0, 0.18, 0.12, BWHITE, 0);
  windows(m, [-1.0, 1.0], 3.6, 2.72, 0.35, 0.7, BWHITE); merlons(m, -1.8, 1.8, 4.75, 2.0, ST2, 5);
  pcyl(m, 0, 4.6, 0.2, 1.4, 0.3, 14, ST2); dome(m, 0, 4.9, 0.2, 1.4, LEAD, 8); pbeam(m, [0, 6.3, 0.2], [0, 7.1, 0.2], 0.06, 0.06, [0.85, 0.7, 0.2], null);
  for (const y of [1.3, 2.7]) windows(m, [-2.6, 2.6], y, 1.68, 0.4, 0.75, BWHITE, [0.15, 0.12, 0.1]);
  pcyl(m, -3.7, 0, 1.9, 0.9, 3.6, 12, ST2); dome(m, -3.7, 3.6, 1.9, 0.95, LEAD, 6); pbox(m, 3.7, 1.0, 2.2, 1.2, 2.0, 1.2, ST, 0); dome(m, 3.7, 2.0, 2.2, 0.8, LEAD, 5);
  for (const x of [-2.2, 2.2]) pbox(m, x, 0.5, 3.4, 1.4, 0.3, 0.5, [0.55, 0.12, 0.1], 0);
  ballPile(m, 2.8, 4.0); pflag(m, 4.8, 0, 3.4, 6.0, 1.7, 0.1);
  return { m, h: 8.0, fp: 11 };
};
PRK.bar18_me = () => {
  const m = PM(); pdisc(m, 0, 0.01, 0.3, 5.6, 5.0, [0.64, 0.58, 0.46], 18, 53);
  const W = [0.90, 0.86, 0.74], LEAD = [0.40, 0.44, 0.48], TR = [0.62, 0.20, 0.14];
  pbox(m, 0, 0.3, 0, 7.8, 0.6, 5.0, [0.72, 0.70, 0.64], 0);
  pbox(m, 0, 2.3, 1.7, 7.4, 3.4, 1.9, W, 0, { jit: 0.03 }); pbox(m, 0, 2.3, -1.9, 7.4, 3.4, 1.9, W, 0, { jit: 0.03 }); pbox(m, -3.2, 2.3, -0.1, 1.9, 3.4, 1.9, W, 0); pbox(m, 3.2, 2.3, -0.1, 1.9, 3.4, 1.9, W, 0);
  for (const x of [-2.7, -1.35, 0, 1.35, 2.7]) { arch(m, x, 1.2, 2.68, 0.9, 1.6, [0.12, 0.10, 0.08]); }
  pbox(m, 0, 3.7, 2.66, 7.0, 0.14, 0.14, TR, 0); windows(m, [-2.7, -1.35, 0, 1.35, 2.7], 2.9, 2.68, 0.4, 0.8, BWHITE);
  hip(m, -3.9, 3.9, 0.9, 2.7, 4.0, 4.8, LEAD, 0.2, 1.8); hip(m, -3.9, 3.9, -2.9, -0.9, 4.0, 4.8, LEAD, 0.2, 1.8);
  for (const x of [-2.8, 0, 2.8]) { pcyl(m, x, 4.1, 1.8, 0.9, 0.3, 12, W); dome(m, x, 4.35, 1.8, 0.95, LEAD, 7); pbeam(m, [x, 5.3, 1.8], [x, 5.9, 1.8], 0.05, 0.05, [0.85, 0.7, 0.2], null); }
  pbox(m, 0, 3.4, -0.1, 4.0, 0.12, 1.9, [0.34, 0.32, 0.30], 0);
  for (const sx of [-1, 1]) { pcyl(m, sx * 4.4, 0, 3.0, 0.55, 5.0, 10, W); pcyl(m, sx * 4.4, 5.0, 3.0, 0.7, 0.2, 10, TR); pcyl(m, sx * 4.4, 5.2, 3.0, 0.5, 0.9, 10, TR, { rt: 0.02 }); ballPile(m, sx * 2.6, 3.9); }
  pflag(m, 4.9, 0, 3.8, 6.2, 2.0, 0.1);
  return { m, h: 7.6, fp: 11 };
};
// ================================================================ surface materials (shader patterns) + extra 3D dressing
function matify(m, wall) {
  const n = m.P.length / 9;
  for (let i = 0; i < n; i++) {
    const b = i * 9, ny = m.N[b + 1], cr = m.C[b], cg = m.C[b + 1], cb = m.C[b + 2], lum = (cr + cg + cb) / 3;
    if (m.S[i * 6] !== 0 || lum < 0.17) continue;
    let mt = 0;
    if (Math.abs(ny) < 0.35) mt = (lum > 0.76 || wall === 4) ? 4 : wall; else if (ny > 0.35 && ny < 0.97) mt = 3; else continue;
    for (let k = 0; k < 3; k++) m.S[i * 6 + k * 2 + 1] = 100 + 1000 * mt;
  }
}
function barrel(m, x, z) { pcyl(m, x, 0, z, 0.27, 0.58, 10, WOODC, { rt: 0.25 }); for (const y of [0.12, 0.45]) pcyl(m, x, y, z, 0.285, 0.05, 10, [0.18, 0.17, 0.16]); }
function crate(m, x, z, s) { pbox(m, x, s / 2, z, s, s, s, WOODL, 0.3); pbox(m, x, s / 2, z, s * 1.04, 0.07, s * 1.04, WOODD, 0.3); }
function lamp(m, x, z, h) { pcyl(m, x, 0, z, 0.06, h, 6, [0.12, 0.12, 0.13]); pbox(m, x, h + 0.12, z, 0.24, 0.3, 0.24, [1.0, 0.78, 0.38], 0); pbox(m, x, h + 0.32, z, 0.3, 0.08, 0.3, [0.12, 0.12, 0.13], 0); }
function balustrade(m, x0, x1, y, z, col) { pbox(m, (x0 + x1) / 2, y + 0.42, z, x1 - x0, 0.08, 0.14, col, 0); const n = Math.round((x1 - x0) / 0.42); for (let i = 0; i <= n; i++) pcyl(m, x0 + (x1 - x0) * i / n, y, z, 0.06, 0.4, 6, col, { rt: 0.045 }); }
function urn(m, x, y, z, col) { pcyl(m, x, y, z, 0.16, 0.12, 8, col); pcyl(m, x, y + 0.12, z, 0.2, 0.3, 8, col, { rt: 0.12 }); pcyl(m, x, y + 0.42, z, 0.1, 0.1, 8, col); }
function steps(m, x, z, w, n, col) { for (let i = 0; i < n; i++) pbox(m, x, 0.08 + i * 0.16, z + (n - i) * 0.3, w, 0.16, 0.3 * (n - i) + 0.3, col, 0); }
function sills(m, xs, y, z, w, col) { for (const x of xs) pbox(m, x, y, z, w, 0.07, 0.2, col, 0); }
function shutters(m, xs, y, z, h, col) { for (const x of xs) { pbox(m, x - 0.46, y, z, 0.22, h, 0.05, col, 0); pbox(m, x + 0.46, y, z, 0.22, h, 0.05, col, 0); } }
function banner(m, x, y, z, w, h, col) { pbox(m, x, y, z, w, h, 0.04, col, 0); pbox(m, x, y + h / 2 + 0.04, z, w + 0.1, 0.06, 0.08, WOODD, 0); pbox(m, x, y - h / 2 - 0.08, z, 0.14, 0.2, 0.04, [0.85, 0.7, 0.2], 0); }
const WRAPM = (k, wall, extra) => { const o = PRK[k]; PRK[k] = () => { const r = o(); if (extra) extra(r.m); matify(r.m, wall); return r; }; };
WRAPM('bar17_eu', 2, m => {
  pbox(m, 0.2, 0.25, -0.7, 6.6, 0.5, 3.5, BSTONE2, 0); pbox(m, 0.2, 0.55, -0.7, 6.4, 0.08, 3.3, jc(BSTONE2, 1.2), 0);
  for (const z of [-1.7, -0.4]) { pbox(m, -3.05, 1.2, z, 0.34, 2.4, 0.36, BSTONE2, 0); pbox(m, -3.05, 2.5, z, 0.4, 0.14, 0.42, jc(BSTONE2, 1.2), 0); }
  for (const x of [-2.2, -0.8, 0.6, 2.0]) { pbox(m, x, 1.5, -2.36, 0.34, 3.0, 0.34, BSTONE2, 0); }
  for (const y of [1.2, 2.7]) sills(m, [-2.0, -0.6, 0.8, 2.2], y - 0.5, 0.98, 0.95, BWHITE);
  lamp(m, -1.1, 3.1, 1.5); lamp(m, 1.1, 3.1, 1.5); banner(m, -3.5, 2.9, 2.88, 0.7, 1.5, [0.62, 0.12, 0.12]); banner(m, 3.7, 2.7, 2.7, 0.6, 1.3, [0.62, 0.12, 0.12]);
  barrel(m, 2.2, 3.7); barrel(m, 2.75, 3.4); crate(m, 2.0, 4.15, 0.5); pikeRack(m, -2.3, 3.7, 4);
  for (let i = 0; i < 4; i++) pbox(m, -0.9 + i * 0.6, 4.05, 2.6, 0.25, 0.3, 0.3, BSTONE2, 0);
});
WRAPM('bar18_eu', 4, m => {
  pbox(m, 0, 0.35, 2.2, 7.9, 0.5, 2.1, [0.55, 0.53, 0.50], 0);
  for (const x of [-3.6, -2.45, -1.35, 1.35, 2.45, 3.6]) { pbox(m, x, 2.0, 3.12, 0.3, 4.0, 0.14, BWHITE, 0); pbox(m, x, 0.35, 3.15, 0.42, 0.2, 0.2, jc(BWHITE, 0.9), 0); pbox(m, x, 4.0, 3.15, 0.42, 0.14, 0.2, jc(BWHITE, 1.0), 0); }
  sills(m, [-3.0, -1.9, -0.8, 0.8, 1.9, 3.0], 0.85, 3.14, 0.7, BWHITE); sills(m, [-3.0, -1.9, -0.8, 0.8, 1.9, 3.0], 2.35, 3.14, 0.7, BWHITE);
  for (const x of [-3.0, -1.9, -0.8, 0.8, 1.9, 3.0]) pbox(m, x, 3.5, 3.14, 0.62, 0.1, 0.18, BWHITE, 0);
  balustrade(m, -3.8, 3.8, 4.1, 3.12, BWHITE); for (const x of [-3.8, 3.8]) urn(m, x, 4.1, 3.12, BWHITE); urn(m, 0, 4.1, 3.12, BWHITE);
  steps(m, 0, 3.15, 2.6, 3, [0.58, 0.56, 0.52]); lamp(m, -1.3, 4.2, 1.8); lamp(m, 1.3, 4.2, 1.8);
  pbox(m, 0, 0.03, 5.3, 1.7, 0.04, 2.6, [0.45, 0.43, 0.40], 0);
  barrel(m, -3.2, 4.4); barrel(m, -2.7, 4.15); crate(m, 3.2, 4.4, 0.55); banner(m, -3.0, 2.6, 3.22, 0.45, 1.2, [0.55, 0.1, 0.12]);
  for (const x of [-2.2, 0, 2.2]) pbox(m, x, 5.6, 2.2, 0.38, 0.9, 0.38, BWHITE, 0);
  pbox(m, -3.2, 5.75, 0.6, 0.5, 1.6, 0.5, BSTONE2, 0); pbox(m, 3.2, 5.75, 0.6, 0.5, 1.6, 0.5, BSTONE2, 0);
});
WRAPM('bar17_us', 1, m => {
  for (let i = 0; i < 6; i++) { pbox(m, -3.2, 0.3 + i * 0.6, 1.64, 0.4, 0.3, 0.1, BWHITE, 0); pbox(m, 3.2, 0.3 + i * 0.6, 1.64, 0.4, 0.3, 0.1, BWHITE, 0); }
  shutters(m, [-2.4, -1.2, 1.2, 2.4], 1.3, 1.64, 0.85, [0.12, 0.26, 0.16]); shutters(m, [-2.4, -1.2, 1.2, 2.4], 2.9, 1.64, 0.85, [0.12, 0.26, 0.16]);
  sills(m, [-2.4, -1.2, 1.2, 2.4], 0.78, 1.7, 0.8, BWHITE); sills(m, [-2.4, -1.2, 1.2, 2.4], 2.38, 1.7, 0.8, BWHITE);
  steps(m, 0, 1.7, 1.6, 2, [0.55, 0.52, 0.48]); pbox(m, 0, 1.0, 1.9, 1.5, 0.1, 0.6, BWHITE, 0);
  for (const x of [-0.65, 0.65]) pbox(m, x, 0.7, 2.0, 0.1, 1.4, 0.1, BWHITE, 0);
  for (const x of [-1.2, 1.3]) { pbox(m, x, 4.5, 1.25, 1.0, 0.9, 0.7, BWHITE, 0); gable(m, x - 0.6, x + 0.6, 0.85, 1.75, 4.95, 5.5, [0.25, 0.27, 0.31], 0.08, BWHITE); }
  pbox(m, -1.8, 5.0, -0.2, 0.8, 2.4, 0.8, [0.55, 0.26, 0.19], 0); pbox(m, 1.8, 5.0, -0.2, 0.8, 2.4, 0.8, [0.55, 0.26, 0.19], 0);
  barrel(m, 2.6, 2.4); barrel(m, 3.0, 2.8); crate(m, -2.6, 2.4, 0.55); lamp(m, -1.1, 2.3, 1.5); lamp(m, 1.1, 2.3, 1.5);
});
WRAPM('bar18_us', 1, m => {
  pbox(m, 0, 0.4, 3.0, 5.0, 0.2, 1.6, [0.6, 0.6, 0.58], 0); steps(m, 0, 3.2, 3.2, 3, [0.62, 0.62, 0.60]);
  for (const x of [-3.0, -1.9, -0.8, 0.8, 1.9, 3.0]) { sills(m, [x], 1.05, 1.82, 0.7, BWHITE); sills(m, [x], 2.65, 1.82, 0.7, BWHITE); pbox(m, x, 2.0, 1.78, 0.9, 0.1, 0.1, BWHITE, 0); }
  for (const x of [-3.0, 3.0]) shutters(m, [x], 1.6, 1.78, 1.0, [0.12, 0.26, 0.16]);
  balustrade(m, -3.6, 3.6, 4.4, 2.0, BWHITE); for (const x of [-3.6, 3.6]) urn(m, x, 4.4, 2.0, BWHITE);
  for (const x of [-1.5, 1.5]) { pbox(m, x, 5.8, -1.2, 0.7, 1.8, 0.7, [0.6, 0.28, 0.2], 0); pbox(m, x, 6.75, -1.2, 0.85, 0.1, 0.85, BWHITE, 0); }
  lamp(m, -2.3, 4.2, 1.6); lamp(m, 2.3, 4.2, 1.6); barrel(m, -4.0, 4.2); barrel(m, -3.5, 4.5); crate(m, 3.9, 4.4, 0.55);
  pbox(m, 0, 0.03, 5.6, 1.9, 0.04, 2.4, [0.46, 0.44, 0.40], 0);
});
WRAPM('bar17_as', 4, null); WRAPM('bar18_as', 4, null); WRAPM('bar17_me', 2, m => { barrel(m, 2.9, 3.9); crate(m, -3.0, 4.0, 0.55); lamp(m, -1.1, 3.1, 1.4); lamp(m, 1.1, 3.1, 1.4); });
WRAPM('bar18_me', 4, m => { barrel(m, 3.0, 4.0); crate(m, -3.0, 4.0, 0.55); lamp(m, -1.1, 3.4, 1.4); lamp(m, 1.1, 3.4, 1.4); });
WRAPM('bar17_na', 4, null); WRAPM('bar18_na', 4, null);

// ===== PROPS END
function gatherResources() {
  for (const r of resourcesList) {
    if (!reveal && fogAt(r.x, r.y) < 1) continue;
    let key, sc = 1, yawv = hash2(r.id | 0, 7) * 6.28;
    if (r.type === 'wood') { let k = r.tree29 || (window.TREES29 && TREES29.treeKind ? TREES29.treeKind(r) : 'oak'); if (k === 'maple' && hash2(r.id | 0, 21) > 0.14) k = 'oak'; if (!TREEN[k]) k = 'oak'; const n = TREEN[k]; key = 'p_' + k + (((r.treeV29 | 0) + (r.id | 0)) % n); sc = 0.62 + 0.3 * hash2(r.id | 0, 3); }
    else if (r.type === 'gold' || r.type === 'stone' || r.type === 'iron' || r.type === 'coal') { key = 'o_' + r.type + (((r.id | 0) * 7 + 3) % 3); sc = r.type === 'stone' ? 1.5 : 1.35; }
    else if (r.type === 'food') { key = 'p_food' + ((r.berry29 === 'blueberry' || (window.TREES29 && TREES29.berryKind && TREES29.berryKind(r) === 'blueberry')) ? 1 : 0); sc = 0.62; }
    else if (r.type === 'carcass') { const gx = r.x * SC, gz = r.y * SC, gy = gY(r.x, r.y); if (!inView(gx, gy + 1, gz, 4)) continue; const D = adim(r.animalType); if (D) { const S = UNIT_K * D.S * 0.9 * (0.75 + 0.25 * Math.max(0, Math.min(1, (r.amount || 1) / (r.maxAmount || 1)))); M4.trs(tmpM, gx, gy + D.Hr * S * 0.9, gz, yawv, S, S, S); const rx = new Float32Array(16); rx[0] = 1; rx[5] = 0.12; rx[6] = 0.99; rx[9] = -0.99; rx[10] = 0.12; rx[15] = 1; M4.mul(tmpM, rx, tmpB); drawAnimal(r.animalType, new Float32Array(tmpB), { id: r.id, sp: 0, ph: 0, T, dead: 1 }); continue; }
      const g = geo(ANIM_MODEL[r.animalType] || 'a_deer'); if (!g) continue; const s0 = 0.55 + 0.3 * Math.max(0, Math.min(1, (r.amount || 1) / (r.maxAmount || 1))); M4.trs(tmpM, gx, gy + 0.3, gz, yawv, s0, s0, s0); const rx = new Float32Array(16); rx[0] = 1; rx[5] = 0; rx[6] = 1; rx[9] = -1; rx[10] = 0; rx[15] = 1; M4.mul(tmpM, rx, tmpB); addInst(g, tmpB, 0, 0, 0, 0); continue; }
    else continue;
    const g = geo(key); if (!g) continue; const gx = r.x * SC, gz = r.y * SC, gy = gY(r.x, r.y);
    if (!inView(gx, gy + 3, gz, 6)) continue;
    const amt = r.maxAmount ? Math.max(0.55, r.amount / r.maxAmount) : 1; if (r.type !== 'wood') sc *= 0.7 + 0.3 * amt;
    M4.trs(tmpM, gx, gy - 0.05, gz, yawv, sc, sc, sc);
    if (r.type === 'wood') { const h1 = hash2(r.id | 0, 11), h2 = hash2(r.id | 0, 12), isMaple = key.indexOf('p_maple') === 0; let tr = (h1 - 0.5) * 0.22, tg = (h2 - 0.5) * 0.18, tb = (h1 - h2) * 0.16;
      if (isMaple && h1 > 0.16) { tr -= 0.50; tg += 0.14; tb -= 0.28; } else if (!isMaple && key.indexOf('p_oak') === 0) { tr -= 0.22; tg -= 0.12; tb -= 0.28; }
      addInst(g, tmpM, 0, tr, tg, tb); } else addInst(g, tmpM, 0, 0, 0, 0);
  }
}
const ANIM_MODEL = { deer: 'a_deer', boar: 'a_boar', wolf: 'a_wolf', bear: 'a_bear', moose: 'a_moose', hare: 'a_hare', rabbit: 'a_hare' };
function gatherAnimals() {
  for (const a of animals) {
    if (a.hp <= 0 || (!reveal && fogAt(a.x, a.y) < 2)) continue;
    const D = adim(a.type), g = D ? null : geo(ANIM_MODEL[a.type] || 'a_deer'); if (!D && !g) continue;
    let t = trk.get('a' + a.id); if (!t) { t = { x: a.x, y: a.y, ph: hash2(a.id | 0, 1) * 6, yaw: -(a.facing || 0), v: 0 }; trk.set('a' + a.id, t); }
    const dx = a.x - t.x, dy = a.y - t.y, mv = Math.hypot(dx, dy); t.x = a.x; t.y = a.y; t.seen = frameN; const want = -(a.facing || 0); let df = want - t.yaw; df = Math.atan2(Math.sin(df), Math.cos(df)); t.yaw += df * Math.min(1, dtF * 8);
    const gx = a.x * SC, gz = a.y * SC, gy = gY(a.x, a.y); if (!inView(gx, gy + 1, gz, 4)) continue;
    if (D && NAP.inited()) {
      NAP.animWant(a.type, D.sp);
      if (NAP.animReady(a.type)) {
        const mvw = mv * SC; t.v = t.v * 0.85 + (mv / Math.max(0.004, dtF)) * 0.15; if (mvw > 0.004) t.nodo = (t.nodo || 0) + mvw;
        const dist = Math.hypot(gx - NAPCAM[0], gy - NAPCAM[1], gz - NAPCAM[2]) / UNIT_K, q = dist < 22 ? 2 : dist < 60 ? 1 : 0, vw = t.v * SC;
        NAP.animal(a.type, q, gx, gy, gz, t.yaw, T, { id: a.id, v: vw > 0.25 ? vw : 0, odo: t.nodo || 0, graze: !D.sp.noGraze && Math.sin(T * 0.37 + (a.id | 0) * 2.3) > 0.05 }); continue;
      }
    }
    if (D) {
      const S = UNIT_K * D.S * 0.9, Sh = Math.max(0.1, D.rootY * 0.34); t.v = t.v * 0.85 + (mv / Math.max(0.004, dtF)) * 0.15; const spd = Math.min(1.3, t.v / 70);
      if (spd > 0.12) t.ph += mv * Math.PI / (20 * Sh * S) * (D.biped ? 1.6 : 1);
      M4.trs(tmpM, gx, gy, gz, t.yaw, S, S, S); drawAnimal(a.type, new Float32Array(tmpM), { id: a.id, sp: spd, ph: t.ph, T }); continue;
    }
    t.ph += mv * 0.12;
    const s = a.type === 'hare' ? 1 : a.type === 'boar' ? 0.8 : a.type === 'moose' ? 0.85 : a.type === 'bear' ? 0.9 : 0.8;
    M4.trs(tmpM, gx, gy + Math.abs(Math.sin(t.ph * 3)) * 0.05 * Math.min(1, mv), gz, t.yaw, s, s, s); addInst(g, tmpM, 0, 0, 0, 0);
  }
}
// pose parameters for the humanoid rigs
const riderB = new Float32Array(16), riderM = new Float32Array(16);
// ================================================================ RIG 2: smooth lofted bodies + bone-style animation (inverse kinematics for arms and legs)
const V3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], crs: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]), nrm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
};
const cl01 = x => x < 0 ? 0 : x > 1 ? 1 : x, ease = x => { x = cl01(x); return x * x * (3 - 2 * x); }, seg01 = (p, a, b) => cl01((p - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t;

// ---- loft: a smooth tube through rings {y,a,b,ox,oz,s,m}; axis 'y' (default), 'x' or 'z'; optional rotation about z (rz) and translation (tr)
function loft(m, R, o) {
  o = o || {}; const seg = o.seg || 8, ax = o.axis || 'y', slot0 = o.slot || 10, rz = o.rz || 0, tr = o.tr || [0, 0, 0], sc = o.sc || [1, 1, 1], N = R.length;
  const cr = Math.cos(rz), sr = Math.sin(rz);
  const fin1 = (px, py, pz, nx, ny, nz, s, mu) => {
    let P, Nn; if (ax === 'y') { P = [px, py, pz]; Nn = [nx, ny, nz]; } else if (ax === 'x') { P = [py, px, pz]; Nn = [ny, nx, nz]; } else { P = [px, pz, py]; Nn = [nx, nz, ny]; }
    P = [P[0] * sc[0], P[1] * sc[1], P[2] * sc[2]];
    const X = P[0] * cr - P[1] * sr + tr[0], Y = P[0] * sr + P[1] * cr + tr[1], Z = P[2] + tr[2];
    const nX = Nn[0] * cr - Nn[1] * sr, nY = Nn[0] * sr + Nn[1] * cr, nZ = Nn[2], l = Math.hypot(nX, nY, nZ) || 1;
    qv(m, [X, Y, Z], [nX / l, nY / l, nZ / l], s, mu);
  };
  const vert = (i, j) => {
    const r = R[i], th = (j % seg) / seg * 6.2831853, c = Math.cos(th), s = Math.sin(th);
    const pr = R[Math.max(0, i - 1)], nx = R[Math.min(N - 1, i + 1)], dy = (nx.y - pr.y) || 1e-4, dr = ((nx.a - pr.a) + (nx.b - pr.b)) * 0.5 / dy;
    const ax_ = c / Math.max(r.a, 0.003), az_ = s / Math.max(r.b, 0.003), l = Math.hypot(ax_, az_) || 1;
    const un = o.under && c < o.under[2]; fin1((r.ox || 0) + r.a * c, r.y, (r.oz || 0) + r.b * s, ax_ / l, -dr, az_ / l, un ? o.under[0] : (r.s || slot0), un ? o.under[1] * (r.m || 100) / 100 : (r.m || 100));
  };
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < seg; j++) {
    vert(i, j); vert(i + 1, j); vert(i + 1, j + 1);
    vert(i, j); vert(i + 1, j + 1); vert(i, j + 1);
  }
  const cap = (i, ny) => { const r = R[i]; if (r.a < 0.004 && r.b < 0.004) return; for (let j = 0; j < seg; j++) { const th0 = j / seg * 6.2831853, th1 = (j + 1) / seg * 6.2831853; fin1(r.ox || 0, r.y, r.oz || 0, 0, ny, 0, r.s || slot0, (r.m || 100) * 0.9); fin1((r.ox || 0) + r.a * Math.cos(th0), r.y, (r.oz || 0) + r.b * Math.sin(th0), 0, ny, 0, r.s || slot0, (r.m || 100) * 0.9); fin1((r.ox || 0) + r.a * Math.cos(th1), r.y, (r.oz || 0) + r.b * Math.sin(th1), 0, ny, 0, r.s || slot0, (r.m || 100) * 0.9); } };
  if (o.caps !== false) { cap(0, -1); cap(N - 1, 1); }
}
// ellipsoid (rings through a sphere)
function ell(m, cx, cy, cz, rx, ry, rz2, slot, mult, o) {
  o = o || {}; const n = o.n || 5, R = []; for (let k = 0; k <= n; k++) { const ph = -Math.PI / 2 + Math.PI * k / n, c = Math.max(0.02, Math.cos(ph)); R.push({ y: cy + ry * Math.sin(ph), a: rx * c, b: rz2 * c, ox: cx, oz: cz, s: slot, m: mult }); }
  loft(m, R, { seg: o.seg || 8, caps: false, rz: o.rz || 0, tr: o.tr });
}
const rg = (y, a, b, s, mu, ox, oz) => ({ y, a, b, s, m: mu, ox, oz });

// ---- part library (built on first use)
const PDEF = {};
function gpart(key) {
  if (PARTS[key]) return PARTS[key];
  const bits = key.split(':'), fn = PDEF[bits[0]]; if (!fn) return null;
  const m = MB(); fn(m, bits.slice(1).map(v => isNaN(+v) ? v : +v)); const g = fin(m); g.key = key; return (PARTS[key] = g);
}
const SLOT = { T: 10, SK: 12, DK: 13, MT: 14, WD: 15, LC: 16, HB: 17, HM: 18, WH: 19, GD: 20, LT: 21, ST: 22, HU: 23, TAN: 25, RED: 27 };
const HAIR = [18, 13, 21], SKINM = [92, 106];
// torso (origin = pelvis centre, +y up to the neck at 0.80)
PDEF.torso = (m, [kind, CM, PK, CU, BR, EP]) => {
  const T = 10, MT = 14, LT = 21, SK = 12, GD = 20;
  if (kind === 'coat') {              // Napoleonic tailcoat: coat colour CM, white crossbelts + lapels, facing-coloured collar, optional pack / cuirass / braid / epaulettes
    const C = CM || 10, FC = C === 10 ? 27 : 10, WH = 19, BK = 28;
    loft(m, [rg(-0.36, 0.2, 0.25, C, 74), rg(-0.2, 0.18, 0.235, C, 90), rg(-0.04, 0.155, 0.21, C, 100), rg(0.08, 0.14, 0.195, C, 100), rg(0.1, 0.145, 0.2, WH, 100), rg(0.16, 0.145, 0.2, WH, 100), rg(0.17, 0.14, 0.195, C, 100), rg(0.4, 0.15, 0.225, C, 104), rg(0.6, 0.168, 0.27, C, 108), rg(0.67, 0.14, 0.285, C, 102), rg(0.72, 0.085, 0.105, FC, 100), rg(0.78, 0.062, 0.062, FC, 100), rg(0.8, 0.055, 0.055, SK, 96)], { seg: 10 });
    box(m, 0.158, 0.4, 0, 0.012, 0.44, 0.1, WH, 100); // lapel strip
    for (const sg of [-1, 1]) {                                                                                                // crossbelts (front)
      const R = []; for (let i = 0; i <= 8; i++) { const z = -0.21 + i * 0.0525, y = 0.4 + 1.2 * z * sg * -1 * -1, yy = 0.4 - 1.2 * z * sg, fr = (0.15 + (yy - 0.4) * 0.07) * Math.sqrt(Math.max(0.05, 1 - (z / (0.225 + (yy - 0.4) * 0.2)) ** 2)); R.push({ y: z, a: 0.01, b: 0.028, ox: fr + 0.006, oz: yy, s: WH, m: 100 }); }
      loft(m, R, { axis: 'z', seg: 5, caps: false });
    }
    box(m, 0.158, 0.14, 0, 0.02, 0.05, 0.07, GD, 110);                                                                         // belt plate
    for (let i = 0; i < 4; i++) box(m, 0.162, 0.28 + i * 0.1, 0.04, 0.012, 0.025, 0.025, GD, 120);                             // buttons
    if (BR) for (let i = 0; i < 5; i++) box(m, 0.16, 0.26 + i * 0.09, 0, 0.014, 0.018, 0.3 - 0.03 * Math.abs(i - 2), GD, 120);       // hussar braid
    if (CU) { loft(m, [rg(0.1, 0.16, 0.215, MT, 126), rg(0.3, 0.172, 0.24, MT, 132), rg(0.55, 0.19, 0.285, MT, 136), rg(0.66, 0.15, 0.29, MT, 120)], { seg: 10 }); box(m, 0.19, 0.32, 0, 0.012, 0.3, 0.012, GD, 120); }
    if (EP) for (const sg of [-1, 1]) { ell(m, 0, 0.7, sg * 0.31, 0.07, 0.03, 0.09, GD, 120, { n: 3 }); for (let k = 0; k < 4; k++) box(m, 0, 0.66, sg * (0.34 + 0.012 * k), 0.012, 0.07, 0.012, GD, 124); }
    if (PK) { box(m, -0.24, 0.42, 0, 0.12, 0.36, 0.3, LT, 94); box(m, -0.3, 0.42, 0, 0.012, 0.3, 0.26, LT, 110); box(m, -0.27, 0.62, 0, 0.1, 0.05, 0.31, 22, 100);                       // knapsack + blanket roll
      loft(m, [rg(-0.17, 0.065, 0.065, 22, 100), rg(0.17, 0.065, 0.065, 22, 100)], { axis: 'z', seg: 8, tr: [-0.27, 0.69, 0] }); }
    return;
  }
  const cloth = kind === 'vill' ? 16 : T, band = kind === 'vill' ? T : LT, cm = kind === 'vill' ? 86 : 100;
  if (kind === 'tunic' || kind === 'vill') {
    loft(m, [rg(-0.28, 0.2, 0.25, cloth, 74 * cm / 100), rg(-0.1, 0.17, 0.22, cloth, 90 * cm / 100), rg(0.02, 0.155, 0.205, cloth, 100 * cm / 100), rg(0.1, 0.14, 0.19, cloth, 100 * cm / 100), rg(0.11, 0.145, 0.195, band, 100), rg(0.2, 0.14, 0.19, band, 100), rg(0.21, 0.14, 0.19, cloth, 100 * cm / 100), rg(0.4, 0.15, 0.225, cloth, 104 * cm / 100), rg(0.6, 0.165, 0.27, cloth, 108 * cm / 100), rg(0.68, 0.13, 0.285, cloth, 100 * cm / 100), rg(0.74, 0.075, 0.095, cloth, 96 * cm / 100), rg(0.8, 0.055, 0.055, SK, 96)], { seg: 8 });
    box(m, 0.17, 0.155, 0, 0.05, 0.07, 0.09, GD, 100);
  } else if (kind === 'mail') {
    loft(m, [rg(-0.4, 0.21, 0.27, T, 74), rg(-0.12, 0.18, 0.23, T, 90), rg(0.02, 0.16, 0.21, T, 100), rg(0.11, 0.145, 0.195, LT, 100), rg(0.2, 0.145, 0.195, LT, 100), rg(0.21, 0.15, 0.2, T, 100), rg(0.4, 0.16, 0.235, T, 104), rg(0.6, 0.175, 0.28, T, 108), rg(0.66, 0.15, 0.29, MT, 88), rg(0.7, 0.12, 0.285, MT, 84), rg(0.74, 0.08, 0.1, MT, 82), rg(0.8, 0.055, 0.055, SK, 96)], { seg: 8 });
    box(m, 0.17, 0.155, 0, 0.05, 0.07, 0.09, GD, 100);
  } else if (kind === 'plate') {
    loft(m, [rg(-0.38, 0.215, 0.27, T, 76), rg(-0.14, 0.19, 0.24, MT, 108), rg(0.02, 0.165, 0.215, MT, 112), rg(0.11, 0.15, 0.2, LT, 100), rg(0.2, 0.15, 0.2, LT, 100), rg(0.21, 0.16, 0.21, MT, 120), rg(0.4, 0.18, 0.245, MT, 126), rg(0.6, 0.2, 0.29, MT, 132), rg(0.68, 0.15, 0.3, MT, 112), rg(0.74, 0.085, 0.105, MT, 100), rg(0.8, 0.055, 0.055, SK, 96)], { seg: 8 });
    ell(m, 0, 0.66, 0.33, 0.12, 0.1, 0.12, MT, 125); ell(m, 0, 0.66, -0.33, 0.12, 0.1, 0.12, MT, 125);
    box(m, 0.21, 0.4, 0, 0.05, 0.58, 0.34, T, 100); box(m, -0.2, 0.4, 0, 0.05, 0.58, 0.36, T, 96);
  } else if (kind === 'robe') {
    loft(m, [rg(-0.9, 0.3, 0.34, T, 70), rg(-0.5, 0.25, 0.3, T, 86), rg(-0.1, 0.19, 0.24, T, 96), rg(0.1, 0.15, 0.2, GD, 100), rg(0.16, 0.15, 0.2, GD, 100), rg(0.17, 0.15, 0.2, T, 100), rg(0.4, 0.155, 0.23, T, 104), rg(0.6, 0.165, 0.27, T, 108), rg(0.68, 0.13, 0.285, T, 100), rg(0.74, 0.075, 0.095, T, 96), rg(0.8, 0.055, 0.055, SK, 96)], { seg: 8 });
  }
};
// head (origin = neck top; head centre about y=0.15)
PDEF.head = (m, [kind, hair, skin, plume]) => {
  hair = hair == null ? 18 : hair; const PL = plume | 0; const SK = 12, sm = SKINM[skin | 0] || 100, MT = 14, T = 10, LT = 21, WH = 19, GD = 20, DK = 13, LC = 16;
  const bare = ['great'].indexOf(kind) < 0;
  if (bare) {
    ell(m, 0, 0.15, 0, 0.125, 0.15, 0.112, SK, sm, { n: 6 }); ell(m, 0.035, 0.05, 0, 0.085, 0.075, 0.085, SK, sm * 0.97);
    box(m, 0.128, 0.12, 0, 0.05, 0.065, 0.04, SK, sm * 1.04); box(m, 0.11, 0.185, 0.05, 0.03, 0.02, 0.02, 18, 70); box(m, 0.11, 0.185, -0.05, 0.03, 0.02, 0.02, 18, 70);
    box(m, 0, 0.14, 0.115, 0.04, 0.06, 0.02, SK, sm * 0.95); box(m, 0, 0.14, -0.115, 0.04, 0.06, 0.02, SK, sm * 0.95);
  }
  const hairCap = (rad) => ell(m, -0.035, 0.2, 0, 0.12 * rad, 0.115 * rad, 0.118 * rad, hair, 100);
  switch (kind) {
    case 'bare': hairCap(1.0); ell(m, -0.09, 0.1, 0, 0.07, 0.1, 0.1, hair, 90); break;
    case 'cap': hairCap(0.98); ell(m, -0.01, 0.235, 0, 0.13, 0.085, 0.125, LT, 100); ell(m, -0.09, 0.12, 0, 0.06, 0.09, 0.1, hair, 90); break;
    case 'helm': ell(m, -0.01, 0.215, 0, 0.14, 0.115, 0.13, MT, 112); loft(m, [rg(0.14, 0.148, 0.138, MT, 100), rg(0.17, 0.148, 0.138, MT, 112)], { seg: 8, caps: false }); box(m, 0.145, 0.13, 0, 0.025, 0.12, 0.03, MT, 118); box(m, 0.04, 0.12, 0.125, 0.12, 0.12, 0.02, MT, 100); box(m, 0.04, 0.12, -0.125, 0.12, 0.12, 0.02, MT, 100); box(m, -0.01, 0.34, 0, 0.06, 0.06, 0.26, T, 100); break;
    case 'kettle': ell(m, 0, 0.26, 0, 0.13, 0.095, 0.125, MT, 112); loft(m, [rg(0.2, 0.21, 0.21, MT, 84), rg(0.225, 0.21, 0.21, MT, 96), rg(0.25, 0.14, 0.14, MT, 104)], { seg: 10, caps: false }); ell(m, -0.09, 0.1, 0, 0.06, 0.09, 0.09, hair, 90); break;
    case 'great': loft(m, [rg(-0.02, 0.13, 0.13, MT, 92), rg(0.1, 0.16, 0.15, MT, 108), rg(0.28, 0.165, 0.155, MT, 118), rg(0.36, 0.14, 0.13, MT, 112), rg(0.4, 0.08, 0.07, MT, 104), rg(0.42, 0.001, 0.001, MT, 100)], { seg: 8 }); box(m, 0.162, 0.22, 0, 0.03, 0.035, 0.22, 18, 60); box(m, 0.165, 0.12, 0, 0.03, 0.11, 0.07, 18, 60); box(m, -0.01, 0.46, 0, 0.05, 0.1, 0.05, T, 100); box(m, -0.08, 0.44, 0, 0.2, 0.05, 0.05, T, 100, 0.5); break;
    case 'turban': ell(m, -0.01, 0.255, 0, 0.16, 0.1, 0.16, WH, 100); ell(m, -0.01, 0.33, 0, 0.11, 0.09, 0.11, WH, 106); ell(m, 0.12, 0.26, 0, 0.06, 0.045, 0.07, T, 100); box(m, 0.16, 0.28, 0, 0.02, 0.04, 0.04, GD, 100); break;
    case 'hood': ell(m, -0.05, 0.17, 0, 0.16, 0.19, 0.145, DK, 100); ell(m, -0.14, 0.02, 0, 0.1, 0.12, 0.14, DK, 85); break;
    case 'straw': hairCap(0.95); loft(m, [rg(0.22, 0.3, 0.3, 25, 84), rg(0.24, 0.3, 0.3, 25, 96), rg(0.3, 0.13, 0.13, 25, 100)], { seg: 10, caps: false }); ell(m, 0, 0.31, 0, 0.13, 0.08, 0.13, 25, 100); break;
    case 'feather': ell(m, -0.01, 0.235, 0, 0.14, 0.09, 0.135, DK, 100); box(m, -0.06, 0.34, 0, 0.04, 0.2, 0.05, T, 100, -0.5); box(m, -0.14, 0.45, 0, 0.03, 0.16, 0.04, WH, 100, -0.9); hairCap(0.9); break;
    case 'crown': hairCap(1.0); loft(m, [rg(0.25, 0.135, 0.13, GD, 100), rg(0.31, 0.14, 0.135, GD, 120)], { seg: 8, caps: false }); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; box(m, Math.cos(a) * 0.13, 0.34, Math.sin(a) * 0.13, 0.03, 0.07, 0.03, GD, 130); } break;
    case 'shako': {
      const BK = 28; hairCap(0.9);
      loft(m, [rg(0.2, 0.128, 0.122, BK, 100), rg(0.26, 0.13, 0.125, BK, 106), rg(0.45, 0.135, 0.13, BK, 106), rg(0.5, 0.17, 0.165, BK, 112), rg(0.505, 0.17, 0.165, 21, 100)], { seg: 10 });
      loft(m, [rg(0.26, 0.15, 0.135, GD, 100), rg(0.275, 0.15, 0.135, GD, 120), rg(0.285, 0.13, 0.125, BK, 100)], { seg: 10, caps: false });
      box(m, 0.145, 0.38, 0, 0.012, 0.1, 0.085, GD, 128); ell(m, 0.15, 0.38, 0, 0.012, 0.025, 0.025, 27, 100, { n: 3 });             // brass plate + cockade
      ell(m, 0.15, 0.27, 0, 0.09, 0.012, 0.115, BK, 96, { n: 3 });                                                                    // visor
      if (PL) { loft(m, [rg(0.5, 0.012, 0.012, 19, 100), rg(0.56, 0.02, 0.02, PL, 100)], { seg: 6 }); ell(m, 0.0, 0.66, 0, 0.05, 0.1, 0.05, PL, 108, { n: 4 }); }
      break; }
    case 'bicorn': hairCap(0.95); ell(m, 0.0, 0.265, 0, 0.1, 0.06, 0.21, 28, 100, { n: 4 }); ell(m, 0.01, 0.3, 0, 0.07, 0.05, 0.15, 28, 108, { n: 3 }); box(m, 0.085, 0.3, 0, 0.012, 0.09, 0.2, GD, 110); ell(m, 0.1, 0.28, 0, 0.012, 0.03, 0.03, 27, 100, { n: 3 }); if (PL) ell(m, 0.0, 0.38, 0.1, 0.03, 0.09, 0.03, PL, 100, { n: 3 }); break;
    case 'busby': {
      hairCap(0.9); loft(m, [rg(0.2, 0.125, 0.12, 28, 96), rg(0.3, 0.13, 0.125, 28, 100), rg(0.5, 0.14, 0.135, 28, 100), rg(0.6, 0.12, 0.115, 28, 106), rg(0.605, 0.1, 0.1, 21, 100)], { seg: 10 });
      ell(m, -0.04, 0.6, 0.11, 0.06, 0.09, 0.03, T, 100, { n: 3 }); ell(m, 0.0, 0.7, 0, 0.04, 0.12, 0.04, PL || 19, 108, { n: 4 }); box(m, 0.13, 0.3, 0, 0.015, 0.08, 0.1, GD, 120); break; }
    case 'chelm': {
      hairCap(0.8); ell(m, 0.0, 0.25, 0, 0.14, 0.12, 0.13, 14, 126, { n: 5 }); loft(m, [rg(0.17, 0.15, 0.14, GD, 110), rg(0.2, 0.15, 0.14, GD, 130)], { seg: 10, caps: false }); box(m, 0.16, 0.28, 0, 0.02, 0.1, 0.03, 14, 130); ell(m, 0.1, 0.17, 0, 0.06, 0.025, 0.13, 14, 120, { n: 3 });
      const R = []; for (let i = 0; i <= 7; i++) { const x = 0.1 - i * 0.055, t = i / 7; R.push({ y: x, a: 0.045 + 0.02 * Math.sin(t * 3), b: 0.012, ox: 0.4 - 0.3 * t * t - 0.01, s: 28, m: 100 + 4 * (i % 2) }); } loft(m, R, { axis: 'x', seg: 5 });
      box(m, 0.0, 0.38, 0, 0.2, 0.025, 0.02, GD, 120); break; }
    case 'coif': ell(m, -0.02, 0.17, 0, 0.145, 0.16, 0.13, MT, 100); ell(m, -0.1, 0.05, 0, 0.09, 0.12, 0.13, MT, 96); ell(m, 0.06, 0.24, 0, 0.1, 0.06, 0.12, MT, 108); break;
  }
};
// arms (origin = shoulder, hangs down -y) -------------------------------------------------
PDEF.uarm = (m, [slot]) => loft(m, [rg(0.06, 0.07, 0.07, slot, 105), rg(-0.04, 0.083, 0.083, slot, 108), rg(-0.18, 0.07, 0.07, slot, 98), rg(-0.34, 0.055, 0.055, slot, 92)], { seg: 7 });
PDEF.farm = (m, [slot, hand]) => {
  loft(m, [rg(0.02, 0.055, 0.055, slot, 96), rg(-0.12, 0.05, 0.05, slot, 100), rg(-0.26, 0.04, 0.042, hand === 14 ? 14 : 12, 100), rg(-0.31, 0.043, 0.043, hand, 100)], { seg: 7, caps: false });
  ell(m, 0.0, -0.355, 0, 0.05, 0.055, 0.045, hand, hand === 12 ? 100 : 112); ell(m, 0.025, -0.34, 0.0, 0.03, 0.03, 0.04, hand, hand === 12 ? 104 : 112);
};
// legs --------------------------------------------------------------------------------
PDEF.thigh = (m, [slot]) => loft(m, [rg(0.04, 0.1, 0.1, slot, 100), rg(-0.2, 0.092, 0.092, slot, 96), rg(-0.45, 0.068, 0.068, slot, 90)], { seg: 7 });
PDEF.shin = (m, [slot, boot]) => {
  loft(m, [rg(0.0, 0.066, 0.066, slot, 92), rg(-0.15, 0.058, 0.058, slot, 96), rg(-0.22, 0.056, 0.056, boot, 100), rg(-0.34, 0.06, 0.06, boot, 108), rg(-0.43, 0.05, 0.05, boot, 100)], { seg: 7 });
  ell(m, 0.07, -0.46, 0, 0.14, 0.05, 0.065, boot, 106, { n: 4 }); ell(m, 0.15, -0.465, 0, 0.05, 0.035, 0.055, boot, 100, { n: 3 });
};
// weapons (origin = grip, +x along the weapon, +y = flat side) ---------------------------------
PDEF.w_sword = m => {
  loft(m, [rg(-0.12, 0.02, 0.02, 21, 100), rg(0.06, 0.02, 0.02, 21, 100)], { axis: 'x', seg: 6 }); ell(m, -0.125, 0, 0, 0.032, 0.032, 0.032, 20, 110, { n: 3 });
  box(m, 0.07, 0, 0, 0.03, 0.03, 0.24, 20, 110);
  loft(m, [rg(0.08, 0.013, 0.045, 14, 120), rg(0.55, 0.011, 0.04, 14, 128), rg(0.82, 0.008, 0.026, 14, 130), rg(0.92, 0.002, 0.002, 14, 130)], { axis: 'x', seg: 4 });
};
PDEF.w_axe = m => {
  loft(m, [rg(-0.45, 0.024, 0.024, 15, 90), rg(0.55, 0.026, 0.026, 15, 100)], { axis: 'x', seg: 6 });
  box(m, 0.5, 0, 0.0, 0.13, 0.04, 0.05, 14, 100); box(m, 0.52, 0, 0.12, 0.16, 0.026, 0.2, 14, 126); box(m, 0.55, 0, 0.23, 0.12, 0.022, 0.1, 14, 132); box(m, 0.44, 0, -0.07, 0.1, 0.03, 0.08, 14, 108);
};
PDEF.w_club = m => loft(m, [rg(-0.1, 0.028, 0.028, 15, 90), rg(0.3, 0.036, 0.036, 15, 100), rg(0.5, 0.075, 0.075, 15, 108), rg(0.62, 0.07, 0.07, 15, 100), rg(0.65, 0.01, 0.01, 15, 100)], { axis: 'x', seg: 7 });
PDEF.w_spear = m => {
  loft(m, [rg(-0.95, 0.021, 0.021, 15, 92), rg(1.95, 0.02, 0.02, 15, 104)], { axis: 'x', seg: 6 });
  loft(m, [rg(1.93, 0.032, 0.012, 14, 110), rg(2.0, 0.045, 0.014, 14, 128), rg(2.2, 0.03, 0.01, 14, 132), rg(2.32, 0.002, 0.002, 14, 130)], { axis: 'x', seg: 4 }); box(m, 1.85, -0.07, 0.0, 0.26, 0.1, 0.008, 10, 100);
};
PDEF.w_pike = m => {
  loft(m, [rg(-1.3, 0.022, 0.022, 15, 92), rg(3.1, 0.021, 0.021, 15, 104)], { axis: 'x', seg: 6 });
  loft(m, [rg(3.08, 0.03, 0.012, 14, 110), rg(3.16, 0.04, 0.013, 14, 128), rg(3.42, 0.002, 0.002, 14, 130)], { axis: 'x', seg: 4 }); box(m, 2.9, -0.06, 0, 0.3, 0.12, 0.008, 10, 100);
};
PDEF.w_jav = m => { loft(m, [rg(-0.75, 0.017, 0.017, 15, 92), rg(0.9, 0.016, 0.016, 15, 104)], { axis: 'x', seg: 6 }); loft(m, [rg(0.88, 0.026, 0.01, 14, 120), rg(1.1, 0.002, 0.002, 14, 130)], { axis: 'x', seg: 4 }); };
PDEF.w_staff = m => {
  loft(m, [rg(-1.0, 0.026, 0.026, 15, 90), rg(1.1, 0.03, 0.03, 15, 100)], { axis: 'x', seg: 6 });
  ell(m, 1.17, 0, 0, 0.07, 0.07, 0.07, 20, 120); box(m, 1.28, 0, 0, 0.14, 0.03, 0.03, 20, 120); box(m, 1.3, 0, 0, 0.03, 0.03, 0.14, 20, 120); box(m, 1.24, 0, 0, 0.03, 0.2, 0.03, 20, 120);
};
PDEF.w_tool = m => {
  loft(m, [rg(-0.35, 0.025, 0.025, 15, 92), rg(0.5, 0.027, 0.027, 15, 102)], { axis: 'x', seg: 6 });
  box(m, 0.5, 0, 0.0, 0.06, 0.05, 0.05, 14, 100); box(m, 0.5, 0, 0.14, 0.05, 0.035, 0.3, 14, 118); box(m, 0.56, 0, 0.27, 0.12, 0.03, 0.05, 14, 118);
};
PDEF.w_bow = m => {
  // stave along x (vertical when held); belly curves toward +y (the archer); the tips sit at y=0.17 where the string runs
  const R = []; for (let i = 0; i <= 10; i++) { const u = i / 5 - 1, au = Math.abs(u); R.push({ y: u * 0.62, a: 0.024 - 0.009 * au, b: 0.024 - 0.009 * au, ox: 0.17 * u * u, s: 15, m: 100 + (i % 2) * 8 }); }
  loft(m, R, { axis: 'x', seg: 6 });
  box(m, 0, 0.0, 0, 0.12, 0.05, 0.05, 21, 100); ell(m, 0, -0.03, 0, 0.05, 0.02, 0.03, 21, 90);
};
PDEF.w_xbow = m => {
  loft(m, [rg(-0.34, 0.02, 0.03, 15, 96), rg(-0.15, 0.03, 0.035, 15, 100), rg(0.1, 0.022, 0.03, 15, 100), rg(0.42, 0.016, 0.022, 15, 100)], { axis: 'x', seg: 6 });
  loft(m, [rg(-0.3, 0.02, 0.0, 14, 100), rg(0.28, 0.02, 0.0, 14, 100)], { axis: 'x', seg: 4 });
  const R = []; for (let i = 0; i <= 8; i++) { const u = i / 4 - 1; R.push({ y: u * 0.38, a: 0.018, b: 0.018, ox: 0.4 - 0.1 * u * u, s: 15, m: 104 }); } loft(m, R, { axis: 'z', seg: 5 });
  box(m, 0.32, 0, 0, 0.012, 0.012, 0.76, 19, 100); box(m, -0.02, -0.05, 0, 0.05, 0.1, 0.03, 21, 100);
};
PDEF.w_gun = m => {
  loft(m, [rg(-0.38, 0.03, 0.025, 15, 96), rg(-0.15, 0.038, 0.03, 15, 100), rg(0.12, 0.024, 0.026, 15, 100)], { axis: 'x', seg: 6 });
  loft(m, [rg(0.1, 0.024, 0.024, 14, 110), rg(1.25, 0.02, 0.02, 14, 124), rg(1.3, 0.026, 0.026, 14, 110)], { axis: 'x', seg: 7 }); box(m, 0.08, 0.02, 0, 0.1, 0.05, 0.03, 14, 100); box(m, 0.0, -0.07, 0, 0.1, 0.03, 0.02, 14, 110);
};
PDEF.w_musket = (m, [bay]) => {       // grip at the wrist; butt at -0.5, muzzle at 1.4, optional socket bayonet to 2.0
  loft(m, [rg(-0.52, 0.03, 0.026, 15, 92), rg(-0.4, 0.05, 0.03, 15, 100), rg(-0.15, 0.036, 0.03, 15, 100), rg(0.1, 0.028, 0.028, 15, 100), rg(0.8, 0.024, 0.024, 15, 96)], { axis: 'x', seg: 6 });
  box(m, -0.52, -0.02, 0, 0.03, 0.09, 0.04, 20, 110);
  loft(m, [rg(0.1, 0.022, 0.022, 14, 110), rg(1.35, 0.018, 0.018, 14, 124), rg(1.4, 0.024, 0.024, 14, 110)], { axis: 'x', seg: 7 });
  for (const x of [0.3, 0.7, 1.1]) box(m, x, 0, 0, 0.03, 0.05, 0.05, 20, 110);
  box(m, 0.0, -0.04, 0, 0.12, 0.012, 0.02, 14, 100); box(m, 0.02, 0.03, 0.0, 0.06, 0.05, 0.03, 14, 100);
  if (bay) loft(m, [rg(1.36, 0.03, 0.03, 14, 100), rg(1.45, 0.022, 0.022, 14, 110), rg(1.5, 0.014, 0.014, 14, 126), rg(2.05, 0.008, 0.008, 14, 140), rg(2.1, 0.001, 0.001, 14, 140)], { axis: 'x', seg: 4 });
};
PDEF.w_sabre = (m, [curved]) => {
  loft(m, [rg(-0.1, 0.02, 0.02, 21, 100), rg(0.06, 0.02, 0.02, 21, 100)], { axis: 'x', seg: 6 }); ell(m, -0.115, 0, 0, 0.03, 0.03, 0.03, 20, 110, { n: 3 });
  box(m, 0.07, 0, 0, 0.03, 0.03, 0.22, 20, 112); box(m, 0.07, -0.07, 0, 0.03, 0.14, 0.03, 20, 112);
  const R = []; for (let i = 0; i <= 7; i++) { const t = i / 7, x = 0.08 + t * (curved ? 0.78 : 0.92); R.push({ y: x, a: 0.0105 * (1 - 0.7 * t * t * t), b: 0.04 * (1 - 0.6 * t * t), ox: curved ? -0.16 * t * t : 0, s: 14, m: 126 + 6 * t }); } R.push({ y: curved ? 0.88 : 1.02, a: 0.002, b: 0.002, ox: curved ? -0.17 : 0, s: 14, m: 140 });
  loft(m, R, { axis: 'x', seg: 4 });
};
PDEF.w_rammer = m => { loft(m, [rg(-0.5, 0.022, 0.022, 15, 92), rg(1.25, 0.022, 0.022, 15, 100)], { axis: 'x', seg: 6 }); loft(m, [rg(1.25, 0.07, 0.07, 21, 70), rg(1.5, 0.065, 0.065, 21, 76), rg(1.58, 0.03, 0.03, 21, 70)], { axis: 'x', seg: 8 }); };
// ---- Napoleonic artillery (faces +x; scale 1.25 in the world)
PDEF.gwheel = m => {
  const R = 0.62;
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; box(m, R * Math.cos(a), R * Math.sin(a), 0, 0.36, 0.1, 0.12, 15, 100, a + Math.PI / 2); box(m, (R + 0.045) * Math.cos(a), (R + 0.045) * Math.sin(a), 0, 0.36, 0.03, 0.08, 14, 100, a + Math.PI / 2); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * 3.1416; box(m, 0, 0, 0, 2 * R - 0.08, 0.055, 0.06, 15, 108, a); }
  ell(m, 0, 0, 0, 0.12, 0.12, 0.17, 14, 100, { n: 4 });
};
PDEF.gcar = (m, [v]) => {
  const W = [0.5, 0.58, 0.7, 0.8][v] || 0.58, tl = [1.7, 2.1, 2.4, 1.0][v];
  box(m, 0, 0.62, 0, 0.16, 0.16, 1.36, 14, 100);                                    // axle
  if (v === 3) { box(m, 0.0, 0.5, 0, 1.7, 0.36, 1.0, 15, 96); box(m, 0.0, 0.7, 0, 1.4, 0.08, 0.8, 10, 100); return; }
  for (const z of [-1, 1]) {
    box(m, -tl / 2 + 0.2, 0.52 + 0.12, z * 0.2, tl, 0.14, 0.11, 15, 100, 0.1); box(m, -tl + 0.1, 0.11, z * 0.2, 0.3, 0.1, 0.16, 14, 100);
    box(m, 0.12, 0.95, z * 0.27, 1.0, 0.5, 0.1, 15, 104); box(m, 0.12, 0.95, z * 0.33, 0.62, 0.09, 0.02, 10, 100); box(m, 0.12, 1.22, z * 0.27, 1.06, 0.06, 0.13, 14, 100);
  }
  box(m, -0.7, 0.82, 0, 0.6, 0.3, 0.38, 15, 92); box(m, -0.7, 0.99, 0, 0.64, 0.04, 0.42, 10, 100);                  // ammo box
  box(m, -0.3, 0.56, 0, 0.08, 0.16, 0.4, 14, 100);
};
PDEF.gbar = (m, [v]) => {
  const L = [1.75, 2.1, 2.6, 0][v], r = [0.15, 0.2, 0.26, 0][v]; if (!L) return;
  loft(m, [rg(-0.5, 0.05, 0.05, 14, 44), rg(-0.42, r * 0.8, r * 0.8, 14, 44), rg(-0.3, r * 1.15, r * 1.15, 14, 46), rg(0.4, r * 1.0, r * 1.0, 14, 48), rg(L * 0.8, r * 0.78, r * 0.78, 14, 52), rg(L - 0.18, r * 0.72, r * 0.72, 14, 54), rg(L - 0.1, r * 0.92, r * 0.92, 14, 50), rg(L, r * 0.9, r * 0.9, 14, 44), rg(L + 0.005, 0.001, 0.001, 28, 60)], { axis: 'x', seg: 10, tr: [0, 1.02, 0] });
  for (const x of [0.3, 1.0]) box(m, x, 1.02, 0, 0.07, r * 2.2, r * 2.2, 14, 100);
};
PDEF.gmort = m => {
  box(m, 0, 0.55, 0, 1.5, 0.32, 1.0, 15, 96); box(m, 0.0, 0.74, 0, 1.4, 0.06, 0.9, 10, 100);
  loft(m, [rg(-0.05, 0.16, 0.16, 14, 56), rg(0.3, 0.2, 0.2, 14, 58), rg(0.62, 0.24, 0.24, 14, 60), rg(0.68, 0.27, 0.27, 14, 56), rg(0.7, 0.18, 0.18, 28, 60)], { seg: 10, rz: -0.8, tr: [-0.15, 0.78, 0] });
  for (const z of [-1, 1]) box(m, 0.1, 0.9, z * 0.34, 0.5, 0.5, 0.08, 15, 100);
};
PDEF.w_bomb = m => { ell(m, 0.04, 0, 0, 0.09, 0.09, 0.09, 13, 80); box(m, 0.04, 0.12, 0, 0.012, 0.07, 0.012, 20, 120); };
PDEF.quiver = m => { loft(m, [rg(-0.32, 0.055, 0.05, 21, 90), rg(0.0, 0.065, 0.058, 21, 100), rg(0.3, 0.07, 0.06, 21, 100), rg(0.31, 0.06, 0.05, 13, 60)], { seg: 7 }); for (let i = 0; i < 4; i++) { box(m, (i - 1.5) * 0.025, 0.4, (i % 2) * 0.03 - 0.015, 0.008, 0.18, 0.008, 15, 100); box(m, (i - 1.5) * 0.025, 0.47, (i % 2) * 0.03 - 0.015, 0.03, 0.06, 0.012, 19, 100); } };
PDEF.arrow2 = m => { loft(m, [rg(-0.42, 0.011, 0.011, 15, 100), rg(0.38, 0.011, 0.011, 15, 100)], { axis: 'x', seg: 5 }); loft(m, [rg(0.37, 0.026, 0.008, 14, 120), rg(0.48, 0.002, 0.002, 14, 130)], { axis: 'x', seg: 4 }); for (const z of [-1, 1]) box(m, -0.38, 0, z * 0.025, 0.12, 0.004, 0.035, 19, 100); box(m, -0.38, 0.025, 0, 0.12, 0.035, 0.004, 19, 100); };
PDEF.rod = (m, [slot]) => box(m, 0.5, 0, 0, 1, 1, 1, slot, 100);
PDEF.sack = m => { ell(m, 0, 0, 0, 0.16, 0.14, 0.2, 16, 100); ell(m, 0, 0.1, 0, 0.07, 0.07, 0.09, 16, 90); };
PDEF.shield = (m, [kind]) => {          // local x = up, y = face normal (forward), z = across
  if (kind === 'round') { loft(m, [rg(0.0, 0.34, 0.34, 10, 100), rg(0.04, 0.34, 0.34, 10, 108)], { axis: 'y', seg: 14, caps: true }); loft(m, [rg(0.035, 0.34, 0.34, 14, 100), rg(0.055, 0.31, 0.31, 14, 100), rg(0.06, 0.28, 0.28, 10, 100)], { axis: 'y', seg: 14, caps: false }); ell(m, 0, 0.07, 0, 0.09, 0.05, 0.09, 14, 126); loft(m, [rg(-0.04, 0.02, 0.02, 21, 100), rg(0.0, 0.02, 0.02, 21, 100)], { axis: 'y', seg: 5 }); }
  else {
    const W = [[-0.6, 0.0], [-0.52, 0.12], [-0.34, 0.24], [-0.1, 0.3], [0.2, 0.31], [0.36, 0.29]];
    loft(m, W.map(([x, w]) => ({ y: x, a: 0.03, b: w, s: 10, m: 100 })), { axis: 'x', seg: 8 });
    loft(m, W.map(([x, w]) => ({ y: x, a: 0.034, b: Math.max(0.001, w - 0.045), s: 10, m: 112, ox: 0.01 })), { axis: 'x', seg: 8, caps: false });
    loft(m, W.map(([x, w]) => ({ y: x + 0.0, a: 0.031, b: w, s: 14, m: 104 })).map((r, i) => (i === 0 ? { ...r, b: 0.001 } : r)), { axis: 'x', seg: 8, caps: false, sc: [1, 1, 1.0] }); box(m, 0.0, 0.04, 0, 0.5, 0.04, 0.05, 14, 100); box(m, 0.0, 0.04, 0, 0.05, 0.04, 0.5, 14, 100); ell(m, 0, 0.055, 0, 0.07, 0.04, 0.07, 14, 130);
  }
};
// mounts -----------------------------------------------------------------------------------
const HORSE_SLOT = [[17, 18], [21, 18], [15, 18], [18, 13]];
PDEF.hbody = (m, [v]) => {
  const bs = HORSE_SLOT[v][0], ms = HORSE_SLOT[v][1], T = 10, LT = 21;
  loft(m, [{ y: -0.86, a: 0.2, b: 0.16, s: bs, m: 92, ox: 1.22 }, { y: -0.68, a: 0.34, b: 0.28, s: bs, m: 100, ox: 1.2 }, { y: -0.3, a: 0.41, b: 0.3, s: bs, m: 104, ox: 1.14 }, { y: 0.18, a: 0.43, b: 0.295, s: bs, m: 98, ox: 1.12 }, { y: 0.54, a: 0.41, b: 0.27, s: bs, m: 102, ox: 1.17 }, { y: 0.78, a: 0.3, b: 0.2, s: bs, m: 104, ox: 1.28 }, { y: 0.9, a: 0.23, b: 0.16, s: bs, m: 104, ox: 1.34 }], { axis: 'x', seg: 10 });
  loft(m, [rg(0.0, 0.22, 0.17, bs, 104), rg(0.3, 0.17, 0.13, bs, 106), rg(0.62, 0.13, 0.1, bs, 108)], { seg: 8, rz: -0.72, tr: [0.7, 1.26, 0] });
  const hx = 0.7 + Math.sin(0.72) * 0.6, hy = 1.26 + Math.cos(0.72) * 0.6;
  loft(m, [rg(-0.05, 0.15, 0.14, bs, 108), rg(0.14, 0.15, 0.125, bs, 108), rg(0.3, 0.11, 0.095, bs, 110), rg(0.46, 0.085, 0.082, bs, 104), rg(0.53, 0.08, 0.08, 13, 70)], { axis: 'x', seg: 8, rz: -0.62, tr: [hx - 0.04, hy + 0.02, 0] });
  for (const s of [-1, 1]) { loft(m, [rg(0, 0.035, 0.024, bs, 100), rg(0.14, 0.002, 0.002, bs, 100)], { seg: 5, rz: -0.25, tr: [hx - 0.06, hy + 0.14, s * 0.075] }); box(m, hx + 0.1, hy + 0.0, s * 0.12, 0.03, 0.03, 0.01, 18, 60); }
  for (let i = 0; i < 6; i++) { const t = 0.08 + i * 0.1, px = 0.7 + Math.sin(0.72) * t - 0.12 * Math.cos(0.72) * 1.0, py = 1.26 + Math.cos(0.72) * t + 0.12 * Math.sin(0.72); box(m, px - 0.04, py + 0.04, 0, 0.12, 0.12, 0.06, ms, 100, -0.72 - 0.3); }
  box(m, 0.02, 1.54, 0, 0.78, 0.05, 0.62, T, 100); box(m, 0.0, 1.57, 0, 0.5, 0.07, 0.4, LT, 100); box(m, -0.2, 1.62, 0, 0.1, 0.12, 0.4, LT, 100); box(m, 0.2, 1.62, 0, 0.07, 0.1, 0.1, LT, 100);
  box(m, 0.0, 1.38, 0.3, 0.44, 0.34, 0.03, T, 90); box(m, 0.0, 1.38, -0.3, 0.44, 0.34, 0.03, T, 90);
};
PDEF.htail = (m, [v]) => { const ms = HORSE_SLOT[v][1]; loft(m, [rg(0.0, 0.05, 0.05, ms, 100), rg(-0.3, 0.075, 0.07, ms, 100), rg(-0.65, 0.06, 0.05, ms, 96), rg(-0.95, 0.02, 0.02, ms, 90)], { seg: 6, rz: 0.25 }); };
PDEF.hleg_u = (m, [v]) => { const bs = HORSE_SLOT[v][0]; loft(m, [rg(0.14, 0.14, 0.125, bs, 100), rg(-0.15, 0.115, 0.1, bs, 100), rg(-0.5, 0.068, 0.062, bs, 92)], { seg: 7 }); };
PDEF.hleg_l = (m, [v]) => { const bs = HORSE_SLOT[v][0], ms = HORSE_SLOT[v][1]; loft(m, [rg(0.0, 0.065, 0.062, bs, 96), rg(-0.34, 0.046, 0.05, bs, 90), rg(-0.42, 0.058, 0.06, bs, 94), rg(-0.46, 0.07, 0.072, ms, 90), rg(-0.5, 0.08, 0.082, ms, 80)], { seg: 7 }); };

// ---- bone helpers ------------------------------------------------------------------------------
function ik2(S, H, l1, l2, pole) {
  const d = V3.sub(H, S), dist = V3.len(d), dn = dist > 1e-6 ? V3.mul(d, 1 / dist) : [1, 0, 0];
  const dc = Math.min((l1 + l2) * 0.998, Math.max(Math.abs(l1 - l2) + 0.02, dist));
  const a = (l1 * l1 - l2 * l2 + dc * dc) / (2 * dc), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  let p = V3.sub(pole, V3.mul(dn, V3.dot(pole, dn))); if (V3.len(p) < 1e-5) p = [0, 1, 0]; p = V3.nrm(p);
  return { e: V3.add(V3.add(S, V3.mul(dn, a)), V3.mul(p, h)), h: V3.add(S, V3.mul(dn, dc)) };
}
function limbFrame(out, O, dir, hint) {       // local -y runs along dir, local +x leans toward hint
  const Y = V3.mul(V3.nrm(dir), -1); let X = V3.sub(hint, V3.mul(Y, V3.dot(hint, Y))); if (V3.len(X) < 1e-4) X = V3.crs([0, 0, 1], Y); X = V3.nrm(X); const Z = V3.crs(X, Y);
  out[0] = X[0]; out[1] = X[1]; out[2] = X[2]; out[3] = 0; out[4] = Y[0]; out[5] = Y[1]; out[6] = Y[2]; out[7] = 0; out[8] = Z[0]; out[9] = Z[1]; out[10] = Z[2]; out[11] = 0; out[12] = O[0]; out[13] = O[1]; out[14] = O[2]; out[15] = 1; return out;
}
function axisFrame(out, O, xdir, yhint) {      // local +x along xdir, local +y toward yhint
  const X = V3.nrm(xdir); let Y = V3.sub(yhint, V3.mul(X, V3.dot(yhint, X))); if (V3.len(Y) < 1e-4) Y = V3.crs([0, 0, 1], X); Y = V3.nrm(Y); const Z = V3.crs(X, Y);
  out[0] = X[0]; out[1] = X[1]; out[2] = X[2]; out[3] = 0; out[4] = Y[0]; out[5] = Y[1]; out[6] = Y[2]; out[7] = 0; out[8] = Z[0]; out[9] = Z[1]; out[10] = Z[2]; out[11] = 0; out[12] = O[0]; out[13] = O[1]; out[14] = O[2]; out[15] = 1; return out;
}
const FL = new Float32Array(16), FR = new Float32Array(16);

// ================================================================ poses
const TORSO_KIND = { torso: 'tunic', torso_mail: 'mail', torso_plate: 'plate', torso_robe: 'robe', torso_vill: 'vill', rider_torso: 'tunic', rider_torso_mail: 'mail' };
const SLV = { tunic: 10, vill: 16, mail: 14, plate: 14, robe: 10 };
const swingW = p => p < 0.12 ? 1 - ease(p / 0.12) : p < 0.5 ? 0 : ease((p - 0.5) / 0.5);   // 1 = weapon fully wound up, 0 = strike landed
function armPose(L, C) {
  const w = L.w, { moving, sn, cs, S, atk, T, sp } = C, o = { tw: 0, ln: 0, hx: 0, R: null, Lh: null, shield: null, bow: null, arrow: null, two: null, hideW: false, feet: null, cast: false, sack: false };
  const amp = 0.3 * S / 0.35 * (moving ? 1 : 0), bob = moving ? 0.03 * cs : 0;
  const hangL = { h: [-amp * sn, -0.04, -0.4], pole: [-0.3, -0.3, -0.9] }, hangR = { h: [amp * sn, -0.04, 0.4], pole: [-0.3, -0.3, 0.9] };
  o.Lh = hangL; o.R = { ...hangR, dir: [0.6, -1, 0.1], hint: [0, 0, 1] };
  const guard = (wu) => ({ h: [0.3 + 0.06 * (1 - wu), 0.46, -0.34], pole: [-0.2, -0.5, -0.8] });
  const shieldKind = L.sh === 'armL_round' ? 'round' : L.sh ? 'heater' : null;
  if (L.cls === 'vill') {
    if (C.carry) { o.sack = true; o.R = { h: [0.38, 0.32, 0.2], dir: [1, 0, 0], hint: [0, 1, 0], pole: [-0.3, -0.4, 0.9] }; o.Lh = { h: [0.38, 0.32, -0.2], pole: [-0.3, -0.4, -0.9] }; o.hideW = true; o.ln = 0.08; return o; }
    if (C.work) { const p = (T * 1.5 + C.id * 0.37) % 1, wu = swingW(p); o.R = { h: V3.lerp([0.6, 0.2, 0.22], [-0.05, 1.1, 0.3], wu), dir: V3.nrm(V3.lerp([1, -0.7, 0], [-0.3, 1, 0], wu)), hint: [0, 0, 1], pole: [-0.4, -0.2, 0.9] }; o.Lh = { h: V3.lerp([0.5, 0.35, -0.2], [0.1, 0.95, -0.25], wu), pole: [-0.3, -0.4, -0.9] }; o.tw = mix(0.3, -0.3, wu); o.ln = mix(0.3, 0.0, wu); o.hx = mix(0.1, -0.02, wu); o.two = 0.4; return o; }
    o.R = { h: [0.22, 0.28 + bob, 0.38], dir: [0.7, 0.4, 0.1], hint: [0, 0, 1], pole: [-0.3, -0.4, 0.9] }; return o;
  }
  if (L.cls === 'priest') {
    if (C.casting) { o.Lh = { h: [0.55, 1.15, -0.3], pole: [-0.2, 0.4, -0.9] }; o.R = { h: [0.3, 0.9, 0.34], dir: [0.1, 1, 0], hint: [0, 0, 1], pole: [-0.3, -0.2, 0.9] }; o.ln = -0.08; return o; }
    o.R = { h: [0.18, 0.5 + bob, 0.38], dir: [0.04, 1, 0.02], hint: [0, 0, 1], pole: [-0.3, -0.3, 0.9] }; return o;
  }
  if (w === 'sword' || w === 'axe' || w === 'club') {
    const big = w !== 'sword';
    o.R = { h: [0.28, 0.36 + bob, 0.38], dir: [0.7, 0.62, -0.12], hint: [0, 0, 1], pole: [-0.3, -0.4, 0.9] };
    if (shieldKind) { o.Lh = guard(0); o.shield = shieldKind; }
    if (atk != null) {
      const wu = swingW(atk), ar = Math.sin(Math.PI * wu);
      const rs = big ? { h: [-0.12, 1.2, 0.28], dir: [-0.55, 1, 0.05] } : { h: [-0.02, 1.12, 0.3], dir: [-0.3, 1, 0.1] }, en = big ? { h: [0.62, 0.12, 0.2], dir: [1, -0.6, 0.05] } : { h: [0.64, 0.3, 0.2], dir: [1, -0.3, 0.1] };
      const h = V3.lerp(en.h, rs.h, wu); h[0] += 0.2 * ar; h[1] += 0.1 * ar;
      o.R = { h, dir: V3.nrm(V3.lerp(en.dir, rs.dir, wu)), hint: [0, 0, 1], pole: [-0.3, -0.5, 0.9] };
      o.tw = mix(0.38, -0.34, wu); o.ln = mix(big ? 0.26 : 0.2, -0.05, wu); o.hx = mix(0.14, -0.04, wu); o.feet = 'fight';
      o.Lh = shieldKind ? guard(wu) : { h: [0.25 + 0.2 * (1 - wu), 0.5 + 0.15 * wu, -0.38], pole: [-0.3, -0.3, -0.9] };
    }
    return o;
  }
  if (w === 'spear' || w === 'pike') {
    o.R = { h: [0.2, 0.58 + bob, 0.36], dir: [0.5, 1, 0], hint: [0, 0, 1], pole: [-0.3, -0.4, 0.9] };
    if (!moving && atk == null) o.R.dir = [0.07, 1, 0.04];
    if (shieldKind) { o.Lh = guard(0); o.shield = shieldKind; }
    if (atk != null) {
      const wu = swingW(atk); o.R = { h: V3.lerp([0.46, 0.55, 0.26], [-0.14, 0.62, 0.3], wu), dir: V3.nrm([1, 0.08 + 0.1 * wu, -0.1]), hint: [0, 0, 1], pole: [-0.3, -0.4, 0.9] };
      o.two = 0.8; o.tw = mix(0.3, -0.2, wu); o.ln = mix(0.2, 0.02, wu); o.hx = mix(0.16, -0.05, wu); o.feet = 'fight'; o.shield = null;
    }
    return o;
  }
  if (w === 'jav' || w === 'bomb') {
    o.R = { h: [0.2, 0.5 + bob, 0.36], dir: [0.45, 1, 0], hint: [0, 0, 1], pole: [-0.3, -0.4, 0.9] };
    if (atk != null) {
      const wu = swingW(atk); o.R = { h: V3.lerp([0.55, 0.85, 0.22], [-0.1, 0.98, 0.3], wu), dir: V3.nrm(V3.lerp([1, 0.12, 0], [1, 0.5, 0], wu)), hint: [0, 0, 1], pole: [-0.3, -0.2, 0.9] };
      o.Lh = { h: V3.lerp([0.5, 0.7, -0.3], [0.55, 0.8, -0.28], wu), pole: [-0.3, -0.2, -0.9] }; o.tw = mix(0.35, -0.4, wu); o.ln = mix(0.16, -0.08, wu); o.hx = mix(0.12, -0.05, wu); o.feet = 'fight'; o.hideW = atk > 0.1 && atk < 0.5;
    }
    return o;
  }
  if (w === 'bow') {
    o.Lh = { h: [0.3, 0.32, -0.34], pole: [-0.2, -0.5, -0.9] }; o.bow = { h: null, dir: [0.35, 1, 0], hint: [-1, 0.3, 0] };
    o.R = { h: [amp * sn, -0.04, 0.4], dir: [0.6, -1, 0.1], hint: [0, 0, 1], pole: [-0.3, -0.3, 0.9] };
    if (atk != null) {
      const d = atk < 0.05 ? 1 - ease(atk / 0.05) : atk < 0.3 ? 0 : ease((atk - 0.3) / 0.7), bowH = [0.74, 0.84, -0.12];
      o.Lh = { h: bowH, pole: [0, -0.4, -1] }; o.bow = { h: bowH, dir: [0.02, 1, 0.04], hint: [-1, 0, 0.05], drawn: d };
      const sP = [bowH[0] - 0.17 - 0.58 * d, bowH[1] + 0.0, bowH[2] + 0.04 * d];
      const nockT = seg01(atk, 0.08, 0.3);
      const hand = atk < 0.3 && atk >= 0.05 ? V3.lerp([-0.18, 0.72, 0.3], sP, ease(nockT)) : sP;
      o.R = { h: hand, dir: [1, 0, 0], hint: [0, 1, 0], pole: [-1, 0.25, 0.25 + 0.4 * (1 - d)] }; o.arrow = atk > 0.2 || atk < 0.04 ? { p: sP, d } : null; if (atk < 0.05) o.arrow = null;
      o.tw = -0.5; o.ln = 0.04; o.feet = 'archer'; o.hideR = true;
    }
    return o;
  }
  if (w === 'xbow' || w === 'gun') {
    o.R = { h: [0.22, 0.46 + bob, 0.18], dir: [0.8, 0.5, 0], hint: [0, 1, 0], pole: [-0.3, -0.4, 0.9] }; o.two = 0.45;
    if (atk != null) {
      const kick = atk < 0.08 ? Math.sin(Math.PI * atk / 0.08) : 0, low = seg01(atk, 0.12, 0.3) * (1 - seg01(atk, 0.62, 0.82));
      const aim = { h: [0.3 - 0.05 * kick, 0.76, 0.2], dir: V3.nrm([1, 0.02 + 0.2 * kick, -0.05]) }, ld = { h: [0.24, 0.5, 0.2], dir: V3.nrm([1, -0.7, 0.0]) };
      o.R = { h: V3.lerp(aim.h, ld.h, low), dir: V3.nrm(V3.lerp(aim.dir, ld.dir, low)), hint: [0, 1, 0], pole: [-0.3, -0.4, 0.9] }; o.two = 0.5;
      o.tw = -0.3; o.ln = 0.05 - 0.06 * kick; o.feet = 'archer';
    }
    return o;
  }
  return o;
}
function mixPose(a, b, t) {
  const m = (x, y) => x && y ? V3.lerp(x, y, t) : y;
  const r = { ...b }; r.tw = mix(a.tw, b.tw, t); r.ln = mix(a.ln, b.ln, t); r.hx = mix(a.hx, b.hx, t);
  if (a.R && b.R) r.R = { ...b.R, h: m(a.R.h, b.R.h), dir: V3.nrm(V3.lerp(a.R.dir, b.R.dir, t)) };
  if (a.Lh && b.Lh) r.Lh = { ...b.Lh, h: m(a.Lh.h, b.Lh.h) };
  return r;
}
const HEADV = { shako: 1, bicorn: 1, busby: 1, chelm: 1, bare: 1, cap: 1, helm: 1, kettle: 1, great: 1, turban: 1, hood: 1, straw: 1, feather: 1, crown: 1, coif: 1 };
const rotY = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; };

// ================================================================ human drawing
function drawHuman(owner, L, base, P, sit) {
  const st = teamRGB(owner), id = P.id | 0, hair = HAIR[Math.floor(hash2(id, 21) * 3) % 3], skin = Math.floor(hash2(id, 22) * 2) % 2;
  const kind = L.nap ? 'coat' : (TORSO_KIND[L.torso] || 'tunic'), hk = ((L.head || 'head_helm').replace('head_', '')), HK = HEADV[hk] ? hk : 'helm', slv = L.nap ? (L.coat || 10) : (SLV[kind] || 10);
  const sp = P.sp || 0, ph = P.ph || 0, moving = !sit && sp > 0.12, S = P.S || 0.34, sn = Math.sin(ph), cs = Math.cos(ph), T = P.T || 0, dead = P.dead || 0;
  const atk = P.A && P.A.on && !moving ? cl01(P.A.p) : null;
  const gait = sit ? { sn: 0, cs: 1 } : { sn, cs };
  let pose = armPose(L, { moving: moving, sn: gait.sn, cs: gait.cs, S, atk, T, sp, id, carry: P.carry, work: P.work, casting: P.cast });
  // blend between poses when the mode changes (idle/march/swing) so nothing pops
  const mode = (atk != null ? 'a' : moving ? 'm' : 'i') + (P.work ? 'w' : '') + (P.carry ? 'c' : ''), tr = P.t;
  if (tr) { if (tr.mode !== mode) { tr.mode = mode; tr.bt = 0; tr.from = tr.last; } tr.bt = (tr.bt == null ? 1 : tr.bt) + (P.dt || 0.016); if (tr.from && tr.bt < 0.22 && pose.R) { pose = mixPose(tr.from, pose, ease(tr.bt / 0.22)); } tr.last = pose; }
  if (dead) { pose = { ...pose, bow: pose.bow ? { h: null, dir: [0.3, 1, 0.2], hint: [-1, 0.3, 0] } : undefined, arrow: null, R: { h: [-0.1, 0.62 - 0.2 * dead, 0.75], dir: [0.2, -1, 0.3], hint: [0, 0, 1], pole: [0, -0.3, 1] }, Lh: { h: [0.0, 0.62 - 0.2 * dead, -0.75], pole: [0, -0.3, -1] }, two: null, shield: pose.shield, tw: 0, ln: 0, hx: 0, hideR: false }; }
  // ---- body frame
  let hipY = sit ? 0.95 : 0.93;
  if (moving) { const need = 0.07 + Math.min(0.86, 0.99 * Math.sqrt(Math.max(0.1, 0.81 - (S * sn) * (S * sn)))); hipY = mix(0.93, need, Math.min(1, sp * 1.2)); }
  else if (!sit && pose.feet === 'fight') hipY = 0.9; else if (!sit && pose.feet === 'archer') hipY = 0.91;
  else if (!sit) hipY += Math.sin(T * 1.6 + id) * 0.006;
  let tw = pose.tw, ln = pose.ln, hx = pose.hx;
  if (moving) { tw += 0.11 * sn * Math.min(1, sp * 1.5); ln += 0.05 + 0.2 * (S - 0.24) / 0.3; }
  if (sit) { ln += 0.04; hipY += 0; }
  if (!moving && atk == null) { tw += Math.sin(T * 0.9 + id) * 0.04; }
  const ca = Math.cos(-ln), sa = Math.sin(-ln), ct = Math.cos(tw), stw = Math.sin(tw);
  const rz = v => [v[0] * ca - v[1] * sa, v[0] * sa + v[1] * ca, v[2]];
  const XT = rz([ct, 0, -stw]), YT = rz([0, 1, 0]), ZT = rz([stw, 0, ct]), OT = [hx, hipY, 0];
  const tp = p => [OT[0] + XT[0] * p[0] + YT[0] * p[1] + ZT[0] * p[2], OT[1] + XT[1] * p[0] + YT[1] * p[1] + ZT[1] * p[2], OT[2] + XT[2] * p[0] + YT[2] * p[1] + ZT[2] * p[2]];
  const td = d => [XT[0] * d[0] + YT[0] * d[1] + ZT[0] * d[2], XT[1] * d[0] + YT[1] * d[1] + ZT[1] * d[2], XT[2] * d[0] + YT[2] * d[1] + ZT[2] * d[2]];
  const shC = tp([0, 0.66, 0]), follow = V3.sub(shC, [OT[0], OT[1] + 0.66, 0]);
  const bp = (p, k) => [OT[0] + p[0] + follow[0] * (k == null ? 0.6 : k), OT[1] + p[1] - 0.0 + follow[1] * (k == null ? 0.6 : k) - (hipY - 0.93) * 0 , p[2] + follow[2] * (k == null ? 0.6 : k)];
  const em = (key, Mx) => { const g = gpart(key); if (!g) return; M4.mul(base, Mx, tmpR); addInst(g, tmpR, 0, st[0], st[1], st[2]); };
  const fm = (key, O, xd, yh) => { axisFrame(FL, O, xd, yh); em(key, FL); };
  // torso + head (+ quiver)
  const TMx = FR; TMx.set([XT[0], XT[1], XT[2], 0, YT[0], YT[1], YT[2], 0, ZT[0], ZT[1], ZT[2], 0, OT[0], OT[1], OT[2], 1]); em(L.nap ? 'torso:coat:' + (L.coat || 10) + ':' + (L.pack ? 1 : 0) + ':' + (L.cuir ? 1 : 0) + ':' + (L.braid ? 1 : 0) + ':' + (L.epa ? 1 : 0) : 'torso:' + kind, TMx);
  const hyaw = moving ? 0 : Math.sin(T * 0.55 + id * 1.7) * 0.35 * (atk != null ? 0.2 : 1) + (pose.bow && pose.bow.drawn != null ? 0.5 : 0);
  const hb = tp([0, 0.8, 0]), hX = rotY(XT, hyaw), hZ = rotY(ZT, hyaw);
  FL.set([hX[0], hX[1], hX[2], 0, YT[0], YT[1], YT[2], 0, hZ[0], hZ[1], hZ[2], 0, hb[0], hb[1], hb[2], 1]); em('head:' + HK + ':' + hair + ':' + skin + (L.nap ? ':' + (L.plume | 0) : ''), FL);
  if (pose.bow || L.w === 'bow') { const q = tp([-0.2, 0.42, 0.14]); axisFrame(FL, q, td([1, 0, 0]), td([-0.3, 1, 0.2])); em('quiver', FL); }
  // ---- legs
  const legSlot = L.nap ? (L.legSlot || 19) : L.leg === 'leg_mail' ? 14 : 13, boot = L.nap ? (L.boot || 28) : 21;
  for (const side of [-1, 1]) {
    const hip = [0, hipY, side * 0.13]; let ft;
    if (sit) ft = [0.1, 0.16, side * 0.42];
    else if (dead) ft = [0.25 * side + 0.1, 0.07 + 0.25 * dead, side * (0.15 + 0.2 * dead)];
    else if (moving) { const phi = ph + (side > 0 ? Math.PI : 0); ft = [S * Math.sin(phi), 0.07 + (0.06 + 0.2 * sp) * Math.max(0, Math.cos(phi)), side * 0.14]; }
    else if (pose.feet === 'fight') ft = [side < 0 ? 0.24 : -0.16, 0.07, side * 0.17];
    else if (pose.feet === 'archer') ft = [side < 0 ? 0.05 : -0.05, 0.07, side * 0.22];
    else ft = [0.02 + (side < 0 ? 0.05 : -0.04), 0.07, side * 0.15];
    if (pose.feet === 'fight' && pose.hx) ft[0] += pose.hx * 0.3 * (side < 0 ? 1 : 0.3);
    const ik = ik2(hip, ft, 0.45, 0.43, [1, 0.05, side * 0.15]);
    limbFrame(FL, hip, V3.sub(ik.e, hip), [1, 0, 0]); em('thigh:' + legSlot, FL);
    limbFrame(FL, ik.e, V3.sub(ik.h, ik.e), [1, 0, 0]); em('shin:' + legSlot + ':' + boot, FL);
  }
  // ---- arms
  const sR = tp([0, 0.66, 0.31]), sL = tp([0, 0.66, -0.31]);
  let RH = pose.R ? bp(pose.R.h) : null, LHt = pose.Lh ? bp(pose.Lh.h) : null;
  const rDir = pose.R && pose.R.dir ? td(pose.R.dir) : [1, 0, 0], rHint = pose.R && pose.R.hint ? td(pose.R.hint) : [0, 0, 1];
  if (pose.two != null && RH) LHt = V3.add(RH, V3.add(V3.mul(V3.nrm(rDir), pose.two), [0, -0.03, -0.04]));
  const handSlot = kind === 'plate' ? 14 : L.nap ? 19 : 12, wKey = L.wk ? L.wk : L.w === 'bow' ? 'w_bow' : L.w === 'bomb' ? 'w_bomb' : 'w_' + L.w;
  const armKey = (s, S2) => { const hint = [1, 0, 0]; return [s, S2, hint]; };
  const doArm = (S0, Ht, pole, isR) => {
    const ik = ik2(S0, Ht, 0.34, 0.355, pole);
    limbFrame(FL, S0, V3.sub(ik.e, S0), [1, 0, 0]); em('uarm:' + slv, FL);
    limbFrame(FL, ik.e, V3.sub(ik.h, ik.e), [1, 0, 0]); em('farm:' + slv + ':' + handSlot, FL); return ik.h;
  };
  const dRpole = pose.R && pose.R.pole ? td(pose.R.pole) : [-0.3, -0.3, 0.9], dLpole = pose.Lh && pose.Lh.pole ? td(pose.Lh.pole) : [-0.3, -0.3, -0.9];
  let rHand = null, lHand = null;
  if (L.w === 'bow' && pose.bow && pose.bow.drawn != null) {         // archer: bow in the left hand, string hand at the cheek
    const bh = bp(pose.bow.h, 0.5); lHand = doArm(sL, bh, dLpole, false); rHand = doArm(sR, RH, dRpole, true);
    const bdir = V3.nrm(td(pose.bow.dir)), bhint = td(pose.bow.hint);
    axisFrame(FL, lHand, bdir, bhint); em('w_bow', FL);
    const d = pose.bow.drawn, tipU = V3.add(lHand, V3.mul(bdir, 0.62)), tipD = V3.sub(lHand, V3.mul(bdir, 0.62)), off = V3.mul(V3.nrm(bhint), 0.17 + 0.0);
    const sU = V3.add(tipU, V3.mul(V3.nrm(bhint), 0.17)), sD = V3.add(tipD, V3.mul(V3.nrm(bhint), 0.17)), nock = rHand;
    const rod = (A, B, th, key) => { const dv = V3.sub(B, A), ln2 = V3.len(dv) || 1e-3, X = V3.mul(dv, 1), Y = V3.mul(V3.nrm(V3.crs(dv, [0, 1, 0.01])), th), Z = V3.mul(V3.nrm(V3.crs(dv, Y)), th); FL.set([X[0], X[1], X[2], 0, Y[0], Y[1], Y[2], 0, Z[0], Z[1], Z[2], 0, A[0], A[1], A[2], 1]); em(key, FL); };
    rod(sU, d > 0.02 ? nock : sD, 0.012, 'rod:19'); if (d > 0.02) rod(nock, sD, 0.012, 'rod:19');
    if (pose.arrow) { const ad = V3.nrm(V3.sub(V3.add(lHand, V3.mul(td([1, 0, 0]), 0.15)), nock)); axisFrame(FL, V3.add(nock, V3.mul(ad, 0.42)), ad, [0, 1, 0]); em('arrow2', FL); }
  } else if (L.w === 'bow') {
    lHand = doArm(sL, LHt, dLpole, false); rHand = doArm(sR, RH, dRpole, true);
    const bdir = V3.nrm(td(pose.bow.dir)), bhint = td(pose.bow.hint); axisFrame(FL, lHand, bdir, bhint); em('w_bow', FL);
    const tipU = V3.add(lHand, V3.mul(bdir, 0.62)), tipD = V3.sub(lHand, V3.mul(bdir, 0.62)), hn = V3.nrm(bhint), sU = V3.add(tipU, V3.mul(hn, 0.17)), sD = V3.add(tipD, V3.mul(hn, 0.17));
    const dv = V3.sub(sD, sU), Y = V3.mul(V3.nrm(V3.crs(dv, [0, 0, 1])), 0.012), Z = V3.mul(V3.nrm(V3.crs(dv, Y)), 0.012); FL.set([dv[0], dv[1], dv[2], 0, Y[0], Y[1], Y[2], 0, Z[0], Z[1], Z[2], 0, sU[0], sU[1], sU[2], 1]); em('rod:19', FL);
  } else {
    const rp = RH ? doArm(sR, RH, dRpole, true) : null; lHand = LHt ? doArm(sL, LHt, dLpole, false) : null; rHand = rp;
    if (rp && !pose.hideW && !pose.hideR && (L.w === 'sword' || L.w === 'axe' || L.w === 'club' || L.w === 'spear' || L.w === 'pike' || L.w === 'jav' || L.w === 'staff' || L.w === 'tool' || L.w === 'xbow' || L.w === 'gun' || L.w === 'bomb')) {
      axisFrame(FL, rp, rDir, rHint); em(L.cls === 'vill' ? 'w_tool' : L.cls === 'priest' ? 'w_staff' : wKey, FL);
    }
    if (pose.sack && rp) { fm('sack', V3.add(rp, [0.05 * XT[0], 0.1, 0]), [1, 0, 0], [0, 1, 0]); }
  }
  if (pose.shield && lHand) { const up = V3.nrm(td([0.05, 1, 0])), fw = td([1, 0, -0.15]); axisFrame(FL, V3.add(lHand, V3.add(V3.mul(V3.nrm(fw), 0.13), [0, pose.shield === 'heater' ? 0.1 : 0.04, 0])), up, fw); em('shield:' + pose.shield, FL); }
}

// ================================================================ horse rig
function drawHorse(base, P, st, owner) {
  const id = P.id | 0, v = Math.floor(hash2(id, 31) * 4) % 4, sp = P.sp || 0, ph = P.ph || 0, Sh = P.Sh || 0.4, T = P.T || 0, moving = sp > 0.12;
  const sn = Math.sin(ph), cs = Math.cos(ph);
  const bb = moving ? 0.04 * Math.abs(Math.sin(ph * 1)) * sp : Math.sin(T * 1.4 + id) * 0.004, pitch = moving ? 0.03 * Math.sin(ph * 2) * sp : 0;
  const em = (key, Mx) => { const g = gpart(key); if (!g) return; M4.mul(base, Mx, tmpR); addInst(g, tmpR, 0, st[0], st[1], st[2]); };
  M4.pivz(FL, 0, bb, 0, 0, 1.2, pitch); em('hbody:' + v, FL);
  const sw = Math.sin(T * 2.6 + id) * (0.12 + 0.35 * sp); M4.pivz(FL, -0.84, 1.26 + bb, 0, 0, 0, 0.1 + sw); em('htail:' + v, FL);
  const legs = [[0.52, -1, 1, 0], [0.52, 1, 1, Math.PI], [-0.58, -1, 0, Math.PI], [-0.58, 1, 0, 0]];
  for (const [x, side, front, off] of legs) {
    const root = [x, 1.02 + bb, side * 0.21], phi = ph + off; let ft;
    if (moving) ft = [x + Sh * Math.sin(phi), 0.04 + (0.08 + 0.26 * sp) * Math.max(0, Math.cos(phi)), side * 0.21]; else ft = [x + 0.02, 0.04, side * 0.21];
    if (P.dead) ft = [x + 0.15, 0.04 + 0.5 * P.dead * (front ? 1 : 0.6), side * 0.3];
    const ik = ik2(root, ft, 0.5, 0.5, [front ? 1 : -1, 0.1, 0]);
    limbFrame(FL, root, V3.sub(ik.e, root), [1, 0, 0]); em('hleg_u:' + v, FL);
    limbFrame(FL, ik.e, V3.sub(ik.h, ik.e), [1, 0, 0]); em('hleg_l:' + v, FL);
  }
  return bb;
}

// ================================================================ unit rig entry point (replaces the old drawRig for people and horses)
function drawRig2(owner, L, base, P) {
  const st = teamRGB(owner);
  if (L.cls === 'cav' && L.mount === 'horse') {
    const bb = drawHorse(base, P, st, owner), rs = 0.95;
    M4.trs(riderB, 0.05, 1.58 - 0.95 * rs + bb, 0, 0, rs, rs, rs); M4.mul(base, riderB, riderM);
    drawHuman(owner, L, new Float32Array(riderM), P, true); return true;
  }
  if (L.cls === 'cav' || L.cls === 'cart') return false;       // camels, elephants and carts keep the older rig
  drawHuman(owner, L, base, P, false); return true;
}

function drawRig(owner, L, base, P) {
  if (drawRig2(owner, L, base, P)) return;
  const st = teamRGB(owner), W = P.walk, ph = P.ph, A = P.A, sw = Math.sin(ph) * 0.75 * W, bob = Math.abs(Math.sin(ph)) * 0.07 * W;
  const put = (B, key, tx, ty, tz, px, py, ang) => { const g = PARTS[key]; if (!g) return; M4.pivz(tmpL, tx, ty, tz, px, py, ang); M4.mul(B, tmpL, tmpR); addInst(g, tmpR, 0, st[0], st[1], st[2]); };
  if (L.cls === 'cav' || L.cls === 'cart') {
    const mount = L.cls === 'cart' ? 'horse' : L.mount, bk = mount + '_body', lk = mount + '_leg';
    const lgx = mount === 'ele' ? 0.8 : mount === 'camel' ? 0.5 : 0.52, lz = mount === 'ele' ? 0.5 : 0.2, ly = mount === 'ele' ? 1.45 : mount === 'camel' ? 1.3 : 0.92;
    const gal = Math.sin(ph * (mount === 'ele' ? 0.7 : 1.15)) * (mount === 'ele' ? 0.45 : 0.85) * W, bb = Math.abs(Math.sin(ph * 1.15)) * 0.1 * W;
    put(base, bk, 0, bb, 0, 0, 0, 0);
    put(base, lk, lgx, ly, lz, 0, 0, gal); put(base, lk, lgx, ly, -lz, 0, 0, -gal); put(base, lk, -lgx, ly, lz, 0, 0, -gal); put(base, lk, -lgx, ly, -lz, 0, 0, gal);
    if (L.cls === 'cart') { put(base, 'cart_body', -1.0, 0.3 + bb, 0, 0, 0, 0); for (const [x, z] of [[-1.45, 0.75], [-1.45, -0.75], [-0.45, 0.75], [-0.45, -0.75]]) { put(base, 'wheel', x, 0.5, z, 0, 0, ph * 0.9 * W); } return; }
    const ry = mount === 'ele' ? 2.95 : mount === 'camel' ? 1.8 : 1.58, rs = mount === 'ele' ? 0.85 : 0.95;
    M4.trs(riderB, 0.05, ry - 0.95 * rs + bb, 0, 0, rs, rs, rs); M4.mul(base, riderB, riderM);
    drawHuman(owner, L, new Float32Array(riderM), P, true);
    return;
  }
  if (L.cls === 'priest') {
    put(base, L.torso, 0, bob, 0, 0, 0, 0); put(base, L.head, 0, bob, 0, 0, 0, 0);
    put(base, 'armL', 0, bob, 0, 0, 1.62, P.cast ? 2.4 : -sw * 0.5); put(base, 'armR_staff', 0, bob, 0, 0, 1.62, P.cast ? 2.2 : 0.15 + sw * 0.2); return;
  }
  const leg = L.leg || 'leg';
  put(base, leg, 0, bob, 0.15, 0, 0.95, sw); put(base, leg, 0, bob, -0.15, 0, 0.95, -sw);
  put(base, L.torso, 0, bob, 0, 0, 0, 0); put(base, L.head, 0, bob, 0, 0, 0, 0);
  let aR, aL, tx = 0;
  if (L.w === 'bow') { if (A.on) { aL = 1.45; aR = 1.4; tx = -0.3 * (1 - A.k); } else { aL = 0.5 + sw * 0.4; aR = 0.2 - sw * 0.4; } }
  else if (L.w === 'xbow' || L.w === 'gun') { if (A.on) { aL = 1.25; aR = 1.2; } else { aL = -sw * 0.4; aR = 0.3 + sw * 0.3; } }
  else if (L.w === 'spear' || L.w === 'pike') { if (A.on) { aR = 0.9 + A.k * 0.5; tx = Math.sin(A.k * 3.14) * 0.7; aL = 0.5; } else { aR = 0.3 + sw * 0.35; aL = -sw * 0.4; } }
  else if (L.w === 'jav') { aR = A.on ? A.r : 0.4 + sw * 0.4; aL = A.on ? 0.9 : -sw * 0.4; }
  else { aR = A.on ? A.r : 0.18 + sw * 0.5; aL = A.on ? 0.55 : (L.armL === 'armL_shield' || L.armL === 'armL_round' ? -sw * 0.15 : -sw * 0.45); }
  if (L.cls === 'vill' && P.work) { aR = P.wk; aL = 0.5; }
  if (L.cls === 'vill' && P.carry) { aR = 1.0; aL = 1.0; }
  put(base, L.armL, 0, bob, 0, 0, 1.62, aL); put(base, L.armR, tx, bob, 0, 0, 1.62, aR);
}
const UNIT_K = 1.8;
const RES_COL = { food: '#d94a4a', wood: '#7a5230', gold: '#d6b04a', stone: '#9a9a9a', iron: '#6f777f', coal: '#222' };
let NAPUSE = false;
const ORET = { gold: 1, stone: 1, iron: 1, coal: 1 };
function gatherUnits() {
  const seen = new Set(); NAPUSE = napOn();
  for (const u of units) {
    seen.add(u.id);
    const friendly = isAlly(u.owner);
    if (!reveal && !friendly && fogAt(u.x, u.y) < 2) { const tt0 = trk.get(u.id); if (tt0) { tt0.x = u.x; tt0.y = u.y; tt0.seen = frameN; } continue; }
    const L = look2(u.type, u.owner);
    let t = trk.get(u.id); if (!t) { t = { x: u.x, y: u.y, ph: hash2(u.id | 0, 5) * 6, yaw: -(u.facing || 0), atkT: 0, lastCd: 0 }; trk.set(u.id, t); }
    const dx = u.x - t.x, dy = u.y - t.y, mv = Math.hypot(dx, dy); t.x = u.x; t.y = u.y; t.seen = frameN;
    t.spd = (t.spd || 0) * 0.82 + Math.min(1, mv / Math.max(0.01, dtF) / Math.max(30, u.speed || 80)) * 0.18; if (mv > 0.3) t.spd = Math.max(t.spd, 0.35);
    const F = E3.force && E3.force[u.id]; if (F) { t.spd = F.sp || 0; t.v = F.v || 0; if (F.ph != null) t.ph = F.ph; }
    const sizeK = ((u.radius || 12) / 12) * (L.big || 1); const sc = UNIT_K * (L.cls === 'cav' ? 1.0 * (L.big || 1) : L.cls === 'vill' ? 0.96 : sizeK > 1.35 ? 1.35 : Math.max(0.9, Math.min(1.25, sizeK)));
    t.v = (t.v || 0) * 0.85 + (mv / Math.max(0.004, dtF)) * 0.15;
    const moving = t.spd > 0.12; const Sg = Math.max(0.24, Math.min(0.55, 0.2 + 0.0025 * t.v)), Sh = Math.max(0.35, Math.min(0.7, 0.3 + 0.003 * t.v)); const strideK = L.cls === 'cav' ? Math.PI / (20 * Sh * sc) : Math.PI / (20 * Sg * sc);
    if (moving) t.ph += mv * strideK;
    let want = -(u.facing || 0); if (mv > 0.8 && u.state !== 'attacking') want = -Math.atan2(dy, dx);
    let df = want - t.yaw; df = Math.atan2(Math.sin(df), Math.cos(df)); t.yaw += df * Math.min(1, dtF * 10);
    const gx = u.x * SC, gz = u.y * SC, gy = gY(u.x, u.y);
    t.lastPose = { x: u.x, y: u.y, yaw: t.yaw, type: u.type, owner: u.owner, ph: t.ph, hp: u.hp, maxHp: u.maxHp, id: u.id, sc: sc };
    if (!inView(gx, gy + 1.5, gz, 4)) continue;
    if (u.state === 'gathering' && ORET[u.gatherType]) {       // miners walk into the pile / mine and are out of sight while they work
      const rs = resourcesList.find(q => q.id === u.targetEntityId) || null, px = (rs ? rs.x : u.x) * SC, pz = (rs ? rs.y : u.y) * SC, py = gY(rs ? rs.x : u.x, rs ? rs.y : u.y);
      t.mineT = (t.mineT || 0) - dtF; if (t.mineT <= 0) { t.mineT = 0.55 + Math.random() * 0.35; if (!fxCap()) { fxEmit(4, px + rr(-0.5, 0.5), py + 0.35, pz + rr(-0.5, 0.5), rr(-0.4, 0.4), rr(0.3, 0.8), rr(-0.4, 0.4), rr(0.9, 1.5), 0.3, rr(0.9, 1.5), 0, 0.35, u.gatherType === 'coal' ? [0.25, 0.25, 0.27] : DUST, -0.02, 2); if (Math.random() < 0.5) fxEmit(5, px + rr(-0.4, 0.4), py + 0.6, pz + rr(-0.4, 0.4), rr(-1.2, 1.2), rr(1.4, 2.6), rr(-1.2, 1.2), rr(0.4, 0.8), 0.14, 0.05, 0, 1, u.gatherType === 'gold' ? [1, 0.85, 0.3] : [1, 0.95, 0.8], 7, 0.2); } }
      continue;
    }
    // attack animation from the game's own cooldown
    const attacking = u.state === 'attacking' && u.attackCooldown !== undefined;
    const per = Math.max(0.6, (u.rof ? 1 / u.rof : 1.3)); let k = 0, on = false, r = 0.2, pp = 0;
    if (attacking) { const cd = Math.max(0, u.attackCooldown || 0); if (cd > (t.lastCd || 0) + 0.01) t.cdMax = cd; const cm = Math.max(0.4, t.cdMax || cd || 1); pp = 1 - Math.min(1, cd / cm); const ph0 = 1 - Math.min(1, cd / per); if (cd !== t.lastCd && cd > t.lastCd) t.atkT = 0; t.lastCd = cd; t.atkT += dtF; on = true; k = Math.min(1, ph0 / 0.55); r = k < 0.35 ? 0.4 + (2.7 - 0.4) * (k / 0.35) : 2.7 - (2.7 - 0.45) * ((k - 0.35) / 0.65); if (L.w === 'bow' || L.w === 'xbow' || L.w === 'gun') { r = 1.2; } }
    else t.lastCd = u.attackCooldown || 0;
    if (F) { on = F.atk != null; pp = F.atk || 0; k = Math.min(1, pp / 0.55); }
    if (NAPUSE && (L.nap || (L.kind && L.kind.indexOf('gun_') === 0) || napMedOK(L))) {
      if (L.nap || L.kind) napUnit(u, t, L, gx, gy, gz, moving, on, pp, mv); else medUnit(u, t, L, gx, gy, gz, moving, on, pp, mv);
      if (u.hp < u.maxHp * 0.99 && u.hp > 0) hpBars.push([gx, gy + (L.cls === 'cav' ? 3.6 : 2.5) * sc, gz, u.hp / u.maxHp, friendly ? '#4ade80' : '#f87171']);
      continue;
    }
    if (L.cls === 'ship' || L.cls === 'siege') { gatherVehicle(u, t, L, gx, gy, gz, on, k); continue; }
    M4.trs(tmpM, gx, gy, gz, t.yaw, sc, sc, sc);
    const base = new Float32Array(tmpM);
    const work = u.state === 'gathering' || u.state === 'building' || u.state === 'hunting' || u.state === 'fishing24';
    const wk = work ? 1.3 + Math.sin(T * 6 + (u.id | 0)) * 0.9 : 0.3;
    drawRig(u.owner, L, base, { walk: moving ? 1 : 0, ph: t.ph, sp: t.spd, S: Sg, Sh, T, id: u.id, dt: dtF, t, A: { on, k, r, tx: 0, p: pp }, work, wk, carry: (u.carryAmount > 0 && u.state !== 'gathering' && !!u.carryType), cast: u.state === 'converting' });
    if (u.hp < u.maxHp * 0.99 && u.hp > 0) hpBars.push([gx, gy + (L.cls === 'cav' ? 3.6 : 2.5) * sc, gz, u.hp / u.maxHp, friendly ? '#4ade80' : '#f87171']);
  }
  // deaths: anything we were tracking that vanished from the game's list falls over and fades
  for (const [id, t] of trk) { if (typeof id === 'number' && !seen.has(id) && t.seen === frameN - 1 && t.lastPose && t.lastPose.hp > 0 && corpses.length < 120) { corpses.push({ p: t.lastPose, t: 0, dir: hash2(id, 3) > 0.5 ? 1 : -1 }); } }
  for (const [id, t] of trk) if (t.seen < frameN - 60) trk.delete(id);
  for (let i = corpses.length - 1; i >= 0; i--) {
    const c = corpses[i]; if (c.hold || E3.holdCorpses) c.t = Math.min(c.t + dtF, 6); else c.t += dtF; if (c.t > 14) { corpses.splice(i, 1); continue; }
    const p = c.p, L = look2(p.type, p.owner); if (L.cls === 'ship' || L.cls === 'siege') { if (c.t > 3) { corpses.splice(i, 1); } continue; }
    const fall = Math.min(1, c.t / 0.55), ease = fall * fall * (3 - 2 * fall), sink = c.t > 9 ? (c.t - 9) * 0.35 : 0;
    const gx = p.x * SC, gz = p.y * SC, gy = gY(p.x, p.y) - sink; if (!inView(gx, gy + 1, gz, 4)) continue;
    if (NAPUSE && (L.nap || (L.kind && L.kind.indexOf('gun_') === 0) || napMedOK(L))) { if (L.nap) napDead(p, L, gx, gy, gz); else if (!L.kind) medDead(p, L, gx, gy, gz); continue; }
    const base = new Float32Array(16); const psc = p.sc || 1.3; M4.trs(tmpM, gx, gy + 0.1 * ease, gz, p.yaw, psc, psc, psc);
    const c1 = Math.cos(-1.45 * ease), s1 = Math.sin(-1.45 * ease); const rot = new Float32Array(16); rot[0] = c1; rot[1] = s1; rot[4] = -s1; rot[5] = c1; rot[10] = 1; rot[15] = 1; M4.mul(tmpM, rot, base);
    drawRig(p.owner, L, base, { walk: 0, ph: p.ph || 0, sp: 0, S: 0.3, Sh: 0.4, T, id: p.id, dt: dtF, t: null, dead: ease, A: { on: false, k: 0, r: 0, tx: 0, p: 0 }, work: false, wk: 0, carry: false, cast: false });
  }
}
const GUNCREW = {};
function gatherGun(u, t, L, gx, gy, gz, on, k) {
  const st = teamRGB(u.owner), v = L.kind === 'gun_s' ? 0 : L.kind === 'gun_m' ? 1 : L.kind === 'gun_h' ? 2 : 3, g = 1.25, moving = t.spd > 0.12;
  M4.trs(tmpB, gx, gy, gz, t.yaw, g, g, g); const base = new Float32Array(tmpB);
  const add = (key, M) => { const gg = gpart(key); if (gg) addInst(gg, M, 0, st[0], st[1], st[2]); };
  const rec = on ? Math.sin(Math.min(1, k * 1.6) * 3.14) * 0.32 : 0;
  if (v < 3) {
    add('gcar:' + v, base);
    for (const z of [-1, 1]) { M4.pivz(tmpL, 0, 0.62, z * 0.7, 0, 0, -t.ph * 1.1); M4.mul(base, tmpL, tmpR); add('gwheel', new Float32Array(tmpR)); }
    M4.pivz(tmpL, -rec, 0, 0, 0, 0, 0); M4.mul(base, tmpL, tmpR); add('gbar:' + v, new Float32Array(tmpR));
  } else { M4.pivz(tmpL, -rec * 0.2, 0, 0, 0, 0, 0); M4.mul(base, tmpL, tmpR); add('gmort', new Float32Array(tmpR)); }
  // the crew walks beside the gun and rams while it fires
  const pos = v === 0 ? [[-1.5, 0.0]] : v === 3 ? [[-1.2, 0.95], [-1.2, -0.95]] : v === 1 ? [[-0.9, 1.05], [-2.0, -0.7]] : [[-0.9, 1.1], [-0.9, -1.1], [-2.3, 0.0]];
  let CL = GUNCREW[u.owner + '|' + isVic()]; if (!CL) { CL = GUNCREW[u.owner + '|' + isVic()] = Object.assign({}, look2('militia', u.owner), { w: 'spear', wk: 'w_rammer', pack: 0, sh: null, cls: 'inf' }); }
  const ct = t.crew || (t.crew = []); const sp = t.spd || 0;
  for (let i = 0; i < pos.length; i++) {
    const [lx, lz] = pos[i]; M4.trs(tmpL, lx, 0, lz, 0, 1, 1, 1); M4.mul(base, tmpL, tmpR); const cb = new Float32Array(tmpR);
    const tt = ct[i] || (ct[i] = {});
    drawRig(u.owner, CL, cb, { walk: moving ? 1 : 0, ph: t.ph + i * 0.7, sp, S: 0.3, Sh: 0.4, T, id: ((u.id | 0) * 7 + i) | 0, dt: dtF, t: tt, A: { on: on && i === 0, k, r: 0.2, tx: 0, p: on ? Math.min(1, k) : 0 }, work: false, wk: 0, carry: false, cast: false });
  }
  if (u.hp < u.maxHp * 0.99 && u.hp > 0) hpBars.push([gx, gy + 3, gz, u.hp / u.maxHp, isAlly(u.owner) ? '#4ade80' : '#f87171']);
}
function gatherVehicle(u, t, L, gx, gy, gz, on, k) {
  const st = teamRGB(u.owner), tr = st[0], tg = st[1], tb = st[2];
  const addP = (key, M) => { const g = PARTS[key]; if (g) addInst(g, M, 0, tr, tg, tb); };
  if (L.cls === 'ship') {
    const bob = Math.sin(T * 1.6 + (u.id | 0)) * 0.1, sc = L.kind === 'fishing' ? 0.75 : L.kind === 'war' || L.kind === 'cannon' || L.kind === 'fire' ? 1.1 : 1.0, wy = T3.waterY + 0.05 + bob;
    M4.trs(tmpB, gx, wy, gz, t.yaw, sc, sc, sc); const base = new Float32Array(tmpB);
    addP('hull', base); const m2 = new Float32Array(16); M4.mul(base, M4.pivz(tmpL, 0, 0, 0, 0, 0, 0), m2); addP('mast', m2); if (L.kind === 'war' || L.kind === 'fire') addP('oars', base);
    return;
  }
  if (L.kind && L.kind.indexOf('gun_') === 0) { gatherGun(u, t, L, gx, gy, gz, on, k); return; }
  // siege
  const sc = 1.0; M4.trs(tmpB, gx, gy, gz, t.yaw, sc, sc, sc); const base = new Float32Array(tmpB);
  addP('siege_base', base);
  for (const [x, z] of [[0.9, 0.85], [0.9, -0.85], [-0.9, 0.85], [-0.9, -0.85]]) { M4.pivz(tmpL, x, 0.5, z, 0, 0, T * 0 + t.ph * 1.3); M4.mul(base, tmpL, tmpR); addP('wheel', new Float32Array(tmpR)); }
  const top = { ram: 'ram_top', cata: 'cata_top', treb: 'treb_top', cannon: 'cannon_top', ballista: 'ballista_top' }[L.kind] || 'cata_top';
  let ox = 0; if (L.kind === 'ram' && on) ox = Math.sin(k * 3.14) * 0.9;
  M4.pivz(tmpL, ox, 0, 0, 0, 0, 0); M4.mul(base, tmpL, tmpR); addP(top, new Float32Array(tmpR));
  if (L.kind === 'cata' || L.kind === 'treb') { const ang = on ? -0.6 + k * 2.6 : -0.45; const ay = L.kind === 'treb' ? 3.0 : 1.75; M4.pivz(tmpL, 0, ay, 0, 0, 0, ang); const tmp2 = new Float32Array(16); M4.mul(base, tmpL, tmp2); addP(L.kind === 'treb' ? 'treb_arm' : 'cata_arm', tmp2); }
  if (u.hp < u.maxHp * 0.99 && u.hp > 0) hpBars.push([gx, gy + 3, gz, u.hp / u.maxHp, isAlly(u.owner) ? '#4ade80' : '#f87171']);
}
function gatherProjectiles() {
  for (const p of projectiles) {
    if (!reveal && fogAt(p.x, p.y) < 2) continue;
    if (p._sx === undefined) { p._sx = p.x; p._sy = p.y; p._d = Math.max(30, Math.hypot(p.tx - p.x, p.ty - p.y)); }
    const dist = Math.hypot(p.tx - p.x, p.ty - p.y), prog = Math.max(0, Math.min(1, 1 - dist / p._d)), arc = Math.min(6, p._d * SC * 0.22) * (p.kind === 'cannon' ? 0.3 : 1);
    const gx = p.x * SC, gz = p.y * SC, gy = gY(p.x, p.y) + 1.5 + arc * 4 * prog * (1 - prog);
    const slope = arc * 4 * (1 - 2 * prog) / Math.max(1, p._d * SC); const yaw = -Math.atan2(p.ty - p._sy, p.tx - p._sx);
    const big = p.kind === 'cannon' || p.kind === 'stone' || p.kind === 'rocket' || p.splash > 0;
    const bullet = p.kind === 'shot' && !(p.splash > 0); const g = PARTS[bullet ? 'ball' : big ? (p.kind === 'cannon' ? 'ball' : 'rock') : 'arrow']; if (!g) continue;
    if (!inView(gx, gy, gz, 3)) continue;
    if (bullet) { const bs = 0.16; M4.trs(tmpM, gx, gy - arc * 3 * prog * (1 - prog), gz, yaw, bs, bs, bs); addInst(g, tmpM, 0, -0.3, -0.3, -0.3); continue; }
    M4.trs(tmpM, gx, gy, gz, yaw, big ? 1 : 1.0, 1, 1);
    if (!big) { const c = Math.cos(Math.atan(slope)), s = Math.sin(Math.atan(slope)); const rot = new Float32Array(16); rot[0] = c; rot[1] = s; rot[4] = -s; rot[5] = c; rot[10] = 1; rot[15] = 1; M4.mul(tmpM, rot, tmpB); addInst(g, tmpB, 0, 0, 0, 0); } else addInst(g, tmpM, 0, 0, 0, 0);
  }
}
let hpBars = [];
// ---------------------------------------------------------------- frame
function resize() {
  const par = cv.parentElement, w = par.clientWidth, h = par.clientHeight, d = Math.min(window.devicePixelRatio || 1, { low: 0.75, medium: 1.0, high: 1.5, ultra: 2.0 }[QUAL.name] || 1.5) * (QUAL.name === 'low' ? 1 : 1);
  const W = Math.max(2, Math.floor(w * d)), Hh = Math.max(2, Math.floor(h * d)); if (cv.width !== W || cv.height !== Hh) { cv.width = W; cv.height = Hh; ov.width = Math.max(2, w); ov.height = Math.max(2, h); }
}
function applyBiome() {
  const nm = LOOK.name, B = BIOMES[nm] || BIOMES.normal; LOOK.B = B;
}
function render3D(tms) {
  if (!ready) return;
  const now = (tms || performance.now()) / 1000; dtF = Math.min(0.06, Math.max(0.001, now - lastT)); lastT = now; T = now; frameN++;
  if (typeof mapGrid !== 'undefined' && (T3.grid !== mapGrid || T3.cols !== MAP_COLS || T3.rows !== MAP_ROWS)) { terrainBuild(); }
  resize(); inputTick();
  const B = LOOK.B || BIOMES.normal, W = cv.width, H = cv.height;
  // camera
  const ex = cam.tx + cam.D * Math.sin(cam.pol) * Math.sin(cam.az), ey = gY(cam.tx / SC, cam.tz / SC) + cam.D * Math.cos(cam.pol), ez = cam.tz + cam.D * Math.sin(cam.pol) * Math.cos(cam.az);
  const ty0 = gY(cam.tx / SC, cam.tz / SC) + (cam.dy || 0); camPos = [ex, ey + (cam.dy || 0), ez];
  const proj = M4.persp(cam.fov, W / H, Math.max(1, cam.D * 0.04), 900), view = M4.look(camPos, [cam.tx, ty0, cam.tz], [0, 1, 0]); vpM = M4.mul(proj, view);
  // sun / shadow matrix
  const sd = [-0.52, 0.66, 0.47], sl = Math.hypot(...sd), SD = sd.map(v => v / sl);
  const R = Math.max(30, Math.min(150, cam.D * 0.78 + 14)); const tx = cam.tx, tz = cam.tz;
  const lv = M4.look([tx + SD[0] * 200, ty0 + SD[1] * 200, tz + SD[2] * 200], [tx, ty0, tz], [0, 1, 0]);
  const lp = M4.ortho(-R, R, -R, R, 20, 420); const lvp = M4.mul(lp, lv);
  // snap the shadow frustum to texels so it does not swim when the camera moves
  const tsz = 2 * R / SH; const o = [lvp[12], lvp[13]]; lvp[12] = Math.round(lvp[12] * SH / 2) / (SH / 2); lvp[13] = Math.round(lvp[13] * SH / 2) / (SH / 2);
  // gather
  for (const b of batches.keys()) b.cnt = 0; batches.clear(); hpBars = [];
  NAPCAM = camPos; NAP.begin(); NAP.prep(7);
  if (T3.fogData && frameN % 6 === 1) fogUpdate();
  updGhost(); gatherBuildings(); ghostInst(); gatherResources(); gatherClutter(); gatherAnimals(); gatherUnits(); gatherProjectiles(); NAP.upload(); try { fxUpdate(dtF); } catch (e) { if (!FX.err) { FX.err = 1; console.error('fx', e); } }
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  // ---- shadow pass
  gl.bindFramebuffer(gl.FRAMEBUFFER, shFBO); gl.viewport(0, 0, SH, SH); gl.clear(gl.DEPTH_BUFFER_BIT); gl.colorMask(false, false, false, false);
  gl.useProgram(progS); gl.uniformMatrix4fv(progS.u.uLVP, false, lvp); gl.disable(gl.CULL_FACE); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
  for (const g of batches.keys()) { if (!g.cnt) continue; upload(g); if (g.noShadow) continue; gl.uniform1f(progS.u.uQ, g.q); gl.bindVertexArray(g.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, g.n, g.cnt); }
  NAP.drawShadow(lvp, T, UNIT_K);
  gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  // ---- main pass
  gl.viewport(0, 0, W, H); const sk = hex3(B.fog); gl.clearColor(sk[0] * 0.8, sk[1] * 0.85, sk[2] * 0.95, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const uni = (p) => {
    const u = p.u; if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, vpM); if (u.uLVP) gl.uniformMatrix4fv(u.uLVP, false, lvp);
    if (u.uSunDir) gl.uniform3fv(u.uSunDir, SD); if (u.uSunCol) gl.uniform3fv(u.uSunCol, B.sun); if (u.uSkyCol) gl.uniform3fv(u.uSkyCol, lin(hex3('#bcd4f0')).map((v, i) => v * [0.95, 1, 1.1][i]));
    if (u.uGndCol) gl.uniform3fv(u.uGndCol, lin(hex3('#78804e'))); if (u.uFogCol) gl.uniform3fv(u.uFogCol, hex3(B.fog)); if (u.uCamPos) gl.uniform3fv(u.uCamPos, camPos);
    if (u.uFogN) gl.uniform1f(u.uFogN, 110 + cam.D * 1.2); if (u.uFogF) gl.uniform1f(u.uFogF, 360 + cam.D * 2.5); if (u.uExp) gl.uniform1f(u.uExp, B.exp * 0.98); if (u.uAmb) gl.uniform1f(u.uAmb, 0.78); if (u.uSunI) gl.uniform1f(u.uSunI, 2.6);
    if (u.uTexel) gl.uniform1f(u.uTexel, 1 / SH); if (u.uSh) gl.uniform1i(u.uSh, 5); if (u.uTime) gl.uniform1f(u.uTime, T);
  };
  gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, shTex);
  // terrain
  gl.useProgram(progT); uni(progT);   gl.uniform3fv(progT.u.uG1, hex3(B.g1)); gl.uniform3fv(progT.u.uG2, hex3(B.g2)); gl.uniform3fv(progT.u.uDirt, hex3(B.dirt)); gl.uniform3fv(progT.u.uSand, hex3(B.sand)); gl.uniform3fv(progT.u.uRock, hex3(B.rock));
  gl.uniform2f(progT.u.uMapSize, MAP_WIDTH * SC, MAP_HEIGHT * SC); gl.uniform1f(progT.u.uReveal, reveal ? 1 : 0);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T3.fogTex); gl.uniform1i(progT.u.uFog, 0);
  dirtMaskUpdate(); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, T3.dirtTex); gl.uniform1i(progT.u.uDirtM, 6); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, T3.patchTex); gl.uniform1i(progT.u.uPatch, 7); gl.activeTexture(gl.TEXTURE0);
  gl.bindVertexArray(T3.vao); gl.drawElements(gl.TRIANGLES, T3.n, gl.UNSIGNED_INT, 0);
  // instanced models
  gl.useProgram(progI); uni(progI); gl.uniform3fv(progI.u.uFam, famArr); gl.uniform3fv(progI.u.uFix, FIXA); gl.uniform3fv(progI.u.uFol, B.fol);
  for (const g of batches.keys()) { if (!g.cnt) continue; gl.uniform1f(progI.u.uQ, g.q); gl.bindVertexArray(g.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, g.n, g.cnt); }
  NAP.drawMain({ vp: vpM, lvp, e: camPos, sd: SD, fog: hex3(B.fog), sunC: B.sun.map(v => v * 2.6), sky: lin(hex3('#bcd4f0')).map((v, i) => v * 0.85 * [0.95, 1, 1.1][i]), gnd: lin(hex3('#78804e')).map(v => v * 0.8), K: UNIT_K, texel: 1 / SH, fogN: 110 + cam.D * 1.2, fogF: 360 + cam.D * 2.5, exp: B.exp * 0.98, shTex }, T);
  // water
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  gl.useProgram(progW); const u = progW.u; gl.uniformMatrix4fv(u.uVP, false, vpM); gl.uniform1f(u.uTime, T); gl.uniform3fv(u.uWater, hex3(B.water)); gl.uniform3fv(u.uFogCol, hex3(B.fog)); gl.uniform3fv(u.uCamPos, camPos); gl.uniform3fv(u.uSunDir, SD);
  gl.uniform1f(u.uFogN, 110 + cam.D * 1.2); gl.uniform1f(u.uFogF, 360 + cam.D * 2.5); gl.uniform1f(u.uExp, B.exp * 0.98); gl.uniform2f(u.uMapSize, MAP_WIDTH * SC, MAP_HEIGHT * SC); gl.uniform1f(u.uReveal, reveal ? 1 : 0);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T3.fogTex); gl.uniform1i(u.uFog, 0);
  gl.bindVertexArray(T3.wvao); gl.drawElements(gl.TRIANGLES, T3.wn, gl.UNSIGNED_INT, 0); gl.bindVertexArray(T3.svao); gl.drawArrays(gl.TRIANGLES, 0, T3.sn);
  gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null);
  try { fxDraw(view, SD, B); } catch (e) { if (!FX.err2) { FX.err2 = 1; console.error('fxDraw', e); } }
  drawOverlay(W, H);
  E3.bi = [...batches.keys()].filter(g => /^cl_/.test(g.key)).map(g => g.key + ':' + g.cnt + ':' + g.n);
  E3.stats = { calls: batches.size, inst: [...batches.keys()].reduce((a, g) => a + g.cnt, 0), tris: [...batches.keys()].reduce((a, g) => a + g.cnt * g.n / 3, 0) | 0 };
}

// ================================================================ ICONS FROM THE 3D MODELS
// Renders one model into a small offscreen picture (used for build-menu / queue icons).
const ICO = { fbo: null, tex: null, rb: null, S: 256, c2: null, cache: {} };
function iconCanvas(kind, key, opt) {
  opt = opt || {}; if (!gl || !window.M3D || !batches) return null;
  const ck = kind + '|' + key + '|' + (opt.civ || '') + '|' + (opt.tint || '') + '|' + (kind === 'unit' ? eraOfT(key, 'player') : ''); if (ICO.cache[ck]) return ICO.cache[ck];
  let g = null;
  if (kind === 'bld' && isVic() && (key === 'barracks' || key === 'barracks18')) g = geo(barKey(key, (factions.player || {}).civ));
  else if (kind === 'bld') { g = (key === 'mining_camp' && geo('bm_mine')) || (isVic() && geo('bv_' + key)) || geo('b_' + key) || geo(key === 'town_center' ? 'b_town_center_a2' : 'b_' + key); }
  else if (kind === 'model') g = geo(key);
  if (!g && kind !== 'unit') return null;
  const S = ICO.S;
  if (!ICO.fbo) {
    ICO.fbo = gl.createFramebuffer(); ICO.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, ICO.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    ICO.rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, ICO.rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, S, S);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ICO.fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ICO.tex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, ICO.rb);
    ICO.c2 = document.createElement('canvas'); ICO.c2.width = ICO.c2.height = S;
  }
  if (kind === 'unit') { const r = iconUnit(key, opt, ck); if (r) ICO.cache[ck] = r; return r; }
  const B = BIOMES.normal, az = opt.az !== undefined ? opt.az : 0.62, pit = opt.pitch || 0.62, fp = g.fp || 8, h = g.h || 6;
  const R = (opt.zoom || 1) * Math.max(fp * 0.78, h * 0.62 + fp * 0.25), ctr = [0, h * 0.38, 0], dir = [Math.sin(az) * Math.cos(pit), Math.sin(pit), Math.cos(az) * Math.cos(pit)];
  const eye = [ctr[0] + dir[0] * 80, ctr[1] + dir[1] * 80, ctr[2] + dir[2] * 80];
  const vp = M4.mul(M4.ortho(-R, R, -R * 0.92, R * 1.08, 1, 200), M4.look(eye, ctr, [0, 1, 0]));
  const lvp = new Float32Array(16); lvp[0] = lvp[5] = lvp[10] = lvp[15] = 1; lvp[12] = 100;      // shadow lookup lands outside the map = fully lit
  const M = new Float32Array(16); M4.trs(M, 0, 0, 0, 0, 1, 1, 1);
  const saved = { cnt: g.cnt, data: g.data, cap: g.cap };
  g.data = new Float32Array(20); g.cap = 1; g.cnt = 1; g.data.set(M, 0); const t = hex3(opt.tint || '#3b82f6');
  g.data[16] = famOf('player'); g.data[17] = t[0]; g.data[18] = t[1]; g.data[19] = t[2];
  gl.bindFramebuffer(gl.FRAMEBUFFER, ICO.fbo); gl.viewport(0, 0, S, S); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.colorMask(true, true, true, true);
  gl.useProgram(progI); const u = progI.u; const sd = [-0.46, 0.70, 0.55], sl = Math.hypot(...sd), SD = sd.map(v => v / sl);
  gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniformMatrix4fv(u.uLVP, false, lvp); gl.uniform3fv(u.uSunDir, SD); gl.uniform3fv(u.uSunCol, B.sun);
  gl.uniform3fv(u.uSkyCol, lin(hex3('#bcd4f0')).map((v, i) => v * [0.95, 1, 1.1][i])); gl.uniform3fv(u.uGndCol, lin(hex3('#78804e'))); gl.uniform3fv(u.uFogCol, hex3(B.fog)); gl.uniform3fv(u.uCamPos, eye);
  gl.uniform1f(u.uFogN, 1e5); gl.uniform1f(u.uFogF, 2e5); gl.uniform1f(u.uExp, B.exp * 1.0); gl.uniform1f(u.uAmb, 0.95); gl.uniform1f(u.uSunI, 2.5); gl.uniform1f(u.uTexel, 1 / SH); gl.uniform1i(u.uSh, 5); gl.uniform1f(u.uTime, 0); gl.uniform1f(u.uNoCloud, 1);
  gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, shTex);
  gl.uniform3fv(u.uFam, famArr); gl.uniform3fv(u.uFix, FIXA); gl.uniform3fv(u.uFol, B.fol); gl.uniform1f(u.uQ, g.q);
  gl.bindBuffer(gl.ARRAY_BUFFER, g.ib); gl.bufferData(gl.ARRAY_BUFFER, 80, gl.DYNAMIC_DRAW); gl.bufferSubData(gl.ARRAY_BUFFER, 0, g.data, 0, 20); g.bufBytes = 80;
  gl.bindVertexArray(g.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, g.n, 1); gl.bindVertexArray(null);
  const px = new Uint8Array(S * S * 4); gl.readPixels(0, 0, S, S, gl.RGBA, gl.UNSIGNED_BYTE, px);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height);
  g.cnt = saved.cnt; g.data = saved.data; g.cap = saved.cap; g.bufBytes = 0;
  const out = document.createElement('canvas'); out.width = out.height = S; const x2 = out.getContext('2d'), im = x2.createImageData(S, S);
  for (let y = 0; y < S; y++) im.data.set(px.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4);
  x2.putImageData(im, 0, 0); ICO.cache[ck] = out; return out;
}

function iconUnit(key, opt, ck, _try) {
  const S = ICO.S, B = BIOMES.normal; if (!NAP.usable()) { try { NAP.prep(350); } catch (e) { } if (!NAP.usable()) { if (!ICO.poll) ICO.poll = setInterval(() => { try { NAP.prep(300); if (NAP.usable()) { clearInterval(ICO.poll); ICO.poll = 0; ICO.cache = {}; updateSelectionUI(); } } catch (e) { } }, 400); return null; } }
  const L = look2(key, 'player'); if (!L) return null;
  const fake = { id: 4 + (key.length * 7) % 23, type: key, owner: 'player', x: 0, y: 0, hp: 1, maxHp: 1, state: 'idle', facing: 0 }, t = { x: 0, y: 0, ph: 0, yaw: opt.yaw !== undefined ? opt.yaw : -0.55, spd: 0, v: 0 };
  const cav = L.cls === 'cav', R = cav ? 2.9 : 1.75, ctr = [0, cav ? 1.5 : 1.0, 0], az = 0.0, pit = 0.42, dir = [Math.sin(az) * Math.cos(pit), Math.sin(pit), Math.cos(az) * Math.cos(pit)], eye = [dir[0] * 60, ctr[1] + dir[1] * 60, dir[2] * 60];
  const vp = M4.mul(M4.ortho(-R, R, -R * 0.95, R * 1.05, 1, 200), M4.look(eye, ctr, [0, 1, 0]));
  const lvp = new Float32Array(16); lvp[0] = lvp[5] = lvp[10] = lvp[15] = 1; lvp[12] = 100;
  const sd = [-0.46, 0.70, 0.55], sl = Math.hypot(...sd), SD = sd.map(v => v / sl); NAPCAM = [0, 1, 2]; NAPUSE = true;
  NAP.prep(7); NAP.begin();
  try {
    if (L.nap || (L.kind && L.kind.indexOf('gun_') === 0)) napUnit(fake, t, L, 0, 0, 0, false, false, 0, 0);
    else if (napMedOK(L)) medUnit(fake, t, L, 0, 0, 0, false, false, 0, 0); else return null;
  } catch (e) { if (!ICO.err) { ICO.err = 1; console.warn('iconUnit', key, e); } return null; }
  NAP.upload();
  gl.bindFramebuffer(gl.FRAMEBUFFER, ICO.fbo); gl.viewport(0, 0, S, S); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND);
  NAP.drawMain({ vp, lvp, e: eye, sd: SD, fog: hex3(B.fog), sunC: B.sun.map(v => v * 2.5), sky: lin(hex3('#bcd4f0')).map((v, i) => v * 0.95 * [0.95, 1, 1.1][i]), gnd: lin(hex3('#78804e')).map(v => v * 0.9), K: UNIT_K, texel: 1 / SH, fogN: 1e5, fogF: 2e5, exp: B.exp, shTex }, 0);
  const px = new Uint8Array(S * S * 4); gl.readPixels(0, 0, S, S, gl.RGBA, gl.UNSIGNED_BYTE, px);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); NAP.begin();
  const out = document.createElement('canvas'); out.width = out.height = S; const x2 = out.getContext('2d'), im = x2.createImageData(S, S);
  for (let y = 0; y < S; y++) im.data.set(px.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4);
  x2.putImageData(im, 0, 0);
  let any = 0; for (let i = 3; i < px.length; i += 64) if (px[i]) { any = 1; break; }
  if (!any) { if (!_try) return iconUnit(key, opt, ck, 1); if (_try < 4) return iconUnit(key, opt, ck, _try + 1); return null; }
  return out;
}
E3.eraOf = eraOf; E3.eraOfT = eraOfT; E3.look2 = look2; E3.iconCanvas = iconCanvas; E3.iconReady = () => !!(gl && ready && window.M3D);
function upload(g) { gl.bindBuffer(gl.ARRAY_BUFFER, g.ib); const need = g.cnt * 80; if (need > g.bufBytes) { g.bufBytes = Math.max(need, g.bufBytes * 2); gl.bufferData(gl.ARRAY_BUFFER, g.bufBytes, gl.DYNAMIC_DRAW); } gl.bufferSubData(gl.ARRAY_BUFFER, 0, g.data, 0, g.cnt * 20); }
// ================================================================ PLAY3D BEGIN
// Makes the 3D view playable: the mouse is turned into the world point the game's own 2D click code expects,
// so selecting, orders, building and every add-on keep working unchanged.
const mouse3 = { x: 0, y: 0, in: false }; let selBox = null, markers = [], ghost = null, lastClick = { t: 0, id: -1 }, hoverT = 0;
function inv4(m) {
  const a = m, o = new Float64Array(16);
  const b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5], b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6];
  const b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12], b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14];
  let d = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06; if (!d) return null; d = 1 / d;
  o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * d; o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * d; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * d;
  o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * d; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * d; o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * d; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * d;
  o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * d; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * d; o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * d; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * d;
  o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d; o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * d; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d;
  return o;
}
let _inv = null, _invN = -1;
function rayAt(sx, sy) {      // css pixels inside the 3D canvas -> ray in 3D space
  if (_invN !== frameN) { _inv = inv4(vpM); _invN = frameN; } if (!_inv) return null;
  const nx = sx / cv.clientWidth * 2 - 1, ny = 1 - sy / cv.clientHeight * 2, v = _inv;
  const un = z => { const x = v[0] * nx + v[4] * ny + v[8] * z + v[12], y = v[1] * nx + v[5] * ny + v[9] * z + v[13], zz = v[2] * nx + v[6] * ny + v[10] * z + v[14], w = v[3] * nx + v[7] * ny + v[11] * z + v[15]; return [x / w, y / w, zz / w]; };
  const a = un(-1), b = un(1), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
  return { o: a, d: [dx / l, dy / l, dz / l] };
}
function groundAt(sx, sy) {   // ray -> point on the terrain, in game coordinates
  const r = rayAt(sx, sy); if (!r) return null; const o = r.o, d = r.d; let t = 0, pt = 0, step = 0.6, hit = -1;
  const mx = MAP_WIDTH * SC, mz = MAP_HEIGHT * SC;
  for (let i = 0; i < 1800; i++) {
    t += step; const x = o[0] + d[0] * t, y = o[1] + d[1] * t, z = o[2] + d[2] * t;
    if (t > 1400) break; if (x < -20 || z < -20 || x > mx + 20 || z > mz + 20) { if (d[1] >= 0) break; continue; }
    if (y <= gY(x / SC, z / SC)) { hit = t; break; } pt = t; step = Math.min(2.5, 0.6 + t * 0.004);
  }
  if (hit < 0) return null;
  let lo = pt, hi = hit; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2, x = o[0] + d[0] * m, y = o[1] + d[1] * m, z = o[2] + d[2] * m; if (y <= gY(x / SC, z / SC)) hi = m; else lo = m; }
  const x = (o[0] + d[0] * hi) / SC, y = (o[2] + d[2] * hi) / SC;
  return { x: Math.max(1, Math.min(MAP_WIDTH - 1, x)), y: Math.max(1, Math.min(MAP_HEIGHT - 1, y)) };
}
function proj3(x, y, z) {
  const m = vpM, cx = m[0] * x + m[4] * y + m[8] * z + m[12], cy = m[1] * x + m[5] * y + m[9] * z + m[13], cw = m[3] * x + m[7] * y + m[11] * z + m[15]; if (cw <= 0.05) return null;
  return [(cx / cw * 0.5 + 0.5) * cv.clientWidth, (1 - (cy / cw * 0.5 + 0.5)) * cv.clientHeight, cw];
}
const ppu = w => cv.clientHeight / (2 * Math.tan(cam.fov / 2) * w);      // css pixels per 3D unit at a depth
function scOf(u, L) { const sizeK = ((u.radius || 12) / 12) * (L.big || 1); return UNIT_K * (L.cls === 'cav' ? 1.0 * (L.big || 1) : L.cls === 'vill' ? 0.96 : sizeK > 1.35 ? 1.35 : Math.max(0.9, Math.min(1.25, sizeK))); }
function segD(px, py, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy; let t = l2 ? ((px - a[0]) * dx + (py - a[1]) * dy) / l2 : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - (a[0] + dx * t), py - (a[1] + dy * t)); }
const seeU = u => reveal || isAlly(u.owner) || fogAt(u.x, u.y) >= 2;
function bldBox(b) {
  const g = bgeo(b); const sz = (b.size || (g && g.size) || 60) * SC * 1.08 / ((g && g.fp) || 8);
  return { h: Math.max(2.5, ((g && g.h) || 6) * sz), hw: (b.size || 60) / 2 * SC };
}
// what is under the mouse? returns { e, kind, x, y } (x,y = where the game should think we clicked) or ground
function pickAt(sx, sy, ground) {
  const r = rayAt(sx, sy); if (!r) return null; const cp = r.o; let best = null, bd = 1e12;
  const take = (e, kind, d, bias) => { d *= bias; if (d < bd) { bd = d; best = { e, kind, x: e.x, y: e.y }; } };
  for (const u of units) {
    if (u.hp <= 0 || !seeU(u)) continue; const L = look(u.type), sc = scOf(u, L), gx = u.x * SC, gz = u.y * SC, gy = gY(u.x, u.y);
    const hg = (L.cls === 'cav' ? 3.1 : L.cls === 'ship' ? 3 : L.cls === 'siege' ? 2.4 : 2.3) * sc, a = proj3(gx, gy + 0.2, gz), b = proj3(gx, gy + hg, gz); if (!a || !b) continue;
    const rad = Math.max(8, (L.cls === 'ship' || L.cls === 'siege' ? (u.radius || 14) * SC * 1.4 : 0.62 * sc) * ppu(a[2])) + 3;
    if (segD(sx, sy, a, b) <= rad) take(u, 'unit', Math.hypot(gx - cp[0], gy - cp[1], gz - cp[2]), 0.8);
  }
  for (const an of animals) {
    if (an.hp <= 0 || (!reveal && fogAt(an.x, an.y) < 2)) continue; const gx = an.x * SC, gz = an.y * SC, gy = gY(an.x, an.y), a = proj3(gx, gy + 0.2, gz), b = proj3(gx, gy + 1.4, gz); if (!a || !b) continue;
    if (segD(sx, sy, a, b) <= Math.max(9, (an.radius || 12) * SC * 1.3 * ppu(a[2]))) take(an, 'animal', Math.hypot(gx - cp[0], gy - cp[1], gz - cp[2]), 0.85);
  }
  for (const rs of resourcesList) {
    if ((rs.amount !== undefined && rs.amount <= 0) || (!reveal && fogAt(rs.x, rs.y) < 1)) continue; const gx = rs.x * SC, gz = rs.y * SC, gy = gY(rs.x, rs.y);
    const hg = rs.type === 'wood' ? 4.2 : rs.type === 'carcass' ? 0.8 : 1.6, a = proj3(gx, gy + 0.1, gz), b = proj3(gx, gy + hg, gz); if (!a || !b) continue;
    if (segD(sx, sy, a, b) <= Math.max(9, (rs.type === 'wood' ? 0.9 : 1.2) * ppu(a[2]))) take(rs, 'res', Math.hypot(gx - cp[0], gy - cp[1], gz - cp[2]), 0.95);
  }
  for (const b of buildings) {
    if (!reveal && fogAt(b.x, b.y) < 1 && !isAlly(b.owner)) continue; const bx = bldBox(b), gx = b.x * SC, gz = b.y * SC, gy = gY(b.x, b.y);
    let t0 = 0, t1 = 1e9; const mn = [gx - bx.hw, gy - 0.3, gz - bx.hw], mxv = [gx + bx.hw, gy + bx.h, gz + bx.hw], dd = r.d, oo = r.o; let ok = true;
    for (let i = 0; i < 3; i++) { if (Math.abs(dd[i]) < 1e-9) { if (oo[i] < mn[i] || oo[i] > mxv[i]) { ok = false; break; } } else { let a = (mn[i] - oo[i]) / dd[i], c = (mxv[i] - oo[i]) / dd[i]; if (a > c) { const q = a; a = c; c = q; } t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) { ok = false; break; } } }
    if (ok) take(b, 'bld', t0, 1);
  }
  if (best) return best;
  if (ground === false) return null;
  const g = groundAt(sx, sy); return g ? { e: null, kind: 'ground', x: g.x, y: g.y } : null;
}
// ---- sending clicks to the game's own handlers (the 2D canvas is hidden, but still listening)
function fwd(type, wx, wy, o) {
  o = o || {}; const r = canvas.getBoundingClientRect(), cx0 = camera.x, cy0 = camera.y, z = cameraZoom || 1;
  camera.x = wx - (r.width / 2) / z; camera.y = wy - (r.height / 2) / z;
  try { canvas.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, view: window, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: o.button || 0, buttons: type === 'mousedown' ? (o.button === 2 ? 2 : 1) : 0, shiftKey: !!o.shift, ctrlKey: !!o.ctrl, altKey: false })); }
  catch (e) { console.warn(e); } finally { camera.x = cx0; camera.y = cy0; }
}
function setMouseWorld(x, y) { try { mouseWorld.x = x; mouseWorld.y = y; } catch (e) { } }
function leftClickAt(p, shift) {
  setMouseWorld(p.x, p.y); fwd('mousedown', p.x, p.y, { button: 0, shift }); fwd('mouseup', p.x, p.y, { button: 0, shift });
  const id = p.e ? p.e.id : -1, now = performance.now();
  if (p.kind === 'unit' && lastClick.id === id && now - lastClick.t < 380) { fwd('dblclick', p.x, p.y, { button: 0 }); lastClick.t = 0; } else { lastClick.id = id; lastClick.t = now; }
}
function rightClickAt(p) {
  if (buildPlacementType) { try { cancelBuildPlacement(); } catch (e) { } return; }
  setMouseWorld(p.x, p.y); fwd('mousedown', p.x, p.y, { button: 2 }); fwd('mouseup', p.x, p.y, { button: 2 });
  const mine = typeof selectedEntities !== 'undefined' && selectedEntities.some(s => s.entityType === 'unit' && s.owner === 'player');
  if (mine) markers.push({ x: p.x, y: p.y, t: T, c: p.kind === 'unit' || p.kind === 'bld' ? (p.e && !isAlly(p.e.owner) && p.e.owner !== 'gaia' ? '#f87171' : '#4ade80') : p.kind === 'ground' ? '#e8e2c0' : '#fbbf24' });
}
function boxSelect(x0, y0, x1, y1, shift) {
  const l = Math.min(x0, x1), r = Math.max(x0, x1), t = Math.min(y0, y1), b = Math.max(y0, y1), got = [];
  for (const u of units) {
    if (u.owner !== 'player' || u.hp <= 0) continue; const L = look(u.type), sc = scOf(u, L), p = proj3(u.x * SC, gY(u.x, u.y) + 1.1 * sc, u.y * SC);
    if (p && p[0] >= l && p[0] <= r && p[1] >= t && p[1] <= b) got.push(u);
  }
  selectedEntities = shift ? Array.from(new Set([...selectedEntities, ...got])) : got;
  try { if (got.length) SoundEngine.playSFX('select_unit'); } catch (e) { } try { updateSelectionUI(); } catch (e) { }
}
function tapAt(x, y) {
  if (buildPlacementType) { const g = groundAt(x, y); if (g) { setMouseWorld(g.x, g.y); ghost = g; fwd('mousedown', g.x, g.y, { button: 0 }); fwd('mouseup', g.x, g.y, { button: 0 }); } return; }
  const p = pickAt(x, y); if (!p) return;
  const own = selectedEntities.some(s => s.entityType === 'unit' && s.owner === 'player'), mineHit = p.e && p.e.owner === 'player' && (p.kind === 'unit' || p.kind === 'bld');
  if (!own || mineHit || p.kind === 'ground' && !own) leftClickAt(p, false); else rightClickAt(p);
}
function updGhost() {
  ghost = null; if (!on || !buildPlacementType || !mouse3.in) return; const g = groundAt(mouse3.x, mouse3.y); if (g) { ghost = g; setMouseWorld(g.x, g.y); }
}
function ghostInst() {
  if (!ghost || !buildPlacementType) return; const def = BUILDING_DEFS[buildPlacementType]; if (!def) return;
  const g = bgeo({ type: buildPlacementType, owner: 'player' }); if (!g) return; const sz = (def.size || g.size || 60) * SC * 1.08 / (g.fp || 8);
  M4.trs(tmpM, ghost.x * SC, gY(ghost.x, ghost.y) - 0.12, ghost.y * SC, 0, sz, sz * 0.5, sz); const t = teamRGB('player'); addInst(g, tmpM, famOf('player'), t[0], t[1], t[2]);
}
// ---- drawing on the 2D layer above the 3D view
function ring(cx, cy, rad, n) { let first = true; ovx.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad, p = proj3(x * SC, gY(x, y) + 0.12, y * SC); if (!p) continue; if (first) { ovx.moveTo(p[0], p[1]); first = false; } else ovx.lineTo(p[0], p[1]); } }
function square(cx, cy, hw) {
  const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; let first = true; ovx.beginPath();
  for (let i = 0; i < 4; i++) { const A = c[i], B = c[(i + 1) % 4]; for (let q = 0; q < 4; q++) { const f = q / 4, x = cx + (A[0] + (B[0] - A[0]) * f) * hw, y = cy + (A[1] + (B[1] - A[1]) * f) * hw, p = proj3(x * SC, gY(x, y) + 0.15, y * SC); if (!p) continue; if (first) { ovx.moveTo(p[0], p[1]); first = false; } else ovx.lineTo(p[0], p[1]); } }
  ovx.closePath();
}
function drawOverlay(W, H) {
  ovx.clearRect(0, 0, ov.width, ov.height); const k = ov.width / Math.max(1, cv.clientWidth); ovx.save(); ovx.scale(k, k);
  for (const b of hpBars) { const p = proj3(b[0], b[1], b[2]); if (!p) continue; const w = Math.max(14, Math.min(34, 900 / cam.D * 0.5)); ovx.fillStyle = 'rgba(0,0,0,.65)'; ovx.fillRect(p[0] - w / 2 - 1, p[1] - 1, w + 2, 5); ovx.fillStyle = b[4]; ovx.fillRect(p[0] - w / 2, p[1], w * Math.max(0, b[3]), 3); }
  try {
    // selection rings + health of everything selected
    ovx.lineWidth = 2;
    for (const s of selectedEntities) {
      if (!s || (s.hp !== undefined && s.hp <= 0)) continue; const mine = s.owner === 'player', col = mine ? '#4ade80' : (s.owner && s.owner !== 'gaia' && !isAlly(s.owner)) ? '#f87171' : isAlly(s.owner) ? '#60a5fa' : '#fbbf24';
      ovx.strokeStyle = col;
      if (s.entityType === 'building') { square(s.x, s.y, (s.size || 60) / 2 * 1.04); ovx.stroke(); } else { ring(s.x, s.y, Math.max(s.radius || 12, 9) * 1.1, 22); ovx.stroke(); }
      if (mine && s.entityType === 'building' && s.rally && isFinite(s.rally.x)) {
        const p0 = proj3(s.x * SC, gY(s.x, s.y) + 0.4, s.y * SC), p1 = proj3(s.rally.x * SC, gY(s.rally.x, s.rally.y), s.rally.y * SC), p2 = proj3(s.rally.x * SC, gY(s.rally.x, s.rally.y) + 2.4, s.rally.y * SC);
        if (p0 && p1 && p2) { ovx.save(); ovx.strokeStyle = 'rgba(250,204,21,.75)'; ovx.setLineDash([6, 5]); ovx.lineWidth = 1.6; ovx.beginPath(); ovx.moveTo(p0[0], p0[1]); ovx.lineTo(p1[0], p1[1]); ovx.stroke(); ovx.setLineDash([]);
          ovx.strokeStyle = '#3b2a14'; ovx.lineWidth = 2.5; ovx.beginPath(); ovx.moveTo(p1[0], p1[1]); ovx.lineTo(p2[0], p2[1]); ovx.stroke();
          ovx.fillStyle = (factions.player && factions.player.color) || '#ef4444'; ovx.strokeStyle = '#111'; ovx.lineWidth = 1; ovx.beginPath(); ovx.moveTo(p2[0], p2[1]); ovx.lineTo(p2[0] + 16, p2[1] + 5); ovx.lineTo(p2[0], p2[1] + 10); ovx.closePath(); ovx.fill(); ovx.stroke(); ovx.restore(); }
      }
      if (s.maxHp && s.hp < s.maxHp * 0.995 || s.entityType === 'building') {
        const hh = s.entityType === 'building' ? bldBox(s).h + 0.6 : 2.7 * (s.entityType === 'unit' ? scOf(s, look(s.type)) : 0.7), p = proj3(s.x * SC, gY(s.x, s.y) + hh, s.y * SC);
        if (p && s.maxHp) { const w = s.entityType === 'building' ? 46 : 26, f = Math.max(0, Math.min(1, s.hp / s.maxHp)); ovx.fillStyle = 'rgba(0,0,0,.7)'; ovx.fillRect(p[0] - w / 2 - 1, p[1] - 1, w + 2, 6); ovx.fillStyle = f > 0.5 ? '#4ade80' : f > 0.25 ? '#fbbf24' : '#f87171'; ovx.fillRect(p[0] - w / 2, p[1], w * f, 4); }
      }
    }
    // order markers
    for (let i = markers.length - 1; i >= 0; i--) { const m = markers[i], a = T - m.t; if (a > 0.9) { markers.splice(i, 1); continue; } ovx.globalAlpha = 1 - a / 0.9; ovx.strokeStyle = m.c; ovx.lineWidth = 2.5; ring(m.x, m.y, 5 + a * 26, 20); ovx.stroke(); ovx.globalAlpha = 1; }
    // building placement
    if (ghost && buildPlacementType) {
      const def = BUILDING_DEFS[buildPlacementType]; if (def) {
        let ok = false; try { ok = isValidBuildLocation(ghost.x, ghost.y, def.size) && canAfford('player', bldCost(buildPlacementType, 'player')); } catch (e) { }
        ovx.fillStyle = ok ? 'rgba(74,222,128,.28)' : 'rgba(248,113,113,.34)'; ovx.strokeStyle = ok ? '#4ade80' : '#f87171'; ovx.lineWidth = 2.5; square(ghost.x, ghost.y, def.size / 2); ovx.fill(); ovx.stroke();
        if (typeof wallAnchor !== 'undefined' && wallAnchor && buildPlacementType === 'palisade_wall') { const a = proj3(wallAnchor.x * SC, gY(wallAnchor.x, wallAnchor.y) + 0.3, wallAnchor.y * SC), b = proj3(ghost.x * SC, gY(ghost.x, ghost.y) + 0.3, ghost.y * SC); if (a && b) { ovx.beginPath(); ovx.moveTo(a[0], a[1]); ovx.lineTo(b[0], b[1]); ovx.stroke(); } }
      }
    }
    // drag box
    if (selBox && selBox.moved) { const l = Math.min(selBox.x0, selBox.x1), t = Math.min(selBox.y0, selBox.y1), w = Math.abs(selBox.x1 - selBox.x0), h = Math.abs(selBox.y1 - selBox.y0); ovx.fillStyle = 'rgba(74,222,128,.12)'; ovx.fillRect(l, t, w, h); ovx.strokeStyle = '#4ade80'; ovx.lineWidth = 1.5; ovx.strokeRect(l + 0.5, t + 0.5, w, h); }
  } catch (e) { if (!drawOverlay._w) { drawOverlay._w = 1; console.warn('overlay', e); } }
  ovx.restore();
}
function hoverCursor() {
  const now = performance.now(); if (now - hoverT < 90 || !mouse3.in || selBox || drag) return; hoverT = now; let c = '';
  try {
    if (buildPlacementType) c = 'copy'; else {
      const own = selectedEntities.some(s => s.entityType === 'unit' && s.owner === 'player'), p = pickAt(mouse3.x, mouse3.y, false);
      if (p && own) { if (p.e && p.e.owner !== 'player' && p.e.owner !== 'gaia' && !isAlly(p.e.owner) && (p.kind === 'unit' || p.kind === 'bld')) c = 'crosshair'; else if (p.kind === 'res' || p.kind === 'animal') c = 'cell'; else c = 'pointer'; } else if (p) c = 'pointer';
    }
  } catch (e) { } cv.style.cursor = c;
}
E3.gy = gY; E3.pick = pickAt; E3.proj = proj3; E3.ground = groundAt; E3.tap = tapAt; E3.box = boxSelect;
// ================================================================ PLAY3D END

// ---------------------------------------------------------------- input / camera
const keys = {}; let drag = null;
function inputTick() {
  const sp = (0.55 + cam.D * 0.022) * (keys.shift ? 2.2 : 1) * 60 * dtF; let fx = 0, fz = 0;
  if (keys.w || keys.arrowup) fz -= 1; if (keys.s || keys.arrowdown) fz += 1; if (keys.a || keys.arrowleft) fx -= 1; if (keys.d || keys.arrowright) fx += 1;
  if (fx || fz) { const c = Math.cos(cam.az), s = Math.sin(cam.az); cam.tx += (fx * c + fz * s) * sp; cam.tz += (-fx * s + fz * c) * sp; }
  if (keys.q) cam.az -= 1.4 * dtF; if (keys.e) cam.az += 1.4 * dtF; if (keys.pageup) cam.pol = Math.max(0.12, cam.pol - 0.9 * dtF); if (keys.pagedown) cam.pol = Math.min(1.42, cam.pol + 0.9 * dtF);
  cam.tx = Math.max(0, Math.min(MAP_WIDTH * SC, cam.tx)); cam.tz = Math.max(0, Math.min(MAP_HEIGHT * SC, cam.tz));
  // keep the 2D camera (and so the minimap rectangle) pointed at what we are looking at
  const vw = VWc(), vh = VHc();
  const c2x = camera.x + vw / 2, c2y = camera.y + vh / 2;
  if (Math.abs(c2x - E3._lx) > 2 || Math.abs(c2y - E3._ly) > 2) { cam.tx = c2x * SC; cam.tz = c2y * SC; }     // minimap click moved the 2D camera
  camera.x = cam.tx / SC - vw / 2; camera.y = cam.tz / SC - vh / 2; try { clampCamera(); } catch (e) { }
  E3._lx = camera.x + vw / 2; E3._ly = camera.y + vh / 2;
  if (frameN % 8 === 0) { try { renderMinimap(); } catch (e) { } }
}
function bindInput() {
  const rel = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('mousedown', e => {
    cv.focus(); const p = rel(e); mouse3.x = p.x; mouse3.y = p.y; mouse3.in = true;
    if (e.button === 1 || (e.button === 0 && e.altKey)) { drag = { x: e.clientX, y: e.clientY, b: 1 }; e.preventDefault(); return; }
    if (e.button === 0) {
      if (buildPlacementType) { updGhost(); if (ghost) { setMouseWorld(ghost.x, ghost.y); fwd('mousedown', ghost.x, ghost.y, { button: 0, shift: e.shiftKey }); } selBox = null; return; }
      selBox = { x0: p.x, y0: p.y, x1: p.x, y1: p.y, shift: e.shiftKey, moved: false };
    } else if (e.button === 2) { const q = pickAt(p.x, p.y); if (q) rightClickAt(q); else if (buildPlacementType) { try { cancelBuildPlacement(); } catch (er) { } } }
  });
  window.addEventListener('mouseup', e => {
    if (!e.isTrusted) return;
    if (drag) { drag = null; return; }
    if (e.button !== 0) return;
    if (buildPlacementType && ghost && !selBox) { fwd('mouseup', ghost.x, ghost.y, { button: 0, shift: e.shiftKey }); return; }
    if (!selBox) return; const sb = selBox; selBox = null; if (!on) return;
    if (sb.moved) boxSelect(sb.x0, sb.y0, sb.x1, sb.y1, sb.shift); else { const q = pickAt(sb.x0, sb.y0); if (q) leftClickAt(q, sb.shift); }
  });
  window.addEventListener('mousemove', e => {
    if (!on || !e.isTrusted) return; const p = rel(e); mouse3.x = p.x; mouse3.y = p.y; mouse3.in = p.x >= 0 && p.y >= 0 && p.x <= cv.clientWidth && p.y <= cv.clientHeight && (e.target === cv || e.target === ov || !!drag || !!selBox);
    if (selBox) { selBox.x1 = p.x; selBox.y1 = p.y; if (!selBox.moved && Math.hypot(selBox.x1 - selBox.x0, selBox.y1 - selBox.y0) > 6) selBox.moved = true; }
    if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; cam.az -= dx * 0.006; cam.pol = Math.max(0.12, Math.min(1.42, cam.pol - dy * 0.005)); }
    else hoverCursor();
  });
  cv.addEventListener('mouseleave', () => { mouse3.in = false; });
  cv.addEventListener('wheel', e => { e.preventDefault(); cam.D = Math.max(10, Math.min(230, cam.D * Math.exp(e.deltaY * 0.0011))); }, { passive: false });
  window.addEventListener('keydown', e => { if (!on) return; const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA')) return; const k = e.key.toLowerCase(); if (k === 'r' && !e.ctrlKey && !e.metaKey && typeof buildPlacementType !== 'undefined' && buildPlacementType) { E3.placeRot = ((E3.placeRot | 0) + 2) % 8; try { showToast('Building turned', 'green'); } catch (er) { } e.stopImmediatePropagation(); e.preventDefault(); return; } keys[k] = true; keys.shift = e.shiftKey; if ('wasdqe'.includes(k) || k.startsWith('arrow') || k === 'pageup' || k === 'pagedown') { e.stopImmediatePropagation(); } }, true);
  window.addEventListener('keyup', e => { const k = e.key.toLowerCase(); keys[k] = false; keys.shift = e.shiftKey; }, true);
  // touch: one finger pans, two fingers pinch/rotate
  let tch = null;
  let tap = null;
  cv.addEventListener('touchstart', e => { tch = [...e.touches].map(t => [t.clientX, t.clientY]); const t0 = e.touches[0], r = cv.getBoundingClientRect(); if (e.touches.length === 1) tap = { x: t0.clientX - r.left, y: t0.clientY - r.top, cx: t0.clientX, cy: t0.clientY, t: performance.now(), moved: false }; else if (tap) tap.moved = true; }, { passive: true });
  cv.addEventListener('touchend', e => { if (e.cancelable) e.preventDefault(); if (tap && !tap.moved && e.touches.length === 0 && performance.now() - tap.t < 450) { mouse3.x = tap.x; mouse3.y = tap.y; mouse3.in = true; try { tapAt(tap.x, tap.y); } catch (er) { console.warn(er); } } tap = null; }, { passive: false });
  cv.addEventListener('touchmove', e => { e.preventDefault(); const n = [...e.touches].map(t => [t.clientX, t.clientY]); if (tap && (e.touches.length > 1 || Math.hypot(n[0][0] - tap.cx, n[0][1] - tap.cy) > 12)) tap.moved = true; if (!tch) { tch = n; return; }
    if (n.length === 1 && tch.length === 1) { const dx = n[0][0] - tch[0][0], dy = n[0][1] - tch[0][1], k = cam.D * 0.0017, c = Math.cos(cam.az), s = Math.sin(cam.az); cam.tx -= (dx * c + dy * s) * k; cam.tz -= (-dx * s + dy * c) * k; }
    else if (n.length >= 2 && tch.length >= 2) { const d0 = Math.hypot(tch[0][0] - tch[1][0], tch[0][1] - tch[1][1]), d1 = Math.hypot(n[0][0] - n[1][0], n[0][1] - n[1][1]); cam.D = Math.max(10, Math.min(230, cam.D * d0 / Math.max(1, d1))); const a0 = Math.atan2(tch[1][1] - tch[0][1], tch[1][0] - tch[0][0]), a1 = Math.atan2(n[1][1] - n[0][1], n[1][0] - n[0][0]); cam.az += (a0 - a1) * 0.9; cam.pol = Math.max(0.12, Math.min(1.42, cam.pol - ((n[0][1] + n[1][1]) - (tch[0][1] + tch[1][1])) * 0.0025)); }
    tch = n; }, { passive: false });
}
// ================================================================ FAUNA 3 BEGIN
// Smooth lofted animals built from each species' own numbers in the game (body length, leg length, neck, head, horns ...),
// with a four-legged walk driven by the same two-bone IK as the horses.
const KA = 0.105, ADIM = {}, ARGB = {};
const lumaH = h => { const n = parseInt(h.slice(1), 16); return (0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255; };
function tube(m, P, R, slot, mult, seg) {
  seg = seg || 6; const n = P.length, rings = [];
  for (let i = 0; i < n; i++) {
    const T = V3.nrm(V3.sub(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]));
    let u = V3.crs(T, [0, 0, 1]); if (V3.len(u) < 0.25) u = V3.crs(T, [0, 1, 0]); u = V3.nrm(u); const v = V3.nrm(V3.crs(T, u)); rings.push({ u, v, p: P[i], r: R[i], T });
  }
  const pt = (i, j) => { const g = rings[i], th = (j % seg) / seg * 6.2831853, d = V3.add(V3.mul(g.u, Math.cos(th)), V3.mul(g.v, Math.sin(th))); return [V3.add(g.p, V3.mul(d, g.r)), d]; };
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) {
    const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1);
    qv(m, a[0], a[1], slot, mult); qv(m, b[0], b[1], slot, mult); qv(m, c[0], c[1], slot, mult); qv(m, a[0], a[1], slot, mult); qv(m, c[0], c[1], slot, mult); qv(m, d[0], d[1], slot, mult);
  }
  for (const [i, sg] of [[0, -1], [n - 1, 1]]) { const g = rings[i]; if (g.r < 0.004) continue; const nn = V3.mul(g.T, sg); for (let j = 0; j < seg; j++) { const a = pt(i, j), b = pt(i, j + 1); qv(m, g.p, nn, slot, mult); qv(m, a[0], nn, slot, mult); qv(m, b[0], nn, slot, mult); } }
}
function adim(type) {
  if (ADIM[type] !== undefined) return ADIM[type];
  const d = typeof ANIMAL_DEFS !== 'undefined' && ANIMAL_DEFS[type], sp = d && d.sp; if (!sp) return (ADIM[type] = null);
  const fe = sp.feats || [], has = k => fe.some(f => f === k || f.startsWith(k + ':')), get = k => { const f = fe.find(f => f.startsWith(k + ':')); return f ? f.split(':')[1] : null; };
  const k = KA, biped = !!sp.biped, big = type === 'elephant' || type === 'hippo';
  const L = sp.bl * k * 1.1, H = sp.bh * k * 1.12, legH = sp.ll * k * (biped ? 1.05 : 0.74) * ({ hare: 0.45, hippo: 0.8, capybara: 0.85 }[type] || 1), Hr = H / 2;
  const chunky = has('hippo') || has('tapir') || has('blunt') || has('snout') || big || has('hump'), Wr = Hr * (chunky ? 1.0 : 0.76);
  const ctrY = legH + Hr * 0.78, rootY = legH + Hr * 0.5, lr = sp.lw * k * (big ? 0.5 : 0.4);
  const lc = lumaH(sp.col), dkM = Math.max(25, Math.min(150, Math.round(lumaH(sp.dk) / Math.max(0.05, lc) * 100))), belM = Math.max(70, Math.min(235, Math.round(lumaH(sp.bel) / Math.max(0.05, lc) * 100)));
  const nx = sp.nk[0] * k * 0.72, ny = Math.max(-0.05, -sp.nk[1] * k * 0.68);
  const D = { sp, fe, has, get, L, H, Hr, Wr, legH, ctrY, rootY, lr, dkM, belM, biped, big, nx, ny, S: sp.sc / 1.12, hl: sp.hl * k * (big ? 1.0 : 0.82), hr: sp.hh * k * 0.5 * (big ? 0.9 : 0.8) };
  D.S0 = [L * 0.36, ctrY + Hr * 0.3]; D.rump = [-L * 0.48, ctrY + Hr * 0.28];
  const h = sp.col; D.rgb = [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  D.cls = biped ? 'bird' : 'quad'; return (ADIM[type] = D);
}
const BONE = 29, BLK = 28;
// ---- body
PDEF.abody = (m, [type]) => {
  const D = adim(type), { L, Hr, Wr, ctrY, dkM, belM, has, sp } = D;
  if (D.biped) return abird(m, D);
  const prof = [[-0.5, 0.5, 0.5], [-0.44, 0.86, 0.8], [-0.3, 1, 0.95], [-0.02, 0.96, 1], [0.26, 1.0, 0.98], [0.41, 0.96, 0.9], [0.5, 0.64, 0.62]];
  const ring = (x, pa, pb, mu) => ({ y: x * L, a: Hr * pa, b: Wr * pb, s: 10, m: mu || 100 });
  loft(m, prof.map(p => ring(p[0], p[1], p[2])), { axis: 'x', seg: 12, tr: [0, ctrY, 0], under: [10, belM, -0.32] });
  const prAt = x => { for (let i = 0; i < prof.length - 1; i++) if (x >= prof[i][0] && x <= prof[i + 1][0]) { const t = (x - prof[i][0]) / (prof[i + 1][0] - prof[i][0]); return [prof[i][1] + (prof[i + 1][1] - prof[i][1]) * t, prof[i][2] + (prof[i + 1][2] - prof[i][2]) * t]; } return [0.5, 0.5]; };
  if (has('hump')) { const cam = D.sp.feats.includes('antlers:palm') || false; if (sp.name === 'Wild Camel') { ell(m, 0.12 * L, ctrY + Hr * 0.82, 0, 0.12 * L, 0.55 * Hr, 0.5 * Wr, 10, 100, { n: 5 }); ell(m, -0.16 * L, ctrY + Hr * 0.78, 0, 0.12 * L, 0.5 * Hr, 0.5 * Wr, 10, 100, { n: 5 }); } else ell(m, 0.18 * L, ctrY + Hr * 0.62, 0, 0.26 * L, 0.5 * Hr, 0.8 * Wr, 10, 100, { n: 6 }); }
  if (has('shaggy')) ell(m, 0.3 * L, ctrY - Hr * 0.1, 0, 0.26 * L, 1.0 * Hr, 0.98 * Wr, 10, 62, { n: 6 });
  if (has('stripes')) for (let i = 0; i < 11; i++) { const x = -0.42 + i * 0.085, [pa, pb] = prAt(x); loft(m, [{ y: x * L - 0.012 * L, a: Hr * pa * 1.03, b: Wr * pb * 1.03, s: 10, m: 14 }, { y: x * L + 0.016 * L, a: Hr * pa * 1.03, b: Wr * pb * 1.03, s: 10, m: 14 }], { axis: 'x', seg: 12, caps: false, tr: [0, ctrY, 0], under: [10, belM, -0.4] }); }
  if (has('spots')) for (let i = 0; i < 16; i++) { const x = (((i * 37) % 17) / 17 - 0.5) * 0.85, [pa, pb] = prAt(x), th = ((i * 53) % 29) / 29 * 2.2 - 1.1, sd = i % 2 ? 1 : -1; ell(m, x * L, ctrY + Hr * pa * Math.cos(th) * 0.96, sd * Wr * pb * Math.sin(Math.abs(th) + 0.5) * 0.92, 0.07 * L, 0.2 * Hr, 0.2 * Wr, 10, dkM, { n: 3, seg: 6 }); }
  if (has('bristle')) for (let i = 0; i < 9; i++) { const x = -0.38 + i * 0.1, [pa] = prAt(x); ell(m, x * L + 0.3 * L, ctrY + Hr * pa * 0.98, 0, 0.06 * L, 0.16 * Hr, 0.16 * Wr, 10, dkM, { n: 3, seg: 6 }); }
  if (has('slope')) { }
};
function abird(m, D) {
  const { L, Hr, Wr, legH, sp, has } = D, turkey = has('turkey'), by = legH + Hr * 0.95;
  ell(m, 0, by, 0, L * 0.5, Hr * 0.95, Wr * 0.9, 10, 100, { n: 7, seg: 10 });
  ell(m, -L * 0.1, by + Hr * 0.1, 0, L * 0.45, Hr * 0.8, Wr * 1.0, 10, 100, { n: 6, seg: 10 });
  if (turkey) { for (let i = -3; i <= 3; i++) { const a = i * 0.32; ell(m, -L * 0.6 - 0.04, by + Hr * 0.55 + Math.cos(a) * Hr * 0.8, Math.sin(a) * Hr * 1.1, 0.03, Hr * 0.55, Hr * 0.2, 10, 70 + (i % 2 ? 22 : 0), { n: 3, seg: 6 }); } }
  else { tube(m, [[-L * 0.4, by + Hr * 0.2, 0], [-L * 0.7, by + Hr * 0.4, 0], [-L * 0.85, by + Hr * 0.15, 0]], [Hr * 0.5, Hr * 0.4, 0.05], 10, 118, 7); }
  for (const s of [-1, 1]) ell(m, -L * 0.02, by + Hr * 0.2, s * Wr * 0.9, L * 0.32, Hr * 0.55, Wr * 0.18, 10, turkey ? 80 : 60, { n: 4, seg: 8 });
};
PDEF.ahead = (m, [type]) => {
  const D = adim(type), { L, Hr, Wr, sp, has, get, dkM, belM, fe } = D, k = KA;
  if (D.biped) return ahbird(m, D);
  const nx = D.nx, ny = D.ny, Ln = Math.max(0.1, Math.hypot(nx, ny)), rz = -Math.atan2(nx, ny), long = Ln > Hr * 3, hr = D.hr * (has('hippo') ? 1.35 : 1), hl = D.hl * (has('longface') ? 1.22 : has('snout') ? 0.92 : 1);
  const r0 = Hr * (long ? 0.46 : D.big ? 0.8 : 0.66), r1 = Hr * (long ? 0.2 : D.big ? 0.62 : 0.36), N = [nx, ny, 0];
  const nrings = []; for (let i = 0; i <= 5; i++) { const t = i / 5, r = r0 + (r1 - r0) * Math.pow(t, 0.85) + (long ? 0 : Hr * 0.06 * Math.sin(t * 3.14)); nrings.push({ y: -0.14 * Hr + (Ln + 0.14 * Hr) * t, a: Math.max(0.03, r), b: Math.max(0.03, r) * 0.86, s: 10, m: i < 2 ? 100 : 104 }); }
  loft(m, nrings, { seg: 10, rz, under: [10, belM, -2] });
  // dorsal mane / ridge along the neck
  if (has('mane')) for (let i = 0; i < 7; i++) { const t = 0.08 + i * 0.13, px = nx * t - ny / Ln * (r0 + (r1 - r0) * t) * 0.95, py = ny * t + nx / Ln * (r0 + (r1 - r0) * t) * 0.95; ell(m, px, py, 0, 0.05 + hr * 0.2, hr * 0.5, hr * 0.12, 10, dkM * 0.55, { n: 3, seg: 6 }); }
  const tilt = D.sp.ha * 0.9 + 0.3, ct = Math.cos(tilt), st = Math.sin(tilt), hp = (x, y, z) => [N[0] + x * ct + y * st, N[1] - x * st + y * ct, z];
  const tip = has('trunk') ? 0.9 : 1;
  let hrings = [{ y: -0.14 * hl, a: 0.74 * hr, b: 0.68 * hr, s: 10, m: 100 }, { y: 0.06 * hl, a: hr, b: 0.88 * hr, s: 10, m: 102 }, { y: 0.42 * hl, a: 0.8 * hr, b: 0.66 * hr, s: 10, m: 104 }, { y: 0.8 * hl, a: 0.58 * hr, b: 0.46 * hr, s: 10, m: 106 }, { y: hl, a: 0.5 * hr, b: 0.4 * hr, s: BLK, m: 100 }];
  if (has('hippo')) hrings = [{ y: -0.2 * hl, a: 0.8 * hr, b: 0.9 * hr, s: 10, m: 100 }, { y: 0.2 * hl, a: hr, b: 1.1 * hr, s: 10, m: 100 }, { y: 0.8 * hl, a: 0.85 * hr, b: 1.25 * hr, s: 10, m: 104 }, { y: hl, a: 0.7 * hr, b: 1.2 * hr, s: 10, m: 108 }];
  if (has('snout')) hrings = [{ y: -0.14 * hl, a: 0.8 * hr, b: 0.8 * hr, s: 10, m: 100 }, { y: 0.1 * hl, a: hr, b: 0.95 * hr, s: 10, m: 100 }, { y: 0.55 * hl, a: 0.7 * hr, b: 0.62 * hr, s: 10, m: 104 }, { y: 0.92 * hl, a: 0.5 * hr, b: 0.5 * hr, s: 10, m: 108 }, { y: hl, a: 0.52 * hr, b: 0.54 * hr, s: BLK, m: 100 }];
  if (has('trunk')) hrings = [{ y: -0.2 * hl, a: 0.9 * hr, b: 0.85 * hr, s: 10, m: 100 }, { y: 0.1 * hl, a: 1.15 * hr, b: 1.0 * hr, s: 10, m: 100 }, { y: 0.55 * hl, a: 0.9 * hr, b: 0.8 * hr, s: 10, m: 104 }, { y: 0.8 * hl, a: 0.55 * hr, b: 0.5 * hr, s: 10, m: 100 }];
  loft(m, hrings, { axis: 'x', seg: 10, rz: -tilt, tr: N });
  if (has('snout')) ell(m, ...hp(hl * 1.0, 0, 0), 0.07 * hl, 0.5 * hr, 0.55 * hr, BLK, 100, { n: 3, seg: 8 });
  if (has('bignose')) ell(m, ...hp(hl * 0.92, hr * 0.12, 0), 0.34 * hl, 0.5 * hr, 0.42 * hr, 10, 108, { n: 4, seg: 8 });
  if (has('tapir')) { tube(m, [hp(hl * 0.8, 0, 0), hp(hl * 1.0, -hr * 0.2, 0), hp(hl * 1.15, -hr * 0.55, 0)], [hr * 0.45, hr * 0.38, hr * 0.3], 10, 96, 8); }
  if (has('blunt')) ell(m, ...hp(hl * 0.95, 0, 0), 0.12 * hl, 0.6 * hr, 0.55 * hr, 10, 104, { n: 4, seg: 8 });
  // eyes + nostril
  for (const s of [-1, 1]) { ell(m, ...hp(hl * 0.36, hr * 0.28, s * hr * 0.66), hr * 0.12, hr * 0.12, hr * 0.1, BLK, 100, { n: 3, seg: 6 }); }
  if (!has('trunk')) for (const s of [-1, 1]) ell(m, ...hp(hl * 0.98, hr * 0.14, s * hr * 0.16), hr * 0.07, hr * 0.07, hr * 0.07, BLK, 100, { n: 2, seg: 5 });
  // ears
  const et = sp.ears, ep = (x, y, z) => hp(x, y, z);
  for (const s of [-1, 1]) {
    if (et === 'tri') tube(m, [ep(-0.02 * hl, 0.62 * hr, s * 0.5 * hr), ep(-0.12 * hl, 1.3 * hr, s * 0.62 * hr), ep(-0.16 * hl, 1.7 * hr, s * 0.66 * hr)], [0.26 * hr, 0.17 * hr, 0.02], 10, 92, 5);
    else if (et === 'leaf' || et === 'long') { const el = et === 'long' ? 2.4 : 1.35; tube(m, [ep(-0.02 * hl, 0.6 * hr, s * 0.5 * hr), ep(-0.1 * hl, 0.9 * hr + 0.5 * hr * el, s * 0.8 * hr), ep(-0.16 * hl, 0.9 * hr + 1.2 * hr * el, s * 0.95 * hr)], [0.3 * hr, 0.34 * hr, 0.04], 10, 88, 6); }
    else if (et === 'round') ell(m, ...ep(-0.04 * hl, 0.85 * hr, s * 0.58 * hr), 0.22 * hr, 0.3 * hr, 0.1 * hr, 10, 92, { n: 3, seg: 7 });
    else if (et === 'small') ell(m, ...ep(-0.02 * hl, 0.78 * hr, s * 0.55 * hr), 0.16 * hr, 0.22 * hr, 0.08 * hr, 10, 92, { n: 3, seg: 7 });
    else if (et === 'elephant') { ell(m, ...ep(-0.1 * hl, 0.2 * hr, s * 1.15 * hr), 0.1 * hl, 1.2 * hr, 1.0 * hr, 10, 92, { n: 4, seg: 10, rz: 0 }); }
  }
  // trunk + tusks
  if (has('trunk')) {
    const sc = D.S, P = [hp(hl * 0.78, -hr * 0.2, 0), hp(hl * 0.98, -hr * 0.9, 0), hp(hl * 1.0, -hr * 1.9, 0), hp(hl * 1.08, -hr * 2.9, 0), hp(hl * 1.28, -hr * 3.5, 0)];
    tube(m, P, [hr * 0.5, hr * 0.42, hr * 0.32, hr * 0.24, hr * 0.17], 10, 96, 8);
    for (const s of [-1, 1]) tube(m, [hp(hl * 0.7, -hr * 0.5, s * hr * 0.62), hp(hl * 0.98, -hr * 1.2, s * hr * 0.8), hp(hl * 1.35, -hr * 1.35, s * hr * 0.75), hp(hl * 1.65, -hr * 0.9, s * hr * 0.62)], [hr * 0.17, hr * 0.15, hr * 0.1, 0.012], BONE, 100, 6);
  } else if (has('tusksBig') || has('tusks')) { for (const s of [-1, 1]) tube(m, [hp(hl * 0.8, -hr * 0.4, s * hr * 0.42), hp(hl * 0.95, hr * 0.1, s * hr * 0.5), hp(hl * 0.98, hr * 0.62, s * hr * 0.52)], [hr * 0.12, hr * 0.09, 0.008], BONE, 100, 5); }
  // horns, antlers, ossicones
  const hornBase = (s, kind) => {
    const O = [0.05 * hl, 0.72 * hr, s * 0.38 * hr], R = hl;
    const pts = {
      short: [[0, 0, 0], [-0.08, 0.28, 0.07], [-0.12, 0.56, 0.12]], back: [[0, 0, 0], [-0.18, 0.4, 0.05], [-0.55, 0.62, 0.09], [-0.9, 0.5, 0.12]], curved: [[0, 0, 0], [0, 0.18, 0.4], [0.2, 0.4, 0.55], [0.36, 0.75, 0.42]],
      lyre: [[0, 0, 0], [-0.08, 0.5, 0.15], [-0.05, 0.95, 0.3], [0.1, 1.3, 0.3]], straight: [[0, 0, 0], [-0.3, 0.7, 0.06], [-0.62, 1.4, 0.1]], spiral: [[0, 0, 0], [-0.08, 0.5, 0.12], [-0.02, 0.95, 0.2], [-0.12, 1.4, 0.15]]
    }[kind] || []; if (!pts.length) return;
    const P = pts.map(p => hp(O[0] + p[0] * R, O[1] + p[1] * R, O[2] + s * p[2] * R)), rr = R * (kind === 'back' ? 0.09 : 0.07), n = P.length; tube(m, P, P.map((_, i) => Math.max(0.008, rr * (1 - i / (n - 0.6)))), BONE, 100, 6);
  };
  const hk = get('horns'); if (hk) for (const s of [-1, 1]) hornBase(s, hk);
  const an = get('antlers') || (fe.includes('antlers?') ? 'big' : null); if (an) for (const s of [-1, 1]) {
    const R = hl, O = [0.0, 0.78 * hr, s * 0.34 * hr], q = (x, y, z) => hp(O[0] + x * R, O[1] + y * R, O[2] + s * z * R);
    if (an === 'palm') { tube(m, [q(0, 0, 0), q(-0.05, 0.28, 0.3), q(0, 0.4, 0.4)], [0.07 * R, 0.065 * R, 0.05 * R], BONE, 100, 5); ell(m, ...q(0.03, 0.55, 0.62), 0.25 * R, 0.3 * R, 0.05 * R, BONE, 70, { n: 4, seg: 8 }); for (let i = 0; i < 5; i++) tube(m, [q(0.1 - i * 0.075, 0.5, 0.55 + i * 0.04), q(0.2 - i * 0.1, 0.88, 0.68 + i * 0.06)], [0.04 * R, 0.01], BONE, 80, 4); }
    else { const big = an === 'big'; tube(m, [q(0, 0, 0), q(-0.12, 0.5, 0.12), q(-0.08, 1.0, 0.28), q(0.14, 1.45, 0.34)], [0.07 * R, 0.06 * R, 0.045 * R, 0.014], BONE, 100, 5); for (const [px, py, pz, tx, ty, tz] of [[-0.1, 0.55, 0.14, 0.12, 0.95, 0.2], [-0.08, 0.95, 0.27, 0.22, 1.3, 0.4], [-0.1, 0.3, 0.1, 0.18, 0.5, 0.12]]) tube(m, [q(px, py, pz), q(tx, ty, tz)], [0.04 * R, 0.01], BONE, 96, 4); if (big) tube(m, [q(0.1, 1.35, 0.33), q(0.34, 1.5, 0.32)], [0.035 * R, 0.01], BONE, 96, 4); }
  }
  if (has('ossicones')) for (const s of [-1, 1]) { const b = hp(0.02 * hl, 0.9 * hr, s * 0.3 * hr), t = hp(-0.04 * hl, 1.9 * hr, s * 0.32 * hr); tube(m, [b, t], [0.12 * hr, 0.1 * hr], 10, 90, 5); ell(m, ...t, 0.2 * hr, 0.2 * hr, 0.2 * hr, 10, 60, { n: 3, seg: 6 }); }
  if (has('beard')) tube(m, [hp(hl * 0.8, -hr * 0.4, 0), hp(hl * 0.78, -hr * 1.0, 0), hp(hl * 0.72, -hr * 1.35, 0)], [hr * 0.15, hr * 0.12, 0.01], 10, 55, 5);
  if (has('facemask')) ell(m, ...hp(hl * 0.55, hr * 0.15, 0), hl * 0.4, hr * 0.7, hr * 0.62, 10, 45, { n: 4, seg: 8 });
};
function ahbird(m, D) {
  const { L, Hr, Wr, legH, has, sp } = D, turkey = has('turkey'), by = legH + Hr * 0.95, nx = D.nx, ny = Math.max(0.2, D.ny);
  const S = [L * 0.3, by + Hr * 0.3, 0]; // head part is drawn relative to this point
  const Ln = Math.hypot(nx, ny), rz = -Math.atan2(nx, ny), r0 = Hr * (turkey ? 0.42 : 0.5), r1 = Hr * (turkey ? 0.22 : 0.24);
  const R = []; for (let i = 0; i <= 5; i++) { const t = i / 5; R.push({ y: Ln * t, a: r0 + (r1 - r0) * t, b: (r0 + (r1 - r0) * t) * 0.9, s: 12, m: 100 }); }
  loft(m, R, { seg: 8, rz }); const hx = nx, hy = ny, hr = Hr * (turkey ? 0.22 : 0.3);
  ell(m, hx + hr * 0.4, hy + hr * 0.2, 0, hr * 1.4, hr, hr * 0.9, 12, 100, { n: 4, seg: 8 });
  tube(m, [[hx + hr * 1.5, hy + hr * 0.15, 0], [hx + hr * 2.4, hy + hr * 0.0, 0]], [hr * 0.4, hr * 0.06], turkey ? 20 : 25, 100, 6);
  for (const s of [-1, 1]) ell(m, hx + hr * 0.6, hy + hr * 0.45, s * hr * 0.8, hr * 0.2, hr * 0.2, hr * 0.15, BLK, 100, { n: 2, seg: 5 });
  if (turkey) tube(m, [[hx + hr * 1.3, hy - hr * 0.3, 0], [hx + hr * 1.5, hy - hr * 1.5, 0]], [hr * 0.22, hr * 0.28], 27, 100, 5);
}
PDEF.atail = (m, [type]) => {
  const D = adim(type), { L, sp, dkM } = D, t = sp.tail, ln = { none: 0, short: 0.1, up: 0.14, tuft: 0.42, long: 0.5, thin: 0.4, puff: 0.06, curl: 0.2 }[t] || 0.1;
  if (D.biped) return;
  if (t === 'none') { ell(m, -0.03, 0, 0, 0.05, 0.05, 0.05, 10, 100, { n: 3, seg: 6 }); return; }
  const l = L * ln, up = t === 'up' || t === 'curl', R0 = Math.max(0.025, D.Hr * 0.12 * (t === 'thin' ? 0.5 : 1));
  const P = up ? [[0, 0, 0], [-l * 0.5, l * 0.5, 0], [-l * 0.3, l * 1.1, 0]] : t === 'short' ? [[0, 0, 0], [-l * 0.7, -l * 0.15, 0], [-l * 1.0, -l * 0.5, 0]] : [[0, 0, 0], [-l * 0.35, -l * 0.25, 0], [-l * 0.5, -l * 0.65, 0], [-l * 0.5, -l * 1.0, 0]];
  tube(m, P, P.map((_, i) => R0 * (1 - i * 0.22)), 10, t === 'short' ? 130 : 96, 6);
  if (t === 'tuft' || t === 'thin' || t === 'long') { const e = P[P.length - 1]; ell(m, e[0], e[1] - l * 0.12, 0, R0 * 1.4, l * 0.22, R0 * 1.4, 10, dkM * 0.6, { n: 3, seg: 6 }); }
};
PDEF.aleg_u = (m, [type]) => { const D = adim(type), l = D.rootY * 0.52, r = D.lr; loft(m, [rg(0.16 * l, r * 1.7, r * 1.45, 10, 100), rg(-0.2 * l, r * 1.25, r * 1.15, 10, 100), rg(-l, r * 0.85, r * 0.85, 10, 96)], { seg: 7 }); };
PDEF.aleg_l = (m, [type]) => {
  const D = adim(type), l = D.rootY * 0.52, r = D.lr, ft = D.big;
  if (D.biped) { loft(m, [rg(0, r * 0.85, r * 0.85, 12, 100), rg(-l * 0.9, r * 0.6, r * 0.6, 12, 96), rg(-l, r * 1.3, r * 1.1, 12, 90)], { seg: 6 }); return; }
  loft(m, [rg(0.0, r * 0.85, r * 0.85, 10, 92), rg(-l * 0.55, r * 0.62, r * 0.62, 10, Math.min(100, D.dkM + 20)), rg(-l * 0.9, r * 0.72, r * 0.72, 10, Math.min(100, D.dkM + 10)), rg(-l * 0.93, ft ? r * 1.3 : r * 0.92, ft ? r * 1.3 : r * 0.92, BLK, 100), rg(-l, ft ? r * 1.3 : r * 0.9, ft ? r * 1.3 : r * 0.9, BLK, 100)], { seg: 7 });
};
// ---- drawing
const ease2 = t => t * t * (3 - 2 * t);
function drawAnimal(type, base, P) {
  const D = adim(type); if (!D) return false; const id = P.id | 0, sp = P.sp || 0, ph = P.ph || 0, T = P.T || 0, moving = sp > 0.12, rgb = D.rgb;
  const em = (key, Mx) => { const g = gpart(key); if (!g) return; M4.mul(base, Mx, tmpR); addInst(g, tmpR, 0, rgb[0], rgb[1], rgb[2]); };
  const bob = moving ? 0.03 * Math.abs(Math.sin(ph)) * sp : Math.sin(T * 1.3 + id) * 0.004, pitch = moving ? 0.025 * Math.sin(ph * 2) * sp : 0;
  const graze = (!moving && !P.dead && !D.sp.noGraze) ? ease2(Math.max(0, Math.min(1, (Math.sin(T * 0.37 + id * 2.3) - 0.05) / 0.5))) : 0;
  const S0 = D.S0, ctr = D.ctrY;
  M4.pivz(FL, 0, bob, 0, 0, ctr, pitch); em('abody:' + type, FL);
  const hpch = P.dead ? -0.5 : D.biped ? (moving ? 0.08 * Math.sin(ph * 2) : -graze * 0.9 + Math.sin(T * 1.9 + id) * 0.03) : (moving ? 0.07 * Math.sin(ph * 2 + 0.6) - 0.05 : -graze * 0.95 + Math.sin(T * 1.1 + id) * 0.025);
  const hs = D.biped ? [D.L * 0.3, D.legH + D.Hr * 1.25] : S0;
  M4.pivz(FL, hs[0], hs[1] + bob, 0, 0, 0, hpch); em('ahead:' + type, FL);
  if (!D.biped) { const sw = Math.sin(T * 2.4 + id) * (0.1 + 0.3 * sp); M4.pivz(FL, D.rump[0], D.rump[1] + bob, 0, 0, 0, 0.15 + sw * 0.5); em('atail:' + type, FL); }
  const l1 = D.rootY * 0.52, Sh = Math.max(0.1, D.rootY * 0.34), legs = D.biped ? [[-0.02 * D.L, -1, 1, 0], [-0.02 * D.L, 1, 1, Math.PI]] : [[D.L * 0.34, -1, 1, 0], [D.L * 0.34, 1, 1, Math.PI], [-D.L * 0.34, -1, 0, Math.PI], [-D.L * 0.34, 1, 0, 0]];
  const zo = D.biped ? D.Wr * 0.5 : D.Wr * 0.56, ry = D.biped ? D.legH * 0.95 : D.rootY;
  for (const [x, side, front, off] of legs) {
    const root = [x, ry + bob, side * zo], phi = ph + off; let ft;
    if (moving) ft = [x + Sh * Math.sin(phi), 0.02 + (0.05 + 0.22 * Math.min(1, sp)) * Math.max(0, Math.cos(phi)) * D.rootY * 0.5, side * zo]; else ft = [x + 0.01, 0.02, side * zo];
    if (P.dead) ft = [x + 0.1 * (front ? 1 : -1), ry * 0.4, side * (zo + 0.12)];
    const ik = ik2(root, ft, l1, l1, [D.biped ? 1 : front ? 1 : -1, 0.1, 0]);
    limbFrame(FL, root, V3.sub(ik.e, root), [1, 0, 0]); em('aleg_u:' + type, FL);
    limbFrame(FL, ik.e, V3.sub(ik.h, ik.e), [1, 0, 0]); em('aleg_l:' + type, FL);
  }
  return true;
}
// ================================================================ FAUNA 3 END

// ---------------------------------------------------------------- UI + lifecycle
const FIXA = new Float32Array(20 * 3);
function initGL() {
  const par = document.querySelector('#gameCanvas').parentElement;
  cv = document.createElement('canvas'); cv.id = 'canvas3d'; cv.tabIndex = 0; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:2;display:none;outline:none;touch-action:none';
  ov = document.createElement('canvas'); ov.id = 'overlay3d'; ov.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:3;display:none;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 58%,rgba(10,7,3,.34) 100%)';
  par.appendChild(cv); par.appendChild(ov); ovx = ov.getContext('2d');
  gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true }); if (!gl) throw new Error('This browser has no WebGL2');
  { const _up = gl.useProgram.bind(gl), GC = new WeakMap(); gl.useProgram = function (p) { _up(p); if (!p) return; let g = GC.get(p); if (g === undefined) { g = { a: gl.getUniformLocation(p, 'uGA'), s: gl.getUniformLocation(p, 'uGS'), h: gl.getUniformLocation(p, 'uGH'), b: gl.getUniformLocation(p, 'uBio'), at: gl.getUniformLocation(p, 'uAtm'), q: gl.getUniformLocation(p, 'uQL') }; GC.set(p, g); } const R = GRADES[LOOK.name] || GRADES.normal; if (g.a) { gl.uniform2f(g.a, R.a[0], R.a[1]); gl.uniform3f(g.s, R.s[0], R.s[1], R.s[2]); gl.uniform3f(g.h, R.h[0], R.h[1], R.h[2]); } if (g.b) gl.uniform1f(g.b, R.bio); if (g.at) gl.uniform2f(g.at, R.at[0], R.at[1]); if (g.q) gl.uniform1f(g.q, { low: 0, medium: 1, high: 2, ultra: 3 }[QUAL.name] || 2); }; }
  progI = mkProg(VS_INST, FS_INST); progS = mkProg(VS_SHADOW, FS_SHADOW); progT = mkProg(VS_TERR, FS_TERR); progW = mkProg(VS_WATER, FS_WATER);
  shTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, shTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SH, SH, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  shFBO = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shFBO); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shTex, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  FIX.forEach((h, i) => FIXA.set(hex3(h), i * 3));
  buildParts(); setupFam(); bindInput();
}
function loadModels(cb) {
  if (window.M3D) return cb(); if (loadingM) return; loadingM = true;
  const s = document.createElement('script'); s.src = 'packs/m3d.js?v=' + (window.SPR56_V || 1); s.onload = () => { loadingM = false; cb(); }; s.onerror = () => { loadingM = false; setMsg('Could not load packs/m3d.js (3D models). Is the packs folder next to the game?'); }; document.head.appendChild(s);
}
function setMsg(t) { const m = document.getElementById('msg3d'); if (m) { m.textContent = t; m.style.display = t ? 'block' : 'none'; } }
function detectLook() { try { const P = window.MAP29 && MAP29.TYPES && MAP29.TYPES[skirmishConfig.mapType]; const pal = P && P.pal; return PAL_TO_LOOK[pal] || 'normal'; } catch (e) { return 'normal'; } }
function enter() {
  try { if (BUILDING_DEFS.market) try { if (window.__hook28) Object.keys(UNIT_DEFS).forEach(k => { const d = Object.getOwnPropertyDescriptor(UNIT_DEFS[k], 'icon'); if (d && !d.get) window.__hook28(UNIT_DEFS[k], 'unit', k); }); } catch (e) { } try { Object.keys(UNIT_DEFS).forEach(k => { const d = UNIT_DEFS[k]; if (d.isRanged && !d.projKind && !d.isSiege && !d.naval) { const L = look2(k, 'player'); if (L && (L.w === 'gun' || (L.kind && L.kind.indexOf('gun_') === 0)) && !d.splash) d.projKind = 'shot'; } }); } catch (e) { } try { if (!window.__cbRot75) { window.__cbRot75 = 1; const _cb75 = createBuilding; createBuilding = function (type, owner, x, y, built) { const b = _cb75.apply(this, arguments); try { if (b && owner === 'player' && built === false && !ISWALL(type)) b.rot = E3.placeRot | 0; if (b && type === 'mining_camp' && built === false) { let best = null, bd = 85 * 85; for (const r of resourcesList) { if (!(r.type === 'gold' || r.type === 'stone' || r.type === 'iron' || r.type === 'coal') || r.amount <= 0) continue; const d = (r.x - b.x) ** 2 + (r.y - b.y) ** 2; if (d < bd) { bd = d; best = r; } } if (best) { b.x = best.x; b.y = best.y; best.radius = Math.max(best.radius || 0, (b.size || 68) / 2 + 2); } } } catch (e) { } return b; }; } } catch (e) { } BUILDING_DEFS.market.ageReq = 0; } catch (e) { }
  if (typeof gameStarted === 'undefined' || !gameStarted) { return; }
  loadModels(() => {
    try {
      if (!gl) initGL(); setupFam();
      if (!T3.vao || T3.grid !== mapGrid) terrainBuild();
      const vw = VWc(), vh = VHc();
      cam.tx = (camera.x + vw / 2) * SC; cam.tz = (camera.y + vh / 2) * SC; E3._lx = camera.x + vw / 2; E3._ly = camera.y + vh / 2;
      if (!E3.lookSet) { LOOK.name = detectLook(); } applyBiome();
      if (!E3._viewSet) { E3._viewSet = 1; setView('rts'); }
      ready = true; on = true; setTimeout(() => { try { updateSelectionUI(); } catch (e) { } }, 400); cv.style.display = 'block'; ov.style.display = 'block'; ui.style.display = 'flex'; canvas.style.visibility = 'hidden'; cv.focus(); syncUI(); setMsg('');
    } catch (e) { console.error(e); setMsg('3D view could not start: ' + e.message); ui && (ui.style.display = 'flex'); }
  });
}
function syncUI() { if (!ui) return; const s = ui.querySelector('#sel3d'); if (s) s.value = LOOK.name; const r = ui.querySelector('#rev3d'); if (r) r.textContent = reveal ? 'Fog: off' : 'Fog: on'; }
const QUAL = { name: (function () { try { return localStorage.getItem('eaw_q3') || 'high'; } catch (e) { return 'high'; } })() };
function setQuality(n) { QUAL.name = n; try { localStorage.setItem('eaw_q3', n); } catch (e) { } try { resize(true); } catch (e) { } }
function setView(n) { const V = { rts: [0.95, 70, 0], low: [1.3, 28, 0], top: [0.25, 120, 0], tilt: [1.05, 46, 0.5] }[n]; if (V) { cam.pol = V[0]; cam.D = V[1]; cam.az = V[2]; } }
function mkUI() {
  const par = document.querySelector('#gameCanvas').parentElement;
  ui = document.createElement('div'); ui.id = 'ui3d'; ui.style.cssText = 'position:absolute;left:10px;bottom:10px;z-index:8;display:none;flex-direction:column;gap:6px;font:600 12px Georgia,serif;color:#f6e3b0;max-width:260px';
  const btn = 'background:linear-gradient(#4a3418,#2b1d0c);color:#f6e3b0;border:1px solid #c99a3b;border-radius:4px;padding:4px 9px;cursor:pointer;font:700 12px Georgia,serif';
  ui.innerHTML = `<div id="msg3d" style="display:none;background:rgba(120,30,20,.9);border:1px solid #f0a090;border-radius:4px;padding:5px 8px;font-weight:400"></div>`;
  par.appendChild(ui);
  injectSettings();
}
function injectSettings() {
  const go = () => {
    const m = document.getElementById('settings-modal'); if (!m) return; if (m.querySelector('#v3d-box')) return;
    let host = m.querySelector('.space-y-4');
    const tabs = m.querySelector('.s22-tabs'), body = m.querySelector('.s22-body');
    if (tabs && body) { const ts = [...tabs.children]; let k = ts.findIndex(t => /graphic|display|video|view/i.test(t.textContent)); if (k < 0) k = 0; host = body.children[k] || body.firstElementChild; }
    if (!host) return;
    const btn = 'background:linear-gradient(#4a3418,#2b1d0c);color:#f6e3b0;border:1px solid #c99a3b;border-radius:4px;padding:4px 10px;cursor:pointer;font:700 12px Georgia,serif;margin-right:4px';
    const box = document.createElement('div'); box.id = 'v3d-box'; box.className = 'vellum-inset rounded-lg p-3 border border-amber-800/60';
    box.innerHTML = `<div class="block font-medieval text-xs text-amber-300 uppercase mb-1">Camera view</div>
      <div style="margin-bottom:6px"><button style="${btn}" data-v="rts">RTS</button><button style="${btn}" data-v="low">Low</button><button style="${btn}" data-v="tilt">Angle</button><button style="${btn}" data-v="top">Top</button></div>
      <div class="block font-medieval text-xs text-amber-300 uppercase mb-1">Graphics quality</div>
      <select id="q3d" class="w-full bg-stone-950 border border-amber-700/80 rounded px-2.5 py-1.5 font-ui text-xs text-amber-100"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="ultra">Ultra</option></select>
      <div style="font-weight:400;opacity:.7;font-size:11px;margin-top:6px;line-height:1.35">Click/drag: select · Right-click: order · Middle-drag or Q/E: turn · PgUp/PgDn: tilt · Wheel: zoom · WASD: move</div>`;
    host.appendChild(box);
    box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => setView(b.dataset.v));
    const q = box.querySelector('#q3d'); q.value = QUAL.name; q.onchange = () => setQuality(q.value);
  };
  setInterval(go, 2000);
}
// ---------------------------------------------------------------- hook into the game loop
let entering = 0;
function wrapRender() {
  const orig = window.renderGame; if (!orig || orig.__e3) return;
  const w = function () {
    const started = typeof gameStarted !== 'undefined' && gameStarted;
    if (!started) { if (on) { on = false; if (cv) { cv.style.display = 'none'; ov.style.display = 'none'; } if (ui) ui.style.display = 'none'; } return orig.apply(this, arguments); }
    if ((!on || T3.grid !== mapGrid) && !entering) { entering = 1; setTimeout(() => { entering = 0; }, 2500); enter(); }
    if (on && ready) { try { render3D(performance.now()); } catch (e) { console.error(e); setMsg('3D view error: ' + e.message); } }
  };
  w.__e3 = 1; window.renderGame = w;
}
function boot() { mkUI(); wrapRender(); setTimeout(wrapRender, 1500); setTimeout(wrapRender, 4000); }
E3.enter = enter; E3.cam = cam; E3.setView = setView; E3.setLook = n => { LOOK.name = n; E3.lookSet = true; applyBiome(); syncUI(); };
E3.addCorpse = (type, owner, x, y, yaw, id) => { corpses.push({ p: { type, owner, x, y, yaw: yaw || 0, id: id || (9000 + corpses.length), hp: 1, ph: 0 }, t: 0.6, hold: 1, dir: 1 }); }; E3.clearCorpses = () => { corpses.length = 0; trk.clear(); }; E3.isOn = () => on; E3.reveal = v => { reveal = !!v; syncUI(); }; E3.look = look; E3.T3 = T3;
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
