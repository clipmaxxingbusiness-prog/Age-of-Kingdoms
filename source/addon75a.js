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
  normal: { g1: '#5f9a3c', g2: '#86b04c', dirt: '#a08458', sand: '#d2c18c', rock: '#7e7a70', fol: [1, 1, 1], sky: '#a9cde6', fog: '#bcd6e6', water: '#3f86b3', sun: [1.0, 0.94, 0.82], exp: 1.0 },
  autumn: { g1: '#a08a34', g2: '#c9a43c', dirt: '#8f6a3c', sand: '#cdb27a', rock: '#7a7064', fol: [1.75, 0.82, 0.30], sky: '#d6c7a6', fog: '#dccaa2', water: '#4a7d96', sun: [1.0, 0.86, 0.68], exp: 1.0 },
  jungle: { g1: '#2f7d33', g2: '#4f9f3a', dirt: '#7c5c36', sand: '#c4b57e', rock: '#66705f', fol: [0.78, 1.18, 0.72], sky: '#9fd0c8', fog: '#a9d2c2', water: '#2f8a86', sun: [0.95, 1.0, 0.82], exp: 0.95 },
  snow:   { g1: '#dfe7ef', g2: '#f2f6fa', dirt: '#9aa0a6', sand: '#c8ccd2', rock: '#8b9097', fol: [0.85, 0.95, 1.0], sky: '#c4d4e6', fog: '#d4e0ec', water: '#4a7fa8', sun: [0.92, 0.96, 1.0], exp: 1.05 },
  desert: { g1: '#cdb274', g2: '#dcc487', dirt: '#b08a52', sand: '#e1cf9b', rock: '#a58c6a', fol: [1.2, 1.05, 0.55], sky: '#e3d2a8', fog: '#e8d8b0', water: '#3f9aa6', sun: [1.0, 0.92, 0.74], exp: 1.05 },
  dusk:   { g1: '#4d7a3e', g2: '#6f8f46', dirt: '#7e6446', sand: '#b9a67c', rock: '#6c6a70', fol: [0.95, 0.85, 0.7], sky: '#e0a77f', fog: '#d9a07c', water: '#3b6f94', sun: [1.0, 0.62, 0.36], exp: 0.9 }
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
`;
const VS_INST = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec3 aCol; layout(location=3) in vec2 aSl;
layout(location=4) in vec4 aM0; layout(location=5) in vec4 aM1; layout(location=6) in vec4 aM2; layout(location=7) in vec4 aM3; layout(location=8) in vec4 aInst;
uniform mat4 uVP; uniform mat4 uLVP; uniform float uQ; uniform vec3 uFam[216]; uniform vec3 uFix[20]; uniform vec3 uFol;
out vec3 vC; out vec3 vN; out vec3 vW; out vec4 vL;
void main(){
  mat4 M=mat4(aM0,aM1,aM2,aM3); vec4 wp=M*vec4(aPos*uQ,1.0);
  float s=aSl.x; float m=aSl.y*0.01; vec3 c=aCol;
  if(s>0.5 && s<9.5) c=uFam[int(aInst.x)*9+int(s+0.5)-1]*m;
  else if(s>9.5 && s<10.5) c=aInst.yzw*m;
  else if(s>10.5 && s<11.5) c=aCol*uFol;
  else if(s>11.5) c=uFix[int(s+0.5)-12]*m;
  vC=pow(clamp(c,0.0,1.0),vec3(2.2)); vN=normalize(mat3(M)*aNrm); vW=wp.xyz; vL=uLVP*wp; gl_Position=uVP*wp;
}`;
const VS_SHADOW = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos; layout(location=4) in vec4 aM0; layout(location=5) in vec4 aM1; layout(location=6) in vec4 aM2; layout(location=7) in vec4 aM3;
uniform mat4 uLVP; uniform float uQ;
void main(){ mat4 M=mat4(aM0,aM1,aM2,aM3); gl_Position=uLVP*(M*vec4(aPos*uQ,1.0)); }`;
const FS_SHADOW = `#version 300 es
precision mediump float; out vec4 o; void main(){ o=vec4(1.0); }`;
const LIGHT_FN = `
uniform highp sampler2DShadow uSh; uniform float uTexel; uniform vec3 uSunDir, uSunCol, uSkyCol, uGndCol, uFogCol, uCamPos; uniform float uFogN, uFogF, uExp, uAmb, uSunI;
float shadowAt(vec4 l, float ndl){
  vec3 p=l.xyz/l.w*0.5+0.5; if(p.z>=1.0||p.x<0.0||p.x>1.0||p.y<0.0||p.y>1.0) return 1.0;
  float b=0.0016+0.0022*(1.0-ndl); float s=0.0;
  for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) s+=texture(uSh, vec3(p.xy+vec2(float(i),float(j))*uTexel, p.z-b));
  return s/9.0;
}
vec3 shade(vec3 c, vec3 n, vec3 w, vec4 l){
  float ndl=max(dot(n,uSunDir),0.0); float sh=shadowAt(l,ndl);
  vec3 amb=mix(uGndCol,uSkyCol,n.y*0.5+0.5)*uAmb;
  vec3 col=c*(amb+uSunCol*uSunI*ndl*sh);
  float d=length(w-uCamPos); float f=smoothstep(uFogN,uFogF,d);
  col=mix(col,pow(uFogCol,vec3(2.2)),f);
  return col;
}`;
const FS_INST = `#version 300 es
precision highp float;
in vec3 vC; in vec3 vN; in vec3 vW; in vec4 vL; out vec4 o;
${LIGHT_FN}
${GLSL_COMMON}
void main(){ vec3 n=normalize(vN); vec3 col=shade(vC,n,vW,vL); o=vec4(pow(aces(col*uExp),vec3(1.0/2.2)),1.0); }`;
const VS_TERR = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec4 aMat;
uniform mat4 uVP; uniform mat4 uLVP;
out vec3 vN; out vec3 vW; out vec4 vL; out vec4 vMat;
void main(){ vN=aNrm; vW=aPos; vMat=aMat; vL=uLVP*vec4(aPos,1.0); gl_Position=uVP*vec4(aPos,1.0); }`;
const FS_TERR = `#version 300 es
precision highp float;
in vec3 vN; in vec3 vW; in vec4 vL; in vec4 vMat; out vec4 o;
uniform vec3 uG1,uG2,uDirt,uSand,uRock; uniform sampler2D uFog; uniform vec2 uMapSize; uniform float uReveal; uniform float uTime;
${LIGHT_FN}
${GLSL_COMMON}
float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
void main(){
  vec3 n=normalize(vN); vec2 p=vW.xz;
  float n1=vn(p*0.045), n2=vn(p*0.35), n3=vn(p*1.7), n4=vn(p*5.0);
  vec3 grass=mix(uG1,uG2,clamp(n1*0.9+n2*0.35,0.0,1.0)); grass*=0.86+0.28*n3; grass*=0.93+0.14*n4;
  vec3 dirt=uDirt*(0.84+0.3*n2)*(0.94+0.12*n4);
  vec3 sand=uSand*(0.9+0.16*n3);
  float wd=clamp(vMat.x+vMat.y+vMat.z,0.0,1.0);
  vec3 c=grass*vMat.x+dirt*vMat.y+sand*vMat.z; c/=max(wd,0.001); c=mix(grass,c,step(0.001,wd));
  // dirt patches wander across open grass
  float dp=smoothstep(0.66,0.78,vn(p*0.06+7.0)); c=mix(c,dirt*0.98,dp*0.55*vMat.x);
  // shores are sandy, steep bits are rocky
  c=mix(c,sand,(1.0-smoothstep(-0.3,0.25,vW.y))*0.95);
  c=mix(c,uRock*(0.8+0.3*n3),(1.0-smoothstep(0.62,0.80,n.y))*0.85);
  c=mix(c,uRock*(0.6+0.3*n3)*0.8,1.0-smoothstep(-1.2,-0.2,vW.y));      // lake bed
  vec3 lc=pow(clamp(c,0.0,1.0),vec3(2.2));
  vec3 col=shade(lc,n,vW,vL);
  float fg=texture(uFog,vW.xz/uMapSize).r; fg=mix(fg,1.0,uReveal);
  col*=mix(0.0,1.0,smoothstep(0.05,0.45,fg))*mix(0.5,1.0,smoothstep(0.55,0.95,fg));
  o=vec4(pow(aces(col*uExp),vec3(1.0/2.2)),1.0);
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
void main(){
  vec2 p=vW.xz; float t=uTime;
  vec3 n=normalize(vec3(sin(p.x*1.7+t*1.2)*0.12+sin(p.y*0.9-t*0.8)*0.08, 1.0, cos(p.y*1.5+t*1.0)*0.12+cos(p.x*0.8+t*0.7)*0.08));
  vec3 V=normalize(uCamPos-vW); float fr=pow(1.0-max(dot(n,V),0.0),3.0);
  vec3 R=reflect(-uSunDir,n); float sp=pow(max(dot(R,V),0.0),90.0);
  vec3 base=pow(uWater,vec3(2.2)); vec3 sky=pow(uFogCol,vec3(2.2));
  vec3 col=mix(base*0.8,sky,0.18+0.5*fr)+vec3(1.0,0.95,0.8)*sp*1.4;
  float foam=(1.0-smoothstep(0.0,0.30,vD))*(0.55+0.45*sin(p.x*3.0+p.y*2.0+t*2.0));
  col=mix(col,vec3(0.95),clamp(foam,0.0,0.7));
  float a=smoothstep(0.0,0.35,vD)*0.82+0.14; a=mix(a,1.0,0.0); if(vD<=0.0) discard;
  float d=length(vW-uCamPos); col=mix(col,sky,smoothstep(uFogN,uFogF,d));
  float fg=texture(uFog,vW.xz/uMapSize).r; fg=mix(fg,1.0,uReveal); col*=mix(0.0,1.0,smoothstep(0.05,0.45,fg))*mix(0.5,1.0,smoothstep(0.55,0.95,fg));
  o=vec4(pow(aces(col*uExp),vec3(1.0/2.2)),a);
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
// ---------------------------------------------------------------- unit classification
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
}
function gY(gx, gy) {     // ground height at game coordinates
  if (!T3.h) return 0;
  const sp = T3.sp, fx = Math.max(0, Math.min(T3.vx - 1.001, gx * SC / sp)), fz = Math.max(0, Math.min(T3.vz - 1.001, gy * SC / sp)), i = fx | 0, j = fz | 0, tx = fx - i, tz = fz - j, h = T3.h, vx = T3.vx;
  return (h[j * vx + i] * (1 - tx) + h[j * vx + i + 1] * tx) * (1 - tz) + (h[(j + 1) * vx + i] * (1 - tx) + h[(j + 1) * vx + i + 1] * tx) * tz;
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
function bgeo(b) { if (isVic()) { const g = geo('bv_' + b.type); if (g) return g; } return geo('b_' + (b.type === 'town_center' ? tcKey(b) : b.type)) || geo('b_' + b.type); }
function gatherBuildings() {
  for (const b of buildings) {
    if (!reveal && fogAt(b.x, b.y) < 1 && !isAlly(b.owner)) continue;
    const g = bgeo(b); if (!g) continue;
    const gx = b.x * SC, gz = b.y * SC, gy = gY(b.x, b.y), sz = (b.size || g.size || 60) * SC * 1.08 / (g.fp || 8), prog = b.built === false ? Math.max(0.12, (b.buildProgress || 0) / (b.buildTime || 1)) : 1;
    if (!inView(gx, gy + 3, gz, g.fp * sz)) continue;
    let yaw = -((b.rot | 0) % 8) * Math.PI / 4;
    if (ISWALL(b.type)) yaw = wallYaw(b);
    M4.trs(tmpM, gx, gy - 0.12, gz, yaw, sz, sz * (0.25 + 0.75 * prog), sz);
    const t = teamRGB(b.owner); addInst(g, tmpM, famOf(b.owner), t[0], t[1], t[2]);
    if (b.maxHp && b.hp > 0 && (b.hp < b.maxHp * 0.99 || b.built === false)) { const hh = g.h * sz + 1.2, fr = b.built === false ? prog : b.hp / b.maxHp; hpBars.push([gx, gy + hh, gz, fr, b.built === false ? '#fbbf24' : (isAlly(b.owner) ? '#4ade80' : '#f87171')]); }
  }
}
function tcKey(b) { const a = typeof factions !== 'undefined' && factions[b.owner] ? (factions[b.owner].age | 0) : 3; return a <= 1 ? 'town_center_a1' : a === 2 ? 'town_center_a2' : a >= 4 ? 'town_center_a4' : 'town_center'; }
function isAlly(o) { try { return o === 'player' || isAllied(o, 'player'); } catch (e) { return false; } }
function wallYaw(b) { let h = 0, v = 0; for (const o of buildings) { if (o === b || !ISWALL(o.type)) continue; const dx = Math.abs(o.x - b.x), dy = Math.abs(o.y - b.y); if (dx < 70 && dy < 20) h++; else if (dy < 70 && dx < 20) v++; } return v > h ? Math.PI / 2 : 0; }
const TREEN = { oak: 3, maple: 3, pine: 3, snowpine: 2, snowfir: 2, birch: 2, palm: 2, acacia: 2, jungle: 2, banyan: 2 };
function gatherResources() {
  for (const r of resourcesList) {
    if (!reveal && fogAt(r.x, r.y) < 1) continue;
    let key, sc = 1, yawv = hash2(r.id | 0, 7) * 6.28;
    if (r.type === 'wood') { let k = r.tree29 || (window.TREES29 && TREES29.treeKind ? TREES29.treeKind(r) : 'oak'); if (!TREEN[k]) k = 'oak'; const n = TREEN[k]; key = 'p_' + k + (((r.treeV29 | 0) + (r.id | 0)) % n); sc = 0.62 + 0.3 * hash2(r.id | 0, 3); }
    else if (r.type === 'gold') { key = 'p_gold'; sc = 1.1; } else if (r.type === 'stone') { key = 'p_stone' + ((r.id | 0) % 2 ? '1' : ''); sc = 1.15; }
    else if (r.type === 'iron') { key = 'p_iron'; sc = 1.1; } else if (r.type === 'coal') { key = 'p_coal'; sc = 1.1; }
    else if (r.type === 'food') { key = 'p_food' + ((r.berry29 === 'blueberry' || (window.TREES29 && TREES29.berryKind && TREES29.berryKind(r) === 'blueberry')) ? 1 : 0); sc = 0.62; }
    else if (r.type === 'carcass') { const gx = r.x * SC, gz = r.y * SC, gy = gY(r.x, r.y); if (!inView(gx, gy + 1, gz, 4)) continue; const D = adim(r.animalType); if (D) { const S = UNIT_K * D.S * 0.9 * (0.75 + 0.25 * Math.max(0, Math.min(1, (r.amount || 1) / (r.maxAmount || 1)))); M4.trs(tmpM, gx, gy + D.Hr * S * 0.9, gz, yawv, S, S, S); const rx = new Float32Array(16); rx[0] = 1; rx[5] = 0.12; rx[6] = 0.99; rx[9] = -0.99; rx[10] = 0.12; rx[15] = 1; M4.mul(tmpM, rx, tmpB); drawAnimal(r.animalType, new Float32Array(tmpB), { id: r.id, sp: 0, ph: 0, T, dead: 1 }); continue; }
      const g = geo(ANIM_MODEL[r.animalType] || 'a_deer'); if (!g) continue; const s0 = 0.55 + 0.3 * Math.max(0, Math.min(1, (r.amount || 1) / (r.maxAmount || 1))); M4.trs(tmpM, gx, gy + 0.3, gz, yawv, s0, s0, s0); const rx = new Float32Array(16); rx[0] = 1; rx[5] = 0; rx[6] = 1; rx[9] = -1; rx[10] = 0; rx[15] = 1; M4.mul(tmpM, rx, tmpB); addInst(g, tmpB, 0, 0, 0, 0); continue; }
    else continue;
    const g = geo(key); if (!g) continue; const gx = r.x * SC, gz = r.y * SC, gy = gY(r.x, r.y);
    if (!inView(gx, gy + 3, gz, 6)) continue;
    const amt = r.maxAmount ? Math.max(0.55, r.amount / r.maxAmount) : 1; if (r.type !== 'wood') sc *= 0.7 + 0.3 * amt;
    M4.trs(tmpM, gx, gy - 0.05, gz, yawv, sc, sc, sc); addInst(g, tmpM, 0, 0, 0, 0);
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
PDEF.torso = (m, [kind]) => {
  const T = 10, MT = 14, LT = 21, SK = 12, GD = 20;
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
PDEF.head = (m, [kind, hair, skin]) => {
  hair = hair == null ? 18 : hair; const SK = 12, sm = SKINM[skin | 0] || 100, MT = 14, T = 10, LT = 21, WH = 19, GD = 20, DK = 13, LC = 16;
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
const HEADV = { bare: 1, cap: 1, helm: 1, kettle: 1, great: 1, turban: 1, hood: 1, straw: 1, feather: 1, crown: 1, coif: 1 };
const rotY = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; };

// ================================================================ human drawing
function drawHuman(owner, L, base, P, sit) {
  const st = teamRGB(owner), id = P.id | 0, hair = HAIR[Math.floor(hash2(id, 21) * 3) % 3], skin = Math.floor(hash2(id, 22) * 2) % 2;
  const kind = TORSO_KIND[L.torso] || 'tunic', hk = ((L.head || 'head_helm').replace('head_', '')), HK = HEADV[hk] ? hk : 'helm', slv = SLV[kind] || 10;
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
  const TMx = FR; TMx.set([XT[0], XT[1], XT[2], 0, YT[0], YT[1], YT[2], 0, ZT[0], ZT[1], ZT[2], 0, OT[0], OT[1], OT[2], 1]); em('torso:' + kind, TMx);
  const hyaw = moving ? 0 : Math.sin(T * 0.55 + id * 1.7) * 0.35 * (atk != null ? 0.2 : 1) + (pose.bow && pose.bow.drawn != null ? 0.5 : 0);
  const hb = tp([0, 0.8, 0]), hX = rotY(XT, hyaw), hZ = rotY(ZT, hyaw);
  FL.set([hX[0], hX[1], hX[2], 0, YT[0], YT[1], YT[2], 0, hZ[0], hZ[1], hZ[2], 0, hb[0], hb[1], hb[2], 1]); em('head:' + HK + ':' + hair + ':' + skin, FL);
  if (pose.bow || L.w === 'bow') { const q = tp([-0.2, 0.42, 0.14]); axisFrame(FL, q, td([1, 0, 0]), td([-0.3, 1, 0.2])); em('quiver', FL); }
  // ---- legs
  const legSlot = L.leg === 'leg_mail' ? 14 : 13, boot = 21;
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
  const handSlot = kind === 'plate' ? 14 : 12, wKey = L.w === 'bow' ? 'w_bow' : L.w === 'bomb' ? 'w_bomb' : 'w_' + L.w;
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
const UNIT_K = 1.3;
const RES_COL = { food: '#d94a4a', wood: '#7a5230', gold: '#d6b04a', stone: '#9a9a9a', iron: '#6f777f', coal: '#222' };
function gatherUnits() {
  const seen = new Set();
  for (const u of units) {
    seen.add(u.id);
    const friendly = isAlly(u.owner);
    if (!reveal && !friendly && fogAt(u.x, u.y) < 2) { const tt0 = trk.get(u.id); if (tt0) { tt0.x = u.x; tt0.y = u.y; tt0.seen = frameN; } continue; }
    const L = look(u.type);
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
    // attack animation from the game's own cooldown
    const attacking = u.state === 'attacking' && u.attackCooldown !== undefined;
    const per = Math.max(0.6, (u.rof ? 1 / u.rof : 1.3)); let k = 0, on = false, r = 0.2, pp = 0;
    if (attacking) { const cd = Math.max(0, u.attackCooldown || 0); if (cd > (t.lastCd || 0) + 0.01) t.cdMax = cd; const cm = Math.max(0.4, t.cdMax || cd || 1); pp = 1 - Math.min(1, cd / cm); const ph0 = 1 - Math.min(1, cd / per); if (cd !== t.lastCd && cd > t.lastCd) t.atkT = 0; t.lastCd = cd; t.atkT += dtF; on = true; k = Math.min(1, ph0 / 0.55); r = k < 0.35 ? 0.4 + (2.7 - 0.4) * (k / 0.35) : 2.7 - (2.7 - 0.45) * ((k - 0.35) / 0.65); if (L.w === 'bow' || L.w === 'xbow' || L.w === 'gun') { r = 1.2; } }
    else t.lastCd = u.attackCooldown || 0;
    if (F) { on = F.atk != null; pp = F.atk || 0; k = Math.min(1, pp / 0.55); }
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
    const c = corpses[i]; c.t += dtF; if (c.t > 14) { corpses.splice(i, 1); continue; }
    const p = c.p, L = look(p.type); if (L.cls === 'ship' || L.cls === 'siege') { if (c.t > 3) { corpses.splice(i, 1); } continue; }
    const fall = Math.min(1, c.t / 0.55), ease = fall * fall * (3 - 2 * fall), sink = c.t > 9 ? (c.t - 9) * 0.35 : 0;
    const gx = p.x * SC, gz = p.y * SC, gy = gY(p.x, p.y) - sink; if (!inView(gx, gy + 1, gz, 4)) continue;
    const base = new Float32Array(16); const psc = p.sc || 1.3; M4.trs(tmpM, gx, gy + 0.1 * ease, gz, p.yaw, psc, psc, psc);
    const c1 = Math.cos(-1.45 * ease), s1 = Math.sin(-1.45 * ease); const rot = new Float32Array(16); rot[0] = c1; rot[1] = s1; rot[4] = -s1; rot[5] = c1; rot[10] = 1; rot[15] = 1; M4.mul(tmpM, rot, base);
    drawRig(p.owner, L, base, { walk: 0, ph: p.ph || 0, sp: 0, S: 0.3, Sh: 0.4, T, id: p.id, dt: dtF, t: null, dead: ease, A: { on: false, k: 0, r: 0, tx: 0, p: 0 }, work: false, wk: 0, carry: false, cast: false });
  }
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
    const g = PARTS[big ? (p.kind === 'cannon' ? 'ball' : 'rock') : 'arrow']; if (!g) continue;
    if (!inView(gx, gy, gz, 3)) continue;
    M4.trs(tmpM, gx, gy, gz, yaw, big ? 1 : 1.0, 1, 1);
    if (!big) { const c = Math.cos(Math.atan(slope)), s = Math.sin(Math.atan(slope)); const rot = new Float32Array(16); rot[0] = c; rot[1] = s; rot[4] = -s; rot[5] = c; rot[10] = 1; rot[15] = 1; M4.mul(tmpM, rot, tmpB); addInst(g, tmpB, 0, 0, 0, 0); } else addInst(g, tmpM, 0, 0, 0, 0);
  }
}
let hpBars = [];
// ---------------------------------------------------------------- frame
function resize() {
  const par = cv.parentElement, w = par.clientWidth, h = par.clientHeight, d = Math.min(window.devicePixelRatio || 1, 1.75);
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
  const sd = [-0.45, 0.78, 0.42], sl = Math.hypot(...sd), SD = sd.map(v => v / sl);
  const R = Math.max(30, Math.min(150, cam.D * 0.78 + 14)); const tx = cam.tx, tz = cam.tz;
  const lv = M4.look([tx + SD[0] * 200, ty0 + SD[1] * 200, tz + SD[2] * 200], [tx, ty0, tz], [0, 1, 0]);
  const lp = M4.ortho(-R, R, -R, R, 20, 420); const lvp = M4.mul(lp, lv);
  // snap the shadow frustum to texels so it does not swim when the camera moves
  const tsz = 2 * R / SH; const o = [lvp[12], lvp[13]]; lvp[12] = Math.round(lvp[12] * SH / 2) / (SH / 2); lvp[13] = Math.round(lvp[13] * SH / 2) / (SH / 2);
  // gather
  for (const b of batches.keys()) b.cnt = 0; batches.clear(); hpBars = [];
  if (T3.fogData && frameN % 6 === 1) fogUpdate();
  updGhost(); gatherBuildings(); ghostInst(); gatherResources(); gatherAnimals(); gatherUnits(); gatherProjectiles();
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  // ---- shadow pass
  gl.bindFramebuffer(gl.FRAMEBUFFER, shFBO); gl.viewport(0, 0, SH, SH); gl.clear(gl.DEPTH_BUFFER_BIT); gl.colorMask(false, false, false, false);
  gl.useProgram(progS); gl.uniformMatrix4fv(progS.u.uLVP, false, lvp); gl.disable(gl.CULL_FACE); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
  for (const g of batches.keys()) { if (!g.cnt) continue; upload(g); gl.uniform1f(progS.u.uQ, g.q); gl.bindVertexArray(g.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, g.n, g.cnt); }
  gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  // ---- main pass
  gl.viewport(0, 0, W, H); const sk = hex3(B.fog); gl.clearColor(sk[0] * 0.8, sk[1] * 0.85, sk[2] * 0.95, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const uni = (p) => {
    const u = p.u; if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, vpM); if (u.uLVP) gl.uniformMatrix4fv(u.uLVP, false, lvp);
    if (u.uSunDir) gl.uniform3fv(u.uSunDir, SD); if (u.uSunCol) gl.uniform3fv(u.uSunCol, B.sun); if (u.uSkyCol) gl.uniform3fv(u.uSkyCol, lin(hex3('#bcd4f0')).map((v, i) => v * [0.95, 1, 1.1][i]));
    if (u.uGndCol) gl.uniform3fv(u.uGndCol, lin(hex3('#8a7a55'))); if (u.uFogCol) gl.uniform3fv(u.uFogCol, hex3(B.fog)); if (u.uCamPos) gl.uniform3fv(u.uCamPos, camPos);
    if (u.uFogN) gl.uniform1f(u.uFogN, 110 + cam.D * 1.2); if (u.uFogF) gl.uniform1f(u.uFogF, 360 + cam.D * 2.5); if (u.uExp) gl.uniform1f(u.uExp, B.exp * 1.1); if (u.uAmb) gl.uniform1f(u.uAmb, 0.85); if (u.uSunI) gl.uniform1f(u.uSunI, 2.3);
    if (u.uTexel) gl.uniform1f(u.uTexel, 1 / SH); if (u.uSh) gl.uniform1i(u.uSh, 5); if (u.uTime) gl.uniform1f(u.uTime, T);
  };
  gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, shTex);
  // terrain
  gl.useProgram(progT); uni(progT);   gl.uniform3fv(progT.u.uG1, hex3(B.g1)); gl.uniform3fv(progT.u.uG2, hex3(B.g2)); gl.uniform3fv(progT.u.uDirt, hex3(B.dirt)); gl.uniform3fv(progT.u.uSand, hex3(B.sand)); gl.uniform3fv(progT.u.uRock, hex3(B.rock));
  gl.uniform2f(progT.u.uMapSize, MAP_WIDTH * SC, MAP_HEIGHT * SC); gl.uniform1f(progT.u.uReveal, reveal ? 1 : 0);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T3.fogTex); gl.uniform1i(progT.u.uFog, 0);
  gl.bindVertexArray(T3.vao); gl.drawElements(gl.TRIANGLES, T3.n, gl.UNSIGNED_INT, 0);
  // instanced models
  gl.useProgram(progI); uni(progI); gl.uniform3fv(progI.u.uFam, famArr); gl.uniform3fv(progI.u.uFix, FIXA); gl.uniform3fv(progI.u.uFol, B.fol);
  for (const g of batches.keys()) { if (!g.cnt) continue; gl.uniform1f(progI.u.uQ, g.q); gl.bindVertexArray(g.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, g.n, g.cnt); }
  // water
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  gl.useProgram(progW); const u = progW.u; gl.uniformMatrix4fv(u.uVP, false, vpM); gl.uniform1f(u.uTime, T); gl.uniform3fv(u.uWater, hex3(B.water)); gl.uniform3fv(u.uFogCol, hex3(B.fog)); gl.uniform3fv(u.uCamPos, camPos); gl.uniform3fv(u.uSunDir, SD);
  gl.uniform1f(u.uFogN, 110 + cam.D * 1.2); gl.uniform1f(u.uFogF, 360 + cam.D * 2.5); gl.uniform1f(u.uExp, B.exp * 1.1); gl.uniform2f(u.uMapSize, MAP_WIDTH * SC, MAP_HEIGHT * SC); gl.uniform1f(u.uReveal, reveal ? 1 : 0);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T3.fogTex); gl.uniform1i(u.uFog, 0);
  gl.bindVertexArray(T3.wvao); gl.drawElements(gl.TRIANGLES, T3.wn, gl.UNSIGNED_INT, 0); gl.bindVertexArray(T3.svao); gl.drawArrays(gl.TRIANGLES, 0, T3.sn);
  gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null);
  drawOverlay(W, H);
  if (window.__battle3d && frameN % 15 === 0) { const c = document.getElementById('cnt3d'); if (c) { let a = 0, b = 0; for (const u of units) { if (u.owner === 'player') a++; else if (/^bot_/.test(u.owner)) b++; } c.innerHTML = '<span style="color:#7db4ff">Blue ' + a + '</span> · <span style="color:#ff8a8a">Red ' + b + '</span>'; } }
  E3.stats = { calls: batches.size, inst: [...batches.keys()].reduce((a, g) => a + g.cnt, 0), tris: [...batches.keys()].reduce((a, g) => a + g.cnt * g.n / 3, 0) | 0 };
}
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
  window.addEventListener('keydown', e => { if (!on) return; const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA')) return; const k = e.key.toLowerCase(); keys[k] = true; keys.shift = e.shiftKey; if ('wasdqe'.includes(k) || k.startsWith('arrow') || k === 'pageup' || k === 'pagedown') { e.stopImmediatePropagation(); } }, true);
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
  ov = document.createElement('canvas'); ov.id = 'overlay3d'; ov.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:3;display:none;pointer-events:none';
  par.appendChild(cv); par.appendChild(ov); ovx = ov.getContext('2d');
  gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true }); if (!gl) throw new Error('This browser has no WebGL2');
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
  if (typeof gameStarted === 'undefined' || !gameStarted) { return; }
  loadModels(() => {
    try {
      if (!gl) initGL(); setupFam();
      if (!T3.vao || T3.grid !== mapGrid) terrainBuild();
      const vw = VWc(), vh = VHc();
      cam.tx = (camera.x + vw / 2) * SC; cam.tz = (camera.y + vh / 2) * SC; E3._lx = camera.x + vw / 2; E3._ly = camera.y + vh / 2;
      if (!E3.lookSet) { LOOK.name = detectLook(); } applyBiome();
      ready = true; on = true; cv.style.display = 'block'; ov.style.display = 'block'; ui.style.display = 'flex'; canvas.style.visibility = 'hidden'; cv.focus(); syncUI(); setMsg('');
    } catch (e) { console.error(e); setMsg('3D view could not start: ' + e.message); ui && (ui.style.display = 'flex'); }
  });
}
function leave() {
  on = false; if (cv) { cv.style.display = 'none'; ov.style.display = 'none'; } if (ui) ui.style.display = 'none'; canvas.style.visibility = 'visible';
  const vw = VWc(), vh = VHc();
  try { camera.x = cam.tx / SC - vw / 2; camera.y = cam.tz / SC - vh / 2; clampCamera(); } catch (e) { }
}
function syncUI() { if (!ui) return; const s = ui.querySelector('#sel3d'); if (s) s.value = LOOK.name; const r = ui.querySelector('#rev3d'); if (r) r.textContent = reveal ? 'Fog: off' : 'Fog: on'; }
function setView(n) { const V = { rts: [0.95, 70, 0], low: [1.3, 28, 0], top: [0.25, 120, 0], tilt: [1.05, 46, 0.5] }[n]; if (V) { cam.pol = V[0]; cam.D = V[1]; cam.az = V[2]; } }
function mkUI() {
  const par = document.querySelector('#gameCanvas').parentElement;
  ui = document.createElement('div'); ui.id = 'ui3d'; ui.style.cssText = 'position:absolute;left:10px;top:10px;z-index:8;display:none;flex-direction:column;gap:6px;font:600 12px Georgia,serif;color:#f6e3b0;max-width:260px';
  const btn = 'background:linear-gradient(#4a3418,#2b1d0c);color:#f6e3b0;border:1px solid #c99a3b;border-radius:4px;padding:4px 9px;cursor:pointer;font:700 12px Georgia,serif';
  ui.innerHTML = `<div style="background:rgba(30,20,8,.82);border:1px solid #c99a3b;border-radius:5px;padding:6px 8px;display:flex;flex-direction:column;gap:5px">
    <div style="color:#ffd45a;font-size:13px">3D view</div>
    <div style="display:flex;gap:4px;flex-wrap:wrap"><button style="${btn}" id="b2d">Back to 2D</button><button style="${btn}" data-v="rts">RTS</button><button style="${btn}" data-v="low">Low</button><button style="${btn}" data-v="tilt">Angle</button><button style="${btn}" data-v="top">Top</button></div>
    <div style="display:flex;gap:4px;align-items:center"><span>Look</span><select id="sel3d" style="background:#2b1d0c;color:#f6e3b0;border:1px solid #c99a3b;border-radius:4px;padding:2px 4px"><option value="normal">Normal</option><option value="autumn">Autumn</option><option value="jungle">Jungle</option><option value="snow">Snow</option><option value="desert">Desert</option><option value="dusk">Dusk</option></select><button style="${btn}" id="rev3d">Fog: on</button></div>
    <div style="display:flex;gap:6px;align-items:center"><button style="${btn}" id="bat3d">Restart 30 v 30</button><span id="cnt3d" style="font-weight:700"></span></div>
    <div style="font-weight:400;opacity:.75;font-size:11px;line-height:1.35">Click/drag: select · Right-click: order · Middle-drag or Q/E: turn · PgUp/PgDn: tilt · Wheel: zoom · WASD: move · Phone: tap to select/order, drag to pan</div></div>
    <div id="msg3d" style="display:none;background:rgba(120,30,20,.9);border:1px solid #f0a090;border-radius:4px;padding:5px 8px;font-weight:400"></div>`;
  par.appendChild(ui);
  ui.querySelector('#b2d').onclick = leave; ui.querySelectorAll('[data-v]').forEach(b => b.onclick = () => setView(b.dataset.v));
  ui.querySelector('#sel3d').onchange = e => { LOOK.name = e.target.value; E3.lookSet = true; applyBiome(); };
  ui.querySelector('#rev3d').onclick = () => { reveal = !reveal; syncUI(); };
  ui.querySelector('#bat3d').onclick = () => E3.battle();
  // entry buttons
  const mk = (id, txt, title, cls) => { const b = document.createElement('button'); b.id = id; b.className = cls || ''; b.title = title; b.textContent = txt; return b; };
  const anchor = document.getElementById('btn-center-tc');
  if (anchor && !document.getElementById('btn-3d')) { const b = mk('btn-3d', '3D', 'Open the 3D view (watch only for now)', anchor.className); b.onclick = () => { on ? leave() : enter(); }; anchor.insertAdjacentElement('afterend', b); }
}
function menuButton() {
  if (document.getElementById('btn-menu-3d')) return true; const a = document.getElementById('btn-menu-singleplayer'); if (!a) return false;
  const b = document.createElement('button'); b.id = 'btn-menu-3d'; b.className = a.className; b.textContent = '⚔ Watch a 3D battle (30 v 30)'; b.onclick = () => E3.battle(); a.insertAdjacentElement('afterend', b); return true;
}
// ---------------------------------------------------------------- 30 v 30 watch-only battle
const ARMY_A = ['militia', 'militia', 'militia', 'militia', 'militia', 'militia', 'militia', 'militia', 'axeman', 'axeman', 'spearman', 'spearman', 'spearman', 'spearman', 'spearman', 'archer', 'archer', 'archer', 'archer', 'archer', 'crossbowman', 'crossbowman', 'crossbowman', 'skirmisher', 'skirmisher', 'knight', 'knight', 'knight', 'scout', 'mangonel'];
function findArena() {      // an open, dry patch near the middle of the map
  const hx = 240, hy = 340, T = TILE_SIZE; let best = null, bd = 1e12;
  for (let cy = hy; cy < MAP_HEIGHT - hy; cy += T * 2) for (let cx = hx; cx < MAP_WIDTH - hx; cx += T * 2) {
    const d = Math.hypot(cx - MAP_WIDTH / 2, cy - MAP_HEIGHT / 2); if (d >= bd) continue; let dry = true;
    for (let y = cy - hy; y <= cy + hy && dry; y += T) for (let x = cx - hx; x <= cx + hx; x += T) { const r = mapGrid[Math.floor(y / T)]; if (!r || r[Math.floor(x / T)] === 2) { dry = false; break; } }
    if (dry) { best = [cx, cy]; bd = d; }
  }
  return best || [MAP_WIDTH / 2, MAP_HEIGHT / 2];
}
function spawnArmies() {
  const U = a => a.filter(t => UNIT_DEFS[t]);
  const [midX, midY] = findArena(); E3.arena = [midX, midY];
  for (let i = resourcesList.length - 1; i >= 0; i--) { const r = resourcesList[i]; if (Math.abs(r.x - midX) < 330 && Math.abs(r.y - midY) < 430) resourcesList.splice(i, 1); }
  for (let i = animals.length - 1; i >= 0; i--) { const a = animals[i]; if (Math.abs(a.x - midX) < 330 && Math.abs(a.y - midY) < 430) animals.splice(i, 1); }
  for (let i = buildings.length - 1; i >= 0; i--) { const b = buildings[i]; if (b.type !== 'town_center' && Math.abs(b.x - midX) < 330 && Math.abs(b.y - midY) < 430) buildings.splice(i, 1); }
  const ids = Object.keys(factions).filter(k => k === 'player' || /^bot_/.test(k));
  const A = ids[0], B = ids[1] || ids[0];
  for (let i = units.length - 1; i >= 0; i--) units.splice(i, 1);
  const mk = (list, owner, side) => {
    const rows = [[], [], [], []]; list.forEach(t => { const d = UNIT_DEFS[t] || {}; (d.isCavalry ? rows[3] : d.isSiege ? rows[3] : d.isRanged ? rows[0] : /spear|pike/.test(t) ? rows[1] : rows[2]).push(t); });
    // ranged at the back, spears and swords in front, cavalry on the flanks
    const order = [[0, 150], [1, 100], [2, 62], [3, 130]];
    for (const [ri, off] of order) { const row = rows[ri]; row.forEach((t, i) => { const n = row.length, z = (i - (n - 1) / 2) * 30 + (ri === 3 ? (i % 2 ? 170 : -170) : 0); const u = createUnit(t, owner, midX + side * off + (Math.random() - 0.5) * 8, midY + z + (Math.random() - 0.5) * 6); u.facing = side < 0 ? 0 : Math.PI; units.push(u); }); }
  };
  const L = U(ARMY_A); mk(L, A, -1); mk(L.map(t => t === 'militia' ? 'axeman' : t === 'axeman' ? 'militia' : t === 'skirmisher' ? 'archer' : t), B, 1);
}
// every unit goes for its nearest enemy and picks a new one when its target dies (units never walk through the enemy line)
function battleOrders(first) {
  if (!window.__battle3d) return;
  for (const u of units) {
    if (u.hp <= 0) continue; const cur = u.targetEntityId != null ? units.find(o => o.id === u.targetEntityId) : null;
    if (u.state === 'attacking' && cur && cur.hp > 0) continue;
    if (!first && u.state === 'moving' && cur && cur.hp > 0) continue;
    const e = findNearestEnemy(u.x, u.y, u.owner, 1e9); if (e) { u.state = 'attacking'; u.targetEntityId = e.id; u.targetPos = null; }
  }
}
setInterval(() => { try { if (on && window.__battle3d) battleOrders(false); } catch (e) { } }, 700);
E3.battle = function () {
  E3.battling = true; setTimeout(() => { E3.battling = false; }, 2500);
  const go = () => {
    try { document.getElementById('main-menu-overlay').style.display = 'none'; } catch (e) { }
    window.__battle3d = true; const w = window.updateEnemyAI; window.updateEnemyAI = function () { };
    spawnArmies(); fogGrid.forEach(r => r.fill(2)); reveal = true;
    // the armies start in the middle of the map and march at each other; the game's own combat logic does the rest
    const [midX, midY] = E3.arena; battleOrders(true);
    centerCameraOn(midX, midY); E3.lookSet = false; enter(); setTimeout(() => { setView('tilt'); cam.D = 44; }, 400);
  };
  if (typeof gameStarted !== 'undefined' && gameStarted) return go();
  try { skirmishConfig.mapSize = 'small'; skirmishConfig.playerCiv = 'britons'; skirmishConfig.mapChoice29 = 'river'; skirmishConfig.trade50 = 'none'; skirmishConfig.bots = [{ civ: 'franks', color: '#ef4444', team: 2 }]; startSkirmishBattle(); } catch (e) { console.error(e); }
  setTimeout(go, 300);
};
// ---------------------------------------------------------------- hook into the game loop
function wrapRender() {
  const orig = window.renderGame; if (!orig || orig.__e3) return;
  const w = function () { if (on && ready) { try { render3D(performance.now()); } catch (e) { console.error(e); on = false; setMsg('3D view stopped: ' + e.message); leave(); canvas.style.visibility = 'visible'; return orig.apply(this, arguments); } return; } return orig.apply(this, arguments); };
  w.__e3 = 1; window.renderGame = w;
}
function menu29() {
  const m = document.getElementById('m29'); if (!m || m.querySelector('[data-go="b3d"]')) return !!m; const sp = m.querySelector('[data-go="sp"]'); if (!sp) return false;
  const b = document.createElement('div'); b.className = 'b'; b.setAttribute('data-go', 'b3d'); b.style.cssText = 'border-color:#e8b84a';
  b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/></svg><span>Watch a 3D Battle<small>NEW: 30 v 30 in the new 3D view</small></span>';
  b.addEventListener('click', e => { e.stopPropagation(); try { m.classList.remove('on'); } catch (x) { } const mm = document.getElementById('main-menu-overlay'); if (mm) { mm.classList.add('hidden'); mm.style.display = 'none'; } E3.battle(); });
  sp.insertAdjacentElement('afterend', b); return true;
}
function autoStart() {
  try {
    const f = window.startSkirmishBattle; if (typeof f !== 'function' || f.__a3) return;
    const g = function () { if (!E3.battling) window.__battle3d = false; const r = f.apply(this, arguments); const camp = !!window.__camp50; setTimeout(() => { if (!on && !E3.noAuto && !camp && !E3.battling) enter(); }, 600); return r; }; g.__a3 = 1; window.startSkirmishBattle = g;
  } catch (e) { }
}
function boot() { mkUI(); menuButton(); menu29(); setTimeout(menu29, 800); setTimeout(menu29, 2500); setTimeout(autoStart, 3000); wrapRender(); setTimeout(wrapRender, 1500); const mo = new MutationObserver(() => { menuButton(); menu29(); if (!document.getElementById('btn-3d')) mkBtnOnly(); }); mo.observe(document.body, { childList: true, subtree: true }); }
function mkBtnOnly() { const anchor = document.getElementById('btn-center-tc'); if (anchor && !document.getElementById('btn-3d')) { const b = document.createElement('button'); b.id = 'btn-3d'; b.className = anchor.className; b.textContent = '3D'; b.title = 'Open the 3D view (watch only for now)'; b.onclick = () => { on ? leave() : enter(); }; anchor.insertAdjacentElement('afterend', b); } }
E3.enter = enter; E3.leave = leave; E3.cam = cam; E3.setView = setView; E3.setLook = n => { LOOK.name = n; E3.lookSet = true; applyBiome(); syncUI(); };
E3.clearCorpses = () => { corpses.length = 0; trk.clear(); }; E3.isOn = () => on; E3.reveal = v => { reveal = !!v; syncUI(); }; E3.look = look; E3.T3 = T3; E3.spawnArmies = spawnArmies;
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
