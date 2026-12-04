// Builds assets/experience.svg: a road with one stop per job; Mert walks it with Claw'd behind him.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, bitmap, ptext, pwidth, esc, SANS, MONO } from './pixel.mjs';
import { FILL, MERT_WALK_ROWS, crabMini, crabMiniStep, sprite, spinner, SPINNER_CSS, mertWalker, cycle, MERT_BLINK, BLINK_CSS } from './sprites.mjs';

const kf = (name, dur, pts, fmt) => `.${name}{animation:${name} ${dur}s steps(1) infinite}@keyframes ${name}{${pts.map(([t, v]) => `${(t / dur * 100).toFixed(2)}%{${fmt(v)}}`).join('')}100%{${fmt(pts[0][1])}}}\n`;

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'experience.svg');
const W = 1200, H = 380;
const R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
const GROUND = 252, ROAD = 262, ROAD_H = 36;

export const jobs = [
  { x: 200, company: 'Acunmedya Akademi', role: 'Back-End Software Expertise programme', when: 'Nov 2024 – Jun 2025' },
  { x: 500, company: 'Odak Yazılım', role: 'Software Developer intern · Alanya', when: 'Jun – Oct 2025' },
  { x: 800, company: 'Guided Istanbul Tours', role: 'Software Developer intern · Istanbul', when: 'Jul – Aug 2026' },
  { x: 1070, company: 'Next', role: 'MIS degree, Nişantaşı University', when: 'Jun 2027' },
];

// ---------- backdrop ----------
let s = R(0, 0, W, H, C.ivory) + R(0, 150, W, GROUND - 150, C.paper);
for (let x = 0; x < W; x += 2) s += R(x, 150, 1, 1, C.ivory);
s += ptext('Experience', 30, 30, 7, C.ink).svg;
s += ptext('Three stops so far. The road keeps going.', 32, 98, 2, C.ink2).svg;
// clouds
for (const [x, y] of [[520, 40], [760, 70], [980, 34]]) s += R(x, y, 60, 10, C.paper) + R(x + 12, y - 8, 30, 8, C.paper);

// ---------- stop 1: academy ----------
const school = (cx) => {
  let o = '';
  const x = cx - 75, y = 176, w = 150, h = GROUND - y;
  for (let k = 0; k < 6; k++) o += R(x - 6 + k * 8, y - k * 6 - 6, w + 12 - k * 16, 6, k % 2 ? C.clayDark : C.clay); // stepped roof
  o += R(x, y, w, h, C.manilla) + R(x, y, w, 3, C.kraft);
  for (const wx of [x + 14, x + 44, x + 92, x + 122]) o += R(wx, y + 16, 16, 18, C.ink2) + R(wx + 2, y + 18, 12, 14, C.skyLight) + R(wx + 7, y + 18, 2, 14, C.ink2);
  o += R(cx - 12, y + 34, 24, h - 34, C.kraftDark) + R(cx - 10, y + 36, 20, h - 36, C.kraft);
  o += R(cx - 50, y - 50, 100, 22, C.ink) + ptext('ACADEMY', cx - pwidth('ACADEMY', 2) / 2, y - 46, 2, C.ivory).svg;
  return o;
};
s += school(jobs[0].x);

// ---------- stop 2: Alanya, seaside office ----------
const seaside = (cx) => {
  let o = R(cx - 140, 214, 280, GROUND - 214, C.skyLight);
  for (const [x, y, w] of [[-120, 222, 18], [-60, 236, 24], [40, 226, 20], [100, 240, 16]]) o += R(cx + x, y, w, 2, '#E4EDF5');
  // castle hill
  o += R(cx - 140, 196, 70, 18, C.cloud) + R(cx - 130, 186, 40, 10, C.cloud) + R(cx - 118, 176, 8, 10, C.cloud) + R(cx - 104, 178, 6, 8, C.cloud);
  // office
  const x = cx - 20, y = 186;
  o += R(x, y, 90, GROUND - y, C.ivory) + R(x - 4, y - 6, 98, 6, C.sky);
  for (const wx of [x + 10, x + 34, x + 58]) o += R(wx, y + 12, 18, 14, C.sky) + R(wx + 2, y + 14, 14, 10, C.skyLight);
  o += R(x + 34, y + 36, 20, GROUND - y - 36, C.sky);
  o += R(x + 8, y - 28, 74, 22, C.ink) + ptext('ODAK', x + 17, y - 24, 2, C.ivory).svg + R(x + 66, y - 20, 6, 6, C.clay);
  // palm
  o += R(cx - 46, 172, 6, GROUND - 172, C.kraftDark);
  for (const [dx, dy, w] of [[-20, -4, 22], [4, -4, 22], [-14, -10, 16], [2, -10, 16], [-26, 2, 10], [20, 2, 10]]) o += R(cx - 43 + dx, 172 + dy, w, 5, C.olive);
  return o;
};
s += seaside(jobs[1].x);

// ---------- stop 3: Istanbul, Galata and a tour flag ----------
const istanbul = (cx) => {
  let o = '';
  const gx = cx - 30;
  o += R(gx, 160, 40, GROUND - 160, C.stone) + R(gx - 5, 178, 50, 8, C.stone) + R(gx + 5, 146, 30, 14, C.stone) + R(gx + 10, 132, 20, 14, C.stone) + R(gx + 16, 116, 8, 16, C.stone) + R(gx + 18, 108, 4, 8, C.stone);
  for (let i = 0; i < 3; i++) o += R(gx + 7 + i * 11, 166, 5, 8, C.paper) + R(gx + 7 + i * 11, 200, 5, 10, C.paper);
  o += R(cx + 30, 208, 50, GROUND - 208, C.cloud) + R(cx - 90, 214, 50, GROUND - 214, C.cloud) + R(cx - 76, 204, 22, 10, C.cloud);
  // tour guide flag
  o += R(cx + 92, 160, 3, GROUND - 160, C.ink2) + R(cx + 95, 160, 70, 24, C.clay) + ptext('TOURS', cx + 101, 165, 2, C.ivory).svg;
  return o;
};
s += istanbul(jobs[2].x);

// ---------- stop 4: next ----------
const nx = jobs[3].x;
s += R(nx - 3, 180, 6, GROUND - 180, C.kraftDark) + R(nx - 56, 186, 112, 30, C.kraft) + R(nx - 52, 190, 104, 22, C.manilla);
s += ptext('Next →', nx - pwidth('Next →', 2) / 2, 194, 2, C.ink).svg;
s += spinner(nx - 14, 140, 4, C.clay);

// ---------- ground + road ----------
s += R(0, GROUND, W, ROAD - GROUND, C.olive) + R(0, ROAD, W, ROAD_H, C.ink2);
for (let x = 10; x < W; x += 40) s += R(x, ROAD + ROAD_H / 2 - 2, 20, 4, C.stone);
s += R(0, ROAD + ROAD_H, W, H - ROAD - ROAD_H, C.paper);

// ---------- checkpoints: a flag pops up as Mert passes ----------
let flagCss = '';
const DUR = 24, START = -120, END = 1240;
jobs.forEach((j, i) => {
  const px = j.x - 6;
  s += R(px, ROAD - 34, 3, 34, C.ink) + R(px + 3, ROAD - 34, 16, 10, C.cloud);
  const pct = Math.round(((j.x - 30 - START) / (END - START)) * 100);
  flagCss += `@keyframes f${i} { 0% { opacity: 0; } ${pct}% { opacity: 1; } 98% { opacity: 0; } 100% { opacity: 0; } }\n.f${i} { animation: f${i} ${DUR}s steps(1) infinite both; }\n`;
  s += `<g class="f${i}">${R(px + 3, ROAD - 34, 16, 10, i === 3 ? C.olive : C.clay)}</g>`;
});

// ---------- info cards ----------
jobs.forEach((j, i) => {
  const w = i === 3 ? 230 : 280, x = j.x - (i === 3 ? 115 : w / 2), y = ROAD + ROAD_H + 12;
  s += R(x, y, w, 2, i === 3 ? C.olive : C.clay);
  s += ptext(j.company, x, y + 10, 2, C.ink).svg;
  s += `<text x="${x}" y="${y + 46}" style="${SANS};font-size:14px" fill="${C.ink2}">${esc(j.role)}</text>`;
  s += `<text x="${x}" y="${y + 66}" style="${MONO};font-size:12.5px" fill="${C.slate}">${esc(j.when)}</text>`;
});

// ---------- Mert and Claw'd walking ----------
const MP = 3, feet = ROAD + 26, my = feet - MERT_WALK_ROWS * MP;
// One stride (contact to contact) moves the planted foot 11 sprite pixels, so a 4-frame cycle covers
// 22 px; matching the cycle to the travel speed keeps the feet from sliding.
const SPEED = (END - START) / DUR, STEP_DUR = +((22 * MP) / SPEED).toFixed(3);
const mert = mertWalker('mw', MP, STEP_DUR, `<g class="blink">${sprite(MERT_BLINK, 0, 0, MP)}</g>`);
// Claw'd scuttles twice as fast on short legs, hops a pixel on every other frame, and drifts
// a little behind and back as he keeps up.
const CP = 4, cy = feet - 24 - my, CDUR = +(STEP_DUR / 2).toFixed(3);
const crabLegs = cycle('cw', [bitmap(crabMini, -62, cy, CP, FILL), bitmap(crabMiniStep, -62, cy, CP, FILL)], CDUR);
let css = mert.css + crabLegs.css
  + `.cwb{animation:cwb ${CDUR}s steps(1) infinite}@keyframes cwb{0%{transform:translateY(0)}50%{transform:translateY(-${CP}px)}}\n`
  + kf('cwl', 5.3, [[0, 0], [0.7, -3], [1.2, -6], [1.9, -9], [2.3, -12], [3.1, -9], [3.6, -6], [4.2, -3]], v => `transform:translateX(${v}px)`);
const crab = `<g class="cwl"><g class="cwb">${crabLegs.svg}</g></g>`;
const walker = `<g transform="translate(0 ${my})"><g class="walk">${mert.svg}${crab}</g></g>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" role="img" aria-label="Experience. ${esc(jobs.slice(0, 3).map(j => `${j.company}: ${j.role}, ${j.when}`).join('. '))}. Next: ${esc(jobs[3].role)}, ${esc(jobs[3].when)}.">
  <style>
    .walk { animation: walk ${DUR}s steps(${(END - START) / 2}) infinite both; }
    @keyframes walk { from { transform: translateX(${START}px); } to { transform: translateX(${END}px); } }
    ${SPINNER_CSS}
    ${BLINK_CSS}
    ${flagCss}
    ${css}
  </style>
  ${s}
  ${walker}
</svg>
`;
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, svg);
console.log(`wrote ${OUT} (${(svg.length / 1024).toFixed(1)} KB)`);
