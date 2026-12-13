import { esc, reduce, isLight, small } from "./_shared.js";

// Scroll drives a camera down a corridor of floating project panels (Three.js).
export function mount(stage, { me, clients, projects, demos, experience }) {
  const items = [...clients.map(c => ({ ...c, g: "Client site" })), ...projects.map(p => ({ ...p, g: "Project" })),
    ...demos.filter(d => d.live).map(d => ({ name: d.name, kind: d.fx, hue: d.hue, img: `work/${d.slug}/thumb.webp`, url: `work/${d.slug}/`, blurb: "Concept product site, made-up brand.", g: "Demo site" }))];
  const STEP = 9;
  stage.innerHTML = `<canvas class="gl" aria-hidden="true"></canvas>
  <section class="intro"><h1>${esc(me.name)}</h1><p>${esc(me.line)}</p><div class="scroll">SCROLL TO FLY THROUGH ${items.length} PIECES ↓</div></section>
  <div class="runway" style="height:${items.length * 70}vh"></div>
  <div class="hud" style="opacity:0"><div class="k"></div><h2></h2><p></p><a target="_blank" rel="noopener">Open ↗</a></div>
  <div class="count"></div>
  <section class="outro"><div class="xp">${experience.map(x => `<div><span>${esc(x.when)}</span>${esc(x.role)}<br>${esc(x.org)}</div>`).join("")}</div>
    <h2>Let's build the next one.</h2><div class="links"><a href="mailto:${me.email}" data-magnetic>${me.email}</a><a href="${me.whatsapp}" target="_blank" rel="noopener" data-magnetic>WhatsApp</a>
    ${me.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener" data-magnetic>${esc(l.label)}</a>`).join("")}</div></section>`;

  const cv = stage.querySelector("canvas.gl"), hud = stage.querySelector(".hud"), count = stage.querySelector(".count"), runway = stage.querySelector(".runway");
  let alive = true, cleanupGL = () => {};
  const fallback = () => {
    cv.remove(); runway.remove(); hud.remove(); count.remove();
    stage.querySelector(".intro").insertAdjacentHTML("afterend", `<div class="fallback">${items.map(i => `<a href="${esc(i.url || "#")}" target="_blank" rel="noopener">${esc(i.name)} <small style="font:12px JetBrains Mono;color:#8a90a3">${esc(i.kind)}</small></a>`).join("")}</div>`);
  };
  const ok = (() => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch (e) { return false; } })();
  if (!ok || reduce()) { fallback(); return () => {}; }

  import("three").then(THREE => {
    if (!alive) return;
    const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
    r.setPixelRatio(Math.min(devicePixelRatio, matchMedia("(pointer:coarse)").matches ? 1.5 : 2)); r.setSize(innerWidth, innerHeight, false);
    const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x07080c, 6, 34); scene.background = new THREE.Color(0x07080c);
    const cam = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, .1, 100); cam.position.set(0, 0, 6);
    // star dust
    const sg = new THREE.BufferGeometry(), N = 1500, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 40; pos[i * 3 + 1] = (Math.random() - .5) * 24; pos[i * 3 + 2] = 8 - Math.random() * (items.length * STEP + 20); }
    sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0x8fa8ff, size: .04, transparent: true, opacity: .7 })));
    const loader = new THREE.TextureLoader(), meshes = [];
    const typeTex = it => {
      const c = document.createElement("canvas"); c.width = 1024; c.height = 640; const g = c.getContext("2d");
      g.fillStyle = it.hue || "#1b2033"; g.fillRect(0, 0, 1024, 640);
      g.fillStyle = isLight(it.hue || "#000") ? "#111" : "#fff"; g.font = "400 120px 'Instrument Serif', serif"; g.fillText(it.name, 60, 420);
      g.font = "28px 'JetBrains Mono', monospace"; g.globalAlpha = .75; g.fillText((it.kind || "").toUpperCase(), 64, 500);
      if (it.img) { const im = new Image(); im.src = it.img; im.onload = () => { g.drawImage(im, 1024 - 360, 80, 280, 280); t.needsUpdate = true; }; }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
    };
    items.forEach((it, i) => {
      const tex = it.img && /work|clients/.test(it.img) ? loader.load(small(it.img), t => { t.colorSpace = THREE.SRGBColorSpace; }) : typeTex(it);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
      const side = i % 2 ? 1 : -1;
      m.position.set(side * 2.6, (i % 3 - 1) * .5, -i * STEP - 14);
      m.rotation.y = -side * .35; m.userData = { it, side };
      scene.add(m); meshes.push(m);
    });
    let mx = 0, my = 0, p = 0, cur = -1;
    const onMove = e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; };
    const onResize = () => { r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
    const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
    const onClick = e => {
      if (e.target !== cv) return;
      v2.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(v2, cam);
      const hit = ray.intersectObjects(meshes)[0]; if (hit && hit.object.userData.it.url) window.open(hit.object.userData.it.url, "_blank", "noopener");
    };
    addEventListener("pointermove", onMove); addEventListener("resize", onResize); cv.style.pointerEvents = "auto"; addEventListener("click", onClick);
    let raf;
    const loop = () => {
      if (!alive) return;
      const top = runway.offsetTop, h = runway.offsetHeight - innerHeight;
      const target = Math.max(0, Math.min(1, (scrollY - top + innerHeight) / Math.max(1, h + innerHeight)));
      p += (target - p) * .08;
      const z = 6 - p * ((items.length - 1) * STEP + 14);
      cam.position.z = z; cam.position.x += (mx * 1.2 - cam.position.x) * .05; cam.position.y += (-my * .8 - cam.position.y) * .05;
      cam.lookAt(cam.position.x * .3, 0, z - 10);
      meshes.forEach(m => { const d = Math.abs(m.position.z - (z - 6)); m.rotation.y = -m.userData.side * Math.min(.6, d * .04 + .15); m.material.opacity = Math.max(.15, 1 - d / 26); });
      const idx = Math.max(0, Math.min(items.length - 1, Math.round((-z - 8) / STEP)));
      const inRun = scrollY > top - innerHeight * .5 && scrollY < top + runway.offsetHeight - innerHeight * .4;
      hud.style.opacity = inRun ? 1 : 0;
      if (idx !== cur) {
        cur = idx; const it = items[idx];
        hud.classList.toggle("r", meshes[idx].userData.side < 0); hud.querySelector(".k").textContent = `${it.g} · ${it.kind}`; hud.querySelector("h2").textContent = it.name;
        hud.querySelector("p").textContent = it.blurb || ""; const a = hud.querySelector("a");
        if (it.url) { a.href = it.url; a.style.display = ""; } else a.style.display = "none";
        count.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
      }
      r.render(scene, cam); raf = requestAnimationFrame(loop);
    };
    loop();
    cleanupGL = () => { cancelAnimationFrame(raf); removeEventListener("pointermove", onMove); removeEventListener("resize", onResize); removeEventListener("click", onClick);
      scene.traverse(o => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); r.dispose(); };
  }).catch(fallback);
  return () => { alive = false; cleanupGL(); };
}
