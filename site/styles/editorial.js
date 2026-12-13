import { esc, G, reduce, revealOf, revealFit, small, touch } from "./_shared.js";

export function mount(stage, { me, clients, projects, demos, experience, awards }) {
  const today = new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const ext = u => /^https?:/.test(u || "") ? 'target="_blank" rel="noopener"' : "";
  const idxRow = (it, i, k) => {
    const inner = `<span class="no">${String(i + 1).padStart(2, "0")}</span><span class="nm">${esc(it.name)}</span><span class="k">${esc(k)}</span>`;
    const rv = `data-reveal="${esc(revealOf(it))}" data-fit="${revealFit(it)}" data-label="${esc(it.name)}"`;
    return it.url ? `<a href="${esc(it.url)}" ${ext(it.url)} ${rv}>${inner}</a>` : `<div class="r" ${rv}>${inner}</div>`;
  };
  stage.innerHTML = `
  <div class="mast"><span>The Nasir Review</span><span>Issue 02 · ${esc(today)}</span><span>${esc(me.city)}</span></div>
  <header class="title"><h1>Haris <em>Bin</em> Nasir</h1></header>
  <section class="deck">
    <p class="lede">${esc(me.line)} A developer who designs, from Karachi, on websites, apps and automations.</p>
    <p>${esc(me.about)}<br><br>${experience.map(x => `<b>${esc(x.org)}</b> — ${esc(x.role)}, ${esc(x.when)}.`).join(" ")}</p>
    <figure style="margin:0"><img src="${me.photo}" alt="Portrait of ${esc(me.name)}"><small>The developer, photographed in Karachi.</small></figure>
  </section>
  <div class="kicker"><span>Feature · Client sites</span><span>scroll →</span></div>
  <h2 class="h2">Built for real businesses</h2>
  <section class="hscroll"><div class="track">${clients.map((c, i) => `<a class="feat" href="${esc(c.url)}" target="_blank" rel="noopener">
    <div class="im"><img src="${esc(small(c.img))}" srcset="${esc(small(c.img))} 720w, ${esc(c.img)} 1440w" sizes="(max-width:700px) 92vw, 50vw" alt="${esc(c.name)} screenshot" loading="lazy" decoding="async"></div>
    <div class="cap"><span class="no">${i + 1}</span><div><h3>${esc(c.name)}</h3><p>${esc(c.blurb)}</p></div></div></a>`).join("")}</div></section>
  <div class="kicker"><span>Index · Projects</span><span>${projects.length} entries</span></div>
  <div class="index">${projects.map((p, i) => idxRow(p, i, p.kind)).join("")}</div>
  <blockquote class="quote" style="margin-left:0;margin-right:0">“The automation worked. The writing, not so much.”<small>— Haris, on building an AI blog pipeline</small></blockquote>
  <div class="kicker"><span>Contents · Demo sites</span><span>concept brands</span></div>
  <div class="cols">${demos.map((d, i) => `<div class="it">${d.live ? `<a href="work/${d.slug}/" class="dimg"><img src="work/${d.slug}/thumb.webp" alt="${esc(d.name)} concept site" loading="lazy" decoding="async"></a>` : ""}<span>No. ${String(i + 1).padStart(2, "0")} · ${d.live ? "live" : "forthcoming"}</span>
    ${d.live ? `<b><a href="work/${d.slug}/" style="text-decoration:none">${esc(d.name)} ↗</a></b>` : `<b>${esc(d.name)}</b>`}<p>${esc(d.fx)}.</p></div>`).join("")}
    ${awards.map(a => `<div class="it"><span>Honours</span><b>${esc(a.t)}</b><p>${esc(a.s)}</p></div>`).join("")}</div>
  <section class="colo"><h2>Letters to the editor.</h2><div><a href="mailto:${me.email}">${me.email}</a><a href="${me.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>
    ${me.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}</div></section>`;

  const gsap = G(); if (!gsap || reduce()) return () => {};
  gsap.from(stage.querySelectorAll(".title h1, .deck > *"), { y: 40, opacity: 0, duration: 1, ease: "power3.out", stagger: .08 });
  const track = stage.querySelector(".track");
  gsap.to(track, { x: () => -(track.scrollWidth - innerWidth), ease: "none",
    scrollTrigger: { trigger: stage.querySelector(".hscroll"), start: "top top", end: () => "+=" + (track.scrollWidth - innerWidth), pin: true, anticipatePin: 1, scrub: touch ? .15 : .8, invalidateOnRefresh: true } });
  stage.querySelectorAll(".index > *, .cols .it").forEach(el => gsap.from(el, { y: 24, opacity: 0, duration: .7, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%" } }));
  return () => {};
}
