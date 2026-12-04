// Builds assets/footer.svg: the sign-off. Sunset over the same Istanbul waterfront as the hero,
// Mert on the pier with a coffee and Claw'd next to him.
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, bitmap, ptext } from './pixel.mjs';
import { FILL, sprite, crabMini, crabMiniStep, mertSit, MERT_SIT_LEDGE, MERT_SIP, MERT_SIP_MID, MERT_SIP_SLEEVE, MERT_MUG_DOWN, MERT_BLINK, BLINK_CSS, sipPhases } from './sprites.mjs';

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


const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'footer.svg');
const U = 6;                       // one scene unit in px
const W = 200, H = 52;             // scene size in units → 1200 x 312
const r = (x, y, w, h, f, extra = '') => `<rect x="${x * U}" y="${y * U}" width="${w * U}" height="${h * U}" fill="${f}"${extra}/>`;
const B = 38;                      // horizon / skyline baseline
const LAMP = '#F2C94C';

// ---------- sky: evening bands, dithered seams ----------
const bands = [[0, C.ivory], [13, C.paper], [21, C.manilla], [28, C.clayLight]];
let sky = '';
bands.forEach(([y, f], i) => {
  const end = i + 1 < bands.length ? bands[i + 1][0] : B;
  sky += r(0, y, W, end - y, f);
  if (i) for (let x = 0; x < W; x += 2) sky += r(x + (y % 2), y - 1, 1, 1, f);
});

// sun: low clay disc cut by retro stripes, half behind the skyline
const sun = (() => {
  let s = ''; const cx = 140, cy = 31, R = 10.5;
  for (let y = -11; y <= 6; y++) {
    const half = Math.floor(Math.sqrt(Math.max(0, R * R - (y + 0.5) ** 2)));
    if (!half) continue;
    const gap = y >= 0 ? y % 2 === 0 : y === -3;
    if (!gap) s += r(cx - half, cy + y, half * 2 + 1, 1, C.clay);
  }
  return s;
})();

// ---------- skyline (backlit) ----------
function dome(cx, base, R, f) {
  let s = '';
  for (let y = 0; y < R; y++) { const half = Math.round(Math.sqrt(R * R - (y + 0.5) ** 2)); s += r(cx - half, base - y - 1, half * 2 + 1, 1, f); }
  return s;
}
const minaret = (x, top, f) => r(x, top + 3, 2, B - top - 3, f) + r(x - 1, top + 8, 4, 1, f) + r(x, top + 1, 2, 2, f) + r(x + 0.5, top - 1, 1, 2, f);
const FAR = C.clayDark, NEAR = C.ink2;
let skyline = '';
for (const [x, h] of [[0, 3], [6, 5], [12, 2], [16, 4], [23, 3], [28, 5], [35, 2], [40, 4], [47, 3], [53, 5], [60, 3], [64, 2]])
  skyline += r(x, B - h, 6, h, FAR);
// mosque
skyline += r(72, B - 5, 28, 5, NEAR) + dome(86, B - 5, 8, NEAR) + dome(77, B - 5, 4, NEAR) + dome(95, B - 5, 4, NEAR)
  + r(85.5, B - 15, 1, 2, NEAR) + minaret(70, 24, NEAR) + minaret(100, 24, NEAR);
// Galata Tower
const gx = 121;
skyline += r(gx, 20, 7, B - 20, NEAR) + r(gx - 1, 23, 9, 1.5, NEAR) + r(gx + 1, 17, 5, 3, NEAR) + r(gx + 1.5, 15, 4, 2, NEAR)
  + r(gx + 2.5, 13, 2, 2, NEAR) + r(gx + 3, 11, 1, 2, NEAR);
for (const [x, h] of [[102, 3], [107, 2], [113, 4], [151, 3], [157, 4], [164, 2], [170, 5], [176, 3], [182, 4], [188, 2], [194, 4]]) skyline += r(x, B - h, 6, h, NEAR);
// lit windows that switch on one by one
const windows = [[gx + 1, 21], [gx + 3, 21], [gx + 5, 21], [gx + 1.5, 27], [gx + 4.5, 31], [75, 35], [81, 35], [91, 35], [97, 35], [123, 35.5], [159, 35.5], [172, 34.5], [184, 35.5], [196, 35.5]];
skyline += windows.map(([x, y], i) => `<g class="win" style="animation-delay:-${((i * 1.7) % 9).toFixed(1)}s">${r(x, y, 1, 1.5, LAMP)}</g>`).join('');

// ---------- water ----------
let water = r(0, B, W, 8, '#4E5A6A');
// sun path on the water
const path = [[133, 39, 15], [135, 40.5, 11], [131, 42, 19], [136, 43.5, 9], [134, 45, 13]];
water += path.map(([x, y, w], i) => `<g class="sh" style="animation-delay:-${(i * 0.6).toFixed(1)}s">${r(x, y, w, 0.5, i % 2 ? C.clayLight : C.clay)}</g>`).join('');
for (const [x, y, w] of [[12, 41, 4], [40, 43.5, 5], [70, 40, 3], [104, 44, 4], [186, 41.5, 4]]) water += r(x, y, w, 0.5, '#6B7888');

// ferry silhouette with lit portholes, sails left → right
const ferryBmp = [
  '.....K..........',
  '....KCK.........',
  '..KKKCKKKKKKK...',
  '.KKYKKYKKYKKYKK.',
  'KKKKKKKKKKKKKKKK',
  '.KKKKKKKKKKKKKK.',
];
let anim = '';
const ferry = `<g class="ferry"><g class="rock">${bitmap(ferryBmp, 0, 40 * U, U * 0.75, { K: C.ink, Y: LAMP, C: C.clay })}</g></g>`;
anim += kf('rock', 6.3, [[0, 0], [1.6, -2], [2.5, 0], [4.4, -2], [5.1, 0]], TY);

// gulls heading home
// three wing poses: flap = up, flat, down, flat; then a glide on flat wings
const GULL = { up: ['#...#', '.#.#.', '.....'], flat: ['.....', '##.##', '.....'], down: ['.....', '.###.', '#...#'] };
function gullWings(id, dur, flaps, f = 0.09) {
  const rs = { up: [], flat: [], down: [] };
  let t = 0;
  for (let k = 0; k < flaps; k++) { rs.up.push([t, t + f]); rs.flat.push([t + f, t + 2 * f]); rs.down.push([t + 2 * f, t + 3.2 * f]); rs.flat.push([t + 3.2 * f, t + 4.2 * f]); t += 4.2 * f; }
  rs.flat.push([t, dur - 0.01]);
  for (const k of Object.keys(rs)) anim += kf(`${id}${k}`, dur, shown(rs[k]), OP);
}
const gull = (x, y, d, id) => `<g class="gl" style="animation-delay:${d}s">${Object.keys(GULL).map(k => `<g class="${id}${k}">${bitmap(GULL[k], x * U, y * U, 4.5, C.ink2)}</g>`).join('')}</g>`;
gullWings('ga', 2.9, 3); gullWings('gb', 3.4, 2, 0.1);
const gulls = gull(176, 9, 0, 'ga') + gull(186, 13, -0.3, 'gb');

// ---------- pier ----------
let pier = r(0, 46, W, 6, C.kraft) + r(0, 46, W, 1, C.kraftDark);
for (let x = 3; x < W; x += 9) pier += r(x, 47, 0.5, 5, C.kraftDark);
for (let x = 7; x < W; x += 18) pier += r(x, 49.5, 3, 0.5, C.kraftDark);
for (const x of [40, 104]) pier += r(x, 42, 3, 4, C.kraftDark) + r(x - 0.5, 41, 4, 1, C.ink2);
// a street lamp by the bollard
pier += r(194, 30, 1, 16, C.ink2) + r(192.5, 29, 4, 1, C.ink2) + `<g class="lamp">${r(193, 30, 3, 1.5, LAMP)}</g>`;

// ---------- Mert + Claw'd on the pier edge ----------
const MP = 3;
const mx = 168 * U, my = 46 * U - MERT_SIT_LEDGE * MP;
const seated = seatedMert('mf', mx, my, MP, { dur: 10.6, sips: [[3.4, 5.9]], breath: [4.1, 1.7, 3.4] });
const buddy = crabIdle('cf', 155 * U, 46 * U - 6 * 5, 5, 4242);
let people = seated.svg + buddy.svg;
anim += seated.css + buddy.css;

// ---------- text ----------
const X = 36;
const t1 = ptext("Thanks for stopping by.", X, 34, 5, C.ink);
const t2 = ptext("Let's build something", X + 2, 88, 3, C.clayDark);
const cursor = `<rect class="cur" x="${X + 2 + t2.width + 6}" y="88" width="12" height="21" fill="${C.clay}"/>`;
const link = (label, y) => {
  const arrow = ptext('→', X + 2, y, 2, C.clay);
  return arrow.svg + ptext(label, X + 2 + arrow.width + 10, y, 2, C.ink2).svg;
};
const links = link('developercarrerai.com', 132) + link('linkedin.com/in/mertagrali', 156);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * U}" height="${H * U}" viewBox="0 0 ${W * U} ${H * U}" shape-rendering="crispEdges" role="img" aria-label="Thanks for stopping by. Let's build something. developercarrerai.com, linkedin.com/in/mertagrali. Pixel art of Mert and Claw'd sitting on an Istanbul pier at sunset.">
  <style>
    .sh { animation: sh 2.4s steps(1) infinite both; }
    @keyframes sh { 0%,100% { opacity: 1; } 50% { opacity: .2; } }
    .win { animation: win 9s steps(1) infinite both; }
    @keyframes win { 0% { opacity: 0; } 30% { opacity: 1; } 100% { opacity: 1; } }
    .lamp { animation: lamp 6s steps(1) infinite both; }
    @keyframes lamp { 0%, 91% { opacity: 1; } 92%, 94% { opacity: .3; } 95% { opacity: 1; } }
    .ferry { animation: ferry 48s steps(436) infinite; }
    @keyframes ferry { from { transform: translateX(-${14 * U}px); } to { transform: translateX(${(W + 4) * U}px); } }
    .gl { animation: gull 30s linear infinite both; }
    @keyframes gull { from { transform: translate(${30 * U}px, 0); } 50% { transform: translate(-${60 * U}px, -${3 * U}px); } to { transform: translate(-${150 * U}px, ${2 * U}px); } }
    @keyframes flap { 0% { opacity: 1; } 50% { opacity: 0; } }
    .cur { animation: flap 1s steps(1) infinite; }
    ${BLINK_CSS}
    ${anim}  </style>
  ${sky}
  ${sun}
  ${gulls}
  ${skyline}
  ${water}
  ${ferry}
  ${pier}
  ${people}
  ${t1.svg}
  ${t2.svg}
  ${cursor}
  ${links}
</svg>
`;
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, svg);
console.log(`wrote ${OUT} (${(svg.length / 1024).toFixed(1)} KB)`);

// ---------- assets/crew.svg: Claw'd from the pier idling between Claudes still coding ----------
{
  const OUT2 = join(dirname(OUT), 'crew.svg');
  const gif = 'data:image/gif;base64,' + readFileSync(join(dirname(OUT), 'media', 'clawd-laptop.gif')).toString('base64');
  const CW = 940, CH = 120, GROUND = 112, GW = 188, GH = 96, GFOOT = 90; // GFOOT: feet row inside the GIF
  const CP = 11, crabW = 11 * CP;
  const cx = (CW - crabW) / 2;
  const gy = GROUND - GFOOT;
  // two on each side; the right pair is mirrored so everyone faces the middle
  const slots = [[14, false], [14 + GW + 12, false], [CW - 14 - GW - (GW + 12), true], [CW - 14 - GW, true]];
  let body = `<defs><image id="cl" href="${gif}" width="${GW}" height="${GH}"/></defs>`;
  for (const [x, flip] of slots)
    body += flip ? `<use href="#cl" transform="translate(${x + GW} ${gy}) scale(-1 1)"/>` : `<use href="#cl" x="${x}" y="${gy}"/>`;
  const idle = crabIdle('ci', cx, GROUND - 6 * CP, CP, 4242);
  body += idle.svg;
  const svg2 = `<svg xmlns="http://www.w3.org/2000/svg" width="${CW}" height="${CH}" viewBox="0 0 ${CW} ${CH}" shape-rendering="crispEdges" role="img" aria-label="Claw'd taking a break while four other Claudes keep coding on their laptops.">
  <style>${idle.css}</style>
  ${body}
</svg>
`;
  writeFileSync(OUT2, svg2);
  console.log(`wrote ${OUT2} (${(svg2.length / 1024).toFixed(1)} KB)`);
}
