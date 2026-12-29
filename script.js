/* ========= 1. YOUR LINKS ========= */
const LINKS = {
  instagram: "https://www.instagram.com/tatva_webs/",
  youtube:   "https://www.youtube.com/@tatva_webs_official",
  whatsapp:  "https://wa.me/919916732112",
  linkedin:  "",   // add later, e.g. "https://www.linkedin.com/company/yourpage"
  gmail:     "tatvawebs@gmail.com"
};
/* =================================== */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
root.classList.add("js");
$("#year").textContent = new Date().getFullYear();

/* ---------- Shared state ---------- */
const S = {
  mx: 0, my: 0, smx: 0, smy: 0,   // mouse (-1..1) and smoothed
  px: -100, py: -100, target: null,
  vel: 0,                          // smoothed scroll velocity
  burstT: -10,                     // time of last page-transition burst
  cur: 0,                          // current fractional section index
  blastAt: () => {}                // replaced when WebGL starts
};
const sections = ["#home", "#story", "#services", "#process", "#why", "#compare", "#faq", "#contact"].map((s) => $(s));
const ticks = [];                  // functions run every animation frame
let tops = [], M = {};             // cached positions (so we never measure layout inside the frame loop)

function measure() {
  const top = (el) => el.getBoundingClientRect().top + scrollY;
  tops = sections.map(top);
  const tl = $("#timeline"), st = $("#story"), bw = $("#baWrap");
  M = {
    tlTop: top(tl), tlH: tl.offsetHeight,
    stTop: top(st), stH: st.offsetHeight,
    baTop: top(bw), baH: bw.offsetHeight
  };
}
let mq = 0;
const remeasure = () => { cancelAnimationFrame(mq); mq = requestAnimationFrame(measure); };
addEventListener("resize", remeasure);
addEventListener("load", remeasure);
new ResizeObserver(remeasure).observe(document.body);
if (document.fonts) document.fonts.ready.then(remeasure);
measure();

addEventListener("pointermove", (e) => {
  S.mx = (e.clientX / innerWidth) * 2 - 1;
  S.my = -((e.clientY / innerHeight) * 2 - 1);
  S.px = e.clientX; S.py = e.clientY; S.target = e.target;
}, { passive: true });

/* ---------- Social links and contact form ---------- */
$$("[data-link]").forEach((a) => {
  const key = a.dataset.link, url = LINKS[key];
  if (url) {
    a.href = key === "gmail" ? "mailto:" + url : url;
    if (key !== "gmail") { a.target = "_blank"; a.rel = "noopener"; }
  } else {
    a.href = "#contact";
    a.addEventListener("click", (e) => { e.preventDefault(); $("#note").textContent = "This link is coming soon."; });
  }
});
$("#form").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!LINKS.gmail) { $("#note").textContent = "Email is not set up yet."; return; }
  const d = new FormData(e.target);
  const subject = `New ${d.get("service")} enquiry from ${d.get("name")}`;
  const body = `${d.get("message")}\n\nName: ${d.get("name")}\nEmail: ${d.get("email")}`;
  location.href = `mailto:${LINKS.gmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  $("#note").textContent = "Your email app should open. Press send there to reach us.";
});

/* ---------- Mobile menu ---------- */
const burger = $("#burger"), nav = $("#nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  burger.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
}
burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));

/* ---------- Blast sparkles (DOM) + 3D blast on click ---------- */
function sparks(x, y, n = 18) {
  if (reduce) return;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < n; i++) {
    const s = document.createElement("i");
    s.className = "spark" + (i % 3 === 0 ? " w" : "");
    s.style.left = x + "px"; s.style.top = y + "px";
    frag.appendChild(s);
    const a = Math.random() * 6.283, d = 40 + Math.random() * 110;
    s.animate([
      { transform: "translate(-50%,-50%) scale(1) rotate(0deg)", opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px)) scale(0) rotate(180deg)`, opacity: 0 }
    ], { duration: 550 + Math.random() * 450, easing: "cubic-bezier(.1,.8,.3,1)" }).onfinish = () => s.remove();
  }
  document.body.appendChild(frag);
}
addEventListener("pointerdown", (e) => {
  if (e.target.closest(".btn,.round,.nav-cta,.socials a,.dots a,.burger,.wa")) sparks(e.clientX, e.clientY);
  if (e.target.closest("input,textarea,select,.stage,.ba,details,.header")) return;
  S.blastAt(e.clientX, e.clientY, 1);
});

/* ---------- 3D page transition (shutter panels + cube burst) ---------- */
let busy = false;
function transitionTo(action) {
  if (reduce || busy) { action(); return; }
  busy = true;
  S.burstT = performance.now();
  const panels = $$("#shutter i");
  const stagger = 45, dur = 430;
  panels.forEach((p, i) => p.animate(
    [{ transform: "rotateY(90deg)", opacity: 1 }, { transform: "rotateY(0deg)", opacity: 1 }],
    { duration: dur, delay: i * stagger, easing: "cubic-bezier(.7,0,.3,1)", fill: "forwards" }));
  setTimeout(() => {
    action();
    const outs = panels.map((p, i) => p.animate(
      [{ transform: "rotateY(0deg)", opacity: 1 }, { transform: "rotateY(-90deg)", opacity: 1 }],
      { duration: dur + 60, delay: i * stagger, easing: "cubic-bezier(.7,0,.3,1)", fill: "forwards" }));
    Promise.all(outs.map((a) => a.finished)).then(() => {
      panels.forEach((p) => p.getAnimations().forEach((a) => a.cancel()));
      busy = false;
    });
  }, dur + (panels.length - 1) * stagger + 40);
}
$$("[data-go]").forEach((a) => a.addEventListener("click", (e) => {
  const target = $(a.getAttribute("href"));
  if (!target) return;
  e.preventDefault();
  setMenu(false);
  transitionTo(() => {
    const y = target.id === "home" ? 0 : target.getBoundingClientRect().top + scrollY;
    scrollTo({ top: y, behavior: "instant" });
  });
}));

/* ---------- Scroll progress bar + header ---------- */
let lastProg = -1, lastScrolled = null;
function onScroll() {
  const max = root.scrollHeight - innerHeight;
  const p = max ? scrollY / max : 0;
  if (Math.abs(p - lastProg) > 0.0005) { $("#progress").style.transform = `scaleX(${p})`; lastProg = p; }
  const sc = scrollY > 30;
  if (sc !== lastScrolled) { $("#header").classList.toggle("scrolled", sc); lastScrolled = sc; }
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- 3D split-text headings + reveal on scroll ---------- */
function splitText(el) {
  let i = 0;
  const label = el.textContent;
  const out = document.createDocumentFragment();
  (function walk(node, parent) {
    node.childNodes.forEach((n) => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach((tok) => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { parent.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span");
          w.className = "w"; w.setAttribute("aria-hidden", "true");
          [...tok].forEach((ch) => {
            const c = document.createElement("span");
            c.className = "c"; c.textContent = ch; c.style.setProperty("--i", i++);
            w.appendChild(c);
          });
          parent.appendChild(w);
        });
      } else if (n.nodeType === 1) {
        const clone = n.cloneNode(false);
        parent.appendChild(clone);
        walk(n, clone);
      }
    });
  })(el, out);
  el.textContent = "";
  el.appendChild(out);
  el.setAttribute("aria-label", label);
}
$$("[data-split]").forEach(splitText);
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
}, { threshold: 0.15 });
$$(".reveal, .split").forEach((el) => { if (!el.closest(".hero")) io.observe(el); });

/* ---------- Story: words light up as you scroll ---------- */
const storyWords = (function () {
  const el = $("#scrub"), words = [];
  const label = el.textContent;
  const out = document.createDocumentFragment();
  (function walk(node, parent) {
    node.childNodes.forEach((n) => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach((tok) => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { parent.appendChild(document.createTextNode(" ")); return; }
          const s = document.createElement("span");
          s.className = "sw"; s.textContent = tok; s.setAttribute("aria-hidden", "true");
          parent.appendChild(s); words.push(s);
        });
      } else if (n.nodeType === 1) {
        const c = n.cloneNode(false); parent.appendChild(c); walk(n, c);
      }
    });
  })(el, out);
  el.textContent = ""; el.appendChild(out); el.setAttribute("aria-label", label);
  return words;
})();
let litCount = -1;
ticks.push(() => {
  const range = Math.max(1, M.stH - innerHeight);
  const p = reduce ? 1 : clamp((scrollY - M.stTop + innerHeight * 0.25) / (range * 0.85), 0, 1);
  const n = Math.round(p * storyWords.length);
  if (n === litCount) return;
  litCount = n;
  storyWords.forEach((w, i) => w.classList.toggle("lit", i < n));
});

/* ---------- Hero text block rises and fades while you scroll ---------- */
(function heroParallax() {
  const el = $("#heroBottom"); let last = -1;
  ticks.push(() => {
    const p = clamp(scrollY / (innerHeight * 0.6), 0, 1);
    if (Math.abs(p - last) < 0.004) return;
    last = p;
    el.style.opacity = (1 - p).toFixed(3);
    el.style.transform = `translateY(${(-p * 70).toFixed(1)}px)`;
  });
})();

/* ---------- Card spotlight + 3D tilt ---------- */
$$(".card").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    card.style.setProperty("--x", x + "px"); card.style.setProperty("--y", y + "px");
    if (fine && !reduce && card.classList.contains("tilt")) {
      card.style.transform = `rotateX(${(0.5 - y / r.height) * 14}deg) rotateY(${(x / r.width - 0.5) * 14}deg) translateZ(10px)`;
    }
  });
  card.addEventListener("pointerleave", () => (card.style.transform = ""));
});

/* ---------- Custom cursor + magnetic buttons ---------- */
if (fine && !reduce) {
  const dot = $("#cursorDot"), ring = $("#cursorRing"), label = $("#cursorLabel");
  let rx = -100, ry = -100, lastTarget = null;
  addEventListener("pointermove", () => root.classList.add("has-cursor"), { once: true });
  ticks.push(() => {
    dot.style.transform = `translate(${S.px}px,${S.py}px)`;
    rx += (S.px - rx) * 0.2; ry += (S.py - ry) * 0.2;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    if (S.target !== lastTarget) {            // only look at the DOM when the hovered element changes
      lastTarget = S.target;
      const t = S.target && S.target.closest ? S.target : null;
      const lab = t && t.closest("[data-cursor]");
      label.textContent = lab ? lab.dataset.cursor : "";
      ring.classList.toggle("label", !!lab);
      ring.classList.toggle("hover", !!t && !lab && !!t.closest("a,button,summary,.card"));
      const typing = !!t && !!t.closest("input,textarea,select");
      dot.style.opacity = ring.style.opacity = typing ? 0 : 1;
    }
  });
  $$(".magnetic").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px,${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
    });
    b.addEventListener("pointerleave", () => (b.style.transform = ""));
  });
}

/* ---------- Marquee reacts to scroll speed and direction ---------- */
(function marquee() {
  const track = $("#marquee"), wrap = track.parentElement;
  track.innerHTML += track.innerHTML;
  let x = 0, dir = -1, half = track.scrollWidth / 2, lastSkew = 99;
  addEventListener("resize", () => (half = track.scrollWidth / 2));
  ticks.push((dt) => {
    if (Math.abs(S.vel) > 0.05) dir = S.vel > 0 ? -1 : 1;
    x += dir * (reduce ? 0 : 60 + Math.abs(S.vel) * 900) * dt;
    if (x <= -half) x += half; if (x > 0) x -= half;
    track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    const skew = -1.5 + clamp(S.vel, -1, 1) * -3;
    if (Math.abs(skew - lastSkew) > 0.05) { wrap.style.transform = `skewY(${skew.toFixed(2)}deg)`; lastSkew = skew; }
  });
})();

/* ---------- Process timeline fills as you scroll ---------- */
(function timeline() {
  const tl = $("#timeline"), steps = $$(".step", tl); let lastP = -1;
  ticks.push(() => {
    const p = clamp((scrollY + innerHeight * 0.62 - M.tlTop) / Math.max(1, M.tlH), 0, 1);
    if (Math.abs(p - lastP) < 0.003) return;
    lastP = p;
    tl.style.setProperty("--p", p.toFixed(3));
    steps.forEach((s, i) => s.classList.toggle("on", p > (i + 0.35) / steps.length - 0.02));
  });
})();

/* ---------- Before / After slider (drag, keyboard, or just scroll) ---------- */
(function compare() {
  const ba = $("#ba"), handle = $("#baHandle");
  let pos = 100, user = false, drag = false, crossed = false;
  function setPos(v) {
    pos = clamp(v, 0, 100);
    ba.style.setProperty("--p", pos.toFixed(1));
    if (pos < 55 && !crossed) {                // the "reveal" moment: blast!
      crossed = true;
      const r = ba.getBoundingClientRect();
      const x = r.left + (r.width * pos) / 100, y = r.top + r.height / 2;
      sparks(x, y, 26); S.blastAt(x, y, 1.1);
    } else if (pos > 92) crossed = false;
  }
  const fromEvent = (e) => { const r = ba.getBoundingClientRect(); setPos(((e.clientX - r.left) / r.width) * 100); };
  ba.addEventListener("pointerdown", (e) => { drag = user = true; ba.setPointerCapture(e.pointerId); fromEvent(e); });
  ba.addEventListener("pointermove", (e) => { if (drag) fromEvent(e); });
  const end = () => { drag = false; handle.setAttribute("aria-valuenow", Math.round(pos)); };
  ba.addEventListener("pointerup", end); ba.addEventListener("pointercancel", end);
  handle.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      user = true; setPos(pos + (e.key === "ArrowLeft" ? -6 : 6)); handle.setAttribute("aria-valuenow", Math.round(pos)); e.preventDefault();
    }
  });
  ticks.push(() => {
    if (user) return;
    // scroll reveals the "after": handle slides from right (before) to left (after)
    const t = clamp((scrollY + innerHeight * 0.95 - M.baTop) / (innerHeight * 0.75), 0, 1);
    const v = reduce ? 10 : 100 - 90 * ease(t);
    if (Math.abs(v - pos) > 0.25) setPos(v);
  });
})();

/* ---------- 3D ring carousel (drag, buttons, auto-spin) ---------- */
(function ring() {
  const stage = $("#stage"), el = $("#ring"), cards = $$(".rcard", el), n = cards.length;
  let angle = 0, vel = 0, snap = null, dragging = false, lastX = 0, hover = false, inView = true, radius = 300;
  const step = 360 / n, op = cards.map(() => -1);
  function layout() {
    const w = cards[0].offsetWidth;
    radius = Math.round(w * 1.12);
    cards.forEach((c, i) => (c.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`));
  }
  layout(); addEventListener("resize", layout);
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; stage.classList.toggle("off", !inView); }).observe(stage);
  stage.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; snap = null; vel = 0; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener("pointermove", (e) => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; angle += dx * 0.38; vel = dx * 0.38; });
  const end = () => (dragging = false);
  stage.addEventListener("pointerup", end); stage.addEventListener("pointercancel", end);
  stage.addEventListener("pointerenter", () => (hover = true)); stage.addEventListener("pointerleave", () => (hover = false));
  const go = (d) => { snap = Math.round(angle / step) * step + d * step; };
  $("#next").addEventListener("click", () => go(-1));
  $("#prev").addEventListener("click", () => go(1));
  ticks.push((dt) => {
    if (!inView) return;
    if (snap !== null) { angle += (snap - angle) * Math.min(1, dt * 7); if (Math.abs(snap - angle) < 0.05) { angle = snap; snap = null; } }
    else if (!dragging) {
      angle += vel; vel *= 0.94;
      if (!reduce && !hover && Math.abs(vel) < 0.05) angle += dt * 9;
    }
    el.style.transform = `translateZ(${-radius}px) rotateY(${angle.toFixed(2)}deg)`;
    cards.forEach((c, i) => {
      const f = Math.cos(((i * step + angle) * Math.PI) / 180);
      const o = Math.round((0.25 + 0.75 * clamp(f * 1.3, 0, 1)) * 20) / 20;
      if (o !== op[i]) { op[i] = o; c.style.opacity = o; }
    });
  });
})();

/* ======================================================================
   WEBGL 3D ENGINE (no libraries): thousands of instanced cubes that form
   3D text, morph into new shapes as you scroll, and blast on click.
   Quality adapts automatically so it stays smooth on weaker devices.
   Test other quality levels by adding ?q=1, ?q=2 or ?q=3 to the address.
   ====================================================================== */
async function startGL() {
  const canvas = $("#gl");
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("WebGL2 not supported");

  const small = innerWidth < 760;
  const params = new URLSearchParams(location.search);
  const COUNTS = [0, 3500, 6500, 10000], LAYERS = [0, 2, 3, 4], DPRCAP = [0, 1.25, 1.5, 2];
  let tier = clamp(+params.get("q") || (small ? 1 : 2), 1, 3);
  let N = COUNTS[tier];
  const FOV = (42 * Math.PI) / 180;

  /* ----- shaders ----- */
  const compile = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const program = (vs, fs) => {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  };
  const cubeVS = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 aV;
  layout(location=1) in vec3 aN;
  layout(location=2) in vec4 aFrom;
  layout(location=3) in vec4 aTo;
  layout(location=4) in vec4 aR;
  uniform mat4 uVP, uModel;
  uniform float uMix, uTime, uAssemble, uBurst, uVel, uRad;
  uniform vec2 uMouse, uSize, uShiftA, uShiftB, uWave, uDim, uWhite, uSwirl, uFlow;
  uniform vec3 uPA[3], uPB[3];
  uniform vec4 uBl[3];
  out vec3 vN; out vec3 vW; out vec3 vCol; out float vDim; out float vGlow;
  vec3 pal(float t, vec3 a, vec3 b, vec3 c){ return t < 0.5 ? mix(a, b, t*2.0) : mix(b, c, t*2.0 - 1.0); }
  // per-shape live motion: waves, galaxy spin (inner stars faster) and rocket exhaust flow
  vec3 anim(vec3 P, float tone, float swirl, float flow, float wave, float seed){
    P.y += sin(P.x*0.9 + uTime*1.2) * cos(P.z*0.9 + uTime*0.9) * 0.55 * wave;
    float ang = swirl * 1.6 * sin(uTime*0.35) / (0.6 + length(P.xz));
    float c = cos(ang), s = sin(ang);
    P.xz = mat2(c,-s,s,c) * P.xz;
    if(flow > 0.0 && tone > 0.8){
      float f = fract(seed*7.0 + uTime*0.8);
      P.y -= f*2.0;
      P.xz *= (1.0 - 0.75*f);
      P.x += sin(uTime*14.0 + seed*40.0)*0.04*f;
    }
    return P;
  }
  void main(){
    float t = clamp(uMix*1.7 - aR.x*0.7, 0.0, 1.0);
    float e = t*t*(3.0-2.0*t);
    vec3 A = anim(aFrom.xyz, aFrom.w, uSwirl.x, uFlow.x, uWave.x, aR.z);
    vec3 B = anim(aTo.xyz,   aTo.w,   uSwirl.y, uFlow.y, uWave.y, aR.z);
    vec3 dir = normalize(aR.yzw - 0.5 + 1e-3);
    vec3 p = mix(A, B, e);
    float arc = sin(e*3.14159265);
    float ang = arc * (aR.z-0.5) * 3.2;
    float cs = cos(ang), sn = sin(ang);
    p.xz = mat2(cs,-sn,sn,cs) * p.xz;                 // swirl while morphing
    p += dir * arc * (1.2 + 2.6*aR.y);                // fly outward while morphing
    float ai = clamp(uAssemble*1.6 - aR.x*0.6, 0.0, 1.0);
    ai = 1.0 - pow(1.0-ai, 3.0);
    p = mix(dir*(7.0+9.0*aR.w) + vec3(0.0,0.0,-6.0), p, ai);   // intro fly-in
    p += vec3(sin(uTime*0.8+aR.y*6.283), cos(uTime*0.7+aR.z*6.283), sin(uTime*0.6+aR.w*6.283)) * 0.025;
    vec3 outward = normalize(p + dir*0.3 + 1e-4);
    p += outward * abs(uVel) * aR.y * 0.8;
    p += outward * uBurst * (1.5 + 3.0*aR.z);
    vec3 wp = (uModel * vec4(p,1.0)).xyz + vec3(mix(uShiftA,uShiftB,e), 0.0);
    // click blasts: a shockwave ring plus an explosive core
    float bg = 0.0;
    for(int k=0;k<3;k++){
      float pw = uBl[k].w;
      if(pw > 0.0){
        vec2 d = wp.xy - uBl[k].xy; float dist = length(d); float age = uBl[k].z;
        float rr = (dist - age*8.0)*0.7;
        float f = (exp(-rr*rr)*exp(-age*1.3) + exp(-dist*0.8)*exp(-age*2.2)) * pw;
        float core = exp(-dist*0.8)*exp(-age*2.2) * pw;
        wp.xy += normalize(d + 1e-4)*f*2.0 + dir.xy*core*2.5;
        wp.z  += f*(1.5 + aR.z*2.5) + abs(dir.z)*core*3.0;
        bg = max(bg, f);
      }
    }
    // mouse pushes cubes away
    vec2 dm = wp.xy - uMouse;
    float f2 = smoothstep(uRad, 0.0, length(dm));
    wp.xy += normalize(dm + 1e-4) * f2 * uRad * 0.3;
    wp.z += f2 * 0.7;
    float s = mix(uSize.x, uSize.y, e) * (0.9+0.1*aR.w) * (1.0+uBurst*0.6+bg*0.9) * mix(0.15,1.0,ai);
    wp += (uModel * vec4(aV*s, 0.0)).xyz;
    gl_Position = uVP * vec4(wp, 1.0);
    vN = mat3(uModel) * aN; vW = wp;
    float wh = mix(uWhite.x, uWhite.y, e);
    vec3 col = mix(pal(aFrom.w, uPA[0], uPA[1], uPA[2]), pal(aTo.w, uPB[0], uPB[1], uPB[2]), e);
    vCol = mix(col, vec3(0.93,0.97,1.0), step(aR.w, wh));
    vDim = mix(uDim.x, uDim.y, e);
    float flame = step(0.8, mix(aFrom.w, aTo.w, e)) * mix(uFlow.x, uFlow.y, e);
    vGlow = pow(0.5 + 0.5*sin(wp.x*0.7 - wp.y*0.4 - uTime*1.6), 10.0) + bg*1.4 + flame*(0.5 + 0.5*sin(uTime*12.0 + aR.z*30.0))*0.8;
  }`;
  const cubeFS = `#version 300 es
  precision mediump float;
  in vec3 vN; in vec3 vW; in vec3 vCol; in float vDim; in float vGlow;
  uniform vec3 uCam;
  out vec4 o;
  void main(){
    vec3 N = normalize(vN), V = normalize(uCam - vW);
    float d = max(dot(N, vec3(0.3,0.6,0.74)), 0.0)*0.75 + 0.3;
    float rim = pow(1.0 - max(dot(N,V),0.0), 2.5);
    vec3 c = vCol*d + rim*vec3(0.15,0.55,1.0)*0.9 + vGlow*vec3(0.4,0.9,1.0)*0.5;
    float fog = clamp((length(uCam - vW) - (uCam.z - 3.0)) / 10.0, 0.0, 1.0);   // far cubes fade: gives depth
    o = vec4(c * vDim * mix(1.0, 0.3, fog), 1.0);
  }`;
  const starVS = `#version 300 es
  precision highp float;
  layout(location=0) in vec4 aS;
  uniform mat4 uVP; uniform float uTime, uScroll, uDpr;
  out float vA;
  void main(){
    vec3 p = aS.xyz;
    p.y = mod(p.y + uScroll*0.0035*(1.0+aS.w) + 12.0, 24.0) - 12.0;
    p.x += sin(uTime*0.1 + aS.w*20.0)*0.3;
    gl_Position = uVP * vec4(p,1.0);
    gl_PointSize = (2.0 + aS.w*2.5) * uDpr * (9.0 / max(gl_Position.w, 1.0));
    vA = 0.25 + 0.55*(0.5+0.5*sin(uTime*2.0 + aS.w*50.0));
  }`;
  const starFS = `#version 300 es
  precision mediump float;
  in float vA; out vec4 o;
  void main(){ float a = smoothstep(0.5, 0.0, length(gl_PointCoord-0.5))*vA; o = vec4(vec3(0.5,0.8,1.0)*a, a); }`;
  const pCube = program(cubeVS, cubeFS), pStar = program(starVS, starFS);
  const U = (p, names) => Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)]));
  const uc = U(pCube, ["uVP","uModel","uMix","uTime","uAssemble","uBurst","uVel","uRad","uMouse","uSize","uShiftA","uShiftB","uWave","uDim","uWhite","uSwirl","uFlow","uPA","uPB","uCam","uBl"]);
  const us = U(pStar, ["uVP","uTime","uScroll","uDpr"]);

  /* ----- one cube (24 vertices, 36 indices, outward-facing so back faces can be culled) ----- */
  const verts = [], idx = [];
  [[0,1,2],[1,2,0],[2,0,1]].forEach(([a,b,c]) => [-1,1].forEach((sgn) => {
    const n = [0,0,0]; n[a] = sgn;
    const corner = (i,j) => { const p = [0,0,0]; p[a] = 0.5*sgn; p[b] = i*0.5; p[c] = j*0.5; return p; };
    let q = [corner(-1,-1), corner(1,-1), corner(1,1), corner(-1,1)];
    const u = q[1].map((v,k) => v - q[0][k]), w = q[2].map((v,k) => v - q[0][k]);
    const cr = [u[1]*w[2]-u[2]*w[1], u[2]*w[0]-u[0]*w[2], u[0]*w[1]-u[1]*w[0]];
    if (cr[0]*n[0] + cr[1]*n[1] + cr[2]*n[2] < 0) q = q.reverse();
    const base = verts.length / 6;
    q.forEach((p) => verts.push(...p, ...n));
    idx.push(base, base+1, base+2, base, base+2, base+3);
  }));
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const cubeBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  const idxBuf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  const fromBuf = gl.createBuffer(), toBuf = gl.createBuffer(), randBuf = gl.createBuffer();
  [[fromBuf,2],[toBuf,3]].forEach(([b,loc]) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(loc, 1);
  });
  gl.bindBuffer(gl.ARRAY_BUFFER, randBuf);
  gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(4, 1);
  function allocate() {                       // (re)creates the per-cube buffers for the current N
    gl.bindVertexArray(vao);
    [fromBuf, toBuf].forEach((b) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, N*16, gl.DYNAMIC_DRAW); });
    gl.bindBuffer(gl.ARRAY_BUFFER, randBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(N*4).map(() => Math.random()), gl.STATIC_DRAW);
  }
  allocate();

  /* ----- background stars ----- */
  const starVAO = gl.createVertexArray(); gl.bindVertexArray(starVAO);
  const SN = small ? 500 : 1000, stars = new Float32Array(SN*4);
  for (let i = 0; i < SN; i++) stars.set([(Math.random()-.5)*40, (Math.random()-.5)*24, -16 + Math.random()*18, Math.random()], i*4);
  const starBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, starBuf); gl.bufferData(gl.ARRAY_BUFFER, stars, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);

  /* ----- shapes: every shape is N points: x, y, z and a "tone" (0..1) that picks its colour ----- */
  function finish(arr) {                     // sort left-to-right so morphs look organised
    const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => arr[a*4] - arr[b*4]);
    const out = new Float32Array(N*4);
    order.forEach((k, i) => { out[i*4] = arr[k*4]; out[i*4+1] = arr[k*4+1]; out[i*4+2] = arr[k*4+2]; out[i*4+3] = arr[k*4+3]; });
    return out;
  }
  const rnd = Math.random;
  function pickParts(parts) {                // choose a weighted random part and sample a point from it
    const total = parts.reduce((s, p) => s + p[0], 0);
    return () => { let r = rnd() * total; for (const p of parts) { r -= p[0]; if (r <= 0) return p[1](); } return parts[0][1](); };
  }
  function textShape(lines, worldW) {
    const fontPx = 240, family = '"Chakra Petch","Arial Black",Impact,sans-serif';
    const c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true });
    const setFont = () => { x.font = `700 ${fontPx}px ${family}`; if ("letterSpacing" in x) x.letterSpacing = fontPx*0.05 + "px"; };
    setFont();
    const textW = Math.max(...lines.map((l) => x.measureText(l).width));
    const W = Math.ceil(textW + 60), lh = fontPx*1.05, H = Math.ceil(lh*lines.length + 60);
    c.width = W; c.height = H; setFont();
    x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle";
    lines.forEach((l, i) => x.fillText(l, W/2, 30 + lh*(i + 0.5)));
    const d = x.getImageData(0, 0, W, H).data;
    let m = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) m++;
    const LZ = LAYERS[tier], k = Math.sqrt((m * LZ) / N);
    const cells = [];
    for (let yy = k/2; yy < H; yy += k) for (let xx = k/2; xx < W; xx += k)
      if (d[((yy|0)*W + (xx|0))*4 + 3] > 128) cells.push(xx, yy);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;                 // centre on the real ink, not the text box
    for (let i = 0; i < cells.length; i += 2) { x0 = Math.min(x0, cells[i]); x1 = Math.max(x1, cells[i]); y0 = Math.min(y0, cells[i+1]); y1 = Math.max(y1, cells[i+1]); }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const u = worldW / (x1 - x0 + k), total = (cells.length/2) * LZ;
    const order = Array.from({ length: total }, (_, i) => i);
    for (let i = total - 1; i > 0; i--) { const j = (rnd()*(i+1))|0; [order[i], order[j]] = [order[j], order[i]]; }
    const arr = new Float32Array(N*4);
    for (let i = 0; i < N; i++) {
      const id = i < total ? order[i] : order[(rnd()*total)|0];
      const cell = (id / LZ) | 0, layer = id % LZ;
      arr[i*4] = (cells[cell*2] - cx) * u;
      arr[i*4+1] = -(cells[cell*2+1] - cy) * u;
      arr[i*4+2] = (layer - (LZ-1)/2) * k * u;
      arr[i*4+3] = rnd();
    }
    return { pts: finish(arr), size: k * u * 0.95, white: 0.62, h: (y1 - y0 + k) * u };
  }
  function galaxyShape() {                   // a spiral galaxy: glowing core, three arms, violet edges
    const arr = new Float32Array(N*4), arms = 3, R = 3.3;
    for (let i = 0; i < N; i++) {
      let x, y, z, tone;
      if (i < N*0.14) {
        const a = rnd()*6.283, b = Math.acos(2*rnd()-1), r = Math.pow(rnd(), 1.8)*0.9;
        x = Math.sin(b)*Math.cos(a)*r; y = Math.cos(b)*r*0.6; z = Math.sin(b)*Math.sin(a)*r; tone = 0.02 + rnd()*0.1;
      } else {
        const r = 0.4 + Math.pow(rnd(), 0.75) * R, arm = (rnd()*arms)|0;
        const th = arm*(Math.PI*2/arms) + r*1.05 + (rnd()-.5)*(0.25 + r*0.12);
        x = Math.cos(th)*r; z = Math.sin(th)*r; y = (rnd()-.5)*0.22*Math.exp(-r*0.25);
        tone = Math.min(1, (r/R)*0.85 + 0.12);
      }
      arr.set([x,y,z,tone], i*4);
    }
    return { pts: finish(arr), size: 0.05, white: 0.18, spin: 0.06, swirl: 0.7, tilt: 0.6 };
  }
  function browserShape() {                  // a website, drawn in cubes and "exploded" into layers
    const W = 2.4, Hh = 1.55, sc = 1.35, J = () => (rnd()-.5)*0.03;
    const fill = (x0,y0,x1,y1,z,tone) => () => [x0+(x1-x0)*rnd(), y0+(y1-y0)*rnd(), z, tone+(rnd()-.5)*0.08];
    const edge = (x0,y0,x1,y1,z,tone) => () => {
      const w = x1-x0, h = y1-y0, t = rnd()*2*(w+h); let x, y;
      if (t < w) { x = x0+t; y = y0; } else if (t < w+h) { x = x1; y = y0+t-w; } else if (t < 2*w+h) { x = x1-(t-w-h); y = y1; } else { x = x0; y = y1-(t-2*w-h); }
      return [x+J(), y+J(), z, tone];
    };
    const disc = (cx,cy,r,z,tone) => () => { const a = rnd()*6.283, rr = Math.sqrt(rnd())*r; return [cx+Math.cos(a)*rr, cy+Math.sin(a)*rr, z, tone]; };
    const pick = pickParts([
      [16, edge(-W,-Hh,W,Hh,0,0.45)],            // window frame
      [3,  fill(-W,1.03,W,1.06,0,0.45)],         // title bar line
      [0.4, disc(-2.1,1.3,0.07,0.06,1)], [0.4, disc(-1.88,1.3,0.07,0.06,1)], [0.4, disc(-1.66,1.3,0.07,0.06,1)],
      [4,  edge(-1.3,1.18,1.9,1.42,0.04,0.3)],   // address bar
      [8,  fill(-2.05,0.55,-0.1,0.72,0.12,0.95)],// headline
      [5,  fill(-2.05,0.25,-0.5,0.38,0.12,0.8)],
      [2,  fill(-2.05,-0.05,-0.2,0.02,0.12,0.6)], [2, fill(-2.05,-0.22,-0.35,-0.15,0.12,0.6)],
      [7,  fill(-2.05,-0.7,-0.8,-0.45,0.32,0.8)],// raised button
      [8,  edge(0.35,-0.45,2.1,0.85,0.2,0.55)],  // hero image
      [6,  fill(0.5,-0.3,1.95,0.7,0.1,0.18)],
      [5,  edge(-2.05,-1.4,-0.8,-0.95,0.1,0.6)], [5, edge(-0.55,-1.4,0.7,-0.95,0.1,0.6)], [5, edge(0.95,-1.4,2.1,-0.95,0.1,0.6)]
    ]);
    const arr = new Float32Array(N*4);
    for (let i = 0; i < N; i++) { const p = pick(); arr.set([p[0]*sc, p[1]*sc, p[2]*sc + (rnd()-.5)*0.04, p[3]], i*4); }
    return { pts: finish(arr), size: 0.052, white: 0.12, spin: 0.2, osc: 1 };
  }
  function rocketShape() {                   // rocket with a live flame (flame points stream downward in the shader)
    const ring = (y, r, tone, th) => () => { const a = rnd()*6.283, yy = y + (rnd()-.5)*(th||0); return [Math.cos(a)*r, yy, Math.sin(a)*r, tone]; };
    const pick = pickParts([
      [34, () => { const y = -1.0 + rnd()*2.4, a = rnd()*6.283; return [Math.cos(a)*0.55, y, Math.sin(a)*0.55, (Math.floor((y+1)*2.5) % 2) ? 0.03 : 0.22]; }],   // body with stripes
      [14, () => { const t = rnd(), a = rnd()*6.283, r = 0.55*(1-t); return [Math.cos(a)*r, 1.4 + t*1.3, Math.sin(a)*r, 0.45]; }],               // nose cone
      [5,  ring(0.6, 0.57, 0.5, 0.28)],                                                                                                       // window band
      [10, () => { const k = (rnd()*3)|0, a = k*2.0944; let u = rnd(), v = rnd(); if (u+v > 1) { u = 1-u; v = 1-v; }
                    const d = 0.55 + 0.75*v, y = 0.1 - 1.1*u - 1.3*v;                                           // triangular fin
                    const px = Math.cos(a)*d, pz = Math.sin(a)*d; return [px + Math.sin(a)*(rnd()-.5)*0.05, y, pz - Math.cos(a)*(rnd()-.5)*0.05, 0.5]; }],
      [3,  ring(-1.05, 0.38, 0.05, 0.12)],                                                                                                    // nozzle
      [26, () => { const a = rnd()*6.283, r = Math.sqrt(rnd())*0.32; return [Math.cos(a)*r, -1.08, Math.sin(a)*r, 0.84 + rnd()*0.16]; }]     // flame
    ]);
    const arr = new Float32Array(N*4);
    for (let i = 0; i < N; i++) { const p = pick(); arr.set([p[0]*0.95, p[1]*0.95 + 0.1, p[2]*0.95, p[3]], i*4); }
    return { pts: finish(arr), size: 0.06, white: 0.1, spin: 0.32, tilt: 0.5, flow: 1 };
  }
  function atomShape() {                     // nucleus, three electron orbits and glowing electrons
    const rot = (x, y, ph) => [x, y*Math.cos(ph), y*Math.sin(ph)];
    const orbit = (k) => () => { const t = rnd()*6.283, p = rot(3.2*Math.cos(t), 1.15*Math.sin(t), k*1.0472); return [p[0]+(rnd()-.5)*0.07, p[1]+(rnd()-.5)*0.07, p[2]+(rnd()-.5)*0.07, 0.5]; };
    const electron = (k) => () => { const t = 1.3 + k*2.1, c = rot(3.2*Math.cos(t), 1.15*Math.sin(t), k*1.0472);
      const a = rnd()*6.283, b = Math.acos(2*rnd()-1), r = Math.cbrt(rnd())*0.2; return [c[0]+Math.sin(b)*Math.cos(a)*r, c[1]+Math.cos(b)*r, c[2]+Math.sin(b)*Math.sin(a)*r, 1]; };
    const pick = pickParts([
      [16, () => { const a = rnd()*6.283, b = Math.acos(2*rnd()-1), r = Math.cbrt(rnd())*0.5; return [Math.sin(b)*Math.cos(a)*r, Math.cos(b)*r, Math.sin(b)*Math.sin(a)*r, 0.03]; }],
      [24, orbit(0)], [24, orbit(1)], [24, orbit(2)], [4, electron(0)], [4, electron(1)], [4, electron(2)]
    ]);
    const arr = new Float32Array(N*4);
    for (let i = 0; i < N; i++) arr.set(pick(), i*4);
    return { pts: finish(arr), size: 0.055, white: 0.1, spin: 0.3, tilt: 0.3 };
  }
  function dnaShape() {                      // double helix: cyan strand, pink strand, green rungs
    const arr = new Float32Array(N*4), H = 5.6, R = 1.2, turns = 3.2, nStrand = Math.floor(N*0.72);
    for (let i = 0; i < N; i++) {
      let x, y, z, tone;
      if (i < nStrand) { const s = i % 2, t = rnd(), a = t*Math.PI*2*turns + s*Math.PI, rr = rnd()*0.16, b = rnd()*6.283;
        x = Math.cos(a)*R + Math.cos(b)*rr; z = Math.sin(a)*R + Math.sin(b)*rr; y = (t-.5)*H + Math.sin(b)*rr; tone = s ? 0.02 : 0.98; }
      else { const rung = Math.floor(rnd()*26)/26, a = rung*Math.PI*2*turns, f = rnd()*2-1;
        x = Math.cos(a)*R*f; z = Math.sin(a)*R*f; y = (rung-.5)*H + (rnd()-.5)*0.08; tone = 0.5; }
      arr.set([x,y,z,tone], i*4);
    }
    return { pts: finish(arr), size: 0.07, white: 0.1, spin: 0.35 };
  }

/* ----- layout (depends on screen shape) ----- */
  const PAL = {
    brand:  [[.04,.42,1],[.09,.83,1],[.55,.93,1]],
    galaxy: [[1,.93,.78],[.18,.55,1],[.6,.3,1]],
    browser:[[.04,.42,1],[.09,.83,1],[.93,.97,1]],
    rocket: [[.92,.96,1],[.09,.83,1],[1,.5,.12]],
    atom:   [[.93,.97,1],[.09,.83,1],[.2,1,.55]],      // neon-green electrons
    dna:    [[.09,.83,1],[.24,1,.56],[1,.38,.8]]       // cyan / neon green / pink
  };
  const BG = { base: [0.016,0.027,0.05], galaxy: [0.03,0.014,0.06], rocket: [0.012,0.02,0.045], dna: [0.026,0.018,0.055] };
  let portrait = innerWidth / innerHeight < 1.05;
  let shapes = [], loaded = -1;
  function build() {
    portrait = innerWidth / innerHeight < 1.05;
    const dflt = (s, o) => Object.assign({ spin: 0, osc: 0, swirl: 0, flow: 0, wave: 0, tilt: 0, calm: 0, bg: BG.base, pal: PAL.brand }, s, o);
    const hero   = dflt(portrait ? textShape(["TATVA", "WEBS"], 7.4) : textShape(["TATVA WEBS"], 10.2), { shift: [0, portrait ? 2.6 : 1.0], dim: 1, calm: 0.75 });
    const galaxy = dflt(galaxyShape(),  { shift: [0, portrait ? 1.5 : 0], dim: portrait ? 0.6 : 0.85, pal: PAL.galaxy, bg: BG.galaxy });
    const web    = dflt(browserShape(), { shift: [0, portrait ? 1.5 : 0.2], dim: portrait ? 0.4 : 0.55, pal: PAL.browser });
    const rocket = dflt(rocketShape(),  { shift: [portrait ? 0 : 3.4, portrait ? 1.5 : 0], dim: portrait ? 0.4 : 0.95, pal: PAL.rocket, bg: BG.rocket });
    const atom   = dflt(atomShape(),    { shift: [0, portrait ? 1.5 : -1.3], dim: portrait ? 0.45 : 0.85, pal: PAL.atom });
    const dna    = dflt(dnaShape(),     { shift: [0, portrait ? 1.5 : 0], dim: portrait ? 0.35 : 0.5, pal: PAL.dna, bg: BG.dna });
    const qmark  = dflt(textShape(["?"], portrait ? 4.2 : 3.2), { shift: [portrait ? 0 : 3.8, portrait ? 1.5 : 0.3], dim: portrait ? 0.4 : 0.9, spin: 0, osc: 1 });
    const talk   = dflt(portrait ? textShape(["LET'S", "TALK"], 3.9) : textShape(["LET'S TALK"], 7.4), { shift: [0, portrait ? 6.4 : 2.2], dim: 1, calm: 0.9 });
    shapes = [hero, galaxy, web, rocket, atom, dna, qmark, talk];
    shapes.forEach((s) => { s.palF = new Float32Array(s.pal.flat()); });
    loaded = -1;
  }
  
try { await Promise.race([document.fonts.load('700 100px "Chakra Petch"'), new Promise((r) => setTimeout(r, 1200))]); } catch (e) {}
  build();

  /* ----- matrices ----- */
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k*4+r]*b[c*4+k]; o[c*4+r] = s; } return o; };
  const rotX = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]); };
  const rotY = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]); };
  let talkS = 1;
  const formEl = document.getElementById("form");
  let VP, camZ = 9, halfH = 4, halfW = 6, dpr = 1, dprScale = 1;
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, DPRCAP[tier]) * dprScale;
    canvas.width = Math.max(1, Math.floor(innerWidth * dpr)); canvas.height = Math.max(1, Math.floor(innerHeight * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
    const aspect = innerWidth / innerHeight, needW = aspect < 1.05 ? 8.6 : 12.6;
    camZ = Math.max(needW / (2 * Math.tan(FOV/2) * aspect), 7.5);
    halfH = Math.tan(FOV/2) * camZ; halfW = halfH * aspect;
    const t = 1 / Math.tan(FOV/2), nf = 1 / (0.1 - 60);
    const P = new Float32Array([t/aspect,0,0,0, 0,t,0,0, 0,0,(60+0.1)*nf,-1, 0,0,2*60*0.1*nf,0]);
    VP = mul(P, new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,-camZ,1]));
    if ((innerWidth / innerHeight < 1.05) !== portrait) build();
  }
  resize(); addEventListener("resize", resize);
  function upload(buf, shape) { gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, shape.pts, gl.DYNAMIC_DRAW); }

  /* ----- blasts (up to 3 at once) ----- */
  const t0 = performance.now(), bl = new Float32Array(12), blStart = [-99, -99, -99], blPow = [0, 0, 0];
  let blNext = 0;
  S.blastAt = (px, py, power = 1) => {
    if (reduce) return;
    const k = blNext++ % 3;
    bl[k*4] = ((px / innerWidth) * 2 - 1) * halfW;
    bl[k*4+1] = -((py / innerHeight) * 2 - 1) * halfH;
    blStart[k] = (performance.now() - t0) / 1000; blPow[k] = power;
  };

  /* ----- adaptive quality: if frames are slow, use fewer cubes / lower resolution ----- */
  let ema = 16, slowFor = 0, lastTierChange = 0;
  function adapt(rawMs, nowMs) {
    if (rawMs > 250) return;                   // ignore tab switches
    ema += (rawMs - ema) * 0.08;
    if (nowMs - t0 < 5000 || nowMs - lastTierChange < 2500) return;
    slowFor = ema > 27 ? slowFor + rawMs : 0;
    if (slowFor > 1400) {
      slowFor = 0; lastTierChange = nowMs;
      if (tier > 1) { tier--; N = COUNTS[tier]; allocate(); build(); resize(); console.info("Tatva 3D: quality lowered to", tier); }
      else if (dprScale > 0.7) { dprScale *= 0.85; resize(); console.info("Tatva 3D: resolution lowered"); }
      ema = 16;
    }
  }

  /* ----- animation ----- */
  let assemble = reduce ? 1 : 0, assembling = false, assembleStart = 0, autoAngle = 0, curSmooth = 0, lastNow = t0, lastY = scrollY, introBlast = false;
  S.startAssemble = () => { if (reduce) return; assembling = true; assembleStart = performance.now(); };
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);

  function sectionProgress() {               // fractional index of the section the 3D scene should show
    const trigger = innerHeight * 0.85, span = innerHeight * 0.55;
    for (let i = 0; i < sections.length - 1; i++) {
      const top = tops[i + 1] - scrollY;
      if (top > trigger) return i;
      if (top > trigger - span) return i + clamp((trigger - top) / span, 0, 1);
    }
    return sections.length - 1;
  }

  return function frame(now) {
    const raw = now - lastNow, dt = Math.min(0.05, raw / 1000); lastNow = now;
    adapt(raw, now);
    const time = (now - t0) / 1000;
    const target = sectionProgress();
    const diff = target - curSmooth;
    curSmooth += diff * Math.min(1, dt * (3 + Math.abs(diff) * 2.5));
    if (Math.abs(target - curSmooth) < 0.0005) curSmooth = target;
    S.cur = curSmooth;
    const from = clamp(Math.floor(curSmooth), 0, shapes.length - 1), to = Math.min(from + 1, shapes.length - 1);
    const mix = curSmooth - from;
    if (from !== loaded) { upload(fromBuf, shapes[from]); upload(toBuf, shapes[to]); loaded = from; }
    const A = shapes[from], B = shapes[to], e = mix * mix * (3 - 2 * mix);

    if (assembling) {
      assemble = clamp((now - assembleStart) / 2800, 0, 1);
      if (assemble >= 1) { assembling = false; if (!introBlast) { introBlast = true; S.blastAt(innerWidth/2, innerHeight*0.36, 0.7); } }
    }
    S.smx += (S.mx - S.smx) * Math.min(1, dt * 4); S.smy += (S.my - S.smy) * Math.min(1, dt * 4);
    const spin = lerp(A.spin, B.spin, e), osc = lerp(A.osc, B.osc, e), spinW = clamp(spin * 4, 0, 1) * (1 - osc);
    if (!reduce) autoAngle = ((autoAngle + dt * spin + Math.PI) % (Math.PI * 2)) - Math.PI;
    const sway = reduce ? 0 : Math.sin(time * 0.5) * 0.1 * (1 - clamp(spinW + osc, 0, 1));
    const calm = 1 - lerp(A.calm, B.calm, e);
    if (A === shapes[7] || B === shapes[7]) {   // keep "LET'S TALK" glued just above the form, on any screen size
      const T = shapes[7], ppu = innerHeight / (2 * halfH), hdr = innerWidth < 700 ? 60 : 68;
      const ft = formEl ? formEl.getBoundingClientRect().top : innerHeight * 0.4;
      const avail = ft - 20 - (hdr + 8);                         // free band between header and form
      talkS = avail < 40 ? 0.001 : clamp(avail / (T.h * ppu), 0.3, 1);
      const hpx = T.h * ppu * talkS, cy = hdr + 8 + (avail - hpx) / 2 + hpx / 2;
      T.shift[0] = 0; T.shift[1] = (innerHeight / 2 - cy) / ppu;
    } else talkS = 1;
    const T7 = shapes[7], scA = A === T7 ? talkS : 1, scB = B === T7 ? talkS : 1, sc = lerp(scA, scB, e);
    const ry = S.smx * 0.3 * calm + autoAngle * spinW + (reduce ? 0 : Math.sin(time * 0.45) * 0.7 * osc) + sway;
    const rx = -S.smy * 0.28 * calm + lerp(A.tilt, B.tilt, e) + 0.12 * spinW;
    const model = mul(rotX(rx), rotY(ry));
    for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) model[c*4+r] *= sc;

    const b = clamp((now - S.burstT) / 1100, 0, 1), burst = b < 1 ? Math.sin(b * Math.PI) ** 1.6 : 0;
    S.vel += (clamp((scrollY - lastY) / Math.max(dt, 0.001) / 2600, -1.5, 1.5) - S.vel) * Math.min(1, dt * 6);
    lastY = scrollY;
    for (let k = 0; k < 3; k++) {
      const age = time - blStart[k];
      if (age < 2.6) { bl[k*4+2] = age; bl[k*4+3] = blPow[k]; } else bl[k*4+3] = 0;
    }

    gl.clearColor(lerp(A.bg[0], B.bg[0], e), lerp(A.bg[1], B.bg[1], e), lerp(A.bg[2], B.bg[2], e), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(pStar); gl.bindVertexArray(starVAO);
    gl.uniformMatrix4fv(us.uVP, false, VP); gl.uniform1f(us.uTime, time); gl.uniform1f(us.uScroll, scrollY); gl.uniform1f(us.uDpr, dpr);
    gl.drawArrays(gl.POINTS, 0, SN);
    gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.CULL_FACE);

    gl.useProgram(pCube); gl.bindVertexArray(vao);
    gl.uniformMatrix4fv(uc.uVP, false, VP); gl.uniformMatrix4fv(uc.uModel, false, model);
    gl.uniform1f(uc.uMix, mix); gl.uniform1f(uc.uTime, reduce ? 0 : time); gl.uniform1f(uc.uAssemble, assemble);
    gl.uniform1f(uc.uBurst, burst); gl.uniform1f(uc.uVel, reduce ? 0 : S.vel);
    gl.uniform1f(uc.uRad, fine ? 1.0 : 0.001);
    gl.uniform2f(uc.uMouse, S.smx * halfW, S.smy * halfH);
    gl.uniform2f(uc.uSize, A.size * sc, B.size * sc);
    gl.uniform2f(uc.uShiftA, A.shift[0], A.shift[1]); gl.uniform2f(uc.uShiftB, B.shift[0], B.shift[1]);
    gl.uniform2f(uc.uWave, A.wave, B.wave); gl.uniform2f(uc.uDim, A.dim, B.dim); gl.uniform2f(uc.uWhite, A.white, B.white);
    gl.uniform3f(uc.uCam, 0, 0, camZ);
    gl.uniform2f(uc.uSwirl, A.swirl, B.swirl); gl.uniform2f(uc.uFlow, A.flow, B.flow);
    gl.uniform3fv(uc.uPA, A.palF); gl.uniform3fv(uc.uPB, B.palF);
    gl.uniform4fv(uc.uBl, bl);
    gl.drawElementsInstanced(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0, N);
  };
}

/* ---------- Main loop ---------- */
(function boot() {
  const loader = $("#loader"), countEl = $("#count"), bar = $("#loaderBar");
  const dots = $$("#dots a"), navLinks = $$(".nav a[data-go]:not(.nav-cta)");
  let progress = 0, ready = false, renderGL = null, finished = false, lastIdx = -1;
  const startT = performance.now();

  startGL().then((fn) => { renderGL = fn; ready = true; }).catch((err) => {
    console.warn("3D scene disabled:", err.message);
    root.classList.add("no-gl"); ready = true;
  });

  function finish() {
    if (finished) return; finished = true;
    loader.classList.add("done");
    document.body.classList.add("loaded");
    if (S.startAssemble) S.startAssemble();
    $$(".hero .reveal").forEach((el, i) => setTimeout(() => el.classList.add("in"), 900 + i * 160));
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!finished) {
      const wanted = ready ? 100 : Math.min(90, ((now - startT) / 1800) * 90);
      progress += (wanted - progress) * Math.min(1, dt * 5) + 0.3;
      progress = Math.min(progress, wanted);
      countEl.textContent = Math.round(progress); bar.style.width = progress + "%";
      if (progress >= 99.5 && ready && now - startT > 900) finish();
      if (now - startT > 7000) finish();
    }
    ticks.forEach((fn) => fn(dt));
    if (renderGL) renderGL(now);
    const idx = Math.round(S.cur);
    if (idx !== lastIdx) {                      // only touch the DOM when the section changes
      lastIdx = idx;
      dots.forEach((d, i) => d.classList.toggle("on", i === idx));
      const id = (sections[idx] || {}).id;
      navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();