// Custom cursor: dot + ring (all styles), magnetic [data-magnetic], drag label [data-drag],
// image reveal [data-reveal="img url|#hex"], dust trail (dust style), spotlight (terminal style).
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

const dot = document.createElement("div"); dot.className = "cur-dot";
const ring = document.createElement("div"); ring.className = "cur-ring"; ring.innerHTML = "<span>DRAG</span>";
const reveal = document.createElement("div"); reveal.className = "cur-reveal";
let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, vx = mx, vy = my;
let trail = null, spot = null, magnets = [], revealEl = null;
const sideTarget = el => { const b = el.getBoundingClientRect(); return { x: innerWidth * (el.dataset.side === "l" ? .27 : .73), y: b.top + b.height / 2 }; };

export function initCursor() {
  if (!fine) return;
  document.body.append(dot, ring, reveal);
  document.body.classList.add("has-cursor");
  addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; if (spot) { spot.style.setProperty("--mx", mx + "px"); spot.style.setProperty("--my", my + "px"); } }, { passive: true });
  document.addEventListener("pointerover", e => {
    const t = e.target.closest("a,button,[data-drag],[data-reveal]");
    ring.classList.toggle("is-link", !!t && !t.closest("[data-drag]") && t.matches("a,button"));
    ring.classList.toggle("is-drag", !!e.target.closest("[data-drag]"));
    const r = e.target.closest("[data-reveal]");
    if (r && r !== revealEl) {
      const v = r.dataset.reveal, fit = r.dataset.fit || "cover";
      reveal.innerHTML = v.startsWith("#") ? `<div class="ph" style="background:${v}">${r.dataset.label || ""}</div>`
        : `<img src="${v}" alt="" class="${fit === "contain" ? "fit" : ""}">`;
      revealEl = r;
      // rows that name a side get a preview pinned to that side of the screen, at the row's height;
      // it jumps there and pops in, so an image never appears over the wrong row's text
      if (r.dataset.side) { const t = sideTarget(r); vx = t.x; vy = t.y; reveal.classList.remove("on"); void reveal.offsetWidth; }
      reveal.classList.add("on");
    } else if (!r) { reveal.classList.remove("on"); revealEl = null; }
  });
  requestAnimationFrame(loop);
}

function loop() {
  rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
  if (revealEl && revealEl.dataset.side && revealEl.isConnected) {   // pinned: follow the row (it moves while scrolling), lean a little toward the cursor
    const t = sideTarget(revealEl); vx += (t.x + (mx - t.x) * .06 - vx) * 0.2; vy += (t.y + (my - t.y) * .1 - vy) * 0.2;
  } else { vx += (mx - vx) * 0.1; vy += (my - vy) * 0.1; }
  dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
  ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
  reveal.style.left = vx + "px"; reveal.style.top = vy + "px";
  for (const m of magnets) {
    const b = m.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    const dx = mx - cx, dy = my - cy, d = Math.hypot(dx, dy);
    const pull = d < 90 ? (1 - d / 90) : 0;
    m.style.transform = `translate(${dx * pull * 0.35}px,${dy * pull * 0.35}px)`;
  }
  if (trail) trail.step(mx, my);
  requestAnimationFrame(loop);
}

// called by app.js after each style mounts
export function refreshCursor(styleName) {
  magnets = fine && !reduce ? [...document.querySelectorAll("[data-magnetic]")] : [];
  if (trail) { trail.destroy(); trail = null; }
  if (spot) { spot.remove(); spot = null; }
  if (!fine || reduce) return;
  if (styleName === "dust") trail = dustTrail();
  if (styleName === "terminal") { spot = document.createElement("div"); spot.className = "spot"; document.body.append(spot); }
}

function dustTrail() {
  const c = document.createElement("canvas"); c.className = "cur-trail"; document.body.append(c);
  const g = c.getContext("2d"); let W, H, lx = mx, ly = my; const ps = [];
  const fit = () => { W = c.width = innerWidth * devicePixelRatio; H = c.height = innerHeight * devicePixelRatio; };
  fit(); addEventListener("resize", fit);
  return {
    step(x, y) {
      const sp = Math.hypot(x - lx, y - ly);
      for (let i = 0; i < Math.min(6, sp / 3); i++) ps.push({ x: x + (Math.random() - .5) * 8, y: y + (Math.random() - .5) * 8, vx: (Math.random() - .5) * 1.2, vy: -Math.random() * 1.2 - .2, a: 1, r: Math.random() * 1.8 + .6 });
      lx = x; ly = y;
      g.clearRect(0, 0, W, H); g.save(); g.scale(devicePixelRatio, devicePixelRatio);
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i]; p.x += p.vx; p.y += p.vy; p.vx += (Math.random() - .5) * .2; p.a -= .018;
        if (p.a <= 0) { ps.splice(i, 1); continue; }
        g.globalAlpha = p.a; g.fillStyle = "#e8d9b8"; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
      }
      g.restore();
    },
    destroy() { removeEventListener("resize", fit); c.remove(); },
  };
}
