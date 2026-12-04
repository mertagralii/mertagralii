// Builds the pixel "level" cards (assets/cards/*.svg) and the inventory (assets/stack.svg). No dependencies.
// Usage: node scripts/build-cards.mjs
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, ptext, pwidth, frame, bitmap, esc, SANS, MONO } from './pixel.mjs';

const ASSETS = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');

// ---------- 14x14 icons drawn on a grid ----------
const grid = () => Array.from({ length: 14 }, () => Array(14).fill('.'));
const put = (g, x, y, ch) => { if (x >= 0 && y >= 0 && x < 14 && y < 14) g[y][x] = ch; };
const box = (g, x, y, w, h, ch) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(g, x + i, y + j, ch); };
const rows = g => g.map(r => r.join(''));

function iconCV() {
  const g = grid();
  box(g, 2, 0, 10, 14, 'K'); box(g, 3, 1, 8, 12, 'W');
  box(g, 9, 0, 3, 3, '.'); put(g, 9, 1, 'K'); put(g, 9, 2, 'K'); put(g, 10, 2, 'K'); put(g, 11, 3, 'K'); put(g, 10, 3, 'K'); put(g, 9, 3, 'K'); put(g, 8, 0, 'K'); put(g, 8, 1, 'W');
  box(g, 4, 3, 3, 1, 'S'); box(g, 4, 5, 6, 1, 'S'); box(g, 4, 7, 5, 1, 'S'); box(g, 4, 9, 3, 1, 'S');
  put(g, 7, 11, 'C'); put(g, 8, 12, 'C'); put(g, 9, 11, 'C'); put(g, 10, 10, 'C'); put(g, 11, 9, 'C'); put(g, 12, 8, 'C');
  return rows(g);
}
function iconQR() {
  const g = grid();
  box(g, 0, 0, 14, 14, 'W');
  const finder = (x, y) => { box(g, x, y, 5, 5, 'K'); box(g, x + 1, y + 1, 3, 3, 'W'); box(g, x + 2, y + 2, 1, 1, 'K'); };
  finder(0, 0); finder(9, 0); finder(0, 9);
  let seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) {
    const inFinder = (x < 6 && y < 6) || (x > 7 && y < 6) || (x < 6 && y > 7);
    if (!inFinder && rnd() > 0.5) put(g, x, y, 'K');
  }
  box(g, 10, 10, 3, 3, 'C');
  return rows(g);
}
function iconLens() {
  const g = grid();
  for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) {
    const d = Math.hypot(x - 5, y - 5);
    if (d <= 5.2 && d > 3.9) put(g, x, y, 'K'); else if (d <= 3.9) put(g, x, y, 'B');
  }
  put(g, 3, 3, 'W'); put(g, 4, 3, 'W'); put(g, 3, 4, 'W');
  for (let i = 0; i < 4; i++) box(g, 9 + i, 9 + i, 2, 2, 'C');
  return rows(g);
}
function iconChip() {
  const g = grid();
  for (let i = 3; i <= 10; i += 2) { put(g, i, 0, 'S'); put(g, i, 1, 'S'); put(g, i, 12, 'S'); put(g, i, 13, 'S'); put(g, 0, i, 'S'); put(g, 1, i, 'S'); put(g, 12, i, 'S'); put(g, 13, i, 'S'); }
  box(g, 2, 2, 10, 10, 'K'); box(g, 3, 3, 8, 8, 'I');
  put(g, 6, 4, 'C'); put(g, 7, 4, 'C'); put(g, 6, 9, 'C'); put(g, 7, 9, 'C'); put(g, 4, 6, 'C'); put(g, 4, 7, 'C'); put(g, 9, 6, 'C'); put(g, 9, 7, 'C');
  box(g, 6, 6, 2, 2, 'C'); put(g, 5, 5, 'C'); put(g, 8, 5, 'C'); put(g, 5, 8, 'C'); put(g, 8, 8, 'C');
  return rows(g);
}
const ICON_FILL = { K: C.ink, W: C.ivory, S: C.stone, C: C.clay, B: C.skyLight, I: C.ink2 };

// ---------- projects ----------
export const projects = [
  {
    slug: 'developercareerai', level: 'Level 1', status: 'Live', icon: iconCV,
    title: 'DeveloperCareerAI',
    desc: 'AI career platform for developers. HR and team-lead agents review your CV together, tailor it to a company and analyse your GitHub.',
    stack: 'ASP.NET Core 9 · Semantic Kernel · Claude API · Hangfire · SignalR',
  },
  {
    slug: 'hizlidavetiye', level: 'Level 2', status: 'Live', icon: iconQR,
    title: 'Hızlı Davetİye',
    desc: 'QR-code memory pages for weddings and events. Guests leave photos, videos and wishes; the host gets them as an archive.',
    stack: 'ASP.NET Core 8 · Cloudflare R2 · ffmpeg worker · LemonSqueezy',
  },
  {
    slug: 'seo-butler', level: 'Level 3', status: 'Plugin', icon: iconLens,
    title: 'seo-butler',
    desc: 'An SEO & GEO agency inside Claude Code. It does the technical work behind an approval gate, verifies it live and reports back.',
    stack: 'Claude Code · 5 agents · MCP · JSON-LD · tests in CI',
  },
  {
    slug: 'llmengineering', level: 'Level 4', status: 'Open source', icon: iconChip,
    title: 'LLMEngineering',
    desc: 'A 10-module LLM engineering track on .NET: structured output, function calling, RAG, agents and LLM-as-judge evals.',
    stack: '.NET 10 · Microsoft.Extensions.AI · Claude API · Ollama',
  },
];

function wrap(text, max) {
  const out = []; let line = '';
  for (const w of text.split(' ')) {
    if ((line + ' ' + w).trim().length > max) { out.push(line); line = w; } else line = (line + ' ' + w).trim();
  }
  if (line) out.push(line);
  return out.slice(0, 3);
}

function card(pj) {
  const W = 590, H = 250, p = 5;
  let s = frame(0, 0, W - 2 * p, H - 2 * p, p, { fill: C.paper, line: C.ink, shadow: C.stone });
  s += `<rect x="28" y="30" width="100" height="100" fill="${C.manilla}"/>`;
  s += bitmap(pj.icon(), 36, 38, 6, ICON_FILL);
  s += ptext(pj.level, 152, 32, 2, C.slate).svg;
  const st = `★ ${pj.status}`;
  s += ptext(st, W - 2 * p - 28 - pwidth(st, 2), 32, 2, C.clay).svg;
  const tsize = pwidth(pj.title, 4) > 390 ? 3 : 4;
  s += ptext(pj.title, 152, 58, tsize, C.ink).svg;
  wrap(pj.desc, 52).forEach((l, i) => {
    s += `<text x="152" y="${112 + i * 21}" style="${SANS};font-size:15px" fill="${C.ink2}">${esc(l)}</text>`;
  });
  s += `<rect x="28" y="${H - 2 * p - 54}" width="${W - 2 * p - 56}" height="2" fill="${C.cloud}"/>`;
  s += `<text x="28" y="${H - 2 * p - 24}" style="${MONO};font-size:12.5px" fill="${C.slate}">${esc(pj.stack)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" role="img" aria-label="${esc(pj.title)}: ${esc(pj.desc)}">
  ${s}
</svg>
`;
}

// ---------- inventory ----------
export const stack = [
  ['Backend', C.clay, ['C#', '.NET', 'ASP.NET Core', 'EF Core', 'Dapper', 'SQL Server', 'PostgreSQL', 'Identity']],
  ['Architecture', C.olive, ['Clean Architecture', 'CQRS / MediatR', 'SOLID', 'FluentValidation', 'xUnit']],
  ['AI', C.fig, ['Claude Code', 'Claude API', 'OpenAI API', 'Semantic Kernel', 'MCP', 'Skills & Plugins']],
  ['Infra', C.sky, ['Docker', 'Hangfire', 'SignalR', 'AWS S3 / R2', 'GitHub Actions', 'Git']],
];
const ICONS = { 'Claude Code': ['claude-code.png', false], 'OpenAI API': ['openai.png', true] };
const iconData = f => 'data:image/png;base64,' + readFileSync(join(ASSETS, 'media', f)).toString('base64');

function inventory() {
  const W = 1200, p = 6, rowH = 58, top = 96, H = top + rowH * stack.length + 30;
  let s = frame(0, 0, W - 2 * p, H - 2 * p, p, { fill: C.paper, line: C.ink, shadow: C.stone });
  s += ptext('Inventory', 42, 36, 4, C.ink).svg;
  s += `<image href="${iconData('clawd-laptop.gif').replace('image/png', 'image/gif')}" x="${42 + pwidth('Inventory', 4) + 18}" y="12" width="118" height="60"/>`;
  for (let x = 42; x < W - 54; x += 12) s += `<rect x="${x}" y="76" width="6" height="3" fill="${C.cloud}"/>`;
  stack.forEach(([label, color, items], r) => {
    const y = top + r * rowH;
    s += `<rect x="42" y="${y + 12}" width="12" height="12" fill="${color}"/>` + ptext(label, 64, y + 11, 2, C.ink2).svg;
    let x = 236;
    for (const it of items) {
      const icon = ICONS[it];
      const pad = icon ? 26 : 0;
      const w = Math.round(it.length * 7.8 + 26 + pad);
      s += `<rect x="${x}" y="${y}" width="${w}" height="36" fill="${C.ink}"/><rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="30" fill="${C.ivory}"/><rect x="${x + 3}" y="${y + 30}" width="${w - 6}" height="3" fill="${C.manilla}"/>`;
      if (icon) {
        if (icon[1]) s += `<circle cx="${x + 22}" cy="${y + 17}" r="10" fill="#F5F5F5" stroke="${C.cloud}"/>`;
        s += `<image href="${iconData(icon[0])}" x="${x + (icon[1] ? 14 : 12)}" y="${y + (icon[1] ? 9 : 7)}" width="${icon[1] ? 16 : 20}" height="${icon[1] ? 16 : 20}"/>`;
      }
      s += `<text x="${x + pad + (w - pad) / 2}" y="${y + 22}" text-anchor="middle" style="${MONO};font-size:13px" fill="${C.ink}">${esc(it)}</text>`;
      x += w + 8;
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" role="img" aria-label="Inventory: ${esc(stack.map(r => r[2].join(', ')).join('; '))}">
  ${s}
</svg>
`;
}

mkdirSync(join(ASSETS, 'cards'), { recursive: true });
writeFileSync(join(ASSETS, 'stack.svg'), inventory());
for (const pj of projects) writeFileSync(join(ASSETS, 'cards', `${pj.slug}.svg`), card(pj));
console.log(`wrote ${projects.length} cards and the inventory`);
