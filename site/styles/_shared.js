export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
// phones: the finger moves the page directly, so scrubbed effects must track it 1:1 (a lagging scrub feels like rubber)
export const touch = matchMedia("(hover:none) and (pointer:coarse)").matches;
export const scrubK = v => touch ? true : v;
export const G = () => window.gsap;

// screenshots in images/clients|work have a 720px-wide copy (name-720.webp) for cards, phones and previews
export const small = src => /^images\/(clients|work)\/[^/]+\.webp$/.test(src || "") ? src.replace(/\.webp$/, "-720.webp") : src;
// value for data-reveal: screenshot, else the item's colour
export const revealOf = it => small(it.img) || (it.hue || "#151513");
// how the hover preview should fit: screenshots fill the frame, logos sit inside it
export const revealFit = it => it.img && !/work|clients/.test(it.img) ? "contain" : "cover";

// a thumbnail: screenshot, logo, or a typographic tile in the demo's colour
export function thumb(it, cls = "") {
  if (it.img && /work|clients/.test(it.img)) {
    const sm = small(it.img), set = sm !== it.img ? ` srcset="${esc(sm)} 720w, ${esc(it.img)} 1440w" sizes="(max-width:700px) 92vw, 600px"` : "";
    return `<img class="${cls}" src="${esc(sm)}"${set} alt="${esc(it.name)} screenshot" loading="lazy" decoding="async">`;
  }
  if (it.img) return `<div class="${cls} logo-tile"><img src="${esc(it.img)}" alt="${esc(it.name)} logo" loading="lazy" decoding="async"></div>`;
  const bg = it.hue || "#1d1d1b";
  const fg = isLight(bg) ? "#151513" : "#fff";
  return `<div class="${cls} type-tile" style="background:${bg};color:${fg}"><b>${esc(it.name)}</b><small>${esc(it.kind || "")}</small></div>`;
}
export function isLight(hex) {
  const h = hex.replace("#", ""); if (h.length < 6) return false;
  const [r, g, b] = [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 > 150;
}
export const link = (it, inner, cls = "") => it.url
  ? `<a class="${cls}" href="${esc(it.url)}" ${/^https?:/.test(it.url) ? 'target="_blank" rel="noopener"' : ""}>${inner}</a>`
  : `<div class="${cls}${it.soon ? " soon" : ""}">${inner}</div>`;

export function contactHTML(me) {
  return `<a href="mailto:${me.email}" data-magnetic>${me.email}</a>
  <a href="${me.whatsapp}" target="_blank" rel="noopener" data-magnetic>WhatsApp</a>
  ${me.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener" data-magnetic>${esc(l.label)}</a>`).join("")}`;
}

// split text into word spans for animation
export const words = s => esc(s).split(" ").map(w => `<span class="w"><span>${w}</span></span>`).join(" ");
