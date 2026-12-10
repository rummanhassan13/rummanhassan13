// Builds Assets/live/services.svg (isometric "service skyline") and connect.svg (closing card).
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const OUT = process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), "..", "Assets", "live");
mkdirSync(OUT, { recursive: true });

const MONO = "'JetBrains Mono', SFMono-Regular, Consolas, Menlo, 'DejaVu Sans Mono', monospace";
const SANS = "Inter, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const A = "#A8FF2A", M = "#5EF2C2";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const SERVICES = [
  { name: "AI agents", h: 170, win: A, note: ["Agents that call, answer and automate,", "with tools, limits and logging."] },
  { name: "SaaS products", h: 138, win: M, note: ["Multi-tenant products with auth,", "roles and clean data models."] },
  { name: "Custom dashboards", h: 106, win: A, note: ["Reports, ledgers and admin tools", "your team can run every day."] },
  { name: "E-commerce systems", h: 74, win: M, note: ["Shopify stores and store management,", "with AI-assisted listings."] },
];

const frame = (W, H, uid) => `<defs>
<pattern id="dots${uid}" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#F7F8FA" opacity="0.06"/></pattern>
<radialGradient id="gA${uid}" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(120 40) scale(520 300)"><stop offset="0" stop-color="${A}" stop-opacity="0.12"/><stop offset="1" stop-color="${A}" stop-opacity="0"/></radialGradient>
<radialGradient id="gB${uid}" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${W - 100} ${H}) scale(480 260)"><stop offset="0" stop-color="${M}" stop-opacity="0.1"/><stop offset="1" stop-color="${M}" stop-opacity="0"/></radialGradient>
<clipPath id="fr${uid}"><rect width="${W}" height="${H}" rx="16"/></clipPath>
</defs>
<g clip-path="url(#fr${uid})"><rect width="${W}" height="${H}" fill="#0E0F12"/><rect width="${W}" height="${H}" fill="url(#dots${uid})"/><rect width="${W}" height="${H}" fill="url(#gA${uid})"/><rect width="${W}" height="${H}" fill="url(#gB${uid})"/></g>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="15.5" fill="none" stroke="#F7F8FA" stroke-opacity="0.08"/>`;

const C = 0.866, S = 0.5;
function building(nx, ny, a, b, h, col) {
  const p = (x, y) => `${(nx + x).toFixed(1)},${(ny + y).toFixed(1)}`;
  const L = [-a * C, -a * S], R = [b * C, -b * S], B = [L[0] + R[0], L[1] + R[1]];
  let o = `<polygon points="${p(0, 0)} ${p(...L)} ${p(L[0], L[1] - h)} ${p(0, -h)}" fill="#141920" stroke="${col}" stroke-opacity="0.35"/>`;
  o += `<polygon points="${p(0, 0)} ${p(...R)} ${p(R[0], R[1] - h)} ${p(0, -h)}" fill="#1B212A" stroke="${col}" stroke-opacity="0.35"/>`;
  o += `<polygon points="${p(0, -h)} ${p(L[0], L[1] - h)} ${p(B[0], B[1] - h)} ${p(R[0], R[1] - h)}" fill="${col}" fill-opacity="0.9"/>`;
  const wins = (face, len, m) => {
    let w = `<g transform="matrix(${m[0]},${m[1]},0,-1,${nx.toFixed(1)},${ny.toFixed(1)})">`;
    for (let x = 8; x < len - 10; x += 14) for (let y = 10; y < h - 10; y += 16) {
      if (rnd() < 0.42) continue;
      const tw = rnd() < 0.08 ? `<animate attributeName="opacity" values="1;.25;1" dur="${(2 + rnd() * 3).toFixed(1)}s" repeatCount="indefinite"/>` : "";
      w += `<rect x="${x}" y="${y}" width="6" height="8" fill="${col}" opacity="${(0.55 + rnd() * 0.45).toFixed(2)}">${tw}</rect>`;
    }
    return w + "</g>";
  };
  return o + wins("l", a, [-C, -S]) + wins("r", b, [C, -S]);
}

function services() {
  const W = 1200, H = 540, base = 370, gap = 280, x0 = 190;
  let o = frame(W, H, "s");
  o += `<text x="48" y="58" font-family="${MONO}" font-size="22" font-weight="700" fill="#F7F8FA"><tspan fill="${A}">~/</tspan>services</text>`;
  o += `<rect x="48" y="70" width="110" height="2" rx="1" fill="${A}"/><rect x="48" y="71" width="${W - 96}" height="1" fill="#F7F8FA" opacity="0.08"/>`;
  o += `<text x="${W - 48}" y="58" text-anchor="end" font-family="${MONO}" font-size="12" fill="#6B7380">// what I build</text>`;
  o += `<text x="48" y="104" font-family="${MONO}" font-size="14"><tspan fill="${A}">$</tspan><tspan fill="#9AA3AF"> ls ./services</tspan><tspan fill="#4B5260">  # four things, one standard: small, reliable, documented</tspan></text>`;
  // ground plate
  o += `<polygon points="60,${base + 30} ${W / 2},${base - 70} ${W - 60},${base + 30} ${W / 2},${base + 130}" fill="#13161B" stroke="#F7F8FA" stroke-opacity="0.08"/>`;
  SERVICES.forEach((s, i) => {
    const nx = x0 + i * gap, ny = base + 20 - Math.abs(i - 1.5) * 4;
    o += `<ellipse cx="${nx}" cy="${ny - 6}" rx="70" ry="30" fill="${s.win}" opacity="0.06"/>`;
    o += building(nx, ny, 70, 70, s.h, s.win);
    o += `<text x="${nx}" y="${ny + 48}" text-anchor="middle" font-family="${SANS}" font-size="16" font-weight="700" fill="#F7F8FA">${esc(s.name)}</text>`;
    s.note.forEach((l, j) => (o += `<text x="${nx}" y="${ny + 70 + j * 18}" text-anchor="middle" font-family="${MONO}" font-size="11.5" fill="#8A93A0">${esc(l)}</text>`));
  });
  o += `<g font-family="${MONO}" font-size="11" fill="#6B7380"><text x="48" y="${H - 24}">quiet</text>${[0.12, 0.3, 0.55, 0.8, 1].map((q, i) => `<rect x="${86 + i * 16}" y="${H - 34}" width="10" height="10" rx="2" fill="${A}" opacity="${q}"/>`).join("")}<text x="${86 + 5 * 16 + 6}" y="${H - 24}">taller = where I go deepest</text></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="st sd"><title id="st">Services</title><desc id="sd">Four services shown as an isometric skyline: AI agents, SaaS products, custom dashboards and e-commerce systems.</desc>${o}</svg>\n`;
}

function connect() {
  const W = 1200, H = 250;
  const rows = [["website", "rummanhassan.dev"], ["email", "connect@rummanhassan.dev"], ["linkedin", "in/rummanhassan13"], ["book", "cal.com/rummanbuilds/connect"]];
  let o = frame(W, H, "c");
  o += `<text x="48" y="58" font-family="${MONO}" font-size="22" font-weight="700" fill="#F7F8FA"><tspan fill="${A}">~/</tspan>connect</text>`;
  o += `<rect x="48" y="70" width="110" height="2" rx="1" fill="${A}"/><rect x="48" y="71" width="${W - 96}" height="1" fill="#F7F8FA" opacity="0.08"/>`;
  o += `<text x="48" y="108" font-family="${MONO}" font-size="14"><tspan fill="${A}">$</tspan><tspan fill="#F7F8FA"> ./connect</tspan><tspan fill="#4B5260">  --status "open to remote roles"</tspan></text>`;
  rows.forEach(([k, v], i) => {
    const y = 144 + i * 24;
    o += `<text x="64" y="${y}" font-family="${MONO}" font-size="14"><tspan fill="${A}">${k.padEnd(10, " ")}</tspan><tspan fill="#C9CED6">${esc(v)}</tspan></text>`;
  });
  o += `<g transform="translate(${W - 328} 112)"><rect width="280" height="76" rx="12" fill="${A}"/><text x="140" y="34" text-anchor="middle" font-family="${SANS}" font-size="17" font-weight="800" fill="#0E0F12">Book a 15-min call</text><text x="140" y="56" text-anchor="middle" font-family="${MONO}" font-size="11.5" fill="#26340A">free systems check</text></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="ct cd"><title id="ct">Connect</title><desc id="cd">Contact: rummanhassan.dev, connect@rummanhassan.dev, LinkedIn in/rummanhassan13, book a 15-minute call at cal.com/rummanbuilds/connect. Open to remote roles.</desc>${o}</svg>\n`;
}

writeFileSync(join(OUT, "services.svg"), services());
writeFileSync(join(OUT, "connect.svg"), connect());
console.log("wrote services.svg, connect.svg");
