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
    // tiles open a detail card (the card holds the real link)
    return `<div class="tile${big ? " big" : ""}" data-i="${i}" role="button" tabindex="0" aria-label="${esc(w.name)}, ${esc(w.group)}" style="left:${x}px;top:${y}px" draggable="false">${inner}</div>`;
  }).join("");
  let html = ""; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) html += tilesHTML(a * cellW, b * cellH);

  stage.innerHTML = `<div class="plane" data-drag>${html}</div>
    <div class="hud tl"><h1>${esc(me.name)}</h1><p>${esc(me.role)} · ${work.length} pieces<br>drag, scroll or swipe in any direction</p></div>
    <div class="hud tr"><button class="about-btn" data-magnetic>About & contact</button></div>
    <div class="detail" role="dialog" aria-modal="true" aria-label="Project details"><div class="card"></div></div>
    <aside class="panel" aria-label="About"><img src="${me.photo}" alt=""><b>${esc(me.name)}</b><p>${esc(me.about)}</p>
      <a href="mailto:${me.email}">${me.email}</a><a href="${me.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>
      ${me.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}</aside>`;

  const plane = stage.querySelector(".plane"), panel = stage.querySelector(".panel");
  stage.querySelector(".about-btn").onclick = () => panel.classList.toggle("open");
  let x = -cellW - 40, y = -cellH - 40, vx = reduce() ? 0 : -0.35, vy = reduce() ? 0 : -0.15, drag = null, moved = 0, raf, alive = true;
  // phones: show the wall smaller so several projects fit on screen and a swipe travels further
  const S = innerWidth < 700 ? .62 : 1;
  const wrap = () => { x = ((x % cellW) + cellW) % cellW - cellW; y = ((y % cellH) + cellH) % cellH - cellH; };
  function tick() {
    if (!alive) return;
    if (!drag) { x += vx; y += vy; vx *= .95; vy *= .95; if (!reduce() && Math.abs(vx) + Math.abs(vy) < .3) { vx += -.02; vy += -.008; } }
    wrap();
    plane.style.transform = S === 1 ? `translate3d(${x}px,${y}px,0)` : `scale(${S}) translate3d(${x}px,${y}px,0)`;
    raf = requestAnimationFrame(tick);
  }
  const down = e => { drag = { lx: e.clientX, ly: e.clientY }; moved = 0; vx = vy = 0; };
  const move = e => { if (!drag) return; const dx = (e.clientX - drag.lx) / S, dy = (e.clientY - drag.ly) / S; drag.lx = e.clientX; drag.ly = e.clientY; x += dx; y += dy; vx = dx; vy = dy; moved += Math.abs(dx) + Math.abs(dy); };
  const up = () => { drag = null; };
  const wheel = e => { if (detail.classList.contains("open")) return; e.preventDefault(); vx -= e.deltaX * .12 + (e.shiftKey ? e.deltaY * .12 : 0); vy -= e.shiftKey ? 0 : e.deltaY * .12; };
  const detail = stage.querySelector(".detail"), dcard = detail.querySelector(".card");
  const ext = u => /^https?:/.test(u) ? 'target="_blank" rel="noopener"' : "";
  const openCard = w => {
    const cta = w.url ? `<a href="${esc(w.url)}" ${ext(w.url)}>${w.group === "Demo site" ? "Open the demo" : /github\.com/.test(w.url) ? "View on GitHub" : "Visit site"} ↗</a>` : "";
    dcard.innerHTML = `<div class="im">${thumb(w)}</div><div class="body"><small>${esc(w.group)} · ${esc(w.kind || "")}</small><h2>${esc(w.name)}</h2>
      ${w.blurb ? `<p>${esc(w.blurb)}</p>` : w.group === "Demo site" ? `<p>A concept product site for a made-up brand, built around one effect: ${esc((w.kind || "").toLowerCase())}.</p>` : ""}
      ${w.tags ? `<div class="tags">${w.tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
      <div class="row">${cta}<button type="button" data-close>Close</button></div></div>`;
    detail.classList.add("open"); dcard.querySelector("a,button").focus({ preventScroll: true });
  };
  const closeCard = () => detail.classList.remove("open");
  detail.addEventListener("click", e => { if (e.target === detail || e.target.closest("[data-close]")) closeCard(); });
  const key = e => { if (e.key === "Escape") closeCard(); if (e.key === "Enter" && e.target.closest?.(".tile")) openCard(work[+e.target.dataset.i]); };
  addEventListener("keydown", key);
  detail.addEventListener("pointerdown", e => e.stopPropagation());
  const click = e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); return; } const t = e.target.closest(".tile"); if (t) openCard(work[+t.dataset.i]); };
  stage.addEventListener("pointerdown", down); addEventListener("pointermove", move); addEventListener("pointerup", up);
  stage.addEventListener("wheel", wheel, { passive: false }); plane.addEventListener("click", click, true);
  tick();
  return () => { alive = false; cancelAnimationFrame(raf); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("keydown", key); stage.removeEventListener("wheel", wheel); stage.removeEventListener("pointerdown", down); };
}
