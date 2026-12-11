// Style switcher: loads ./styles/<name>.js (export mount(stage, data) -> cleanup) + ./styles/<name>.css
import * as data from "./data.js";
import { initCursor, refreshCursor } from "./cursor.js";

export const STYLES = [
  ["bento", "Bento"], ["dust", "Dust"], ["infinite", "Infinite"], ["scatter", "Scatter"],
  ["terminal", "Terminal"], ["kinetic", "Kinetic"], ["cinematic", "Cinematic"], ["editorial", "Editorial"], ["road", "Road 3D"], ["os", "Haris OS"],
];
let stage = document.getElementById("stage");
const dock = document.querySelector(".dock");
const wipe = document.querySelector(".wipe");
let cleanup = null, current = null, busy = false;

// fonts the styles lean on; the first style waits for them (max ~0.9s) so text doesn't jump when they swap in
const fontsIn = Promise.race([
  Promise.all(['800 1em "Bricolage Grotesque"', '400 1em "Inter Tight"', '400 1em "JetBrains Mono"', '400 1em "Instrument Serif"']
    .map(f => document.fonts ? document.fonts.load(f).catch(() => {}) : null)),
  new Promise(r => setTimeout(r, 900)),
]);

function loadCss(name) {
  const ex = document.getElementById("css-" + name);
  if (ex) return ex.sheet ? Promise.resolve() : new Promise(res => {   // preloaded from <head>, may still be in flight
    ex.addEventListener("load", res, { once: true }); ex.addEventListener("error", res, { once: true }); setTimeout(res, 3000); });
  return new Promise(res => {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.id = "css-" + name; l.href = `site/styles/${name}.css`;
    l.onload = l.onerror = res; document.head.append(l);
  });
}

async function show(name, first = false) {
  if (busy || name === current) return; busy = true;
  const [mod] = await Promise.all([import(`./styles/${name}.js`), loadCss(name), first ? fontsIn : null]);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!first && window.gsap && !reduce) await gsap.to(wipe, { scaleY: 1, transformOrigin: "bottom", duration: .45, ease: "power3.in" });
  if (cleanup) { try { cleanup(); } catch (e) { console.warn(e); } }
  if (window.ScrollTrigger) ScrollTrigger.getAll().forEach(t => t.kill());
  // fresh container each time: any listeners a style attached to the old one are dropped with it
  const fresh = stage.cloneNode(false); stage.replaceWith(fresh); stage = fresh;
  stage.className = "style-" + name; document.body.dataset.style = name;
  scrollTo(0, 0);
  cleanup = mod.mount(stage, data) || null;
  // images load after layout: re-measure scroll animations so nothing stays hidden
  if (window.ScrollTrigger) {
    const refresh = () => ScrollTrigger.refresh();
    stage.querySelectorAll("img").forEach(img => { if (!img.complete) img.addEventListener("load", refresh, { once: true }); });
    document.fonts?.ready.then(refresh); setTimeout(refresh, 800);
  }
  current = name;
  dock.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.s === name));
  try { localStorage.setItem("pf-style", name); } catch (e) {}
  history.replaceState(null, "", "#" + name);
  refreshCursor(name);
  if (!first && window.gsap && !reduce) await gsap.to(wipe, { scaleY: 0, transformOrigin: "top", duration: .55, ease: "power3.out" });
  busy = false;
}

dock.innerHTML = `<span class="lbl">View as</span>` + STYLES.map(([k, l]) => `<button data-s="${k}" aria-pressed="false">${l}</button>`).join("");
dock.addEventListener("click", e => { const b = e.target.closest("button"); if (b) show(b.dataset.s); });

if (window.gsap && window.ScrollTrigger) { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); }
initCursor();
let start = location.hash.slice(1);
if (!STYLES.some(s => s[0] === start)) { try { start = localStorage.getItem("pf-style"); } catch (e) {} }
if (!STYLES.some(s => s[0] === start)) start = "bento";
show(start, true);
