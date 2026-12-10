import { esc, thumb, reduce } from "./_shared.js";

// Endless canvas: one "cell" of tiles repeated 3x3; positions wrap with modulo so it never ends.
export function mount(stage, { me, allWork }) {
  const work = allWork();
  const COLS = 6, GAP = 34, TW = 300;
  const rows = Math.ceil(work.length / COLS);
  const cellW = COLS * (TW + GAP), cellH = rows * 330;
  // deterministic jitter so the grid feels hand-placed
  const rnd = i => (Math.sin(i * 99.13) * 43758.5453) % 1;
  const tilesHTML = (ox, oy) => work.map((w, i) => {
    const c = i % COLS, r = Math.floor(i / COLS), big = false;
    const x = ox + c * (TW + GAP) + Math.abs(rnd(i)) * 20, y = oy + r * 330 + (c % 2 ? 90 : 0) + Math.abs(rnd(i + 7)) * 30;
    const inner = `<div class="im">${thumb(w)}</div><span class="grp">${esc(w.group)}</span>
      <div class="cap"><span>${esc(w.name)}</span><span>${w.soon ? "soon" : esc(w.kind)}</span></div>`;
    const attrs = `class="tile${big ? " big" : ""}" style="left:${x}px;top:${y}px" draggable="false"`;
    return w.url ? `<a ${attrs} href="${esc(w.url)}" ${/^https?:/.test(w.url) ? 'target="_blank" rel="noopener"' : ""}>${inner}</a>` : `<div ${attrs}>${inner}</div>`;
  }).join("");
  let html = ""; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) html += tilesHTML(a * cellW, b * cellH);

  stage.innerHTML = `<div class="plane" data-drag>${html}</div>
    <div class="hud tl"><h1>${esc(me.name)}</h1><p>${esc(me.role)} · ${work.length} pieces<br>drag, scroll or swipe in any direction</p></div>
    <div class="hud tr"><button class="about-btn" data-magnetic>About & contact</button></div>
    <aside class="panel" aria-label="About"><img src="${me.photo}" alt=""><b>${esc(me.name)}</b><p>${esc(me.about)}</p>
      <a href="mailto:${me.email}">${me.email}</a><a href="${me.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>
      ${me.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}</aside>`;

  const plane = stage.querySelector(".plane"), panel = stage.querySelector(".panel");
  stage.querySelector(".about-btn").onclick = () => panel.classList.toggle("open");
  let x = -cellW - 40, y = -cellH - 40, vx = reduce() ? 0 : -0.35, vy = reduce() ? 0 : -0.15, drag = null, moved = 0, raf, alive = true;
  const wrap = () => { x = ((x % cellW) + cellW) % cellW - cellW; y = ((y % cellH) + cellH) % cellH - cellH; };
  function tick() {
    if (!alive) return;
    if (!drag) { x += vx; y += vy; vx *= .95; vy *= .95; if (!reduce() && Math.abs(vx) + Math.abs(vy) < .3) { vx += -.02; vy += -.008; } }
    wrap();
    plane.style.transform = `translate3d(${x}px,${y}px,0)`;
    raf = requestAnimationFrame(tick);
  }
  const down = e => { drag = { lx: e.clientX, ly: e.clientY }; moved = 0; vx = vy = 0; };
  const move = e => { if (!drag) return; const dx = e.clientX - drag.lx, dy = e.clientY - drag.ly; drag.lx = e.clientX; drag.ly = e.clientY; x += dx; y += dy; vx = dx; vy = dy; moved += Math.abs(dx) + Math.abs(dy); };
  const up = () => { drag = null; };
  const wheel = e => { e.preventDefault(); vx -= e.deltaX * .12 + (e.shiftKey ? e.deltaY * .12 : 0); vy -= e.shiftKey ? 0 : e.deltaY * .12; };
  const click = e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } };
  stage.addEventListener("pointerdown", down); addEventListener("pointermove", move); addEventListener("pointerup", up);
  stage.addEventListener("wheel", wheel, { passive: false }); plane.addEventListener("click", click, true);
  tick();
  return () => { alive = false; cancelAnimationFrame(raf); removeEventListener("pointermove", move); removeEventListener("pointerup", up); stage.removeEventListener("wheel", wheel); stage.removeEventListener("pointerdown", down); };
}
