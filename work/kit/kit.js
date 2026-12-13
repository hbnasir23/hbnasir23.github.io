// Shared helpers for the demo sites. Every demo uses the same motion model:
// scroll / input writes TARGET values, a render loop eases SHOWN values toward them (frame-rate independent),
// and Lenis smooths the scroll itself. That keeps everything smooth no matter how fast someone scrolls.
export const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const mobile = () => innerWidth < 760;
// phones/tablets: the finger moves the page instantly, so effects must keep up with it (see eased) and
// wheel smoothing (Lenis) is pointless there; native touch scrolling with momentum feels best
export const touch = matchMedia("(hover:none) and (pointer:coarse)").matches;
// lighter rendering for WebGL on phones (3x screens at 2x pixels is what makes them stutter)
export const dpr = () => Math.min(devicePixelRatio, touch ? 1.5 : 2);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = x => { x = clamp(x); return x * x * (3 - 2 * x); };

let lenis = null;
// keep images / libraries on the device between visits (see /sw.js)
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register(new URL("../../sw.js", import.meta.url)).catch(() => {}));

// phones: give the fixed header a fade in the page colour so scrolling text never runs under the logo,
// and tuck the "Portfolio" pill away while scrolling down (it comes back on scroll up / at the ends)
if (touch || innerWidth < 760) {
  // the fade takes the colour of whatever section is under the header right now (pages change colour per section)
  // see-through layers (tints, overlays) are skipped: only a solid colour makes a believable fade
  const clear = c => { if (!c || c === "transparent") return true; const m = c.match(/rgba?\(([^)]*)\)/); if (!m) return false; const p = m[1].split(/[ ,\/]+/).filter(Boolean); return p.length > 3 && parseFloat(p[3]) < .9; };
  let shown = "";
  const paint = () => {
    const hdr = document.querySelector("body>header"); let bg = "";
    for (const el of document.elementsFromPoint(innerWidth / 2, (hdr ? hdr.offsetHeight : 60) + 8)) {
      if (hdr && hdr.contains(el)) continue;
      const c = getComputedStyle(el).backgroundColor; if (!clear(c)) { bg = c; break; } }
    if (!bg) bg = getComputedStyle(document.body).backgroundColor;
    if (clear(bg)) bg = getComputedStyle(document.documentElement).backgroundColor;
    if (clear(bg)) bg = "#000";
    if (bg !== shown) { document.documentElement.style.setProperty("--kit-bg", bg); shown = bg; }
    document.documentElement.classList.add("kit-m"); };
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", paint) : paint();
  addEventListener("load", paint);
  let queued = false;
  addEventListener("scroll", () => { if (queued) return; queued = true; setTimeout(() => { queued = false; paint(); }, 120); }, { passive: true });
  let lastY = scrollY, hid = false;
  addEventListener("scroll", () => {
    const b = document.querySelector(".kit-back"); if (!b) return;
    const y = scrollY, end = y + innerHeight > document.documentElement.scrollHeight - 80;
    const hide = y > 120 && y > lastY + 2 && !end, show = y < lastY - 6 || y < 120 || end;
    if (hide && !hid) { b.classList.add("kit-hide"); hid = true; } else if (show && hid) { b.classList.remove("kit-hide"); hid = false; }
    lastY = y;
  }, { passive: true });
}

export function smooth() {
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    // the mobile address bar showing/hiding resizes the window; re-measuring every trigger then makes the page jump
    ScrollTrigger.config({ ignoreMobileResize: true });
  }
  if (reduce || touch || !window.Lenis) return null;
  lenis = new Lenis({ lerp: .09, smoothWheel: true });
  if (window.ScrollTrigger) lenis.on("scroll", ScrollTrigger.update);
  if (window.gsap) { gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  else { const f = t => { lenis.raf(t); requestAnimationFrame(f); }; requestAnimationFrame(f); }
  document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute("href").length < 2) return;
    const el = document.querySelector(a.getAttribute("href")); if (el) { e.preventDefault(); lenis.scrollTo(el, { duration: 1.4 }); } });
  return lenis;
}

// eased value store: set .t (targets), read .v (shown); call step(dt) each frame
export function eased(init, speed = 6) {
  if (touch) speed *= 2.2;   // touch: follow the finger closely instead of trailing ~0.3s behind it
  const t = { ...init }, v = { ...init };
  return { t, v, step(dt) { const k = 1 - Math.exp(-dt * speed); for (const key in t) v[key] += (t[key] - v[key]) * k; }, snap() { Object.assign(v, t); } };
}

// rAF loop with dt in seconds (clamped so a background tab doesn't cause a jump)
export function loop(fn) {
  let prev = performance.now();
  const f = now => { const dt = Math.min(.05, (now - prev) / 1000); prev = now; fn(dt, now / 1000); requestAnimationFrame(f); };
  requestAnimationFrame(f);
}

// split text into spans (words or chars) for staggered reveals
// reveal the page once fonts are in (capped at 1.6s), two frames later so canvases have drawn once
{
  const show = () => requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add("kit-in")));
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([fonts, new Promise(r => setTimeout(r, 1600))]).then(show, show);
}

export function split(el, mode = "chars") {
  // keeps inline markup (<em>, <span>, <br>) so styled words stay styled after splitting
  el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
  const out = [];
  const walk = (node, into) => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(w => {
          if (!w) return;
          if (/^\s+$/.test(w)) { into.appendChild(document.createTextNode(" ")); return; }
          const ws = document.createElement("span"); ws.className = "w"; ws.setAttribute("aria-hidden", "true");
          if (mode === "words") { ws.textContent = w; out.push(ws); }
          else [...w].forEach(ch => { const c = document.createElement("span"); c.className = "c"; c.textContent = ch; ws.appendChild(c); out.push(c); });
          into.appendChild(ws);
        });
      } else if (n.nodeType === 1) {
        if (n.tagName === "BR") { into.appendChild(n.cloneNode()); return; }
        const shell = n.cloneNode(false); into.appendChild(shell); walk(n, shell);
      }
    });
  };
  const src = el.cloneNode(true); el.textContent = ""; walk(src, el);
  return out;
}

// [data-reveal] elements rise in when they enter the viewport (and go back when scrolled above)
export function reveals(root = document) {
  if (!window.gsap) return;
  root.querySelectorAll("[data-reveal]").forEach(el => {
    if (reduce) return;
    const kind = el.dataset.reveal;
    if (kind === "chars" || kind === "words") {
      const parts = split(el, kind);
      gsap.set(parts, { yPercent: 110, opacity: 0 });
      ScrollTrigger.create({ trigger: el, start: "top 88%", onEnter: () => gsap.to(parts, { yPercent: 0, opacity: 1, duration: 1, ease: "expo.out", stagger: kind === "chars" ? .025 : .06, overwrite: true }),
        onLeaveBack: () => gsap.to(parts, { yPercent: 110, opacity: 0, duration: .4, ease: "power2.in", overwrite: true }) });
    } else {
      gsap.set(el, { y: 40, opacity: 0 });
      ScrollTrigger.create({ trigger: el, start: "top 90%", onEnter: () => gsap.to(el, { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", overwrite: true }),
        onLeaveBack: () => gsap.to(el, { y: 40, opacity: 0, duration: .4, overwrite: true }) });
    }
  });
}

// standard footer line for every demo
export function credit(brand) {
  const f = document.querySelector("[data-credit]");
  if (f) f.innerHTML = `${brand} is a made-up brand.<br>Concept design &amp; build by <a href="../../#bento">Haris Bin Nasir</a>.`;
}

// call after fonts/images so ScrollTrigger measures the final layout
export function ready() {
  const r = () => window.ScrollTrigger && ScrollTrigger.refresh();
  document.fonts && document.fonts.ready.then(r); addEventListener("load", r);
}
