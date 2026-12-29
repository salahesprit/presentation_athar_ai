/* The virtual museum: a vaulted gallery drawn in WebGL 2. Each object was captured from every side,
   so it turns as you walk past it. Hannibal walks ahead and explains. */
const makeMuseum = cv => {
  const gl = cv.getContext("webgl2", { antialias: true, alpha: false, failIfMajorPerformanceCaveat: true }); if (!gl) return null;
  const M = MUSEUM, N = M.objects.length, GAP = 5.5, Z = i => -10 - i * GAP, SIDE = i => i % 2 ? 1 : -1, END = -58, PX = 2.75;
  const PED = M.objects.map(o => o.h > 1.5 ? .5 : o.h > 1.1 ? .9 : o.h < .6 ? 1.2 : 1.08);

  /* ---- geometry: position 3, normal 3, material ---- */
  const v = []; const tri = (a, b, c, n, m) => { for (const p of [a, b, c]) v.push(...p, ...(Array.isArray(n[0]) ? n[[a, b, c].indexOf(p)] : n), m); };
  const quad = (a, b, c, d, n, m) => { tri(a, b, c, Array.isArray(n[0]) ? [n[0], n[1], n[2]] : n, m); tri(a, c, d, Array.isArray(n[0]) ? [n[0], n[2], n[3]] : n, m); };
  const box = (x0, x1, y0, y1, z0, z1, m) => {
    quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],m); quad([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[0,0,-1],m);
    quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],m); quad([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],[1,0,0],m); quad([x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],[0,1,0],m); };
  const arc = (i, r) => { const a = i / 28 * Math.PI; return [Math.cos(a) * (5 - r), 4 + Math.sin(a) * (2.4 - r)]; }, nrm = i => { const a = i / 28 * Math.PI, x = -Math.cos(a) / 5, y = -Math.sin(a) / 2.4, l = Math.hypot(x, y); return [x / l, y / l, 0]; };
  for (const s of [-1, 1]) { quad([s*5,0,8],[s*5,0,END],[s*5,4,END],[s*5,4,8],[-s,0,0],0); box(s > 0 ? 4.9 : -5, s > 0 ? 5 : -4.9, 3.95, 4.02, END, 8, 5); }
  for (let i = 0; i < 28; i++) { const a = arc(i, 0), b = arc(i + 1, 0); quad([...a,8],[...a,END],[...b,END],[...b,8],[nrm(i),nrm(i),nrm(i+1),nrm(i+1)],0); for (const [z, n] of [[END, 1], [8, -1]]) tri([0,4,z],[...a,z],[...b,z],[0,0,n],0); }
  for (const [z, n] of [[END, 1], [8, -1]]) quad([-5,0,z],[5,0,z],[5,4,z],[-5,4,z],[0,0,n],0);
  for (let k = -1; k <= N; k++) {                                // pillars and ribs
    const z = Z(k) + GAP / 2, w = .34; for (const s of [-1, 1]) { box(s > 0 ? 4.62 : -5, s > 0 ? 5 : -4.62, 0, 4, z - w, z + w, 1); box(s > 0 ? 4.5 : -5, s > 0 ? 5 : -4.5, 0, .35, z - w - .1, z + w + .1, 1); box(s > 0 ? 4.5 : -5, s > 0 ? 5 : -4.5, 3.78, 4.04, z - w - .1, z + w + .1, 1); }
    for (let i = 0; i < 28; i++) { const a = arc(i, .38), b = arc(i + 1, .38), A = arc(i, 0), B = arc(i + 1, 0); quad([...a,z+w],[...a,z-w],[...b,z-w],[...b,z+w],[nrm(i),nrm(i),nrm(i+1),nrm(i+1)],1); quad([...a,z+w],[...b,z+w],[...B,z+w],[...A,z+w],[0,0,1],1); quad([...a,z-w],[...b,z-w],[...B,z-w],[...A,z-w],[0,0,-1],1); } }
  M.objects.forEach((o, i) => { const x = SIDE(i) * PX, z = Z(i), h = PED[i], w = Math.max(.42, o.w * .36); box(x-w, x+w, .1, h-.06, z-w, z+w, 3); box(x-w-.06, x+w+.06, h-.06, h, z-w-.06, z+w+.06, 3); box(x-w-.08, x+w+.08, 0, .1, z-w-.08, z+w+.08, 5.5); });
  for (let i = 0; i < N; i++) { const s = -SIDE(i); box(s > 0 ? 4.9 : -5, s > 0 ? 5 : -4.9, 1.42, 3.22, Z(i) - 1.32, Z(i) + 1.32, 4); }
  /* a classroom, 40 m to the side: windows, desks, a board */
  quad([34,0,2],[34,0,-11],[34,3.6,-11],[34,3.6,2],[1,0,0],7); quad([46,0,2],[46,0,-11],[46,3.6,-11],[46,3.6,2],[-1,0,0],7); quad([34,0,-11],[46,0,-11],[46,3.6,-11],[34,3.6,-11],[0,0,1],7); quad([34,0,2],[46,0,2],[46,3.6,2],[34,3.6,2],[0,0,-1],7); quad([34,3.6,2],[46,3.6,2],[46,3.6,-11],[34,3.6,-11],[0,-1,0],7);
  for (let i = 0; i < 3; i++) { const z = -1.4 - i * 3.5; box(34, 34.06, 1, 3.1, z - 1.15, z + 1.15, 6); for (const d of [-1.2, 0, 1.2]) box(34, 34.14, .95, 3.15, z + d - .04, z + d + .04, 8); for (const y of [.95, 2.05, 3.1]) box(34, 34.14, y, y + .06, z - 1.2, z + 1.2, 8); }
  box(37.2, 44.6, .95, 2.95, -11, -10.93, 8); box(37.32, 44.48, 1.07, 2.83, -10.95, -10.9, 9);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = 36.2 + c * 2.5, z = -1.6 - r * 2.1; box(x - .62, x + .62, .72, .77, z - .3, z + .3, 8); for (const a of [-.55, .55]) for (const b of [-.24, .24]) box(x + a - .025, x + a + .025, 0, .72, z + b - .025, z + b + .025, 3); box(x - .22, x + .22, .42, .46, z + .5, z + .92, 8); box(x - .22, x + .22, .62, .92, z + .9, z + .94, 8); for (const a of [-.19, .19]) box(x + a - .02, x + a + .02, 0, .9, z + .88, z + .92, 3); }
  box(37.2, 39.4, .8, .86, -9.3, -8.5, 8); box(37.3, 37.36, 0, .8, -9.2, -8.6, 3); box(39.24, 39.3, 0, .8, -9.2, -8.6, 3); box(37.36, 39.24, .3, .8, -9.18, -9.14, 8);
  const nRoom = v.length / 7; quad([-5,0,8],[5,0,8],[5,0,END],[-5,0,END],[0,1,0],2); quad([34,0,2],[46,0,2],[46,0,-11],[34,0,-11],[0,1,0],2);

  /* ---- programs ---- */
  const build = (a, b) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]]) { const o = gl.createShader(t); gl.shaderSource(o, "#version 300 es\nprecision highp float;\n" + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return p; };
  const CAM = `uniform mat4 uV; uniform vec3 uC; uniform float uM;`, END_ = `vec3 fin(vec3 c,float d){ c=mix(vec3(1.25,.90,.60),c,exp(-d*.016)); c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }`;
  const room = build(`layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in float m; ${CAM} out vec3 P,Q; flat out float T; void main(){ P=p; Q=n; T=m; gl_Position=uV*vec4(p.x,p.y*uM,p.z,1.); }`,
  `in vec3 P,Q; flat in float T; ${CAM} uniform vec3 uH,uJ; out vec4 o; ${END_}
  float h(vec3 p){ p=fract(p*vec3(.1031,.103,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
  float ns(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
  float spot(vec3 l,vec3 to,float a,float b,vec3 n){ vec3 d=l-P; float r=length(d); d/=r; return smoothstep(a,b,dot(-d,normalize(to-l)))*max(dot(n,d),0.)/(1.+r*r*.09); }
  void main(){ vec3 n=normalize(Q); float g=ns(P*3.1)*.5+ns(P*9.)*.3+ns(P*31.)*.2, al=1.; vec3 a=vec3(.70,.50,.33)*(.86+.24*g);
    vec3 E=uC-P; E.y=uC.y-P.y; float d=length(E);
    if(T==1.) a=vec3(.80,.61,.43)*(.84+.28*g);
    if(T==3.) a=vec3(.36,.125,.055)*(.8+.4*g);
    if(T==4.) a=vec3(.42,.26,.10);
    if(T==2.){ vec2 t=P.xz/1.25, f=abs(fract(t)-.5); float c=mod(floor(t.x)+floor(t.y),2.), v=smoothstep(.06,.0,abs(ns(P*1.3+ns(P*3.)*1.4)-.5)); a=mix(vec3(.46,.30,.185),vec3(.74,.57,.40),c)*(.86+.24*g)-v*.05; a*=1.-.6*smoothstep(.488,.497,max(f.x,f.y)); al=mix(.93,.52,pow(1.-abs(E.y)/d,4.)); }
    if(T==7.) a=vec3(.76,.57,.39)*(.86+.24*g); if(T==8.) a=vec3(.30,.165,.085)*(.6+.6*ns(P*vec3(2.,26.,3.))); if(T==9.) a=vec3(.045,.05,.04)*(.7+.6*g);
    if(P.x>20.){ float li=0.; for(float i=0.;i<3.;i++){ vec3 l=vec3(34.4,2.2,-1.4-i*3.5)-P; float r=length(l); li+=max(dot(n,l/r),0.)/(1.+r*r*.10)*1.5; }
      li+=spot(vec3(41.6,3.5,-7.),vec3(41.,1.8,-11.),.55,.95,n)*3.; vec3 hl=uH-P; float hd=dot(hl,hl); if(T==2.) a*=1.3;
      vec3 c=a*(vec3(1.,.90,.72)*li*.75+vec3(.58,.51,.43)+vec3(1.,.66,.28)*max(dot(n,normalize(hl)),0.)*1.3/(.6+hd));
      if(T==6.) c=vec3(1.,.74,.44)*(1.1+.25*sin(P.y*1.2)); if(T==2.){ float r=length(hl.xz); c=mix(c,vec3(.80,.22,.05),smoothstep(.05,.0,abs(r-.52))*.85); c+=vec3(1.,.68,.3)*smoothstep(.6,.0,r)*.3; }
      o=vec4(fin(c,d),al); return; }
    float k=floor((-P.z-10.)/${GAP}+.5), li=0.;
    for(float i=k-1.;i<=k+1.;i++){ if(i<0.||i>${N - 1}.) continue; float s=mod(i,2.)<.5?-1.:1., z=-10.-i*${GAP};
      li+=spot(vec3(s*2.2,5.5,z+1.4),vec3(s*${PX},1.2,z),.955,.985,n)*7.; li+=spot(vec3(s*3.4,4.4,z),vec3(s*5.,1.9,z),.80,.96,n)*1.5; li+=spot(vec3(-s*2.9,5.1,z),vec3(-s*5.,2.3,z),.90,.985,n)*4.2; }
    li+=spot(vec3(0.,5.8,2.),vec3(0.,0.,-1.),.86,.97,n)*3.6; li+=spot(vec3(0.,5.6,${END + 6}.),vec3(0.,2.8,${END}.),.80,.97,n)*1.6;
    float cove=exp(-abs(P.y-4.)*1.5)*(.35+.65*smoothstep(0.,1.,abs(P.x)-3.5));
    vec3 hl=uH-P; float hd=dot(hl,hl);
    float ao=mix(.72,1.,smoothstep(0.,.9,P.y+(T==2.?1.:0.)))*(T==2.?mix(.4,1.,smoothstep(0.,1.1,5.-abs(P.x))):1.);
    vec3 c=a*(vec3(1.,.88,.70)*li*.72+vec3(1.,.78,.52)*cove*.45+vec3(.62,.54,.45)*(.8+.2*n.y)+vec3(1.,.66,.28)*max(dot(n,normalize(hl)),0.)*1.1/(.6+hd))*ao;
    if(T==5.) c=vec3(1.,.62,.28)*.95; if(T==5.5) c=vec3(1.,.62,.28)*.3;
    if(T==2.){ vec3 ho=uH-P; float r=length(ho.xz); if(uJ.y>0.) r=min(r,length(uJ.xz-P.xz)); c=mix(c,vec3(.80,.22,.05),smoothstep(.05,.0,abs(r-.52))*.85+smoothstep(.02,.0,abs(r-.66))*.6); c+=vec3(1.,.68,.3)*smoothstep(.6,.0,r)*.3; }
    o=vec4(fin(c,d),al); }`);
  const card = build(`${CAM} uniform vec3 uP,uX,uY; out vec2 q; out vec3 P; void main(){ q=vec2(gl_VertexID&1,gl_VertexID>>1); vec3 p=uP+uX*(q.x-.5)+uY*q.y; P=p; p.y*=uM; gl_Position=uV*vec4(p,1.); }`,
  `in vec2 q; in vec3 P; uniform sampler2D uA; ${CAM} uniform float uK,uT,uL; out vec4 o; ${END_}
  void main(){ vec4 c=texture(uA,vec2(q.x,1.-q.y)); float d=distance(uC,P), f=exp(-d*.034);
    if(uK==1.){ float sc=.93+.07*sin(P.y*150.-uT*5.), b=smoothstep(.0,.30,q.y); c*=b; c.rgb=c.rgb*sc*1.08+vec3(1.,.7,.34)*c.a*(1.-smoothstep(.02,.42,q.y))*.55; c*=mix(.985,1.,sin(uT*23.)); c*=uL; }
    if(uK==3.){ float w=mix(.62,.34,q.y), e=abs(q.x-.5)/w; float g=(1.-smoothstep(.55,1.,e))*pow(1.-q.y,1.4)*smoothstep(0.,.1,q.y)*(.75+.25*sin(q.y*60.-uT*4.)); o=vec4(vec3(1.,.72,.38)*g*.6*uL,g*.5*uL); return; }
    if(c.a<.01) discard; f=exp(-d*.016); c.rgb=mix(fin(vec3(0.),1e4)*c.a,c.rgb,f); o=c; }`);
  const U = (p, l) => Object.fromEntries(l.map(n => [n, gl.getUniformLocation(p, n)])), A = U(room, ["uV","uC","uM","uH","uJ"]), B = U(card, ["uV","uC","uM","uP","uX","uY","uA","uK","uT","uL"]);
  const va = gl.createVertexArray(), none = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  [[3, 0], [3, 3], [1, 6]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, o * 4); });

  /* ---- pictures ---- */
  const tex = src => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x); if (src) put(t, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return t; };
  const put = (t, src, mip) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !(src instanceof ImageBitmap)); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } };
  const bmp = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return createImageBitmap(new Blob([u], { type: "image/webp" }), { premultiplyAlpha: "premultiply" }); };
  const label = (lines, w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.textAlign = "center"; g.textBaseline = "middle"; for (const [t, f, y, col] of lines) { g.font = f; g.fillStyle = col; g.fillText(t, w / 2, y, w - 20); } return tex(c); };
  const SERIF = '"Bodoni Moda","Bodoni MT",Georgia,serif', gold = "#e9bd7c", pale = "#e6d8c4";
  const spin = (f, z) => ({ f, z, b: [], t: tex(), at: -1, on: false });
  const obj = M.objects.map((o, i) => spin(o.f, Z(i))), han = spin(M.hannibal, 0), wall = [], tags = [];
  const want = (s, on) => { if (on === s.on) return; s.on = on; if (on) s.f.forEach((f, i) => bmp(f).then(b => s.on ? s.b[i] = b : b.close())); else { s.b.forEach(b => b?.close()); s.b = []; s.at = -1; } };
  const show = (s, i) => { if (i === s.at) return; let b = s.b[i]; if (!b) { if (s.at >= 0) return; b = s.b.find(Boolean); if (!b) return; put(s.t, b); return; } s.at = i; put(s.t, b); };
  let sign, board; const paintText = () => {
    M.objects.forEach((o, i) => tags[i] = label([[o.name, `500 40px ${SERIF}`, 40, pale], [o.when, "400 28px Figtree,sans-serif", 88, gold]], 760, 120)); M.walls.forEach((o, i) => wall[i] = { ...wall[i], n: label([[o.t, `500 44px ${SERIF}`, 40, "#3a2010"]], 760, 80) });
    board = label([["Carthage", `500 76px ${SERIF}`, 80, pale], ["814 BC   Carthage is founded", `400 44px ${SERIF}`, 190, pale], ["218 BC   Hannibal crosses the Alps", `400 44px ${SERIF}`, 265, gold], ["146 BC   Rome destroys Carthage", `400 44px ${SERIF}`, 340, pale]], 1000, 420);
    sign = label([["أثر", '700 430px "Segoe UI",Tahoma,serif', 260, "#a34a1a"], ["ATHAR AI", `500 92px ${SERIF}`, 600, "#3a2010"]], 1024, 700); };
  M.walls.forEach((o, i) => { wall[i] = { t: tex() }; bmp(o.f).then(b => put(wall[i].t, b, true)); }); paintText(); document.fonts?.ready.then(paintText);

  /* ---- where to stand, and where Hannibal waits ---- */
  /* "duo": Hannibal and Minnefer (object 7) face each other and speak in turn */
  const DUO = 7, stop = i => i === "duo" ? { x: 0, y: 1.6, z: 3.85, tx: 0, ty: 1.42, tz: -4, h: [-.6, .7], duo: [.74, .6] } : i === "class" ? { x: 41.6, y: 1.72, z: -2.2, tx: 40.9, ty: 1.42, tz: -8, h: [42.05, -6.6] } : i < 0 ? { x: 0, y: 1.68, z: 4.6, tx: .35, ty: 1.75, tz: -4, h: [1.05, .9] }
    : i >= N ? { x: 0, y: 1.7, z: END + 12, tx: 0, ty: 2.3, tz: END, h: [1.7, END + 7.6] }
    : { x: -SIDE(i) * .9, y: 1.62, z: Z(i) + 2.9, tx: SIDE(i) * 1.75, ty: 1.42, tz: Z(i), h: [SIDE(i) * 1.02, Z(i) + .15] };
  const front = M.objects.map((o, i) => { const s = stop(i); return Math.atan2(s.x - SIDE(i) * PX, s.z - Z(i)); });
  const H = { x: 1.05, z: .9, a: 0, l: 0 };

  let dpr = Math.min(devicePixelRatio || 1, 1.25); const size = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }; addEventListener("resize", size); size();
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]], dot = (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2], unit = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
  return {
    stop, count: N, avatar: H, slower() { if (dpr > .55) { dpr *= .75; size(); } },
    ready: () => han.b.filter(Boolean).length === han.f.length,
    near(z, x = 0) { let b = -1, d = 99; for (let i = 0; i < N; i++) { const q = Math.abs(Z(i) + 2.4 - z); if (q < d) { d = q; b = i; } } return z > 1.5 ? -1 : b; },
    /* c: camera {x,y,z,tx,ty,tz} · goal: where Hannibal should stand · shift: moves the picture sideways to leave room for text */
    draw(c, goal, time, dt, shift = 0, jump) {
      const E = [c.x, c.y, c.z], F = unit([c.tx - c.x, c.ty - c.y, c.tz - c.z]), X = unit(cross(F, [0, 1, 0])), Y = cross(X, F), asp = cv.width / cv.height, fv = asp > 1.4 ? 1.95 : 1.95 * asp / 1.4, n = .1, f = 90;
      const a = fv / asp, V = [X[0]*a+F[0]*shift, Y[0]*fv, F[0]*(f+n)/(f-n), F[0], X[1]*a+F[1]*shift, Y[1]*fv, F[1]*(f+n)/(f-n), F[1], X[2]*a+F[2]*shift, Y[2]*fv, F[2]*(f+n)/(f-n), F[2], -dot(X,E)*a-dot(F,E)*shift, -dot(Y,E)*fv, -dot(F,E)*(f+n)/(f-n)-2*f*n/(f-n), -dot(F,E)];
      /* Hannibal walks to his place, then faces you */
      want(han, true); const dx = goal[0] - H.x, dz = goal[1] - H.z, far = Math.hypot(dx, dz), k = jump ? 1 : 1 - Math.exp(-dt * Math.min(3.2, 1.4 + far * .12));
      if (jump || far > 26) { H.x = goal[0]; H.z = goal[1]; H.l = jump ? 1 : 0; } else { H.x += dx * k; H.z += dz * k; } H.l += (1 - H.l) * (1 - Math.exp(-dt * 2.5));
      const R = unit([X[0], 0, X[2]]), T = [R[2], 0, -R[0]], go = far > .5 && !jump, to = go ? Math.atan2((dx * R[0] + dz * R[2]) / far, -(dx * T[0] + dz * T[2]) / far * -1 * (dot(T, F) > 0 ? -1 : 1)) : c.duo ? .75 : 0;
      let da = to - H.a; da -= Math.round(da / 6.28319) * 6.28319; H.a += da * (jump ? 1 : 1 - Math.exp(-dt * 5));
      show(han, ((Math.round(H.a / 6.28319 * han.f.length) % han.f.length) + han.f.length) % han.f.length);
      const cls = E[0] > 20; let up = 0; obj.forEach((o, i) => { if (cls) { want(o, i === 1); if (o.on) show(o, Math.round(12 + Math.sin(time * .5) * 11)); return; } if (c.duo && i === DUO) { want(o, true); show(o, 17); return; } const d = Math.abs(o.z - E[2]); want(o, d < 17 && o.z < E[2] + 4 || (o.on && d < 23)); if (!o.on) return;
        let q = Math.atan2(E[0] - SIDE(i) * PX, E[2] - o.z) - front[i]; q -= Math.round(q / 6.28319) * 6.28319; const j = Math.max(0, Math.min(24, 12 + Math.round(q / .1309))); if (j !== o.at && (up < 2 || o.at < 0)) { up++; show(o, j); } });

      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(.9, .85, .78, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.activeTexture(gl.TEXTURE0);
      const list = []; if (cls) list.push({ d: 9, t: obj[1].t, p: [38.3, .9, -8.8], w: .75 * M.objects[1].w, h: .75 * M.objects[1].h, k: 0 }); else M.objects.forEach((o, i) => { if (Z(i) < E[2] + 1 && obj[i].on && !(c.duo && i === DUO)) list.push({ d: Math.hypot(SIDE(i) * PX - E[0], Z(i) - E[2]), t: obj[i].t, p: [SIDE(i) * PX, PED[i], Z(i)], w: o.w, h: o.h, k: 0 }); });
      const hw = 1.32 * 480 / 690; if (H.z < E[2]) list.push({ d: Math.hypot(H.x - E[0], H.z - E[2]), t: han.t, p: [H.x, .66 + Math.sin(time * 1.3) * .012, H.z], w: hw, h: 1.32, k: 1 });
      if (c.duo) { const o = M.objects[DUO], h = 1.62, turn = .5 - .5 * Math.cos(Math.min(1, (time % 4) * 2) * Math.PI), b = Math.floor(time / 4) % 2 ? turn : 1 - turn; list.at(-1).l = 1 - .2 * b; list.push({ d: Math.hypot(c.duo[0] - E[0], c.duo[1] - E[2]), t: obj[DUO].t, p: [c.duo[0], .4 + Math.sin(time * 1.1 + 2) * .012, c.duo[1]], w: o.w * h / o.h, h, k: 1, l: .8 + .2 * b }); }
      list.sort((a, b) => b.d - a.d);
      for (const m of [-1, 1]) {
        gl.useProgram(room); gl.bindVertexArray(va); gl.uniformMatrix4fv(A.uV, false, V); gl.uniform3f(A.uC, ...E); gl.uniform1f(A.uM, m); gl.uniform3f(A.uH, H.x, H.l * .02, H.z); gl.uniform3f(A.uJ, c.duo ? c.duo[0] : 0, c.duo ? 1 : 0, c.duo ? c.duo[1] : 0); gl.drawArrays(gl.TRIANGLES, 0, nRoom);
        const cards = () => {
          gl.useProgram(card); gl.bindVertexArray(none); gl.uniformMatrix4fv(B.uV, false, V); gl.uniform3f(B.uC, ...E); gl.uniform1f(B.uM, m); gl.uniform1f(B.uT, time); gl.uniform1f(B.uL, H.l); gl.uniform1i(B.uA, 0);
          const put2 = (t, p, x, y, k) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform3f(B.uP, ...p); gl.uniform3f(B.uX, ...x); gl.uniform3f(B.uY, ...y); gl.uniform1f(B.uK, k); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
          if (cls) put2(board, [39.55, 1.12, -10.88], [3.9, 0, 0], [0, 1.64, 0], 4); else for (let i = 0; i < N; i++) { const s = -SIDE(i); if (Z(i) > E[2] + 3) continue; put2(wall[i].t, [s * 4.88, 1.5, Z(i)], [0, 0, s * 2.46], [0, 1.64, 0], 2); if (m > 0) put2(wall[i].n, [s * 4.93, 1.1, Z(i)], [0, 0, s * 2.2], [0, .23, 0], 4); }
          if (!cls && c.sign) put2(sign, [0, 1.1, END + .05], [5.4, 0, 0], [0, 3.7, 0], 4);
          gl.depthMask(false);
          for (const o of list) { gl.uniform1f(B.uL, H.l * (o.l ?? 1)); if (o.k === 1) put2(o.t, [o.p[0], .02, o.p[2]], [R[0] * .95, 0, R[2] * .95], [0, 1.25, 0], 3); put2(o.t, o.p, [R[0] * o.w, 0, R[2] * o.w], [0, o.h, 0], o.k); }
          if (m > 0 && !cls) for (let i = 0; i < N; i++) { const z = Z(i), w = Math.max(.42, M.objects[i].w * .36) + .09; if (z < E[2]) put2(tags[i], [SIDE(i) * PX, Math.max(.16, PED[i] - .36), z + w], [Math.min(1.5, w * 1.95), 0, 0], [0, Math.min(1.5, w * 1.95) * .158, 0], 4); }
          gl.depthMask(true); };
        cards();
        if (m < 0) { gl.useProgram(room); gl.bindVertexArray(va); gl.uniform1f(A.uM, 1); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLES, nRoom, 12); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
      }
    }
  };
};
