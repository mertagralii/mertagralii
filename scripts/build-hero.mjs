// Builds assets/hero.svg: a pixel-art Istanbul waterfront with Claw'd coding on the pier.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, bitmap, ptext } from './pixel.mjs';
import { FILL, mertDesk, DESK_ARM_ROWS, MERT_SIP, MERT_SIP_MID, MERT_BLINK, BLINK_CSS, sipPhases, sprite } from './sprites.mjs';

// ---- motion helpers: stepped keyframes built from [seconds, value] points ----
function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const kf = (name, dur, pts, fmt) => `.${name}{animation:${name} ${dur}s steps(1) infinite}@keyframes ${name}{${pts.map(([t, v]) => `${(t / dur * 100).toFixed(2)}%{${fmt(v)}}`).join('')}100%{${fmt(pts[0][1])}}}\n`;
const TY = v => `transform:translateY(${v}px)`;
const OP = v => `opacity:${v}`;
const shown = rs => { const pts = [[0, 0]]; for (const [a, b] of rs) { if (a <= 0) pts[0] = [0, 1]; else pts.push([a, 1]); pts.push([b, 0]); } return pts; };
const hidden = rs => shown(rs).map(([t, v]) => [t, 1 - v]);
// typing: bursts of key taps of uneven length and speed, with thinking pauses; never inside `quiet`
function typing(seed, dur, h, quiet = []) {
  const rnd = rng(seed), rr = (a, b) => a + (b - a) * rnd();
  const busy = t => quiet.some(([a, b]) => t > a - 0.15 && t < b + 0.1);
  const pts = [[0, 0]];
  let t = rr(0.1, 0.4);
  while (t < dur - 0.4) {
    const n = 3 + Math.floor(rnd() * 9), fast = rnd() < 0.5;
    for (let k = 0; k < n && t < dur - 0.4; k++) {
      if (busy(t)) { t = Math.max(...quiet.filter(([a, b]) => t > a - 0.15 && t < b + 0.1).map(([, b]) => b)) + 0.3; break; }
      const up = fast ? rr(0.05, 0.08) : rr(0.08, 0.13);
      pts.push([+t.toFixed(3), h], [+(t + up).toFixed(3), 0]);
      t += up + (fast ? rr(0.05, 0.1) : rr(0.09, 0.2));
    }
    t += rnd() < 0.3 ? rr(1.2, 2.2) : rr(0.35, 0.9);
  }
  return pts;
}

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'hero.svg');
const U = 6;                       // one scene unit in px
const W = 200, H = 80;             // scene size in units → 1200 x 480
const r = (x, y, w, h, f, extra = '') => `<rect x="${x * U}" y="${y * U}" width="${w * U}" height="${h * U}" fill="${f}"${extra}/>`;

// ---------- sky ----------
let sky = r(0, 0, W, H, C.ivory) + r(0, 40, W, 6, C.paper) + r(0, 46, W, 10, C.manilla);
// dithered band edges
for (let x = 0; x < W; x += 2) { sky += r(x, 39, 1, 1, C.paper) + r(x + 1, 45, 1, 1, C.manilla); }

// sun
const sun = (() => {
  let s = ''; const cx = 152, cy = 15, R = 6.5;
  for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) if (x * x + y * y <= R * R) s += r(cx + x, cy + y, 1, 1, C.clayLight);
  return s;
})();

// ---------- skyline ----------
const B = 56; // baseline
function dome(cx, base, R, f) {
  let s = '';
  for (let y = 0; y < R; y++) { const half = Math.round(Math.sqrt(R * R - (y + 0.5) ** 2)); s += r(cx - half, base - y - 1, half * 2 + 1, 1, f); }
  return s;
}
function minaret(x, top, f) {
  return r(x, top + 3, 2, B - top - 3, f) + r(x - 1, top + 8, 4, 1, f) + r(x, top + 1, 2, 2, f) + r(x + 0.5, top - 1, 1, 2, f);
}
let skyline = '';
// low houses on the left (keeps the text area clear)
const houses = [[0, 5], [5, 7], [11, 4], [15, 8], [22, 6], [27, 9], [34, 5], [38, 7], [44, 6], [49, 8], [56, 5], [61, 7], [66, 4]];
for (const [x, h] of houses) skyline += r(x, B - h, 6, h, C.cloud) + r(x + 1, B - h - 1, 4, 1, C.cloud);
// mosque (Süleymaniye-ish silhouette)
const M = '#C9C3B5';
skyline += r(72, B - 5, 28, 5, M) + dome(86, B - 5, 8, M) + dome(77, B - 5, 4, M) + dome(95, B - 5, 4, M)
  + r(85.5, B - 15, 1, 2, M) + minaret(70, 41, M) + minaret(100, 41, M);
// Galata Tower
const gx = 110;
skyline += r(gx, 27, 8, B - 27, C.stone) + r(gx - 1, 31, 10, 2, C.stone) + r(gx + 1, 24, 6, 3, C.stone) + r(gx + 2, 21, 4, 3, C.stone)
  + r(gx + 3, 18, 2, 3, C.stone) + r(gx + 3.5, 16, 1, 2, C.stone);
for (let i = 0; i < 3; i++) skyline += r(gx + 1 + i * 2.5, 29, 1, 1.5, C.paper);
for (let i = 0; i < 3; i++) skyline += r(gx + 1 + i * 2.5, 38, 1, 2, C.paper) + r(gx + 1 + i * 2.5, 46, 1, 2, C.paper);
// low buildings between tower and pier
for (const [x, h] of [[100, 4], [119, 6], [125, 4], [131, 7], [138, 5], [144, 8], [152, 5], [158, 6], [165, 4], [171, 7], [178, 5], [184, 6], [191, 4], [196, 6]])
  skyline += r(x, B - h, 6, h, C.cloud);

// ---------- water ----------
let water = r(0, B, W, 16, C.skyLight);
const shimmer = [[8, 59, 6], [30, 62, 4], [52, 58, 5], [76, 64, 7], [98, 60, 4], [121, 63, 5], [140, 58, 6], [163, 61, 4], [185, 65, 5], [18, 67, 4], [64, 68, 5], [110, 69, 6], [150, 68, 4]];
let anim = '';
const shRnd = rng(7);
shimmer.forEach(([x, y, w], i) => {
  // full → short → gone → short → full, with uneven holds
  const d = +(2.6 + shRnd() * 2.2).toFixed(2), a = +(d * (0.4 + shRnd() * 0.25)).toFixed(2), g = +(0.35 + shRnd() * 0.6).toFixed(2);
  const del = `style="animation-delay:-${(i * 0.83 % d).toFixed(2)}s"`;
  water += `<g class="shF${i}" ${del}>${r(x, y, w, 1, '#E4EDF5')}</g><g class="shS${i}" ${del}>${r(x + 1, y, Math.max(1, w - 2), 1, '#E4EDF5')}</g>`;
  anim += kf(`shF${i}`, d, [[0, 1], [a, 0], [+(a + 0.5 + g).toFixed(2), 1]], OP)
    + kf(`shS${i}`, d, shown([[a, a + 0.22], [+(a + 0.22 + g).toFixed(2), +(a + 0.5 + g).toFixed(2)]]), OP);
});

// ferry (vapur), sails right → left
const ferryBmp = [
  '..........K.....',
  '.........KCK....',
  '....WWWWWWCWWW..',
  '...WKWKWKWKWKWW.',
  'KKKKKKKKKKKKKKKK',
  '.KKKKKKKKKKKKKK.',
];
const ferry = `<g class="ferry"><g class="rock">${bitmap(ferryBmp, 34 * U, 62 * U, U, { K: C.ink2, W: C.ivory, C: C.clay })}</g></g>`;
anim += kf('rock', 5.6, [[0, 0], [1.3, -U / 2], [2.2, 0], [3.9, -U / 2], [4.5, 0]], TY);

// gulls
const GULL = { up: ['#...#', '.#.#.', '.....'], flat: ['.....', '##.##', '.....'], down: ['.....', '.###.', '#...#'] };
// flap = up, flat, down, flat; then a glide on flat wings
function gullWings(id, dur, flaps, f = 0.09) {
  const rs = { up: [], flat: [], down: [] };
  let t = 0;
  for (let k = 0; k < flaps; k++) { rs.up.push([t, t + f]); rs.flat.push([t + f, t + 2 * f]); rs.down.push([t + 2 * f, t + 3.2 * f]); rs.flat.push([t + 3.2 * f, t + 4.2 * f]); t += 4.2 * f; }
  rs.flat.push([t, dur - 0.01]);
  for (const k of Object.keys(rs)) anim += kf(`${id}${k}`, dur, shown(rs[k]), OP);
}
const gull = (x, y, d, cls) => `<g class="${cls}" style="animation-delay:${d}s">${Object.keys(GULL).map(k => `<g class="${cls}${k}">${bitmap(GULL[k], x * U, y * U, U / 2 * 1.5, C.ink2)}</g>`).join('')}</g>`;
gullWings('gl1', 3.1, 3); gullWings('gl2', 2.3, 2, 0.1);
const gulls = gull(128, 20, 0, 'gl1') + gull(138, 25, -15, 'gl2');

// ---------- pier ----------
let pier = r(0, 72, W, 8, C.kraft) + r(0, 72, W, 1, C.kraftDark);
for (let x = 0; x < W; x += 9) pier += r(x, 73, 0.5, 7, C.kraftDark);
for (let x = 4; x < W; x += 18) pier += r(x, 76, 3, 0.5, C.kraftDark);
for (const x of [6, 60, 120]) pier += r(x, 68, 3, 4, C.kraftDark) + r(x - 0.5, 67, 4, 1, C.ink2); // bollards

// ---------- desk + monitor ----------
let desk = r(158, 62, 38, 2, C.kraftDark) + r(160, 64, 2, 8, C.kraftDark) + r(192, 64, 2, 8, C.kraftDark)
  + r(158, 62, 38, 0.5, C.ink2);
desk += r(171, 41, 24, 18, C.ink2) + r(172, 42, 22, 16, C.cloud) + r(173.5, 43.5, 19, 12, C.ink) + r(181, 59, 4, 3, C.ink2) + r(178, 61, 10, 1, C.ink2);
desk += r(160, 61, 9, 1, C.ink2); // keyboard
const code = [[175, 45, 8, C.clay], [177, 47, 11, C.cloud], [177, 49, 7, C.olive], [175, 51, 12, C.cloud], [177, 53, 6, C.clayLight]];
desk += `<g class="code">${code.map(([x, y, w, f], i) => `<rect class="ln" style="animation-delay:${i * 0.9}s" x="${x * U}" y="${y * U}" width="${w * U}" height="${U}" fill="${f}"/>`).join('')}</g>`;
desk += `<rect class="cur" x="${184 * U}" y="${53 * U}" width="${U}" height="${U}" fill="${C.ivory}"/>`;
desk += r(176, 57, 2, 0.5, C.clay) + r(188, 57, 1, 0.5, C.olive); // power led

// ---------- Mert behind the desk, Claw'd on the monitor ----------
const SP = 5; // sprite pixel
const mx = 145 * U, my = 62 * U - mertDesk.length * SP + 2;
const split = mertDesk.length - DESK_ARM_ROWS;
let chair = r(144, 44, 3, 18, C.ink2) + r(143, 43, 5, 1.5, C.ink2);
// Timeline (one 23 s loop): two sips at uneven spacing, typing in bursts around them.
const LOOP = 23;
const sipsS = [[5.2, 7.4], [15.6, 18.9]];                       // seconds the mug is off the desk
const ph = sipPhases(sipsS.map(([a, b]) => [a / LOOP * 100, b / LOOP * 100]), 0.32 / LOOP * 100);
const sec = rs => rs.map(([a, b]) => [+(a * LOOP / 100).toFixed(3), +(b * LOOP / 100).toFixed(3)]);
anim += kf('sipMid', LOOP, shown(sec(ph.mid)), OP) + kf('sipUp', LOOP, shown(sec(ph.up)), OP) + kf('mugDesk', LOOP, hidden(sec(ph.down)), OP);
anim += kf('armR', LOOP, typing(11, LOOP, -U / 2, sipsS.map(([a, b]) => [a - 0.3, b + 0.2])), TY);
// slow breath: head and torso sink one sprite pixel; the typing forearm stays on the keys
anim += kf('breath', 4.4, [[0, 0], [1.9, SP], [3.6, 0]], TY);
let mert = `<g class="breath">${sprite(mertDesk.slice(0, split), mx, my, SP)}`
  + `<g class="blink">${sprite(MERT_BLINK, mx, my, SP)}</g>`
  + `<g class="sipMid">${sprite(MERT_SIP_MID, mx, my, SP)}</g><g class="sipUp">${sprite(MERT_SIP, mx, my, SP)}</g></g>`;
mert += `<g class="armR">${sprite(mertDesk.slice(split), mx, my + split * SP, SP)}</g>`;
// coffee: the mug sits on the desk; now and then Mert lifts it for a sip
const mug = `<g class="mugDesk">${r(149, 59, 3, 3, '#FFFFFF') + r(149, 60, 3, 0.8, C.clay) + r(148.5, 58.5, 4, 0.5, C.ink) + r(148.5, 58.5, 0.5, 3.5, C.ink) + r(151.5, 58.5, 0.5, 3.5, C.ink) + r(152, 59.5, 1, 1.5, C.ink)}</g>`;
// desk front panel hides the lower body
const front = r(144, 62, 52, 10, C.kraft) + r(144, 62, 52, 1, C.kraftDark) + r(146, 64, 22, 6, C.kraftDark) + r(147, 65, 20, 4, C.kraft) + r(156, 66.5, 2, 1, C.ink2);
const shadow = r(144, 72, 52, 0.5, C.kraftDark);
// Claw'd typing on a small laptop on top of the monitor: legs and laptop still, body breathes, arm types
const bx = 174 * U, by = 35 * U;
const crabRows = ['.KKKKKKKKK', '.KKKKKKXKK', 'KKKKKKKKKK', '.kkkkkkkkk'];
const laptop = bitmap(['...............Ll.', '...............Ll.', '...............Ll.', '...........LLLLLL.'], bx, by + U, U, FILL);
const crabLegs = bitmap(['.K.K...K.K', '.K.K...K.K'], bx, by + 4 * U, U, FILL);
anim += kf('cBody', 6.1, [[0, 0], [2.3, U], [4.4, 0]], TY);
anim += kf('armL', 9.7, typing(23, 9.7, -U / 2), TY);
const buddy = crabLegs + laptop + `<g class="cBody">${bitmap(crabRows, bx, by, U, FILL)}<g class="armL">${bitmap(['..........KK'], bx, by + 3 * U, U, FILL)}</g></g>`;

// ---------- text ----------
const name = ptext('Mert Ağralı', 48, 64, 8, C.ink);
const t1 = ptext('.NET backend developer', 50, 146, 4, C.ink2);
const t2 = ptext('& LLM engineer', 50, 184, 4, C.clay);
const t3 = ptext('builds AI products people actually use', 50, 226, 2, C.ink2);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * U}" height="${H * U}" viewBox="0 0 ${W * U} ${H * U}" shape-rendering="crispEdges" role="img" aria-label="Mert Ağralı — .NET backend developer and LLM engineer. Pixel art of Mert coding at a desk on an Istanbul pier, with Claw'd on a laptop on top of the monitor.">
  <style>
    .ferry { animation: ferry 60s steps(448) infinite; }
    @keyframes ferry { from { transform: translateX(${(W - 30) * U}px); } to { transform: translateX(-${54 * U}px); } }
    .gl1 { animation: gull 34s linear infinite both; }
    .gl2 { animation: gull 41s linear infinite both; }
    @keyframes gull { from { transform: translate(${80 * U}px,0); } 50% { transform: translate(-${30 * U}px, -${4 * U}px); } to { transform: translate(-${145 * U}px, 0); } }
    @keyframes flap { 0% { opacity: 1; } 50% { opacity: 0; } }
    .ln { animation: line 5.4s steps(6) infinite both; transform-box: fill-box; transform-origin: left; }
    @keyframes line { 0% { transform: scaleX(0); } 15%, 85% { transform: scaleX(1); } 100% { transform: scaleX(1); } }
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
  ${desk}
  ${chair}
  ${mert}
  ${front}
  ${mug}
  ${shadow}
  ${buddy}
  ${name.svg}
  ${t1.svg}
  ${t2.svg}
  ${t3.svg}
</svg>
`;
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, svg);
console.log(`wrote ${OUT} (${(svg.length / 1024).toFixed(1)} KB)`);
