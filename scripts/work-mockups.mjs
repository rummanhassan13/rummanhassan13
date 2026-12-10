// Design mockups for the "work" section. Sample layout only; not wired to live data.
import { writeFileSync, mkdirSync } from "node:fs";
const OUT = process.argv[2] || "work-mockups";
mkdirSync(OUT, { recursive: true });
const MONO = "'JetBrains Mono', SFMono-Regular, Consolas, Menlo, 'DejaVu Sans Mono', monospace";
const SANS = "Inter, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const P = [
  { id: "arslan-transport", name: "Arslan Transport", status: "private pilot", live: false, blurb: ["Multi-tenant operations platform", "for a transport company:", "shipments, invoices, driver ledgers."], point: "RLS per organization · signed R2 links", stack: ["TypeScript", "React", "Supabase", "Postgres"], url: "arslan-transport-2-0.vercel.app" },
  { id: "thaal", name: "Thaal", status: "live", live: true, blurb: ["QR menus and table ordering", "for restaurants. Guests order", "without an account."], point: "Token-checked order tracking", stack: ["TanStack Start", "Supabase", "Realtime"], url: "thaal.lovable.app" },
  { id: "blob-gang", name: "Blob Gang", status: "live", live: true, blurb: ["Multiplayer typing race with", "jelly-blob characters, rooms", "and leaderboards."], point: "Server-side result calculation", stack: ["TanStack Start", "Realtime", "Postgres"], url: "blobgang.lovable.app" },
];
const A = "#A8FF2A", M = "#5EF2C2";
const wrap = (w, h, title, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(title)}">
<defs>
<pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#F7F8FA" opacity="0.06"/></pattern>
<radialGradient id="gA" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(120 40) scale(520 300)"><stop offset="0" stop-color="${A}" stop-opacity="0.12"/><stop offset="1" stop-color="${A}" stop-opacity="0"/></radialGradient>
<radialGradient id="gB" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${w - 100} ${h}) scale(480 260)"><stop offset="0" stop-color="${M}" stop-opacity="0.1"/><stop offset="1" stop-color="${M}" stop-opacity="0"/></radialGradient>
<linearGradient id="acc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${A}"/><stop offset="1" stop-color="${M}"/></linearGradient>
<clipPath id="fr"><rect width="${w}" height="${h}" rx="16"/></clipPath>
</defs>
<g clip-path="url(#fr)"><rect width="${w}" height="${h}" fill="#0E0F12"/><rect width="${w}" height="${h}" fill="url(#dots)"/><rect width="${w}" height="${h}" fill="url(#gA)"/><rect width="${w}" height="${h}" fill="url(#gB)"/></g>
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="15.5" fill="none" stroke="#F7F8FA" stroke-opacity="0.08"/>
<text x="48" y="52" font-family="${SANS}" font-size="22" font-weight="700" fill="#F7F8FA" letter-spacing="-0.4">Selected work</text>
<text x="${w - 48}" y="52" text-anchor="end" font-family="${MONO}" font-size="12" fill="#6B7380">${esc(title)}</text>
${body}</svg>`;
const dot = (x, y, live) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${live ? A : "#E3B341"}">${live ? `<animate attributeName="opacity" values="1;.35;1" dur="2s" repeatCount="indefinite"/>` : ""}</circle>`;
const tag = (x, y, t) => { const w = t.length * 7.6 + 16; return { w, s: `<rect x="${x}" y="${y}" width="${w}" height="22" rx="6" fill="#1C2128" stroke="#F7F8FA" stroke-opacity="0.08"/><text x="${x + 8}" y="${y + 15}" font-family="${MONO}" font-size="11.5" fill="${M}">${esc(t)}</text>` }; };
const tags = (x, y, list, max) => { let cx = x, cy = y, o = ""; for (const t of list) { const g = tag(cx, cy, t); if (cx + g.w > x + max) { cx = x; cy += 28; } o += tag(cx, cy, t).s; cx += g.w + 8; } return o; };

// 1 — terminal cards
function ideaCards() {
  const cw = 352, gap = 24, x0 = 48, y0 = 88;
  const cards = P.map((p, i) => {
    const x = x0 + i * (cw + gap);
    return `<g transform="translate(${x} ${y0})">
<rect width="${cw}" height="330" rx="12" fill="#13161B" stroke="#F7F8FA" stroke-opacity="0.1"/>
<path d="M0 12a12 12 0 0 1 12-12h${cw - 24}a12 12 0 0 1 12 12v24H0z" fill="#191D23"/>
<circle cx="18" cy="18" r="4.5" fill="#3A404A"/><circle cx="34" cy="18" r="4.5" fill="#3A404A"/><circle cx="50" cy="18" r="4.5" fill="#3A404A"/>
<text x="${cw / 2}" y="22" text-anchor="middle" font-family="${MONO}" font-size="11" fill="#6B7380">~/work/${p.id}</text>
<g font-family="${MONO}" font-size="13">
<text x="20" y="64"><tspan fill="${A}">$</tspan><tspan fill="#F7F8FA"> cat ${p.id}/README</tspan></text>
${p.blurb.map((l, j) => `<text x="20" y="${90 + j * 20}" fill="#9AA3AF">${esc(l)}</text>`).join("")}
${dot(26, 170, p.live)}<text x="40" y="174" fill="#F7F8FA">${p.status}</text>
<text x="20" y="200" fill="#6B7380">→ <tspan fill="#4493f8">${p.url.length > 34 ? p.url.slice(0, 31) + "…" : p.url}</tspan></text>
<text x="20" y="226" fill="${A}">${esc(p.point)}</text></g>
${tags(20, 246, p.stack, cw - 40)}
</g>`;
  }).join("");
  return wrap(1200, 450, "idea 1 · terminal project cards", cards);
}

// 2 — architecture blueprints
function ideaBlueprint() {
  const flows = [
    ["Arslan Transport", ["Browser · React", "Edge Functions", "Postgres · RLS", "Cloudflare R2"], ["org-scoped", "1 transaction", "signed URLs"]],
    ["Thaal", ["Guest phone", "Server function", "Supabase", "Owner dashboard"], ["token", "writes", "Realtime"]],
    ["Blob Gang", ["Players", "Realtime channel", "Server results", "Leaderboard"], ["live sync", "validates", "stores"]],
  ];
  let o = "";
  flows.forEach(([name, boxes, edges], r) => {
    const y = 96 + r * 122;
    o += `<text x="48" y="${y + 6}" font-family="${SANS}" font-size="15" font-weight="700" fill="#F7F8FA">${name}</text>`;
    o += `<text x="48" y="${y + 26}" font-family="${MONO}" font-size="11" fill="#6B7380">architecture</text>`;
    boxes.forEach((b, i) => {
      const x = 250 + i * 245, w = 150;
      o += `<rect x="${x}" y="${y - 22}" width="${w}" height="56" rx="10" fill="#13161B" stroke="${i === 2 ? A : "#F7F8FA"}" stroke-opacity="${i === 2 ? 0.7 : 0.14}" stroke-dasharray="${i === 3 ? "4 4" : "0"}"/>`;
      o += `<text x="${x + w / 2}" y="${y + 11}" text-anchor="middle" font-family="${MONO}" font-size="12.5" fill="#F7F8FA">${esc(b)}</text>`;
      if (i < 3) {
        const x1 = x + w, x2 = x + 245;
        o += `<line x1="${x1}" y1="${y + 6}" x2="${x2}" y2="${y + 6}" stroke="${M}" stroke-opacity="0.6" stroke-dasharray="5 5"><animate attributeName="stroke-dashoffset" from="10" to="0" dur="1s" repeatCount="indefinite"/></line>`;
        o += `<text x="${(x1 + x2) / 2}" y="${y - 2}" text-anchor="middle" font-family="${MONO}" font-size="10.5" fill="#8A93A0">${esc(edges[i])}</text>`;
      }
    });
  });
  return wrap(1200, 450, "idea 2 · architecture blueprints", o);
}

// 3 — ship log timeline
function ideaTimeline() {
  const nodes = [
    ["Arslan Transport", "feat: multi-tenant ops platform", "private pilot", false],
    ["Thaal", "feat: QR menus + table ordering", "live", true],
    ["Blob Gang", "feat: multiplayer typing race", "live", true],
    ["AI Systems Lab", "wip: RAG, tool calling, evals", "building", false],
  ];
  const y = 200, x0 = 200, step = 270;
  let o = `<rect x="60" y="${y - 1.5}" width="1080" height="3" rx="1.5" fill="url(#acc)" opacity="0.8"/>`;
  o += `<circle r="6" fill="${A}"><animateMotion dur="5s" repeatCount="indefinite" path="M60 ${y} L1140 ${y}"/></circle>`;
  nodes.forEach(([n, msg, st, live], i) => {
    const x = x0 + i * step, up = i % 2 === 0, ty = up ? y - 120 : y + 40;
    o += `<line x1="${x}" y1="${y}" x2="${x}" y2="${up ? y - 28 : y + 28}" stroke="#F7F8FA" stroke-opacity="0.2"/>`;
    o += `<circle cx="${x}" cy="${y}" r="9" fill="#0E0F12" stroke="${live ? A : "#E3B341"}" stroke-width="3"/>`;
    o += `<g transform="translate(${x - 140} ${ty})"><rect width="280" height="92" rx="10" fill="#13161B" stroke="#F7F8FA" stroke-opacity="0.1"/>
<text x="16" y="28" font-family="${SANS}" font-size="15" font-weight="700" fill="#F7F8FA">${n}</text>
<text x="16" y="50" font-family="${MONO}" font-size="12" fill="#9AA3AF">${esc(msg)}</text>
${dot(22, 72, live)}<text x="34" y="76" font-family="${MONO}" font-size="12" fill="${live ? A : "#E3B341"}">${st}</text></g>`;
  });
  o += `<text x="48" y="400" font-family="${MONO}" font-size="11" fill="#6B7380">$ git log --graph --oneline --projects   (order and labels are placeholders; dates can be added)</text>`;
  return wrap(1200, 430, "idea 3 · ship log timeline", o);
}

// 4 — status board
function ideaBoard() {
  const rows = [...P.map((p) => [p.name, p.stack.slice(0, 3).join(" · "), p.status, p.live, "3d ago"]), ["AI Systems Lab", "RAG · evals · agents", "building", false, "1d ago"]];
  let o = `<g font-family="${MONO}" font-size="11" fill="#6B7380"><text x="96" y="104">PROJECT</text><text x="400" y="104">STACK</text><text x="800" y="104">STATUS</text><text x="1010" y="104">LAST COMMIT</text></g>`;
  rows.forEach(([n, st, status, live, lc], i) => {
    const y = 124 + i * 66;
    o += `<rect x="48" y="${y}" width="1104" height="52" rx="10" fill="#13161B" stroke="#F7F8FA" stroke-opacity="0.08"/>`;
    o += dot(72, y + 26, live);
    o += `<text x="96" y="${y + 31}" font-family="${SANS}" font-size="15" font-weight="700" fill="#F7F8FA">${n}</text>`;
    o += `<text x="400" y="${y + 31}" font-family="${MONO}" font-size="13" fill="${M}">${esc(st)}</text>`;
    o += `<text x="800" y="${y + 31}" font-family="${MONO}" font-size="13" fill="${live ? A : "#E3B341"}">${status}</text>`;
    o += `<text x="1010" y="${y + 31}" font-family="${MONO}" font-size="13" fill="#9AA3AF">${lc}</text>`;
  });
  o += `<text x="48" y="410" font-family="${MONO}" font-size="11" fill="#6B7380">"Last commit" shows sample values here; the real board would read them from GitHub each day.</text>`;
  return wrap(1200, 440, "idea 4 · live status board", o);
}

writeFileSync(`${OUT}/idea-1-terminal-cards.svg`, ideaCards());
writeFileSync(`${OUT}/idea-2-architecture.svg`, ideaBlueprint());
writeFileSync(`${OUT}/idea-3-timeline.svg`, ideaTimeline());
writeFileSync(`${OUT}/idea-4-status-board.svg`, ideaBoard());
console.log("ok");
