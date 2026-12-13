import { esc, thumb, link, G, reduce, revealOf, touch } from "./_shared.js";

export function mount(stage, { me, clients, projects, demos, experience, awards, skills, services }) {
  const card = (it, w) => link(it, `
      <div class="shot">${thumb(it)}</div>
      <div class="kind">${esc(it.kind)}</div><div class="nm">${esc(it.name)}</div>
      <p class="bl">${esc(it.blurb)}</p>${(it.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join("")}`, `t ${w}`);

  stage.innerHTML = `<div class="bx">
    <section class="t hero">
      <div class="role">${esc(me.role)} — open to remote work</div>
      <div><h1>${esc(me.name)}</h1><p>${esc(me.line)}</p>
        <div class="cta"><a class="btn" href="#bento-work" data-magnetic>See my work</a><a class="btn ghost" href="mailto:${me.email}" data-magnetic>Hire me</a></div></div>
    </section>
    <figure class="t photo" style="margin:0"><img src="${me.photo}" alt="Portrait of ${esc(me.name)}"><span class="loc">● ${esc(me.city)}</span></figure>
    ${me.stats.map(s => `<div class="t stat"><b>${esc(s.n)}</b><span>${esc(s.t)}</span></div>`).join("")}

    <div class="sec" id="bento-work"><h3>Client sites</h3><p>Live sites I built for companies I've worked with.</p></div>
    ${clients.map((c, i) => card(c, ["w8", "w4", "w6", "w6"][i % 4])).join("")}

    <div class="sec"><h3>Projects</h3><p>AI tools, apps and automations I designed and built.</p></div>
    ${projects.map((p, i) => card(p, i < 2 || i >= 6 ? "w6" : "w3")).join("")}

    <div class="sec"><h3>Demo sites</h3><p>Concept product sites with made-up brands, built to show design and motion.</p></div>
    <div class="demos">${demos.map(d => {
      const it = { name: d.name, kind: d.fx, hue: d.hue, img: d.live ? `work/${d.slug}/thumb.webp` : null, url: d.live ? `work/${d.slug}/` : null, soon: !d.live };
      return link(it, `${thumb(it)}<span class="badge">${d.live ? "Live" : "Soon"}</span><span class="nm">${esc(d.name)}<small>${esc(d.fx)}</small></span>`, "d");
    }).join("")}</div>

    <section class="t w8 xp"><h2>Experience</h2><ul>${experience.map(x => `<li><span class="when">${esc(x.when)}</span><div><b>${esc(x.role)} · ${esc(x.org)}</b><span>${esc(x.what)}</span></div></li>`).join("")}</ul>
      <p class="bl" style="margin-top:16px">${esc(me.about)}</p></section>
    <section class="t w4 aw"><h2>Awards</h2>${awards.map(a => `<b>${esc(a.t)}</b><div class="bl">${esc(a.s)}</div>`).join("")}<img src="${awards[0].img.replace(/\.webp$/, "-720.webp")}" alt="DevDay25 certificate" loading="lazy" decoding="async"></section>
    <div class="t skills" aria-label="Skills"><div class="mq">${[...skills, ...skills].map(s => `<span>${esc(s)} ✦</span>`).join("")}</div></div>

    <section class="t contact"><h3>Have a project?<br>Let's talk.</h3><div class="links">
      <a href="mailto:${me.email}" data-magnetic>${me.email}</a><a href="${me.whatsapp}" target="_blank" rel="noopener" data-magnetic>WhatsApp</a>
      ${me.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener" data-magnetic>${esc(l.label)}</a>`).join("")}</div>
      <div class="svc">${services.map(s => `<div>${esc(s.t)}<span>${esc(s.p)}</span></div>`).join("")}</div>
    </section>
  </div>`;

  const gsap = G();
  if (gsap && !reduce()) {
    gsap.from(stage.querySelectorAll(".hero, .photo, .stat"), { y: 40, opacity: 0, duration: .9, ease: "power3.out", stagger: .06 });
    stage.querySelectorAll(".sec, .t:not(.hero):not(.photo):not(.stat), .demos .d").forEach(el =>
      gsap.from(el, { y: touch ? 24 : 50, opacity: 0, duration: touch ? .5 : .8, ease: "power3.out", scrollTrigger: { trigger: el, start: touch ? "top 102%" : "top 90%" } }));
  }
  return () => {};
}
