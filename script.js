/* ========= 1. PUT YOUR LINKS HERE ========= */
const LINKS = {
  instagram: "https://www.instagram.com/tatva_webs/",   // e.g. "https://www.instagram.com/yourpage"
  youtube:   "https://www.youtube.com/@tatva_webs_official",   // e.g. "https://www.youtube.com/@yourchannel"
  whatsapp:  "https://wa.me/919916732112",   // e.g. "https://wa.me/91XXXXXXXXXX"
  linkedin:  "",   // e.g. "https://www.linkedin.com/company/yourpage"
  gmail:     "tatvawebs@gmail.com"    // only the address, e.g. "yourname@gmail.com"
};
/* ========================================== */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
root.classList.add("js");
$("#year").textContent = new Date().getFullYear();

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

/* ---------- Shared state ---------- */
const S = {
  mx: 0, my: 0,          // mouse in -1..1
  smx: 0, smy: 0,        // smoothed
  vel: 0,                // smoothed scroll velocity
  burstT: -10,           // time the last burst started
  cur: 0                 // current fractional section index
};
const sections = ["#home", "#services", "#process", "#why", "#faq", "#contact"].map((s) => $(s));
const ticks = [];        // functions run every animation frame

addEventListener("pointermove", (e) => {
  S.mx = (e.clientX / innerWidth) * 2 - 1;
  S.my = -((e.clientY / innerHeight) * 2 - 1);
  S.px = e.clientX; S.py = e.clientY;
}, { passive: true });

/* ---------- 3D page transition (shutter panels + cube burst) ---------- */
let busy = false;
function transitionTo(action) {
  if (reduce || busy) { action(); return; }
  busy = true;
  S.burstT = performance.now() / 1000;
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
  transitionTo(() => scrollTo({ top: target.id === "home" ? 0 : target.getBoundingClientRect().top + scrollY, behavior: "instant" }));
}));

/* ---------- Scroll progress, header, velocity ---------- */
let lastY = scrollY;
function onScroll() {
  const max = root.scrollHeight - innerHeight;
  $("#progress").style.transform = `scaleX(${max ? scrollY / max : 0})`;
  $("#header").classList.toggle("scrolled", scrollY > 30);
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
$$(".reveal, .split").forEach((el) => io.observe(el));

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
  let rx = -100, ry = -100;
  addEventListener("pointermove", (e) => {
    root.classList.add("has-cursor");
    dot.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
    const lab = e.target.closest("[data-cursor]");
    label.textContent = lab ? lab.dataset.cursor : "";
    ring.classList.toggle("label", !!lab);
    ring.classList.toggle("hover", !lab && !!e.target.closest("a,button,summary,.card"));
    const typing = !!e.target.closest("input,textarea,select");
    dot.style.opacity = ring.style.opacity = typing ? 0 : 1;
  });
  ticks.push(() => {
    rx += ((S.px ?? -100) - rx) * 0.17; ry += ((S.py ?? -100) - ry) * 0.17;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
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
  const track = $("#marquee");
  track.innerHTML += track.innerHTML;
  let x = 0, dir = -1;
  ticks.push((dt) => {
    if (Math.abs(S.vel) > 0.05) dir = S.vel > 0 ? -1 : 1;
    const half = track.scrollWidth / 2;
    x += dir * (reduce ? 0 : 60 + Math.abs(S.vel) * 900) * dt;
    if (x <= -half) x += half; if (x > 0) x -= half;
    track.style.transform = `translateX(${x}px)`;
    track.parentElement.style.transform = `skewY(${-1.5 + clamp(S.vel, -1, 1) * -3}deg)`;
  });
})();

/* ---------- Process timeline fills as you scroll ---------- */
(function timeline() {
  const tl = $("#timeline"), steps = $$(".step", tl);
  ticks.push(() => {
    const r = tl.getBoundingClientRect();
    const p = clamp((innerHeight * 0.62 - r.top) / r.height, 0, 1);
    tl.style.setProperty("--p", p.toFixed(3));
    steps.forEach((s, i) => s.classList.toggle("on", p > (i + 0.35) / steps.length - 0.02));
  });
})();

/* ---------- 3D ring carousel (drag, buttons, auto-spin) ---------- */
(function ring() {
  const stage = $("#stage"), el = $("#ring"), cards = $$(".rcard", el), n = cards.length;
  let angle = 0, vel = 0, snap = null, dragging = false, lastX = 0, hover = false, inView = true, radius = 300;
  const step = 360 / n;
  function layout() {
    const w = cards[0].offsetWidth;
    radius = Math.round(w * 1.12);
    cards.forEach((c, i) => (c.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`));
  }
  layout(); addEventListener("resize", layout);
  new IntersectionObserver(([e]) => (inView = e.isIntersecting)).observe(stage);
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
    el.style.transform = `translateZ(${-radius}px) rotateY(${angle}deg)`;
    cards.forEach((c, i) => {
      const f = Math.cos(((i * step + angle) * Math.PI) / 180);
      c.style.opacity = (0.25 + 0.75 * clamp(f * 1.3, 0, 1)).toFixed(2);
    });
  });
})();

/* ======================================================================
   WEBGL 3D ENGINE (no libraries): thousands of instanced cubes that form
   3D text and morph into new 3D shapes as you scroll.
   ====================================================================== */
const dots = $$("#dots a");
let glOK = false;

function sectionProgress() {
  // fractional index of the section the 3D scene should be showing
  const trigger = innerHeight * 0.85, span = innerHeight * 0.55;
  for (let i = 0; i < sections.length - 1; i++) {
    const top = sections[i + 1].getBoundingClientRect().top;
    if (top > trigger) return i + clamp((trigger - top) / span + 0, 0, 0);
    if (top > trigger - span) return i + clamp((trigger - top) / span, 0, 1);
  }
  return sections.length - 1;
}

async function startGL() {
  const canvas = $("#gl");
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("WebGL2 not supported");

  const small = innerWidth < 760;
  const N = small ? 7000 : 13000;          // number of 3D cubes
  const FOV = (42 * Math.PI) / 180;

  /* ----- shader helpers ----- */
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
  layout(location=2) in vec3 aFrom;
  layout(location=3) in vec3 aTo;
  layout(location=4) in vec4 aR;
  uniform mat4 uVP, uModel;
  uniform float uMix, uTime, uAssemble, uBurst, uVel, uRad;
  uniform vec2 uMouse, uSize, uShiftA, uShiftB, uWave, uDim, uWhite;
  out vec3 vN; out vec3 vW; out vec3 vCol; out float vDim; out float vGlow;
  void main(){
    float t = clamp(uMix*1.7 - aR.x*0.7, 0.0, 1.0);
    float e = t*t*(3.0-2.0*t);
    vec3 A = aFrom, B = aTo;
    // live wave motion (used by the terrain shape)
    A.y += sin(A.x*0.9 + uTime*1.2) * cos(A.z*0.9 + uTime*0.9) * 0.55 * uWave.x;
    B.y += sin(B.x*0.9 + uTime*1.2) * cos(B.z*0.9 + uTime*0.9) * 0.55 * uWave.y;
    vec3 dir = normalize(aR.yzw - 0.5 + 1e-3);
    vec3 p = mix(A, B, e);
    float arc = sin(e*3.14159265);
    float ang = arc * (aR.z-0.5) * 3.2;
    float cs = cos(ang), sn = sin(ang);
    p.xz = mat2(cs,-sn,sn,cs) * p.xz;                 // swirl while morphing
    p += dir * arc * (1.2 + 2.6*aR.y);                // fly outward while morphing
    // intro: cubes fly in from far away and assemble
    float ai = clamp(uAssemble*1.6 - aR.x*0.6, 0.0, 1.0);
    ai = 1.0 - pow(1.0-ai, 3.0);
    p = mix(dir*(7.0+9.0*aR.w) + vec3(0.0,0.0,-6.0), p, ai);
    // idle float, scroll-speed stretch, click burst
    p += vec3(sin(uTime*0.8+aR.y*6.283), cos(uTime*0.7+aR.z*6.283), sin(uTime*0.6+aR.w*6.283)) * 0.025;
    vec3 outward = normalize(p + dir*0.3 + 1e-4);
    p += outward * abs(uVel) * aR.y * 0.8;
    p += outward * uBurst * (1.5 + 3.0*aR.z);
    vec3 wp = (uModel * vec4(p,1.0)).xyz + vec3(mix(uShiftA,uShiftB,e), 0.0);
    // mouse pushes cubes away
    vec2 dm = wp.xy - uMouse;
    float dd = length(dm);
    float f = smoothstep(uRad, 0.0, dd);
    wp.xy += normalize(dm + 1e-4) * f * uRad * 0.3;
    wp.z += f * 0.7;
    float s = mix(uSize.x, uSize.y, e) * (0.9+0.1*aR.w) * (1.0+uBurst*0.6) * mix(0.15,1.0,ai);
    wp += (uModel * vec4(aV*s, 0.0)).xyz;
    gl_Position = uVP * vec4(wp, 1.0);
    vN = mat3(uModel) * aN; vW = wp;
    float wh = mix(uWhite.x, uWhite.y, e);
    vec3 blue = vec3(0.04,0.42,1.0), cyan = vec3(0.09,0.83,1.0);
    vec3 col = mix(blue, cyan, aR.y);
    vCol = mix(col, vec3(0.93,0.97,1.0), step(aR.w, wh));
    vDim = mix(uDim.x, uDim.y, e);
    vGlow = pow(0.5 + 0.5*sin(wp.x*0.7 - wp.y*0.4 - uTime*1.6), 10.0);
  }`;
  const cubeFS = `#version 300 es
  precision highp float;
  in vec3 vN; in vec3 vW; in vec3 vCol; in float vDim; in float vGlow;
  uniform vec3 uCam;
  out vec4 o;
  void main(){
    vec3 N = normalize(vN), V = normalize(uCam - vW);
    float d = max(dot(N, normalize(vec3(0.4,0.8,0.9))), 0.0)*0.75 + 0.3;
    float rim = pow(1.0 - max(dot(N,V),0.0), 2.5);
    vec3 c = vCol*d + rim*vec3(0.15,0.55,1.0)*0.9 + vGlow*vec3(0.4,0.9,1.0)*0.5;
    o = vec4(c * vDim, 1.0);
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
  precision highp float;
  in float vA; out vec4 o;
  void main(){ float a = smoothstep(0.5, 0.0, length(gl_PointCoord-0.5))*vA; o = vec4(vec3(0.5,0.8,1.0)*a, a); }`;

  const pCube = program(cubeVS, cubeFS), pStar = program(starVS, starFS);
  const U = (p, names) => Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)]));
  const uc = U(pCube, ["uVP","uModel","uMix","uTime","uAssemble","uBurst","uVel","uRad","uMouse","uSize","uShiftA","uShiftB","uWave","uDim","uWhite","uCam"]);
  const us = U(pStar, ["uVP","uTime","uScroll","uDpr"]);

  /* ----- geometry: one cube, instanced N times ----- */
  const cube = [];
  [[0,1,2],[1,2,0],[2,0,1]].forEach(([a,b,c]) => [-1,1].forEach((sgn) => {
    const n = [0,0,0]; n[a] = sgn;
    const corner = (i,j) => { const p = [0,0,0]; p[a] = 0.5*sgn; p[b] = i*0.5; p[c] = j*0.5; return p; };
    const q = [corner(-1,-1), corner(1,-1), corner(1,1), corner(-1,1)];
    [0,1,2,0,2,3].forEach((k) => cube.push(...q[k], ...n));
  }));
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const cubeBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cube), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  const fromBuf = gl.createBuffer(), toBuf = gl.createBuffer(), randBuf = gl.createBuffer();
  [[fromBuf,2,3],[toBuf,3,3]].forEach(([b,loc,sz]) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, N*3*4, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, sz, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(loc, 1);
  });
  const rnd = new Float32Array(N*4).map(() => Math.random());
  gl.bindBuffer(gl.ARRAY_BUFFER, randBuf); gl.bufferData(gl.ARRAY_BUFFER, rnd, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(4, 1);

  /* ----- background stars ----- */
  const starVAO = gl.createVertexArray(); gl.bindVertexArray(starVAO);
  const SN = small ? 900 : 1800;
  const stars = new Float32Array(SN*4);
  for (let i = 0; i < SN; i++) stars.set([(Math.random()-.5)*40, (Math.random()-.5)*24, -16 + Math.random()*18, Math.random()], i*4);
  const starBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, starBuf); gl.bufferData(gl.ARRAY_BUFFER, stars, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);

  /* ----- shapes: every shape is N points ----- */
  function finish(arr) {                 // sort left-to-right so morphs look organised
    const idx = Array.from({ length: N }, (_, i) => i).sort((a, b) => arr[a*3] - arr[b*3]);
    const out = new Float32Array(N*3);
    idx.forEach((k, i) => { out[i*3] = arr[k*3]; out[i*3+1] = arr[k*3+1]; out[i*3+2] = arr[k*3+2]; });
    return out;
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
    let M = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) M++;
    const LZ = 5, k = Math.sqrt((M * LZ) / N);
    const cells = [];
    for (let yy = k/2; yy < H; yy += k) for (let xx = k/2; xx < W; xx += k)
      if (d[((yy|0)*W + (xx|0))*4 + 3] > 128) cells.push(xx, yy);
    const u = worldW / textW;
    const total = (cells.length/2) * LZ;
    const order = Array.from({ length: total }, (_, i) => i);
    for (let i = total - 1; i > 0; i--) { const j = (Math.random()*(i+1))|0; [order[i], order[j]] = [order[j], order[i]]; }
    const arr = new Float32Array(N*3);
    for (let i = 0; i < N; i++) {
      const id = i < total ? order[i] : order[(Math.random()*total)|0];
      const cell = (id / LZ) | 0, layer = id % LZ;
      arr[i*3] = (cells[cell*2] - W/2) * u;
      arr[i*3+1] = -(cells[cell*2+1] - H/2) * u;
      arr[i*3+2] = (layer - (LZ-1)/2) * k * u;
    }
    return { pts: finish(arr), size: k * u * 0.95, white: 0.62, spin: 0, wave: 0 };
  }
  function globeShape() {
    const arr = new Float32Array(N*3), R = 1.8, nSphere = Math.floor(N*0.74);
    for (let i = 0; i < N; i++) {
      let x, y, z;
      if (i < nSphere) { const yy = 1 - (i/(nSphere-1))*2, r = Math.sqrt(1-yy*yy), a = i*2.39996; x = Math.cos(a)*r*R; y = yy*R; z = Math.sin(a)*r*R; }
      else { const a = ((i-nSphere)/(N-nSphere))*Math.PI*2*3, rr = 2.9 + (Math.random()-.5)*0.12;   // tilted orbit ring (like the logo swoosh)
        const px = Math.cos(a)*rr, pz = Math.sin(a)*rr, py = (Math.random()-.5)*0.14, t = 0.5;
        x = px; y = py*Math.cos(t) - pz*Math.sin(t) + px*0.0; z = py*Math.sin(t) + pz*Math.cos(t); y += px*0.35; }
      arr.set([x,y,z], i*3);
    }
    return { pts: finish(arr), size: Math.sqrt((4*Math.PI*R*R)/(N*0.74)) * 0.8, white: 0.12, spin: 0.22, wave: 0 };
  }
  function helixShape() {
    const arr = new Float32Array(N*3), H = 5.6, R = 1.2, turns = 3.2, nStrand = Math.floor(N*0.72);
    for (let i = 0; i < N; i++) {
      let x, y, z;
      if (i < nStrand) { const s = i % 2, t = Math.random(), a = t*Math.PI*2*turns + s*Math.PI, rr = Math.random()*0.16, b = Math.random()*6.283;
        x = Math.cos(a)*R + Math.cos(b)*rr; z = Math.sin(a)*R + Math.sin(b)*rr; y = (t-.5)*H + Math.sin(b)*rr; }
      else { const rung = Math.floor(Math.random()*26)/26, a = rung*Math.PI*2*turns, f = Math.random()*2-1;
        x = Math.cos(a)*R*f; z = Math.sin(a)*R*f; y = (rung-.5)*H + (Math.random()-.5)*0.08; }
      arr.set([x,y,z], i*3);
    }
    return { pts: finish(arr), size: 0.062, white: 0.14, spin: 0.35, wave: 0 };
  }
  function latticeShape() {
    const arr = new Float32Array(N*3), r = Math.floor(Math.sqrt(N/6)), side = 2.8, cell = side/r;
    let n = 0;
    for (let face = 0; face < 6 && n < N; face++) for (let i = 0; i < r && n < N; i++) for (let j = 0; j < r && n < N; j++) {
      const a = (i+.5)/r*2-1, b = (j+.5)/r*2-1, sgn = face%2 ? 1 : -1, ax = (face/2)|0, p = [0,0,0];
      p[ax] = sgn; p[(ax+1)%3] = a; p[(ax+2)%3] = b;
      arr.set(p.map((v) => v*side/2), n*3); n++;
    }
    while (n < N) { const p = [Math.random()*2-1, Math.random()*2-1, Math.random()*2-1]; const m = Math.max(...p.map(Math.abs)); arr.set(p.map((v) => (v/m)*side*0.18), n*3); n++; }  // inner core
    return { pts: finish(arr), size: cell*0.9, white: 0.1, spin: 0.28, wave: 0 };
  }
  function terrainShape() {
    const arr = new Float32Array(N*3), cols = Math.floor(Math.sqrt(N*1.5)), rows = Math.floor(N/cols), sx = 9, sz = 5.5;
    let n = 0;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows && n < N; j++) {
      const x = (i/(cols-1)-.5)*sx, z = (j/(rows-1)-.5)*sz;
      arr.set([x, -0.2, z], n*3); n++;
    }
    while (n < N) { arr.set([(Math.random()-.5)*sx, -0.2, (Math.random()-.5)*sz], n*3); n++; }
    return { pts: finish(arr), size: Math.sqrt((sx*sz)/N)*0.8, white: 0.08, spin: 0, wave: 1, tilt: 0.55 };
  }

  /* ----- layout (depends on screen shape) ----- */
  let portrait = innerWidth / innerHeight < 1.05;
  let shapes = [];
  function build() {
    portrait = innerWidth / innerHeight < 1.05;
    const hero = portrait ? textShape(["TATVA", "WEBS"], 7.4) : textShape(["TATVA WEBS"], 10.2);
    const talk = portrait ? textShape(["LET'S", "TALK"], 5.6) : textShape(["LET'S TALK"], 9.0);
    const rightShift = portrait ? 0 : 3.4;
    Object.assign(hero,  { shift: [0, portrait ? 2.6 : 1.0], dim: 1 });
    const globe = Object.assign(globeShape(), { shift: [0, portrait ? 1.5 : 0], dim: portrait ? 0.4 : 0.5 });
    const helix = Object.assign(helixShape(), { shift: [rightShift, 0], dim: portrait ? 0.35 : 0.85 });
    const lat   = Object.assign(latticeShape(), { shift: [portrait ? 0 : 3.0, portrait ? 1.5 : 0], dim: portrait ? 0.4 : 0.55 });
    const ter   = Object.assign(terrainShape(), { shift: [0, portrait ? 0.5 : -1.5], dim: 0.42 });
    Object.assign(talk,  { shift: [0, portrait ? 6.4 : 2.0], dim: 1 });
    shapes = [hero, globe, helix, lat, ter, talk];
  }
  try { await Promise.race([document.fonts.load('700 100px "Chakra Petch"'), new Promise((r) => setTimeout(r, 1200))]); } catch (e) {}
  build();

  /* ----- matrices ----- */
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k*4+r]*b[c*4+k]; o[c*4+r] = s; } return o; };
  const rotX = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]); };
  const rotY = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]); };
  let VP, camZ = 9, halfH = 4, halfW = 6, dpr = 1;
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
    canvas.width = Math.floor(innerWidth * dpr); canvas.height = Math.floor(innerHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const aspect = innerWidth / innerHeight, needW = aspect < 1.05 ? 8.6 : 12.6;
    camZ = Math.max(needW / (2 * Math.tan(FOV/2) * aspect), 7.5);
    halfH = Math.tan(FOV/2) * camZ; halfW = halfH * aspect;
    const t = 1 / Math.tan(FOV/2), nf = 1 / (0.1 - 60);
    const P = new Float32Array([t/aspect,0,0,0, 0,t,0,0, 0,0,(60+0.1)*nf,-1, 0,0,2*60*0.1*nf,0]);
    const T = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,-camZ,1]);
    VP = mul(P, T);
    if ((innerWidth / innerHeight < 1.05) !== portrait) { build(); loaded = -1; }
  }
  let loaded = -1;              // which shape index is currently in "from"
  resize(); addEventListener("resize", resize);

  function upload(buf, shape) { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, shape.pts, gl.DYNAMIC_DRAW); }

  /* ----- state + animation ----- */
  const t0 = performance.now();
  let assemble = reduce ? 1 : 0, assembling = false, assembleStart = 0, autoAngle = 0, curSmooth = 0, lastNow = t0;
  S.startAssemble = () => { if (reduce) return; assembling = true; assembleStart = performance.now(); };
  S.glReady = true;

  gl.enable(gl.DEPTH_TEST);
  function frame(now) {
    const dt = Math.min(0.05, (now - lastNow) / 1000); lastNow = now;
    const time = (now - t0) / 1000;
    // scroll → fractional section index (eased)
    const target = sectionProgress();
    const diff = target - curSmooth;
    curSmooth += diff * Math.min(1, dt * (3 + Math.abs(diff) * 2.5));
    if (Math.abs(target - curSmooth) < 0.0005) curSmooth = target;
    S.cur = curSmooth;
    const from = clamp(Math.floor(curSmooth), 0, shapes.length - 1);
    const to = Math.min(from + 1, shapes.length - 1);
    const mix = curSmooth - from;
    if (from !== loaded) { upload(fromBuf, shapes[from]); upload(toBuf, shapes[to]); loaded = from; }
    const A = shapes[from], B = shapes[to];
    const e = mix * mix * (3 - 2 * mix);

    if (assembling) { assemble = clamp((now - assembleStart) / 2800, 0, 1); if (assemble >= 1) assembling = false; }
    S.smx += (S.mx - S.smx) * Math.min(1, dt * 4); S.smy += (S.my - S.smy) * Math.min(1, dt * 4);
    const spin = lerp(A.spin, B.spin, e);
    if (!reduce) autoAngle = ((autoAngle + dt * spin + Math.PI) % (Math.PI * 2)) - Math.PI;
    const sway = reduce ? 0 : Math.sin(time * 0.5) * 0.1 * (1 - clamp(spin * 4, 0, 1));
    const ry = S.smx * 0.3 + autoAngle * clamp(spin * 4, 0, 1) + sway;
    const rx = -S.smy * 0.28 + lerp(A.tilt || 0, B.tilt || 0, e) + (spin > 0 ? 0.12 : 0);
    const model = mul(rotX(rx), rotY(ry));

    const b = clamp((time - S.burstT) / 1.1, 0, 1), burst = b < 1 ? Math.sin(b * Math.PI) ** 1.6 : 0;
    S.vel += (clamp((scrollY - lastY) / Math.max(dt, 0.001) / 2600, -1.5, 1.5) - S.vel) * Math.min(1, dt * 6);
    lastY = scrollY;

    gl.clearColor(0.016, 0.027, 0.05, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // stars (additive, no depth write)
    gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(pStar); gl.bindVertexArray(starVAO);
    gl.uniformMatrix4fv(us.uVP, false, VP); gl.uniform1f(us.uTime, time); gl.uniform1f(us.uScroll, scrollY); gl.uniform1f(us.uDpr, dpr);
    gl.drawArrays(gl.POINTS, 0, SN);
    gl.disable(gl.BLEND); gl.depthMask(true);

    // 3D cubes
    gl.useProgram(pCube); gl.bindVertexArray(vao);
    gl.uniformMatrix4fv(uc.uVP, false, VP); gl.uniformMatrix4fv(uc.uModel, false, model);
    gl.uniform1f(uc.uMix, mix); gl.uniform1f(uc.uTime, reduce ? 0 : time); gl.uniform1f(uc.uAssemble, assemble);
    gl.uniform1f(uc.uBurst, burst); gl.uniform1f(uc.uVel, reduce ? 0 : S.vel);
    gl.uniform1f(uc.uRad, fine ? 1.0 : 0.001);
    gl.uniform2f(uc.uMouse, S.smx * halfW, S.smy * halfH);
    gl.uniform2f(uc.uSize, A.size, B.size);
    gl.uniform2f(uc.uShiftA, A.shift[0], A.shift[1]); gl.uniform2f(uc.uShiftB, B.shift[0], B.shift[1]);
    gl.uniform2f(uc.uWave, A.wave, B.wave); gl.uniform2f(uc.uDim, A.dim, B.dim); gl.uniform2f(uc.uWhite, A.white, B.white);
    gl.uniform3f(uc.uCam, 0, 0, camZ);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, N);
  }
  glOK = true;
  return frame;
}

/* ---------- Main loop ---------- */
(async function boot() {
  const loader = $("#loader"), countEl = $("#count"), bar = $("#loaderBar");
  let progress = 0, ready = false, renderGL = null, finished = false;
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
    // active section dot
    const idx = Math.round(S.cur);
    dots.forEach((d, i) => d.classList.toggle("on", i === idx));
    $$(".nav a[data-go]:not(.nav-cta)").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + (sections[idx] || {}).id));
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();