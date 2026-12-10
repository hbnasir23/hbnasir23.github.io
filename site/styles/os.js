import { esc, thumb } from "./_shared.js";

// "Haris OS": a desktop with icons and draggable, resizable windows.
export function mount(stage, { me, clients, projects, demos, experience, awards, skills, services }) {
  const ICONS = [
    ["about", "About Haris", "🙂", "#ffd166"], ["projects", "Projects", "📁", "#5aa9ff"], ["clients", "Client sites", "🌐", "#4cd3a5"],
    ["demos", "Demo sites", "🎨", "#ff7ab6"], ["terminal", "Terminal", "⌨️", "#2b2b30"], ["notes", "Experience.txt", "📝", "#fff3b0"],
    ["contact", "Contact", "✉️", "#ff8a5b"], ["resume", "Resume.pdf", "📄", "#e9e4ff"],
  ];
  stage.innerHTML = `
  <div class="bar"><b>Haris OS</b><button data-o="about">About</button><button data-o="projects">Projects</button><button data-o="contact">Contact</button><span class="sp"></span><span class="clock"></span></div>
  <div class="hello"><h1>${esc(me.name)}</h1><p>${esc(me.role)} · double-click an icon</p></div>
  <div class="icons">${ICONS.map(([k, l, g, c]) => `<button class="ic" data-o="${k}"><span class="g" style="background:${c}">${g}</span>${esc(l)}</button>`).join("")}</div>`;

  const clock = stage.querySelector(".clock");
  const tick = () => { clock.textContent = new Date().toLocaleString("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit" }) + " · Karachi"; };
  tick(); const ti = setInterval(tick, 20000);

  const all = [...clients.map(c => ({ ...c, g: "Client site" })), ...projects.map(p => ({ ...p, g: "Project" })),
    ...demos.map(d => ({ id: d.slug, name: d.name, kind: d.fx, hue: d.hue, url: d.live ? `work/${d.slug}/` : null, soon: !d.live, g: "Demo site" }))];
  const fileGrid = list => `<div class="grid">${list.map(it => `<button class="file" data-f="${esc(it.id)}"><div class="th">${thumb(it)}</div>${esc(it.name)}${it.soon ? " (soon)" : ""}</button>`).join("")}</div>`;
  const ext = u => /^https?:/.test(u || "") ? 'target="_blank" rel="noopener"' : "";
  const APPS = {
    about: { t: "About Haris", w: 560, h: 430, html: () => `<div class="about"><img src="${me.photo}" alt="${esc(me.name)}"><div><h2>${esc(me.name)}</h2>
      <p>${esc(me.role)} · ${esc(me.city)}</p><p>${esc(me.about)}</p><p>${esc(me.line)}</p></div></div>
      <div class="stats">${me.stats.map(s => `<div><b>${esc(s.n)}</b>${esc(s.t)}</div>`).join("")}</div>` },
    projects: { t: "Projects", w: 620, h: 440, html: () => fileGrid(all.filter(x => x.g === "Project")) },
    clients: { t: "Client sites", w: 620, h: 420, html: () => fileGrid(all.filter(x => x.g === "Client site")) },
    demos: { t: "Demo sites", w: 660, h: 460, html: () => fileGrid(all.filter(x => x.g === "Demo site")) },
    notes: { t: "Experience.txt", w: 460, h: 440, html: () => `<div class="notes">${experience.map(x => `<b>${esc(x.role)}</b>, ${esc(x.org)}<br><i>${esc(x.when)}</i> — ${esc(x.what)}<br>`).join("<br>")}<br>
      ${awards.map(a => `🏆 ${esc(a.t)}`).join("<br>")}<br><br>Skills: ${skills.map(esc).join(", ")}</div>` },
    terminal: { t: "Terminal", w: 560, h: 360, html: () => `<div class="term">haris@os:~$ whoami
${esc(me.name)} — ${esc(me.role)}
haris@os:~$ ls clients/
${clients.map(c => `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.name)}</a>`).join("   ")}
haris@os:~$ ls projects/
${projects.map(p => p.url ? `<a href="${esc(p.url)}" ${ext(p.url)}>${esc(p.name)}</a>` : esc(p.name)).join("   ")}
haris@os:~$ cat services.txt
${services.map(s => `${esc(s.t)} ........ ${esc(s.p)}`).join("\n")}
haris@os:~$ █</div>` },
    contact: { t: "Contact", w: 420, h: 380, html: () => `<div class="contact"><a href="mailto:${me.email}">Email <span>${me.email}</span></a>
      <a href="${me.whatsapp}" target="_blank" rel="noopener">WhatsApp <span>+92 331 8115853</span></a>
      ${me.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} <span>↗</span></a>`).join("")}</div>` },
  };

  let z = 10, n = 0; const open = {};
  function openWin(key, extra) {
    if (key === "resume") { window.open("assets/resume.pdf", "_blank"); return; }
    const id = extra ? "f-" + extra.id : key;
    if (open[id]) { focus(open[id]); return; }
    const app = extra ? { t: extra.name, w: 520, h: 470, html: () => `<div class="prev">${extra.img && /work|clients/.test(extra.img) ? `<img src="${esc(extra.img)}" alt="">` : `<div style="height:220px;border-radius:8px;overflow:hidden">${thumb(extra)}</div>`}
      <h2>${esc(extra.name)}</h2><div class="k">${esc(extra.g)} · ${esc(extra.kind)}</div><p>${esc(extra.blurb || (extra.soon ? "Concept product site, coming soon." : ""))}</p>
      ${extra.url ? `<a class="btn" href="${esc(extra.url)}" ${ext(extra.url)}>Open ↗</a>` : ""}</div>` } : APPS[key];
    const w = document.createElement("section"); w.className = "win"; w.setAttribute("role", "dialog"); w.setAttribute("aria-label", app.t);
    const vw = stage.clientWidth, vh = stage.clientHeight; n++;
    w.style.width = Math.min(app.w, vw - 20) + "px"; w.style.height = Math.min(app.h, vh - 140) + "px";
    w.style.left = Math.max(10, Math.min(vw - app.w - 130, 60 + (n % 6) * 34)) + "px"; w.style.top = (50 + (n % 6) * 28) + "px";
    w.innerHTML = `<div class="tb"><div class="dots"><button class="c" aria-label="Close"></button><button class="m" aria-label="Minimise"></button><button class="z" aria-label="Maximise"></button></div><span>${esc(app.t)}</span></div><div class="bd">${app.html()}</div>`;
    stage.append(w); open[id] = w; focus(w);
    const close = () => { w.classList.add("closing"); setTimeout(() => w.remove(), 180); delete open[id]; };
    w.querySelector(".c").onclick = close; w.querySelector(".m").onclick = close;
    w.querySelector(".z").onclick = () => w.classList.toggle("max");
    w.addEventListener("pointerdown", () => focus(w));
    w.querySelectorAll(".file").forEach(f => f.addEventListener("click", () => openWin(null, all.find(x => x.id === f.dataset.f))));
    // drag by title bar
    const tb = w.querySelector(".tb");
    tb.addEventListener("pointerdown", e => {
      if (e.target.closest("button")) return; const sx = e.clientX, sy = e.clientY, l = w.offsetLeft, t = w.offsetTop;
      tb.setPointerCapture(e.pointerId);
      const mv = ev => { w.style.left = l + ev.clientX - sx + "px"; w.style.top = Math.max(30, t + ev.clientY - sy) + "px"; };
      const upf = () => { tb.removeEventListener("pointermove", mv); tb.removeEventListener("pointerup", upf); };
      tb.addEventListener("pointermove", mv); tb.addEventListener("pointerup", upf);
    });
    tb.addEventListener("dblclick", () => w.classList.toggle("max"));
  }
  const focus = w => { w.style.zIndex = ++z; };
  const touch = matchMedia("(hover:none)").matches;
  stage.querySelectorAll("[data-o]").forEach(b => b.addEventListener(b.classList.contains("ic") && !touch ? "dblclick" : "click", () => openWin(b.dataset.o)));
  stage.querySelectorAll(".ic").forEach(b => b.addEventListener("keydown", e => { if (e.key === "Enter") openWin(b.dataset.o); }));
  openWin("about");
  if (innerWidth > 900) setTimeout(() => openWin("clients"), 350);
  return () => clearInterval(ti);
}
