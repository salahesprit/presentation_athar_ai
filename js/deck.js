/* Scroll engine. One long page: the scroll position drives the slides, the 3D scene and the background.
   Arrow keys, space or a clicker glide from one stop to the next. */
{
  const $ = s => document.querySelector(s), stage = $("#stage"), root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
  const out = x => 1 - Math.pow(1 - x, 3), smooth = x => x * x * (3 - 2 * x);
  if (calm) root.classList.add("calm");
  history.scrollRestoration = "manual";

  /* ---------- timeline: 1 unit = 90% of the window height ---------- */
  const LONG = { cover: .5, phase: .8, prologue: 1.2, problem: 1, solution: 2.2, pipeline: 1.4, hannibal: 1.8, museum3d: 3.2, platform: 4.6, demo: 2.6, museum: .7, statue: 1.3, scripts: 1.9, road: 1.6 };      // scenes that play while you scroll
  let acc = 0;
  const S = SLIDES.map((d, i) => {
    const e = document.createElement("section"), kind = d.cls.split(" ").find(c => LONG[c]);
    e.className = "slide " + d.cls; e.id = "s" + (i + 1); e.setAttribute("aria-label", `${i + 1}. ${d.name}`);
    e.innerHTML = `${d.behind ? `<div class="behind flat">${d.behind}</div>` : ""}<div class="in">${d.html}</div>`; stage.append(e);
    let back = null; if (d.behind) { back = document.createElement("div"); back.className = "slide behind " + d.cls; back.innerHTML = d.behind; back.setAttribute("aria-hidden", "true"); $("#back").append(back); }
    const hold = kind ? LONG[kind] : .35, start = acc; acc += hold + 1;
    return { e, back, d, i, start, hold, end: start + hold, anchor: start + hold * .8, scrub: !!kind,
      obj: /\bobj\b/.test(d.cls), phase: /\bphase\b/.test(d.cls), deal: /users|learned|sdg|results|team|goals|pipeline/.test(d.cls),
      parts: [...e.querySelectorAll(".w>span,[data-a]")], screen: e.querySelector(".screen"), device: e.querySelector(".device"), foot: e.querySelector(".foot"), items: [...e.querySelectorAll("[data-item]")], shots: [...e.querySelectorAll("[data-shot]")], steps: [...e.querySelectorAll("[data-step]")],
      turns: [...e.querySelectorAll(".turn")].map(t => ({ e: t, g: t.lastChild.getContext("2d"), n: +t.dataset.count, front: +t.dataset.front, f: [], at: -1 })) };
  });
  const TOTAL = S.at(-1).anchor, track = $("#track");
  const mouse = [0, 0];
  let K = 1, U = 1, s = 0, cur = -1, overview = false, tw = null, intro = calm ? 1 : 0, last = 0;

  function fit() {
    const k = K = Math.min(innerWidth / 1920, innerHeight / 1080);
    root.style.setProperty("--k", k);
    root.style.setProperty("--x", (innerWidth - 1920 * k) / 2 + "px");
    root.style.setProperty("--y", (innerHeight - 1080 * k) / 2 + "px");
    U = innerHeight * .9; track.style.height = TOTAL * U + innerHeight + "px";
  }
  fit();
  addEventListener("resize", () => { const keep = s; fit(); if (!overview) scrollTo(0, keep * U); });

  /* ---------- the vase, slide by slide ----------
     x, y: place · s: size · rx: tilt · b: broken · g: gold repair · e: light. q goes 0 to 1 while you scroll inside a slide */
  const G = (() => { try { return makeScene(); } catch (e) { console.error(e); return null; } })();
  if (!G) root.classList.add("nogl");
  const seg = (q, a, b) => smooth(clamp((q - a) / (b - a)));
  const VIEW = {
    cover:     q => ({ x: 0, y: -1.62 + q * .1, s: 1.22, rx: .1, b: 0, g: 0, e: 1 }),
    prologue:  q => ({ x: 1.72, y: -.02, s: 1.02, rx: .13, b: 0, g: 0, e: mix(.95, .5, q) }),
    hannibal:  () => ({ x: 6.2, y: -.3, s: .9, rx: .1, b: 0, g: 1, e: .7 }),
    museum3d:  () => ({ x: 7, y: -.3, s: .9, rx: .1, b: 0, g: 1, e: .3 }),
    museum:    () => ({ x: -7, y: -.4, s: .9, rx: .1, b: 0, g: 1, e: .02 }),
    platform:  () => ({ x: 0, y: -.4, s: 3, rx: .1, b: 0, g: 1, e: .02 }),
    agenda:    () => ({ x: 0, y: -.5, s: 2.7, rx: .1, b: 0, g: 0, e: .05 }),
    problem:   q => ({ x: 2.3, y: 0, s: .86, rx: .15, b: seg(q, 0, .8) * .4, g: 0, e: .95 }),
    challenge: () => ({ x: .2, y: 0, s: 1.25, rx: .1, b: .85, g: 0, e: .035 }),
    solution:  q => ({ x: 1.75, y: -.02, s: 1.02, rx: .13, b: mix(.6, 0, seg(q, .02, .5)), g: clamp((q - .5) / .38), e: 1, scan: q > .02 && q < .5 ? mix(2.2, -2.2, seg(q, .02, .5)) : 9 }),
    promise:   () => ({ x: -1.65, y: .5, s: 1.9, rx: .1, b: 0, g: 1, e: .06 }),
    future:    () => ({ x: 2.45, y: 0, s: 1, rx: .12, b: 0, g: 1, e: .95 }),
    team:      () => ({ x: 0, y: .82, s: .6, rx: .14, b: 0, g: 1, e: 1.05 })
  };
  const PH = { Engage: [0, .1, 0], Investigate: [.34, .24, 0], Act: [.24, .06, 0] };
  /* on text slides the vase is only a pale engraving in the paper (o: opacity) */
  const view = (o, q) => { const v = pose(o, q); return v.e < .1 ? { ...v, e: 1, o: .1 } : { ...v, o: 1 }; };
  const pose = (o, q) => {
    if (o.phase) { const [a, b, g] = PH[o.d.name]; return { x: 0, y: -.98, s: .92, rx: .16, b: mix(a, b, q), g, e: 1 }; }
    const f = VIEW[o.d.cls.split(" ")[0]]; if (f) return f(q);
    const after = o.i > 13, side = o.i % 2 ? 1 : -1;                 // text slides: a dark close-up of the engraving
    return { x: side * .9, y: side * .35 - .2, s: 2.5, rx: .08, b: after ? 0 : .3, g: after ? 1 : 0, e: .022 };
  };

  /* ---------- 3D captures: objects that turn, pages that fly, the analysis on its screen ---------- */
  const load = o => o.turns.forEach(t => { if (t.f.length) return; for (let i = 0; i < t.n; i++) { const m = new Image(); m.src = t.e.dataset.dir + i + ".webp"; t.f.push(m); } });
  function spin(t, turns) {
    const i = ((t.front + Math.round(turns * t.n)) % t.n + t.n) % t.n, m = t.f[i];
    if (i === t.at || !m?.complete || !m.naturalWidth) return;
    t.at = i; const c = t.g.canvas; t.g.clearRect(0, 0, c.width, c.height); t.g.drawImage(m, 0, 0, c.width, c.height); t.e.classList.add("live3d");
  }
  function play(o, q) {
    const look = calm ? 0 : mouse[0], N = o.items.length;
    if (!N) o.turns.forEach(t => spin(t, smooth(q) + look * .22));
    /* one after the other: arrive from below, stay close, then fly back to the wall */
    o.items.forEach((x, j) => {
      const u = q * (N + .55) - j, a = out(clamp(u / .4)), b = smooth(clamp((u - .8) / .65)), X = +x.dataset.x, Y = +x.dataset.y, big = +x.dataset.big;
      x.style.opacity = clamp(u * 5); x.style.zIndex = b < 1 ? 20 : 1;
      x.style.transform = `translate3d(${mix((1 - a) * 260, X, b)}px,${mix((1 - a) * 700, Y, b)}px,${Math.sin(b * Math.PI) * -500}px) rotateX(${(1 - a) * 48}deg) rotateY(${mix((1 - a) * -40 + look * 10, X / -48 + look * 14, b) - Math.sin(b * Math.PI) * Math.sign(X) * 40}deg) scale(${mix(1, 1 / big, b)})`;
      if (o.turns[j]) spin(o.turns[j], -(1 - clamp(u / 1.45)) * 1.25 + (b === 1 ? look * .3 : 0));
    });
    if (o.foot) o.foot.style.opacity = clamp(q * 8 - 7);
    if (o.device) {
      const t = out(clamp(q / .22)), k = clamp((q - .16) / .8) * 5.4;
      o.device.style.transform = `translateY(${(1 - t) * 160}px) rotateX(${mix(-16, -4, t)}deg) rotateY(${mix(-46, -15 + clamp(k / 5) * 9, t) + look * 12}deg) scale(${mix(.78, 1, t)})`;
      o.device.firstChild.style.transform = `rotateX(${mix(-84, 0, smooth(clamp(q / .2)))}deg)`;
      const n = Math.min(5, Math.floor(k + .02));
      o.shots.forEach((m, i) => m.style.opacity = i === 0 ? 1 : clamp((k - i + .16) / .3));
      o.steps.forEach((m, i) => m.className = i === n ? "on" : i < n ? "done" : "");
    }
  }
  const scene3d = o => o.turns.length || o.items.length || o.device;
  const settle = () => S.forEach(o => { if (scene3d(o)) play(o, 1); });
  settle();

  /* ---------- the virtual museum: the camera walks from stop to stop with the scroll ---------- */
  const hall = $("#hall"), rooms = S.filter(o => o.d.at !== undefined), walk = rooms.filter(o => !o.d.solo);
  let V = null, asked = false, cam = null, visiting = false, lastT = 0, seen = false;
  function openMuseum() {
    if (asked || root.classList.contains("nogl")) return; asked = true;
    const add = f => new Promise((ok, no) => { const e = document.createElement("script"); e.src = f; e.onload = ok; e.onerror = no; document.body.append(e); });
    add("js/museum-data.js").then(() => add("js/museum.js")).then(() => { V = makeMuseum(hall); if (!V) root.classList.add("nohall"); }).catch(e => { console.error(e); root.classList.add("nohall"); });
  }
  function museumAt() {                                              // camera for the scroll position, or null
    const near = o => clamp((s - o.start + .75) / .5) * clamp((o.end + .7 - s) / .5), solo = rooms.find(o => o.d.solo && near(o) > 0);
    if (solo) { const c = V.stop(solo.d.at), d = (solo.anchor - s) * .9; return { ...c, z: c.z + d, shift: solo.d.at === "class" ? -.34 : .3, see: near(solo) }; }
    const a = walk[0], z = walk.at(-1), see = clamp((s - a.start + .75) / .5) * clamp((z.end + .7 - s) / .5); if (see <= 0) return null;
    let i = 0; while (i < walk.length - 1 && s >= walk[i + 1].anchor) i++;
    const A = V.stop(walk[i].d.at), n = walk[i + 1], B = n ? V.stop(n.d.at) : A, t = n ? clamp((s - walk[i].anchor) / (n.anchor - walk[i].anchor)) : 0, e = smooth(t), u = smooth(clamp(1 - t / .4)), w = smooth(clamp((t - .6) / .4)), f = 1 - u - w, c = {};
    c.x = mix(A.x, B.x, e) * (1 - Math.sin(t * Math.PI) * .7); c.y = 1.64 + Math.sin(t * 40) * .012 * Math.sin(t * Math.PI); c.z = mix(A.z, B.z, e) + Math.max(0, a.anchor - s) * 2.4;
    c.tx = c.x + (A.tx - A.x) * u + (B.tx - B.x) * w; c.ty = c.y + (A.ty - A.y) * u + (B.ty - B.y) * w - .06 * f; c.tz = c.z + (A.tz - A.z) * u + (B.tz - B.z) * w - 5 * f;
    const sh = o => o.d.at < 0 ? .22 : -.3; c.shift = sh(walk[i]) * u + (n ? sh(n) * w : 0); c.h = t > .06 && n ? [B.h[0] * w + .15 * (1 - w), Math.max(B.h[1], c.z - 9)] : A.h; c.see = see; return c;
  }
  function museum(now) {
    if (!asked && (now > 3500 || rooms.some(o => Math.abs(o.start - s) < 5))) openMuseum();
    if (!V) return false; const dt = Math.min(.1, (now - lastT) / 1000); lastT = now;
    const c = visiting ? free(dt) : museumAt(); hall.style.visibility = c ? "visible" : "hidden"; if (!c) { seen = false; return false; }
    hall.style.opacity = visiting ? 1 : c.see; const look = calm || visiting ? 0 : 1;
    if (c.duo && !calm) { const e = S[cur].e; if (S[cur].d.at === "duo") { const b = Math.floor(now / 4000) % 2; e.classList.toggle("sm", !!b); e.classList.toggle("sh", !b); } }
    V.draw({ ...c, tx: c.tx + tilt[0] * .8 * look, ty: c.ty - tilt[1] * .35 * look }, c.h, calm ? 0 : now / 1000, dt, c.shift, !seen || calm); seen = true;
    return visiting || c.see === 1;
  }

  /* free visit: walk with the arrows, look with the mouse, ask questions */
  const ui = $("#visit"), key = {}, me = { x: 0, z: 4, a: 0, p: 0, go: null, at: -2 }; let sound = true;
  const GUIDE = [["What is ATHAR?", "ATHAR turns any photo of a heritage object into reliable, explained and connected knowledge, in seconds."], ["How does it work?", "You take a photo. Eight models study the type, the civilisation, the texts and the damage. Then I tell you the story, in four languages."], ["Can I trust you?", "Every answer has a confidence score, and restorations are labelled as AI proposals. We never rewrite history."], ["Who made you?", "Karim, Emna, Mohamed Salah, Mariem, Firas and Hazem, supervised by Jihene Jebri and Sarra Zouari."]];
  const hush = () => window.speechSynthesis?.cancel();
  function speak(t) { hush(); if (!sound || !window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); u.voice = v.find(v => /ryan|george|guy|david|mark|male/i.test(v.name) && !/female/i.test(v.name)) || v[0] || null; u.lang = u.voice?.lang || "en-GB"; u.rate = .95; u.pitch = .8; speechSynthesis.speak(u); }
  function say(t) { ui.querySelector(".said").textContent = t; speak(t); }
  function arrive(i) {
    me.at = i; const o = MUSEUM.objects[i]; ui.querySelector(".what").textContent = o ? o.name : i < 0 ? "Hannibal, your guide" : "ATHAR";
    ui.querySelector(".when").textContent = o ? `${o.when}. ${o.material}, ${o.size}. ${o.museum}` : "Our virtual museum";
    ui.querySelector(".chips").replaceChildren(...(o ? QUESTIONS : GUIDE.map(g => g[0])).map((q, k) => { const b = document.createElement("button"); b.textContent = q; b.onclick = () => say(o ? o.says[k] : GUIDE[k][1]); return b; }));
    say(o ? o.says[0] : i < 0 ? "Welcome. I am Hannibal Barca. Walk with me, and ask me what you want." : "Every object has a story. ATHAR tells it.");
  }
  /* prepared answers: the words of the question choose the right one */
  function answer(q) {
    const o = MUSEUM.objects[me.at], T = [[/material|made of|mati[eè]re|metal|stone/, x => `It is made of ${x.material.toLowerCase()}.`], [/size|big|tall|small|dimension|taille|height/, x => `Its size: ${x.size}.`], [/which museum|what museum|kept|quel mus/, x => `It is kept at ${x.museum}.`], [/damage|condition|broken|crack|state|ab[iî]m|cass/, 4], [/look|origin|colou?r|new|reconstruct|couleur/, 5], [/writ|read|inscri|text|[eé]crit/, 2], [/old|when|date|age|era|period|century|civili|where|from|quand|[eâ]ge|o[uù] /, 1], [/show|symbol|mean|motif|who|god|scene|repr[eé]sente|qui/, 3], [/what|type|object|tell|quoi|histoire|story/, 0]];
    const G2 = [[/athar|project|projet/, 0], [/how|work|model|comment|marche/, 1], [/trust|sure|reliable|true|confiance/, 2], [/who (made|built|are the)|team|[eé]quipe/, 3]]; q = q.toLowerCase();
    const g = G2.find(([r]) => r.test(q)); if (!o || /athar|project|projet|team|[eé]quipe|trust/.test(q)) return g ? GUIDE[g[1]][1] : "Come closer to an object and ask me about it, or ask me about the ATHAR project.";
    const t = T.find(([r]) => r.test(q)); return !t ? "I have no prepared answer for this one. On athar-ai.pages.dev, you can ask me live." : typeof t[1] === "number" ? o.says[t[1]] : t[1](o);
  }
  function free(dt) {
    const turn = (key.ArrowLeft ? 1 : 0) - (key.ArrowRight ? 1 : 0), f = (key.ArrowUp || key.w || key.z ? 1 : 0) - (key.ArrowDown || key.s ? 1 : 0), side = (key.d ? 1 : 0) - (key.a || key.q ? 1 : 0);
    if (turn || f || side) me.go = null;
    if (me.go) { const g = me.go, k = 1 - Math.exp(-dt * 1.6), a = Math.atan2(-(g.tx - g.x), -(g.tz - g.z)), far = Math.abs(g.z - me.z), dz = clamp((g.z - me.z) * k, -dt * 5, dt * 5); me.z += dz; me.x += ((far > 4 ? 0 : g.x) - me.x) * k; me.a += ((far > 4 ? 0 : a) - me.a) * k; me.p += ((g.ty - g.y) / Math.hypot(g.tx - g.x, g.tz - g.z) - me.p) * k; if (far < .02 && Math.abs(a - me.a) < .005) me.go = null; }
    me.a += turn * dt * 1.5; const S2 = Math.sin(me.a), C2 = Math.cos(me.a), v = dt * 3.1; me.x = clamp(me.x - S2 * f * v + C2 * side * v, -1.75, 1.75); me.z = clamp(me.z - C2 * f * v - S2 * side * v, -53, 5);
    const i = me.z < -49 ? V.count : V.near(me.z); if (i !== me.at && (!me.go || me.go.i === i)) arrive(i);
    const st = V.stop(me.go ? me.go.i : i);
    return { x: me.x, y: 1.64, z: me.z, tx: me.x - S2, ty: 1.64 + me.p, tz: me.z - C2, h: st.h, shift: .34, sign: true };
  }
  function visit(on) {
    if (on && !V) return; visiting = on; tw = null; root.classList.toggle("visit", on); ui.hidden = !on; for (const k in key) delete key[k];
    stage.inert = on; if (!on) { hush(); return; }
    const o = S[cur]; const i = o.d.at !== undefined && !o.d.solo ? o.d.at : -1, st = V.stop(i); Object.assign(me, { x: st.x, z: st.z, a: Math.atan2(-(st.tx - st.x), -(st.tz - st.z)), p: 0, go: null, at: -2 }); seen = false; ui.querySelector("input").value = "";
  }
  const hop = d => { const i = clamp((me.go ? me.go.i : me.at) + d, -1, V.count); me.go = { ...V.stop(i), i }; };
  ui.querySelector("form").onsubmit = e => { e.preventDefault(); const n = ui.querySelector("input"), q = n.value.trim(); if (q) { say(answer(q)); n.value = ""; } };
  ui.querySelector(".prev").onclick = () => hop(-1); ui.querySelector(".next").onclick = () => hop(1); ui.querySelector(".close").onclick = () => visit(false);
  ui.querySelector(".sound").onclick = e => { sound = !sound; e.currentTarget.textContent = sound ? "Voice on" : "Voice off"; e.currentTarget.setAttribute("aria-pressed", sound); if (!sound) hush(); };
  let drag = null; hall.addEventListener("pointerdown", e => { if (!visiting) return; drag = [e.clientX, e.clientY]; me.go = null; hall.setPointerCapture(e.pointerId); document.activeElement?.blur(); });
  hall.addEventListener("pointermove", e => { if (!drag) return; me.a += (e.clientX - drag[0]) / innerWidth * 1.8; me.p = clamp(me.p + (e.clientY - drag[1]) / innerHeight * 1.2, -.6, .6); drag = [e.clientX, e.clientY]; });
  addEventListener("pointerup", () => drag = null);
  hall.addEventListener("wheel", e => { if (visiting) { e.preventDefault(); me.go = null; me.x = clamp(me.x - Math.sin(me.a) * -e.deltaY * .004, -1.75, 1.75); me.z = clamp(me.z - Math.cos(me.a) * -e.deltaY * .004, -53, 5); } }, { passive: false });
  addEventListener("keydown", e => {
    if (!visiting) return; e.stopImmediatePropagation(); if (e.key === "Escape") { visit(false); return; } if (e.target.tagName === "INPUT") return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (/^Arrow/.test(k)) e.preventDefault(); if (k === "PageDown" || k === "PageUp" || k === "n") { e.preventDefault(); hop(k === "PageUp" ? -1 : 1); return; } key[k] = true;
  }, true);
  addEventListener("keyup", e => { delete key[e.key.length === 1 ? e.key.toLowerCase() : e.key]; }); addEventListener("blur", () => { for (const k in key) delete key[k]; });

  /* ---------- drawing the page for a scroll position ---------- */
  function part(x, p, deal) {
    if (x.p === p) return; x.p = p; const r = 1 - p;
    if (x.tagName === "SPAN" && x.parentNode.className === "w") { x.style.transform = p === 1 ? "" : `translateY(${r * 118}%)`; return; }
    if (p === 1) { x.style.opacity = 1; x.style.translate = x.style.rotate = "none"; return; }
    x.style.opacity = clamp(p * 1.4);
    x.style.translate = `0 ${r * 70}px ${deal ? r * -260 : 0}px`;
    x.style.rotate = deal ? `y ${r * -38}deg` : "none";
  }
  function paint() {
    for (const o of S) {
      const on = s > o.start - .6 && s < o.end + .6 || o.i === 0 && s <= 0 || o === S.at(-1) && s >= o.start;
      if (on !== o.on) { o.on = on; o.e.style.visibility = on ? "visible" : "hidden"; if (o.back) o.back.style.visibility = o.e.style.visibility; }
      if (!on) continue;
      let x = o.i === 0 ? 1 : clamp((s - o.start + .6) / .6); x = Math.min(x, intro);
      const q = clamp((s - o.start) / (o.hold * .65)), z = clamp((s - o.end) / .6), e = out(x), S3 = o.e.style;
      const pO = o.obj && S[o.i - 1].obj, nO = o.obj && S[o.i + 1].obj;
      if (z > 0) S3.transform = nO ? `translateX(${-260 * z}px)` : `translateY(${-150 * z}px)`;
      else if (e < 1) S3.transform = pO ? `translateX(${260 * (1 - e)}px)` : "none";
      else S3.transform = "none";
      S3.opacity = z > 0 ? clamp(1 - z * 2) : clamp(e * 1.3);
      if (o.back) { const B = o.back.style; B.opacity = z > 0 ? clamp(1 - z * 1.6) : e; B.transform = `scale(${z > 0 ? 1 + z * .35 : 1.22 - .22 * e})`; }
      const n = o.parts.length, full = /cover|phase|solution|problem|hannibal|museum/.test(o.d.cls), src = o.scrub && !full ? q : clamp((x - .25) / .75);
      const head = o.scrub && !full;                             // titles first, then the rest follows the scroll
      o.parts.forEach((p, j) => {
        const word = p.parentNode.className === "w", v = head && word ? clamp((x - .25) / .75) : src, d = head && !word ? j / n : j / n * .8;
        part(p, calm ? (v > 0 ? 1 : 0) : out(clamp(v * (head && !word ? 1.9 : 1.8) - d * (head && !word ? .95 : 1))), o.deal);
      });
      if (scene3d(o)) play(o, clamp((s - o.start) / (o.hold * .78)));
      if (o.screen) { const t = out(q); o.screen.style.transform = `perspective(1700px) rotateX(${34 * (1 - t)}deg) scale(${.8 + .2 * t})`; }
    }
  }

  const tilt = [0, 0], slow = { n: 0, t: 0 };
  let moved = false; addEventListener("pointermove", e => { moved = true; mouse[0] = e.clientX / innerWidth - .5; mouse[1] = e.clientY / innerHeight - .5; });
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(100, now - last); last = now; if (overview) return;
    intro = calm ? 1 : Math.min(1, intro + dt / 1900);
    if (tw) {
      const t = clamp((now - (tw.t0 ??= now)) / tw.dur), k = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      s = mix(tw.from, tw.to, k); scrollTo(0, s * U); if (t === 1) tw = null;
    } else { const y = clamp(scrollY / U, 0, TOTAL); s = calm || Math.abs(y - s) < .0004 ? y : s + (y - s) * (1 - Math.exp(-dt / 95)); }
    for (const o of S) if (o.turns.length && !o.ready && s > o.start - 6) { o.ready = true; load(o); }
    let c = 0; while (c < S.length - 1 && s >= S[c + 1].start - .5) c++;
    if (c !== cur) enter(c);
    slow.t += dt; if (++slow.n === 45) { if (slow.t / 45 > 40 && !document.hidden) { if (hall.style.visibility === "visible") V.slower(); else G?.slower(); } slow.n = slow.t = 0; }
    const full3d = museum(now); if (!visiting) { paint(); draw(now / 1000, full3d); }
    $("#bar i").style.transform = `scaleX(${s / TOTAL})`;
  }
  const lamp = [-2.4, 2, 4.4];
  function draw(t, covered) {
    let i = 0; while (i < S.length - 1 && s >= S[i + 1].start) i++;
    const o = S[i], n = S[i + 1], q = clamp((s - o.start) / (o.hold * .75)), m = n ? smooth(clamp((s - o.end) / (n.start - o.end))) : 0;
    const a = view(o, q), b = n ? view(n, 0) : a, v = {}; for (const k of ["x", "y", "s", "rx", "b", "g", "e", "o"]) v[k] = mix(a[k], b[k], m);
    v.scan = m ? 9 : a.scan ?? 9;
    const T = calm ? 0 : t, still = calm || document.documentElement.classList.contains("awake") === false && !moved;
    const want = still ? [-2.4 + Math.sin(T * .3) * .8, 2, 4.4] : [mouse[0] * 9, 1.1 - mouse[1] * 6, 4];
    for (let k = 0; k < 3; k++) lamp[k] += (want[k] - lamp[k]) * .055;
    for (const k of [0, 1]) tilt[k] += ((calm ? 0 : mouse[k]) - tilt[k]) * .05;
    const rise = out(intro);
    $("#glow").style.transform = `translate3d(${clamp(v.x, -2.2, 2.2) * 270 * K}px,${-v.y * 60 * K}px,0)`; $("#glow").style.opacity = clamp(.3 + v.e * .75) * rise;
    $("#gl").style.opacity = v.o;
    if (!covered) G?.draw({ ...v, y: v.y - (1 - rise) * .8, e: v.e * rise, ry: s * .62 + T * .07 + tilt[0] * .5, rx: v.rx + tilt[1] * .16, light: lamp, time: T });
  }

  /* numbers count up to the exact text written in the slide */
  function count(e) {
    const txt = e.dataset.txt ??= e.textContent, m = txt.match(/[\d,.]+/); if (!m || calm) return;
    const end = parseFloat(m[0].replace(/,/g, "")), dec = (m[0].split(".")[1] || "").length, t0 = performance.now() + 200, run = e.run = (e.run || 0) + 1;
    const step = t => {
      if (e.run !== run) return;
      const u = clamp((t - t0) / 1300), v = end * (1 - Math.pow(1 - u, 4));
      e.textContent = u === 1 ? txt : txt.replace(m[0], v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }));
      if (u < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step); setTimeout(() => { if (e.run === run) e.textContent = txt; }, 1800);
  }
  const exact = () => document.querySelectorAll("[data-count]").forEach(c => { if (c.dataset.txt) { c.run++; c.textContent = c.dataset.txt; } });
  function enter(n) {
    cur = n;
    S.forEach((o, i) => { o.e.classList.toggle("now", i === n); o.e.inert = i !== n && !overview; });
    S[n].e.querySelectorAll("[data-count]").forEach(count);
    document.querySelectorAll("video").forEach(v => v.pause());
    $("#count").textContent = `${n + 1} / ${S.length}`;
    history.replaceState(null, "", "#" + (n + 1));
  }

  /* ---------- moving ---------- */
  function go(n, jump) {
    n = clamp(n, 0, S.length - 1); const to = n ? S[n].anchor : 0;
    if (jump || calm) { tw = null; s = to; scrollTo(0, s * U); return; }
    const d = Math.abs(to - s); if (d < .002) return;
    tw = { n, from: s, to, dur: S[n].d.at !== undefined && S[cur]?.d.at !== undefined && !S[n].d.solo && Math.abs(n - cur) === 1 ? 5600 : Math.abs(n - cur) > 1 ? Math.min(2400, 1100 + d * 300) : 1100 + d * (d > 3 ? 900 : 480) };
  }
  const step = d => go((tw ? tw.n : cur) + d);
  /* if the scroll stops between two slides, finish the move */
  let idleScroll;
  addEventListener("scroll", () => {
    clearTimeout(idleScroll); if (tw || overview) return;
    idleScroll = setTimeout(() => { if (tw || overview) return; const y = scrollY / U, i = S.findIndex(o => y > o.end + .04 && y < o.end + .96); if (i >= 0 && S[i + 1]) go(y - S[i].end > .4 ? i + 1 : i); }, 420);
  }, { passive: true });
  for (const t of ["wheel", "touchstart"]) addEventListener(t, () => { if (tw) { tw = null; } }, { passive: true });

  /* cards lean towards the mouse */
  stage.addEventListener("pointermove", e => {
    const c = e.target.closest("article,.board button,.goals button"); if (!c || calm || overview) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${y * -5}deg)`;
    c.onpointerleave = () => c.style.transform = "";
  });

  /* overview */
  function setOverview(on, n = cur) {
    if (on) hall.style.visibility = "hidden";
    overview = on; tw = null; root.classList.toggle("overview", on);
    S.forEach((o, i) => o.e.inert = !on && i !== cur);
    if (on) { settle(); exact(); S[cur].e.scrollIntoView({ block: "center" }); } else go(n, true);
  }

  /* benchmark sheets */
  const details = $("#details"), sheets = OBJ.map((o, i) => { const d = objective(i + 1, o), e = document.createElement("section"); e.className = "slide " + d.cls; e.setAttribute("aria-label", d.name); e.innerHTML = `<div class="in">${d.html}</div>`; details.querySelector(".stage").append(e); return e; });
  let open = -1;
  function sheet(n) { open = n; details.classList.toggle("on", n >= 0); stage.inert = n >= 0; sheets.forEach((e, i) => e.classList.toggle("now", i === n)); }
  details.onclick = e => { const z = e.target.closest(".zoomable"); if (z) { zoom.firstElementChild.src = z.firstElementChild.src; zoom.hidden = false; } else if (!e.target.closest(".in") || e.target.closest(".close")) sheet(-1); };

  const zoom = $("#zoom"), closeZoom = () => zoom.hidden = true;
  zoom.onclick = closeZoom;
  stage.addEventListener("click", e => {
    if (overview) { const x = e.target.closest(".slide"); if (x) setOverview(false, S.findIndex(o => o.e === x)); return; }
    const z = e.target.closest(".zoomable"), b = e.target.closest("[data-go]");
    if (z) { zoom.firstElementChild.src = z.firstElementChild.src; zoom.hidden = false; }
    if (e.target.closest("[data-visit]")) visit(true);
    const k = e.target.closest("[data-ask]"); if (k && V) { const t = MUSEUM.objects[S[cur].d.at].says[k.dataset.ask]; $("#reply").textContent = `“${t}”`; speak(t); }
    if (b) { const g = b.dataset.go; if (g.startsWith("obj")) sheet(g.slice(3) - 1); else go(g[0] === "@" ? S.findIndex(o => o.d.name === g.slice(1)) : g - 1); }
  });
  const full = () => document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen?.();
  $("#prev").onclick = () => step(-1); $("#next").onclick = () => step(1);
  $("#count").onclick = () => setOverview(!overview); $("#full").onclick = full;

  addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!zoom.hidden) { closeZoom(); e.preventDefault(); return; }
    if (open >= 0) { const d = ["ArrowRight", "ArrowDown", "PageDown"].includes(e.key) ? 1 : ["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key) ? -1 : 0; if (d) sheet(clamp(open + d, 0, 7)); else if (e.key === "Escape") sheet(-1); else if (e.key !== "Tab" && !(e.key === "Enter" || e.key === " ")) return; if (d || e.key === "Escape") e.preventDefault(); return; }
    const k = e.key;
    if (k === "Escape" && overview) return setOverview(false);
    if (k === "o" || k === "O") return setOverview(!overview);
    if (k === "f" || k === "F") return full();
    if (overview || e.target.tagName === "VIDEO") return;
    if ((k === " " || k === "Enter") && e.target.tagName === "BUTTON") return;
    if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(k)) step(1);
    else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(k)) step(-1);
    else if (k === "Home") go(0); else if (k === "End") go(S.length - 1); else return;
    e.preventDefault();
  });

  /* controls hide when the mouse rests */
  let idle; const wake = () => { root.classList.add("awake"); clearTimeout(idle); idle = setTimeout(() => root.classList.remove("awake"), 2200); };
  addEventListener("mousemove", wake);
  addEventListener("hashchange", () => go((parseInt(location.hash.slice(1)) || 1) - 1, true));
  addEventListener("beforeprint", () => { settle(); exact(); });
  go((parseInt(location.hash.slice(1)) || 1) - 1, true); requestAnimationFrame(frame);
}
