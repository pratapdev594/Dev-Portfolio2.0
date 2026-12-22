/* ============ Pratap Sahu — cinematic portfolio ============ */
(function () {
"use strict";

/* ---------- helpers ---------- */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
const rand = (a, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);
const easeOut = t => 1 - Math.pow(1 - t, 3);
const TAU = Math.PI * 2;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canHover = matchMedia("(hover:hover)").matches;
const dprCap = () => Math.min(window.devicePixelRatio || 1, 2);

function onVisible(el, cb, threshold = 0.2) {
  if (!el) return;
  const io = new IntersectionObserver(es => {
    if (es.some(e => e.isIntersecting)) { io.disconnect(); cb(); }
  }, { threshold });
  io.observe(el);
}
// continuous visibility flag
function watchVisible(el, threshold = 0.05) {
  const st = { vis: false };
  if (el) new IntersectionObserver(es => { st.vis = es[es.length - 1].isIntersecting; }, { threshold }).observe(el);
  return st;
}
function fit(canvas) {
  const dpr = dprCap(), r = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
  canvas.width = w * dpr; canvas.height = h * dpr;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h, dpr };
}
function loopWhile(state, fn) {
  let last = performance.now();
  (function tick(now) {
    requestAnimationFrame(tick);
    if (!state.vis || document.hidden) { last = now; return; }
    fn(now, Math.min(0.05, (now - last) / 1000)); last = now;
  })(last);
}

const FILES = ["home.py", "skills.json", "projects/", "blog.md", "experience.log", "contact.sh"];
let tops = [];
const SECTION_IDS = ["home", "about", "pipeline", "skills", "projects", "education", "contact"];
function calcTops() {
  tops = SECTION_IDS.map(id => { const el = document.getElementById(id); return el ? el.getBoundingClientRect().top + scrollY : 0; });
}

/* ---------- scramble ---------- */
const GLYPHS = "01<>/{}[]#$%&*+=?ABCDEFGHJKLMNPQRSTUVWXYZ";
function scramble(el, finalText, dur = 900) {
  const text = finalText != null ? finalText : el.textContent;
  if (reduced) { el.textContent = text; return; }
  const t0 = performance.now();
  (function step(now) {
    const p = clamp((now - t0) / dur), n = Math.floor(p * text.length);
    let out = "";
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      out += (i < n || ch === " ") ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    el.textContent = out;
    if (p < 1) requestAnimationFrame(step); else el.textContent = text;
  })(t0);
}

/* ---------- count-up ---------- */
/* ---------- career length: auto-updates (started March 2019) ---------- */
const CAREER_START = new Date(2019, 2, 1);
const careerYears = () => Math.floor((Date.now() - CAREER_START) / 31557600000 * 10) / 10;   // e.g. 7.8 → 8.0 in Mar 2027 → 8.6 in Sep 2027 → 9.0 in Mar 2028
const fmtYears = y => (y % 1 ? y.toFixed(1) : String(y));
const YRS = fmtYears(careerYears());
document.querySelectorAll("[data-yrs]").forEach(e => { e.textContent = YRS; });
document.querySelectorAll("[data-yrs-count]").forEach(e => { e.dataset.count = careerYears(); });
{ const m = document.querySelector('meta[name="description"]'); if (m) m.content = m.content.replace(/\d+(\.\d)?\+ years/, YRS + " years"); }

function countUp(el) {
  const end = parseFloat(el.dataset.count), pre = el.dataset.prefix || "", suf = el.dataset.suffix || "", dec = +el.dataset.decimals || 0;
  const fmt = v => dec ? fmtYears(+v.toFixed(dec)) : Math.round(v);
  if (reduced) { el.textContent = pre + fmt(end) + suf; return; }
  const t0 = performance.now();
  (function step(now) {
    const p = clamp((now - t0) / 1800);
    el.textContent = pre + (dec ? (end * easeOut(p)).toFixed(dec) : Math.round(end * easeOut(p))) + suf;
    if (p < 1) requestAnimationFrame(step);
  })(t0);
}

/* ---------- section titles → per-word spans ---------- */
function splitTitles() {
  $$(".section-title").forEach(h => {
    let idx = 0;
    const build = (node, cls) => {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(tok => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(" ")); return; }
        const w = document.createElement("span"); w.className = "w";
        const inner = document.createElement("span");
        if (cls) inner.className = cls;
        inner.textContent = tok;
        inner.style.transitionDelay = (idx++ * 0.07) + "s";
        w.appendChild(inner); frag.appendChild(w);
      });
      return frag;
    };
    Array.from(h.childNodes).forEach(n => {
      if (n.nodeType === 3) h.replaceChild(build(n, ""), n);
      else if (n.nodeType === 1) h.replaceChild(build(n, n.className), n);
    });
  });
}

/* ---------- reveal system ---------- */
function startReveal() {
  const groups = new Map();
  $$(".reveal").forEach(el => {
    const p = el.parentElement, i = groups.get(p) || 0;
    groups.set(p, i + 1);
    el.style.setProperty("--d", Math.min(i, 6) * 0.09 + "s");
  });
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; io.unobserve(el);
    if (el.classList.contains("reveal") || el.classList.contains("section-title")) {
      el.classList.add("in");
      if (el.classList.contains("reveal")) setTimeout(() => el.classList.add("done"), 1400 + parseFloat(el.style.getPropertyValue("--d") || 0) * 1000);
    }
    if (el.dataset.count != null) countUp(el);
    if (el.hasAttribute("data-scramble")) scramble(el);
    setTimeout(calcTops, 1000);
  }), { threshold: 0.12 });
  $$(".reveal,.section-title,[data-count],[data-scramble]").forEach(el => io.observe(el));
}

/* ---------- preloader ---------- */
function boot() {
  const lines = [
    ["booting kubernetes control plane . ", "OK"], ["starting python 3.12 runtime ..... ", "OK"],
    ["mounting data lakehouse .......... ", "OK"], ["connecting kafka brokers .......... ", "OK"],
    ["loading llm embeddings ............ ", "OK"], ["compiling gpu shaders ............. ", "OK"],
    ["deploying portfolio.v4 ............ ", "READY"]
  ];
  const pre = $("#preloader"), log = $("#bootLog"), fill = $("#loaderFill"), cnt = $("#loaderCount");
  let prog = 0, shown = 0;
  const iv = setInterval(() => {
    prog = Math.min(100, prog + rand(5, 15));
    const want = Math.min(lines.length, Math.floor(prog / 100 * lines.length + (prog >= 100 ? 1 : 0)));
    while (shown < want) { const l = lines[shown++]; log.innerHTML += "&gt; " + l[0] + "<b>" + l[1] + "</b>\n"; }
    fill.style.width = prog + "%"; cnt.textContent = Math.round(prog) + "%";
    if (prog >= 100) {
      clearInterval(iv);
      // music never auto-starts: visitors press the player button themselves
      setTimeout(() => {
        pre.classList.add("done");
        document.body.classList.remove("loading");
        upNextReset();
        startReveal(); typedLoop();
        scramble($("#heroName"), "Pratap Sahu", 1100);
        calcTops();
        setTimeout(() => { pre.style.display = "none"; }, 1200);
      }, 450);
    }
  }, 110);
}

/* ---------- nav / scroll ---------- */
function initScroll() {
  const nav = $("#nav"), bar = $("#scrollProgress"), links = $$("[data-spy]"), burger = $("#burger"), menu = $("#navLinks");
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? y / max * 100 : 0) + "%";
    nav.classList.toggle("scrolled", y > 30);
    const cur = pageIndex;
    links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#/" + ORDER[cur]));
    const sf = $("#sbFile"), ss = $("#sbScroll");
    if (sf) { sf.textContent = FILES[cur]; ss.textContent = "Ln " + Math.round(max > 0 ? y / max * 100 : 0) + "%"; }
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", () => { calcTops(); update(); });
  addEventListener("load", () => { calcTops(); update(); });
  burger.addEventListener("click", () => {
    const o = menu.classList.toggle("open");
    burger.classList.toggle("open", o); burger.setAttribute("aria-expanded", o);
  });
  links.forEach(a => a.addEventListener("click", () => { menu.classList.remove("open"); burger.classList.remove("open"); burger.setAttribute("aria-expanded", false); }));
  calcTops(); update();
}

/* ---------- cursor, trail, spot, tilt, magnetic ---------- */
const mouse = { x: innerWidth / 2, y: innerHeight / 2, nx: 0, ny: 0 };
function initPointer() {
  addEventListener("pointermove", e => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    mouse.nx = e.clientX / innerWidth * 2 - 1; mouse.ny = e.clientY / innerHeight * 2 - 1;
    const s = e.target.closest && e.target.closest(".spot");
    if (s) { const r = s.getBoundingClientRect(); s.style.setProperty("--mx", (e.clientX - r.left) + "px"); s.style.setProperty("--my", (e.clientY - r.top) + "px"); }
  }, { passive: true });

  if (canHover) {
    const dot = $(".cursor-dot"), ring = $(".cursor-ring");
    let rx = mouse.x, ry = mouse.y;
    addEventListener("pointermove", e => {
      document.body.classList.add("has-cursor");
      dot.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
    }, { passive: true });
    (function f() { rx += (mouse.x - rx) * 0.16; ry += (mouse.y - ry) * 0.16; ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(f); })();
    document.addEventListener("pointerover", e => { if (e.target.closest && e.target.closest("a, button, input, textarea, .node, #cloud")) ring.classList.add("hover"); });
    document.addEventListener("pointerout", e => { if (e.target.closest && e.target.closest("a, button, input, textarea, .node, #cloud")) ring.classList.remove("hover"); });
  }

  // light trail
  if (canHover && !reduced) {
    const c = $("#trail"); let ctx, W, H, dpr; const pts = [];
    const size = () => { dpr = dprCap(); W = c.width = innerWidth * dpr; H = c.height = innerHeight * dpr; ctx = c.getContext("2d"); };
    size(); addEventListener("resize", size);
    addEventListener("pointermove", e => pts.push({ x: e.clientX * dpr, y: e.clientY * dpr, t: performance.now() }), { passive: true });
    (function draw(now) {
      requestAnimationFrame(draw);
      ctx.clearRect(0, 0, W, H);
      while (pts.length && now - pts[0].t > 520) pts.shift();
      ctx.lineCap = "round"; ctx.shadowBlur = 16;
      for (let i = 1; i < pts.length; i++) {
        const age = (now - pts[i].t) / 520, k = 1 - age;
        const col = `hsla(${190 + age * 140},100%,62%,${k * 0.75})`;
        ctx.strokeStyle = col; ctx.shadowColor = col; ctx.lineWidth = k * 9 * dpr;
        ctx.beginPath(); ctx.moveTo(pts[i - 1].x, pts[i - 1].y); ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
      }
    })(performance.now());
  }

  if (canHover && !reduced) {
    // tilt
    $$(".tilt").forEach(el => {
      const max = parseFloat(el.dataset.tiltMax || 8);
      el.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(1000px) rotateY(${x * max * 2}deg) rotateX(${-y * max * 2}deg)`;
        el.style.setProperty("--gx", (x + 0.5) * 100 + "%"); el.style.setProperty("--gy", (y + 0.5) * 100 + "%");
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
    // magnetic
    $$(".magnetic").forEach(el => {
      el.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.3}px,${(e.clientY - r.top - r.height / 2) * 0.4}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }
}

/* ---------- hero: typed, HUD, metrics ---------- */
function typedLoop() {
  const el = $("#typed");
  const roles = ["Data Engineer — pipelines at petabyte scale", "Backend Engineer — scalable Python APIs", "AI Engineer — LLMs, RAG & agents", "DevOps — Kubernetes, CI/CD & IaC", YRS + " years shipping production systems"];
  if (reduced) { el.textContent = roles[0]; return; }
  /* alien "decrypt" effect: garbled glyphs → resolve left-to-right into English → hold → corrupt back to glyphs → next */
  const G = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789<>/\\{}[]=+*#$%&@ΣΩΔΞΨλπ∑∂∆≡≠░▒▓";
  const rg = () => G[(Math.random() * G.length) | 0];
  const esc = ch => ch === "&" ? "&amp;" : ch === "<" ? "&lt;" : ch === ">" ? "&gt;" : ch;
  const draw = (text, solid, len) => {
    let h = "";
    for (let k = 0; k < len; k++) {
      const ch = text[k];
      if (ch === " " && k < solid) { h += " "; continue; }
      h += k < solid ? esc(ch) : `<i class="gl">${esc(rg())}</i>`;
    }
    el.innerHTML = h;
  };
  let r = 0, phase = 0, n = 0, hold = 0;       // phase 0 decode, 1 hold, 2 corrupt, 3 dissolve
  (function tick() {
    const full = roles[r];
    let delay = 38;
    if (phase === 0) {
      n += 0.8; draw(full, Math.floor(n), full.length);
      if (n >= full.length) { draw(full, full.length, full.length); phase = 1; delay = 1900; }
    } else if (phase === 1) {
      phase = 2; n = full.length; delay = 20;
    } else if (phase === 2) {
      n -= 1.1; draw(full, Math.max(0, Math.floor(n)), full.length);
      if (n <= 0) { phase = 3; n = full.length; }
    } else {
      n -= 3; draw(full, 0, Math.max(0, Math.floor(n)));
      if (n <= 0) { el.innerHTML = ""; phase = 0; n = 0; r = (r + 1) % roles.length; delay = 250; }
    }
    setTimeout(tick, delay);
  })();
}

function initHud() {
  const clock = $("#hudClock"), log = $("#hudLog");
  const hhmmss = () => new Date().toLocaleTimeString("en-GB", { hour12: false });
  clock.textContent = hhmmss(); setInterval(() => { clock.textContent = hhmmss(); }, 1000);
  const LOGS = [
    ["ok", "fastapi orders-api p99 41ms · 18 pods"], ["info", "spark job silver_orders done 42s"], ["ai", "rag.query top_k=8 rerank ok 1.1s"],
    ["ok", "kafka consumer lag=0 partitions=64"], ["info", "argocd synced prod · 0 drift"], ["ai", "model v7.3 canary promoted 100%"],
    ["ok", "dbt run: 214 models passed"], ["info", "k8s hpa scaled api 12→18"], ["ok", "trivy scan: 0 critical vulns"], ["info", "terraform apply: 0 changes"]
  ];
  const SYM = { ok: "✔", info: "→", ai: "◆" };
  const lines = []; let li = 0;
  const push = () => {
    const [c, t] = LOGS[li++ % LOGS.length];
    lines.push(`<div class="${c}"><span class="t">${hhmmss()}</span>${SYM[c]} ${t}</div>`);
    if (lines.length > 6) lines.shift();
    log.innerHTML = lines.join("");
  };
  for (let i = 0; i < 5; i++) push();
  setInterval(push, 1700);

  // metrics + sparkline
  const mE = $("#mEvents"), mL = $("#mLat"), mF = $("#mF1"), c = $("#spark");
  let ev = 2.1, lat = 45, f1 = 0.942, g = fit(c);
  const series = []; let v = 0.5;
  for (let i = 0; i < 60; i++) { v = clamp(v + rand(-0.12, 0.12), 0.1, 0.95); series.push(v); }
  const st = watchVisible(c);
  addEventListener("resize", () => { g = fit(c); });
  function drawSpark() {
    const { ctx, w, h } = g; ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(120,160,255,.12)"; ctx.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach(f => { ctx.beginPath(); ctx.moveTo(0, h * f); ctx.lineTo(w, h * f); ctx.stroke(); });
    const P = series.map((s, i) => [i / (series.length - 1) * w, h - 6 - s * (h - 14)]);
    const path = () => {
      ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]);
      for (let i = 1; i < P.length; i++) { const mx = (P[i - 1][0] + P[i][0]) / 2, my = (P[i - 1][1] + P[i][1]) / 2; ctx.quadraticCurveTo(P[i - 1][0], P[i - 1][1], mx, my); }
      ctx.lineTo(P[P.length - 1][0], P[P.length - 1][1]);
    };
    path(); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
    const fg = ctx.createLinearGradient(0, 0, 0, h); fg.addColorStop(0, "rgba(0,240,255,.35)"); fg.addColorStop(1, "rgba(139,92,246,0)");
    ctx.fillStyle = fg; ctx.fill();
    path(); ctx.strokeStyle = "#00f0ff"; ctx.lineWidth = 2; ctx.shadowColor = "#00f0ff"; ctx.shadowBlur = 10; ctx.stroke(); ctx.shadowBlur = 0;
    const l = P[P.length - 1]; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(l[0] - 2, l[1], 3.2, 0, TAU); ctx.fill();
  }
  const tick = () => {
    ev = clamp(ev + rand(-0.09, 0.09), 1.7, 2.6); lat = clamp(lat + rand(-3, 3), 38, 61); f1 = clamp(f1 + rand(-0.003, 0.003), 0.93, 0.955);
    mE.textContent = ev.toFixed(2) + "M"; mL.innerHTML = Math.round(lat) + "<u>ms</u>"; mF.textContent = f1.toFixed(3);
    v = clamp(v + rand(-0.12, 0.12), 0.1, 0.95); series.push(v); series.shift();
    if (st.vis) drawSpark();
  };
  drawSpark(); setInterval(tick, 900);
}

/* ---------- marquee ---------- */
function initMarquee() {
  const names = ["Python", "Spark", "Kafka", "Airflow", "Databricks", "Snowflake", "FastAPI", "PyTorch", "LangChain", "Kubernetes", "Terraform", "AWS"];
  const html = names.map(n => `<span>${n}</span>`).join("");
  $("#marqueeTrack").innerHTML = html + html + html + html;
  const rb = ["Collaborations", "Consulting Services", "Innovation & Research", "Let's Connect for New Projects", "Open Source Contributions"].map(n => `<span>${n.replace(/&/g, "&amp;")}</span>`).join("");
  const rt = $("#ribbonTrack"); if (rt) rt.innerHTML = rb + rb + rb + rb;
}

/* ---------- radar ---------- */
function initRadar() {
  const c = $("#radar"); if (!c) return;
  const AX = [["Data Eng.", 95], ["Backend", 92], ["AI / ML", 88], ["DevOps", 87], ["Cloud", 89], ["System Design", 90], ["SQL", 96]];
  let g = fit(c), start = null; const st = watchVisible(c);
  onVisible(c, () => { start = performance.now(); }, 0.25);
  addEventListener("resize", () => { g = fit(c); });
  loopWhile(st, now => {
    const { ctx, w, h } = g; ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2 + 4, R = Math.min(w * 0.3, h * 0.36), n = AX.length;
    const ang = i => -Math.PI / 2 + i * TAU / n;
    ctx.lineWidth = 1; ctx.strokeStyle = "rgba(120,160,255,.16)";
    for (let k = 1; k <= 5; k++) { ctx.beginPath(); for (let i = 0; i < n; i++) { const r = R * k / 5; ctx[i ? "lineTo" : "moveTo"](cx + Math.cos(ang(i)) * r, cy + Math.sin(ang(i)) * r); } ctx.closePath(); ctx.stroke(); }
    for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang(i)) * R, cy + Math.sin(ang(i)) * R); ctx.stroke(); }
    const sw = (now / 1000 * 0.9) % TAU;
    if (ctx.createConicGradient) {
      const cg = ctx.createConicGradient(sw - 1.1, cx, cy);
      cg.addColorStop(0, "rgba(0,240,255,0)"); cg.addColorStop(1.1 / TAU, "rgba(0,240,255,.28)");
      cg.addColorStop(1.1 / TAU + 0.0005, "rgba(0,240,255,0)"); cg.addColorStop(1, "rgba(0,240,255,0)");
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
    }
    ctx.strokeStyle = "rgba(0,240,255,.7)"; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(sw) * R, cy + Math.sin(sw) * R); ctx.stroke();
    const prog = start ? easeOut(clamp((now - start) / 1700)) : 0;
    const V = AX.map((a, i) => [cx + Math.cos(ang(i)) * R * a[1] / 100 * prog, cy + Math.sin(ang(i)) * R * a[1] / 100 * prog]);
    const grd = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    grd.addColorStop(0, "rgba(0,240,255,.35)"); grd.addColorStop(1, "rgba(255,45,149,.35)");
    ctx.beginPath(); V.forEach((p, i) => ctx[i ? "lineTo" : "moveTo"](p[0], p[1])); ctx.closePath();
    ctx.fillStyle = grd; ctx.fill();
    const sg = ctx.createLinearGradient(cx - R, cy, cx + R, cy); sg.addColorStop(0, "#00f0ff"); sg.addColorStop(1, "#ff2d95");
    ctx.strokeStyle = sg; ctx.lineWidth = 2; ctx.shadowColor = "#00f0ff"; ctx.shadowBlur = 14; ctx.stroke(); ctx.shadowBlur = 0;
    AX.forEach((a, i) => {
      let d = (sw - ang(i)) % TAU; if (d < 0) d += TAU;
      const hit = d < 0.6 ? 1 - d / 0.6 : 0;
      ctx.fillStyle = hit > 0 ? "#fff" : "#00f0ff"; ctx.beginPath(); ctx.arc(V[i][0], V[i][1], 3 + hit * 3.5, 0, TAU); ctx.fill();
      const lx = cx + Math.cos(ang(i)) * (R + 18), ly = cy + Math.sin(ang(i)) * (R + 18), co = Math.cos(ang(i));
      ctx.textAlign = Math.abs(co) < 0.2 ? "center" : co > 0 ? "left" : "right";
      ctx.font = "500 12px 'Space Grotesk',sans-serif"; ctx.fillStyle = "#eaf0ff"; ctx.textBaseline = "middle";
      ctx.fillText(a[0], lx, ly - 7);
      ctx.font = "700 11px 'JetBrains Mono',monospace"; ctx.fillStyle = "#00f0ff"; ctx.fillText(Math.round(a[1] * prog) + "%", lx, ly + 8);
    });
  });
}

/* ---------- KPI sparklines ---------- */
function initKpis() {
  $$(".kspark").forEach(c => {
    let g = fit(c); const col = c.dataset.color, up = c.dataset.trend === "up";
    const N = 26, data = [];
    for (let i = 0; i < N; i++) { const base = up ? i / (N - 1) : 1 - i / (N - 1); data.push(clamp(base * 0.8 + 0.1 + rand(-0.09, 0.09), 0.05, 0.95)); }
    let start = null; const st = watchVisible(c);
    onVisible(c, () => { start = performance.now(); }, 0.3);
    addEventListener("resize", () => { g = fit(c); });
    let done = false;
    loopWhile(st, now => {
      if (done) return;
      const p = start ? clamp((now - start) / 1400) : 0, { ctx, w, h } = g;
      ctx.clearRect(0, 0, w, h);
      const cnt = Math.max(2, Math.floor(p * (N - 1)) + 1);
      const P = []; for (let i = 0; i < cnt; i++) P.push([i / (N - 1) * (w - 6) + 3, h - 6 - data[i] * (h - 12)]);
      if (p > 0) {
        ctx.beginPath(); P.forEach((q, i) => ctx[i ? "lineTo" : "moveTo"](q[0], q[1]));
        ctx.lineTo(P[P.length - 1][0], h); ctx.lineTo(P[0][0], h); ctx.closePath();
        const f = ctx.createLinearGradient(0, 0, 0, h); f.addColorStop(0, col + "66"); f.addColorStop(1, col + "00");
        ctx.fillStyle = f; ctx.fill();
        ctx.beginPath(); P.forEach((q, i) => ctx[i ? "lineTo" : "moveTo"](q[0], q[1]));
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.lineJoin = "round"; ctx.shadowColor = col; ctx.shadowBlur = 8; ctx.stroke(); ctx.shadowBlur = 0;
        const l = P[P.length - 1]; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(l[0], l[1], 3, 0, TAU); ctx.fill();
      }
      if (p >= 1) done = true;
    });
  });
}

/* ---------- heatmap ---------- */
function initHeat() {
  const el = $("#heat"), tip = $("#heatTip"); if (!el) return;
  let html = "";
  for (let col = 0; col < 52; col++) {
    for (let row = 0; row < 7; row++) {
      let dens = 0.25 + 0.6 * (col / 51);
      if (row === 0 || row === 6) dens *= 0.45;
      const v = Math.random() * dens + dens * 0.3;
      const l = v < 0.12 ? 0 : v < 0.3 ? 1 : v < 0.5 ? 2 : v < 0.7 ? 3 : 4;
      const n = l ? l * 3 + Math.floor(rand(0, 4)) : 0;
      html += `<i class="l${l}" data-n="${n}" style="transition-delay:${col * 14 + row * 20}ms"></i>`;
    }
  }
  el.innerHTML = html;
  onVisible(el, () => el.classList.add("in"), 0.2);
  el.addEventListener("pointerover", e => {
    const t = e.target; if (t.tagName !== "I") return;
    const r = t.getBoundingClientRect();
    tip.textContent = t.dataset.n + " contributions"; tip.style.left = r.left + r.width / 2 + "px"; tip.style.top = r.top + "px"; tip.style.opacity = 1;
  });
  el.addEventListener("pointerleave", () => { tip.style.opacity = 0; });
}

/* ---------- pipeline explorer ---------- */
function initPipeline() {
  const FLOWS = {
    data: [
      ["🗄️", "Sources", "Operational databases, SaaS APIs, event streams and files — captured through CDC and connectors with schema contracts from day one.", ["Postgres CDC", "Debezium", "REST APIs", "S3"], [["400+", "data sources"], ["CDC", "change capture"], ["100%", "schema-tracked"]]],
      ["⚡", "Ingest", "Fault-tolerant ingestion with Kafka, Flink and Python services: exactly-once delivery, backpressure, dead-letter queues and a schema registry.", ["Kafka", "Flink", "FastAPI", "Schema Registry"], [["2M/s", "events"], ["<1s", "latency"], ["0", "data loss"]]],
      ["🔧", "Transform", "Declarative transformations with Spark, dbt and Python, orchestrated by Airflow. Tested, versioned models with lineage and quality gates.", ["PySpark", "dbt", "Airflow", "Great Expectations"], [["20TB", "per day"], ["214", "dbt models"], ["99.8%", "tests pass"]]],
      ["🏔️", "Lakehouse", "Medallion architecture (bronze, silver, gold) on Delta Lake and Snowflake: ACID tables, time travel, governance and cost-aware partitioning.", ["Delta Lake", "Snowflake", "Unity Catalog", "Iceberg"], [["3PB", "managed"], ["6x", "faster queries"], ["-38%", "cost"]]],
      ["🧠", "ML / LLM", "Feature stores, model training and registry, plus RAG and agentic LLM workflows with vector search, evaluation harnesses and guardrails.", ["PyTorch", "MLflow", "LangChain", "pgvector"], [["30+", "models live"], ["92%", "RAG accuracy"], ["5min", "deploy"]]],
      ["🚀", "Serve", "Low-latency Python APIs on Kubernetes with auto-scaling, caching, tracing and SLO-driven alerting — intelligence delivered to users.", ["FastAPI", "gRPC", "Kubernetes", "Redis"], [["150k", "req/sec"], ["12ms", "p99 added"], ["99.99%", "uptime"]]]
    ],
    devops: [
      ["🌿", "Commit", "Trunk-based Git workflow with protected branches, conventional commits, pre-commit hooks and mandatory code review. Infrastructure lives in Git too.", ["Git", "GitHub", "pre-commit", "CODEOWNERS"], [["200+", "deploys / week"], ["100%", "IaC in Git"], ["PR", "review gates"]]],
      ["🔨", "Build", "Reproducible, cached container builds with Docker BuildKit, SBOM generation and versioned artifacts in a private registry.", ["Docker", "GitHub Actions", "Jenkins", "ECR"], [["2min", "avg build"], ["90%", "cache hits"], ["SBOM", "every image"]]],
      ["✅", "Test", "Unit, integration, contract and data-quality tests run in parallel on ephemeral environments before anything merges.", ["pytest", "Testcontainers", "Great Expectations", "k6"], [["85%+", "coverage"], ["4min", "full pipeline"], ["0", "flaky tests"]]],
      ["🛡️", "Scan", "Shift-left security: SAST, dependency and container scanning, secrets detection and policy-as-code gates.", ["SonarQube", "Trivy", "Snyk", "OPA"], [["0", "criticals shipped"], ["100%", "images scanned"], ["SLSA", "provenance"]]],
      ["🚢", "Deploy", "GitOps with ArgoCD and Helm — progressive canary / blue-green rollouts, automatic rollback and Terraform-managed infrastructure.", ["ArgoCD", "Helm", "Terraform", "Kubernetes"], [["5min", "deploy time"], ["canary", "rollouts"], ["<30s", "rollback"]]],
      ["📡", "Observe", "Metrics, logs and traces with SLO-based alerting, cost dashboards and automated runbooks to keep MTTR low.", ["Prometheus", "Grafana", "OpenTelemetry", "Loki"], [["99.99%", "uptime"], ["-70%", "MTTR"], ["SLO", "error budgets"]]]
    ]
  };
  const nodes = $("#nodes"), detail = $("#detail"), tabs = $$("#flowTabs .tab");
  let flow = "data", cur = 0, clicked = false;
  const st = watchVisible($("#pipeline"), 0.15);
  function renderNodes() {
    nodes.innerHTML = FLOWS[flow].map((n, i) =>
      (i ? '<div class="link" aria-hidden="true"><i></i></div>' : "") +
      `<button class="node" data-i="${i}" aria-label="${n[1]}"><span class="n">0${i + 1}</span><span class="ic">${n[0]}</span><span class="lb">${n[1]}</span></button>`).join("");
    $$(".node", nodes).forEach(b => b.addEventListener("click", () => { clicked = true; select(+b.dataset.i); }));
  }
  function select(i) {
    cur = i; const n = FLOWS[flow][i];
    $$(".node", nodes).forEach((b, k) => b.classList.toggle("active", k === i));
    detail.classList.remove("swap"); void detail.offsetWidth; detail.classList.add("swap");
    detail.innerHTML = `<div class="st mono">STAGE 0${i + 1}</div><h3>${n[1]}</h3><p>${n[2]}</p>` +
      `<div class="ptags mono">${n[3].map(t => `<span>${t}</span>`).join("")}</div>` +
      `<div class="dm">${n[4].map(m => `<div><b>${m[0].replace("<", "&lt;")}</b><span>${m[1]}</span></div>`).join("")}</div>`;
  }
  tabs.forEach(t => t.addEventListener("click", () => {
    tabs.forEach(x => x.classList.toggle("active", x === t));
    flow = t.dataset.flow; clicked = false; renderNodes(); select(0);
  }));
  renderNodes(); select(0);
  setInterval(() => { if (st.vis && !document.hidden && !clicked) select((cur + 1) % FLOWS[flow].length); }, 3200);
}

/* ---------- skills ---------- */
const SKILLS = [
  [["Apache Spark", 94, "PySpark · Structured Streaming"], ["Kafka", 92, "Streams · Connect · Flink"], ["Airflow", 93, "Orchestration · DAGs"], ["dbt", 90, "Analytics engineering"], ["Snowflake", 88, "Warehousing · tuning"], ["Databricks", 90, "Lakehouse · Delta"], ["SQL", 97, "Window fns · optimisation"], ["Data Quality", 87, "Great Expectations"]],
  [["Python", 96, "Async · typing · packaging"], ["FastAPI / Django", 93, "APIs · ORM · auth"], ["Microservices", 91, "Event-driven · CQRS · saga"], ["REST / gRPC", 93, "OpenAPI · protobuf · GraphQL"], ["PostgreSQL / Redis", 92, "Tuning · caching"], ["Kafka / RabbitMQ", 90, "Messaging patterns"], ["System Design", 90, "Scale · reliability"], ["Java", 68, "Working knowledge · Spring basics"]],
  [["LLMs & RAG", 93, "Retrieval · reranking · evals"], ["LangChain / Graph", 90, "Agents · tool use"], ["PyTorch", 87, "Training · fine-tuning"], ["Vector DBs", 89, "pgvector · Pinecone"], ["MLOps", 90, "MLflow · CI/CD · drift"], ["scikit-learn", 91, "Classical ML"], ["Prompt Eng.", 92, "Guardrails · evaluation"], ["Hugging Face", 86, "Transformers"]],
  [["Docker", 94, "Containers · BuildKit"], ["Kubernetes", 90, "Helm · HPA · operators"], ["Terraform", 87, "Infrastructure as code"], ["CI/CD", 93, "GitHub Actions · Jenkins"], ["GitOps", 86, "ArgoCD · Helm · Kustomize"], ["Observability", 88, "Prometheus · Grafana · OTel"], ["AWS", 90, "S3 · EMR · EKS · Lambda"], ["Azure / GCP", 82, "ADLS · AKS · BigQuery"]]
];
const SK_COLORS = ["#8b5cf6", "#00f0ff", "#ff2d95", "#b6ff3b"];
function initSkills() {
  const grid = $("#skillGrid"), tabs = $$("#skillTabs .tab");
  let pending = null, vis = false;
  function render(i) {
    grid.innerHTML = SKILLS[i].map((s, k) =>
      `<div class="skill" style="--sc:${SK_COLORS[i]};animation-delay:${k * 0.05}s"><div class="ring" style="--p:0" data-v="${s[1]}"><span><b data-n>0</b><small>%</small></span></div><h4>${s[0]}</h4><p>${s[2]}</p></div>`).join("");
    const run = () => requestAnimationFrame(() => requestAnimationFrame(() => {
      $$(".ring", grid).forEach(r => {
        const v = +r.dataset.v; r.style.setProperty("--p", v);
        const n = $("[data-n]", r), t0 = performance.now();
        (function step(now) { const p = clamp((now - t0) / 1400); n.textContent = Math.round(v * easeOut(p)); if (p < 1) requestAnimationFrame(step); })(t0);
      });
    }));
    if (vis || reduced) run(); else pending = run;
  }
  new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; if (vis && pending) { const f = pending; pending = null; f(); } }, { threshold: 0.2 }).observe(grid);
  tabs.forEach((t, i) => t.addEventListener("click", () => { tabs.forEach(x => x.classList.toggle("active", x === t)); vis = true; render(i); }));
  render(0);
  setTimeout(calcTops, 100);
}

/* ---------- 3D tech cloud ---------- */
function initCloud() {
  const c = $("#cloud"); if (!c) return;
  const COL = ["#00f0ff", "#8b5cf6", "#ff2d95", "#b6ff3b"];
  const WORDS = [
    [0, "Python FastAPI Django Flask gRPC REST GraphQL PostgreSQL Redis RabbitMQ Celery Microservices Java"],
    [1, "Kafka Spark Airflow dbt Snowflake Databricks Delta_Lake Flink Pandas SQL Elasticsearch BigQuery"],
    [2, "PyTorch LangChain RAG LLMs MLflow TensorFlow Hugging_Face Vector_DB Agents scikit-learn"],
    [3, "AWS Azure Docker Kubernetes Terraform Jenkins GitHub_Actions ArgoCD Helm Prometheus Grafana Linux"]
  ];
  const list = []; WORDS.forEach(([g, s]) => s.split(" ").forEach(w => list.push({ w: w.replace(/_/g, " "), g })));
  const n = list.length;
  list.forEach((p, i) => {
    const k = i + 0.5, phi = Math.acos(1 - 2 * k / n), th = Math.PI * (1 + Math.sqrt(5)) * k;
    p.x = Math.cos(th) * Math.sin(phi); p.y = Math.sin(th) * Math.sin(phi); p.z = Math.cos(phi);
  });
  let g = fit(c), vx = 0.0015, vy = 0.004, hover = false, drag = false, lx = 0, ly = 0, mx = 0, my = 0, dvx = 0, dvy = 0;
  const st = watchVisible(c);
  addEventListener("resize", () => { g = fit(c); });
  const pos = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r.width, r.height]; };
  c.addEventListener("pointerenter", () => { hover = true; });
  c.addEventListener("pointerleave", () => { hover = false; mx = my = -9999; });
  c.addEventListener("pointermove", e => {
    const [x, y, w, h] = pos(e); mx = x; my = y;
    if (drag) { dvy = clamp((e.clientX - lx) * 0.006, -0.12, 0.12); dvx = clamp(-(e.clientY - ly) * 0.006, -0.12, 0.12); lx = e.clientX; ly = e.clientY; }
  });
  c.addEventListener("pointerdown", e => { drag = true; lx = e.clientX; ly = e.clientY; c.setPointerCapture(e.pointerId); });
  const up = () => { drag = false; };
  c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
  loopWhile(st, () => {
    const { ctx, w, h } = g, cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.4;
    let tvx = 0.0015, tvy = 0.004;
    if (drag) { tvx = dvx; tvy = dvy; dvx *= 0.9; dvy *= 0.9; }
    else if (hover) { tvx = -((my - cy) / (h / 2)) * 0.03; tvy = ((mx - cx) / (w / 2)) * 0.03; }
    vx += (tvx - vx) * (drag ? 0.3 : 0.05); vy += (tvy - vy) * (drag ? 0.3 : 0.05);
    const cX = Math.cos(vx), sX = Math.sin(vx), cY = Math.cos(vy), sY = Math.sin(vy);
    list.forEach(p => {
      let y = p.y * cX - p.z * sX, z = p.y * sX + p.z * cX;
      const x = p.x * cY + z * sY; z = -p.x * sY + z * cY;
      p.x = x; p.y = y; p.z = z;
    });
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(0,240,255,.09)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.32, 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.32, R, 0, 0, TAU); ctx.stroke();
    const pr = list.map(p => { const s = 2.4 / (2.4 - p.z); return { p, sx: cx + p.x * R * s, sy: cy + p.y * R * s, d: (p.z + 1) / 2 }; });
    let hv = null, best = 38;
    if (hover || drag) pr.forEach(q => { const d = Math.hypot(q.sx - mx, q.sy - my); if (d < best && q.p.z > -0.3) { best = d; hv = q; } });
    pr.sort((a, b) => a.p.z - b.p.z);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    pr.forEach(q => {
      const isH = q === hv, col = COL[q.p.g];
      const size = 10.5 + q.d * 8 + (isH ? 5 : 0);
      ctx.font = `${isH ? 700 : 500} ${size}px "JetBrains Mono",monospace`;
      ctx.globalAlpha = isH ? 1 : 0.22 + q.d * 0.78;
      ctx.shadowColor = col; ctx.shadowBlur = isH ? 22 : q.d * 9; ctx.fillStyle = col;
      ctx.fillText(q.p.w, q.sx, q.sy);
    });
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  });
}

/* ---------- filters (projects + certs) ---------- */
function applyFilter(items, show) {
  let k = 0;
  items.forEach(el => {
    if (show(el)) { el.classList.remove("hide", "pop"); void el.offsetWidth; el.style.animationDelay = (k++ * 0.06) + "s"; el.classList.add("pop"); }
    else el.classList.add("hide");
  });
  setTimeout(calcTops, 700);
}
function initProjects() {
  const cards = $$("#projGrid .project");
  $$(".bars").forEach(b => {
    b.innerHTML = Array.from({ length: 16 }, () => `<i style="--h:${rand(20, 100)}%;--dl:${-rand(0, 2.4)}s"></i>`).join("");
  });
  cards.forEach(c => c.addEventListener("mouseenter", () => $$(".bars i", c).forEach(i => i.style.setProperty("--h", rand(20, 100) + "%"))));
  const tabs = $$("#projFilters .tab");
  tabs.forEach(t => t.addEventListener("click", () => {
    tabs.forEach(x => x.classList.toggle("active", x === t));
    const f = t.dataset.f; applyFilter(cards, el => f === "all" || el.dataset.cat === f);
  }));
}

/* ---------- certifications ---------- */
(function () {
  // ----- EDIT YOUR CERTIFICATIONS HERE -----
  // name   : certificate title
  // issuer : organisation that issued it
  // year   : year earned
  // cat    : data | cloud | ai | devops | backend   (drives the filter pills)
  // abbr   : 2–4 letters shown inside the round badge
  // color  : accent colour (hex)
  // id     : credential ID (optional, "" to hide)
  // link   : verification URL (optional, "" hides the "Verify credential" link)
  const CERTS = [
    { name: "Certified Data Engineer Professional", issuer: "Databricks", year: 2024, cat: "data", abbr: "DB", color: "#ff5a3c" },
    { name: "Generative AI with LLMs", issuer: "DeepLearning.AI · AWS", year: 2024, cat: "ai", abbr: "LLM", color: "#8b5cf6" },
    { name: "Certified Kubernetes Administrator (CKA)", issuer: "CNCF · Linux Foundation", year: 2023, cat: "devops", abbr: "K8s", color: "#3b82f6" },
    { name: "AWS Solutions Architect – Associate", issuer: "Amazon Web Services", year: 2022, cat: "cloud", abbr: "AWS", color: "#ffa51f" },
    { name: "Azure Data Engineer Associate (DP-203)", issuer: "Microsoft", year: 2022, cat: "cloud", abbr: "AZ", color: "#00b7ff" },
    { name: "Deep Learning Specialization", issuer: "DeepLearning.AI · Coursera", year: 2021, cat: "ai", abbr: "DL", color: "#ff2d95" },
    { name: "Apache Spark & Kafka Mastery", issuer: "Confluent · Databricks", year: 2020, cat: "data", abbr: "SPK", color: "#b6ff3b" },
    { name: "Oracle Certified Professional, Java SE", issuer: "Oracle", year: 2016, cat: "backend", abbr: "JAVA", color: "#f04b4b" }
  ];
  const LABEL = { data: "Data", cloud: "Cloud", ai: "AI / ML", devops: "DevOps", backend: "Backend" };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  window.__initCerts = function () {
    const grid = $("#certGrid"), fil = $("#certFilters"), count = $("#certCount");
    if (!grid) return;
    grid.innerHTML = CERTS.map(c => `
      <article class="cert spot tilt3 reveal" data-cat="${c.cat}" style="--a:${c.color}">
        <span class="sheen"></span>
        <div class="cert-top"><div class="badge">${esc(c.abbr)}</div><span class="yr mono">${c.year}</span></div>
        <h4>${esc(c.name)}</h4><div class="iss">${esc(c.issuer)}</div>
        <div class="meta mono">${c.id ? `<span>ID · ${esc(c.id)}</span>` : ""}<span>${LABEL[c.cat] || c.cat}</span></div>
        ${c.link ? `<a href="${esc(c.link)}" target="_blank" rel="noopener">Verify credential ↗</a>` : ""}
      </article>`).join("");
    const cards = $$(".cert", grid);
    const cats = ["all"].concat(CERTS.map(c => c.cat).filter((v, i, a) => a.indexOf(v) === i));
    fil.innerHTML = cats.map((k, i) => `<button class="tab${i ? "" : " active"}" data-f="${k}">${k === "all" ? "All" : LABEL[k] || k}</button>`).join("");
    const setCount = n => { count.textContent = String(n).padStart(2, "0"); };
    setCount(cards.length);
    $$(".tab", fil).forEach(t => t.addEventListener("click", () => {
      $$(".tab", fil).forEach(x => x.classList.toggle("active", x === t));
      const f = t.dataset.f;
      applyFilter(cards, el => f === "all" || el.dataset.cat === f);
      setCount(cards.filter(el => f === "all" || el.dataset.cat === f).length);
    }));
    if (canHover && !reduced) cards.forEach(el => {
      el.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width - 0.5) * 2, y = ((e.clientY - r.top) / r.height - 0.5) * 2;
        el.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateY(-4px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  };
})();

/* ---------- contact ---------- */
function initContact() {
  const f = $("#contactForm"), note = $("#formNote"), name = $("#cName"), email = $("#cEmail"), msg = $("#cMsg");
  const flag = (el, bad) => { el.classList.remove("err"); if (bad) { void el.offsetWidth; el.classList.add("err"); } };
  [name, email, msg].forEach(el => el.addEventListener("input", () => el.classList.remove("err")));
  f.addEventListener("submit", e => {
    e.preventDefault();
    const n = name.value.trim(), m = email.value.trim(), t = msg.value.trim();
    const bn = !n, be = !/^\S+@\S+\.\S+$/.test(m), bt = !t;
    flag(name, bn); flag(email, be); flag(msg, bt);
    if (bn || be || bt) { note.className = "form-note mono bad"; note.textContent = "> error: please fill in all fields correctly."; return; }
    note.className = "form-note mono good"; note.textContent = "> opening your mail client… (connect Formspree/EmailJS to send directly)";
    location.href = "mailto:pratap.sahu@example.com?subject=" + encodeURIComponent("Portfolio enquiry from " + n) +
      "&body=" + encodeURIComponent(t + "\n\n— " + n + " (" + m + ")");
  });
}

/* ================= WEBGL BACKGROUND ================= */
const SHAPE_LABELS = ["Neural Core", "DNA Helix · Data Strands", "Data Lattice · Pipelines", "Galaxy · Distributed Cluster", "Torus Knot · Algorithms", "Data Surface", "Neural Core"];

function genShapes(N) {
  const out = Array.from({ length: 6 }, () => new Float32Array(N * 3));
  const j = a => rand(-a, a);
  const sph = r => { const u = rand(-1, 1), t = rand(TAU), s = Math.sqrt(1 - u * u); return [s * Math.cos(t) * r, u * r, s * Math.sin(t) * r]; };
  const hubs = Array.from({ length: 650 }, () => sph(9));
  const set = (k, i, p) => { out[k][i * 3] = p[0]; out[k][i * 3 + 1] = p[1]; out[k][i * 3 + 2] = p[2]; };
  for (let i = 0; i < N; i++) {
    // 0 neural core
    let p;
    if (Math.random() < 0.38) { const h = hubs[(Math.random() * hubs.length) | 0]; p = [h[0] + j(0.38), h[1] + j(0.38), h[2] + j(0.38)]; }
    else { const r = (Math.random() < 0.16 ? rand(2.5, 7) : 9) * (1 + j(0.025)); p = sph(r); }
    set(0, i, p);
    // 1 DNA helix
    const q = Math.random(), tw = y => (y + 6.5) / 13 * 5 * Math.PI;
    if (q < 0.8) { const y = rand(-6.5, 6.5), a = tw(y) + (q < 0.4 ? 0 : Math.PI); p = [Math.cos(a) * 4.6 + j(0.12), y, Math.sin(a) * 4.6 + j(0.12)]; }
    else { const y = Math.round(Math.random() * 22) / 22 * 13 - 6.5, a = tw(y), s = rand(-1, 1); p = [Math.cos(a) * 4.6 * s, y, Math.sin(a) * 4.6 * s]; }
    set(1, i, p);
    // 2 lattice
    set(2, i, [((Math.random() * 9) | 0) * 2.2 - 8.8 + j(0.14), ((Math.random() * 9) | 0) * 2.2 - 8.8 + j(0.14), ((Math.random() * 9) | 0) * 2.2 - 8.8 + j(0.14)]);
    // 3 galaxy
    const arm = (Math.random() * 3) | 0, r = Math.pow(Math.random(), 0.6) * 14 + 0.5, a = arm * TAU / 3 + r * 0.55 + j(0.35);
    set(3, i, [Math.cos(a) * r + j(0.3), j(0.9) * (1 - r / 18), Math.sin(a) * r + j(0.3)]);
    // 4 torus knot (2,3)
    const t = rand(TAU), rr0 = Math.cos(3 * t) + 2, tr = Math.sqrt(Math.random()) * 0.95, ts = sph(tr);
    set(4, i, [rr0 * Math.cos(2 * t) * 3.6 + ts[0], rr0 * Math.sin(2 * t) * 3.6 + ts[1], Math.sin(3 * t) * 3.6 * 1.3 + ts[2]]);
    // 5 data surface
    const x = rand(-15, 15), z = rand(-12, 12);
    set(5, i, [x, Math.sin(0.45 * x) * Math.cos(0.45 * z) * 2.8 + Math.sin(0.15 * x + 0.2 * z) * 1.5 - 1 + j(0.08), z]);
  }
  return out;
}

const NEBULA_FS = `
precision highp float;
uniform float uTime,uScroll;uniform vec2 uRes,uMouse;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*vnoise(p);p=p*2.02+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;
 vec2 p=vec2((uv.x-.5)*asp+uMouse.x*.03,uv.y);
 float hz=.34;
 vec3 cy=vec3(0.,.9,1.),vi=vec3(.55,.3,1.),mg=vec3(1.,.18,.6);
 vec3 col=mix(vec3(.006,.008,.026),vec3(.06,.025,.14),smoothstep(1.,hz,uv.y));
 vec2 sg=floor(uv*vec2(asp,1.)*150.);float sh=hash(sg);
 float star=step(.9968,sh)*(.5+.5*sin(uTime*2.+sh*60.));
 col+=vec3(.75,.88,1.)*star*smoothstep(hz+.04,.7,uv.y)*.85;
 for(int i=0;i<3;i++){
  float fi=float(i);float x=p.x*1.6+fi*1.7;
  float c=.64+.07*fi+.06*sin(x*1.3+uTime*.22+fi*2.)+.04*sin(x*3.1-uTime*.31)+uMouse.y*-.02;
  float streak=fbm(vec2(p.x*7.+fi*3.,uTime*.12+fi));
  float d=uv.y-c;
  float band=exp(-d*d*(70.-fi*12.))*(.4+.9*streak);
  vec3 ac=i==0?cy:(i==1?vi:mg);
  col+=ac*band*.17;
 }
 float sd=length(vec2(p.x,uv.y-(hz+.03)));
 float sun=smoothstep(.17,.165,sd);
 float k=clamp((hz+.12-uv.y)/.12,0.,1.);
 sun*=mix(1.,step(k*.7,fract(uv.y*60.)),step(uv.y,hz+.12));
 vec3 sc=mix(mg,vec3(1.,.62,.25),clamp((uv.y-hz)/.2,0.,1.));
 col=mix(col,sc*.9,sun*.45*step(hz,uv.y));
 col+=mg*exp(-sd*7.)*.09;
 col+=vec3(.45,.15,.95)*exp(-abs(uv.y-hz)*30.)*.35;
 if(uv.y<hz){
  col=mix(col,vec3(.012,.008,.045),smoothstep(hz,hz-.012,uv.y)*.9);
  float z=1./(hz-uv.y+.0001);
  float gx=p.x*z*.9,gy=z*.55-uTime*.5-uScroll*7.;
  float dx=min(fract(gx),1.-fract(gx)),dy=min(fract(gy),1.-fract(gy));
  float w=.018+.0032*z;
  float ln=1.-smoothstep(0.,w,min(dx,dy));
  float fade=exp(-z*.085);
  vec3 gc=mix(cy,mg,smoothstep(-.7,.7,p.x));
  col+=gc*ln*fade*.42;
  col+=gc*(1.-smoothstep(0.,w*3.,min(dx,dy)))*fade*.06;
 }
 col*=1.-.5*length(uv-.5);
 gl_FragColor=vec4(col*.8,1.);
}`;
const PART_VS = `
attribute vec3 p1,p2,p3,p4,p5;attribute float aSize;attribute vec4 aR;
uniform float uMorph,uTime,uPx,uClickT,uBeat;uniform vec3 uMouse,uClickPos;
varying vec3 vColor;varying float vAlpha;
vec3 pick(float i){
 if(i<.5)return position; if(i<1.5)return p1; if(i<2.5)return p2; if(i<3.5)return p3; if(i<4.5)return p4; if(i<5.5)return p5; return position;}
void main(){
 float f=floor(uMorph);float t=smoothstep(0.,1.,uMorph-f);
 vec3 p=mix(pick(f),pick(f+1.),t);
 float burst=sin(3.14159265*t);
 p+=(aR.xyz-.5)*burst*16.;
 float a=burst*(aR.w-.5)*3.;float ca=cos(a),sa=sin(a);
 p.xz=vec2(ca*p.x-sa*p.z,sa*p.x+ca*p.z);
 p+=.22*vec3(sin(uTime*.8+aR.x*20.),cos(uTime*.7+aR.y*20.),sin(uTime*.9+aR.z*20.));
 vec4 wp=modelMatrix*vec4(p,1.);
 vec3 d=wp.xyz-uMouse;float dist=length(d);
 wp.xyz+=normalize(d+vec3(1e-4))*smoothstep(5.5,0.,dist)*2.6;
 vec3 cd=wp.xyz-uClickPos;float dd=length(cd);float rr=uClickT*16.;
 wp.xyz+=normalize(cd+vec3(1e-4))*exp(-(dd-rr)*(dd-rr)*.25)*3.*exp(-uClickT*1.1);
 vec4 mv=viewMatrix*wp;
 gl_Position=projectionMatrix*mv;
 gl_PointSize=aSize*uPx*(72./-mv.z)*(.8+.35*sin(uTime*2.+aR.w*40.))*(1.+uBeat*.8);
 float c=aR.w;
 vec3 cy=vec3(0.,.94,1.),vi=vec3(.55,.36,.96),mg=vec3(1.,.18,.58);
 vec3 col=c<.5?mix(cy,vi,c*2.):mix(vi,mg,(c-.5)*2.);
 vColor=mix(col,vec3(1.),burst*.3);
 vAlpha=(.45+.55*smoothstep(-12.,10.,p.y))*(1.-burst*.45);
}`;
const PART_FS = `
precision highp float;uniform float uOpacity;varying vec3 vColor;varying float vAlpha;
void main(){float d=length(gl_PointCoord-.5);float a=pow(smoothstep(.5,0.,d),1.7);
 gl_FragColor=vec4(vColor,a*vAlpha*uOpacity);}`;

function initGL() {
  try {
    if (typeof THREE === "undefined") return false;
    const canvas = $("#gl"), mobile = innerWidth < 760;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
    if (!renderer.getContext()) return false;
    let pr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75);
    renderer.setPixelRatio(pr); renderer.setClearColor(0x03050b, 1); renderer.setSize(innerWidth, innerHeight, false);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 400);
    camera.position.z = mobile ? 38 : 30;

    // nebula
    const nebU = { uTime: { value: 0 }, uRes: { value: new THREE.Vector2(innerWidth * pr, innerHeight * pr) }, uMouse: { value: new THREE.Vector2() }, uScroll: { value: 0 } };
    const neb = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: nebU, vertexShader: "void main(){gl_Position=vec4(position.xy,1.,1.);}", fragmentShader: NEBULA_FS, depthTest: false, depthWrite: false
    }));
    neb.frustumCulled = false; neb.renderOrder = -10; scene.add(neb);

    // particles
    const N = mobile ? 22000 : 52000, shapes = genShapes(N);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(shapes[0], 3));
    for (let k = 1; k < 6; k++) geo.setAttribute("p" + k, new THREE.BufferAttribute(shapes[k], 3));
    const sz = new Float32Array(N), rr = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { sz[i] = rand(0.9, 3.1) * (Math.random() < 0.04 ? 1.9 : 1); for (let k = 0; k < 4; k++) rr[i * 4 + k] = Math.random(); }
    geo.setAttribute("aSize", new THREE.BufferAttribute(sz, 1)); geo.setAttribute("aR", new THREE.BufferAttribute(rr, 4));
    const U = {
      uMorph: { value: 0 }, uTime: { value: 0 }, uPx: { value: pr }, uClickT: { value: 100 }, uBeat: { value: 0 },
      uMouse: { value: new THREE.Vector3(999, 999, 0) }, uClickPos: { value: new THREE.Vector3() }, uOpacity: { value: 1 }
    };
    const pts = new THREE.Points(geo, new THREE.ShaderMaterial({
      uniforms: U, vertexShader: PART_VS, fragmentShader: PART_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    pts.frustumCulled = false; scene.add(pts);

    // post-processing
    let composer = null, bloom = null, abPass = null;
    if (THREE.EffectComposer && THREE.RenderPass && THREE.UnrealBloomPass && THREE.ShaderPass) {
      try {
        composer = new THREE.EffectComposer(renderer);
        composer.setSize(innerWidth, innerHeight);
        composer.addPass(new THREE.RenderPass(scene, camera));
        bloom = new THREE.UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), mobile ? 0.7 : 0.9, 0.55, 0.3);
        composer.addPass(bloom);
        abPass = new THREE.ShaderPass({
          uniforms: { tDiffuse: { value: null }, uAb: { value: 0.0014 }, uTime: { value: 0 } },
          vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
          fragmentShader: `uniform sampler2D tDiffuse;uniform float uAb,uTime;varying vec2 vUv;
            float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
            void main(){vec2 c=vUv-.5;float d=length(c);vec2 o=c*d*uAb*14.;
             float r=texture2D(tDiffuse,vUv+o).r,g=texture2D(tDiffuse,vUv).g,b=texture2D(tDiffuse,vUv-o).b;
             vec3 col=vec3(r,g,b);col+=(h(vUv*(1.+fract(uTime)))-.5)*.06;
             gl_FragColor=vec4(col,1.);}`
        });
        composer.addPass(abPass);
      } catch (e) { composer = null; bloom = null; abPass = null; }
    }

    // state
    const mw = new THREE.Vector3(), tmp = new THREE.Vector3(), cam = { x: 0, y: 0 };
    let morph = 0, heroF = 1, lastY = scrollY, vel = 0, clock = performance.now(), t = 0, frames = [], born = clock, degraded = false;
    const label = $("#shapeLabel");

    const setSize = () => {
      const w = innerWidth, h = innerHeight;
      renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      nebU.uRes.value.set(w * pr, h * pr); U.uPx.value = pr;
      if (composer) composer.setSize(w, h);
    };
    addEventListener("resize", setSize);

    function mouseWorld() {
      camera.updateMatrixWorld();
      tmp.set(mouse.nx, -mouse.ny, 0.5).unproject(camera).sub(camera.position).normalize();
      const k = -camera.position.z / tmp.z;
      return mw.copy(camera.position).addScaledVector(tmp, k);
    }
    addEventListener("pointerdown", () => { U.uClickPos.value.copy(mouseWorld()); U.uClickT.value = 0; });

    function degrade() {
      if (degraded) return; degraded = true; pr = 1; composer = null; setSize();
    }

    function frame(now) {
      const raw = (now - clock) / 1000; clock = now;
      const dt = Math.min(0.05, raw); t += dt;
      // adaptive quality
      if (!degraded && now - born > 1500) { frames.push(raw * 1000); if (frames.length >= 60) { const avg = frames.reduce((a, b) => a + b, 0) / frames.length; frames = []; if (avg > 45) degrade(); else born = Infinity; } }
      // scroll velocity
      const y = scrollY; vel += (Math.abs(y - lastY) / Math.max(dt, 0.001) - vel) * 0.1; lastY = y;
      // morph target = current page (each page owns one particle shape)
      let target;
      if (pageIndex === 0) { const ab = $("#about"), at = ab ? ab.getBoundingClientRect().top + y : 1e9; target = (y + innerHeight * 0.55 > at) ? 1 : 0; }
      else target = pageIndex + 1;
      morph += (target - morph) * 0.055;
      const frac = morph - Math.floor(morph), burst = Math.sin(Math.PI * frac);
      // hero choreography
      heroF += ((pageIndex === 0 ? 1 - Math.min(1, y / innerHeight) : 0) - heroF) * 0.06;
      const m = innerWidth < 760, desk = innerWidth > 980;
      if (desk) pts.position.set(9.5 * heroF, 0, 0); else pts.position.set(0, m ? 6.5 * heroF : 5 * heroF, 0);
      const sc = (m ? 0.8 : 1) * (1 + 0.2 * (1 - heroF)); pts.scale.setScalar(sc);
      pts.rotation.y += dt * 0.1;
      pts.rotation.x += ((mouse.ny * 0.25 + y * 0.0003) - pts.rotation.x) * 0.05;
      U.uOpacity.value = (0.1 + 0.9 * Math.max(heroF, burst * 0.5)) * (m ? 0.5 : 1);
      cam.x += (mouse.nx * 1.6 - cam.x) * 0.05; cam.y += (-mouse.ny * 1.1 - cam.y) * 0.05;
      camera.position.x = cam.x; camera.position.y = cam.y; camera.lookAt(0, 0, 0);
      // uniforms
      U.uMorph.value = morph; U.uTime.value = t; U.uClickT.value = Math.min(100, U.uClickT.value + dt);
      U.uMouse.value.copy(mouseWorld());
      nebU.uTime.value = t; nebU.uMouse.value.set(mouse.nx, -mouse.ny); nebU.uScroll.value = y / Math.max(1, document.documentElement.scrollHeight);
      U.uBeat.value = Music.level;
      pts.scale.multiplyScalar(1 + Music.level * 0.06);
      if (bloom) bloom.strength = ((m ? 0.7 : 0.9) + Math.min(vel * 0.0002, 0.35) + Music.level * 0.45) * (1 - burst * 0.25);
      if (abPass) { abPass.uniforms.uAb.value = 0.0014 + Math.min(vel * 0.0000045, 0.008); abPass.uniforms.uTime.value = t; }
      // label
      const near = Math.round(morph), show = Math.abs(morph - near) < 0.12 && !(near === 0 && y < 200);
      label.textContent = SHAPE_LABELS[near] || ""; label.classList.toggle("show", show);
      if (composer) composer.render(); else renderer.render(scene, camera);
    }

    if (reduced) { calcTops(); frame(performance.now()); return true; }
    let running = true;
    (function loop(now) { if (!running) return; requestAnimationFrame(loop); frame(now); })(performance.now());
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) running = false;
      else if (!running) { running = true; clock = performance.now(); (function loop(now) { if (!running) return; requestAnimationFrame(loop); frame(now); })(clock); }
    });
    return true;
  } catch (err) {
    console.warn("WebGL init failed, using 2D fallback:", err);
    return false;
  }
}

function initFallback() {
  document.body.classList.add("no-gl");
  const c = $("#bg-canvas"), ctx = c.getContext("2d"); let W, H, dots = [];
  const size = () => {
    const dpr = dprCap(); W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(120, Math.floor(W * H / 13000));
    dots = Array.from({ length: n }, () => ({ x: rand(W), y: rand(H), vx: rand(-0.3, 0.3), vy: rand(-0.3, 0.3) }));
  };
  size(); addEventListener("resize", size);
  (function draw() {
    requestAnimationFrame(draw);
    if (document.hidden) return;
    ctx.clearRect(0, 0, W, H);
    dots.forEach(d => { d.x += d.vx; d.y += d.vy; if (d.x < 0 || d.x > W) d.vx *= -1; if (d.y < 0 || d.y > H) d.vy *= -1; });
    for (let i = 0; i < dots.length; i++) {
      const a = dots[i];
      ctx.fillStyle = "rgba(0,240,255,.8)"; ctx.beginPath(); ctx.arc(a.x, a.y, 1.5, 0, TAU); ctx.fill();
      for (let j = i + 1; j < dots.length; j++) {
        const b = dots[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 150) { ctx.strokeStyle = `rgba(139,92,246,${(1 - d / 150) * 0.4})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (dm < 190) { ctx.strokeStyle = `rgba(0,240,255,${(1 - dm / 190) * 0.55})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
    }
  })();
}

/* ================= MUSIC (generated with Web Audio — no file needed) ================= */
// Optional: put your own track at assets/music.mp3 and set MUSIC_FILE = "assets/music.mp3"
const MUSIC_FILE = "";
const Music = (function () {
  const BPM = 94, S = 60 / BPM / 4;
  const PROG = [[45, 57, 60, 64], [41, 53, 57, 60], [48, 55, 60, 64], [43, 55, 59, 62], [45, 57, 60, 64], [38, 50, 53, 57], [41, 53, 57, 60], [40, 52, 56, 59]]; // Am F C G | Am Dm F E
  // lead melody per bar: [step, midi note, length in steps]
  const MEL = [
    [[0, 76, 3], [4, 72, 2], [6, 74, 2], [8, 76, 4], [12, 79, 3]], [[0, 77, 3], [4, 76, 2], [6, 72, 2], [8, 74, 4], [12, 72, 3]],
    [[0, 72, 2], [2, 76, 2], [4, 79, 4], [10, 76, 2], [12, 74, 3]], [[0, 74, 3], [4, 71, 2], [6, 74, 2], [8, 79, 6]],
    [[0, 81, 4], [6, 79, 2], [8, 76, 4], [12, 72, 3]], [[0, 77, 3], [4, 74, 2], [6, 77, 2], [8, 81, 4], [12, 77, 3]],
    [[0, 77, 2], [2, 81, 2], [4, 84, 4], [10, 81, 2], [12, 77, 3]], [[0, 80, 4], [6, 76, 2], [8, 83, 3], [12, 80, 2], [14, 76, 2]]
  ];
  const ARP = [0, 1, 2, 3, 2, 1, 3, 2];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  let ctx, master, bus, rev, dly, analyser, data, noise, timer = null, step = 0, nextT = 0, on = false, el = null;
  const api = { level: 0, get on() { return on; } };

  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    analyser = ctx.createAnalyser(); analyser.fftSize = 128; analyser.smoothingTimeConstant = 0.75;
    data = new Uint8Array(analyser.frequencyBinCount);
    master.connect(comp); comp.connect(analyser); analyser.connect(ctx.destination);
    bus = ctx.createGain(); bus.gain.value = 0.9; bus.connect(master);
    // reverb: generated impulse
    const len = ctx.sampleRate * 2.6, imp = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4); }
    rev = ctx.createConvolver(); rev.buffer = imp;
    const rg = ctx.createGain(); rg.gain.value = 0.55; rev.connect(rg); rg.connect(master);
    dly = ctx.createDelay(1); dly.delayTime.value = S * 3; const fb = ctx.createGain(); fb.gain.value = 0.38;
    dly.connect(fb); fb.connect(dly); dly.connect(master);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  }
  function voice(type, f, t, dur, vol, cut, att, sendRev, sendDly, detune) {
    const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = type; o.frequency.value = f; if (detune) o.detune.value = detune;
    fl.type = "lowpass"; fl.frequency.value = cut;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(fl); fl.connect(g); g.connect(bus);
    if (sendRev) g.connect(rev); if (sendDly) g.connect(dly);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function kick(t) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(0.95, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.4);
    bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(0.5, t); bus.gain.linearRampToValueAtTime(0.9, t + 0.24); // sidechain pump
  }
  function hit(t, hp, vol, dur, toRev) {
    const s = ctx.createBufferSource(); s.buffer = noise;
    const f = ctx.createBiquadFilter(); f.type = hp > 3000 ? "highpass" : "bandpass"; f.frequency.value = hp;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(bus); if (toRev) g.connect(rev);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  function riser(t) {
    const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 2; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(7000, t + S * 16);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.1, t + S * 15.5); g.gain.linearRampToValueAtTime(0, t + S * 16);
    s.connect(f); f.connect(g); g.connect(bus); g.connect(rev); s.start(t); s.stop(t + S * 16 + 0.05);
  }
  function play(st, t) {
    const bar = Math.floor(st / 16), s = st % 16, cyc = bar % 8, ch = PROG[cyc];
    const full = bar >= 1;
    if (s === 0) [1, 2, 3].forEach(i => { voice("sawtooth", hz(ch[i]), t, S * 16, 0.04, 950, 1.1, true, false, -9); voice("sawtooth", hz(ch[i]), t, S * 16, 0.04, 950, 1.1, true, false, 9); });
    // rolling bass
    const bn = { 0: 0, 3: 0, 6: 7, 8: 0, 10: 0, 12: 7, 14: 12 }[s];
    if (bn !== undefined) voice("sawtooth", hz(ch[0] - 12 + bn), t, S * 2.4, 0.15, 420, 0.01, false, false, 0);
    // drums
    if (full) {
      if (s % 4 === 0) kick(t);
      if (s === 4 || s === 12) hit(t, 1700, 0.14, 0.24, true);
      if (s % 2 === 1) hit(t, 8000, 0.045, 0.04, false);
      if (s % 4 === 2) hit(t, 7000, 0.05, 0.16, false);
      if (cyc === 7 && s >= 13) hit(t, 2200, 0.09, 0.12, true); // fill
    } else if (s % 4 === 0) kick(t);
    // arp
    const ai = ARP[s % 8], oct = (s >= 8 ? 12 : 0) + 12;
    voice("triangle", hz(ch[ai] + oct), t, S * 1.8, (s % 4 === 0 ? 0.06 : 0.035), 2600, 0.005, true, true, 0);
    // lead melody
    if (bar >= 2) MEL[cyc].forEach(n => {
      if (n[0] !== s) return;
      const d = S * n[2] * 1.05;
      voice("sawtooth", hz(n[1]), t, d, 0.034, 3400, 0.02, true, true, -7);
      voice("square", hz(n[1]), t, d, 0.022, 2600, 0.02, true, true, 7);
    });
    if (cyc === 7 && s === 0) riser(t);
  }
  function sched() { while (nextT < ctx.currentTime + 0.15) { play(step++, nextT); nextT += S; } }

  api.start = function () {
    try {
      if (MUSIC_FILE) {
        if (!el) { el = new Audio(MUSIC_FILE); el.loop = true; el.volume = 0.6; }
        el.play().catch(() => {});
      } else {
        if (!ctx) build();
        ctx.resume();
        const now = ctx.currentTime; master.gain.cancelScheduledValues(now); master.gain.setTargetAtTime(0.5, now, 0.7);
        if (!timer) { nextT = ctx.currentTime + 0.06; timer = setInterval(sched, 30); }
      }
      on = true; ui();
    } catch (e) { console.warn("Audio unavailable:", e); }
  };
  api.stop = function () {
    on = false; ui();
    if (el) { el.pause(); return; }
    if (!ctx) return;
    master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
    setTimeout(() => { if (!on && timer) { clearInterval(timer); timer = null; ctx.suspend(); } }, 900);
  };
  let pending = false;
  const gestures = ["pointerdown", "keydown", "touchstart"];
  const unlock = e => { if (e.target && e.target.closest && e.target.closest("#music")) return; clearPending(); api.start(); };
  function clearPending() { pending = false; gestures.forEach(g => removeEventListener(g, unlock)); const m = $("#music"); if (m) m.classList.remove("hint"); }
  // try to play the moment the site opens; browsers may block it until the first click/tap/key
  api.auto = function () {
    try {
      if (MUSIC_FILE) { if (!el) { el = new Audio(MUSIC_FILE); el.loop = true; el.volume = 0.6; } el.play().then(() => { on = true; ui(); }, () => waitGesture()); return; }
      if (!ctx) build();
      if (ctx.state === "running") api.start(); else waitGesture();
    } catch (e) { waitGesture(); }
  };
  function waitGesture() { pending = true; gestures.forEach(g => addEventListener(g, unlock, { passive: true })); $("#music").classList.add("hint"); ui(); }
  api.toggle = () => { if (pending) clearPending(); on ? api.stop() : api.start(); };

  function ui() {
    const box = $("#music"); if (!box) return;
    box.classList.toggle("on", on); $("#musicBtn").setAttribute("aria-pressed", on);
    $("#musicIc").textContent = on ? "❚❚" : "▶";
    $("#musicLabel").textContent = on ? "Neon Deploy · playing" : (pending ? "Neon Deploy · tap anywhere for sound" : "Neon Deploy · off");
  }
  api.init = function () {
    ui();
    $("#musicBtn").addEventListener("click", api.toggle);
    const c = $("#viz"), g = c.getContext("2d"), B = 14, hs = new Array(B).fill(2);
    (function draw(now) {
      requestAnimationFrame(draw);
      if (document.hidden) return;
      let bass = 0;
      if (on && analyser && !el) { analyser.getByteFrequencyData(data); bass = (data[0] + data[1] + data[2] + data[3] + data[4]) / 5 / 255; }
      else if (on && el) bass = 0.4 + 0.3 * Math.abs(Math.sin(now / 260));
      api.level = Math.max(api.level * 0.88, bass * bass * 1.3); if (api.level < 0.002) api.level = 0;
      document.documentElement.style.setProperty("--beat", api.level.toFixed(3));
      const w = c.width, h = c.height; g.clearRect(0, 0, w, h);
      const grad = g.createLinearGradient(0, h, 0, 0); grad.addColorStop(0, "#00f0ff"); grad.addColorStop(1, "#ff2d95"); g.fillStyle = grad;
      for (let i = 0; i < B; i++) {
        let v = 0;
        if (on) v = (analyser && !el) ? data[Math.min(data.length - 1, 1 + i * 2)] / 255 : 0.3 + 0.5 * Math.abs(Math.sin(now / 200 + i));
        hs[i] += (Math.max(2, v * h) - hs[i]) * 0.35;
        g.fillRect(i * (w / B) + 1, h - hs[i], w / B - 3, hs[i]);
      }
    })(performance.now());
  };
  return api;
})();

/* ---------- code rain ---------- */
function initRain() {
  if (reduced) return;
  const c = $("#rain"), ctx = c.getContext("2d"), CH = "01{}<>/;=()[]$#&|pyspark kafka k8s".replace(/ /g, "");
  let W, H, cols, drops, fs = 15, last = 0, col = "#00f0ff";
  const size = () => { const dpr = 1; W = c.width = innerWidth; H = c.height = innerHeight; cols = Math.floor(W / fs); drops = Array.from({ length: cols }, () => rand(-40, 0)); };
  size(); addEventListener("resize", size);
  setInterval(() => { col = getComputedStyle(document.documentElement).getPropertyValue("--c1").trim() || "#00f0ff"; }, 1500);
  (function draw(now) {
    requestAnimationFrame(draw);
    if (document.hidden || now - last < 55) return; last = now;
    ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "rgba(0,0,0,.14)"; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "source-over"; ctx.font = fs + "px 'JetBrains Mono',monospace";
    for (let i = 0; i < cols; i++) {
      if (Math.random() > 0.35 + Music.level * 0.5) { drops[i] += 0.5; continue; }
      const y = drops[i] * fs;
      ctx.fillStyle = "#fff"; ctx.globalAlpha = 0.9; ctx.fillText(CH[(Math.random() * CH.length) | 0], i * fs, y);
      ctx.fillStyle = col; ctx.globalAlpha = 0.55; ctx.fillText(CH[(Math.random() * CH.length) | 0], i * fs, y - fs);
      ctx.globalAlpha = 1;
      if (y > H && Math.random() > 0.975) drops[i] = rand(-20, 0); else drops[i]++;
    }
  })(0);
}

/* ---------- interactive terminal ---------- */
function initTerminal() {
  const out = $("#termOut"), inp = $("#termIn"), box = $("#term"); if (!out) return;
  const esc = s => String(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const print = (h, cls) => { const d = document.createElement("div"); d.className = "tm-line " + (cls || ""); d.innerHTML = h; out.appendChild(d); out.scrollTop = out.scrollHeight; };
  const THEMES = { cyan: ["#00f0ff", "#8b5cf6", "#ff2d95"], matrix: ["#39ff14", "#00b36b", "#b6ff3b"], sunset: ["#ffb020", "#ff2d95", "#8b5cf6"], ice: ["#7dd3fc", "#a78bfa", "#f0abfc"] };
  const FILES_T = { "about.txt": "Pratap Sahu — Data, Backend, AI & DevOps engineer. " + YRS + " years. Petabytes, p99s and pipelines.", "skills.json": '{ "data": ["Spark","Kafka","Airflow","dbt"], "backend": ["Python","FastAPI"], "ai": ["LLMs","RAG","PyTorch"], "devops": ["K8s","Terraform","ArgoCD"] }', "contact.txt": "pratap.sahu@example.com  (edit me)" };
  const CMD = {
    help: () => print("Commands: <b>whoami</b> · <b>about</b> · <b>skills</b> · <b>projects</b> · <b>experience</b> · <b>contact</b> · <b>neofetch</b>\n          <b>ls</b> · <b>cat &lt;file&gt;</b> · <b>music on|off</b> · <b>theme &lt;cyan|matrix|sunset|ice&gt;</b> · <b>clear</b> · <b>sudo hire-me</b>"),
    whoami: () => print("pratap — data, backend, AI & devops engineer"),
    about: () => print(YRS + " years building petabyte-scale data platforms, Python backends,\nLLM / RAG systems and the K8s + CI/CD that ships them."),
    skills: () => print('<span class="v">data</span>    Spark · Kafka · Airflow · dbt · Snowflake · Databricks\n<span class="a">backend</span> Python · FastAPI · gRPC · PostgreSQL · Redis\n<span class="p">ai/ml</span>   LLMs · RAG · LangChain · PyTorch · MLflow\n<span class="a">devops</span>  Kubernetes · Terraform · ArgoCD · AWS · Observability'),
    projects: () => print("01 StreamForge   real-time data platform   2M events/s\n02 Atlas         API gateway               150k req/s\n03 Cortex        enterprise RAG            92% accuracy\n04 Forge         GitOps delivery           5 min deploys\n05 Lakehouse     1.5PB migration           -38% cost\n06 OrderFlow     event-driven services     5M orders/day"),
    experience: () => print("2023–now  Lead Data & AI Engineer\n2020–23   Senior Data Engineer\n2017–20   Backend Engineer (Python)\n2015–17   Software Engineer"),
    contact: () => print('mail  <span class="a">pratap.sahu@example.com</span>\nphone +91 XXXXX XXXXX\n(scroll down for the contact form)'),
    ls: () => print(Object.keys(FILES_T).join("   ")),
    cat: a => FILES_T[a[0]] ? print(esc(FILES_T[a[0]])) : print("cat: " + esc(a[0] || "") + ": No such file", "err"),
    clear: () => { out.innerHTML = ""; },
    music: a => { if (a[0] === "off") { Music.stop(); print("♪ music stopped", "dim"); } else if (a[0] === "on") { Music.start(); print("♪ now playing: Neon Deploy", "dim"); } else print("usage: music on|off", "err"); },
    theme: a => {
      const t = THEMES[a[0]]; if (!t) return print("usage: theme cyan|matrix|sunset|ice", "err");
      const r = document.documentElement.style; r.setProperty("--c1", t[0]); r.setProperty("--c2", t[1]); r.setProperty("--c3", t[2]);
      r.setProperty("--grad", `linear-gradient(110deg,${t[0]},${t[1]} 55%,${t[2]})`); print("theme set to " + a[0], "dim");
    },
    sudo: a => print(a[0] === "hire-me" ? '<span class="a">✔</span> permission granted. Opening contact…' : "sudo: nice try", a[0] === "hire-me" ? "" : "err"),
    neofetch: () => print(`<span class="a">  ____  ____   </span> <b>pratap</b>@portfolio\n<span class="a"> |  _ \\/ ___|  </span> ---------------\n<span class="p"> | |_) \\___ \\  </span> <b>OS</b>      Portfolio v4 (static)\n<span class="p"> |  __/ ___) | </span> <b>Uptime</b>  ${YRS} years\n<span class="v"> |_|   |____/  </span> <b>Stack</b>   Python · Spark · K8s · LLMs\n                 <b>Shell</b>   you're in it\n                 <b>Status</b>  <span class="a">open to work</span>`)
  };
  const hist = []; let hi = 0;
  const run = line => {
    print('<span class="prompt">pratap@portfolio:~$</span> ' + esc(line));
    const [c, ...a] = line.trim().split(/\s+/); if (!c) return;
    if (CMD[c]) CMD[c](a); else print("command not found: " + esc(c) + " — try <b>help</b>", "err");
    if (c === "sudo" && a[0] === "hire-me") setTimeout(() => { location.hash = "#contact"; }, 700);
  };
  inp.addEventListener("keydown", e => {
    if (e.key === "Enter") { const v = inp.value; if (v.trim()) { hist.push(v); hi = hist.length; } run(v); inp.value = ""; }
    else if (e.key === "ArrowUp") { if (hi > 0) inp.value = hist[--hi]; e.preventDefault(); }
    else if (e.key === "ArrowDown") { inp.value = hi < hist.length - 1 ? hist[++hi] : (hi = hist.length, ""); e.preventDefault(); }
  });
  box.addEventListener("click", () => inp.focus({ preventScroll: true }));
  print("Welcome to pratap-shell 1.0 — type <b>help</b> to see what I can do.", "dim");
  onVisible(box, () => {
    const cmd = "neofetch"; let i = 0;
    const t = setInterval(() => { inp.value = cmd.slice(0, ++i); if (i >= cmd.length) { clearInterval(t); setTimeout(() => { inp.value = ""; run(cmd); }, 300); } }, 90);
  }, 0.5);
}

/* ---------- blog: auto-sync from Medium ---------- */
// >>> SET YOUR MEDIUM USERNAME HERE (e.g. "@pratapsahu" or "pratapsahu"). New stories show up automatically.
const MEDIUM_USER = "@pratapsahoo594";
function initBlog() {
  const grid = $("#blogGrid"), more = $("#blogMore"); if (!grid) return;
  const handle = MEDIUM_USER ? (MEDIUM_USER.startsWith("@") || MEDIUM_USER.includes("/") ? MEDIUM_USER : "@" + MEDIUM_USER) : "";
  if (handle) more.href = "https://medium.com/" + handle;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safe = u => (/^https:\/\//.test(u) ? u : "#");
  const strip = h => { const d = document.createElement("div"); d.innerHTML = h || ""; return (d.textContent || "").replace(/\s+/g, " ").trim(); };
  const fmt = d => { const t = new Date(String(d).replace(" ", "T") + (/[zZ]|[+-]\d\d:?\d\d$/.test(d) ? "" : "Z")); return isNaN(t) ? "" : t.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }); };

  const skeleton = () => { grid.innerHTML = Array.from({ length: 3 }, () => '<div class="blog-card skel"><div class="b-thumb"></div><div class="b-body"><div class="sk w2"></div><div class="sk w1"></div><div class="sk w1"></div></div></div>').join(""); };
  const render = (posts, note) => {
    grid.innerHTML = posts.map((p, i) => `
      <a class="blog-card" href="${esc(safe(p.link))}" target="_blank" rel="noopener" style="animation-delay:${i * 0.08}s">
        <div class="b-thumb">${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}<span class="b-ph">${String(i + 1).padStart(2, "0")}</span></div>
        <div class="b-body">
          <div class="b-meta mono"><span>${esc(p.date)}</span><span>${esc(p.read)}</span></div>
          <h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p>
          ${p.tags && p.tags.length ? `<div class="ptags mono">${p.tags.slice(0, 3).map(t => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
          <span class="b-read">Read on Medium ↗</span>
        </div></a>`).join("") + (note ? `<p class="blog-note mono">${note}</p>` : "");
    setTimeout(calcTops, 300);
  };
  const SAMPLES = [
    ["Designing a petabyte-scale lakehouse", "Sample story — lessons from migrating 400+ ETL jobs to a medallion architecture.", ["data", "spark"]],
    ["RAG in production: what actually breaks", "Sample story — retrieval, re-ranking and evaluation lessons from shipping an enterprise assistant.", ["ai", "llm"]],
    ["GitOps that your team will love", "Sample story — progressive delivery with ArgoCD, Helm and Terraform.", ["devops", "kubernetes"]]
  ].map(s => ({ title: s[0], excerpt: s[1], tags: s[2], link: "https://medium.com/", date: "Sample", read: "5 min read", img: "" }));
  const fallback = why => render(SAMPLES, why);

  const norm = it => {
    const html = it.content || it.description || "", m = /<img[^>]+src=["']([^"']+)["']/i.exec(html), text = strip(html);
    return { title: it.title, link: it.link, date: fmt(it.pubDate), img: it.thumbnail || (m && m[1]) || "",
      excerpt: text.slice(0, 150) + (text.length > 150 ? "…" : ""), tags: it.categories || [], read: Math.max(1, Math.round(text.split(" ").length / 200)) + " min read" };
  };
  async function viaRss2Json(feed) {
    const r = await fetch("https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent(feed)); const j = await r.json();
    if (j.status !== "ok") throw new Error("rss2json"); return j.items.map(norm);
  }
  async function viaAllOrigins(feed) {
    const r = await fetch("https://api.allorigins.win/raw?url=" + encodeURIComponent(feed)); const x = new DOMParser().parseFromString(await r.text(), "text/xml");
    const items = Array.from(x.querySelectorAll("item")); if (!items.length) throw new Error("empty");
    return items.map(i => { const g = t => (i.querySelector(t) || {}).textContent || ""; const c = i.getElementsByTagNameNS("*", "encoded")[0];
      return norm({ title: g("title"), link: g("link"), pubDate: g("pubDate"), content: c ? c.textContent : g("description"), categories: Array.from(i.querySelectorAll("category")).map(e => e.textContent) }); });
  }
  async function load() {
    if (!handle) return fallback("Showing sample posts — set <b>MEDIUM_USER</b> in script.js to show your real Medium stories.");
    const key = "ps_medium_" + handle;
    try { const c = JSON.parse(localStorage.getItem(key) || "null"); if (c && Date.now() - c.t < 36e5) return render(c.p); } catch (e) {}
    skeleton();
    const feed = "https://medium.com/feed/" + handle;
    let posts = null;
    try { posts = await viaRss2Json(feed); } catch (e) { try { posts = await viaAllOrigins(feed); } catch (e2) {} }
    if (posts && posts.length) {
      posts = posts.slice(0, 6); render(posts);
      try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), p: posts })); } catch (e) {}
    } else fallback("Couldn't reach Medium right now — showing samples. <a href='" + esc(more.href) + "' target='_blank' rel='noopener'>Open my Medium ↗</a>");
  }
  onVisible($("#blog"), load, 0.05);
}

/* ---------- status bar clock ---------- */
function initStatus() {
  const el = $("#sbClock"); if (!el) return;
  const f = () => { el.textContent = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }); };
  f(); setInterval(f, 15000);
}

/* ---------- projects data (edit freely) ---------- */
// cat: data | backend | ai | devops | qa   ·   kind: "Enterprise" (client/company work) or "Personal build"
const PROJECTS = [
  { name: "EXLData.ai", cat: "ai", kind: "Enterprise", role: "AI Engineer", domain: "GenAI · Data",
    desc: "An AI-powered platform that transforms unstructured data into structured formats using advanced GenAI techniques, enabling seamless data processing and analysis.",
    points: ["LLM-driven extraction of documents and free text into validated, structured schemas", "Agentic LangGraph workflows with Langfuse tracing and evaluation, landing data in Snowflake / Databricks"],
    stack: ["Python", "LangGraph", "PostgreSQL", "Snowflake", "Databricks", "Azure", "Langfuse", "OpenAI"] },
  { name: "TalentPulse", cat: "ai", kind: "Personal build", role: "Solo Developer", domain: "GenAI · HR Tech",
    desc: "An AI-powered recruitment platform that enables recruiters to efficiently identify and screen candidate resumes using GenAI. Automates resume analysis, skill matching and candidate ranking for streamlined hiring workflows.",
    points: ["End-to-end build — multi-agent resume parsing, skill matching and explainable ranking", "ReactJS recruiter dashboard on top of a LangGraph / LangChain backend"],
    stack: ["Python", "LangGraph", "LangChain", "ReactJS"] },
  { name: "Social Listener", cat: "ai", kind: "Enterprise", role: "AI Engineer", domain: "GenAI · Analytics",
    desc: "An AI-powered social listening workflow that extracts insights and trends from content streams.",
    points: ["Ingests content streams, embeds them in a vector store and clusters topics and sentiment", "LangGraph pipeline exposed through FastAPI for dashboards and downstream apps"],
    stack: ["Python", "LangGraph", "OpenAI", "Vector DB", "FastAPI"] },
  { name: "Credit Decision System", cat: "data", kind: "Enterprise", role: "Data Engineer", domain: "FinTech · Big Data",
    desc: "A decisioning pipeline that evaluates applicant data to produce explainable credit outcomes with monitoring and auditability.",
    points: ["PySpark pipelines on AWS and Hadoop preparing applicant features for decision rules", "Audit trail and monitoring so every credit outcome stays explainable"],
    stack: ["Python", "PySpark", "AWS", "SQL", "Hadoop", "Hive", "Linux", "REST API"] },
  { name: "ODP Ingestion", cat: "data", kind: "Enterprise", role: "Data Engineer", domain: "Data Platform",
    desc: "An ingestion workflow that standardizes datasets and prepares them for downstream analytics and reporting.",
    points: ["AWS Glue and PySpark jobs landing raw data in S3 with consistent schemas", "Curated, analytics-ready tables loaded into Redshift for reporting"],
    stack: ["Python", "AWS Glue", "S3", "Redshift", "PySpark"] },
  { name: "Caspian", cat: "data", kind: "Enterprise", role: "Data Engineer", domain: "Batch Data Processing",
    desc: "A data-centric project emphasizing ingestion, transformations and reliable batch processing.",
    points: ["Spark transformations over Hadoop / Hive with dependable scheduled batch runs", "Reusable SQL and Java components for ingestion and cleansing"],
    stack: ["Spark", "Hadoop", "Hive", "SQL", "Java"] },
  { name: "TalentScreen", cat: "backend", kind: "Enterprise", role: "Java Developer", domain: "HR Tech · Backend",
    desc: "A hiring workflow project focused on candidate screening with a clean UI and scalable backend integrations.",
    points: ["Spring Boot REST services for candidate screening workflows", "MySQL persistence and AWS deployment with clean third-party integrations"],
    stack: ["Java", "Spring Boot", "REST APIs", "MySQL", "AWS"] },
  { name: "Avatar", cat: "backend", kind: "Enterprise", role: "Java Developer", domain: "CRM · Analytics",
    desc: "A CRM-based system designed to track and monitor employee activities, performance metrics and engagement with intuitive dashboards and real-time analytics.",
    points: ["Spring Boot APIs powering activity tracking and performance dashboards", "Real-time analytics views backed by MySQL, deployed on AWS"],
    stack: ["Java", "Spring Boot", "REST APIs", "MySQL", "AWS"] },
  { name: "Performance Monitor Pipeline", cat: "devops", kind: "Enterprise", role: "SDET", domain: "Observability · Performance",
    desc: "A monitoring pipeline focused on performance metrics, dashboards and alerting for platform workloads.",
    points: ["JMeter load tests run from Jenkins pipelines on AWS", "Grafana and DataDog dashboards with alerting on performance regressions"],
    stack: ["Python", "AWS", "Jenkins", "Grafana", "DataDog", "JMeter"] },
  { name: "beyondlife.club", cat: "qa", kind: "Enterprise", role: "SDET", domain: "Blockchain · NFT Marketplace",
    desc: "A blockchain-based NFT marketplace built on Ethereum technology. Users bid and sell digital assets — paintings, Ponks, cartoon characters and animations — with secure smart-contract integration.",
    points: ["Performance and load testing of bidding and selling flows with JMeter", "Jenkins CI pipelines on AWS to keep releases of the marketplace reliable"],
    stack: ["Java", "JMeter", "AWS", "Jenkins"] },
  { name: "WAC — Work & Money Manager", cat: "qa", kind: "Enterprise", role: "SDET", domain: "Mobile · FinTech",
    desc: "A work and money management mobile application for shift workers. Manages irregular shift patterns, rota scheduling, overtime tracking and financial planning with detailed insights into earnings, spending and savings.",
    points: ["Load testing of scheduling and earnings APIs with JMeter", "Android test setup with automated Jenkins runs on AWS"],
    stack: ["JMeter", "Python", "Android Studio", "Jenkins", "AWS"] },
  /* ---- personal AI builds ---- */
  { name: "AgentForge — Multi-Agent Orchestrator", cat: "ai", kind: "Personal build", role: "Solo Developer", domain: "Agentic AI",
    desc: "A supervisor / worker multi-agent framework where specialised agents plan, call tools and hand off tasks, with memory, retries and human-in-the-loop approval for risky actions.",
    points: ["LangGraph state machines with persistent memory and resumable runs", "Full tracing of every agent step and tool call in Langfuse"],
    stack: ["Python", "LangGraph", "FastAPI", "Redis", "Langfuse", "OpenAI"] },
  { name: "DocMind — Enterprise RAG Assistant", cat: "ai", kind: "Personal build", role: "Solo Developer", domain: "RAG · Search",
    desc: "A retrieval-augmented assistant over private documents with hybrid keyword + vector search, re-ranking, source citations and an automated evaluation harness.",
    points: ["Hybrid BM25 + pgvector retrieval with reranking for higher answer quality", "RAGAS-style evaluation to catch regressions before every release"],
    stack: ["Python", "LangChain", "pgvector", "FastAPI", "ReactJS", "RAGAS"] },
  { name: "EvalHub — LLM Evaluation & Guardrails", cat: "ai", kind: "Personal build", role: "Solo Developer", domain: "LLMOps",
    desc: "A platform to regression-test prompts and models, score outputs with LLM-as-judge, and enforce guardrails such as PII redaction and safety checks before answers reach users.",
    points: ["Versioned prompt test-suites with side-by-side model comparisons", "Guardrail layer and Grafana dashboards for quality, latency and cost"],
    stack: ["Python", "Langfuse", "Pydantic", "PostgreSQL", "Grafana", "OpenAI"] },
  { name: "SQLGenie — Text-to-SQL Analyst Agent", cat: "ai", kind: "Personal build", role: "Solo Developer", domain: "GenAI · Analytics",
    desc: "A natural-language analytics agent that turns business questions into safe, validated SQL over Snowflake or Databricks and returns tables and charts.",
    points: ["Schema retrieval and query validation in a read-only sandbox", "Self-correcting agent loop that explains the SQL it generated"],
    stack: ["Python", "LangGraph", "Snowflake", "Databricks", "OpenAI", "ReactJS"] },
  { name: "VisionDesk — Document Intelligence", cat: "ai", kind: "Personal build", role: "Solo Developer", domain: "Multimodal AI",
    desc: "A multimodal pipeline that reads invoices, forms and scanned documents with OCR plus vision LLMs and outputs clean JSON with per-field confidence and a human review UI.",
    points: ["Vision-LLM extraction with schema validation and confidence scoring", "Low-confidence fields routed to a ReactJS review queue, then stored in PostgreSQL"],
    stack: ["Python", "OpenAI Vision", "FastAPI", "ReactJS", "PostgreSQL"] }
];
const PAL = [["#8b5cf6", "#00f0ff"], ["#00f0ff", "#3b82f6"], ["#ff2d95", "#8b5cf6"], ["#b6ff3b", "#00f0ff"], ["#ffb020", "#ff2d95"], ["#3b82f6", "#8b5cf6"]];
function buildProjects() {
  const grid = $("#projGrid"); if (!grid) return;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  grid.innerHTML = PROJECTS.map((p, i) => {
    const [a, b] = PAL[i % PAL.length], personal = p.kind === "Personal build";
    return `<article class="project tilt spot" data-tilt-max="7" data-cat="${p.cat}" style="--a:${a};--b:${b}">
      <div class="p-visual"><div class="bars"></div><span class="p-num">${String(i + 1).padStart(2, "0")}</span><span class="pbadge mono${personal ? " pers" : ""}">${esc(p.kind)}</span></div>
      <div class="p-body">
        <div class="ptags mono">${p.stack.map(t => `<span>${esc(t)}</span>`).join("")}</div>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.desc)}</p>
        <ul class="pbul">${p.points.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
        <div class="prole mono"><span>ROLE</span> ${esc(p.role)} <em>${esc(p.domain)}</em></div>
        ${personal ? '<div class="plinks"><a href="#">Case study ↗</a><a href="#">Source ↗</a></div>' : ""}
      </div></article>`;
  }).join("");
}

/* ---------- page router (hash based: #/projects) ---------- */
const ORDER = ["home", "skills", "projects", "blog", "experience", "contact"];
const PAGES = { home: ["#home", ".marquee", ".ribbon-wrap", "#about"], skills: ["#pipeline", "#skills"], projects: ["#projects"], blog: ["#blog"], experience: ["#education"], contact: ["#contact"] };
const DEFAULT_ID = { home: "home", about: "about", skills: "pipeline", projects: "projects", blog: "blog", experience: "education", contact: "contact" };
const ROUTE_OF = { home: "home", explore: "home", about: "home", pipeline: "skills", skills: "skills", projects: "projects", blog: "blog", education: "experience", experience: "experience", contact: "contact" };
const PAGE_TITLE = { home: "Pratap Sahu — Data, Backend, AI & DevOps Engineer", about: "About · Pratap Sahu", skills: "Skills · Pratap Sahu", projects: "Projects · Pratap Sahu", blog: "Blog · Pratap Sahu", experience: "Experience · Pratap Sahu", contact: "Contact · Pratap Sahu" };
let pageIndex = 0, pendingScroll = null;
const routeFromHash = h => ROUTE_OF[String(h || "").replace(/^#\/?/, "")] || null;

function showPage(name, anim, scrollId) {
  const idx = ORDER.indexOf(name); if (idx < 0) return;
  pageIndex = idx; document.body.dataset.page = name;
  const keep = new Set(); PAGES[name].forEach(sel => $$(sel).forEach(el => keep.add(el)));
  Object.values(PAGES).forEach(list => list.forEach(sel => $$(sel).forEach(el => {
    const show = keep.has(el); el.classList.toggle("pg-hidden", !show);
    if (show && anim) { el.classList.remove("pg-enter"); void el.offsetWidth; el.classList.add("pg-enter"); }
  })));
  document.title = PAGE_TITLE[name];
  upNextReset();
  scrollTo({ top: 0, behavior: "instant" });
  if (scrollId) requestAnimationFrame(() => { const t = document.getElementById(scrollId); if (t) t.scrollIntoView({ behavior: "smooth" }); });
  // canvases on a freshly shown page need to re-measure themselves
  requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
  if (anim) { const w = $(".page-wipe"); if (w) { w.classList.remove("go"); void w.offsetWidth; w.classList.add("go"); } }
}
function initRouter() {
  const wipe = document.createElement("div"); wipe.className = "page-wipe"; wipe.setAttribute("aria-hidden", "true"); document.body.appendChild(wipe);
  const go = (name, scrollId) => {
    pendingScroll = scrollId || null;
    if (location.hash === "#/" + name) { showPage(name, true, pendingScroll); pendingScroll = null; } else location.hash = "#/" + name;
  };
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    const href = a.getAttribute("href"), n = routeFromHash(href); if (!n) return;
    e.preventDefault();
    const id = href.replace(/^#\/?/, "");
    go(n, !href.startsWith("#/") && id !== DEFAULT_ID[n] && id !== "explore" && document.getElementById(id) ? id : null);
  });
  addEventListener("hashchange", () => { const n = routeFromHash(location.hash); if (n) { showPage(n, true, pendingScroll); pendingScroll = null; } });
  showPage(routeFromHash(location.hash) || "home", false);
}

/* ---------- "Up next" recommendation tray (YouTube style) ---------- */
const PAGE_INFO = {
  home: { ic: "🏠", t: "Home", d: "Hero, about me and the numbers behind it", a: "#00f0ff", b: "#8b5cf6" },
  about: { ic: "👤", t: "About me", d: "Who I am, what I build and the numbers behind it", a: "#8b5cf6", b: "#ff2d95" },
  skills: { ic: "⚡", t: "Skills & Architecture", d: "Interactive pipelines, skill rings and a 3D tech cloud", a: "#00f0ff", b: "#3b82f6" },
  projects: { ic: "🚀", t: "Projects", d: "Systems across AI, data, backend and DevOps", a: "#ff2d95", b: "#8b5cf6" },
  blog: { ic: "✍️", t: "Blog", d: "Fresh stories from Medium, synced automatically", a: "#b6ff3b", b: "#00f0ff" },
  experience: { ic: "💼", t: "Experience", d: "Career journey, education and certifications", a: "#ffb020", b: "#ff2d95" },
  contact: { ic: "✉️", t: "Contact", d: "Hiring or building something? Let's talk", a: "#00f0ff", b: "#ff2d95" }
};
const UN = { el: null, dismissed: false, timer: null };
function initUpNext() {
  const el = document.createElement("aside"); el.className = "upnext"; el.setAttribute("aria-label", "Up next");
  el.innerHTML = '<div class="un-head mono"><span><i class="pulse-dot"></i>UP NEXT</span><span class="un-sub">keep exploring</span><button class="un-x" type="button" aria-label="Close suggestions">×</button></div><div class="un-grid"></div>';
  document.body.appendChild(el); UN.el = el;
  $(".un-x", el).addEventListener("click", () => { UN.dismissed = true; hideUN(); });
  addEventListener("keydown", e => { if (e.key === "Escape" && el.classList.contains("show")) { UN.dismissed = true; hideUN(); } });
  addEventListener("scroll", checkUN, { passive: true }); addEventListener("resize", checkUN);
  upNextReset();
}
function renderUN() {
  const picks = [1, 2, 3].map(k => (pageIndex + k) % ORDER.length);
  $(".un-grid", UN.el).innerHTML = picks.map((idx, i) => {
    const n = ORDER[idx], p = PAGE_INFO[n];
    return `<a class="uc${i === 0 ? " first" : ""}" href="#/${n}" title="${p.d}" style="--a:${p.a};--b:${p.b};--n:${i}">
      <span class="uemo">${p.ic}</span><span class="ui"><b>${p.t}</b><em>${i === 0 ? "NEXT →" : "page " + (idx + 1) + "/" + ORDER.length}</em></span></a>`;
  }).join("");
}
function showUN() {
  if (!UN.el || UN.dismissed || document.body.classList.contains("loading")) return;
  UN.el.classList.add("show"); document.body.classList.add("un-on");
  requestAnimationFrame(() => document.documentElement.style.setProperty("--unH", UN.el.offsetHeight + "px"));
}
function hideUN() { if (!UN.el) return; UN.el.classList.remove("show"); document.body.classList.remove("un-on"); }
function checkUN() {
  if (!UN.el) return;
  const sh = document.documentElement.scrollHeight, y = scrollY + innerHeight;
  if (sh > innerHeight + 60) { if (y >= sh - 170) showUN(); else if (y < sh - 420) hideUN(); }
}
function upNextReset() {
  if (!UN.el) return;
  clearTimeout(UN.timer); UN.dismissed = false; hideUN(); renderUN();
  // pages too short to scroll: offer the next pages after a short dwell
  UN.timer = setTimeout(() => { if (document.documentElement.scrollHeight <= innerHeight + 60) showUN(); }, 3500);
}

/* ---------- init ---------- */
function init() {
  $("#year").textContent = new Date().getFullYear();
  /* CV = live PDF export of the Google Doc (link set in index.html #cvBtn); edits to the doc show up automatically */
  splitTitles(); buildProjects(); initRouter();
  initMarquee(); initPointer(); initHud(); initKpis(); initRadar(); initHeat();
  initPipeline(); initSkills(); initCloud(); initProjects(); window.__initCerts(); initContact();
  initScroll(); initUpNext(); Music.init(); Music.auto(); initRain(); initTerminal(); initStatus(); initBlog();
  if (!initGL()) initFallback();
  boot();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
