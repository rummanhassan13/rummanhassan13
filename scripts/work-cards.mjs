// Builds Assets/live/work.svg: six terminal project cards (dark theme).
// Edit the PROJECTS list below, then run: node scripts/work-cards.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const OUT = process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), "..", "Assets", "live");
mkdirSync(OUT, { recursive: true });

const MONO = "'JetBrains Mono', SFMono-Regular, Consolas, Menlo, 'DejaVu Sans Mono', monospace";
const SANS = "Inter, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const A = "#A8FF2A", M = "#5EF2C2", AMBER = "#E3B341";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

// status: "live" | "in development". site: domain only, or null until added.
const PROJECTS = [
  { slug: "bavexa", status: "live", site: "bavexa.tech",
    blurb: ["AI voice agents for roofing", "companies in the US and Europe,", "with built-in CRM and automation."],
    point: "AI calling agent + CRM in one SaaS", tags: ["TypeScript", "React", "Postgres", "Voice AI"] },
  { slug: "vecho", status: "in development", site: "vecho.pk",
    blurb: ["Shopify alternative for Pakistan:", "open an online store in a few", "clicks, with AI doing the heavy lifting."],
    point: "Agent-ready e-commerce", tags: ["TypeScript", "React", "Postgres", "AI agents"] },
  { slug: "transport-flow", status: "live", site: "arslantransportadmin.com",
    blurb: ["Logistics dashboard for transport", "companies: shipments, payments,", "clients, reports and invoices."],
    point: "Org-scoped data with Row Level Security", tags: ["TypeScript", "React", "Supabase", "Postgres", "Playwright"] },
  { slug: "thaal", status: "in development", site: "github.com/rummanhassan13/thaal",
    blurb: ["QR menus and table ordering", "for restaurants. Guests order", "without an account."],
    point: "QR-ordering PWA with RLS", tags: ["React", "TypeScript", "TanStack Start", "Supabase", "PWA"] },
  { slug: "pattay", status: "live", site: "pattay.tech",
    blurb: ["Plant-care app: snap a photo and", "AI builds a profile for each plant,", "with care reminders."],
    point: "Photo to plant profile, powered by AI", tags: ["TypeScript", "Mobile app", "AI vision"] },
  { slug: "solarlink", status: "live", site: "solarlink.com.pk",
    blurb: ["Branding and website for a solar", "energy company in Pakistan, built", "for search and conversion."],
    point: "SEO, AEO and GEO optimized", tags: ["HTML", "SEO", "AEO", "GEO"] },
];

const W = 1200, cw = 352, ch = 316, gap = 24, x0 = 48, y0 = 92;
const H = y0 + 2 * ch + gap + 40;
const tag = (x, y, t) => { const w = t.length * 7.6 + 16; return { w, s: `<rect x="${x}" y="${y}" width="${w}" height="22" rx="6" fill="#1C2128" stroke="#F7F8FA" stroke-opacity="0.08"/><text x="${x + 8}" y="${y + 15}" font-family="${MONO}" font-size="11.5" fill="${M}">${esc(t)}</text>` }; };
const tags = (x, y, list, max) => { let cx = x, cy = y, o = ""; for (const t of list) { const g = tag(cx, cy, t); if (cx + g.w > x + max) { cx = x; cy += 28; } o += tag(cx, cy, t).s; cx += g.w + 8; } return o; };

const cards = PROJECTS.map((p, i) => {
  const x = x0 + (i % 3) * (cw + gap), y = y0 + Math.floor(i / 3) * (ch + gap);
  const live = p.status === "live", col = live ? A : AMBER;
  const link = p.site
    ? `<text x="20" y="202" fill="#6B7380">→ <tspan fill="#4493f8">${esc(p.site)}</tspan></text>`
    : `<text x="20" y="202" fill="#4B5260">→ website link to be added</text>`;
  return `<g transform="translate(${x} ${y})">
<rect width="${cw}" height="${ch}" rx="12" fill="#13161B" stroke="#F7F8FA" stroke-opacity="0.1"/>
<path d="M0 12a12 12 0 0 1 12-12h${cw - 24}a12 12 0 0 1 12 12v24H0z" fill="#191D23"/>
<circle cx="18" cy="18" r="4.5" fill="#3A404A"/><circle cx="34" cy="18" r="4.5" fill="#3A404A"/><circle cx="50" cy="18" r="4.5" fill="#3A404A"/>
<text x="${cw / 2}" y="22" text-anchor="middle" font-family="${MONO}" font-size="11" fill="#6B7380">~/work/${p.slug}</text>
<g font-family="${MONO}" font-size="13">
<text x="20" y="64"><tspan fill="${A}">$</tspan><tspan fill="#F7F8FA"> cat ${p.slug}/README</tspan></text>
${p.blurb.map((l, j) => `<text x="20" y="${90 + j * 20}" fill="#9AA3AF">${esc(l)}</text>`).join("")}
<circle cx="26" cy="172" r="4.5" fill="${col}">${live ? `<animate attributeName="opacity" values="1;.35;1" dur="2s" repeatCount="indefinite"/>` : ""}</circle>
<text x="40" y="176" fill="${col}">${p.status}</text>
${link}
<text x="20" y="228" fill="${A}">${esc(p.point)}</text></g>
${tags(20, 248, p.tags, cw - 40)}
</g>`;
}).join("\n");

writeFileSync(join(OUT, "work.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="wt wd">
<title id="wt">Selected work</title>
<desc id="wd">Six projects: ${PROJECTS.map((p) => p.slug).join(", ")}.</desc>
<defs>
<pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#F7F8FA" opacity="0.06"/></pattern>
<radialGradient id="gA" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(120 40) scale(520 300)"><stop offset="0" stop-color="${A}" stop-opacity="0.12"/><stop offset="1" stop-color="${A}" stop-opacity="0"/></radialGradient>
<radialGradient id="gB" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${W - 100} ${H}) scale(480 260)"><stop offset="0" stop-color="${M}" stop-opacity="0.1"/><stop offset="1" stop-color="${M}" stop-opacity="0"/></radialGradient>
<clipPath id="fr"><rect width="${W}" height="${H}" rx="16"/></clipPath>
</defs>
<g clip-path="url(#fr)"><rect width="${W}" height="${H}" fill="#0E0F12"/><rect width="${W}" height="${H}" fill="url(#dots)"/><rect width="${W}" height="${H}" fill="url(#gA)"/><rect width="${W}" height="${H}" fill="url(#gB)"/></g>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="15.5" fill="none" stroke="#F7F8FA" stroke-opacity="0.08"/>
<text x="48" y="56" font-family="${SANS}" font-size="24" font-weight="800" letter-spacing="-0.5" fill="#F7F8FA">Selected work</text>
<text x="${W - 48}" y="56" text-anchor="end" font-family="${MONO}" font-size="12" fill="#6B7380">${PROJECTS.filter((p) => p.status === "live").length} live · ${PROJECTS.filter((p) => p.status !== "live").length} in development</text>
${cards}
</svg>
`);
console.log("wrote work.svg");
