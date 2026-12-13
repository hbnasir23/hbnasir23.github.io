import { esc, thumb, G, reduce, touch } from "./_shared.js";

// Name drawn as sand particles: they gather into the text, scatter from the cursor, blow away as you scroll.
export function mount(stage, { me, clients, projects, demos, experience, awards }) {
  const items = [...clients.map(c => ({ ...c, g: "Client site" })), ...projects.map(p => ({ ...p, g: "Project" }))];
  stage.innerHTML = `
  <section class="hero"><h1 class="sr">${esc(me.name)} — ${esc(me.role)}</h1><canvas class="dust" aria-hidden="true"></canvas>
    <div class="meta"><p>${esc(me.line)}</p><div>${esc(me.role)}<br>${esc(me.city)}<br><span class="hint">move the cursor · scroll to dissolve</span></div></div>
  </section>
  <div class="wrap">
    <h2 class="snap">Selected work</h2>
    ${items.map(it => `<article class="row snap">
      <div class="pic">${thumb(it)}</div>
      <div><div class="kind">${esc(it.g)} · ${esc(it.kind)}</div>
      <div class="nm">${it.url ? `<a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.name)} ↗</a>` : esc(it.name)}</div>
      <p class="bl">${esc(it.blurb)}</p>${(it.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div></article>`).join("")}
    <h2 class="snap">Demo sites</h2>
    <div class="demos snap">${demos.map(d => d.live
      ? `<a href="work/${d.slug}/"><img class="tn" src="work/${d.slug}/thumb.webp" alt="" loading="lazy" decoding="async">${esc(d.name)} <small>${esc(d.fx)}</small></a>`
      : `<div class="soon"><i style="background:${d.hue}"></i>${esc(d.name)} <small>soon</small></div>`).join("")}</div>
    <h2 class="snap">Path so far</h2>
    <div class="xp snap">${experience.map(x => `<div><span>${esc(x.when)}</span><div><b>${esc(x.role)}, ${esc(x.org)}</b><span style="font-family:Inter Tight">${esc(x.what)}</span></div></div>`).join("")}
      ${awards.map(a => `<div><span>award</span><div><b>${esc(a.t)}</b><span style="font-family:Inter Tight">${esc(a.s)}</span></div></div>`).join("")}</div>
    <div class="end snap"><h2 style="margin:40px 0 24px">Say hello.</h2>
      <a href="mailto:${me.email}" data-magnetic>${me.email}</a><a href="${me.whatsapp}" target="_blank" rel="noopener" data-magnetic>WhatsApp</a>
      ${me.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener" data-magnetic>${esc(l.label)}</a>`).join("")}</div>
  </div>`;

  const cv = stage.querySelector("canvas.dust"), g = cv.getContext("2d");
  let W, H, dpr, pts = [], raf, mouse = { x: -999, y: -999 }, blow = 0, alive = true;
  function build() {
    dpr = Math.min(devicePixelRatio, touch ? 1.5 : 2); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    const off = document.createElement("canvas"); off.width = W; off.height = H; const o = off.getContext("2d");
    const lines = W < 700 ? me.name.split(" ") : [me.name.split(" ").slice(0, 2).join(" "), me.name.split(" ").slice(2).join(" ")];
    const fs = Math.min(W / (W < 700 ? 5.2 : 7.2), H / 4.2);
    o.fillStyle = "#fff"; o.font = `400 ${fs}px "Instrument Serif", serif`; o.textAlign = "center"; o.textBaseline = "middle";
    lines.forEach((l, i) => o.fillText(l, W / 2, H * .42 + (i - (lines.length - 1) / 2) * fs * .95));
    const d = o.getImageData(0, 0, W, H).data, step = W < 700 ? 3 : 4, next = [];
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (d[(y * W + x) * 4 + 3] > 128) {
      const p = pts[next.length] || { x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0 };
      p.tx = x; p.ty = y; p.s = Math.random() * 1.3 + .5; p.k = Math.random(); next.push(p);
    }
    pts = next;
  }
  function frame() {
    if (!alive) return;
    // once the name has fully blown away there is nothing to draw: idle instead of looping every particle
    if (blow >= 1) { if (!idle) { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); idle = true; } raf = requestAnimationFrame(frame); return; }
    idle = false;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    for (const p of pts) {
      const wind = blow * (60 + p.k * 260);
      const tx = p.tx + wind * 1.4, ty = p.ty - wind * .6 + Math.sin(p.k * 9 + blow * 6) * wind * .3;
      const dx = p.x - mouse.x, dy = p.y - mouse.y, dd = dx * dx + dy * dy;
      if (dd < 9000) { const f = (9000 - dd) / 9000 * 2.6; p.vx += dx / 30 * f; p.vy += dy / 30 * f; }
      p.vx += (tx - p.x) * .045; p.vy += (ty - p.y) * .045; p.vx *= .82; p.vy *= .82; p.x += p.vx; p.y += p.vy;
      g.globalAlpha = Math.max(0, 1 - blow * (0.6 + p.k)); g.fillStyle = "#e8d9b8"; g.fillRect(p.x, p.y, p.s, p.s);
    }
    raf = requestAnimationFrame(frame);
  }
  const onMove = e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
  const onLeave = () => { mouse.x = mouse.y = -999; };
  const onScroll = () => { blow = Math.min(1, scrollY / (innerHeight * .8)); };
  // phones fire resize when the address bar slides; only rebuild when the width really changes
  let idle = false, lastW = innerWidth;
  const onResize = () => { if (innerWidth === lastW) return; lastW = innerWidth; build(); };
  document.fonts.ready.then(() => { if (!alive) return; build(); if (reduce()) { pts.forEach(p => { p.x = p.tx; p.y = p.ty; }); } frame(); });
  cv.addEventListener("pointermove", onMove); cv.addEventListener("pointerleave", onLeave);
  addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onResize);

  const gsap = G();
  stage.querySelectorAll(".snap").forEach(el => {
    if (!gsap || reduce()) { el.style.cssText = "opacity:1;transform:none;filter:none"; return; }
    if (touch) el.style.filter = "none";
    gsap.to(el, { opacity: 1, y: 0, filter: touch ? "none" : "blur(0px)", duration: touch ? .8 : 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
  });
  return () => { alive = false; cancelAnimationFrame(raf); removeEventListener("scroll", onScroll); removeEventListener("resize", onResize); };
}
