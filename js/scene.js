/* One engraved clay amphora, modelled and lit in raw WebGL 2 (no library).
   It can break into 26 shards and be mended with gold. The light follows the mouse. */
const makeScene = () => {
  const cv = document.getElementById("gl");
  const gl = cv.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const H = 3.45, D = 8, TAU = Math.PI * 2, CELLS = 26, SH = CELLS + 2, THICK = .075, CIRC = 5.4;
  let seed = 11; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  /* ---- silhouette: smooth curve through [height from the top, radius] ---- */
  const P = [[0,.122],[.018,.128],[.04,.112],[.07,.1],[.12,.102],[.165,.135],[.22,.212],[.3,.288],[.38,.318],[.46,.314],[.55,.285],[.65,.236],[.75,.182],[.85,.133],[.93,.104],[.958,.1],[.972,.112],[1,.112]];
  const rad = t => {
    let i = 0; while (i < P.length - 2 && P[i + 1][0] < t) i++;
    const p = k => P[Math.max(0, Math.min(P.length - 1, k))], [x1, y1] = p(i), [x2, y2] = p(i + 1), [x0, y0] = p(i - 1), [x3, y3] = p(i + 2), h = x2 - x1, u = Math.max(0, Math.min(1, (t - x1) / h));
    const m1 = (y2 - y0) / (x2 - x0 || 1) * h, m2 = (y3 - y1) / (x3 - x1 || 1) * h, u2 = u * u, u3 = u2 * u;
    return ((2*u3 - 3*u2 + 1) * y1 + (u3 - 2*u2 + u) * m1 + (3*u2 - 2*u3) * y2 + (u3 - u2) * m2) * H;
  };

  /* ---- fracture: the same formula is used here and in the shader ---- */
  const site = []; for (let i = 0; i < CELLS; i++) { let best, bd = -1; for (let k = 0; k < 14; k++) { const c = [R(), .03 + R() * .94]; let d = 9; for (const s of site) { let x = Math.abs(c[0] - s[0]); x = Math.min(x, 1 - x); d = Math.min(d, Math.hypot(x * CIRC, (c[1] - s[1]) * H)); } if (d > bd) { bd = d; best = c; } } site.push(best); }
  const cell = (u, t) => {
    const a = u * TAU, wx = .06 * (Math.sin(3 * a + t * 23) + .5 * Math.sin(11 * a - t * 47)), wy = .06 * (Math.cos(5 * a - t * 31) + .5 * Math.sin(7 * a + t * 71)); let b = 9, id = 0;
    site.forEach((s, i) => { let x = u - s[0]; x -= Math.round(x); const d = Math.hypot(x * CIRC + wx, (t - s[1]) * H + wy); if (d < b) { b = d; id = i; } }); return id;
  };

  /* ---- mesh ---- vertex: position 3, normal 3, uv 2, shard, depth in the wall (2 = handle) */
  const NU = 192, NT = 132, ids = [], pt = (u, t, d) => { const e = .0015, r = rad(t), s = (rad(Math.min(1, t + e)) - rad(Math.max(0, t - e))) / ((Math.min(1, t + e) - Math.max(0, t - e)) * H), l = Math.hypot(1, s), a = u * TAU, n = [Math.cos(a) / l, s / l, Math.sin(a) / l], q = Math.max(.02, r - THICK * d); return [Math.cos(a) * q, (.5 - t) * H, Math.sin(a) * q, ...n]; };
  for (let j = 0; j <= NT; j++) { ids.push([]); for (let i = 0; i <= NU; i++) ids[j].push(cell(i / NU, j / NT)); }
  const parts = [[], [], []];
  const quad = (to, a, b, c, d) => { for (const v of [a, b, c, a, c, d]) to.push(...v); };
  for (let j = 0; j < NT; j++) for (let i = 0; i < NU; i++) {
    const set = new Set(); for (let y = -1; y <= 2; y++) for (let x = -1; x <= 2; x++) set.add(ids[Math.max(0, Math.min(NT, j + y))][(i + x + NU) % NU]);
    const u0 = i / NU, u1 = (i + 1) / NU, t0 = j / NT, t1 = (j + 1) / NT;
    for (const s of set) { const at = (to, d) => { const v = (u, t) => [...pt(u, t, d), u, t, s, d]; quad(to, v(u0, t0), v(u1, t0), v(u1, t1), v(u0, t1)); }; at(parts[0], 0); at(parts[1], 1); if (set.size > 1) for (let k = 1; k < 7; k++) at(parts[2], k / 7); }
  }
  for (let i = 0; i < NU; i++) {                                  // lip and foot
    const u0 = i / NU, u1 = (i + 1) / NU, c = Math.max(0, .5 / NT), lip = (u, d) => { const p = pt(u, 0, d); return [p[0], p[1], p[2], 0, 1, 0, u, .004, 0, d * .25]; }, foot = (u, k) => { const p = pt(u, 1, 0); return [p[0] * k, p[1], p[2] * k, 0, -1, 0, u, .996, 0, 0]; };
    for (const [f, a, b, t] of [[lip, 0, 1, .004], [foot, 1, 0, .996]]) for (const s of new Set([cell(u0, t), cell(u1, t)])) { const v = (u, k) => { const w = f(u, k); w[8] = s; return w; }; quad(parts[0], v(u0, a), v(u1, a), v(u1, b), v(u0, b)); }
  }
  for (const s of [-1, 1]) {                                     // handles
    const y = t => (.5 - t) * H, b = [[rad(.05) - .03, y(.045)], [.98, y(-.012)], [1.05, y(.17)], [rad(.215) - .05, y(.222)]], N = 40, M = 18, ring = [];
    for (let i = 0; i <= N; i++) { const t = i / N, q = 1 - t, w = [q*q*q, 3*q*q*t, 3*q*t*t, t*t*t], g = [-3*q*q, 3*q*q - 6*q*t, 6*q*t - 3*t*t, 3*t*t], f = (k, c) => b.reduce((v, p, o) => v + p[c] * k[o], 0), x = f(w, 0), yy = f(w, 1), dx = f(g, 0), dy = f(g, 1), l = Math.hypot(dx, dy), k = 1 + .5 * Math.pow(Math.abs(2 * t - 1), 4);
      ring.push([...Array(M + 1)].map((_, m) => { const a = m / M * TAU, c = Math.cos(a), z = Math.sin(a), nx = -dy / l * c, ny = dx / l * c; return [s * (x + nx * .075 * k), yy + ny * .075 * k, z * .115 * k, s * nx, ny, z, t * .22 + (s > 0 ? .5 : 0), .86 + m / M * .05, CELLS + (s > 0 ? 1 : 0), 2]; })); }
    for (let i = 0; i < N; i++) for (let m = 0; m < M; m++) quad(parts[0], ring[i][m], ring[i + 1][m], ring[i + 1][m + 1], ring[i][m + 1]);
  }
  const count = parts.map(p => p.length / 10), all = new Float32Array(parts[0].length + parts[1].length + parts[2].length);
  all.set(parts[0]); all.set(parts[1], parts[0].length); all.set(parts[2], parts[0].length + parts[1].length);

  /* ---- programs ---- */
  const build = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, "#version 300 es\nprecision highp float;\n" + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return p; };
  const NOISE = `
  float hs(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
  float ns(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z); }
  float fb(vec3 p){ return ns(p)*.5+ns(p*2.1)*.26+ns(p*4.3)*.14+ns(p*8.7)*.1; }`;
  /* surface details are carved once into textures: engraving, wear, fracture lines */
  const bake = build(`out vec2 v; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); v=p*.5+.5; gl_Position=vec4(p,0.,1.); }`, NOISE + `
  in vec2 v; uniform vec2 uSite[${CELLS}]; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
  float line(float d,float w){ return 1.-smoothstep(w*.45,w,abs(d)); }
  float tri(float x){ return abs(fract(x)-.5)*2.; }
  float cut(vec2 p){ float t=p.y,c=0.;
    float L[14]=float[14](.145,.153,.222,.23,.348,.356,.392,.4,.566,.574,.612,.62,.9,.908);
    for(int i=0;i<14;i++) c=max(c,line(t-L[i],.0028));
    if(t>.236&&t<.342){ float y=(t-.236)/.106, z=tri(p.x*22.), k=y-z*.62; for(int i=0;i<4;i++) c=max(c,line(k-.06-float(i)*.1,.034)); }
    if(t>.36&&t<.388) c=max(c,line(fract(p.x*96.+(t-.374)*20.)-.5,.24));
    if(t>.406&&t<.56){ float y=(t-.406)/.154, z=tri(p.x*14.), k=y-z*.6; for(int i=0;i<5;i++) c=max(c,line(k-.05-float(i)*.082,.027)); float q=abs(y-.9+z*.0), dd=length(vec2((fract(p.x*14.+.5)-.5)*1.9,(y-.14)*.75)); c=max(c,line(dd-.07,.03)); c=max(c,1.-smoothstep(.018,.03,dd)); }
    if(t>.58&&t<.607) c=max(c,line(tri(p.x*70.)-(t-.58)/.027,.3));
    return c; }
  vec3 cyl(vec2 p){ float a=p.x*6.2831853; return vec3(cos(a)*.95,p.y*3.45,sin(a)*.95); }
  float hgt(vec2 p){ vec3 q=cyl(p); float worn=smoothstep(.36,.6,fb(q*1.7+4.)); float pit=smoothstep(.72,.8,ns(q*21.))*.5+smoothstep(.76,.84,ns(q*47.))*.35;
    return -cut(p)*(.45+.55*worn)*.02-pit*.012+fb(q*9.)*.017+ns(q*70.)*.0022+sin(p.y*760.+fb(q*2.)*7.)*.0009; }
  void main(){ vec2 p=vec2(v.x,v.y); float e=1./3000.; float h=hgt(p), hx=hgt(p+vec2(e,0.)), hy=hgt(p+vec2(0.,e));
    vec2 g=vec2((hx-h)/(e*5.4),(hy-h)/(e*3.45)); vec3 q=cyl(p); float c=cut(p);
    float a=p.x*6.2831853,t=p.y; vec2 w=.06*vec2(sin(3.*a+t*23.)+.5*sin(11.*a-t*47.),cos(5.*a-t*31.)+.5*sin(7.*a+t*71.)); float f1=9.,f2=9.; int id=0;
    for(int i=0;i<${CELLS};i++){ float x=p.x-uSite[i].x; x-=round(x); float d=length(vec2(x*${CIRC.toFixed(2)},(t-uSite[i].y)*${H})+w); if(d<f1){ f2=f1; f1=d; id=i; } else if(d<f2) f2=d; }
    o0=vec4(clamp(-g*.55+.5,0.,1.),1.-c*.85,fb(q*2.3+9.)*.75+ns(q*30.)*.25);
    o1=vec4(clamp((f2-f1)*4.,0.,1.),float(id)/255.,0.,1.); }`);
  const TW = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE)), TH = TW / 2, fbo = gl.createFramebuffer();
  const tx = [0, 1].map(i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, i ? 1 : 12, gl.RGBA8, TW, TH); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, i ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, i ? gl.NEAREST : gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0); return t; });
  gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.viewport(0, 0, TW, TH); gl.useProgram(bake); gl.uniform2fv(gl.getUniformLocation(bake, "uSite"), site.flat()); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.activeTexture(gl.TEXTURE0); gl.generateMipmap(gl.TEXTURE_2D); const an = gl.getExtension("EXT_texture_filter_anisotropic"); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);

  const vase = build(`layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aT; layout(location=3) in vec2 aS;
  uniform mat4 uS[${SH}]; uniform mat4 uO; uniform vec2 uF; out vec3 vP,vN,vX,vL; out vec2 vT; flat out float vS; out float vD;
  void main(){ mat4 m=uO*uS[int(aS.x+.5)]; vec4 w=m*vec4(aP,1.); vP=w.xyz; vL=aP; mat3 r=mat3(m); float a=aT.x*6.2831853; vN=r*aN; vX=r*vec3(-sin(a),0.,cos(a)); vT=aT; vS=aS.x; vD=aS.y; float z=${D}.-w.z; gl_Position=vec4(w.x*uF.x,w.y*uF.y,z*1.004-.2,z); }`, NOISE + `
  in vec3 vP,vN,vX,vL; in vec2 vT; flat in float vS; in float vD; uniform sampler2D uA,uB; uniform float uBreak,uGold,uExp,uScan; uniform vec3 uLight; out vec4 o;
  float ggx(vec3 n,vec3 v,vec3 l,float r){ vec3 h=normalize(v+l); float a=r*r,a2=a*a,nh=max(dot(n,h),0.),d=nh*nh*(a2-1.)+1.; float k=(r+1.)*(r+1.)/8.,nl=max(dot(n,l),0.),nv=max(dot(n,v),.001); return a2/(3.1416*d*d)*nl/((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.); }
  void main(){
    bool body=vS<${CELLS - .5}; vec4 c=texture(uB,vT); if(body&&uBreak>.0004&&abs(c.g*255.-vS)>.5) discard;
    vec4 s=texture(uA,vT); vec3 v=normalize(vec3(0.,0.,${D}.)-vP), n=normalize(vN), x=normalize(vX), y=normalize(cross(x,n)); bool wall=vD>.02&&vD<.98, in_=vD>.98&&vD<1.5;
    vec2 g=(s.xy-.5)*1.8; float cav=s.z, seam=0.; vec3 alb=mix(vec3(.30,.128,.062),vec3(.56,.30,.165),s.w)*mix(.32,1.,cav);
    if(vD>1.5){ g*=.6; }
    if(in_){ n=-n; g*=.25; cav=.55; alb=vec3(.24,.11,.06); }
    if(wall){ float q=ns(vL*42.); n=normalize(mix(n,v,.75)+(vec3(q,ns(vL*47.+3.),ns(vL*39.+8.))-.5)*.9); g*=0.; alb=mix(vec3(.46,.2,.1),vec3(.66,.37,.21),q); cav=.9; }
    if(!in_&&!wall) n=normalize(n+x*g.x-y*g.y);
    float rough=.5+.22*s.w; vec3 f0=vec3(.045);
    if(body&&!wall&&uGold>.001){ float d=c.r/4., fl=ns(vL*9.)*.012; seam=(1.-smoothstep(.016+fl,.026+fl,d))*smoothstep(0.,.12,uGold*1.15-(vL.y/3.45+.5)); if(!in_){ n=normalize(mix(n,normalize(vN+(ns(vL*30.)-.5)*.5),seam)); } alb=mix(alb,vec3(.16,.085,.02),seam); rough=mix(rough,.27,seam); f0=mix(f0,vec3(1.,.67,.29),seam); }
    if(wall&&uGold>.001) { alb=mix(alb,vec3(.5,.3,.1),uGold); f0=mix(f0,vec3(1.,.67,.29),uGold*.8); }
    vec3 L=uLight-vP; float d=length(L); L/=d; float at=26./(5.+d*d);
    vec3 rim=normalize(vec3(3.6,1.4,-2.6)), rl=normalize(vec3(-3.8,.4,-2.2));
    float nl=max(dot(n,L),0.), geo=smoothstep(-.12,.3,dot(normalize(vN)*(in_?-1.:1.),L));
    float ao=mix(.55,1.,cav)*(body?mix(1.,.45,smoothstep(.09,0.,abs(vT.y-.135))):1.);
    vec3 warm=vec3(1.,.84,.64), col=alb*warm*nl*geo*at*2.3+f0*warm*ggx(n,v,L,rough)*at*geo*7.;
    col+=alb*vec3(1.,.55,.28)*(max(dot(n,rim),0.)*1.5+max(dot(n,rl),0.)*.5)+f0*vec3(1.,.7,.42)*(ggx(n,v,rim,rough)*9.+ggx(n,v,rl,rough)*5.);
    col+=alb*vec3(.10,.07,.055)*(.6+.4*n.y); col*=ao;
    col+=vec3(1.,.55,.16)*seam*(.34+.9*exp(-pow((vL.y/3.45+.5-uGold*1.15+.05)*14.,2.))*step(uGold,.995));
    col+=vec3(1.,.72,.38)*exp(-pow((vL.y-uScan)*26.,2.))*.7*(in_?0.:1.);
    col*=uExp*mix(1.,.2+.8*smoothstep(.1,.6,uExp),seam); col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14); o=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.);
  }`);
  const dust = build(`uniform float uT; uniform vec2 uF; uniform float uPx; out float a; float h(float n){ return fract(sin(n*12.9898)*43758.5453); }
  void main(){ float i=float(gl_VertexID); vec3 p=vec3(h(i)*9.-4.5,mod(h(i+.3)*5.+uT*.05*(h(i+.7)+.3),5.)-2.5,h(i+.5)*6.-3.); p.x+=sin(uT*.13+i)*.3; float z=${D}.-p.z; gl_Position=vec4(p.x*uF.x,p.y*uF.y,z*1.004-.2,z); gl_PointSize=uPx*(.03+h(i+.9)*.05)*${D}./z; a=.10+.16*sin(uT*.4+i*3.)*sin(uT*.4+i*3.); }`,
  `in float a; uniform float uE; out vec4 o; void main(){ float d=length(gl_PointCoord-.5)*2.; float k=pow(max(0.,1.-d),2.)*a*uE; o=vec4(vec3(1.,.76,.5)*k,k*.3); }`);
  const U = (p, l) => Object.fromEntries(l.map(n => [n, gl.getUniformLocation(p, n)])), V = U(vase, ["uS","uO","uF","uA","uB","uBreak","uGold","uExp","uScan","uLight"]), W = U(dust, ["uT","uF","uPx","uE"]);
  const va = gl.createVertexArray(), empty = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, all, gl.STATIC_DRAW);
  [[3, 0], [3, 3], [2, 6], [2, 8]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o * 4); });
  gl.useProgram(vase); gl.uniform1i(V.uA, 0); gl.uniform1i(V.uB, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tx[1]);

  /* ---- shards: each one drifts away from the vase around its own centre ---- */
  const shard = [...Array(SH)].map((_, i) => { let c, n; if (i < CELLS) { const p = pt(...site[i], 0); c = p.slice(0, 3); n = p.slice(3); } else { const s = i > CELLS ? 1 : -1; c = [s * .8, 1.3, 0]; n = [s, .25, 0]; }
    const ax = [R() - .5, R() - .5, R() - .5], l = Math.hypot(...ax); return { c, n, ax: ax.map(v => v / l), k: .5 + R() * 1.1, a: (R() - .5) * 3.4, dy: (R() - .42) * .9, ph: R() * 6 }; });
  const mats = new Float32Array(SH * 16);
  const pose = (b, t) => shard.forEach((s, i) => {
    const e = b * s.k, a = s.a * b + Math.sin(t * .35 + s.ph) * .16 * Math.min(1, b * 3), c = Math.cos(a), q = Math.sin(a), k = 1 - c, [x, y, z] = s.ax, m = [k*x*x+c, k*x*y+q*z, k*x*z-q*y, k*x*y-q*z, k*y*y+c, k*y*z+q*x, k*x*z+q*y, k*y*z-q*x, k*z*z+c], fl = Math.sin(t * .5 + s.ph) * .05 * Math.min(1, b * 3);
    const p = [0, 1, 2].map(j => s.c[j] - (m[j] * s.c[0] + m[j + 3] * s.c[1] + m[j + 6] * s.c[2]) + s.n[j] * e * 1.5 + (j === 1 ? s.dy * b * 1.3 + fl : 0));
    mats.set([m[0], m[1], m[2], 0, m[3], m[4], m[5], 0, m[6], m[7], m[8], 0, ...p, 1], i * 16);
  });

  let dpr = Math.min(devicePixelRatio || 1, 1.5), k = 1;
  const size = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; k = Math.min(innerWidth / 1920, innerHeight / 1080); };
  addEventListener("resize", size); size();
  return {
    slower() { if (dpr > .6) { dpr *= .75; size(); } },
    /* x, y: place; s: size; ry, rx: angles; b: broken 0..1; g: gold 0..1; e: light 0..1 */
    draw({ x, y, s, ry, rx, b, g, e, scan = 9, light, time }) {
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const fy = 2 * D / (4 * innerHeight / (1080 * k)), fx = fy * innerHeight / innerWidth, a = Math.cos(ry), q = Math.sin(ry), c = Math.cos(rx), d = Math.sin(rx);
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(vase); gl.bindVertexArray(va); pose(b, time);
      gl.uniformMatrix4fv(V.uS, false, mats); gl.uniformMatrix4fv(V.uO, false, [a*s, q*d*s, -q*c*s, 0, 0, c*s, d*s, 0, q*s, -a*d*s, a*c*s, 0, x, y, 0, 1]);
      gl.uniform2f(V.uF, fx, fy); gl.uniform1f(V.uBreak, b); gl.uniform1f(V.uGold, g); gl.uniform1f(V.uExp, e); gl.uniform1f(V.uScan, scan); gl.uniform3f(V.uLight, ...light);
      gl.drawArrays(gl.TRIANGLES, 0, count[0] + count[1] + (b > .0004 ? count[2] : 0));
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(dust); gl.bindVertexArray(empty);
      gl.uniform1f(W.uT, time); gl.uniform2f(W.uF, fx, fy); gl.uniform1f(W.uPx, 270 * k * dpr); gl.uniform1f(W.uE, Math.min(1, .25 + e)); gl.drawArrays(gl.POINTS, 0, 90);
    }
  };
};
