'use strict';
/* ============================================================================
   ENGINE MINI - WebGL1 mentah, tanpa library, tanpa file aset.
   Semua tekstur, mesh, dan cahaya dibuat dari kode saat loading.
   ========================================================================== */
const TAU = Math.PI * 2;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const hyp = (x, y) => Math.sqrt(x * x + y * y);
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
function RNG(s) {
  return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

/* ---------- matriks 4x4 kolom-mayor ---------- */
const M4 = {
  id: () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
  mul(a, b, o) {
    o = o || new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      const x = b[c * 4], y = b[c * 4 + 1], z = b[c * 4 + 2], w = b[c * 4 + 3];
      for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * x + a[4 + r] * y + a[8 + r] * z + a[12 + r] * w;
    }
    return o;
  },
  persp(fovy, asp, n, f) {
    const t = 1 / Math.tan(fovy / 2);
    return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]);
  },
  /* yaw 0 menghadap +x; yaw bertambah = belok kanan (+z) */
  view(p, f, roll) {
    let rx = -f[2], rz = f[0]; const l = hyp(rx, rz) || 1; rx /= l; rz /= l;
    let ux = -rz * f[1], uy = rz * f[0] - rx * f[2], uz = rx * f[1];
    let r = [rx, 0, rz], u = [ux, uy, uz];
    if (roll) {
      const c = Math.cos(roll), s = Math.sin(roll), r2 = [0, 0, 0], u2 = [0, 0, 0];
      for (let i = 0; i < 3; i++) { r2[i] = r[i] * c + u[i] * s; u2[i] = u[i] * c - r[i] * s; }
      r = r2; u = u2;
    }
    const d = (a) => -(a[0] * p[0] + a[1] * p[1] + a[2] * p[2]);
    return new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, d(r), d(u), -d(f), 1]);
  },
  trs(x, y, z, yaw, s) {
    s = s === undefined ? 1 : s; const c = Math.cos(yaw || 0) * s, n = Math.sin(yaw || 0) * s;
    return new Float32Array([c, 0, n, 0, 0, s, 0, 0, -n, 0, c, 0, x, y, z, 1]);
  }
};
const dirOf = (yaw, pitch) => { const c = Math.cos(pitch); return [Math.cos(yaw) * c, Math.sin(pitch), Math.sin(yaw) * c]; };
function frustum(m) {
  const p = [];
  for (let i = 0; i < 3; i++) for (let s = -1; s < 2; s += 2) {
    const a = m[3] + s * m[i], b = m[7] + s * m[4 + i], c = m[11] + s * m[8 + i], d = m[15] + s * m[12 + i], l = Math.sqrt(a * a + b * b + c * c);
    p.push([a / l, b / l, c / l, d / l]);
  }
  return p;
}
function sphereIn(fr, c, r) { for (let i = 0; i < 6; i++) { const p = fr[i]; if (p[0] * c[0] + p[1] * c[1] + p[2] * c[2] + p[3] < -r) return false; } return true; }

/* ---------- noise yang bisa di-tile ---------- */
const N = (() => {
  const rnd = RNG(1337), V = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) V[i] = rnd();
  const h = (x, y) => V[(Math.imul(x, 73) + Math.imul(y, 9176) + (x * y & 1023) * 31) & 65535];
  const vn = (x, y, p) => {
    const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const x0 = ((xi % p) + p) % p, y0 = ((yi % p) + p) % p, x1 = (x0 + 1) % p, y1 = (y0 + 1) % p;
    const a = h(x0, y0), b = h(x1, y0), c = h(x0, y1), d = h(x1, y1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
  const fbm = (u, v, p, o) => { let s = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { s += a * vn(u * p, v * p, p); t += a; p *= 2; a *= .5; } return s / t; };
  const W = { f1: 0, f2: 0, id: 0 };
  const worley = (x, y, p) => {
    const xi = Math.floor(x), yi = Math.floor(y); let a = 9, b = 9, id = 0;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
      const cx = (((xi + i) % p) + p) % p, cy = (((yi + j) % p) + p) % p;
      const dx = xi + i + .15 + .7 * h(cx + 57, cy + 11) - x, dy = yi + j + .15 + .7 * h(cx + 5, cy + 131) - y, d = dx * dx + dy * dy;
      if (d < a) { b = a; a = d; id = h(cx + 9, cy + 77); } else if (d < b) b = d;
    }
    W.f1 = Math.sqrt(a); W.f2 = Math.sqrt(b); W.id = id; return W;
  };
  const n3 = (x, y, z) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); let fx = x - xi, fy = y - yi, fz = z - zi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
    const g = (i, j, k) => V[(Math.imul(xi + i, 73) + Math.imul(yi + j, 9176) + Math.imul(zi + k, 23479)) & 65535];
    const l = (a, b, t) => a + (b - a) * t;
    return l(l(l(g(0, 0, 0), g(1, 0, 0), fx), l(g(0, 1, 0), g(1, 1, 0), fx), fy), l(l(g(0, 0, 1), g(1, 0, 1), fx), l(g(0, 1, 1), g(1, 1, 1), fx), fy), fz);
  };
  return { vn, fbm, worley, n3, h };
})();

/* ---------- pembangun geometri statis ---------- */
class Geo {
  constructor() { this.v = []; this.i = []; this.n = 0; this.m = null; this.c = [1, 1, 1, 1]; }
  at(x, y, z, yaw, s) { this.m = M4.trs(x, y, z, yaw, s); return this; }
  id() { this.m = null; return this; }
  col(r, g, b, a) { this.c = [r, g, b, a === undefined ? 1 : a]; return this; }
  vert(x, y, z, nx, ny, nz, tx, ty, tz, u, v) {
    const m = this.m, c = this.c;
    if (m) {
      const s = Math.sqrt(m[0] * m[0] + m[2] * m[2]) || 1;
      this.v.push(m[0] * x + m[8] * z + m[12], m[5] * y + m[13], m[2] * x + m[10] * z + m[14], (m[0] * nx + m[8] * nz) / s, ny, (m[2] * nx + m[10] * nz) / s, (m[0] * tx + m[8] * tz) / s, ty, (m[2] * tx + m[10] * tz) / s, u, v, c[0], c[1], c[2], c[3]);
    } else this.v.push(x, y, z, nx, ny, nz, tx, ty, tz, u, v, c[0], c[1], c[2], c[3]);
    return this.n++;
  }
  /* bidang: titik asal o, sisi U dan V, normal = U x V */
  quad(o, U, V, nu, nv, us, vs, uo, vo) {
    nu = nu || 1; nv = nv || 1; uo = uo || 0; vo = vo || 0;
    let nx = U[1] * V[2] - U[2] * V[1], ny = U[2] * V[0] - U[0] * V[2], nz = U[0] * V[1] - U[1] * V[0], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    nx /= l; ny /= l; nz /= l; const ul = Math.sqrt(U[0] * U[0] + U[1] * U[1] + U[2] * U[2]) || 1, b = this.n;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const s = i / nu, t = j / nv;
      this.vert(o[0] + U[0] * s + V[0] * t, o[1] + U[1] * s + V[1] * t, o[2] + U[2] * s + V[2] * t, nx, ny, nz, U[0] / ul, U[1] / ul, U[2] / ul, uo + us * s, vo + vs * t);
    }
    const w = nu + 1;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * w + i; this.i.push(a, a + 1, a + w + 1, a, a + w + 1, a + w); }
  }
  /* kotak berpusat di (x,z), alas di y */
  box(x, y, z, sx, sy, sz, k, skipBottom) {
    k = k || 1; const a = x - sx / 2, b = x + sx / 2, c = z - sz / 2, d = z + sz / 2, e = y, f = y + sy;
    this.quad([a, e, d], [sx, 0, 0], [0, sy, 0], 1, 1, sx * k, sy * k);
    this.quad([b, e, c], [-sx, 0, 0], [0, sy, 0], 1, 1, sx * k, sy * k);
    this.quad([b, e, d], [0, 0, -sz], [0, sy, 0], 1, 1, sz * k, sy * k);
    this.quad([a, e, c], [0, 0, sz], [0, sy, 0], 1, 1, sz * k, sy * k);
    this.quad([a, f, d], [sx, 0, 0], [0, 0, -sz], 1, 1, sx * k, sz * k);
    if (!skipBottom) this.quad([a, e, c], [sx, 0, 0], [0, 0, sz], 1, 1, sx * k, sz * k);
  }
  /* tabung/kerucut dari a ke b */
  cyl(a, b, r1, r2, seg, us, vs, cap) {
    let ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2]; const L = Math.sqrt(ax * ax + ay * ay + az * az) || 1; ax /= L; ay /= L; az /= L;
    let ex, ey, ez; if (Math.abs(ay) < .9) { ex = az; ey = 0; ez = -ax; } else { ex = 0; ey = -az; ez = ay; }
    let l = Math.sqrt(ex * ex + ey * ey + ez * ez); ex /= l; ey /= l; ez /= l;
    const fx = ay * ez - az * ey, fy = az * ex - ax * ez, fz = ax * ey - ay * ex, base = this.n, sl = (r1 - r2) / L;
    for (let j = 0; j < 2; j++) for (let i = 0; i <= seg; i++) {
      const t = i / seg * TAU, c = Math.cos(t), s = Math.sin(t), r = j ? r2 : r1, p = j ? b : a;
      const nx = ex * c + fx * s, ny = ey * c + fy * s, nz = ez * c + fz * s, q = 1 / Math.sqrt(1 + sl * sl);
      this.vert(p[0] + nx * r, p[1] + ny * r, p[2] + nz * r, (nx + ax * sl) * q, (ny + ay * sl) * q, (nz + az * sl) * q, -ex * s + fx * c, -ey * s + fy * c, -ez * s + fz * c, i / seg * us, j * vs);
    }
    const w = seg + 1;
    for (let i = 0; i < seg; i++) { const p = base + i; this.i.push(p, p + 1, p + w + 1, p, p + w + 1, p + w); }
    if (cap) for (let j = 0; j < 2; j++) {
      const p = j ? b : a, r = j ? r2 : r1, sg = j ? 1 : -1, c0 = this.vert(p[0], p[1], p[2], ax * sg, ay * sg, az * sg, ex, ey, ez, .5, .5), s0 = this.n;
      for (let i = 0; i <= seg; i++) { const t = i / seg * TAU, c = Math.cos(t), s = Math.sin(t); this.vert(p[0] + (ex * c + fx * s) * r, p[1] + (ey * c + fy * s) * r, p[2] + (ez * c + fz * s) * r, ax * sg, ay * sg, az * sg, ex, ey, ez, .5 + c * r * us, .5 + s * r * us); }
      for (let i = 0; i < seg; i++) j ? this.i.push(c0, s0 + i, s0 + i + 1) : this.i.push(c0, s0 + i + 1, s0 + i);
    }
  }
  sphere(x, y, z, r, seg, us, sy) {
    sy = sy || 1; const b = this.n, h = seg >> 1;
    for (let j = 0; j <= h; j++) for (let i = 0; i <= seg; i++) {
      const p = j / h * Math.PI - Math.PI / 2, t = i / seg * TAU, c = Math.cos(p), nx = c * Math.cos(t), ny = Math.sin(p), nz = -c * Math.sin(t);
      this.vert(x + nx * r, y + ny * r * sy, z + nz * r, nx, ny, nz, -Math.sin(t), 0, -Math.cos(t), i / seg * us, j / h * us * .5);
    }
    const w = seg + 1;
    for (let j = 0; j < h; j++) for (let i = 0; i < seg; i++) { const a = b + j * w + i; this.i.push(a, a + 1, a + w + 1, a, a + w + 1, a + w); }
  }
  bake(fn) { const v = this.v, o = [0, 0, 0, 0]; for (let k = 0; k < v.length; k += 15) { fn(v[k], v[k + 1], v[k + 2], v[k + 3], v[k + 4], v[k + 5], o); v[k + 11] = o[0]; v[k + 12] = o[1]; v[k + 13] = o[2]; v[k + 14] = o[3]; } return this; }
  build(gl) {
    const n = this.n, v = this.v, ab = new ArrayBuffer(n * 32), f = new Float32Array(ab), b = new Int8Array(ab), ub = new Uint8Array(ab), mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    const q = (x) => clamp(Math.round(x * 127), -127, 127), c = (x) => clamp(Math.round(x * 255), 0, 255);
    if (n > 65535) console.error('mesh terlalu besar', n);
    for (let i = 0; i < n; i++) {
      const s = i * 15, o = i * 8, k = i * 32;
      for (let a = 0; a < 3; a++) { const x = v[s + a]; f[o + a] = x; if (x < mn[a]) mn[a] = x; if (x > mx[a]) mx[a] = x; }
      b[k + 12] = q(v[s + 3]); b[k + 13] = q(v[s + 4]); b[k + 14] = q(v[s + 5]);
      b[k + 16] = q(v[s + 6]); b[k + 17] = q(v[s + 7]); b[k + 18] = q(v[s + 8]);
      f[o + 5] = v[s + 9]; f[o + 6] = v[s + 10];
      for (let a = 0; a < 4; a++) ub[k + 28 + a] = c(v[s + 11 + a]);
    }
    const vb = gl.createBuffer(), ib = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, ab, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(this.i), gl.STATIC_DRAW);
    const ce = [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2];
    return { vb, ib, count: this.i.length, c: ce, r: Math.sqrt((mx[0] - ce[0]) ** 2 + (mx[1] - ce[1]) ** 2 + (mx[2] - ce[2]) ** 2) };
  }
}

/* ============================= SHADER ===================================== */
const GLSL = {
  prec: `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`,
  /* pencahayaan bersama: senter + bayangan + lampu titik + kabut */
  light: `
uniform vec3 uCam,uLP,uLD,uLC,uFog; uniform vec2 uCone; uniform float uFogD,uBeam;
uniform vec4 uPL[2]; uniform vec3 uPC[2]; uniform vec3 uSunD,uSunC;
uniform sampler2D uShadow; uniform float uShOn;
varying vec3 vW; varying vec4 vS;
float unp(vec4 c){return dot(c,vec4(1.,1./255.,1./65025.,1./16581375.));}
float shadow(float d){
#ifdef SHADOW
 if(uShOn<.5) return 1.;
 vec2 p=vS.xy/vS.w*.5+.5; float z=d/40.-.0025;
 if(vS.w<=0.||p.x<0.||p.x>1.||p.y<0.||p.y>1.) return 1.;
#ifdef HI
 float s=0.; vec2 e=vec2(1.1/768.);
 s+=step(z,unp(texture2D(uShadow,p+e*vec2(-.7,-.3)))); s+=step(z,unp(texture2D(uShadow,p+e*vec2(.7,.3))));
 s+=step(z,unp(texture2D(uShadow,p+e*vec2(-.3,.7)))); s+=step(z,unp(texture2D(uShadow,p+e*vec2(.3,-.7))));
 return s*.25;
#else
 return step(z,unp(texture2D(uShadow,p)));
#endif
#else
 return 1.;
#endif
}
vec3 shade(vec3 alb,vec3 N,float gloss,float ao,vec3 baked,float wet){
 vec3 V=uCam-vW; float vd=length(V); V/=vd;
 vec3 col=alb*baked*ao;
 float sp=mix(6.,110.,gloss*gloss), sk=gloss*wet;
 vec3 L=uLP-vW; float d=length(L); L/=d; float c=dot(-L,uLD);
 float spot=smoothstep(uCone.x,uCone.y,c); spot=spot*(.45+.55*smoothstep(uCone.y,1.,c))+.035*smoothstep(.2,1.,c);
 if(spot>.002){
  float nl=max(dot(N,L),0.); float at=spot*smoothstep(-1.2,2.6,d)/(1.+.05*d*d);
  if(at*nl>.0005) at*=shadow(d);
  vec3 s=uLC*at*pow(max(dot(N,normalize(L+V)),0.),sp)*sk; col+=uLC*at*alb*nl*mix(.55,1.,ao)+s/(1.+1.7*s);
 }
#ifdef LO
 for(int i=0;i<2;i++){ vec3 Q=uPL[i].xyz-vW; float a=max(1.-dot(Q,Q)*uPL[i].w,0.); col+=uPC[i]*a*a*alb*.6; }
#else
 for(int i=0;i<2;i++){
  vec3 Q=uPL[i].xyz-vW; float q=dot(Q,Q); float a=max(1.-q*uPL[i].w,0.); 
  if(a>0.){Q*=inversesqrt(q+.0001); col+=uPC[i]*a*a*(alb*(max(dot(N,Q),0.)*.85+.15)+pow(max(dot(N,normalize(Q+V)),0.),sp)*sk*.7);}
 }
#endif
#ifdef OUTDOOR
 col+=uSunC*(alb*(max(dot(N,uSunD),0.)*.8+.2)*ao+pow(max(dot(N,normalize(uSunD+V)),0.),sp)*sk*.8);
#endif
 float f=1.-exp(-vd*uFogD*(1.+vd*uFogD));
 col=mix(col,uFog,f);
 col+=uLC*uBeam*pow(max(dot(-V,uLD),0.),18.)*(1.-exp(-vd*.10));
 return col;
}
vec4 enc(vec3 c,float a){return vec4(sqrt(1.-exp(-c)),a);}
`,
  worldV: `
attribute vec3 aP; attribute vec3 aN; attribute vec3 aT; attribute vec2 aU; attribute vec4 aC;
uniform mat4 uVP,uM,uSVP; uniform float uTime;
varying vec3 vN,vT; varying vec2 vU; varying vec4 vC; varying vec3 vW; varying vec4 vS;
void main(){
 vec4 w=uM*vec4(aP,1.);
#ifdef WIND
 float k=aC.a; w.x+=k*(sin(uTime*1.9+w.x*.6+w.z*.35)*.16+sin(uTime*5.3+w.z*2.1)*.04); w.z+=k*sin(uTime*1.6+w.z*.5+1.)*.10;
#endif
 vW=w.xyz; vN=mat3(uM[0].xyz,uM[1].xyz,uM[2].xyz)*aN; vT=mat3(uM[0].xyz,uM[1].xyz,uM[2].xyz)*aT; vU=aU; vC=aC; vS=uSVP*w; gl_Position=uVP*w;
}`,
  worldF: `
uniform sampler2D uAlb,uNrm; uniform vec4 uMul; uniform vec3 uAmb,uFluor; uniform float uEmis,uWet,uEmg;
varying vec3 vN,vT; varying vec2 vU; varying vec4 vC;
void main(){
 vec4 a=texture2D(uAlb,vU);
#ifdef CUT
 if(a.a<.45) discard;
#endif
#ifdef LO
 vec4 n=vec4(.5,.5,.45,1.); vec3 N=normalize(vN);
#else
 vec4 n=texture2D(uNrm,vU); vec3 N=normalize(vN),T=normalize(vT),B=cross(N,T);
#endif
#ifdef CUT
 if(!gl_FrontFacing) N=-N;
#endif
#ifndef LO
 vec2 m=n.xy*2.-1.; N=normalize(N*sqrt(max(1.-dot(m,m),.05))+T*m.x+B*m.y);
#endif
 a.rgb*=a.rgb;
#ifdef OUTDOOR
 a.rgb*=vC.rgb*uMul.rgb; vec3 bk=uAmb*(.6+.4*N.y);
#else
 vec4 c=vC*uMul; vec3 bk=c.rgb*c.rgb*3.*uEmg+uFluor*c.a*c.a+uAmb;
#endif
 vec3 col=shade(a.rgb,N,n.z,n.w,bk,uWet);
 col+=a.rgb*uEmis;
 gl_FragColor=enc(col,a.a);
}`,
  skinV: `
attribute vec3 aP; attribute vec3 aN; attribute vec4 aC; attribute vec4 aX; attribute vec4 aI; attribute vec4 aW;
uniform vec4 uB[78]; uniform mat4 uVP,uM,uSVP;
varying vec3 vN,vR,vRN; varying vec4 vC,vX; varying vec3 vW; varying vec4 vS;
void main(){
 vec4 p=vec4(aP,1.); vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.); int k;
 k=int(aI.x+.5)*3; r0+=uB[k]*aW.x; r1+=uB[k+1]*aW.x; r2+=uB[k+2]*aW.x;
 k=int(aI.y+.5)*3; r0+=uB[k]*aW.y; r1+=uB[k+1]*aW.y; r2+=uB[k+2]*aW.y;
 k=int(aI.z+.5)*3; r0+=uB[k]*aW.z; r1+=uB[k+1]*aW.z; r2+=uB[k+2]*aW.z;
 vec3 q=vec3(dot(r0,p),dot(r1,p),dot(r2,p)); vec3 nn=vec3(dot(r0.xyz,aN),dot(r1.xyz,aN),dot(r2.xyz,aN));
 vec4 w=uM*vec4(q,1.); vW=w.xyz; vN=mat3(uM[0].xyz,uM[1].xyz,uM[2].xyz)*nn; vR=aP; vRN=aN; vC=aC; vX=aX; vS=uSVP*w; gl_Position=uVP*w;
}`,
  /* kulit: triplanar pada pose diam supaya sisik ikut tulang */
  skinF: `
uniform sampler2D uSkin; uniform vec3 uAmb; uniform float uTS,uGlow,uWet; uniform vec4 uMul;
varying vec3 vN,vR,vRN; varying vec4 vC,vX;
void main(){
 vec3 N=normalize(vN); vec3 w=abs(normalize(vRN)); w=max(w-.25,0.); w*=w; w/=(w.x+w.y+w.z);
 float ts=uTS*(1.+floor(vX.z*4.+.5)*.4);
 vec4 s=vec4(0.);
 s+=texture2D(uSkin,vR.xy*ts)*w.z; s+=texture2D(uSkin,vR.xz*ts)*w.y; s+=texture2D(uSkin,vR.zy*ts)*w.x;
 float k=vX.w; vec2 m=(s.xy*2.-1.)*k*1.15;
 vec3 up=abs(N.y)<.95?vec3(0.,1.,0.):vec3(1.,0.,0.); vec3 T=normalize(cross(up,N)),B=cross(N,T);
 N=normalize(N+T*m.x+B*m.y);
 vec3 alb=vC.rgb*vC.rgb*mix(1.,.35+s.z*1.15,k);
 float gl=clamp(vX.x*(.6+.6*s.w),0.,1.);
 vec3 col=shade(alb,N,gl,vC.a*mix(1.,.5+.6*s.z,k),uAmb+uMul.rgb,uWet);
 float rim=pow(1.-max(dot(N,normalize(uCam-vW)),0.),3.); col+=uAmb*rim*1.2*vC.a;
 col+=vC.rgb*vX.y*uGlow;
 gl_FragColor=enc(col,1.);
}`,
  depF: `uniform vec3 uLP; varying vec3 vW;
#ifdef CUT
uniform sampler2D uAlb; varying vec2 vU;
#endif
void main(){
#ifdef CUT
 if(texture2D(uAlb,vU).a<.45) discard;
#endif
 float d=min(length(uLP-vW)/40.,.999); vec4 e=fract(d*vec4(1.,255.,65025.,16581375.)); e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.); gl_FragColor=e;}`,
  sprV: `attribute vec3 aP; attribute vec2 aU; attribute vec4 aC; uniform mat4 uVP; varying vec2 vU; varying vec4 vC; void main(){vU=aU;vC=aC;gl_Position=uVP*vec4(aP,1.);}`,
  sprF: `uniform sampler2D uAlb; varying vec2 vU; varying vec4 vC; void main(){vec4 t=texture2D(uAlb,vU); gl_FragColor=vec4(vC.rgb*t.rgb*t.a*vC.a,t.a*vC.a);}`,
  quadV: `attribute vec2 aP; varying vec2 v; void main(){v=aP*.5+.5; gl_Position=vec4(aP,0.,1.);}`,
  postF: `varying vec2 v; uniform sampler2D uT; uniform float uTime,uAb,uGrain,uRed,uFade,uVig,uGlitch,uExp; uniform vec2 uRes; uniform vec3 uTint;
float h(vec2 p){p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x);}
void main(){
 vec2 c=v-.5; float r=dot(c,c); vec2 u=v+c*r*.06;
 if(uGlitch>0.){ float l=floor(v.y*36.); float g=h(vec2(l,floor(uTime*24.))); u.x+=(g-.5)*uGlitch*step(.6,g)*.12; }
 vec3 a;
#ifdef HI
 vec2 e=c*r*uAb; a=vec3(texture2D(uT,u+e).r,texture2D(uT,u).g,texture2D(uT,u-e).b);
 vec2 q=vec2(3.,3.)/uRes; vec3 b=texture2D(uT,u+q).rgb+texture2D(uT,u-q).rgb+texture2D(uT,u+vec2(q.x,-q.y)*2.2).rgb+texture2D(uT,u+vec2(-q.x,q.y)*2.2).rgb;
 b*=.25; b*=b; a+=max(b-.32,0.)*.6;
#else
 a=texture2D(uT,u).rgb;
#endif
 a*=a; a*=uExp;
 float l=dot(a,vec3(.3,.55,.15)); a=mix(vec3(l),a,.86); a=mix(a*uTint,a,smoothstep(0.,.35,l));
 a*=1.-uVig*smoothstep(.06,.62,r*1.35);
 a=mix(a,vec3(l*.9+.10,0.,0.),uRed*(.25+1.9*r));
 a=sqrt(max(a,0.)); a=a*1.03-.004;
 float n=h(gl_FragCoord.xy+fract(uTime*7.13)*417.)-.5; a+=n*uGrain*(1.15-l*1.2);
 gl_FragColor=vec4(a*uFade,1.);
}`
};

/* ============================= RENDERER ==================================== */
/* tinggi render, shader HI?, bayangan? - auto turun/naik sesuai kecepatan device */
const QL = [
  { h: 180, hi: 2, sh: 0 }, { h: 240, hi: 2, sh: 0 }, { h: 300, hi: 0, sh: 0 }, { h: 360, hi: 0, sh: 256 },
  { h: 450, hi: 0, sh: 512 }, { h: 540, hi: 1, sh: 768 }, { h: 720, hi: 1, sh: 768 }, { h: 900, hi: 1, sh: 768 }
];
class Renderer {
  constructor(canvas, outdoor) {
    const o = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' };
    const gl = this.gl = canvas.getContext('webgl', o) || canvas.getContext('experimental-webgl', o);
    if (!gl) throw new Error('WEBGL');
    this.canvas = canvas; this.outdoor = outdoor; this.mats = {}; this.time = 0; this.draws = 0; this.tris = 0;
    this.aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    const od = outdoor ? '#define OUTDOOR\n#define WIND\n' : '';
    /* tier shader: 0 normal, 1 tinggi, 2 kentang; dikompilasi saat pertama dipakai */
    this.PC = []; this.tier = () => {
      const hi = this.q.hi; if (this.PC[hi]) return this.PC[hi]; const d = od + (hi === 1 ? '#define HI\n' : hi === 2 ? '#define LO\n' : '');
      const mk = (sh) => { const s = d + (sh ? '#define SHADOW\n' : ''); return { world: this.prog(s + GLSL.worldV, s + GLSL.prec + GLSL.light + GLSL.worldF), cut: this.prog(s + GLSL.worldV, s + '#define CUT\n' + GLSL.prec + GLSL.light + GLSL.worldF), skin: this.prog(s + GLSL.skinV, s + GLSL.prec + GLSL.light + GLSL.skinF) }; };
      const r = {}; r.s1 = mk(hi !== 2); r.s0 = r.s1; r.post = this.prog(GLSL.quadV, d + GLSL.prec + GLSL.postF); return this.PC[hi] = r;
    };
    this.dep = this.prog(od + GLSL.worldV, GLSL.prec + GLSL.depF);
    this.depCut = this.prog(od + GLSL.worldV, '#define CUT\n' + GLSL.prec + GLSL.depF);
    this.depSkin = this.prog(GLSL.skinV, GLSL.prec + GLSL.depF);
    this.spr = this.prog(GLSL.sprV, GLSL.prec + GLSL.sprF);
    this.qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    this.MAXS = 900; this.sd = new Float32Array(this.MAXS * 4 * 9); this.sb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.sb); gl.bufferData(gl.ARRAY_BUFFER, this.sd.byteLength, gl.DYNAMIC_DRAW);
    const si = new Uint16Array(this.MAXS * 6); for (let i = 0; i < this.MAXS; i++) si.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
    this.si = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.si); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, si, gl.STATIC_DRAW);
    this.ns = 0; this.I = M4.id();
    this.stat = []; this.dyn = []; this.skins = [];
    this.light = { p: [0, 2, 0], d: [1, 0, 0], c: [0, 0, 0], cone: [.82, .95], beam: .02, shadow: true };
    this.pl = [{ p: [0, -99, 0], r: 1, c: [0, 0, 0] }, { p: [0, -99, 0], r: 1, c: [0, 0, 0] }];
    this.env = { fog: [.004, .006, .008], fogD: .05, amb: [.01, .012, .015], fluor: [0, 0, 0], emg: 1, sunD: [.3, .8, .2], sunC: [0, 0, 0] };
    this.post = { ab: .045, grain: .06, red: 0, fade: 1, vig: .9, glitch: 0, exp: 1.15, tint: [.86, 1.02, 1.08] };
    this.fov = 1.18; this.far = 70; this.level = -1; this.auto = true; this.ft = 16; this.lag = 0; this.good = 0; this.maxLevel = QL.length - 1;
    gl.enable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST);
    /* tanpa GPU: langsung mulai dari kualitas terendah */
    const di = gl.getExtension('WEBGL_debug_renderer_info'), rn = String(gl.getParameter(di ? di.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); this.soft = /swiftshader|llvmpipe|softpipe|basic render|software/i.test(rn); if (this.soft) this.aniso = null;
    this.setLevel(this.soft ? 0 : 4); addEventListener('resize', () => this.setLevel(this.level, true));
  }
  prog(vs, fs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); p[t === gl.VERTEX_SHADER ? 'vs' : 'fs'] = h;
    }
    ['aP', 'aN', 'aT', 'aU', 'aC', 'aX', 'aI', 'aW'].forEach(n => { });
    gl.bindAttribLocation(p, 0, 'aP');
    gl.linkProgram(p); return p;
  }
  /* cek kompilasi ditunda supaya driver bisa mengompilasi paralel */
  use(p) {
    const gl = this.gl;
    if (!p.u) {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { const e = gl.getShaderInfoLog(p.vs) + gl.getShaderInfoLog(p.fs) + gl.getProgramInfoLog(p); console.error(e); throw new Error('SHADER ' + e); }
      p.u = {}; p.a = {};
      for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = gl.getActiveUniform(p, i).name; p.u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); }
      for (let i = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES) - 1; i >= 0; i--) { const n = gl.getActiveAttrib(p, i).name; p.a[n] = gl.getAttribLocation(p, n); }
    }
    if (this.cur !== p) { this.cur = p; gl.useProgram(p); } return p.u;
  }
  attrs(list) { const gl = this.gl, m = list.reduce((s, a) => a[0] >= 0 ? s | 1 << a[0] : s, 0); for (let i = 0; i < 8; i++) { const b = 1 << i; if ((m & b) && !(this.am & b)) gl.enableVertexAttribArray(i); else if (!(m & b) && (this.am & b)) gl.disableVertexAttribArray(i); } this.am = m; for (const a of list) if (a[0] >= 0) gl.vertexAttribPointer(a[0], a[1], a[2], a[3], a[4], a[5]); }
  setLevel(l, force) {
    l = clamp(l, 0, QL.length - 1); if (l === this.level && !force) return; this.level = l;
    const gl = this.gl, q = QL[l], asp = clamp(innerWidth / Math.max(innerHeight, 1), .6, 2.6), dh = Math.round(innerHeight * Math.min(devicePixelRatio || 1, 1.5));
    const h = Math.max(120, Math.min(q.h, dh)), w = Math.round(h * asp);
    this.w = w; this.h = h; this.q = q; this.canvas.width = w; this.canvas.height = h;
    this.canvas.style.imageRendering = h < 330 ? 'pixelated' : 'auto';
    if (this.fbo) { gl.deleteFramebuffer(this.fbo.f); gl.deleteTexture(this.fbo.t); gl.deleteRenderbuffer(this.fbo.r); }
    this.fbo = this.target(w, h);
    if (q.sh && (!this.shf || this.shf.w !== q.sh)) { if (this.shf) { gl.deleteFramebuffer(this.shf.f); gl.deleteTexture(this.shf.t); gl.deleteRenderbuffer(this.shf.r); } this.shf = this.target(q.sh, q.sh, true); }
  }
  target(w, h, near) {
    const gl = this.gl, t = gl.createTexture(), f = gl.createFramebuffer(), r = gl.createRenderbuffer(), m = near ? gl.NEAREST : gl.LINEAR;
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, m], [gl.TEXTURE_MAG_FILTER, m], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_STENCIL, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, r);
    return { t, f, r, w, h };
  }
  /* penyesuai kualitas otomatis: jaga frame time di bawah ~20 ms */
  /* median 45 frame: lonjakan sesaat (kompilasi shader, GC) tidak menurunkan kualitas */
  autoTick(ms) {
    if (!this.auto || document.hidden) return;
    /* satu jeda panjang bisa berarti pindah tab; tiga berturut-turut berarti device kewalahan */
    if (ms > 400) { if (ms < 5000 && ++this.lag >= 3) { this.lag = 0; this.fq = []; this.up = 0; this.good = 0; this.bad = this.bad || {}; this.bad[this.level] = (this.bad[this.level] || 0) + 1; this.setLevel(this.level - 4); } return; } this.lag = 0;
    const q = this.fq || (this.fq = []); q.push(ms); this.up = (this.up || 0) + ms; if (q.length < (this.up > 1500 && q.length > 7 ? 8 : 45)) return;
    const m = this.ft = q.sort((a, b) => a - b)[q.length >> 1]; this.fq = []; this.up = 0; if (this.skip) { this.skip = 0; return; }
    if (m > 23 && this.level > 0) { this.bad = this.bad || {}; this.bad[this.level] = (this.bad[this.level] || 0) + 1; this.good = 0; this.skip = 1; this.setLevel(this.level - (m > 70 ? 4 : m > 45 ? 2 : 1)); }
    else if (m < 18.5 && this.level < this.maxLevel) { const b = (this.bad && this.bad[this.level + 1]) || 0; if (++this.good > 3 + b * b * 14) { this.good = 0; this.skip = 1; this.setLevel(this.level + 1); } }
    else this.good = 0;
  }
  tex(data, w, h, opt) {
    opt = opt || {}; const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    if (data.getContext || data instanceof ImageData) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, data); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.generateMipmap(gl.TEXTURE_2D); const wr = opt.clamp ? gl.CLAMP_TO_EDGE : gl.REPEAT;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (this.aniso) gl.texParameterf(gl.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return t;
  }
  /* material prosedural: fn(u,v,o) mengisi o.r o.g o.b o.a o.h(tinggi) o.s(kilap) */
  mat(name, size, str, fn, opt) {
    const A = new Uint8Array(size * size * 4), B = new Uint8Array(size * size * 4), H = new Float32Array(size * size), o = { r: 0, g: 0, b: 0, a: 1, h: 0, s: 0 };
    for (let y = 0, k = 0; y < size; y++) for (let x = 0; x < size; x++, k++) {
      o.a = 1; fn(x / size, y / size, o); H[k] = o.h; const j = k * 4;
      A[j] = Math.sqrt(clamp(o.r, 0, 1)) * 255; A[j + 1] = Math.sqrt(clamp(o.g, 0, 1)) * 255; A[j + 2] = Math.sqrt(clamp(o.b, 0, 1)) * 255; A[j + 3] = clamp(o.a, 0, 1) * 255; B[j + 2] = clamp(o.s, 0, 1) * 255;
    }
    this.nrm(B, H, size, size, str);
    this.mats[name] = Object.assign({ alb: this.tex(A, size, size, opt), nrm: this.tex(B, size, size, opt), wet: .5, emis: 0 }, opt || {}); return this.mats[name];
  }
  nrm(B, H, w, h, str) {
    for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) {
      const l = H[y * w + (x + w - 1) % w], r = H[y * w + (x + 1) % w], d = H[((y + h - 1) % h) * w + x], u = H[((y + 1) % h) * w + x], c = H[k];
      const nx = (l - r) * str, ny = (d - u) * str, L = 1 / Math.sqrt(nx * nx + ny * ny + 1); B[k * 4] = nx * L * 127 + 128; B[k * 4 + 1] = ny * L * 127 + 128; B[k * 4 + 3] = clamp(1 + (c - (l + r + d + u) / 4) * str * .5 - (1 - c) * .35, 0, 1) * 255;
    }
  }
  /* material dari gambar canvas 2D (papan, darah, daun) */
  matCanvas(name, w, h, draw, opt) {
    opt = opt || {}; const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); draw(x, w, h);
    const d = x.getImageData(0, 0, w, h).data, A = new Uint8Array(w * h * 4), B = new Uint8Array(w * h * 4), H = new Float32Array(w * h);
    for (let k = 0; k < w * h; k++) { const j = k * 4, sy = h - 1 - (k / w | 0), sj = (sy * w + k % w) * 4; for (let a = 0; a < 4; a++) A[j + a] = d[sj + a]; H[k] = (d[sj] + d[sj + 1] + d[sj + 2]) / 765 * (opt.hk === undefined ? 1 : opt.hk) + (opt.ha ? d[sj + 3] / 255 * opt.ha : 0); B[j + 2] = (opt.gloss || 0) * 255; }
    this.nrm(B, H, w, h, opt.str || 0); if (opt.flatAO) for (let k = 0; k < w * h; k++) B[k * 4 + 3] = 255;
    this.mats[name] = Object.assign({ alb: this.tex(A, w, h, opt), nrm: this.tex(B, w, h, opt), wet: .5, emis: 0 }, opt); return this.mats[name];
  }
  add(geo, mat, extra) { const m = Object.assign(geo.build(this.gl), { mat }, extra); this.stat.push(m); return m; }
  mesh(parts) { return parts.map(([g, mat]) => Object.assign(g.build(this.gl), { mat })); }

  sprite(p, s, u, c, a, sx, cam) { // billboard; u = indeks petak atlas 4x4... (2x2)
    if (this.ns >= this.MAXS) return; const R = this.camR, U = this.camU, o = this.ns++ * 36, d = this.sd, tx = (u & 1) * .5, ty = (u >> 1) * .5, w = s * (sx || 1);
    for (let i = 0; i < 4; i++) {
      const x = (i === 1 || i === 2 ? 1 : -1) * w, y = (i > 1 ? 1 : -1) * s, q = o + i * 9;
      d[q] = p[0] + R[0] * x + U[0] * y; d[q + 1] = p[1] + R[1] * x + U[1] * y; d[q + 2] = p[2] + R[2] * x + U[2] * y;
      d[q + 3] = tx + (x > 0 ? .495 : .005); d[q + 4] = ty + (y > 0 ? .495 : .005); d[q + 5] = c[0]; d[q + 6] = c[1]; d[q + 7] = c[2]; d[q + 8] = a;
    }
  }
  setLight(u) {
    const gl = this.gl, L = this.light, e = this.env;
    if (u.uCam) gl.uniform3fv(u.uCam, this.eye); if (u.uLP) gl.uniform3fv(u.uLP, L.p); if (u.uLD) gl.uniform3fv(u.uLD, L.d); if (u.uLC) gl.uniform3fv(u.uLC, L.c); if (u.uCone) gl.uniform2fv(u.uCone, L.cone);
    gl.uniform3fv(u.uFog, e.fog); gl.uniform1f(u.uFogD, e.fogD); gl.uniform1f(u.uBeam, L.beam); gl.uniform3fv(u.uAmb, e.amb);
    const P = this.pl; gl.uniform4fv(u.uPL, [P[0].p[0], P[0].p[1], P[0].p[2], 1 / (P[0].r * P[0].r), P[1].p[0], P[1].p[1], P[1].p[2], 1 / (P[1].r * P[1].r)]); gl.uniform3fv(u.uPC, [...P[0].c, ...P[1].c]);
    if (u.uSunD) { gl.uniform3fv(u.uSunD, e.sunD); gl.uniform3fv(u.uSunC, e.sunC); }
    if (u.uSVP) gl.uniformMatrix4fv(u.uSVP, false, this.svp || this.I); if (u.uShadow) { gl.uniform1i(u.uShadow, 2); gl.uniform1f(u.uShOn, this.shOn ? 1 : 0); }
    if (u.uTime) gl.uniform1f(u.uTime, this.time);
  }
  bindMat(u, m) {
    if (this.curMat === m) return; this.curMat = m; const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, m.alb); if (u.uNrm) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, m.nrm); gl.uniform1f(u.uWet, m.wet); gl.uniform1f(u.uEmis, m.emis); }
  }
  geom(p, m) {
    const gl = this.gl, a = p.a; gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
    this.attrs([[a.aP, 3, gl.FLOAT, false, 32, 0], [a.aN === undefined ? -1 : a.aN, 3, gl.BYTE, true, 32, 12], [a.aT === undefined ? -1 : a.aT, 3, gl.BYTE, true, 32, 16], [a.aU === undefined ? -1 : a.aU, 2, gl.FLOAT, false, 32, 20], [a.aC === undefined ? -1 : a.aC, 4, gl.UNSIGNED_BYTE, true, 32, 28]]);
    gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0); this.draws++; this.tris += m.count / 3;
  }
  drawSkin(p, s) {
    const gl = this.gl, u = p.u, a = p.a, m = (this.level < 3 || p === this.depSkin) && s.lo || s.mesh; /* bayangan selalu memakai mesh ringan */
    gl.uniformMatrix4fv(u.uM, false, s.m); gl.uniform4fv(u.uB, s.bones);
    if (u.uSkin) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.tex); gl.uniform1i(u.uSkin, 0); gl.uniform1f(u.uTS, s.ts); gl.uniform1f(u.uGlow, s.glow); gl.uniform1f(u.uWet, s.wet); gl.uniform4fv(u.uMul, s.amb || [0, 0, 0, 0]); this.curMat = null; }
    gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); const g = (n) => a[n] === undefined ? -1 : a[n];
    this.attrs([[g('aP'), 3, gl.FLOAT, false, 32, 0], [g('aN'), 3, gl.BYTE, true, 32, 12], [g('aC'), 4, gl.UNSIGNED_BYTE, true, 32, 16], [g('aX'), 4, gl.UNSIGNED_BYTE, true, 32, 20], [g('aI'), 4, gl.UNSIGNED_BYTE, false, 32, 24], [g('aW'), 4, gl.UNSIGNED_BYTE, true, 32, 28]]);
    gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0); this.draws++; this.tris += m.count / 3;
  }
  shadowPass() {
    const gl = this.gl, L = this.light; this.shOn = false;
    if (!this.q.sh || !L.shadow || L.c[0] + L.c[1] + L.c[2] < .05) return;
    const vp = this.svp = M4.mul(M4.persp(Math.acos(L.cone[0]) * 2 + .06, 1, .12, 40), M4.view(L.p, L.d, 0)), fr = frustum(vp);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shf.f); gl.viewport(0, 0, this.shf.w, this.shf.w); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); this.curMat = null;
    const reach = L.reach || 22, near = (m) => sphereIn(fr, m.c, m.r) && Math.hypot(m.c[0] - L.p[0], m.c[1] - L.p[1], m.c[2] - L.p[2]) - m.r < reach;
    const go = (p, cut) => {
      const u = this.use(p); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform3fv(u.uLP, L.p); if (u.uTime) gl.uniform1f(u.uTime, this.time); if (u.uAlb) gl.uniform1i(u.uAlb, 0); gl.uniformMatrix4fv(u.uM, false, this.I);
      for (const m of this.stat) { const t = this.mats[m.mat]; if (!!t.cut !== cut || t.blend || m.noShadow || m.hide) continue; if (!near(m)) continue; if (cut) this.bindMat(u, t); this.geom(p, m); }
      for (const o of this.dyn) { if (o.hide || o.noShadow || (o.c && !sphereIn(fr, o.c, o.r || 2))) continue; gl.uniformMatrix4fv(u.uM, false, o.m); for (const m of o.mesh) { const t = this.mats[m.mat]; if (!!t.cut !== cut || t.blend) continue; if (cut) this.bindMat(u, t); this.geom(p, m); } }
    };
    go(this.dep, false); gl.disable(gl.CULL_FACE); if (this.stat.some(m => this.mats[m.mat].cut)) go(this.depCut, true); gl.enable(gl.CULL_FACE);
    for (const s of this.skins) if (!s.hide && sphereIn(fr, s.c, s.r)) { const u = this.use(this.depSkin); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform3fv(u.uLP, L.p); this.drawSkin(this.depSkin, s); }
    this.shOn = true; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.shf.t);
  }
  /* satu kamera -> viewport di dalam FBO. hook() dipanggil untuk langit/hujan */
  scene(cam, vx, vy, vw, vh, hooks) {
    const gl = this.gl, S = this.tier().s1, e = this.env;
    const f = cam.f || dirOf(cam.yaw, cam.pitch); this.eye = cam.p; this.camF = f;
    const V = M4.view(cam.p, f, cam.roll || 0), vp = this.vp = M4.mul(M4.persp(cam.fov || this.fov, vw / vh, .06, this.far), V), fr = frustum(vp);
    this.camR = [V[0], V[4], V[8]]; this.camU = [V[1], V[5], V[9]];
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo.f); gl.viewport(vx, vy, vw, vh); gl.enable(gl.SCISSOR_TEST); gl.scissor(vx, vy, vw, vh);
    const fc = e.fog.map(x => Math.sqrt(1 - Math.exp(-x))); gl.clearColor(fc[0], fc[1], fc[2], 1); gl.disable(gl.BLEND); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); this.curMat = null;
    const vis = []; const cd = this.cull || 60;
    for (const m of this.stat) { if (m.hide || !sphereIn(fr, m.c, m.r)) continue; const d = Math.hypot(m.c[0] - cam.p[0], m.c[1] - cam.p[1], m.c[2] - cam.p[2]) - m.r; if (d > (m.maxD || cd)) continue; m.d = d; vis.push(m); }
    vis.sort((a, b) => a.d - b.d);
    for (const s of this.skins) if (!s.hide && sphereIn(fr, s.c, s.r)) { const u = this.use(S.skin); this.setLight(u); gl.uniformMatrix4fv(u.uVP, false, vp); this.drawSkin(S.skin, s); }
    const pass = (p, sel) => {
      const u = this.use(p); this.setLight(u); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform1i(u.uAlb, 0); gl.uniform1i(u.uNrm, 1); this.curMat = null;
      if (u.uFluor) { gl.uniform3fv(u.uFluor, e.fluor); gl.uniform1f(u.uEmg, e.emg); }
      gl.uniformMatrix4fv(u.uM, false, this.I); gl.uniform4f(u.uMul, 1, 1, 1, 1);
      let ml = false; /* m.mul = [r,g,b,a]: pengali warna bake per mesh; a = lampu zona */
      for (const m of vis) { const t = this.mats[m.mat]; if (sel(t)) { if (m.mul) { gl.uniform4fv(u.uMul, m.mul); ml = true; } else if (ml) { gl.uniform4f(u.uMul, 1, 1, 1, 1); ml = false; } this.bindMat(u, t); this.geom(p, m); } }
      for (const o of this.dyn) { if (o.hide || (o.c && !sphereIn(fr, o.c, o.r || 2))) continue; gl.uniformMatrix4fv(u.uM, false, o.m); gl.uniform4fv(u.uMul, o.mul || [1, 1, 1, 1]); for (const m of o.mesh) { const t = this.mats[m.mat]; if (sel(t)) { this.bindMat(u, t); this.geom(p, m); } } }
    };
    pass(S.world, t => !t.cut && !t.blend);
    if (Object.values(this.mats).some(t => t.cut)) { gl.disable(gl.CULL_FACE); pass(S.cut, t => t.cut); gl.enable(gl.CULL_FACE); }
    if (hooks && hooks.sky) hooks.sky(vp, vw / vh);
    gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1.5, -3);
    pass(S.world, t => t.blend === 1); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE); if (Object.values(this.mats).some(t => t.blend === 2)) pass(S.world, t => t.blend === 2);
    if (hooks && hooks.fx) hooks.fx(vp);
    this.flushSprites(vp);
    gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
  }
  flushSprites(vp) {
    if (!this.ns) return; const gl = this.gl, p = this.spr, u = this.use(p), a = p.a; gl.blendFunc(gl.ONE, gl.ONE); gl.uniformMatrix4fv(u.uVP, false, vp); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.sprTex); gl.uniform1i(u.uAlb, 0); this.curMat = null;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.sb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.sd.subarray(0, this.ns * 36)); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.si);
    this.attrs([[a.aP, 3, gl.FLOAT, false, 36, 0], [a.aU, 2, gl.FLOAT, false, 36, 12], [a.aC, 4, gl.FLOAT, false, 36, 20]]); gl.disable(gl.CULL_FACE); gl.drawElements(gl.TRIANGLES, this.ns * 6, gl.UNSIGNED_SHORT, 0); gl.enable(gl.CULL_FACE); this.draws++; this.ns = 0;
  }
  finish() {
    const gl = this.gl, p = this.tier().post, u = this.use(p), o = this.post; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.w, this.h); gl.disable(gl.DEPTH_TEST);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.fbo.t); this.curMat = null; gl.uniform1i(u.uT, 0); gl.uniform1f(u.uTime, this.time % 100); gl.uniform1f(u.uGrain, o.grain); gl.uniform1f(u.uRed, o.red); gl.uniform1f(u.uFade, o.fade); gl.uniform1f(u.uVig, o.vig); gl.uniform1f(u.uGlitch, o.glitch); gl.uniform1f(u.uExp, o.exp); gl.uniform3fv(u.uTint, o.tint);
    if (u.uAb) { gl.uniform1f(u.uAb, o.ab); gl.uniform2f(u.uRes, this.w, this.h); }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.qb); this.attrs([[p.a.aP, 2, gl.FLOAT, false, 0, 0]]); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST);
  }
  /* atlas sprite: 0 cahaya, 1 asap, 2 goresan, 3 percik */
  makeSprites() {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), im = x.createImageData(128, 128);
    for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) {
      const q = (i >> 6) + (j >> 6) * 2, u = (i & 63) / 32 - 1 + 1 / 64, v = (j & 63) / 32 - 1 + 1 / 64, r = Math.sqrt(u * u + v * v); let a = 0;
      if (q === 0) a = Math.pow(Math.max(1 - r, 0), 2.4) + Math.max(0, .25 - r * 1.6); else if (q === 1) a = Math.pow(Math.max(1 - r, 0), 1.2) * smooth(.25, .75, N.fbm((i & 63) / 64, (j & 63) / 64, 4, 4)); else if (q === 2) a = Math.max(0, 1 - Math.abs(u) * 6) * Math.max(0, 1 - v * v); else a = Math.max(0, 1 - Math.abs(r - .7) * 7);
      const k = (j * 128 + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = clamp(a, 0, 1) * 255;
    }
    this.sprTex = this.tex(im, 128, 128, { clamp: true });
  }
}

/* ============================= INPUT ======================================= */
const Input = {
  k: {}, hit: {}, dx: 0, dy: 0, sens: 1, locked: false, drag: false, onUnlock: null,
  init(cv) {
    const stop = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'ControlLeft'];
    addEventListener('keydown', e => { if (stop.includes(e.code)) e.preventDefault(); if (!e.repeat) { this.k[e.code] = true; this.hit[e.code] = true; } });
    addEventListener('keyup', e => { this.k[e.code] = false; });
    addEventListener('blur', () => { this.k = {}; });
    addEventListener('mousemove', e => { if (this.locked || this.drag) { this.dx += clamp(e.movementX || 0, -160, 160); this.dy += clamp(e.movementY || 0, -160, 160); } });
    addEventListener('mousedown', e => { if (e.target !== cv) return; this.hit['Mouse' + e.button] = true; if (!this.locked) this.drag = true; });
    addEventListener('mouseup', () => { this.drag = false; }); addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('pointerlockchange', () => { const was = this.locked; this.locked = document.pointerLockElement === cv; if (was && !this.locked && this.onUnlock) this.onUnlock(); }); this.cv = cv;
  },
  lock() { try { const p = this.cv.requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { } },
  unlock() { if (document.pointerLockElement) document.exitPointerLock(); },
  end() { this.hit = {}; this.dx = this.dy = 0; }
};
