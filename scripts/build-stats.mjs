// Builds assets/stats.svg from live GitHub data. No dependencies.
// Usage: GITHUB_TOKEN=... node scripts/build-stats.mjs [login]
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, ptext, pwidth, frame } from './pixel.mjs';
import { crabSparkler, SPRITE_CSS } from './sprites.mjs';

const LOGIN = process.argv[2] || process.env.GH_LOGIN || 'mertagralii';
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (!TOKEN) throw new Error('GITHUB_TOKEN is required');

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'stats.svg');

const query = `query($login:String!){
  user(login:$login){
    createdAt
    followers { totalCount }
    repositories(first:100, ownerAffiliations:OWNER, isFork:false, privacy:PUBLIC){
      totalCount
      nodes { stargazerCount languages(first:10, orderBy:{field:SIZE, direction:DESC}){ edges { size node { name color } } } }
    }
    contributionsCollection {
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
    }
  }
}`;

const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-stats' },
  body: JSON.stringify({ query, variables: { login: LOGIN } }),
});
const json = await res.json();
if (json.errors) throw new Error(JSON.stringify(json.errors));
const u = json.data.user;

// ---- numbers -------------------------------------------------------------
const cal = u.contributionsCollection.contributionCalendar;
const days = cal.weeks.flatMap(w => w.contributionDays);
const total = cal.totalContributions;
const active = days.filter(d => d.contributionCount > 0).length;
let run = 0, streak = 0;
for (const d of days) { run = d.contributionCount ? run + 1 : 0; streak = Math.max(streak, run); }
const best = days.reduce((a, b) => (b.contributionCount > a.contributionCount ? b : a));
const stars = u.repositories.nodes.reduce((s, r) => s + r.stargazerCount, 0);

// last 12 complete calendar months, oldest first (the running month is partial, so it is left out)
const now = new Date(days[days.length - 1].date + 'T00:00:00Z');
const months = [];
for (let i = 12; i >= 1; i--) {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
  months.push({ key: d.toISOString().slice(0, 7), label: d.toLocaleString('en', { month: 'short', timeZone: 'UTC' }), count: 0 });
}
for (const d of days) { const m = months.find(m => m.key === d.date.slice(0, 7)); if (m) m.count += d.contributionCount; }

// markup and stylesheets inflate byte counts, so they are left out of the language mix
const MARKUP = new Set(['HTML', 'CSS', 'SCSS', 'Sass', 'Less', 'Handlebars', 'Razor']);
const langs = new Map();
for (const r of u.repositories.nodes) for (const e of r.languages.edges) {
  if (MARKUP.has(e.node.name)) continue;
  const l = langs.get(e.node.name) || { name: e.node.name, color: e.node.color || '#8b949e', size: 0 };
  l.size += e.size; langs.set(e.node.name, l);
}
let langList = [...langs.values()].sort((a, b) => b.size - a.size);
const langTotal = langList.reduce((s, l) => s + l.size, 0) || 1;
const top = langList.slice(0, 5);
const rest = langList.slice(5).reduce((s, l) => s + l.size, 0);
if (rest > 0) top.push({ name: 'Other', size: rest });

// ---- svg: a pixel "player stats" screen ----------------------------------
const W = 1200, H = 470, p = 6;
const fmt = n => n.toLocaleString('en-US');
const years = new Date().getUTCFullYear() - new Date(u.createdAt).getUTCFullYear();
const mon = iso => new Date(iso + 'T00:00:00Z').toLocaleString('en', { month: 'short', day: 'numeric', timeZone: 'UTC' }).toUpperCase();
const rect = (x, y, w, h, f, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${extra}/>`;
const right = (str, xr, y, size, f) => ptext(str, xr - pwidth(str, size), y, size, f).svg;

let body = frame(0, 0, W - 2 * p, H - 2 * p, p, { fill: C.paper, line: C.ink, shadow: C.stone });
body += ptext('Stats', 42, 40, 4, C.ink).svg;
body += crabSparkler(186, 10, 4);
body += right(`${LOGIN} · LVL ${years}`, W - 54, 48, 2, C.slate);
for (let x = 42; x < W - 54; x += 12) body += rect(x, 86, 6, 3, C.cloud);

// XP block
const next = Math.ceil((total + 1) / 500) * 500;
body += ptext('XP · contributions, last 12 months', 42, 112, 2, C.slate).svg;
body += ptext(fmt(total), 42, 138, 8, C.ink).svg;
const segs = 24, filled = Math.round((total / next) * segs);
for (let i = 0; i < segs; i++) {
  const on = i < filled;
  body += `<rect class="${on ? 'xp' : ''}" style="animation-delay:${(i * 0.05).toFixed(2)}s" x="${42 + i * 17}" y="208" width="13" height="18" fill="${on ? C.clay : C.cloud}"/>`;
}
body += ptext(`next level ${fmt(next)}`, 42, 238, 2, C.slate).svg;

// small figures
const figs = [['Active days', fmt(active), 'of last 365'], ['Best streak', String(streak), 'in a row'], ['Best day', fmt(best.contributionCount), mon(best.date)]];
figs.forEach(([l, v, sub], i) => {
  const x = 42 + i * 152, y = 282;
  body += ptext(l, x, y, 2, C.slate).svg + ptext(v, x, y + 24, 5, C.ink2).svg + ptext(sub, x, y + 70, 2, C.stone).svg;
});

// monthly chart as stacked blocks
const cx = 520, base = 352, bw = 40, gap = 9, rows = 13, bh = 12, bg = 3;
body += ptext('Contributions per month', cx, 112, 2, C.slate).svg;
const max = Math.max(...months.map(m => m.count), 1);
const peak = months.reduce((a, b) => (b.count > a.count ? b : a));
months.forEach((m, i) => {
  const x = cx + i * (bw + gap);
  const n = m.count ? Math.max(1, Math.round((m.count / max) * rows)) : 0;
  for (let k = 0; k < rows; k++) {
    const y = base - (k + 1) * (bh + bg);
    const on = k < n;
    body += on
      ? `<rect class="blk" style="animation-delay:${(i * 0.07 + k * 0.03).toFixed(2)}s" x="${x}" y="${y}" width="${bw}" height="${bh}" fill="${m === peak ? C.clay : C.ink2}"/>`
      : rect(x, y, bw, bh, C.manilla);
  }
  body += ptext(m.label, x + (bw - pwidth(m.label, 2)) / 2, base + 12, 2, m === peak ? C.clay : C.slate).svg;
  if (m === peak) body += ptext(fmt(m.count), x + (bw - pwidth(fmt(m.count), 2)) / 2, base - (n + 1) * (bh + bg) - 4, 2, C.clay).svg;
});

// languages as an inventory strip
const palette = [C.clay, C.olive, C.sky, C.fig, C.stone, C.slate];
const ly = 400, lx = 520, lw = W - 54 - lx, cells = 36, cw = lw / cells;
body += ptext('Languages · public repos', 42, ly + 4, 2, C.slate).svg;
let cell = 0;
top.forEach((l, i) => {
  const n = i === top.length - 1 ? cells - cell : Math.round((l.size / langTotal) * cells);
  for (let k = 0; k < n && cell < cells; k++, cell++) body += rect(lx + cell * cw, ly - 4, cw - 3, 14, palette[i % palette.length]);
});
let lgx = 42;
top.forEach((l, i) => {
  const label = `${l.name} ${Math.round((l.size / langTotal) * 100)}%`;
  body += rect(lgx, ly + 30, 10, 10, palette[i % palette.length]) + ptext(label, lgx + 16, ly + 29, 2, C.ink2).svg;
  lgx += 16 + pwidth(label, 2) + 28;
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" role="img" aria-label="Stats: ${fmt(total)} contributions in the last 12 months, ${active} active days, best streak ${streak} days, best day ${best.contributionCount} contributions.">
  <style>
    .blk { animation: pop .25s steps(2) both; }
    .xp { animation: pop .2s steps(1) both; }
    @keyframes pop { from { opacity: 0; } to { opacity: 1; } }
    ${SPRITE_CSS}
  </style>
  ${body}
</svg>
`;

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, svg);
console.log(`wrote ${OUT}: ${total} contributions, ${active} active days, streak ${streak}`);
