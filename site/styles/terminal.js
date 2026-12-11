import { esc, reduce } from "./_shared.js";

const ART = [
  "────────────────────────────────────────",
  "  HARIS BIN NASIR  /  developer & designer",
  "  karachi, pk  /  portfolio v2.0",
  "────────────────────────────────────────"].join("\n");

export function mount(stage, { me, clients, projects, demos, experience, awards, skills, services, allWork }) {
  stage.innerHTML = `<h1 class="sr">${esc(me.name)} — ${esc(me.role)}</h1><div class="scan"></div>
  <div class="win"><div class="bar"><i></i><i></i><i></i><span>haris@karachi: ~/portfolio</span></div>
    <div class="out" aria-live="polite"></div>
    <label class="line"><span class="p">haris@karachi:~$</span><input autocomplete="off" spellcheck="false" aria-label="Type a command"></label></div>
  <div class="chips">${["help", "about", "clients", "projects", "demos", "experience", "awards", "skills", "contact", "clear"].map(c => `<button data-c="${c}">${c}</button>`).join("")}</div>`;
  const out = stage.querySelector(".out"), input = stage.querySelector("input");
  const hist = []; let hi = 0;
  const print = (html, cls = "") => { const p = document.createElement("pre"); if (cls) p.className = cls; p.innerHTML = html; out.append(p); out.scrollTop = out.scrollHeight; };
  const lnk = (u, t) => u ? `<a href="${esc(u)}" ${/^https?:/.test(u) ? 'target="_blank" rel="noopener"' : ""}>${esc(t || u)}</a>` : esc(t);
  const list = arr => arr.map((x, i) => `  <span class="p">[${i + 1}]</span> ${lnk(x.url, x.name)}  <span class="m">— ${esc(x.kind)}</span>\n      ${esc(x.blurb || "")}`).join("\n");

  const cmds = {
    help: () => print(`available commands:
  <span class="p">about</span>       who I am
  <span class="p">clients</span>     live sites I built for companies
  <span class="p">projects</span>    things I built myself
  <span class="p">demos</span>       concept product sites
  <span class="p">experience</span>  where I've worked
  <span class="p">awards</span>      competitions won
  <span class="p">skills</span>      stack
  <span class="p">contact</span>     how to reach me
  <span class="p">open</span> &lt;name&gt;  open a project, e.g. open pneumoscan
  <span class="p">style</span> &lt;name&gt; switch design: bento dust infinite scatter kinetic cinematic editorial road os
  <span class="p">clear</span>       clear the screen`),
    about: () => print(`${esc(me.name)} — ${esc(me.role)}, ${esc(me.city)}\n${esc(me.about)}\n\n${me.stats.map(s => `  ${esc(s.n).padEnd(9)} ${esc(s.t)}`).join("\n")}`),
    clients: () => print(list(clients)),
    projects: () => print(list(projects)),
    demos: () => print(demos.map(d => `  ${d.live ? `<span class="p">●</span> ${lnk(`work/${d.slug}/`, d.name)}` : `<span class="m">○ ${esc(d.name)}</span>`}  <span class="m">${esc(d.fx)}${d.live ? "" : " (soon)"}</span>`).join("\n")),
    experience: () => print(experience.map(x => `  <span class="p">${esc(x.when).padEnd(20)}</span>${esc(x.role)} @ ${esc(x.org)}\n  ${" ".repeat(20)}<span class="m">${esc(x.what)}</span>`).join("\n")),
    awards: () => print(awards.map(a => `  🏆 ${esc(a.t)}  <span class="m">${esc(a.s)}</span>`).join("\n")),
    skills: () => print("  " + skills.map(s => `<span class="p">${esc(s)}</span>`).join("  ")),
    contact: () => print(`  email     ${lnk("mailto:" + me.email, me.email)}\n  whatsapp  ${lnk(me.whatsapp, "+92 331 8115853")}\n${me.links.map(l => `  ${l.label.toLowerCase().padEnd(9)} ${lnk(l.url)}`).join("\n")}\n\n  services: ${services.map(s => `${esc(s.t)} (${esc(s.p)})`).join(" · ")}`),
    clear: () => { out.innerHTML = ""; },
    open: arg => {
      const w = allWork().find(x => x.name.toLowerCase().replace(/\s/g, "").includes((arg || "").toLowerCase().replace(/\s/g, "")));
      if (!arg || !w) return print(`<span class="m">open: no match for "${esc(arg || "")}". try: open seoneuralyze</span>`);
      if (!w.url) return print(`<span class="m">${esc(w.name)} has no public link yet.</span>`);
      print(`opening ${lnk(w.url, w.name)} …`); window.open(w.url, /^https?:/.test(w.url) ? "_blank" : "_self");
    },
    style: arg => { const b = document.querySelector(`.dock button[data-s="${arg}"]`); b ? b.click() : print(`<span class="m">style: unknown "${esc(arg || "")}"</span>`); },
    sudo: () => print(`<span class="m">nice try. hire me instead → </span>${lnk("mailto:" + me.email, me.email)}`),
  };
  function run(raw) {
    const line = raw.trim(); print(`<span class="p">haris@karachi:~$</span> ${esc(line)}`);
    if (!line) return; hist.push(line); hi = hist.length;
    const [c, ...rest] = line.split(/\s+/); const f = cmds[c.toLowerCase()];
    f ? f(rest.join(" ")) : print(`<span class="m">command not found: ${esc(c)}. type "help"</span>`);
  }
  input.addEventListener("keydown", e => {
    if (e.key === "Enter") { run(input.value); input.value = ""; }
    else if (e.key === "ArrowUp") { hi = Math.max(0, hi - 1); input.value = hist[hi] || ""; e.preventDefault(); }
    else if (e.key === "ArrowDown") { hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ""; }
    else if (e.key === "Tab") { e.preventDefault(); const m = Object.keys(cmds).find(k => k.startsWith(input.value)); if (m) input.value = m + " "; }
  });
  stage.querySelector(".chips").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { run(b.dataset.c); } });
  stage.querySelector(".win").addEventListener("click", e => { if (!e.target.closest("a")) input.focus({ preventScroll: true }); });

  // boot sequence (typed)
  const boot = ["booting portfolio v2.0 …", "loading 4 client sites, 8 projects, 30 demos … ok", "type <span class=\"p\">help</span> or tap a command below"];
  print(esc(ART), "art");
  let alive = true;
  (async () => {
    for (const l of boot) {
      if (!alive) return;
      if (reduce()) { print(l); continue; }
      const p = document.createElement("pre"); out.append(p);
      const txt = l.replace(/<[^>]+>/g, "");
      for (let i = 0; i <= txt.length; i += 2) { if (!alive) return; p.textContent = txt.slice(0, i); await new Promise(r => setTimeout(r, 12)); }
      p.innerHTML = l;
    }
    cmds.about();
    if (matchMedia("(hover:hover)").matches) input.focus({ preventScroll: true });
  })();
  return () => { alive = false; };
}
