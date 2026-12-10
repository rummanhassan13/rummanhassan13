// Shared section frame: one card look for every profile section.
export const LIME = "#A8FF2A";
export const MINT = "#5EF2C2";

// glows: [{ x, y, rx, ry, c, o }]
export function frame(w, h, glows = []) {
  const g = glows.map((q, i) =>
    `<radialGradient id="glow${i}" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${q.x} ${q.y}) scale(${q.rx} ${q.ry})"><stop offset="0" stop-color="${q.c}" stop-opacity="${q.o}"/><stop offset="1" stop-color="${q.c}" stop-opacity="0"/></radialGradient>`).join("");
  return `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12151A"/><stop offset="1" stop-color="#0C0E11"/></linearGradient>
    <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="0.9" fill="#F7F8FA" opacity="0.045"/></pattern>
    <linearGradient id="edge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${LIME}" stop-opacity="0"/><stop offset="0.25" stop-color="${LIME}" stop-opacity="0.55"/><stop offset="0.6" stop-color="${MINT}" stop-opacity="0.25"/><stop offset="1" stop-color="${MINT}" stop-opacity="0"/></linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${LIME}"/><stop offset="1" stop-color="${MINT}"/></linearGradient>
    ${g}
    <clipPath id="frame"><rect width="${w}" height="${h}" rx="16"/></clipPath>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="${w}" height="${h}" fill="url(#bg)"/>
    <rect width="${w}" height="${h}" fill="url(#dots)"/>
    ${glows.map((_, i) => `<rect width="${w}" height="${h}" fill="url(#glow${i})"/>`).join("")}
  </g>
  <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="15.5" fill="none" stroke="#F7F8FA" stroke-opacity="0.1"/>
  <rect x="24" y="0" width="${w - 48}" height="1.2" fill="url(#edge)"/>`;
}

// Consistent "~/name" section header with an accent underline and right-hand note.
export function header(w, name, note, MONO) {
  return `<text x="48" y="58" font-family="${MONO}" font-size="22" font-weight="700" fill="#F7F8FA"><tspan fill="${LIME}">~/</tspan>${name}</text>
  <rect x="48" y="72" width="${w - 96}" height="1" fill="#F7F8FA" opacity="0.07"/><rect x="48" y="71" width="${Math.max(80, name.length * 13.5 + 30)}" height="2" rx="1" fill="url(#accent)"/>
  <text x="${w - 48}" y="58" text-anchor="end" font-family="${MONO}" font-size="12" fill="#6B7380">${note}</text>`;
}
