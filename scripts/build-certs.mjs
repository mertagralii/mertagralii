// Builds assets/certificates.svg: a wall of framed certificates with animated seals.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, bitmap, ptext, esc, SANS, MONO } from './pixel.mjs';
import { FILL, crabMini, crabMiniStep, spinner, SPINNER_CSS, sprite, mertSit, MERT_SIT_LEDGE, MERT_SIP, MERT_SIP_MID, MERT_SIP_SLEEVE, MERT_MUG_DOWN, MERT_BLINK, BLINK_CSS, sipPhases } from './sprites.mjs';

// ---- motion helpers: stepped keyframes built from [seconds, value] points ----
function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const kf = (name, dur, pts, fmt) => `.${name}{animation:${name} ${dur}s steps(1) infinite}@keyframes ${name}{${pts.map(([t, v]) => `${(t / dur * 100).toFixed(2)}%{${fmt(v)}}`).join('')}100%{${fmt(pts[0][1])}}}\n`;
const TY = v => `transform:translateY(${v}px)`;
const OP = v => `opacity:${v}`;
const shown = rs => { const pts = [[0, 0]]; for (const [a, b] of rs) { if (a <= 0) pts[0] = [0, 1]; else pts.push([a, 1]); pts.push([b, 0]); } return pts; };
const hidden = rs => shown(rs).map(([t, v]) => [t, 1 - v]);
const pct2s = (rs, dur) => rs.map(([a, b]) => [+(a * dur / 100).toFixed(3), +(b * dur / 100).toFixed(3)]);

// Mert sitting on a ledge: legs stay put, head and torso breathe, the mug travels hand → mid → mouth.
// sips: [[start, end], ...] in seconds within a `dur` loop.
function seatedMert(id, mx, my, p, { dur, sips, breath, blinkDelay = 0 }) {
  const ph = sipPhases(sips.map(([a, b]) => [a / dur * 100, b / dur * 100]), 0.3 / dur * 100);
  let css = kf(`${id}d`, dur, hidden(pct2s(ph.down, dur)), OP) + kf(`${id}s`, dur, shown(pct2s(ph.down, dur)), OP)
    + kf(`${id}m`, dur, shown(pct2s(ph.mid, dur)), OP) + kf(`${id}u`, dur, shown(pct2s(ph.up, dur)), OP);
  const [bd, b0, b1] = breath;
  css += kf(`${id}b`, bd, [[0, 0], [b0, p], [b1, 0]], TY);
  const svg = sprite(mertSit.slice(28), mx, my + 28 * p, p)
    + `<g class="${id}b">${sprite(mertSit.slice(0, 28), mx, my, p)}`
    + `<g class="blink" style="animation-delay:${blinkDelay}s">${sprite(MERT_BLINK, mx, my, p)}</g>`
    + `<g class="${id}d">${sprite(MERT_MUG_DOWN, mx, my, p)}</g>`
    + `<g class="${id}s">${sprite(MERT_SIP_SLEEVE, mx, my, p)}</g>`
    + `<g class="${id}m">${sprite(MERT_SIP_MID, mx, my, p)}</g>`
    + `<g class="${id}u">${sprite(MERT_SIP, mx, my, p)}</g></g>`;
  return { svg, css };
}

// Claw'd idling: slow breaths (body sinks over the legs), a glance left and right, and now and then
// a hop with anticipation, squash on landing and a settle. Every crab gets its own clock from `seed`.
const EYES = { L: '.KXKKKXKKK.', R: '.KKKXKKKXK.' };
function crabIdle(id, x, y, p, seed) {
  const rnd = rng(seed), rr = (a, b) => +(a + (b - a) * rnd()).toFixed(2);
  const dur = rr(7, 10.5);
  const hop = rr(dur * 0.45, dur * 0.7);                       // take-off
  const H = [[hop, 0.16, 0, 1], [hop + 0.16, 0.08, -1, 0], [hop + 0.24, 0.18, -2, 0], [hop + 0.42, 0.08, -1, 0], [hop + 0.5, 0.14, 0, 1], [hop + 0.64, 0, 0, 0]];
  // whole-crab height and body squash through the hop
  const lift = [[0, 0]], body = [[0, 0]];
  for (const [t, , dy, sq] of H) { lift.push([t, dy * p]); body.push([t, sq * p]); }
  // breaths outside the hop
  const bodyPts = body.slice(0, 1);
  let t = rr(0.6, 1.4);
  const breaths = [];
  while (t < dur - 1) {
    const len = rr(0.6, 0.95);
    if (t + len > hop - 0.3 && t < hop + 1) { t = hop + 1; continue; }
    breaths.push([t, t + len]); t += len + rr(1.2, 2.2);
  }
  for (const [a, b] of breaths) bodyPts.push([a, p], [b, 0]);
  bodyPts.push(...body.slice(1));
  bodyPts.sort((a, b) => a[0] - b[0]);
  // glances: left then right, somewhere away from the hop
  const g0 = hop > dur / 2 ? rr(0.8, 1.6) : rr(hop + 1.2, hop + 1.8);
  const look = { L: [[g0, g0 + rr(0.7, 1.1)]], R: [] };
  const g1 = look.L[0][1] + rr(0.25, 0.5); look.R.push([g1, g1 + rr(0.6, 1)]);
  let css = kf(`${id}h`, dur, lift, TY) + kf(`${id}b`, dur, bodyPts, TY)
    + kf(`${id}L`, dur, shown(look.L), OP) + kf(`${id}R`, dur, shown(look.R), OP)
    + kf(`${id}a`, dur, hidden([[hop + 0.16, hop + 0.5]]), OP) + kf(`${id}s`, dur, shown([[hop + 0.16, hop + 0.5]]), OP);
  const svg = `<g class="${id}h"><g class="${id}a">${bitmap(crabMini.slice(4), x, y + 4 * p, p, FILL)}</g><g class="${id}s">${bitmap(crabMiniStep.slice(4), x, y + 4 * p, p, FILL)}</g>`
    + `<g class="${id}b">${bitmap(crabMini.slice(0, 4), x, y, p, FILL)}`
    + `<g class="${id}L">${bitmap([EYES.L], x, y + p, p, FILL)}</g><g class="${id}R">${bitmap([EYES.R], x, y + p, p, FILL)}</g></g></g>`;
  return { svg, css };
}


const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'certificates.svg');
const W = 1200, H = 360;
const R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;

export const certs = [
  { title: 'Claude Code in Action', issuer: 'Anthropic', when: 'Aug 2026', seal: 'claude' },
  { title: 'Claude Code 101', issuer: 'Anthropic', when: 'Aug 2026', seal: 'claude' },
  { title: 'Claude 101', issuer: 'Anthropic', when: 'Aug 2026', seal: 'claude' },
  { title: 'Intro to Claude Cowork', issuer: 'Anthropic', when: 'Aug 2026', seal: 'claude' },
  { title: 'AI Weekend', issuer: 'Insider One', when: 'Apr 2026', seal: 'star' },
  { title: 'Back-End Software Expertise', issuer: 'Acunmedya Akademi', when: 'Jun 2025', seal: 'check' },
];

function wrap(text, max) {
  const out = []; let line = '';
  for (const w of text.split(' ')) {
    if ((line + ' ' + w).trim().length > max) { out.push(line); line = w; } else line = (line + ' ' + w).trim();
  }
  if (line) out.push(line);
  return out;
}

// ---------- wall ----------
let s = R(0, 0, W, H, C.paper);
for (let y = 128; y < H - 40; y += 24) for (let x = (y / 24) % 2 ? 0 : 30; x < W; x += 60) s += R(x, y, 2, 2, C.manilla); // wallpaper dots
s += R(0, H - 40, W, 40, C.manilla) + R(0, H - 42, W, 2, C.cloud) + R(0, H - 8, W, 8, C.kraft);
s += ptext('Certificates', 30, 30, 7, C.ink).svg;
s += ptext('Claude Academy by Anthropic, and a few before it.', 32, 98, 2, C.ink2).svg;

// ---------- frames ----------
const FW = 176, FH = 172, GAP = 16, X0 = 32, Y0 = 140;
certs.forEach((c, i) => {
  const x = X0 + i * (FW + GAP), y = Y0 + (i % 2 ? 6 : 0);
  // nail + string
  const nx = x + FW / 2;
  s += R(nx - 2, y - 24, 4, 4, C.ink2);
  for (let k = 0; k < 6; k++) s += R(nx - 6 - k * 8, y - 22 + k * 4, 8, 2, C.slate) + R(nx - 2 + k * 8, y - 22 + k * 4, 8, 2, C.slate);
  // frame
  s += R(x + 4, y + 4, FW, FH, C.cloud);                         // shadow
  s += R(x, y, FW, FH, C.kraftDark) + R(x + 4, y + 4, FW - 8, FH - 8, C.kraft);
  s += R(x + 10, y + 10, FW - 20, FH - 20, C.ivory);
  s += R(x + 16, y + 16, FW - 32, FH - 32, C.ivory) + R(x + 16, y + 16, FW - 32, 2, C.manilla) + R(x + 16, y + FH - 18, FW - 32, 2, C.manilla);
  // seal
  const sx = x + 22, sy = y + 24;
  if (c.seal === 'claude') s += spinner(sx, sy, 3, C.clay, -i * 0.21);
  else if (c.seal === 'star') s += bitmap(['..#..', '..#..', '#####', '.###.', '.###.', '##.##', '#...#'], sx, sy, 3, C.sky);
  else s += bitmap(['....#', '...##', '#.##.', '###..', '.#...'], sx, sy + 3, 4, C.olive);
  s += `<text x="${x + FW - 22}" y="${sy + 15}" text-anchor="end" style="${MONO};font-size:11px" fill="${C.slate}">${esc(c.when)}</text>`;
  // text
  wrap(c.title, 17).forEach((l, k) => {
    s += `<text x="${x + 22}" y="${y + 74 + k * 19}" style="${SANS};font-size:15px;font-weight:600" fill="${C.ink}">${esc(l)}</text>`;
  });
  s += R(x + 22, y + FH - 50, 40, 2, c.seal === 'claude' ? C.clay : c.seal === 'star' ? C.sky : C.olive);
  s += `<text x="${x + 22}" y="${y + FH - 30}" style="${SANS};font-size:12.5px" fill="${C.ink2}">${esc(c.issuer)}</text>`;
});

// on top of the frames: Claw'd on each Claude Academy certificate, Mert (with coffee) on the others
const MP = 3;
let anim = '';
const MERTS = { 4: { dur: 9.4, sips: [[2.1, 4.3]], breath: [3.7, 1.5, 3.1], blinkDelay: -1.7 },
  5: { dur: 12.2, sips: [[4.6, 6.2], [9.3, 11.6]], breath: [4.3, 2.0, 3.6], blinkDelay: -3.9 } };
certs.forEach((c, i) => {
  const x = X0 + i * (FW + GAP), y = Y0 + (i % 2 ? 6 : 0);
  const a = c.seal === 'claude'
    ? crabIdle(`cr${i}`, x + FW - 62, y - 24, 4, 101 + i * 37)
    : seatedMert(`m${i}`, x + FW - 96, y - MERT_SIT_LEDGE * MP, MP, MERTS[i]);
  s += a.svg; anim += a.css;
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" role="img" aria-label="Certificates: ${esc(certs.map(c => `${c.title} (${c.issuer}, ${c.when})`).join('; '))}">
  <style>
    ${SPINNER_CSS}
    ${BLINK_CSS}
    ${anim}
  </style>
  ${s}
</svg>
`;
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, svg);
console.log(`wrote ${OUT} (${(svg.length / 1024).toFixed(1)} KB)`);
