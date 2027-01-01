// Single source of truth for every portfolio style. Real facts only (see cv/Haris_Profile.md).
export const me = {
  name: "Haris Bin Nasir",
  short: "Haris",
  role: "Full-stack developer & designer",
  city: "Karachi, Pakistan",
  line: "I design and build websites, apps and automations that look good and actually work.",
  about: "Software engineer finishing a BE in Software Engineering at NED University (CGPA 3.55). About 1.5 years of professional work across PHP, WordPress, React, Vue and Flutter, plus AI and automation projects on the side.",
  photo: "images/haris-headshot.webp",
  email: "hbnasir23@gmail.com",
  whatsapp: "https://wa.me/923318115853",
  links: [
    { label: "GitHub", url: "https://github.com/hbnasir23" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/haris-bin-nasir/" },
    { label: "X", url: "https://x.com/haris_b_nasir" },
    { label: "Resume", url: "assets/resume.pdf" },
  ],
  stats: [
    { n: "1.5 yrs", t: "professional work" },
    { n: "3", t: "companies" },
    { n: "2× 1st", t: "DevDay25 · EVOLVE'25" },
    { n: "3.55", t: "CGPA, NED" },
  ],
};

// Live sites built for clients / employers
export const clients = [
  { id: "rnp", name: "Remote Nurse Practitioners", kind: "Job board", url: "https://remotenursepractitioners.com/",
    img: "images/work/rnp.webp", tags: ["Next.js", "Prisma", "PostgreSQL"],
    blurb: "Niche job board with 597+ remote NP jobs, filters by state and specialty, built end to end from a designer's screens." },
  { id: "panto", name: "Pantoglasses", kind: "E-commerce", url: "https://pantoglasses.com/",
    img: "images/clients/pantoglasses.webp", tags: ["WordPress", "WooCommerce", "PHP plugins"],
    blurb: "Eyewear store: set up the WooCommerce store, custom WordPress plugins in PHP, backend features and on-page SEO across ~100 pages." },
  { id: "pantob2b", name: "Panto B2B", kind: "Wholesale store", url: "https://pantob2b.com/",
    img: "images/clients/pantob2b.webp", tags: ["WordPress", "PHP", "B2B"],
    blurb: "The wholesale side of Pantoglasses: set up its WooCommerce store, with tailored backend functionality for trade buyers." },
  { id: "techelix", name: "Techelix", kind: "Company website", url: "https://techelix.co/",
    img: "images/clients/techelix.webp", tags: ["WordPress", "PHP", "Responsive"],
    blurb: "The Techelix company site, built in WordPress: services, industries and solutions pages, careers and contact." },
  { id: "wonairah", name: "Wonairah", kind: "Shopify store", url: "https://wonairah.com/",
    img: "images/clients/wonairah.webp", tags: ["Shopify", "Liquid", "Responsive"],
    blurb: "Beauty and cosmetics store built at Techelix: theme customisation, page layouts and mobile polish." },
];

// Things I built myself
export const projects = [
  { id: "sitepulse", name: "Sitepulse", kind: "Website health SaaS", url: "case/sitepulse.html", img: "images/work/sitepulse.webp",
    tags: ["Next.js", "TypeScript", "PostgreSQL", "Playwright", "Flutter"], blurb: "Nine checks on any site or Shopify store (SSL, script-tag deadline, speed, links, email DNS, security) with a score, public report, weekly rescans and an Android app. Postgres job queue, SSRF-safe fetching, 51 tests." },
  { id: "fixbot", name: "Fixbot", kind: "AI testing agent", url: "case/fixbot.html", img: "images/work/fixbot.webp",
    tags: ["TypeScript", "Playwright", "Gemini", "Next.js", "SSE"], blurb: "Give it a URL and a goal; an AI agent clicks through a real browser, films every step, reports bugs with fixes and exports a Playwright test. Guard rails in code and a 30-case eval harness." },
  { id: "dukaan", name: "Dukaan", kind: "WhatsApp shop bot", url: "case/dukaan.html", img: "images/work/dukaan.webp",
    tags: ["Express", "TypeScript", "PostgreSQL", "React", "WhatsApp API"], blurb: "Customers order in English or Roman Urdu on WhatsApp; the owner gets an order board, stock, COD tracking by courier and courier slips. Multi-shop isolation, encrypted tokens." },
  { id: "admitloom", name: "Admitloom Event Tickets", kind: "WordPress plugin", url: "https://wordpress.org/plugins/admitloom-event-tickets/", img: "images/work/admitloom.webp",
    tags: ["PHP", "WordPress", "WooCommerce", "PDF + QR"], blurb: "Listed in the official WordPress.org plugin directory. Sell event tickets through WooCommerce checkout: ticket types with capacity and sale dates, emailed PDF tickets with QR codes, attendee lists." },
  { id: "murmur", name: "Murmur", kind: "Feedback board SaaS", url: "https://murmurfeedback.vercel.app/", img: "images/work/murmur.webp",
    tags: ["React", "Vercel functions", "PostgreSQL", "pg_trgm"], blurb: "Public feedback boards: users post ideas and vote, duplicates are caught while typing, teams run a roadmap and changelog from a private admin link. Embeddable widget." },
  { id: "sabaq", name: "Sabaq", kind: "WhatsApp AI tutor", url: "https://sabaq-flame.vercel.app/", img: "images/work/sabaq.webp",
    tags: ["Node.js", "PostgreSQL", "WhatsApp API", "Gemini", "React"], blurb: "English lessons over WhatsApp: learners answer by text or voice, an LLM marks them, teachers follow progress on a dashboard. 69 tests, eval suite." },
  { id: "seo", name: "SEONeuralyze", kind: "AI SEO tool", url: "https://seo-neuralyze-frontend.vercel.app/", img: "images/work/seo.webp",
    tags: ["Python", "SBERT", "Playwright", "React"], blurb: "Finds pages competing for the same Google search. Sentence-Transformers model, 85% accuracy, with a stealth crawler." },
  { id: "pneumo", name: "PneumoScan", kind: "AI healthcare", url: "https://pneumo-scan-theta.vercel.app/", img: "images/work/pneumo.webp",
    tags: ["Python", "FastAPI", "Deep learning", "React"], blurb: "Chest X-ray + symptoms to flag pneumonia at 97.8% sensitivity, with a guardrail for non-medical images." },
  { id: "hollowline", name: "Hollowline", kind: "3D browser game", url: "https://haris-d.itch.io/hollowline", img: "images/work/game-hollowline.webp",
    tags: ["Three.js", "WebGL", "Web Audio"], blurb: "Neon tunnel racer: dodge gates and blades, close calls trigger slow motion, x8 multiplier, procedural music." },
  { id: "nightgig", name: "Night Gig", kind: "3D browser game", url: "https://haris-d.itch.io/night-gig", img: "images/work/game-night-gig.webp",
    tags: ["Three.js", "WebGL", "Game design"], blurb: "City job runner: deliveries, repairs and cash runs against the clock, with traffic, combos and saved upgrades." },
  { id: "lantern", name: "Lantern Drift", kind: "Browser game", url: "https://haris-d.itch.io/lantern-drift", img: "images/work/game-lantern-drift.webp",
    tags: ["Canvas", "JavaScript", "Bot AI"], blurb: "Race three AI lanterns up the night sky through wind, birds and branches. Levels unlock as you win." },
  { id: "pebble", name: "Pebble & Puff", kind: "2-player browser game", url: "https://haris-d.itch.io/pebble-and-puff", img: "images/work/game-pebble-puff.webp",
    tags: ["Canvas", "Physics", "Local co-op"], blurb: "Co-op puzzle platformer for two on one keyboard or phone: a heavy stone and a light cloud solve 5 levels together." },
  { id: "spacia", name: "Spacia", kind: "AR furniture app", url: "https://github.com/hbnasir23/Spacia", img: "images/work/spacia.webp", logo: "images/spacia-logo.webp",
    tags: ["Flutter", "Firebase", "Stripe"], blurb: "Shop furniture and preview it in your room with AR. Customer, business and admin dashboards." },
  { id: "healthlab", name: "HealthLab", kind: "Health app", url: "https://github.com/hbnasir23/heath_lab", img: "images/healthlab-logo.webp",
    tags: ["Flutter", "Supabase"], blurb: "Wearable band vitals, telehealth, appointment booking and a pharmacy module." },
  { id: "blog", name: "AI Blog Automation", kind: "n8n pipeline", url: null, img: "images/n8n-logo.svg",
    tags: ["n8n", "OpenAI", "WordPress"], blurb: "Researches, writes, links and publishes long-form posts to WordPress with SEO metadata." },
  { id: "dizz", name: "Dizzables", kind: "Sign language app", url: "projects/dizzables-details.html", img: "images/dizzables-logo.webp",
    tags: ["Flutter", "BLE", "ESP32"], blurb: "Talks to ESP32 smart gloves over Bluetooth and translates gestures in real time." },
  { id: "travel", name: "Lets Travel", kind: "Travel app", url: "https://github.com/hbnasir23/newww", img: "images/lets-travel-logo.svg",
    tags: ["Flutter", "Firebase"], blurb: "Destinations, hotels and rooms with reviews and booking info." },
  { id: "oreon", name: "Oreon Recipes", kind: "Desktop app", url: "https://github.com/AunZaidii/Oreon-Recipes", img: "images/work/oreon.webp", logo: "images/oreon-recipes-logo.webp",
    tags: ["C#", "WinForms"], blurb: "Desktop recipe manager with logins, categories and video tutorials." },
];

// Concept product sites (fictional brands). `live:true` once built under /work/<slug>/
export const demos = [
  { slug: "fizz", name: "Fizzwell Soda", fx: "Rolling cans", hue: "#ff5a36", live: true },
  { slug: "aural", name: "Aural One", fx: "Exploded headphones", hue: "#9aa4b2", live: true },
  { slug: "stride", name: "Stride Lab", fx: "Sneaker configurator", hue: "#c6f432", live: true },
  { slug: "noir", name: "Velour Noir", fx: "Liquid perfume", hue: "#c9a06b", live: true },
  { slug: "brew", name: "Brew & Bloom", fx: "3D coffee carousel", hue: "#8a5a3b", live: true },
  { slug: "tempo", name: "Tempo Watch", fx: "3D rotation on scroll", hue: "#2f3b52", live: true },
  { slug: "loop", name: "Loop Lookbook", fx: "Infinite fashion gallery", hue: "#e8dcc8", live: true },
  { slug: "dew", name: "Dew Skin", fx: "Sticky grid story", hue: "#f2b8c6", live: true },
  { slug: "volt", name: "Volt EV", fx: "Cinematic fly-through", hue: "#3d7bff", live: true },
  { slug: "lens", name: "Lumen Camera", fx: "3D gallery path", hue: "#111111", live: true },
  { slug: "keys", name: "Clack Keyboards", fx: "Typeable 3D keyboard", hue: "#7a5cff", live: true },
  { slug: "fest", name: "Static Fest", fx: "Kinetic typography", hue: "#ff2e88", live: true },
  { slug: "drop", name: "Drop Studio", fx: "Ghost-trail type", hue: "#00d084", live: true },
  { slug: "stay", name: "Stay Kyoto", fx: "WebGL page transitions", hue: "#b5483b", live: true },
  { slug: "gem", name: "Orbit Jewels", fx: "Ripple hover", hue: "#d4af37", live: true },
  { slug: "leaf", name: "Leaf & Pot", fx: "Stack to grid", hue: "#3f7d4e", live: true },
  { slug: "crumb", name: "Crumb Bakery", fx: "Scattered polaroids", hue: "#e3a857", live: true },
  { slug: "steep", name: "Steep Tea", fx: "Letter animations", hue: "#6b8f4e", live: true },
  { slug: "prism", name: "Prism Phone", fx: "Layered zoom", hue: "#ff7a00", live: true },
  { slug: "table", name: "Table Nine", fx: "Wavy infinite text", hue: "#a0332c", live: true },
  { slug: "surge", name: "Surge Energy", fx: "Dust dissolve", hue: "#00e5ff", live: true },
  { slug: "atelier", name: "Atelier Form", fx: "Infinite canvas", hue: "#d9d2c5", live: true },
  { slug: "pulse", name: "Pulse Fitness", fx: "3D scroll text", hue: "#ff3b3b", live: true },
  { slug: "box", name: "Boxed Monthly", fx: "Folding box", hue: "#c58b4a", live: true },
  { slug: "kicks", name: "Kicks Grid", fx: "3D product grid", hue: "#ffffff", live: true },
  { slug: "hefta", name: "Hefta Gear", fx: "Swing + bundle builder", hue: "#ff6b2c", live: true },
  { slug: "hollo", name: "Hollo Home", fx: "Day-to-night room", hue: "#c4693f", live: true },
  { slug: "furlo", name: "Furlo Pet Co.", fx: "Mascot & treat rain", hue: "#f5b82e", live: true },
  { slug: "ambrel", name: "Ambrel Face Oil", fx: "Gooey oil drops", hue: "#e8a13a", live: true },
  { slug: "pipkin", name: "Pipkin Baby", fx: "Crib mobile physics", hue: "#8ec5ef", live: true },
];

export const experience = [
  { when: "Jul 2026 – Aug 2026", role: "Associate Software Engineer", org: "Inhouse Software", what: "PHP + Craft CMS backend, Vue.js frontend, async queue jobs." },
  { when: "Dec 2025 – Jun 2026", role: "Backend Developer", org: "Pantoglasses", what: "Custom WordPress plugins in PHP for retail and B2B stores." },
  { when: "Sep 2025 – Jan 2026", role: "Web Developer Intern", org: "Techelix", what: "Built the company website techelix.co in WordPress; React CMS with MongoDB; Shopify and SEO work." },
  { when: "Earlier", role: "Website Developer & Manager", org: "HussainMustafa.com", what: "Site upkeep and SEO blogs on Flutter, Dart and Python." },
];

export const awards = [
  { t: "1st place — DevDay25 SQL Saga", s: "ACM NUCES, FAST Karachi · 35+ teams", img: "images/devday25-certificate.webp" },
  { t: "1st place — EVOLVE'25 AI/ML", s: "TE-Links, NED University", img: "images/ned-evolve25-certificate.webp" },
];

export const skills = ["React", "Next.js", "TypeScript", "Vue.js", "Node.js", "PHP", "Laravel", "WordPress", "Shopify", "Python", "FastAPI", "PostgreSQL", "MongoDB", "Supabase", "Firebase", "Flutter", "n8n", "Three.js", "GSAP", "Figma"];

export const services = [
  { t: "Website fixes & speed", p: "from $49" },
  { t: "Websites & WordPress", p: "from $199" },
  { t: "Mobile apps", p: "from $399" },
  { t: "Automation & AI", p: "from $79" },
];

// every card in one list (for galleries)
export const allWork = () => [
  ...clients.map(c => ({ ...c, group: "Client site" })),
  ...projects.map(p => ({ ...p, group: "Project" })),
  ...demos.map(d => ({ id: d.slug, name: d.name, kind: d.fx, url: d.live ? `work/${d.slug}/` : null, img: d.live ? `work/${d.slug}/thumb.webp` : null, hue: d.hue, group: "Demo site", soon: !d.live })),
];
