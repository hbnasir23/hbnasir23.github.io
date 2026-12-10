import { esc, thumb, G, reduce } from "./_shared.js";

// A desk with polaroids. Drag any card (it lifts to the top); a click without dragging zooms in.
export function mount(stage, { me, allWork }) {
  const work = allWork().filter(w => !w.soon).concat(allWork().filter(w => w.soon).slice(0, 6));
  const W = () => stage.clientWidth || innerWidth;
  stage.innerHTML = `<div class="help">drag the cards · click one to open</div>
  <div class="desk" data-drag>
    <div class="note" data-k="hello" style="--r:-4deg"><span class="tape"></span><h1>Hi, I'm ${esc(me.short)}.</h1>${esc(me.role)} in ${esc(me.city)}. ${esc(me.line)}</div>
    <div class="card" data-k="me"><div class="im"><img src="${me.photo}" alt="${esc(me.name)}"></div><div class="hand">that's me</div><div class="sub">NED · CGPA 3.55</div></div>
    ${work.map((w, i) => `<div class="card" data-i="${i}"><div class="im">${thumb(w)}</div><div class="hand">${esc(w.name)}</div><div class="sub">${esc(w.group)} · ${w.soon ? "coming soon" : esc(w.kind)}</div></div>`).join("")}
    <div class="note dark" data-k="contact"><b>Work with me</b><br><a href="mailto:${me.email}">${me.email}</a><br><a href="${me.whatsapp}" target="_blank" rel="noopener">WhatsApp</a> · ${me.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join(" · ")}</div>
  </div>
  <div class="zoom" role="dialog" aria-modal="true" aria-label="Project"><div class="box"></div></div>`;

  const desk = stage.querySelector(".desk"), zoom = stage.querySelector(".zoom"), box = zoom.querySelector(".box");
  const els = [...desk.querySelectorAll(".card,.note")];
  let z = 10;
  // scatter positions in loose columns so nothing is fully hidden
  const place = () => {
    const w = W(), cw = w < 640 ? 190 : 270, cols = Math.max(2, Math.floor((w - 40) / cw));
    els.forEach((el, i) => {
      const c = i % cols, r = Math.floor(i / cols);
      const x = 20 + c * ((w - 40 - cw) / Math.max(1, cols - 1)) + (Math.random() - .5) * 40;
      const y = 70 + r * (w < 640 ? 270 : 300) + (Math.random() - .5) * 60;
      el.style.left = Math.max(8, Math.min(w - cw, x)) + "px"; el.style.top = y + "px";
      el.dataset.r = ((Math.random() - .5) * 16).toFixed(1);
      el.style.transform = `rotate(${el.dataset.r}deg)`; el.style.zIndex = i;
    });
    desk.style.height = Math.max(innerHeight, 70 + Math.ceil(els.length / cols) * (w < 640 ? 270 : 300) + 200) + "px";
  };
  place();
  const gsap = G();
  if (gsap && !reduce()) gsap.from(els, { y: -innerHeight, rotation: () => (Math.random() - .5) * 90, duration: 1.1, ease: "power3.out", stagger: .04 });

  let drag = null;
  const down = e => {
    const el = e.target.closest(".card,.note"); if (!el || e.target.closest("a")) return;
    drag = { el, sx: e.clientX, sy: e.clientY, l: parseFloat(el.style.left), t: parseFloat(el.style.top), moved: 0 };
    el.style.zIndex = ++z; el.classList.add("lift"); el.style.transform = `rotate(0deg) scale(1.04)`;
    e.preventDefault();
  };
  const move = e => {
    if (!drag) return; const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy; drag.moved = Math.abs(dx) + Math.abs(dy);
    drag.el.style.left = drag.l + dx + "px"; drag.el.style.top = drag.t + dy + "px";
  };
  const up = () => {
    if (!drag) return; const { el, moved } = drag; drag = null;
    el.classList.remove("lift"); el.dataset.r = ((Math.random() - .5) * 12).toFixed(1); el.style.transform = `rotate(${el.dataset.r}deg)`;
    if (moved < 5 && el.dataset.i) open(work[+el.dataset.i]);
  };
  function open(w) {
    box.innerHTML = `<div class="im">${thumb(w)}</div><div class="tx"><button class="x" aria-label="Close">×</button>
      <h2>${esc(w.name)}</h2><div class="sub" style="font:400 12px JetBrains Mono">${esc(w.group)} · ${esc(w.kind)}</div>
      <p>${esc(w.blurb || (w.soon ? "Concept product site, in the works." : ""))}</p>${(w.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join("")}<br>
      ${w.url ? `<a class="go" href="${esc(w.url)}" ${/^https?:/.test(w.url) ? 'target="_blank" rel="noopener"' : ""}>Open ↗</a>` : ""}</div>`;
    zoom.classList.add("on"); box.querySelector(".x").onclick = close;
  }
  const close = () => zoom.classList.remove("on");
  zoom.addEventListener("click", e => { if (e.target === zoom) close(); });
  const key = e => { if (e.key === "Escape") close(); };
  desk.addEventListener("pointerdown", down); addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("keydown", key);
  addEventListener("resize", place);
  return () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("keydown", key); removeEventListener("resize", place); };
}
