import { esc, reduce } from "./_shared.js";

// Roadmap: scroll drives the camera (following a little car) along a winding 3D road past milestone signposts.
const STOPS = [
  { y: "2023", t: "Started Software Engineering at NED", k: "Education", d: "BE Software Engineering at NED University. Current CGPA 3.55." },
  { y: "Dec 2023", t: "Bano Qabil 2.0: Flutter", k: "Certificate", d: "Dart and Flutter certificate. Started building mobile apps." },
  { y: "2024", t: "Top scorer, CosmiCode", k: "Competition", d: "Top scorer in rounds 2 and 3 of the Logic & Code Clash." },
  { y: "2024", t: "HussainMustafa.com", k: "Work", d: "Ran the site and wrote SEO blogs on Flutter, Dart and Python." },
  { y: "2025", t: "1st place, DevDay25 SQL Saga", k: "Award", d: "Won against 35+ teams at FAST-NUCES Karachi." },
  { y: "2025", t: "1st place, EVOLVE'25 AI/ML", k: "Award", d: "Won the AI/ML module at NED's EVOLVE'25." },
  { y: "Sep 2025", t: "Techelix", k: "Internship", d: "Built a React + MongoDB CMS, worked on Shopify (wonairah.com) and SEO.", url: "https://wonairah.com/" },
  { y: "Dec 2025", t: "Pantoglasses", k: "Job", d: "Backend developer: custom WordPress plugins for pantoglasses.com and pantob2b.com.", url: "https://pantoglasses.com/" },
  { y: "2026", t: "SEONeuralyze & PneumoScan", k: "Projects", d: "AI tools: SEO intent matching (85%) and pneumonia detection (97.8% sensitivity).", url: "https://seo-neuralyze-frontend.vercel.app/" },
  { y: "Apps", t: "Spacia · HealthLab · Dizzables", k: "Projects", d: "Flutter apps: shop furniture and place it in your room with AR, wearable-band health vitals with telehealth, and smart gloves that turn sign language into text.", url: "https://github.com/hbnasir23/Spacia" },
  { y: "More", t: "Lets Travel · Oreon Recipes · AI Blog Automation", k: "Projects", d: "A Flutter travel booking app, a C# desktop recipe manager, and an n8n pipeline that researches, writes and publishes SEO blog posts.", url: "https://github.com/hbnasir23/newww" },
  { y: "Freelance", t: "Remote Nurse Practitioners", k: "Client site", d: "Built a Next.js + PostgreSQL job board with 597+ listings.", url: "https://remotenursepractitioners.com/" },
  { y: "Jul 2026", t: "Inhouse Software", k: "Job", d: "Associate Software Engineer on a PHP/Craft CMS + Vue.js system." },
  { y: "Next", t: "Your team?", k: "Open to work", d: "Remote, full-time or freelance. Let's talk.", url: "mailto:hbnasir23@gmail.com" },
];

export function mount(stage, { me }) {
  stage.innerHTML = `<canvas class="gl" aria-hidden="true"></canvas>
  <div class="intro"><h1>The road so far.</h1><p>${esc(me.name)}: from NED freshman to full-stack developer. Scroll to drive through it.</p><span class="go">SCROLL TO DRIVE ↓</span></div>
  <div class="runway" style="height:${STOPS.length * 90}vh"></div>
  <div class="card" aria-live="polite"><span class="kind"></span><div class="yr"></div><h2></h2><p></p><a target="_blank" rel="noopener">Open ↗</a></div>
  <div class="meter"><i></i>${STOPS.map((s, i) => `<b style="left:${(i / (STOPS.length - 1)) * 100}%">${esc(s.y.replace(/^\w+ /, ""))}</b>`).join("")}</div>
  <section class="end"><h2>End of the road?<br>Not even close.</h2><div class="links">
    <a href="mailto:${me.email}" data-magnetic>${me.email}</a><a href="${me.whatsapp}" target="_blank" rel="noopener" data-magnetic>WhatsApp</a>
    ${me.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener" data-magnetic>${esc(l.label)}</a>`).join("")}</div></section>`;
  const cv = stage.querySelector("canvas"), card = stage.querySelector(".card"), intro = stage.querySelector(".intro"),
    meter = stage.querySelector(".meter i"), runway = stage.querySelector(".runway");
  let alive = true, cleanupGL = () => {};
  const ok = (() => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch (e) { return false; } })();
  const fallback = () => {
    cv.remove(); runway.remove(); card.remove(); stage.querySelector(".meter").remove(); intro.style.position = "relative";
    intro.insertAdjacentHTML("afterend", `<div class="fallback">${STOPS.map(s => `<div><b>${esc(s.y)} · ${esc(s.t)}</b><br>${esc(s.d)}</div>`).join("")}</div>`);
  };
  if (!ok || reduce()) { fallback(); return () => {}; }

  import("three").then(THREE => {
    if (!alive) return;
    const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
    r.setPixelRatio(Math.min(devicePixelRatio, matchMedia("(pointer:coarse)").matches ? 1.5 : 2)); r.setSize(innerWidth, innerHeight, false);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene(); const sky = new THREE.Color(0xf6d8b8);
    scene.background = sky; scene.fog = new THREE.Fog(sky, 18, 70);
    const cam = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, .1, 200);
    scene.add(new THREE.HemisphereLight(0xfff3e0, 0x9c6b4a, 1.4));
    const sun = new THREE.DirectionalLight(0xffe2c0, 2.2); sun.position.set(30, 40, 10); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, far: 150 }); scene.add(sun);

    // winding road path
    const pts = []; const N = STOPS.length;
    for (let i = 0; i <= N + 2; i++) pts.push(new THREE.Vector3(Math.sin(i * 1.15) * 9 + Math.sin(i * .4) * 4, 0, -i * 16));
    const curve = new THREE.CatmullRomCurve3(pts);
    const L = 600, W = 3.2, pos = [], idx = [];
    for (let i = 0; i <= L; i++) {
      const t = i / L, p = curve.getPointAt(t), tg = curve.getTangentAt(t), side = new THREE.Vector3(-tg.z, 0, tg.x).normalize();
      pos.push(p.x + side.x * W, .02, p.z + side.z * W, p.x - side.x * W, .02, p.z - side.z * W);
      if (i < L) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); rg.setIndex(idx); rg.computeVertexNormals();
    const road = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ color: 0x3b3a40, roughness: .9, side: THREE.DoubleSide })); road.receiveShadow = true; scene.add(road);
    // dashed centre line
    const dash = new THREE.InstancedMesh(new THREE.BoxGeometry(.18, .03, 1.2), new THREE.MeshBasicMaterial({ color: 0xfff1c9 }), 220), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < 220; i++) { const t = i / 220, p = curve.getPointAt(t), tg = curve.getTangentAt(t); q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tg); m4.compose(p.setY(.05), q, new THREE.Vector3(1, 1, 1)); dash.setMatrixAt(i, m4); }
    scene.add(dash);
    // ground
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: 0xc9a47e, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, -.01, -N * 8); ground.receiveShadow = true; scene.add(ground);
    // low-poly hills, trees and rocks off the road
    const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
    const far = (x, z) => { let best = 1e9; for (let i = 0; i <= 120; i++) { const p = curve.getPointAt(i / 120); best = Math.min(best, Math.hypot(p.x - x, p.z - z)); } return best; };
    const hillGeo = new THREE.IcosahedronGeometry(1, 0), hillMat = new THREE.MeshStandardMaterial({ color: 0xd99a6c, flatShading: true });
    for (let i = 0; i < 40; i++) { const x = (rnd() - .5) * 140, z = -rnd() * (N * 16 + 40) + 10, s = 4 + rnd() * 10; if (far(x, z) < s + 6) continue;
      const h = new THREE.Mesh(hillGeo, hillMat); h.position.set(x, -s * .35, z); h.scale.set(s, s * (.6 + rnd() * .5), s); h.rotation.y = rnd() * 3; scene.add(h); }
    const trunk = new THREE.CylinderGeometry(.12, .16, .8, 6), crown = new THREE.ConeGeometry(.8, 2.2, 7);
    const tMat = new THREE.MeshStandardMaterial({ color: 0x6b4a33, flatShading: true }), cMats = [0x5f8f4e, 0x7aa35a, 0x4a7a44].map(c => new THREE.MeshStandardMaterial({ color: c, flatShading: true }));
    for (let i = 0; i < 260; i++) { const x = (rnd() - .5) * 70, z = -rnd() * (N * 16 + 30) + 8; if (far(x, z) < 5) continue;
      const g = new THREE.Group(), s = .7 + rnd() * .9; const a = new THREE.Mesh(trunk, tMat); a.position.y = .4; const b = new THREE.Mesh(crown, cMats[i % 3]); b.position.y = 1.7;
      a.castShadow = b.castShadow = true; g.add(a, b); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); }

    // milestone signposts
    const signs = STOPS.map((s, i) => {
      const t = (i + 1) / (N + 1.2), p = curve.getPointAt(t), tg = curve.getTangentAt(t), side = new THREE.Vector3(-tg.z, 0, tg.x).normalize().multiplyScalar(i % 2 ? 4.6 : -4.6);
      const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d");
      g.fillStyle = i === N - 1 ? "#e4572e" : "#fffaf2"; g.fillRect(0, 0, 512, 256); g.strokeStyle = "#2a1d14"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 246);
      g.fillStyle = i === N - 1 ? "#fffaf2" : "#e4572e"; g.font = "600 34px 'JetBrains Mono', monospace"; g.fillText(s.y.toUpperCase(), 30, 62);
      g.fillStyle = i === N - 1 ? "#fffaf2" : "#2a1d14"; g.font = "800 44px 'Bricolage Grotesque', sans-serif";
      const words = s.t.split(" "); let line = "", y = 128; for (const w of words) { if (g.measureText(line + w).width > 450) { g.fillText(line, 30, y); line = ""; y += 50; } line += w + " "; } g.fillText(line, 30, y);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const grp = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 3, 8), new THREE.MeshStandardMaterial({ color: 0x2a1d14 })); pole.position.y = 1.5; pole.castShadow = true;
      const board = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, .08), [0, 0, 0, 0, 1, 0].map(k => k ? new THREE.MeshBasicMaterial({ map: tex }) : new THREE.MeshStandardMaterial({ color: 0x2a1d14 })));
      board.position.y = 3.2; board.castShadow = true; grp.add(pole, board);
      grp.position.copy(p).add(side); grp.lookAt(curve.getPointAt(Math.max(0, t - .05)).setY(0)); scene.add(grp);
      return { t, grp };
    });

    // a little car that leads the camera
    const car = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, .45, 2), new THREE.MeshStandardMaterial({ color: 0xe4572e, roughness: .5 })); body.position.y = .45;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(.9, .4, 1), new THREE.MeshStandardMaterial({ color: 0xfff1e0 })); cab.position.set(0, .85, -.1);
    car.add(body, cab);
    const wg = new THREE.CylinderGeometry(.22, .22, .2, 14), wm = new THREE.MeshStandardMaterial({ color: 0x1b1b1b }), wheels = [];
    for (const [x, z] of [[-.55, .6], [.55, .6], [-.55, -.65], [.55, -.65]]) { const w = new THREE.Mesh(wg, wm); w.rotation.z = Math.PI / 2; w.position.set(x, .22, z); car.add(w); wheels.push(w); }
    car.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(car);

    let p = 0, cur = -2, mx = 0;
    const onMove = e => { mx = e.clientX / innerWidth - .5; };
    const onResize = () => { r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
    addEventListener("pointermove", onMove); addEventListener("resize", onResize);
    const look = new THREE.Vector3(); let raf, last = 0;
    const loop = () => {
      if (!alive) return;
      const h = runway.offsetHeight - innerHeight;
      const target = Math.max(0, Math.min(1, scrollY / Math.max(1, h)));
      p += (target - p) * .07;
      const tc = Math.min(.985, .004 + p * .95), tCar = Math.min(.995, tc + .026);
      const cp = curve.getPointAt(tc), carP = curve.getPointAt(tCar), carT = curve.getTangentAt(tCar);
      car.position.copy(carP); car.lookAt(carP.clone().add(carT));
      wheels.forEach(w => { w.rotation.x -= (p - last) * 900; }); last = p;
      const side = new THREE.Vector3(-carT.z, 0, carT.x).normalize();
      cam.position.set(cp.x + side.x * mx * 2, 3.6 + Math.sin(p * 40) * .03, cp.z + side.z * mx * 2);
      look.copy(curve.getPointAt(Math.min(1, tCar + .03))).setY(.6); cam.lookAt(look);
      intro.classList.toggle("hide", scrollY > innerHeight * .25);
      meter.style.width = (p * 100) + "%";
      // nearest milestone ahead of the camera
      let best = -1, bd = 1e9; signs.forEach((s, i) => { const d = s.t - tc; if (d > -.01 && d < .07 && d < bd) { bd = d; best = i; } });
      if (best !== cur) {
        cur = best; card.classList.toggle("on", best >= 0);
        if (best >= 0) { const s = STOPS[best]; card.querySelector(".kind").textContent = s.k; card.querySelector(".yr").textContent = s.y;
          card.querySelector("h2").textContent = s.t; card.querySelector("p").textContent = s.d; const a = card.querySelector("a");
          if (s.url) { a.href = s.url; a.style.display = ""; } else a.style.display = "none"; }
      }
      r.render(scene, cam); raf = requestAnimationFrame(loop);
    };
    loop();
    cleanupGL = () => { cancelAnimationFrame(raf); removeEventListener("pointermove", onMove); removeEventListener("resize", onResize);
      scene.traverse(o => { o.geometry?.dispose(); [].concat(o.material || []).forEach(m => { m.map?.dispose(); m.dispose(); }); }); r.dispose(); };
  }).catch(fallback);
  return () => { alive = false; cleanupGL(); };
}
