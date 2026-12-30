/* ------------------------------------------------------------------
   YOUR MEDIA: put the files in /assets, then write their path here.
   Leave "" to keep the current visual.
------------------------------------------------------------------- */
const MEDIA = {
  demoVideo: "",     // e.g. "assets/demo.mp4": replaces the captures of the "ATHAR in action" slide
  team: {
    "Karim Mlayah": "assets/site/karim.webp",
    "Emna Karray": "assets/site/emna.webp",
    "Mohamed Salah Amiche": "assets/site/salah.webp",
    "Mariem Baghdedi": "assets/site/mariem.webp",
    "Firas Houas": "assets/site/firas.webp",
    "Hazem Jbali": "assets/site/hazem.webp"
  }
};

/* ---------- small helpers ---------- */
const A = "assets/";
const img = (n, cls = "", alt = "") => `<img class="${cls}" src="${A}${n}.webp" alt="${alt}">`;
// an object captured from every side on athar-ai.pages.dev: scrolling turns it. "front" is the picture it stops on
const turn = (dir, count, front, w, h) => `<div class="turn" data-dir="${A}site/${dir}/" data-count="${count}" data-front="${front}"><img src="${A}site/${dir}/${front}.webp" alt=""><canvas width="${w}" height="${h}"></canvas></div>`;
// headline whose words rise one by one; "|" is a line break
const h = (t, cls = "") => `<h2 class="${cls}">${t.split("|").map(l =>
  `<span class="line">${l.trim().split(" ").map(w => `<span class="w"><span>${w}</span></span>`).join(" ")}</span>`).join("")}</h2>`;
const icon = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  museum: '<path d="M3 9.5 12 4l9 5.500zM5 20h14M3 20h18M6.500 10v7M10.200 10v7M13.800 10v7M17.500 10v7"/>',
  lens: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5.500 5.500M8 10.500h5M10.500 8v5"/>',
  play: '<path d="M7 4.500v15l12.500-7.500z"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${icon[n]}</svg>`;

/* ---------- the virtual museum: "at" is the object you stop at (see js/museum-data.js) ---------- */
const visitButton = `<button class="enter" data-visit data-a>Visit freely</button>`;
const QUESTIONS = ["What is it?", "How old is it?", "Is something written on it?", "What does it show?", "Is it damaged?", "How did it look when new?"];
const vision = (at, shot, tag, title, text, ask, answer) => ({ cls: "museum vision" + (at === "class" ? " side" : ""), name: tag, at, solo: true, html: `${img(shot, "flat bg")}
  <div class="text"><p class="tag" data-a>${tag}</p>${h(title)}<p class="lead" data-a>${text}</p><div class="talk"><p class="q1" data-a>${ask}</p><p class="a1" data-a>${answer}</p></div></div>` });

/* one family of models, told simply: what it does, how well, who it helps */
const pic = (n, t = "") => `<figure>${img("show/" + n)}${t ? `<figcaption>${t}</figcaption>` : ""}</figure>`;
/* comparison table: first row is the header, "+" marks the model we kept */
const metrics = ([head, ...rows]) => `<div class="mt" data-a><table><thead><tr>${head.map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr class="${r[0][0] === "+" ? "best" : ""}">${r.map(c => `<td>${c.replace(/^\+/, "")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const power = o => ({ cls: "power", name: o.name, html: `
  <div class="text"><p class="tag" data-a>${o.tag}</p>${h(o.title)}
    <p class="lead" data-a>${o.lead}</p>
    <div class="nums">${o.nums.map(([n, t]) => `<p data-a><strong data-count>${n}</strong>${t}</p>`).join("")}</div>
    <p class="for" data-a>${o.value}</p>
    <p class="test" data-a>${o.test}</p></div>
  <div class="pics ${o.look}" data-a>${o.pics}</div>
  ${metrics(o.table)}` });

const phase = (n, word, text, pic) => ({
  cls: "phase", name: word, behind: `<h2>${word}</h2>`,
  html: `<div class="photo flat">${img(pic)}</div><p class="ph" data-a>Phase ${n} of 3</p><p class="lead" data-a>${text}</p>`
});

const mark = v => `<td class="${v.toLowerCase()}"><i></i>${v}</td>`;

const SLIDES = [
/* 1 */ { cls: "cover", name: "ATHAR AI", behind: "<h1>ATHAR AI</h1>", html: `
  ${img("vase-cover", "flat full")}
  <p class="kicker" data-a>Final project presentation</p><p class="kicker end" data-a>CBL · 2026</p>
  <div class="tells" data-a>Every object<br>has a story.<br>ATHAR tells it.</div>
  <p class="lead" data-a>AI-powered cultural heritage intelligence</p>
  <footer data-a><p>Karim Mlayah, Emna Karray,<br>Mohamed Salah Amiche,<br>Mariem Baghdedi, Firas Houas,<br>Hazem Jbali</p><p class="dim">Supervised by Jihene Jebri &amp; Sarra Zouari</p></footer>` },

/* what is inside: each line opens its part */
{ cls: "summary", name: "Summary", html: `
  ${h("Summary")}
  <ol>${[["The problem", "Rich heritage, hard to understand", "Engage"], ["What we found", "Users, existing tools and their limits", "Investigate"], ["Our solution", "One photo, one story, told by Hannibal", "Our solution"], ["Virtual museum", "Made with Unity, guided by our avatar", "Virtual museum"],
    ["Eight models", "What they do and how well", "Objectives"], ["Platform and demo", "ATHAR online, step by step", "The live platform"], ["Offer and impact", "Visitors, museums, schools and the SDGs", "Our offer"], ["What comes next", "Avatars in museums and in schools", "Limitations and future work"]]
    .map(([t, d, g], i) => `<li data-a><button data-go="@${g}"><i>${i + 1}</i><b>${t}</b><span>${d}</span></button></li>`).join("")}</ol>` },

/* 2 */ { cls: "prologue", name: "Prologue", html: `
  ${img("vase-prologue", "flat full")}
  ${h("You stand in front|of an old object.|It says nothing.")}
  <p class="after" data-a>The label gives a name and a date. The story is missing.</p>
  <p class="last" data-a>ATHAR AI makes heritage speak.</p>` },

/* 3 */ { cls: "agenda", name: "Our CBL journey", html: `
  ${h("Our CBL journey")}
  <div class="cards">${[["engage","Engage","The challenge and the problem we chose to address"],["amphora","Investigate","Guiding questions, key findings and insights"],["act","Act","Objectives, benchmarking, evaluation, results, demo and SDGs"]]
    .map(([p,t,d], i) => `<button class="c${i}" data-go="@${t}" data-a>${img(p)}<b>${t}</b><span>${d}</span></button>`).join("")}</div>` },

/* 4 */ phase(1, "Engage", "The challenge and the problem we chose to address.", "engage"),

/* 7 */ { cls: "challenge", name: "Big idea and challenge", html: `
  <div class="left"><p class="tag" data-a>Big idea</p>${h("Cultural heritage &amp; artificial intelligence")}
  <p class="tag" data-a>Essential question</p><p class="q" data-a>How can AI help anyone identify, understand and preserve a heritage object from a single photo?</p></div>
  <div class="right"><p class="tag" data-a>The challenge</p><p class="c" data-a>Design an AI platform that identifies, reads, analyses and explains heritage objects, reliably and in the user's language.</p></div>` },

/* 8 */ phase(2, "Investigate", "What we found before building anything.", "amphora"),

/* 9 */ { cls: "questions", name: "Guiding questions", html: `
  ${h("Guiding questions")}
  <ol>${["What do visitors, museums and experts need to know about a heritage object?","Which existing tools identify heritage objects, and where do they fail?","Which public datasets of heritage images can we use?","Which AI techniques fit each task: classification, OCR, segmentation, generation?","How can we make AI answers reliable and avoid invented history?","How can results be explained to a non-specialist?"].map((q, i) => `<li data-a><i>${i + 1}</i>${q}</li>`).join("")}</ol>` },

/* 10 */ { cls: "users", name: "Three users, one gap", html: `
  ${h("Three users, one gap")}
  <div class="trio">${[["user","Visitors &amp; students","I'm standing in front of it, but I don't understand what it is.",["Short, static labels","Guides are expensive; little content in their language"]],["museum","Museums &amp; sites","We have thousands of objects and no time to document them.",["Manual cataloguing, small teams and budgets","Young visitors less and less engaged"]],["lens","Heritage experts","The object is damaged, the inscription unreadable, the pieces scattered.",["Slow manual analysis of cracks and missing tesserae","Generic AI invents plausible but false details"]]]
    .map(([i,t,q,l]) => `<article data-a><header>${ic(i)}<b>${t}</b></header><blockquote>“${q}”</blockquote><ul>${l.map(x => `<li>${x}</li>`).join("")}</ul></article>`).join("")}</div>` },

/* 11 */ { cls: "matrix", name: "Existing solutions", html: `
  ${h("Existing solutions &amp; their limits")}
  <table data-a><thead><tr><th></th><th class="us">ATHAR</th><th>Google Lens</th><th>Google Arts &amp; Culture</th><th>Smartify</th><th>Audioguide / guide</th></tr></thead><tbody>
  ${[["Identifies type, material, period","Yes","Partly","No","Partly","Yes"],["Reads inscriptions and motifs","Yes","Partly","No","No","Partly"],["Damage, restoration, fragments","Yes","No","No","No","No"],["Tells a story in the visitor's language","Yes","No","Partly","Partly","Yes"],["Works without pre-registered content","Yes","Yes","No","No","No"],["Available 24/7 at low cost","Yes","Yes","Yes","Yes","No"]]
    .map(r => `<tr><th>${r[0]}</th>${r.slice(1).map(mark).join("")}</tr>`).join("")}</tbody></table>
  <p class="punch" data-a>Generic tools recognise. Guides explain. ATHAR does both, and helps experts preserve.</p>` },

/* 12 */ { cls: "ourdata", name: "Our data", html: `
  ${h("Our data")}
  <p class="lead" data-a>Real museum collections, gathered through their APIs.</p>
  <div class="sources">${[["Cleveland Museum of Art", "Object photos and 3D scans"], ["The Met, New&nbsp;York", "Photos for type, civilisation and restoration"], ["Louvre, Paris", "Masterpieces of our online collection"], ["Bardo, Tunis", "Mosaics for restoration and fragments"]]
    .map(([t,d]) => `<div data-a><b>${t}</b><p>${d}</p></div>`).join("")}</div>` },

/* 13 */ phase(3, "Act", "Objectives, benchmarking, evaluation, results, demo and SDGs.", "act"),

/* 14 */ { cls: "solution", name: "Our solution", html: `
  ${img("vase", "vessel flat")}
  ${h("Take a photo.|Hear the story.")}
  <p class="lead" data-a>ATHAR turns any photo of a heritage object into reliable, explained and connected knowledge, in seconds.</p>
  <div class="trio3" data-a><p><strong>8</strong> AI models</p><p><strong>1</strong> platform</p><p><strong>4</strong> languages</p></div>` },

/* the guides: all five turn once while you scroll. The four others are the 3D avatars of the Unity museum */
{ cls: "hannibal", name: "Our guides", html: `
  ${h("Meet your guides")}
  <p class="lead" data-a>Hannibal tells the story of each object. The others guide you in our Unity museum.</p>
  ${[["caesar", "Julius Caesar", "Rome"], ["cleopatra", "Cleopatra", "Egypt"], ["khaldun", "Ibn Khaldun", "Tunis"], ["marie", "Marie-Antoinette", "France"]]
    .map(([f, n, c]) => `<figure class="g-${f}" data-a>${turn(f, 48, 0, 880, 960)}<figcaption>${n}<span>${c}</span></figcaption></figure>`).join("")}
  ${turn("hannibal", 56, 0, 760, 940)}
  <p class="who" data-a>Hannibal<span>Carthage</span></p>` },

/* the museum's own 3D scans */
{ cls: "museum3d", name: "3D collection", html: `
  ${h("Walk around history")}
  <div class="show">${[["coin",33,"Punic coin with the head of Tanit","ca. 350–320 BC"],["helmet",38,"Corinthian helmet","ca. 625–550 BC"],["amphora",40,"Amphora with Herakles and the Nemean lion","515–510 BC"]]
    .map(([d,f,t,y], i) => `<figure data-item data-x="${(i - 1) * 560}" data-y="0" data-big="1.32">${turn(d, 48, f, 800, 800)}<figcaption><b>${t}</b>${y}</figcaption></figure>`).join("")}</div>
  <p class="foot">Real objects, scanned in 3D by their museum, inside ATHAR.</p>` },

/* the museum itself: made with Unity. The picture is a capture of it */
{ cls: "unity", name: "Virtual museum", html: `
  <div class="text"><p class="tag" data-a>Our virtual museum</p>${h("Step inside|the museum")}
  <p class="lead" data-a>We created the virtual museum with Unity. At the door of a gallery, a historical guide offers you a tour.</p>
  <blockquote data-a>“You give me one photo. Eight models study it. Then I tell you its story.”</blockquote>${visitButton}</div>
  <figure data-a><div class="rooms">${[["entrance", "Entrance of the museum"], ["egypt", "Egyptian gallery"], ["rome", "Roman gallery"], ["apollo", "Apollo gallery"]].map(([f, a]) => img("museum/room-" + f, "", a)).join("")}</div><figcaption>Captures of our virtual museum, made with Unity</figcaption></figure>
  <dl>${[["Engine", "Unity, in real-time 3D"], ["Visit", "You walk online, room by room"], ["Objects", "Real pieces, scanned in 3D by their museum"], ["Guides", "Cleopatra, Caesar, Ibn Khaldun, Marie-Antoinette"]]
    .map(([t, d]) => `<div data-a><dt>${t}</dt><dd>${d}</dd></div>`).join("")}</dl>` },
{ cls: "statue museum side", name: "Ask Hannibal", at: 2, html: `${img("museum2", "flat bg")}
  <div class="text"><p class="tag" data-a>The Apis bull, 400–100 BC</p>${h("Ask him|what you want")}
  <ol class="chain" data-a>${[["You ask", "by text or voice"], ["AI answers", "a language model"], ["Voice", "speech synthesis"], ["3D avatar", "Hannibal speaks"]].map(([t, d]) => `<li><b>${t}</b>${d}</li>`).join("")}</ol>
  <div class="asks" data-a>${QUESTIONS.slice(0, 5).map((q, i) => `<button data-ask="${i}">${q}</button>`).join("")}</div>
  <blockquote data-a id="reply">“A bull buried like a king: here is Apis, god of Memphis.”</blockquote>${visitButton}</div>` },

/* 15 */ { cls: "goals", name: "Objectives", html: `
  ${h("Eight models, seven questions")}
  ${[["Understand the object","u",[["Artifact Type","Family, sub-family and material","What is it?"],["Civilisation","One of 10 civilisations","Who made it?"],["Text Recognition","Hieroglyphs, Arabic, Latin","What does it say?"],["Greek OCR","Printed ancient Greek editions","What does the book say?"]]],["Preserve the object","p",[["Damage Segmentation","Material loss, peeling, cracks","Where is it damaged?"],["Artifact Restoration","Fills the missing parts of objects, and rebuilds mosaics by their geometry","How did it look?",1],["Fragment Reassembly","Finds which pieces touched","Do they fit together?"]]]]
    .map(([t,c,l], k) => `<section class="${c}"><h3 data-a>${t}</h3><div>${l.map(([a,b,m,wide], i) => `<article class="${wide ? "wide2" : ""}" data-a><i>${k * 4 + i + 1}</i><b>${a}</b><span>${b}</span><em>${m}</em></article>`).join("")}</div></section>`).join("")}` },

/* 16 */ { cls: "pipeline", name: "Architecture", html: `
  ${h("From image to intelligence")}
  <div class="steps">${[["Capture","A simple photo",'<svg viewBox="0 0 300 420"><path d="M40 90V50h40M220 50h40v40M260 330v40h-40M80 370H40v-40"/></svg>'],
    ["Identify","Type, material, period, civilisation",'<svg viewBox="0 0 300 420"><rect x="28" y="24" width="244" height="372" rx="10"/><path d="M28 24h90v0" /><circle cx="150" cy="190" r="7" class="f"/><circle cx="60" cy="90" r="7" class="f"/><circle cx="150" cy="370" r="7" class="f"/></svg>'],
    ["Read","Hieroglyphs, Arabic, Latin, Greek",'<div class="scan"></div>'],
    ["Analyse","Damage, restoration, fragments",'<svg viewBox="0 0 300 420"><path class="crack" d="M108 70l22 44-16 38 34 40-10 46 30 34-14 50 20 44"/><path class="crack" d="M148 192l48-18 26 20M168 272l-46 20-20 34"/></svg>'],
    ["Explain","Hannibal tells the story in your language",`<div class="wave big">${"<i></i>".repeat(9)}</div>`]]
    .map(([t,d,o], i) => `<article class="s${i}" data-a><div class="pic">${img("vase")}${o}</div><b>${t}</b><p>${d}</p></article>`).join("")}</div>
  <p class="punch" data-a>Not just recognition. Understanding.</p>` },

/* how we tested */ { cls: "learned", name: "Evaluation", html: `
  ${h("Tested before we trust it")}
  <div class="four">${[["Real collections","Open data from The Met, Cleveland, Wikimedia and six research datasets."],["Separate tests","Split by object, artwork or book. Duplicate photos are removed."],["A fair contest","2 to 7 models compete on each task. The best on validation is kept."],["Honest scores","Each task has its own measure, and we say where the model still fails."]]
    .map(([t,d]) => `<article data-a><b>${t}</b><p>${d}</p></article>`).join("")}</div>
  <p class="punch" data-a>If a model is not sure, ATHAR says so.</p>` },

power({ name: "Artifact type", tag: "Artifact type", title: "What|is it?", look: "grid square",
  lead: "One photo gives the family, the type and the material of the object.",
  nums: [["90.3%", "right type of object, among 22"], ["91.1%", "right material, among 9"]],
  value: "<b>For museums:</b> a first catalogue record, ready to be checked.",
  test: "10,951 photos from The Met, Cleveland and Wikimedia.",
  table: [["Model", "Val. F1", "Test F1", "Accuracy"], ["ResNet-50", "0.833", "0.801", "83.7%"], ["EfficientNet-B0", "0.851", "0.812", "84.3%"], ["ConvNeXt-Tiny", "0.841", "0.829", "85.3%"], ["DINOv3-Base", "0.888", "0.857", "88.3%"], ["DINOv2-Base", "0.898", "0.866", "88.6%"], ["SigLIP 2-Base", "0.895", "0.878", "89.7%"], ["+DINOv2-Large", "0.910", "0.884", "90.3%"]],
  pics: pic("type-photo", "Islamic coin") + pic("type-map", "In red: what the model uses") }),

power({ name: "Civilisation", tag: "Civilisation", title: "Who|made it?", look: "duo4",
  lead: "One photo gives the civilisation of the object, from Egyptian to Roman.",
  nums: [["85.4%", "right civilisation, among 10"], ["95.0%", "right one in the first 3 answers"]],
  value: "<b>For visitors:</b> they know at once whose history they are looking at.",
  test: "18,394 training photos and 1,155 test photos, The Met and Cleveland. Islamic and Byzantine are still confused.",
  table: [["Model", "Training data", "Macro-F1", "Accuracy"], ["ConvNeXt-Tiny", "490 per class", "0.770", "78.1%"], ["ConvNeXt-Large", "490 per class", "0.802", "81.0%"], ["DINOv2 ViT-B/14", "490 per class", "0.828", "83.5%"], ["DINOv2 ViT-B/14", "new data", "0.836", "84.1%"], ["+ConvNeXt-L + DINOv2", "mixed", "0.848", "85.4%"]],
  pics: ["greek", "roman", "andean", "egyptian"].map(n => `<div>${pic(n)}${pic(n + "2", n[0].toUpperCase() + n.slice(1))}</div>`).join("") + `<p>In colour: where the model looks to decide.</p>` }),

/* the whole OCR part on one slide: numbers and lines come from the four notebooks */
{ cls: "scripts", name: "Four scripts", html: `
  ${h("One reader, four scripts")}
  <div class="egypt"><div data-a>${img("show/hiero", "", "A line of coloured hieroglyphs")}</div>
  ${[[2.2, 12.2, "jn"], [17.8, 7.6, "jw"], [28.4, 17.2, "pꜣ"], [49, 12.8, "pr"], [65, 28.8, "sspd"]].map(([x, w, t]) => `<div class="word" style="left:${x}%;width:${w}%" data-a><i></i><b>${t}</b></div>`).join("")}</div>
  <div class="egypttext"><p class="tag" data-a>Egyptian hieroglyphs</p><strong data-count data-a>3.2%</strong><p data-a>error on full lines. 98.2% of single words are read with no error.</p></div>
  <p class="mean" data-a>“Is this house equipped?” <span>Synthetic images. The translation comes from the text corpus.</span></p>
  <div class="three">${[["Arabic handwriting", "arabic", '<p class="read" lang="ar" dir="rtl">بمهمات دقيقة كان لا بد من تكليفه اياها امام توالي الامداث</p>', "Read by ATHAR: one letter is wrong."],
    ["Medieval Latin", "latin", '<p class="read">tensione: sacer locus construi ceptus est.</p>', "Read by ATHAR with no error."],
    ["Printed ancient Greek", "greekline", '<p class="read" lang="grc">πάντας ἀπολεῖν τοὺς</p>', "Line from the collection. Validation score."]]
    .map(([t, i, r, c]) => `<article data-a><p class="tag">${t}</p>${img("show/" + i)}${r}<p class="cap">${c}</p></article>`).join("")}</div>
  ${metrics([["", "Hieroglyph words", "Hieroglyph lines", "Short hieroglyph lines", "Arabic", "Latin", "Greek"], ["+CRNN-CTC, characters wrong", "0.62%", "3.17%", "4.10%", "14.23%", "6.94%", "3.93%"], ["TrOCR, characters wrong", "—", "—", "13.32%", "15.67%", "—", "—"], ["CRNN-CTC, words wrong", "—", "—", "—", "42.9%", "31.5%", "—"], ["TrOCR, words wrong", "—", "—", "—", "35.5%", "—", "—"]])}
  <div class="more" data-a><p><b>For researchers and archives:</b> pages they can search and copy.</p><span>— no figure available. Hieroglyph images are synthetic.</span></div>` },

/* damage segmentation alone, with every score of its benchmark (IoU: overlap with the expert's map) */
{ cls: "power seg", name: "Damage segmentation", html: `
  <div class="text"><p class="tag" data-a>Damage segmentation</p>${h("Where is it|damaged?")}
    <p class="lead" data-a>DINOv3-Base marks the damage on a photo, pixel by pixel.</p>
    <div class="nums"><p data-a><strong data-count>64.32%</strong>overlap with the expert's map (IoU), the best of four models</p></div>
    <p class="for" data-a><b>For conservators:</b> a map of what to check first.</p>
    <p class="test" data-a>DINOv3-Base: score of our latest training. The three others: 63 test images of the ARTeFACT dataset.</p></div>
  <div class="maps" data-a>${pic("seg-wall", "Photo")}${pic("seg-wall-expert", "Expert's map")}</div>
  <p class="key" data-a><i style="background:#27ae60"></i>Peeling, marked by an expert (ARTeFACT dataset)</p>
  ${metrics([["Overlap (IoU)", "Material loss", "Peeling", "Cracks", "Mean"], ["DINOv2-Small", "30.8%", "27.3%", "14.2%", "24.1%"], ["SegFormer-B2", "50.0%", "25.9%", "8.2%", "28.0%"], ["SegFormer-B5", "49.9%", "34.7%", "17.8%", "34.1%"], ["+DINOv3-Base", "—", "—", "—", "64.32%"]])}` },

power({ name: "Fragments", tag: "Fragment reassembly", title: "Match|the pieces.", look: "grid",
  lead: "ATHAR finds which fragments were side by side.",
  nums: [["51%", "true neighbour in the first 3 answers, on fresco puzzles"], ["92%", "true neighbour ranked first, when the breaks are fresh"]],
  value: "<b>For conservators:</b> the pieces to try together first.",
  test: "Harder on real Pompeii fragments: AUC 0.611.",
  table: [["Method", "Frescoes, AUC", "Top 3", "Pompeii, AUC", "Top 3"], ["Chance", "0.500", "—", "0.500", "77.5%"], ["Edges only", "0.799", "46.4%", "0.592", "84.0%"], ["Appearance only", "0.827", "36.6%", "0.589", "81.1%"], ["+Both together", "0.851", "51.0%", "0.611", "84.8%"]],
  pics: pic("join1", "Two pieces matched") + pic("join2", "Two pieces matched") }),

/* every method we tried, in order; each picture goes from the damage to what the model gave */
{ cls: "road", name: "Restore", html: `
  <p class="tag" data-a>Restore</p>${h("Five tries to see it whole")}
  <div class="tries"><h3 data-a>Small gaps, in objects</h3><h3 data-a>Large gaps, in mosaics</h3>
  ${[["gap", "pix2pix", "Pix2Pix", "192 runs. The gap is filled, but blurry."], ["gap", "lama", "LaMa", "Trained from zero. The gap stays empty."], ["gap", "biglama", "Big-LaMa", "Pre-trained, then tuned by us. Blurry in large gaps.", 1],
    ["hole", "flux", "FLUX alone", "Sharp, but it invents a second medallion."], ["hole", "hybrid", "Geometry + FLUX", "Copies the mosaic's own pieces. FLUX only blends the edges.", 1]]
    .map(([a, b, t, d, ok], i) => `<article class="${ok ? "kept" : ""}" style="--i:${i}" data-a><div class="ba">${img("show/road-" + a)}${img("show/road-" + b, "after")}${ok ? "<em>Kept</em>" : ""}</div><b>${i + 1}. ${t}</b><p>${d}</p></article>`).join("")}
  ${[[["Model", "Parameters", "LPIPS ↓", "PSNR ↑", "SSIM ↑"], ["Pix2Pix", "54.4 M", "0.061", "34.36 dB", "0.957"], ["LaMa*", "29.4 M", "0.279", "16.89 dB", "0.883"], ["+Big-LaMa", "51.0 M", "0.033", "35.41 dB", "0.961"]],
    [["Method", "Geometry", "Gap copied", "Time"], ["FLUX alone", "none", "—", "—"], ["+Hybrid, medallion", "mirror", "100%", "88.6 s"], ["+Hybrid, meander", "repetition", "100%", "119.5 s"]]]
    .map(metrics).join("")}</div>
  <div class="more" data-a><p><b>Always labelled as an AI proposal.</b></p><span>↓ lower is better, ↑ higher is better. * Unreliable run. Mosaics are judged by eye.</span></div>` },

/* 26 */ { cls: "results", name: "Results at a glance", html: `
  ${h("Results at a glance")}
  <div class="board">${[["Artifact Type","DINOv2-Large (frozen)","Macro-F1, 22 classes","0.884"],["Civilisation","ConvNeXt-L + DINOv2","Accuracy, 10 classes","85.4%"],["Text Recognition","CRNN-CTC","Error, hieroglyph words","0.62%"],["Greek OCR","Compact CRNN-CTC","Validation CER","3.93%"],["Damage Segmentation","DINOv3-Base","IoU, latest training","64.32%"],["Artifact Restoration","Big-LaMa fine-tuned","Objects, LPIPS (lower = better)","0.033",["Geometry + FLUX.1-Fill","Mosaics, copy coverage","100%"]],["Fragment Reassembly","Appearance + edge fusion","AUC (DAFNE)","0.851"]]
    .map(([a,m,k,s,more], i) => `<article class="${i < 4 ? "u" : "p"}${more ? " wide2" : ""}" data-a><b>${a}</b>${more ? `<div class="pair">${[[m,k,s], more].map(([m,k,s]) => `<div><strong>${s}</strong><span>${k}</span><em>${m}</em></div>`).join("")}</div>` : `<strong>${s}</strong><span>${k}</span><em>${m}</em>`}</article>`).join("")}</div>
  <h3 data-a>Key takeaways</h3>
  <div class="take">${["Pre-trained models win on photos. Small models we trained ourselves win on ancient texts.","Recognition is strong; thin cracks and real fragments remain the hardest.","Every module measures its limits: leakage-free splits, calibration, uncertainty."].map(t => `<p data-a>${t}</p>`).join("")}</div>` },

/* the real website: each page comes close, then takes its place on the wall */
{ cls: "platform", name: "The live platform", html: `
  ${h("ATHAR is online")}
  <p class="url" data-a>athar-ai.pages.dev</p>
  <div class="show">${[["phome","Home"],["panalyze","Analyze"],["pmodels","Our models"],["pcollection","Collection"],["pchatbot","Chatbot"],["pabout","About"]]
    .map(([f,t], i) => `<figure data-item data-x="${(i % 3 - 1) * 580}" data-y="${i < 3 ? -196 : 206}" data-big="2.2">${img("site/" + f, "", "ATHAR website, page " + t)}<figcaption>${t}</figcaption></figure>`).join("")}</div>` },

/* 27 */ { cls: "demo", name: "Demo", html: `
  ${h("ATHAR|in action")}
  ${MEDIA.demoVideo ? `<div class="screen"><video src="${MEDIA.demoVideo}" controls playsinline preload="metadata"></video></div>` : `
  <ol class="live">${["Object type","Era &amp; culture","Inscriptions","Symbols","Condition &amp; damage","Reconstruction"].map((t, i) => `<li data-step><i>${i + 1}</i>${t}</li>`).join("")}</ol>
  <div class="device"><div class="lid">${[1,2,3,4,5,6].map(i => `<img data-shot src="${A}site/k${i}.webp" alt="ATHAR analysis of a Greek lekythos, step ${i}">`).join("")}</div><div class="deck"></div></div>`}` },

/* the film of the website: click to play, it pauses when you leave the slide */
{ cls: "film", name: "Website demo", html: `
  ${h("Discover our website")}
  <div class="reel" data-a><video src="${A}website-demo.mp4" poster="${A}website-demo.webp" controls playsinline preload="metadata"></video></div>` },

{ cls: "users offers", name: "Our offer", html: `
  ${h("One engine, three offers")}
  <div class="trio">${[["user","Visitors","A guide in your pocket.",["Take a photo, hear the story","Four languages, day and night"]],["museum","Museums &amp; sites","A guide beside every object.",["First catalogue records and damage maps","A virtual museum open to the world"]],["lens","Schools","A history class you can talk to.",["Hannibal answers the students","Visit the collection from the classroom"]]]
    .map(([i,t,q,l]) => `<article data-a><header>${ic(i)}<b>${t}</b></header><blockquote>${q}</blockquote><ul>${l.map(x => `<li>${x}</li>`).join("")}</ul></article>`).join("")}</div>
  <p class="punch" data-a>Proposed model: free for visitors, subscription for museums and schools.</p>` },

/* 28 */ { cls: "sdg", name: "SDGs", html: `
  ${h("Our contribution to the SDGs")}
  <div class="goals4">${[["11","Sustainable Cities &amp; Communities","Target 11.4","Digitally documents heritage objects and supports their preservation (damage mapping, restoration, reassembly)."],["4","Quality Education","Target 4.7","Makes heritage knowledge accessible to students and visitors, in four languages."],["8","Decent Work &amp; Economic Growth","Target 8.9","Enriches cultural tourism and gives museums and guides a new digital tool."],["9","Industry, Innovation &amp; Infrastructure","Target 9.5","Brings open, specialised AI tools to heritage researchers and institutions."]]
    .map(([n,t,g,d]) => `<article data-a>${img("sdg" + n, "", `SDG ${n}: ${t}`)}<em>${g}</em><p>${d}</p></article>`).join("")}</div>` },

/* 29 */ { cls: "promise", name: "Our responsibility", html: `
  <div class="left"><p class="tag" data-a>Our promise</p>${h("Preserve the past.|Engage the future.|Never rewrite history.")}</div>
  <div class="right"><p class="tag" data-a>Our responsibility</p><h3 data-a>Technology that respects history</h3>
  <ul>${["Confidence score on every answer","Restorations labelled as AI proposals","Validation by heritage experts","Respect for museum data rights"].map(t => `<li data-a>${t}</li>`).join("")}</ul></div>` },

/* 30 */ { cls: "future", name: "Limitations and future work", html: `
  <div class="photo flat">${img("monument")}</div>
  ${h("Limitations &amp; future work")}
  <div class="two">${[["Limitations",["Mostly museum photos: real field photos not yet evaluated","Simulated damage and synthetic hieroglyph data","Thin cracks and real fragments remain hard","Some test sets small or still sealed"]],["Future work",["Collect real field photos with museums and the INP","Link damage segmentation to automatic restoration","Quantitative protocol for virtual restoration","Mobile app and Arabic voice for Hannibal","Two avatars, two AI models, talking to each other"]]].map(([t,l]) => `<section><h3 data-a>${t}</h3>${l.map(x => `<p data-a>${x}</p>`).join("")}</section>`).join("")}</div>
  <p class="punch" data-a>One photo. Eight models. One story.</p>` },

vision(7, "museum7", "Perspective: museums", "Tomorrow, beside|every statue", "In real museums, an avatar stands next to the statue. Visitors ask it whatever they want, in their own language.",
  "What colours did you have?", "“Originally the skin was painted reddish brown, the wig black and the kilt white.”"),
vision("class", "museumclass", "Perspective: schools", "In class, history|answers back", "In private schools too, students learn history by talking with the avatars of those who made it.",
  "How did you cross the Alps?", "“In 218 BC, with my army and my elephants. Many never reached Italy.”"),

/* two civilisations talk: Hannibal and Minnefer, an object of the collection, side by side in 3D */
{ cls: "museum vision duo", name: "Perspective: avatars", at: "duo", solo: true, html: `${img("museumduo", "flat bg")}
  <div class="text"><p class="tag" data-a>Perspective: avatars</p>${h("When civilisations|talk to each other")}<p class="lead" data-a>Two avatars, two AI models. Each one speaks for its own civilisation, and answers the other.</p>
  <div class="talk">${[["Minnefer, Egypt", "I served in the palace, two thousand years before you."], ["Hannibal, Carthage", "And I crossed the Alps with elephants. What did you leave us?"], ["Minnefer, Egypt", "My name, carved at my feet. You can still read it."]]
    .map(([n, t]) => `<p class="a1 ${n[0] === "M" ? "mi" : "ha"}" data-a><small>${n}</small>“${t}”</p>`).join("")}</div></div>` },

/* 31 */ { cls: "team", name: "The team", behind: "<h2>Thank</h2><h2>you</h2>", html: `
  ${img("vase-end", "flat full")}
  <p class="q" data-a>Questions?</p>
  <div class="people">${Object.entries(MEDIA.team).map(([n, p]) => `<div data-a>${p ? `<img src="${p}" alt="">` : `<span>${n.split(" ").map(x => x[0]).join("")}</span>`}<b>${n}</b></div>`).join("")}</div>
  <p class="lead" data-a>Supervised by Jihene Jebri &amp; Sarra Zouari</p>` }
];
