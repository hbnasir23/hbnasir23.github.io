import { esc, G, reduce, revealOf, revealFit, scrubK, touch } from "./_shared.js";

export function mount(stage, { me, clients, projects, demos, experience, skills }) {
  const letters = s => [...s].map(c => `<span>${c === " " ? "&nbsp;" : esc(c)}</span>`).join("");
  // rows alternate: text left / preview right, then text right / preview left
  const row = (it, kind, i) => {
    const flip = i % 2 === 1;
    const inner = `<span class="n">${esc(it.name)}</span><span class="k">${esc(kind)} · ${esc(it.kind)}</span>`;
    const rv = `data-reveal="${esc(revealOf(it))}" data-fit="${revealFit(it)}" data-label="${esc(it.name)}" data-side="${flip ? "l" : "r"}"`;
    const cls = flip ? "flip" : "";
    return it.url ? `<a class="${cls}" href="${esc(it.url)}" ${/^https?:/.test(it.url) ? 'target="_blank" rel="noopener"' : ""} ${rv}>${inner}</a>` : `<div class="r ${cls}" ${rv}>${inner}</div>`;
  };
  const words = me.about.split(" ").map(w => `<span class="w">${esc(w)}</span>`).join(" ");
  stage.innerHTML = `
  <section class="hero"><h1 class="big l1" aria-label="${esc(me.name)}">${letters("Haris")}</h1><div class="big l2" aria-hidden="true">${letters("Bin Nasir")}</div>
    <div class="sub"><span>${esc(me.line)}</span><span><b>${esc(me.role)}</b><br>${esc(me.city)}</span></div></section>
  <div class="band"><div class="tr">${("Developer ✦ Designer ✦ Automation ✦ ").repeat(6)}</div></div>
  <div class="lbl">Client sites</div><div class="list">${clients.map((c, i) => row(c, "client", i)).join("")}</div>
  <div class="lbl">Projects</div><div class="list">${projects.map((p, i) => row(p, "project", i)).join("")}</div>
  <section class="pin"><div class="stack">${["1.5 yrs", "3 jobs", "2 wins", "30 demos"].map(s => `<div>${letters(s)}</div>`).join("")}</div><div class="cap">scroll</div></section>
  <div class="band b2"><div class="tr">${skills.join(" ✦ ")} ✦ ${skills.join(" ✦ ")}</div></div>
  <div class="lbl">Demo sites</div><div class="list">${demos.map((d, i) => row({ name: d.name, kind: d.fx, url: d.live ? `work/${d.slug}/` : null, img: d.live ? `work/${d.slug}/thumb.webp` : null, hue: d.hue }, d.live ? "live demo" : "soon", i)).join("")}</div>
  <div class="lbl">About</div><p class="about">${words}</p>
  <section class="end"><div class="lbl" style="padding:0;margin-top:0">Let's work</div><a class="mail" href="mailto:${me.email}" data-magnetic>${me.email}</a>
    <div class="links"><a href="${me.whatsapp}" target="_blank" rel="noopener" data-magnetic>WhatsApp</a>${me.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener" data-magnetic>${esc(l.label)}</a>`).join("")}</div></section>`;

  const gsap = G(); if (!gsap || reduce()) { stage.querySelectorAll(".about .w").forEach(w => w.style.opacity = 1); return () => {}; }
  // hero letters drop in, then fly apart on scroll
  gsap.from(stage.querySelectorAll(".hero .big span"), { yPercent: 110, opacity: 0, rotate: 8, duration: 1, ease: "expo.out", stagger: .04 });
  stage.querySelectorAll(".hero .big span").forEach((s, i) => gsap.to(s, {
    y: () => (i % 2 ? -1 : 1) * (80 + (i * 37) % 160), rotate: (i % 3 - 1) * 14, ease: "none",
    scrollTrigger: { trigger: ".style-kinetic .hero", start: "top top", end: "bottom top", scrub: true } }));
  // marquee bands move with scroll direction/speed
  stage.querySelectorAll(".band .tr").forEach((t, i) => gsap.to(t, { xPercent: i ? 30 : -30, ease: "none",
    scrollTrigger: { trigger: t, start: "top bottom", end: "bottom top", scrub: scrubK(.6) } }));
  // list rows slide in from alternating sides
  stage.querySelectorAll(".list > *").forEach((r, i) => gsap.from(r.querySelector(".n"), { xPercent: r.classList.contains("flip") ? 30 : -30, opacity: 0, ease: "power3.out",
    scrollTrigger: { trigger: r, start: "top 95%", end: "top 65%", scrub: scrubK(.8) } }));
  // pinned stat words swap with letters flipping
  const words4 = [...stage.querySelectorAll(".pin .stack > div")];
  gsap.set(words4.slice(1).flatMap(w => [...w.children]), { yPercent: 110 });
  const tl = gsap.timeline({ scrollTrigger: { trigger: ".style-kinetic .pin", start: "top top", end: "+=" + innerHeight * (touch ? 1.6 : 2.5), pin: true, anticipatePin: 1, scrub: touch ? .2 : .8 } });
  words4.forEach((w, i) => { if (i === 0) return;
    tl.to(words4[i - 1].children, { yPercent: -110, stagger: .03, ease: "power2.in" }).to(w.children, { yPercent: 0, stagger: .03, ease: "power2.out" }, "<.15"); });
  // about text lights up word by word
  gsap.to(stage.querySelectorAll(".about .w"), { opacity: 1, stagger: .05, ease: "none", scrollTrigger: { trigger: ".style-kinetic .about", start: "top 80%", end: "bottom 45%", scrub: true } });
  return () => {};
}
