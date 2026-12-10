// Builds the live profile SVGs (hero banner with contribution snake, and the
// "about" card) from GitHub data. No dependencies: Node 20+.
//
//   GITHUB_TOKEN=... node scripts/build-profile.mjs          # live data
//   node scripts/build-profile.mjs --mock                    # preview data
//
// Output: Assets/live/banner.svg and Assets/live/about.svg (dark theme only)

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "Assets", "live");
const LOGIN = process.env.GH_USER || "rummanhassan13";
const MOCK = process.argv.includes("--mock");

const MONO = "'JetBrains Mono', SFMono-Regular, Consolas, Menlo, 'DejaVu Sans Mono', monospace";
const SANS = "Inter, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const fmt = (n) => Number(n).toLocaleString("en-US");
const r1 = (n) => Math.round(n * 10) / 10;

// ---------------------------------------------------------------- data

async function fetchData() {
  if (MOCK) return mockData();
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN is not set (use --mock for a preview)");
  const query = `query($login: String!) {
    user(login: $login) {
      followers { totalCount }
      repositories(ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, first: 100) {
        totalCount
        nodes { stargazerCount }
      }
      contributionsCollection {
        totalCommitContributions
        restrictedContributionsCount
        contributionCalendar {
          totalContributions
          weeks { contributionDays { contributionCount contributionLevel weekday date } }
        }
      }
    }
  }`;
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { login: LOGIN } }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors || json));
  const u = json.data.user;
  const cc = u.contributionsCollection;
  const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
  return {
    repos: u.repositories.totalCount,
    stars: u.repositories.nodes.reduce((a, r) => a + r.stargazerCount, 0),
    followers: u.followers.totalCount,
    commits: cc.totalCommitContributions + cc.restrictedContributionsCount,
    total: cc.contributionCalendar.totalContributions,
    weeks: cc.contributionCalendar.weeks.map((w) =>
      w.contributionDays.map((d) => ({ row: d.weekday, count: d.contributionCount, level: LEVEL[d.contributionLevel] ?? 0 }))
    ),
    updated: new Date().toISOString().slice(0, 10),
  };
}

function mockData() {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const weeks = [];
  let total = 0;
  for (let w = 0; w < 53; w++) {
    const days = [];
    const busy = w > 30 ? 0.75 : 0.35;
    for (let d = 0; d < 7; d++) {
      if (w === 52 && d > 3) break;
      const on = rnd() < busy;
      const count = on ? 1 + Math.floor(rnd() * rnd() * 14) : 0;
      total += count;
      days.push({ row: d, count, level: count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 9 ? 3 : 4 });
    }
    weeks.push(days);
  }
  return { repos: 12, stars: 9, followers: 14, commits: 640, total, weeks, updated: "preview" };
}

// ---------------------------------------------------------------- themes

const THEMES = {
  dark: {
    bg: "#0E0F12", dot: "#F7F8FA", dotOp: 0.06, glowA: 0.14, glowB: 0.12,
    accentA: "#A8FF2A", accentB: "#5EF2C2", eyebrow: "#A8FF2A", name: "#F7F8FA",
    sub: "#C9CED6", tag: "#8A93A0", border: "#F7F8FA", borderOp: 0.08,
    panel: "#13161B", panelStroke: 0.1,
    // about card
    key: "#A8FF2A", val: "#C9CED6", leader: "#3A404A", head: "#F7F8FA", num: "#5EF2C2", art: "#8FA39A",
  },
};

// Terminal panel stays dark in both themes, so grid colours are shared.
const GRID = { empty: "#1C2128", levels: ["#1C2128", "#28401F", "#3F6E22", "#6DB526", "#A8FF2A"], snake: "#5EF2C2" };

function frame(t, w, h) {
  return `
  <defs>
    <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="${t.dot}" opacity="${t.dotOp}"/>
    </pattern>
    <radialGradient id="glowA" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(120 40) scale(520 300)">
      <stop offset="0" stop-color="#A8FF2A" stop-opacity="${t.glowA}"/><stop offset="1" stop-color="#A8FF2A" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowB" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${w - 120} ${h - 20}) scale(480 260)">
      <stop offset="0" stop-color="#5EF2C2" stop-opacity="${t.glowB}"/><stop offset="1" stop-color="#5EF2C2" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${t.accentA}"/><stop offset="1" stop-color="${t.accentB}"/>
    </linearGradient>
    <clipPath id="frame"><rect width="${w}" height="${h}" rx="16"/></clipPath>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="${w}" height="${h}" fill="${t.bg}"/>
    <rect width="${w}" height="${h}" fill="url(#dots)"/>
    <rect width="${w}" height="${h}" fill="url(#glowA)"/>
    <rect width="${w}" height="${h}" fill="url(#glowB)"/>
  </g>
  <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="15.5" fill="none" stroke="${t.border}" stroke-opacity="${t.borderOp}"/>`;
}

// ---------------------------------------------------------------- snake

function planSnake(weeks, L) {
  const cols = weeks.length;
  const cells = new Map(); // "c,r" -> day
  weeks.forEach((days, c) => days.forEach((d) => cells.set(`${c},${d.row}`, d)));
  const left = new Set([...cells].filter(([, d]) => d.count > 0).map(([k]) => k));

  const startRow = 3;
  const path = [];
  for (let c = -L - 1; c <= -1; c++) path.push([c, startRow]);
  const eatStep = new Map();
  const inBounds = (c, r) => c >= -1 && c <= cols && r >= 0 && r <= 6;

  while (left.size) {
    // BFS from the head to the nearest uneaten cell.
    const [hc, hr] = path[path.length - 1];
    const prev = new Map([[`${hc},${hr}`, null]]);
    const queue = [[hc, hr]];
    let found = null;
    for (let i = 0; i < queue.length && !found; i++) {
      const [c, r] = queue[i];
      for (const [dc, dr] of [[1, 0], [0, 1], [0, -1], [-1, 0]]) {
        const nc = c + dc, nr = r + dr, k = `${nc},${nr}`;
        if (!inBounds(nc, nr) || prev.has(k)) continue;
        prev.set(k, `${c},${r}`);
        if (left.has(k)) { found = k; break; }
        queue.push([nc, nr]);
      }
    }
    const route = [];
    for (let k = found; k !== `${hc},${hr}`; k = prev.get(k)) route.unshift(k.split(",").map(Number));
    path.push(...route);
    left.delete(found);
    eatStep.set(found, path.length - 1);
  }
  // Leave through the right edge.
  const [lc, lr] = path[path.length - 1];
  for (let c = lc + 1; c <= cols + L + 1; c++) path.push([c, lr]);
  return { path, eatStep, cells };
}

function snakeGrid({ weeks }, x0, y0, width) {
  const L = 5;
  const cols = weeks.length;
  const pitch = width / cols;
  const size = pitch - 2.2;
  const dt = 0.11;
  const { path, eatStep, cells } = planSnake(weeks, L);
  const moveT = path.length * dt;
  const T = r1(moveT + 2.4);
  const frac = (moveT / T).toFixed(4);
  const px = (c) => r1(x0 + c * pitch);
  const py = (r) => r1(y0 + r * pitch);

  let out = `<defs><clipPath id="gridclip"><rect x="${x0 - 1}" y="${y0 - 1}" width="${r1(width + 2)}" height="${r1(7 * pitch + 2)}"/></clipPath>`;
  out += `<path id="snakepath" d="M${path.map(([c, r]) => `${px(c)} ${py(r)}`).join("L")}"/></defs>`;
  out += `<g>`;
  for (const [k, d] of cells) {
    const [c, r] = k.split(",").map(Number);
    const fill = GRID.levels[d.level || (d.count > 0 ? 1 : 0)];
    const rect = `x="${px(c)}" y="${py(r)}" width="${r1(size)}" height="${r1(size)}" rx="2"`;
    if (!eatStep.has(k)) { out += `<rect ${rect} fill="${fill}"/>`; continue; }
    const f = ((eatStep.get(k) * dt) / T).toFixed(4);
    out += `<rect ${rect} fill="${fill}"><animate attributeName="fill" calcMode="discrete" values="${fill};${GRID.empty};${GRID.empty}" keyTimes="0;${f};1" dur="${T}s" repeatCount="indefinite"/></rect>`;
  }
  out += `</g><g clip-path="url(#gridclip)">`;
  for (let i = L - 1; i >= 0; i--) {
    const s = r1(size - i * 0.5);
    const off = r1((size - s) / 2);
    out += `<rect x="${off}" y="${off}" width="${s}" height="${s}" rx="2.5" fill="${GRID.snake}" opacity="${r1(1 - i * 0.16)}" visibility="hidden">` +
      `<set attributeName="visibility" to="visible" begin="${r1(i * dt)}s"/>` +
      `<animateMotion dur="${T}s" begin="${r1(i * dt)}s" repeatCount="indefinite" calcMode="linear" keyPoints="0;1;1" keyTimes="0;${frac};1"><mpath xlink:href="#snakepath"/></animateMotion></rect>`;
  }
  out += `</g>`;
  return { svg: out, height: 7 * pitch };
}

// ---------------------------------------------------------------- banner

function banner(t, data) {
  const W = 1200, H = 320;
  const TAGS = [["typescript", 20, 0], ["react", 132, 0], ["postgres", 224, 0], ["vite", 340, 0], ["supabase", 20, 1], ["openai", 132, 1], ["claude-api", 224, 1], ["n8n", 340, 1]];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
  <title id="t">Rumman Hassan</title>
  <desc id="d">Product and systems developer in Pakistan. Building AI agents, SaaS and AI-powered digital systems. Open to remote roles. Book a 15-minute call at cal.com/rummanbuilds/connect.</desc>${frame(t, W, H)}

  <g font-family="${SANS}">
    <text x="64" y="82" font-family="${MONO}" font-size="13" letter-spacing="2" fill="${t.eyebrow}">PRODUCT &amp; SYSTEMS DEVELOPER · PAKISTAN</text>
    <text x="64" y="146" font-size="56" font-weight="800" letter-spacing="-1.5" fill="${t.name}">Rumman Hassan</text>
    <text x="64" y="196" font-size="26" font-weight="600" letter-spacing="-0.4" fill="${t.sub}">Building <tspan fill="url(#accent)">AI agents, SaaS</tspan> &amp;</text>
    <text x="64" y="230" font-size="26" font-weight="600" letter-spacing="-0.4" fill="${t.sub}">AI-powered digital systems.</text>
    <rect x="64" y="258" width="48" height="3" rx="1.5" fill="url(#accent)"/>
    <text x="126" y="263" font-family="${MONO}" font-size="13" letter-spacing="1.5" fill="${t.tag}">AI AGENTS · SAAS · AI SYSTEMS</text>
  </g>

  <g transform="translate(688 24)">
    <rect width="456" height="272" rx="12" fill="${t.panel}" stroke="#F7F8FA" stroke-opacity="${t.panelStroke}"/>
    <path d="M0 12a12 12 0 0 1 12-12h432a12 12 0 0 1 12 12v24H0z" fill="#191D23"/>
    <circle cx="20" cy="18" r="5" fill="#3A404A"/><circle cx="38" cy="18" r="5" fill="#3A404A"/><circle cx="56" cy="18" r="5" fill="#3A404A"/>
    <text x="228" y="22" text-anchor="middle" font-family="${MONO}" font-size="12" fill="#6B7380">~/rummanhassan13</text>
    <g font-family="${MONO}" font-size="14.5">
      <text x="20" y="64"><tspan fill="#A8FF2A">$</tspan><tspan fill="#F7F8FA"> whoami</tspan></text>
      <text x="20" y="86" fill="#9AA3AF">builds AI agents, SaaS &amp; AI systems</text>
      <text x="20" y="116"><tspan fill="#A8FF2A">$</tspan><tspan fill="#F7F8FA"> cat stack.txt</tspan></text>
      <g fill="#5EF2C2">${TAGS.map(([n, x, r]) => `<text x="${x}" y="${138 + r * 22}">${n}</text>`).join("")}</g>
      <text x="20" y="192"><tspan fill="#A8FF2A">$</tspan><tspan fill="#F7F8FA"> status</tspan></text>
      <circle cx="26" cy="209" r="4.5" fill="#A8FF2A"><animate attributeName="opacity" values="1;.35;1" dur="2s" repeatCount="indefinite"/></circle>
      <text x="40" y="214" fill="#C9CED6">open to remote roles</text>
      <circle cx="26" cy="233" r="4.5" fill="#5EF2C2"/>
      <text x="40" y="238" fill="#C9CED6">15-min intro calls <tspan fill="#6B7380">· cal.com/rummanbuilds</tspan></text>
      <text x="20" y="262"><tspan fill="#A8FF2A">$</tspan></text>
      <rect x="34" y="250" width="9" height="16" fill="#A8FF2A"><animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" dur="1.1s" repeatCount="indefinite"/></rect>
    </g>
  </g>
</svg>
`;
}

// ---------------------------------------------------------------- activity (snake) section

function activity(t, data) {
  const W = 1200, H = 330;
  const grid = snakeGrid(data, 48, 118, W - 96);
  const y = 118 + grid.height + 40;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="at ad">
  <title id="at">GitHub activity</title>
  <desc id="ad">A snake eats the last year of GitHub contributions: ${fmt(data.total)} contributions.</desc>${frame(t, W, H)}
  <text x="48" y="58" font-family="${MONO}" font-size="22" font-weight="700" fill="${t.head}"><tspan fill="${t.eyebrow}">~/</tspan>activity</text>
  <rect x="48" y="70" width="110" height="2" rx="1" fill="${t.eyebrow}"/><rect x="48" y="71" width="${W - 96}" height="1" fill="${t.head}" opacity="0.08"/>
  <text x="${W - 48}" y="58" text-anchor="end" font-family="${MONO}" font-size="12" fill="${t.tag}">// last 12 months</text>
  <text x="48" y="100" font-family="${MONO}" font-size="14"><tspan fill="${t.eyebrow}">$</tspan><tspan fill="#9AA3AF"> snake --eat ./contributions</tspan></text>
  <g font-family="${MONO}" font-size="14">${grid.svg}</g>
  <text x="48" y="${r1(y)}" font-family="${MONO}" font-size="14" fill="#9AA3AF"><tspan fill="${t.num}">${fmt(data.total)}</tspan> contributions · <tspan fill="${t.num}">${fmt(data.commits)}</tspan> commits · updated <tspan fill="${t.num}">${esc(data.updated)}</tspan></text>
</svg>
`;
}

// ---------------------------------------------------------------- about card

const WIDTH = 74; // characters per info line

function info(data) {
  // Each entry: ["key", "value"] | ["#", "Section"] | [] (blank) | ["!", raw tspans, plainLength]
  const stats1 = statLine([["Repos", data.repos], ["Stars", data.stars], ["Followers", data.followers]]);
  const stats2 = statLine([["Commits (1y)", data.commits], ["Contributions (1y)", data.total]]);
  return [
    ["@", "rumman@hassan"],
    ["Role", "Product & Systems Developer"],
    ["Focus", "AI Agents, SaaS, AI-powered Systems"],
    ["Location", "Pakistan (UTC+5)"],
    ["Status", "Open to remote roles"],
    ["Path", "e-commerce → operations → systems → AI"],
    [],
    ["Languages.Code", "TypeScript, JavaScript, SQL, Liquid"],
    ["Frontend", "React, TanStack Start, Vite, Tailwind CSS"],
    ["Backend.Data", "Supabase, Postgres (RLS), Edge Functions, R2"],
    ["AI.Automation", "Claude API, OpenAI API, RAG, tool calling, n8n"],
    ["Commerce", "Shopify Plus, Liquid, WooCommerce, Klaviyo"],
    ["Quality", "Vitest, Playwright, Testing Library"],
    ["Languages.Spoken", "English, Urdu, Arabic (basic)"],
    ["Track.Record", "17+ brands built | $5M revenue"],
    [],
    ["#", "GitHub Stats"],
    stats1,
    stats2,
  ];
}

// "Repos: .... 12 | Stars: .... 9 | Followers: .... 14" spread across WIDTH.
function statLine(pairs) {
  const sep = " | ";
  const fixed = 2 + pairs.reduce((a, [k, v]) => a + k.length + 3 + String(fmt(v)).length, 0) + sep.length * (pairs.length - 1);
  const spare = WIDTH - fixed;
  const each = Math.max(2, Math.floor(spare / pairs.length));
  const parts = [];
  let len = 0;
  pairs.forEach(([k, v], i) => {
    const dots = i === pairs.length - 1 ? WIDTH - len - (k.length + 3 + String(fmt(v)).length) : each;
    const seg = { k, v: fmt(v), dots };
    parts.push(seg);
    len += (i === 0 ? 2 : 0) + k.length + 1 + dots + 1 + seg.v.length + (i < pairs.length - 1 ? sep.length : 0);
  });
  return ["!", parts];
}

function infoLine(t, entry) {
  const dot = (n) => `<tspan fill="${t.leader}">${" " + ".".repeat(Math.max(1, n)) + " "}</tspan>`;
  if (entry.length === 0) return null;
  const [k, v] = entry;
  if (k === "@" || k === "#") {
    const label = k === "@" ? v : `- ${v}`;
    const rule = " " + "—".repeat(WIDTH - label.length - 1);
    return `<tspan fill="${k === "@" ? t.key : t.head}" font-weight="700">${esc(label)}</tspan><tspan fill="${t.leader}">${rule}</tspan>`;
  }
  if (k === "!") {
    return v.map((p, i) =>
      `${i === 0 ? `<tspan fill="${t.leader}">. </tspan>` : ""}<tspan fill="${t.key}">${esc(p.k)}:</tspan>${dot(p.dots)}<tspan fill="${t.num}">${p.v}</tspan>` +
      (i < v.length - 1 ? `<tspan fill="${t.leader}"> | </tspan>` : "")
    ).join("");
  }
  const dots = WIDTH - (2 + k.length + 1) - (v.length + 2);
  return `<tspan fill="${t.leader}">. </tspan><tspan fill="${t.key}">${esc(k)}:</tspan>${dot(dots)}<tspan fill="${t.val}">${esc(v)}</tspan>`;
}

function asciiArt() {
  const lines = readFileSync(join(ROOT, "scripts", "ascii-art.txt"), "utf8").replace(/\r/g, "").split("\n").filter((l) => l.length);
  // The source art fills the photo background with "@". Clear the "@" region
  // that touches the edges so the portrait sits on the card like a cut-out.
  const g = lines.map((l) => [...l]);
  const h = g.length, w = Math.max(...g.map((r) => r.length));
  const stack = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (y === 0 || x === 0 || y === h - 1 || x === w - 1) stack.push([x, y]);
  while (stack.length) {
    const [x, y] = stack.pop();
    if (y < 0 || y >= h || x < 0 || x >= w || g[y][x] !== "@") continue;
    g[y][x] = " ";
    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  return g.map((r) => r.join(""));
}

function about(t, data) {
  const W = 1200;
  const art = asciiArt();
  const lines = info(data);
  const lh = 23, top = 56, infoX = 540, infoW = W - infoX - 48;
  const H = Math.max(top + lines.length * lh + 30, 48 + art.length * 12 + 48);
  const artLh = 12, artW = 440, artX = 48;
  const artTop = Math.round((H - art.length * artLh) / 2) + 10;

  const artSvg = art.map((l, i) =>
    `<text x="${artX}" y="${artTop + i * artLh}" textLength="${artW}" lengthAdjust="spacingAndGlyphs" xml:space="preserve">${esc(l)}</text>`).join("\n    ");
  const infoSvg = lines.map((e, i) => {
    const body = infoLine(t, e);
    return body ? `<text x="${infoX}" y="${top + i * lh}" textLength="${infoW}" lengthAdjust="spacingAndGlyphs" xml:space="preserve">${body}</text>` : "";
  }).filter(Boolean).join("\n    ");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="at ad">
  <title id="at">About Rumman Hassan</title>
  <desc id="ad">Product and systems developer in Pakistan building AI agents, SaaS and AI-powered systems. Stack: TypeScript, React, Supabase, Postgres, Claude and OpenAI APIs, n8n, Shopify. Contact: rummanhassan.dev, connect@rummanhassan.dev. GitHub: ${data.repos} public repos, ${fmt(data.total)} contributions in the last year.</desc>${frame(t, W, H)}
  <g font-family="${MONO}" font-size="10.5" fill="${t.art}">
    ${artSvg}
  </g>
  <g font-family="${MONO}" font-size="14">
    ${infoSvg}
  </g>
  <text x="${W - 48}" y="${H - 18}" text-anchor="end" font-family="${MONO}" font-size="11" fill="${t.leader}">synced ${esc(data.updated)}</text>
</svg>
`;
}

// ---------------------------------------------------------------- main

const data = await fetchData();
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "banner.svg"), banner(THEMES.dark, data));
writeFileSync(join(OUT, "about.svg"), about(THEMES.dark, data));
writeFileSync(join(OUT, "activity.svg"), activity(THEMES.dark, data));
console.log(`Wrote ${OUT} (${data.total} contributions, ${data.repos} repos)`);
