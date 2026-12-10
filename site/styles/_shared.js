export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const G = () => window.gsap;

// value for data-reveal: screenshot, else the item's colour
export const revealOf = it => it.img || (it.hue || "#151513");
// how the hover preview should fit: screenshots fill the frame, logos sit inside it
export const revealFit = it => it.img && !/work|clients/.test(it.img) ? "contain" : "cover";

// a thumbnail: screenshot, logo, or a typographic tile in the demo's colour
export function thumb(it, cls = "") {
  if (it.img && /work|clients/.test(it.img)) return `<img class="${cls}" src="${esc(it.img)}" alt="${esc(it.name)} screenshot" loading="lazy">`;
  if (it.img) return `<div class="${cls} logo-tile"><img src="${esc(it.img)}" alt="${esc(it.name)} logo" loading="lazy"></div>`;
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
