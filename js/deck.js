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
  const LONG = { cover: .5, phase: .8, prologue: 1.2, problem: 1, solution: 2.2, pipeline: 1.4, hannibal: 1.8, museum3d: 3.2, platform: 4.6, demo: 2.6 };      // scenes that play while you scroll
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
  const view = (o, q) => {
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
      const n = o.parts.length, full = /cover|phase|solution|problem|hannibal|museum3d|platform/.test(o.d.cls), src = o.scrub && !full ? q : clamp((x - .25) / .75);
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
    slow.t += dt; if (++slow.n === 45) { if (slow.t / 45 > 40 && !document.hidden) G?.slower(); slow.n = slow.t = 0; }
    paint(); draw(now / 1000);
    $("#bar i").style.transform = `scaleX(${s / TOTAL})`;
  }
  const lamp = [-2.4, 2, 4.4];
  function draw(t) {
    let i = 0; while (i < S.length - 1 && s >= S[i + 1].start) i++;
    const o = S[i], n = S[i + 1], q = clamp((s - o.start) / (o.hold * .75)), m = n ? smooth(clamp((s - o.end) / (n.start - o.end))) : 0;
    const a = view(o, q), b = n ? view(n, 0) : a, v = {}; for (const k of ["x", "y", "s", "rx", "b", "g", "e"]) v[k] = mix(a[k], b[k], m);
    v.scan = m ? 9 : a.scan ?? 9;
    const T = calm ? 0 : t, still = calm || document.documentElement.classList.contains("awake") === false && !moved;
    const want = still ? [-2.4 + Math.sin(T * .3) * .8, 2, 4.4] : [mouse[0] * 9, 1.1 - mouse[1] * 6, 4];
    for (let k = 0; k < 3; k++) lamp[k] += (want[k] - lamp[k]) * .055;
    for (const k of [0, 1]) tilt[k] += ((calm ? 0 : mouse[k]) - tilt[k]) * .05;
    const rise = out(intro);
    $("#glow").style.transform = `translate3d(${v.x * 270 * K}px,${-v.y * 60 * K}px,0)`; $("#glow").style.opacity = clamp(.3 + v.e * .75) * rise;
    G?.draw({ ...v, y: v.y - (1 - rise) * .8, e: v.e * rise, ry: s * .62 + T * .07 + tilt[0] * .5, rx: v.rx + tilt[1] * .16, light: lamp, time: T });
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
    tw = { n, from: s, to, dur: Math.abs(n - cur) > 1 ? Math.min(2400, 1100 + d * 300) : 1100 + d * (d > 3 ? 900 : 480) };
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
    overview = on; tw = null; root.classList.toggle("overview", on);
    S.forEach((o, i) => o.e.inert = !on && i !== cur);
    if (on) { settle(); exact(); S[cur].e.scrollIntoView({ block: "center" }); } else go(n, true);
  }

  const zoom = $("#zoom"), closeZoom = () => zoom.hidden = true;
  zoom.onclick = closeZoom;
  stage.addEventListener("click", e => {
    if (overview) { const x = e.target.closest(".slide"); if (x) setOverview(false, S.findIndex(o => o.e === x)); return; }
    const z = e.target.closest(".zoomable"), b = e.target.closest("[data-go]");
    if (z) { zoom.firstElementChild.src = z.firstElementChild.src; zoom.hidden = false; }
    if (b) { const g = b.dataset.go; go(g.startsWith("obj") ? S.findIndex(o => o.obj) + +g.slice(3) - 1 : g - 1); }
  });
  const full = () => document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen?.();
  $("#prev").onclick = () => step(-1); $("#next").onclick = () => step(1);
  $("#count").onclick = () => setOverview(!overview); $("#full").onclick = full;

  addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!zoom.hidden) { closeZoom(); e.preventDefault(); return; }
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
