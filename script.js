/* ========= PUT YOUR LINKS HERE ========= */
const LINKS = {
  instagram: "",   // e.g. "https://www.instagram.com/yourpage"
  youtube:   "",   // e.g. "https://www.youtube.com/@yourchannel"
  whatsapp:  "",   // e.g. "https://wa.me/91XXXXXXXXXX"
  linkedin:  "",   // e.g. "https://www.linkedin.com/company/yourpage"
  gmail:     ""    // only the address, e.g. "yourname@gmail.com"
};
/* ======================================== */

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const root = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
root.classList.add("js");
$("#year").textContent = new Date().getFullYear();

// ---- Loader (full loader on first visit only, page wipe afterwards) ----
const first = !sessionStorage.getItem("tw_seen");
try { sessionStorage.setItem("tw_seen", "1"); } catch (e) {}
function start() {
  $("#loader").classList.add("done");
  document.body.classList.add("loaded");
  root.classList.add("reveal-out");
  setTimeout(() => root.classList.remove("entering", "reveal-out"), 900);
}
if (calm) start();
else if (root.classList.contains("entering") || !first) { $("#loader").style.display = "none"; setTimeout(start, 80); }
else setTimeout(start, 1200);

// ---- Page transitions between pages ----
$$("a[href]").forEach((a) => {
  const href = a.getAttribute("href");
  if (!href || href[0] === "#" || /^(https?:|mailto:)/.test(href) || a.target === "_blank") return;
  a.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || calm) return;
    if (href.split("#")[0] === location.pathname.split("/").pop()) return;
    e.preventDefault();
    try { sessionStorage.setItem("tw_t", "1"); } catch (err) {}
    $("#curtain").classList.add("cover");
    setTimeout(() => (location.href = href), 600);
  });
});
addEventListener("pageshow", (e) => { if (e.persisted) $("#curtain").classList.remove("cover"); });

// ---- Social links (empty ones show a message) ----
$$("[data-link]").forEach((a) => {
  const key = a.dataset.link, url = LINKS[key];
  if (url) {
    a.href = key === "gmail" ? "mailto:" + url : url;
    if (key !== "gmail") { a.target = "_blank"; a.rel = "noopener"; }
  } else {
    a.href = "#";
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const n = $("#note"); if (n) n.textContent = "This link is coming soon.";
    });
  }
});

// ---- Contact form ----
const form = $("#form");
if (form) form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!LINKS.gmail) { $("#note").textContent = "Email is not set up yet."; return; }
  const d = new FormData(form);
  const subject = `New ${d.get("service")} enquiry from ${d.get("name")}`;
  const body = `${d.get("message")}\n\nName: ${d.get("name")}\nEmail: ${d.get("email")}`;
  location.href = `mailto:${LINKS.gmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  $("#note").textContent = "Your email app should open. Press send there to reach us.";
});

// ---- Mobile menu ----
const burger = $("#burger"), nav = $("#nav");
burger.addEventListener("click", () => {
  const open = !nav.classList.contains("open");
  nav.classList.toggle("open", open);
  burger.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
});

// ---- Split headings into animated words ----
function split(node, counter) {
  [...node.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((t) => {
        if (!t) return;
        if (/^\s+$/.test(t)) { frag.append(" "); return; }
        const w = document.createElement("span"); w.className = "w";
        const s = document.createElement("span"); s.textContent = t;
        s.style.setProperty("--i", counter.i++); w.append(s); frag.append(w);
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1) split(n, counter);
  });
}
$$("[data-split]").forEach((h) => split(h, { i: 0 }));

// ---- Scroll reveal ----
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target;
    if (el.dataset.i) el.style.transitionDelay = el.dataset.i * 90 + "ms";
    el.classList.add("show", "in");
    io.unobserve(el);
  });
}, { threshold: 0.12 });
// stagger siblings inside grids
$$(".grid,.work-grid,.faq,.mini-steps").forEach((g) => [...g.children].forEach((c, i) => (c.dataset.i = i % 4)));
$$(".reveal,[data-split]").forEach((el) => io.observe(el));

// ---- Header, progress bar, parallax background ----
const blobs = [$(".b1"), $(".b2"), $(".b3")];
function onScroll() {
  const max = root.scrollHeight - innerHeight;
  $("#progress").style.transform = `scaleX(${max ? scrollY / max : 0})`;
  $("#header").classList.toggle("scrolled", scrollY > 30);
  const tl = $("#timeline");
  if (tl) {
    const r = tl.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
    $("#tlFill").style.height = `calc((100% - 16px) * ${p})`;
  }
}
let ticking = false;
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); } }, { passive: true });
onScroll();

// ---- Seamless marquee ----
const track = $(".marquee-track");
if (track) track.innerHTML += track.innerHTML;

// ---- Typing effect ----
const typed = $("#typed");
if (typed && !calm) {
  const words = ["remember.", "click.", "trust.", "love."];
  let w = 0, n = words[0].length, del = true;
  (function type() {
    n += del ? -1 : 1;
    typed.textContent = words[w].slice(0, n);
    let wait = del ? 55 : 100;
    if (del && n === 0) { del = false; w = (w + 1) % words.length; }
    else if (!del && n === words[w].length) { del = true; wait = 1800; }
    setTimeout(type, wait);
  })();
}

// ---- Work filter ----
const filters = $("#filters");
if (filters) filters.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  $$("#filters button").forEach((x) => x.classList.toggle("on", x === b));
  $$(".work-card").forEach((c) => {
    const show = b.dataset.f === "all" || c.dataset.cat === b.dataset.f;
    c.classList.toggle("hide", !show);
    if (show) { c.classList.remove("show"); void c.offsetWidth; c.style.transitionDelay = "0ms"; c.classList.add("show"); }
  });
});

// ---- FAQ accordion ----
$$(".qa button").forEach((b) => b.addEventListener("click", () => {
  const item = b.parentElement, open = !item.classList.contains("open");
  $$(".qa").forEach((q) => { q.classList.remove("open"); q.firstElementChild.setAttribute("aria-expanded", "false"); });
  item.classList.toggle("open", open);
  b.setAttribute("aria-expanded", open);
}));

// ---- Card spotlight, 3D tilt, cursor, magnetic buttons, mouse glow ----
$$(".card,.plan").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    card.style.setProperty("--x", x + "px"); card.style.setProperty("--y", y + "px");
    if (mouse && !calm && card.classList.contains("tilt")) {
      const base = card.classList.contains("featured") ? "translateY(-12px) " : "";
      card.style.transform = `${base}perspective(800px) rotateX(${(0.5 - y / r.height) * 10}deg) rotateY(${(x / r.width - 0.5) * 10}deg)`;
    }
  });
  card.addEventListener("pointerleave", () => (card.style.transform = ""));
});

if (mouse && !calm) {
  const dot = $("#cursorDot"), ring = $("#cursorRing"), glow = $("#glow");
  let mx = -100, my = -100, rx = -100, ry = -100;
  addEventListener("pointermove", (e) => {
    root.classList.add("has-cursor");
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px,${my}px)`;
    glow.style.transform = `translate(${mx}px,${my}px)`;
    ring.classList.toggle("hover", !!e.target.closest("a,button,.card,.plan"));
    const typing = !!e.target.closest("input,textarea,select");
    dot.style.opacity = ring.style.opacity = typing ? 0 : 1;
  });
  let following = false;
  function follow() {
    rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    if (Math.abs(mx - rx) + Math.abs(my - ry) > 0.5) requestAnimationFrame(follow); else following = false;
  }
  addEventListener("pointermove", () => { if (!following) { following = true; requestAnimationFrame(follow); } });
  $$(".magnetic").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    });
    b.addEventListener("pointerleave", () => (b.style.transform = ""));
  });
}

// ---- Hero 3D scene (home page only): particle globe, crystal, orbit rings ----
(function scene() {
  const canvas = $("#scene"); if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let W, H, R, tiltX = 0, tiltY = 0, aimX = 0, aimY = 0, visible = true;
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = Math.min(W, H) * 0.3;
    if (calm) draw(2000);
  }
  const COUNT = innerWidth < 820 ? 220 : 380;
  const globe = Array.from({ length: COUNT }, (_, i) => {
    const y = 1 - (i / (COUNT - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });
  const t = (1 + Math.sqrt(5)) / 2;
  const verts = [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]]
    .map((v) => v.map((n) => (n / Math.hypot(1, t)) * 0.6));
  const edges = [];
  verts.forEach((a, i) => verts.forEach((b, j) => {
    if (j > i && Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]) < 0.7) edges.push([i, j]);
  }));
  function project([x, y, z], ay, ax) {
    let X = x * Math.cos(ay) + z * Math.sin(ay), Z = z * Math.cos(ay) - x * Math.sin(ay);
    let Y = y * Math.cos(ax) - Z * Math.sin(ax);
    Z = y * Math.sin(ax) + Z * Math.cos(ax);
    const s = 3.5 / (3.5 - Z);
    return [W / 2 + X * R * s, H / 2 + Y * R * s, Z];
  }
  function draw(time) {
    const s = time / 1000;
    tiltX += (aimX - tiltX) * 0.05; tiltY += (aimY - tiltY) * 0.05;
    ctx.clearRect(0, 0, W, H);
    // dots grouped into 4 depth levels: 4 colour changes per frame instead of hundreds
    const buckets = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
    globe.forEach((p) => {
      const [x, y, z] = project(p, s * 0.18 + tiltX, 0.35 + tiltY);
      const k = Math.min(3, Math.floor(((z + 1) / 2) * 4)), sz = 1.4 + (z + 1) * 0.7;
      buckets[k].rect(x, y, sz, sz);
    });
    buckets.forEach((path, k) => { ctx.fillStyle = `rgba(23,212,255,${0.2 + (k / 3) * 0.65})`; ctx.fill(path); });
    const pts = verts.map((v) => project(v, -s * 0.5 + tiltX, s * 0.3 + tiltY));
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(220,245,255,.7)";
    ctx.beginPath();
    edges.forEach(([a, b]) => { ctx.moveTo(pts[a][0], pts[a][1]); ctx.lineTo(pts[b][0], pts[b][1]); });
    ctx.stroke();
    [[1.35, 0.32, 0.5, "23,212,255"], [1.55, -0.45, -0.35, "0,130,255"]].forEach(([size, lean, speed, col]) => {
      const ring = (a) => project([Math.cos(a) * size, Math.cos(a) * size * lean, Math.sin(a) * size], tiltX, 0.28 + tiltY);
      ctx.strokeStyle = `rgba(${col},.5)`;
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) { const [x, y] = ring((i / 60) * Math.PI * 2); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
      const [x, y] = ring(s * speed * 2);
      // shadowBlur is very slow, so the glow is a soft circle behind the dot
      ctx.fillStyle = `rgba(${col},.3)`; ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
    });
  }
  addEventListener("resize", resize);
  addEventListener("pointermove", (e) => { aimX = (e.clientX / innerWidth - 0.5) * 0.9; aimY = (e.clientY / innerHeight - 0.5) * 0.6; });
  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(canvas);
  resize();
  if (!calm) (function loop(time) { if (visible && !document.hidden) draw(time || 0); requestAnimationFrame(loop); })();
})();