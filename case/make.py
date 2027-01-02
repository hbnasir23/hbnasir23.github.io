"""Builds the three flagship case-study pages: python case/make.py (from portfolio-live)."""
import html, os
HERE = os.path.dirname(os.path.abspath(__file__))
E = html.escape

CASES = [
 dict(id='sitepulse', name='Sitepulse', accent='#e2412b', bg='#f3eee4', ink='#1b1714',
  line='A health check for websites and online shops: nine checks, a score and fixes in plain English.',
  url='https://sitepulse-sable.vercel.app', stack=['Next.js 15', 'TypeScript', 'PostgreSQL', 'Playwright', 'Flutter', 'GitHub Actions'],
  shots=[('sitepulse', 'Home page'), ('sitepulse-report', 'A report (example.com)')],
  phone='sitepulse-report-phone',
  problem="Shopify turns off storefront script tags on 1 March 2027. Many small stores still load apps that way and will not notice until their pop-ups, reviews or subscriptions quietly stop. Owners also rarely know their certificate, speed or email setup is broken until a customer complains.",
  built=["Paste an address, get a score out of 100 from nine checks: SSL, Shopify script tags, speed on a phone, broken links, search basics, phone layout, email DNS (SPF, DMARC, MX), security headers and uptime.",
         "Each finding comes with a plain-English fix. Every report has its own public page, a share image with the score, and a badge.",
         "Sign in by emailed link or code, add your sites and switch on weekly rescans. Alerts go out only when something changes.",
         "A Flutter Android app for the same account."],
  eng=[("A job queue in Postgres", "Scans run as jobs claimed with <code>FOR UPDATE SKIP LOCKED</code>, so two workers never take the same one. Failed jobs retry with exponential backoff and end up \"dead\" with their error after three tries. Stale locks from crashed workers are reclaimed."),
       ("Rate limits that hold on serverless", "A fixed-window counter in Postgres instead of memory, so the 5 scans an hour limit holds across Vercel instances."),
       ("Safe to point at any address", "The scanner fetches URLs that strangers type, so every address is resolved and checked against private, loopback and cloud-metadata ranges (SSRF) before a request is made."),
       ("A real browser on Vercel", "Speed and phone-layout checks run in headless Chromium through Playwright, using a serverless Chromium build in production."),
       ("Private stays private", "Cached results are reused for a few minutes, but never handed from a private monitored site to someone else.")],
  nums=[("9", "checks per scan"), ("51", "automated tests"), ("~1 min", "per full scan of a real store")],
  caveat="Live, and I use it to check real Shopify stores. Phone notifications are not wired up yet."),
 dict(id='fixbot', name='Fixbot', accent='#111111', bg='#ffd400', ink='#111111',
  line='An AI agent that tests a website the way a visitor uses it, and writes up what broke.',
  url='https://fixbot-mu.vercel.app', stack=['Next.js 15', 'TypeScript', 'Playwright', 'Gemini', 'PostgreSQL', 'Server-sent events'],
  shots=[('fixbot', 'Home page'), ('fixbot-run', 'Replay of a real run')], phone='fixbot-phone',
  problem="Most shops never test their own checkout on a phone. Scripted end-to-end tests break every time the page changes, and small teams don't write them at all.",
  built=["Give it an address and a goal, such as \"add a product to the cart and reach checkout\". The agent opens a real browser on a phone or desktop screen, reads the page, and taps and types step by step.",
         "Every step is saved with a screenshot, the reason for the action, console errors and failed network requests. You can watch it live and replay it afterwards, with the element it touched highlighted.",
         "Bugs come with a severity and a suggested fix. The whole run can be downloaded as a Playwright test."],
  eng=[("Guard rails around the model", "The agent stays on the same site, types only test data, never pays and never solves CAPTCHAs. These rules are enforced in code around every action, not just asked for in the prompt."),
       ("Detectors next to the agent", "Console errors, failing requests and buttons covered by other elements are caught by automatic detectors, so a bug is reported even when the model doesn't notice it."),
       ("Live replay", "Steps stream to the browser over server-sent events while the run is in progress."),
       ("An eval harness", "Five small test sites, four with one planted bug each and one that works, make up 30 cases. Every change is measured against them.")],
  nums=[("11/15", "goals reached"), ("15/15", "planted bugs found"), ("0/8", "false serious bugs on the clean site")],
  caveat="Measured on my own 30-case set with gemini-3.1-flash-lite. I tuned the agent on these same cases and bugs are graded by keyword, so read these as a tuning set, not a benchmark."),
 dict(id='dukaan', name='Dukaan', accent='#f2a93b', bg='#0f3d2e', ink='#fbf5e9',
  line='A WhatsApp shop desk: customers order in English or Roman Urdu, and the owner gets a neat order book.',
  url='https://dukaan-zeta-nine.vercel.app', stack=['Express', 'TypeScript', 'PostgreSQL', 'React', 'WhatsApp Cloud API', 'Gemini'],
  shots=[('dukaan', 'Sign-in screen')], phone='dukaan-phone',
  problem="Small Pakistani shops take orders in WhatsApp chats: size, colour, address and \"COD ya bank transfer?\" are scattered across messages. Orders get lost and cash-on-delivery money owed by couriers is hard to track.",
  built=["A bot that understands messages like \"black hoodie medium chahiye\", asks for what is missing and writes up the order.",
         "An order board the owner drags from new to shipped to delivered, with courier slip PDFs, payment screenshots and human takeover of any chat.",
         "Stock per size and colour, cash-on-delivery tracking by courier, best sellers, and a chat simulator to try it without WhatsApp."],
  eng=[("Rules first, model second", "Intent and fields (size, colour, quantity, city) are read by rules written for Roman Urdu spellings. The model is only asked when the rules are unsure."),
       ("Safe with many shops", "Every query is filtered by shop, shop WhatsApp tokens are stored with AES-256-GCM, and replies go out only after the database commit. Tests cover two-shop isolation and two customers racing for the last item."),
       ("WhatsApp's 24-hour rule", "Free-text replies only inside the customer-service window. Outside it the dashboard tells the owner the customer was not messaged.")],
  nums=[("95/100", "intents right on my test messages"), ("12", "automated tests"), ("2", "languages, English and Roman Urdu")],
  caveat="The 100 test messages are synthetic and written by me, so the accuracy is optimistic. Live with the simulator; not yet connected to a real WhatsApp number."),
]

CSS = """*{box-sizing:border-box}body{margin:0;font:17px/1.65 'Inter Tight',system-ui,sans-serif;color:#1b1a17;background:#faf8f3}
a{color:inherit}.wrap{max-width:66rem;margin:0 auto;padding:0 clamp(1rem,4vw,2rem)}
.hero{background:var(--bg);color:var(--ink);padding:1.2rem 0 3.5rem}
.top{display:flex;justify-content:space-between;font:500 .85rem 'JetBrains Mono',monospace;margin-bottom:3.5rem}
.top a{text-decoration:none;opacity:.8}.top a:hover{opacity:1;text-decoration:underline}
.kind{font:500 .8rem 'JetBrains Mono',monospace;text-transform:uppercase;letter-spacing:.12em;opacity:.75}
h1{font:400 clamp(3rem,9vw,6.5rem)/.95 'Instrument Serif',serif;margin:.4rem 0 1rem;letter-spacing:-.02em}
.line{font-size:clamp(1.1rem,2.2vw,1.45rem);max-width:40rem;margin:0 0 1.6rem}
.cta{display:inline-flex;gap:.5rem;align-items:center;background:var(--accent);color:var(--bg);padding:.8rem 1.2rem;font-weight:600;text-decoration:none;border-radius:2px;transition:transform .2s}
.cta:hover{transform:translateY(-2px)}.cta span{transition:transform .2s}.cta:hover span{transform:translateX(4px)}
.stack{display:flex;flex-wrap:wrap;gap:.4rem;margin:1.6rem 0 0;padding:0;list-style:none}
.stack li{font:.78rem 'JetBrains Mono',monospace;border:1px solid currentColor;padding:.2rem .55rem;opacity:.85}
.shots{display:grid;grid-template-columns:1fr 15rem;gap:1.2rem;margin-top:-1.8rem;align-items:start}
.vid{margin:2.5rem 0 4.5rem;position:relative;z-index:2}.vid video{display:block;width:100%;height:auto;border:1px solid #0002;box-shadow:0 18px 40px -24px #0006;background:#000}.vid .cap{font-size:.9rem;opacity:.7;margin:.6rem 0 0}.hero .more{margin:.9rem 0 0;font-size:.92rem}.hero .more a{color:inherit}figure{margin:0}figure img{display:block;width:100%;height:auto;border:1px solid #0002;box-shadow:0 18px 40px -24px #0006;background:#fff}
figcaption{font:.78rem 'JetBrains Mono',monospace;color:#6d675c;margin-top:.5rem}
.more{margin-top:1.2rem}
section.s{padding:3rem 0 0}h2{font:400 2.2rem/1.1 'Instrument Serif',serif;margin:0 0 1rem}
.cols{display:grid;grid-template-columns:14rem 1fr;gap:1.5rem 3rem}.cols h2{margin:0}
ul.b{margin:0;padding-left:1.1rem}ul.b li{margin-bottom:.6rem}
.eng{display:grid;gap:1rem}.eng div{border-left:3px solid var(--mark);padding:.1rem 0 .1rem 1rem}.eng h3{margin:0 0 .2rem;font-size:1.02rem}.eng p{margin:0;color:#3e3a33}
code{font:.88em 'JetBrains Mono',monospace;background:#0000000d;padding:.05rem .3rem}
.nums{display:grid;grid-template-columns:repeat(3,1fr);gap:1rem;margin-bottom:1rem}
.nums div{border-top:3px solid var(--mark);padding-top:.6rem}.nums b{display:block;font:400 2.6rem/1 'Instrument Serif',serif}.nums span{font-size:.9rem;color:#5b564c}
.caveat{font-size:.92rem;color:#5b564c;background:#f0ece2;padding:.8rem 1rem;margin:0}
.next{display:flex;flex-wrap:wrap;gap:.6rem 2rem;justify-content:space-between;padding:3rem 0;margin-top:3rem;border-top:1px solid #0002;font:500 .9rem 'JetBrains Mono',monospace}
@media (max-width:46rem){.shots{grid-template-columns:1fr}.shots .ph{max-width:15rem}.cols{grid-template-columns:1fr}.nums{grid-template-columns:1fr}}"""

VIDEO = {'sitepulse': ('A real scan of example.com, start to finish (34 s).', [('Free checker pages', 'https://sitepulse-sable.vercel.app/tools'), ('Shopify Jan 15 guide', 'https://sitepulse-sable.vercel.app/guides/shopify-app-removal-january-15')]), 'fixbot': ("A real run: Fixbot tests the Sitepulse sign-in page and writes up the result (44 s).", [('Checkout testing page', 'https://fixbot-mu.vercel.app/test/checkout-testing')]), 'dukaan': ('A customer orders a hoodie in the chat simulator, then the owner confirms it (60 s).', [('WhatsApp shop bot page', 'https://dukaan-zeta-nine.vercel.app/whatsapp-shop-bot')])}

def page(c, i):
    nxt = CASES[(i + 1) % len(CASES)]
    mark = c['accent'] if c['id'] != 'fixbot' else '#e0b800'
    shots = ''.join(f'<figure class="{"" if k == 0 else "more"}"><img src="../images/case/{s}.webp" alt="{E(name)}: {E(cap)}" loading="{"eager" if k == 0 else "lazy"}"><figcaption>{E(cap)}</figcaption></figure>'
                    for k, (s, cap) in enumerate(c['shots']) for name in [c['name']])
    eng = ''.join(f'<div><h3>{E(h)}</h3><p>{p}</p></div>' for h, p in c['eng'])
    nums = ''.join(f'<div><b>{E(n)}</b><span>{E(t)}</span></div>' for n, t in c['nums'])
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(c['name'])}: case study · Haris Bin Nasir</title><meta name="description" content="{E(c['line'])}">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Inter+Tight:wght@400;600&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
<style>:root{{--bg:{c['bg']};--ink:{c['ink']};--accent:{c['accent']};--mark:{mark}}}{CSS}</style></head><body>
<header class="hero"><div class="wrap"><div class="top"><a href="../">← Haris Bin Nasir</a><span>Case study {i + 1} of 3</span></div>
<div class="kind">Flagship project · built and running</div><h1>{E(c['name'])}</h1><p class="line">{E(c['line'])}</p>
<a class="cta" href="{c['url']}">Open the live app <span>→</span></a><p class="more">{' · '.join(f'<a href="{u}">{E(t)}</a>' for t, u in VIDEO[c['id']][1])}</p>
<ul class="stack">{''.join(f'<li>{E(s)}</li>' for s in c['stack'])}</ul></div></header>
<main class="wrap"><section class="vid"><video controls muted playsinline preload="none" poster="../images/case/{c['shots'][0][0]}.webp" src="../videos/{c['id']}.mp4"></video><p class="cap">{E(VIDEO[c['id']][0])}</p></section><div class="shots"><div>{shots}</div><figure class="ph"><img src="../images/case/{c['phone']}.webp" alt="{E(c['name'])} on a phone" loading="lazy"><figcaption>On a phone</figcaption></figure></div>
<section class="s cols"><h2>The problem</h2><p>{E(c['problem'])}</p></section>
<section class="s cols"><h2>What I built</h2><ul class="b">{''.join(f'<li>{E(b)}</li>' for b in c['built'])}</ul></section>
<section class="s cols"><h2>Engineering</h2><div class="eng">{eng}</div></section>
<section class="s cols"><h2>Numbers</h2><div><div class="nums">{nums}</div><p class="caveat">{E(c['caveat'])}</p></div></section>
<nav class="next"><a href="../">All work</a><a href="{nxt['id']}.html">Next: {E(nxt['name'])} →</a></nav></main></body></html>
"""

for i, c in enumerate(CASES):
    open(os.path.join(HERE, c['id'] + '.html'), 'w', encoding='utf-8').write(page(c, i))
print('wrote', ', '.join(c['id'] + '.html' for c in CASES))
