// Builds assets/projects.svg: the agent office, one 56 s loop shaped like a delivery pipeline.
//   1 Mert gives a task → 2 Fable assigns it (Sonnet puts the card on the board) →
//   3 Opus writes the code (Haiku fetches docs from the cabinet) → 4 Tester writes and runs tests →
//   5 Mythos runs a security scan → 6 Mert reviews: LGTM → 7 the PR is merged →
//   8 CI/CD builds, tests and deploys → 9 it goes live; Sonnet moves the card to Done.
// A strip along the bottom lights up the step that is happening.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, bitmap, ptext, pwidth } from './pixel.mjs';
import {
  FILL, MERT_WALK_ROWS, MERT_SIP, MERT_SIP_SLEEVE, MERT_MUG_DOWN,
  crabMini, crabBig, sprite, spinner, SPINNER_CSS,
  cycle, MERT_WALK4, mertWalker, MERT_BLINK, BLINK_CSS, MERT_SIP_MID, sipPhases, crabMiniStep,
} from './sprites.mjs';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'projects.svg');
const W = 1200, H = 560, T = 56;
// times are written in seconds of the loop; pc() turns them into keyframe percentages
const pc = s => +(s / T * 100).toFixed(3);
const on = (...secs) => show(secs.map(([a, b]) => [pc(a), pc(b)]));
const R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
const GREEN = '#1A7F37', RED = '#CF222E', GOLD = '#F2C94C', MERGED = '#8250DF', LIT = '#3FB950';
const ROLE = { you: C.clay, fable: C.clay, sonnet: C.sky, opus: C.ink2, haiku: C.olive, tester: C.kraftDark, mythos: C.fig };

// ---------- animation helpers: each element gets its own keyframes ----------
let css = '';
let kid = 0;
function show(ranges, dur = T, delay = 0) {
  const name = `k${kid++}`;
  let k = '0% { opacity: 0; }';
  for (const [a, b] of ranges) k += ` ${a}% { opacity: 1; } ${b}% { opacity: 0; }`;
  css += `@keyframes ${name} { ${k} 100% { opacity: 0; } }\n.${name} { animation: ${name} ${dur}s steps(1) ${delay}s infinite both; }\n`;
  return name;
}
function hide(ranges, dur = T) {
  const name = `k${kid++}`;
  let k = '0% { opacity: 1; }';
  for (const [a, b] of ranges) k += ` ${a}% { opacity: 0; } ${b}% { opacity: 1; }`;
  css += `@keyframes ${name} { ${k} 100% { opacity: 1; } }\n.${name} { animation: ${name} ${dur}s steps(1) infinite both; }\n`;
  return name;
}
// Hand-timed keyframes inside a private loop of `dur` seconds: keys are [second, declarations].
// steps(1) holds every pose until the next key, like frames of a pixel GIF.
const fmt = n => +n.toFixed(3);
function cyc(dur, keys, delay = 0, extra = '') {
  const name = `k${kid++}`;
  css += `@keyframes ${name} { ${keys.map(([s, d]) => `${fmt(s / dur * 100)}% { ${d} }`).join(' ')} }\n`
    + `.${name} { ${extra}animation: ${name} ${dur}s steps(1) ${fmt(delay)}s infinite both; }\n`;
  return name;
}
const ty = y => `transform: translateY(${y}px);`;
// show only while time (seconds of the story) is inside the windows
const onW = wins => on(...[...wins].sort((a, b) => a[0] - b[0]));
const offW = wins => hide([...wins].sort((a, b) => a[0] - b[0]).map(([a, b]) => [pc(a), pc(b)]));

// Easing. walkEase(r): accelerate over the first r of the move, cruise, slow down over the last r
// (a trapezoid velocity), so a walk cycle running at a fixed rate does not slide its feet.
const EASE = {
  lin: u => u,
  io: u => u * u * (3 - 2 * u),
  back: u => { const s = 1.7, v = u - 1; return 1 + (s + 1) * v ** 3 + s * v ** 2; },
};
const walkEase = r => u => {
  const v = 1 / (1 - r);
  if (u < r) return v * u * u / (2 * r);
  if (u > 1 - r) return 1 - v * (1 - u) ** 2 / (2 * r);
  return v * (u - r / 2);
};
// A path over the story: keys are [second, x, y, ease, ctrl]. Each move is sampled at 30 fps,
// snapped to whole sprite pixels and emitted as steps(1) keyframes (only when the pixel changes).
// With ctrl the move follows a quadratic curve through that control point (a jump arc: with the
// linear ease it is a true gravity parabola).
const FPS = 30;
function track(keys, snap = 1) {
  // snap on a grid anchored at the start for the first half of a move and at the end for the second,
  // so a move never overshoots its target by a stray pixel
  const sn = (v, from, to, u) => { const o = u < 0.5 ? from : to; return o + Math.round((v - o) / snap) * snap; };
  const out = [];
  const put = (t, x, y) => {
    const v = `translate(${x}px, ${y}px)`, p = fmt(t / T * 100);
    if (out.length && out[out.length - 1][1] === v) return;
    if (out.length && out[out.length - 1][0] >= p) out.pop();
    out.push([p, v]);
  };
  put(0, keys[0][1], keys[0][2]);
  for (let i = 1; i < keys.length; i++) {
    const [t0, x0, y0] = keys[i - 1], [t1, x1, y1, ease = 'io', ctrl] = keys[i];
    if (x0 === x1 && y0 === y1 && !ctrl) continue;
    const e = typeof ease === 'function' ? ease : EASE[ease];
    const n = Math.max(1, Math.round((t1 - t0) * FPS));
    for (let k = 1; k <= n; k++) {
      const u = e(k / n);
      let x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
      if (ctrl) { const a = (1 - u) ** 2, b = 2 * u * (1 - u), c = u * u; x = a * x0 + b * ctrl[0] + c * x1; y = a * y0 + b * ctrl[1] + c * y1; }
      put(t0 + (t1 - t0) * (k - 1) / n, k === n ? x1 : sn(x, x0, x1, k / n), k === n ? y1 : sn(y, y0, y1, k / n));
    }
  }
  const name = `k${kid++}`;
  css += `@keyframes ${name} { ${out.map(([p, v]) => `${p}% { transform: ${v}; }`).join(' ')} 100% { transform: ${out[out.length - 1][1]}; } }\n`
    + `.${name} { animation: ${name} ${T}s steps(1) infinite both; }\n`;
  return name;
}
// Bubbles and badges pop in (80% → 110% → 100%) from their tail and shrink out quickly.
// (ox, oy) is the tail position relative to the group's bounding box.
function popCls([a, b], ox, oy) {
  const name = `k${kid++}`, f = s => fmt(s / T * 100), st = (o, s) => `opacity: ${o}; transform: scale(${s});`;
  css += `@keyframes ${name} { 0% { ${st(0, 1)} } ${f(a)}% { ${st(1, 0.8)} } ${f(a + 0.07)}% { ${st(1, 1.1)} } ${f(a + 0.14)}% { ${st(1, 1)} } `
    + `${f(b - 0.08)}% { ${st(1, 0.88)} } ${f(b)}% { ${st(0, 1)} } 100% { ${st(0, 1)} } }\n`
    + `.${name} { transform-box: fill-box; transform-origin: ${ox}px ${oy}px; animation: ${name} ${T}s steps(1) infinite both; }\n`;
  return name;
}
const popG = (range, ox, oy, inner) => `<g class="${popCls(range, ox, oy)}">${inner}</g>`;

// tiny seeded random, so the idle rhythms are irregular but stable between builds
const rng = seed => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
// typing: bursts of 2..6 key taps at uneven speed, then a pause (sometimes a long one)
function typingKeys(seed, dur, lift) {
  const r = rng(seed), keys = [[0, ty(0)]];
  let t = 0.15 + r() * 0.3;
  while (t < dur - 0.5) {
    const n = 2 + Math.floor(r() * 5);
    for (let i = 0; i < n && t < dur - 0.3; i++) {
      const up = 0.06 + r() * 0.05, down = 0.05 + r() * 0.08;
      keys.push([t, ty(-lift)], [t + up, ty(0)]);
      t += up + down;
    }
    t += r() < 0.3 ? 0.9 + r() * 0.9 : 0.25 + r() * 0.45;
  }
  return keys;
}
// breathing: sink one sprite pixel, hold, come back up
const breathKeys = (dur, dy) => [[0, ty(0)], [dur * 0.5, ty(dy)], [dur * 0.84, ty(0)]];

// ---------- Claw'd parts: body (rows above the legs) can sink onto the legs ----------
const noEyes = rows => rows.map(r => r.replace(/X/g, 'K'));
const eyeRow = (cols, w) => [...Array(w)].map((_, i) => (cols.includes(i) ? 'X' : '.')).join('');
const eyes = (cols, x, y, p, row = 1) => bitmap([...Array(row).fill(''), eyeRow(cols, 16)], x, y, p, FILL);
// crouched pose: body one pixel lower, the top leg row hidden under it
const crouchOf = (rows, legRow) => ['', ...rows.slice(0, legRow), ...rows.slice(legRow + 1)];
// a small walking Claw'd: legs step only while it moves (`walk` windows), the body breathes when idle,
// and in `crouch` windows it squats (anticipation before a jump, squash on landing)
function miniCrab(x, y, p, { walk = [], crouch = [], breath, stepDur = 0.24 }) {
  const st = cycle(`cw${kid++}`, [crabMini, crabMiniStep].map(f => bitmap(f, x, y, p, FILL)), stepDur);
  css += st.css;
  const body = bitmap(crabMini.slice(0, 4), x, y, p, FILL), legs = bitmap(crabMini.slice(4), x, y + 4 * p, p, FILL);
  const bCls = breath ? cyc(breath[0], breathKeys(breath[0], p), breath[1]) : '';
  let o = `<g class="${offW([...walk, ...crouch])}">${legs}<g class="${bCls}">${body}</g></g>`;
  if (walk.length) o += `<g class="${onW(walk)}">${st.svg}</g>`;
  if (crouch.length) o += `<g class="${onW(crouch)}">${bitmap(crouchOf(crabMini, 4), x, y, p, FILL)}</g>`;
  return o;
}

// ---------- bubbles, tags, commit cards ----------
function bubbleBox(x, y, w, inner, tailX = 24) {
  return R(x, y, w, 30, C.ink) + R(x + 3, y + 3, w - 6, 24, C.ivory) + R(x + tailX, y + 30, 6, 6, C.ink) + inner;
}
const sayW = txt => pwidth(txt, 2) + 22;
const say = (x, y, txt, col = C.ink, tailX) => bubbleBox(x, y, sayW(txt), ptext(txt, x + 11, y + 8, 2, col).svg, tailX);
const thinkW = txt => pwidth(txt, 2) + 42;
const think = (x, y, txt = 'Thinking', tailX) => bubbleBox(x, y, thinkW(txt), spinner(x + 10, y + 8, 2, C.clay) + ptext(txt, x + 30, y + 8, 2, C.slate).svg, tailX);
// popping versions: shown during range [a, b] seconds, scaling from the tail
const sayP = (range, x, y, txt, col = C.ink, tailX = 24) => popG(range, tailX + 3, 36, say(x, y, txt, col, tailX));
const thinkP = (range, x, y, txt = 'Thinking', tailX = 24) => popG(range, tailX + 3, 36, think(x, y, txt, tailX));
function tag(cx, y, txt, bg, fg = C.ivory) {
  const w = pwidth(txt, 2) + 12;
  return R(cx - w / 2, y, w, 20, bg) + ptext(txt, cx - w / 2 + 6, y + 3, 2, fg).svg;
}
function commitCard(cx, y, add, del) {
  const l2 = `+${add}`, l3 = `-${del}`;
  const w = Math.max(pwidth('✓ Committed', 2), pwidth(`${l2} ${l3}`, 2)) + 24, x = cx - w / 2;
  let o = R(x, y, w, 52, C.ink) + R(x + 3, y + 3, w - 6, 46, C.ivory) + R(cx - 3, y + 52, 6, 6, C.ink);
  o += ptext('✓', x + 12, y + 9, 2, GREEN).svg + ptext('Committed', x + 12 + pwidth('✓ ', 2), y + 9, 2, C.ink).svg;
  o += ptext(l2, x + 12, y + 29, 2, GREEN).svg + ptext(l3, x + 12 + pwidth(l2 + ' ', 2), y + 29, 2, RED).svg;
  return { svg: o, w };
}

// ---------- room ----------
const WALL = 250, FLOOR_END = 478;
let room = R(0, 0, W, H, C.paper) + R(0, 206, W, WALL - 206, C.manilla) + R(0, 204, W, 2, C.cloud) + R(0, WALL - 5, W, 5, C.ink2);
room += R(0, WALL, W, FLOOR_END - WALL, '#C49A74');
for (let y = WALL + 26; y < FLOOR_END; y += 26) room += R(0, y, W, 2, C.kraft);
for (let i = 0; i < 48; i++) { const y = WALL + Math.floor(i / 6) * 26; if (y + 26 <= FLOOR_END) room += R((i * 157) % W, y + 2, 2, 24, C.kraft); }

room += ptext('Projects', 30, 30, 7, C.ink).svg;
room += ptext('How a task travels through my agents.', 32, 98, 2, C.ink2).svg;
room += ptext('Follow the strip at the bottom.', 32, 120, 2, C.slate).svg;

// ---------- wall screens: pull request → CI/CD → live ----------
const SCR_Y = 22, SCR_H = 132;
const screenBox = (x, w) => R(x - 6, SCR_Y - 6, w + 12, SCR_H + 12, C.ink2) + R(x, SCR_Y, w, SCR_H, C.ink);
const GAP = 24, wallArrow = x => ptext('→', x + (GAP - pwidth('→', 2)) / 2, SCR_Y + 58, 2, C.slate).svg;
let wall = '';
const MERGE_ICON = ['##....', '##....', '.##...', '.#.#..', '.#..##', '.#..##', '##....', '##....'];
const tOpen = 30, tTests = 34.5, tSecure = 39.5, tReview = 42.5, tMerge = 45.5, tCI = 48.5, tLive = 52;

// pull request screen
const prX = 488, prW = 136;
wall += screenBox(prX, prW);
wall += `<g class="${hide([[pc(tOpen), 100]])}">${ptext('No PR', prX + 10, SCR_Y + 10, 2, C.ink2).svg}</g>`;
{
  let pr = ptext('PR #42', prX + 10, SCR_Y + 10, 2, C.ivory).svg + ptext('Dark mode', prX + 10, SCR_Y + 29, 2, C.cloud).svg;
  [['Tests', tTests], ['Secure', tSecure], ['Review', tReview]].forEach(([label, t], k) => {
    const y = SCR_Y + 52 + k * 19;
    pr += `<g class="${hide([[pc(t), 100]])}">${ptext('· ' + label, prX + 10, y, 2, C.slate).svg}</g>`;
    pr += `<g class="${on([t, T])}">${ptext('✓ ' + label, prX + 10, y, 2, LIT).svg}</g>`;
  });
  const pill = (txt, bg, icon) => {
    const iw = icon ? 18 : 0, w = pwidth(txt, 2) + 14 + iw, x = prX + 10, y = SCR_Y + 109;
    return R(x, y, w, 18, bg) + (icon ? bitmap(MERGE_ICON, x + 6, y + 1, 2, C.ivory) : '') + ptext(txt, x + 7 + iw, y + 2, 2, C.ivory).svg;
  };
  pr += `<g class="${hide([[pc(tMerge), 100]])}">${pill('Open', GREEN)}</g>`;
  pr += `<g class="${on([tMerge, T])}">${R(prX, SCR_Y, prW, 4, MERGED)}${pill('Merged', MERGED, true)}</g>`;
  wall += `<g class="${on([tOpen, T])}">${pr}</g>`;
}
// a merge badge pops out under the PR screen while the merge step is on
{
  const w = pwidth('Merged', 2) + 38, x = prX + (prW - w) / 2, y = SCR_Y + SCR_H + 14;
  wall += popG([tMerge, tCI], w / 2, 0, `${R(x, y, w, 26, MERGED)}${R(x + w / 2 - 3, y - 8, 6, 8, MERGED)}`
    + `${bitmap(MERGE_ICON, x + 8, y + 5, 2, C.ivory)}${ptext('Merged', x + 26, y + 6, 2, C.ivory).svg}`);
}
wall += wallArrow(prX + prW);

// CI/CD screen: build ▸ test ▸ deploy, each runs (gold) then passes (green)
const ciX = prX + prW + GAP, ciW = 116;
wall += screenBox(ciX, ciW) + ptext('CI/CD', ciX + 10, SCR_Y + 10, 2, C.cloud).svg;
['Build', 'Test', 'Deploy'].forEach((label, k) => {
  const y = SCR_Y + 38 + k * 30, a = tCI + k * 1.15, b = a + 1.15;
  if (k) wall += R(ciX + 16, y - 16, 2, 16, C.ink2);
  wall += R(ciX + 10, y, 14, 14, C.ink2) + ptext(label, ciX + 32, y + 1, 2, C.slate).svg;
  wall += `<g class="${on([a, b])}">${R(ciX + 10, y, 14, 14, GOLD)}</g>`;
  wall += `<g class="${on([b, T])}">${R(ciX + 10, y, 14, 14, LIT)}${R(ciX + 13, y + 3, 8, 8, GREEN)}${ptext(label, ciX + 32, y + 1, 2, C.ivory).svg}</g>`;
});
wall += wallArrow(ciX + ciW);

// live screen: globe + LIVE sign
const lvX = ciX + ciW + GAP, lvW = 82;
const GLOBE = ['..#####..', '.#ggg###.', '#gggg####', '#ggg#####', '##gg##gg#', '###g##gg#', '####ggg##', '.####gg#.', '..#####..'];
wall += screenBox(lvX, lvW);
wall += bitmap(GLOBE, lvX + 23, SCR_Y + 14, 4, { '#': C.ink2, g: C.slate });
wall += ptext('LIVE', lvX + 18, SCR_Y + 66, 2, C.ink2).svg + ptext('prod', lvX + 18, SCR_Y + 100, 2, C.slate).svg;
wall += `<g class="${on([tLive, T])}">${bitmap(GLOBE, lvX + 23, SCR_Y + 14, 4, { '#': C.sky, g: C.olive })}`
  + `${R(lvX + 11, SCR_Y + 61, 60, 24, GREEN)}${ptext('LIVE', lvX + 18, SCR_Y + 66, 2, C.ivory).svg}`
  + `<g class="live">${R(lvX + 8, SCR_Y + 8, 6, 6, LIT)}</g></g>`;

// ---------- kanban board ----------
const bx = 890, by = 22, colW = 96, bw = colW * 3, bh = 176;
room += R(bx - 6, by - 6, bw + 12, bh + 12, C.ink2) + R(bx, by, bw, bh, C.ivory);
['Todo', 'Doing', 'Done'].forEach((c, i) => {
  room += ptext(c, bx + 10 + i * colW, by + 10, 2, C.slate).svg;
  if (i) room += R(bx + i * colW, by + 8, 2, bh - 16, C.cloud);
});
const card = (col, row, f) => {
  const x = bx + 10 + col * colW, y = by + 36 + row * 34;
  return R(x, y, 76, 26, f) + R(x + 6, y + 7, 44, 3, 'rgba(20,20,19,.35)') + R(x + 6, y + 15, 30, 3, 'rgba(20,20,19,.25)');
};
room += card(0, 0, C.clayLight) + card(0, 1, GOLD) + card(1, 1, C.skyLight) + card(2, 0, '#C5D3A9') + card(2, 1, '#C5D3A9');
room += R(bx + 30, by + bh, 220, 6, C.ink2);

// ---------- file cabinet on the floor (Haiku's source) ----------
const cab = { x: 14, top: 330, w: 68, bottom: 470 };
room += R(cab.x - 4, cab.top - 4, cab.w + 8, cab.bottom - cab.top + 4, C.ink2) + R(cab.x, cab.top, cab.w, cab.bottom - cab.top, C.stone);
const drawerY = d => cab.top + 8 + d * 44;
for (let d = 0; d < 3; d++) {
  const dy = drawerY(d);
  room += R(cab.x + 5, dy, cab.w - 10, 38, C.cloud) + R(cab.x + 26, dy + 16, 16, 4, C.ink2) + R(cab.x + 28, dy + 6, 12, 4, C.ivory);
}

// ---------- desks ----------
const CP = 8, DESK_TOP = 336;
const deskX = s => s + 4;
function desk(s, i, screen) {
  const dx = deskX(s);
  let o = R(s - 78, 384, 52, 6, C.ink2) + R(s - 56, 390, 8, 34, C.ink2) + R(s - 72, 422, 40, 4, C.ink2);
  o += R(dx, DESK_TOP, 110, 8, C.kraftDark) + R(dx + 6, DESK_TOP + 8, 8, 80, C.kraftDark) + R(dx + 96, DESK_TOP + 8, 8, 80, C.kraftDark);
  o += R(dx + 30, DESK_TOP - 66, 72, 56, C.ink2) + R(dx + 34, DESK_TOP - 62, 64, 48, C.ink) + R(dx + 60, DESK_TOP - 10, 12, 10, C.ink2);
  o += screen(dx + 34, DESK_TOP - 62);
  o += R(dx + 8, DESK_TOP - 4, 40, 4, C.ink2);
  const cx = dx - 11 * CP + 4, cy = 384 - 6 * CP + 6;
  return o + seatedCrab(cx, cy, i);
}
// A seated Claw'd: legs stay on the chair, the body breathes (sinks a pixel now and then),
// the arm types in irregular bursts and the eyes mostly watch the screen, glancing away and
// blinking once in a while. Every agent gets its own tempo so they never move in unison.
const SEAT = [
  { breath: 3.4, bDelay: -0.3, type: 5.3, seed: 11, look: 9.1, lDelay: -2.0 },
  { breath: 3.9, bDelay: -1.9, type: 6.1, seed: 29, look: 11.3, lDelay: -6.5 },
  { breath: 3.1, bDelay: -1.1, type: 4.7, seed: 53, look: 7.9, lDelay: -4.2 },
];
function seatedCrab(cx, cy, i) {
  const P = CP, s = SEAT[i], L = s.look;
  const breath = cyc(s.breath, breathKeys(s.breath, P), s.bDelay);
  const typing = cyc(s.type, typingKeys(s.seed, s.type, 4));
  // eyes: toward the screen (right) by default; glance to the room, blink
  const op = v => `opacity: ${v};`;
  const atScreen = cyc(L, [[0, op(1)], [L * 0.38, op(0)], [L * 0.4, op(1)], [L * 0.62, op(0)], [L * 0.8, op(1)]], s.lDelay);
  const away = cyc(L, [[0, op(0)], [L * 0.62, op(1)], [L * 0.8, op(0)]], s.lDelay);
  let o = bitmap(crabMini.slice(4), cx, cy + 4 * P, P, FILL);
  o += `<g class="${breath}">${bitmap(noEyes(crabMini.slice(0, 4)), cx, cy, P, FILL)}`
    + `<g class="${atScreen}">${eyes([4, 8], cx, cy, P)}</g><g class="${away}">${eyes([2, 6], cx, cy, P)}</g>`
    + `<g class="${typing}">${R(cx + 11 * P, cy + 2 * P, 2 * P, P, C.clay)}</g></g>`;
  return o;
}
const codeScreen = i => (x, y) => [[6, 0.55, C.clay], [14, 0.8, C.cloud], [22, 0.45, C.olive], [30, 0.7, C.cloud], [38, 0.35, C.clayLight]]
  .map(([dy, f, col], k) => `<rect class="ln" style="animation-delay:${(i * 0.7 + k * 0.5).toFixed(1)}s" x="${x + 6}" y="${y + dy}" width="${Math.round(52 * f)}" height="4" fill="${col}"/>`).join('');
const shieldScreen = (x, y) => bitmap(['.#####.', '#######', '###.###', '##...##', '###.###', '.#####.', '..###..', '...#...'], x + 18, y + 6, 4, C.olive)
  + `<g class="scan">${R(x + 4, y + 4, 56, 2, C.clay)}</g>`;
// test runner: rows appear while the tests are written, then every status box turns green
const tWrite = 31.5;
const testScreen = (x, y) => [0.7, 0.5, 0.8, 0.6].map((f, k) => {
  const ry = y + 6 + k * 10;
  return `<g class="${on([tWrite + 0.6 + k * 0.6, T])}">${R(x + 6, ry, 6, 6, C.slate)}${R(x + 16, ry + 1, Math.round(40 * f), 4, C.cloud)}</g>`
    + `<g class="${on([tTests, T])}">${R(x + 6, ry, 6, 6, LIT)}</g>`;
}).join('');

const opusS = 180, testerS = 446, mythosS = 660;
let back = '', bubbles = '', badges = '';
back += desk(opusS, 0, codeScreen(0)) + tag(deskX(opusS) + 55, DESK_TOP + 14, 'Opus', ROLE.opus);
back += desk(testerS, 1, testScreen) + tag(deskX(testerS) + 55, DESK_TOP + 14, 'Tester', ROLE.tester);
back += desk(mythosS, 2, shieldScreen) + tag(deskX(mythosS) + 55, DESK_TOP + 14, 'Mythos', ROLE.mythos);

// ---------- the story ----------
const mainX = deskX(opusS), mbx = mainX - 86, mby = 300;
// 3 Opus writes the code, asks Haiku for docs, commits
bubbles += thinkP([15, 17], mbx, mby);
bubbles += sayP([17, 19], mbx, mby, 'On it!');
bubbles += sayP([19, 21], mbx, mby, 'Haiku, docs!', C.clayDark);
// Haiku's choreography keeps its original beats (written for 50..85 % of a 40 s loop),
// mapped onto 21 s .. 30.8 s here.
const hs = p => 21 + (p - 50) * 0.28, hp = p => pc(hs(p));
bubbles += sayP([hs(72), hs(77)], mbx, mby, 'Thanks!');
{
  const cc = commitCard(mainX + 66, 208, '4,250', '500');
  badges += popG([28.8, 31.5], cc.w / 2, 58, cc.svg);
}
// 4 Tester
const tbx = deskX(testerS) + 30, tby = mby;
const tBub = (w, f) => { const x = tbx - w; return f(x, deskX(testerS) - 60 - x); };
bubbles += tBub(thinkW('Writing tests'), (x, t) => thinkP([tWrite, tTests], x, tby, 'Writing tests', t));
bubbles += tBub(sayW('12 passed ✓'), (x, t) => sayP([tTests, 37], x, tby, '12 passed ✓', GREEN, t));
// 5 Mythos
const myx = deskX(mythosS) - 86;
bubbles += thinkP([37, tSecure], myx, mby, 'Scanning');
bubbles += sayP([tSecure, 42], myx, mby, 'Secure ✓', GREEN);

// Fable (lead): stands left of the board, watches Mert bring the task, thinks, then hops as it
// assigns the work to Opus. Idle: the body breathes and the crown follows a beat later.
const FP = 5, fx = 786, fy = 262, fcx = fx + 37;
let fable = '';
{
  const crown = (dy = 0) => bitmap(['Y.Y.Y', 'YYYYY'], fcx - 12, fy - 10 + dy, 5, { Y: GOLD });
  const B = 3.6, bk = breathKeys(B, FP);
  const fBreath = cyc(B, bk, -0.8), fCrown = cyc(B, bk, -0.8 + 0.12);
  const lookR = [[2.4, 7]], lookL = [[9.42, 12.6]], crouch = [[8.84, 9.0], [9.3, 9.44]];
  const hop = track([[0, 0, 0], [9.0, 0, 0], [9.3, 0, 0, 'lin', [0, -32]], [T, 0, 0]], FP);
  const body = bitmap(noEyes(crabBig.slice(0, 6)), fx, fy, FP, FILL);
  const idle = bitmap(crabBig.slice(6), fx, fy + 6 * FP, FP, FILL)
    + `<g class="${fBreath}">${body}<g class="${offW([...lookR, ...lookL])}">${eyes([5, 11], fx, fy, FP)}</g>`
    + `<g class="${onW(lookR)}">${eyes([6, 12], fx, fy, FP)}</g><g class="${onW(lookL)}">${eyes([4, 10], fx, fy, FP)}</g></g>`
    + `<g class="${fCrown}">${crown()}</g>`;
  const squat = bitmap(crouchOf(crabBig, 6), fx, fy, FP, FILL) + crown(FP);
  fable += `<g class="${hop}"><g class="${offW(crouch)}">${idle}</g><g class="${onW(crouch)}">${squat}</g></g>`;
}
fable += tag(fcx, fy - 36, 'Fable', ROLE.fable);
const fBub = (inner, w) => { const x = Math.max(600, fcx - w / 2); return inner(x, fcx - 3 - x); };
fable += fBub((x, t) => thinkP([7, 9], x, fy - 76, 'Thinking', t), thinkW('Thinking'));
fable += fBub((x, t) => sayP([9, 12], x, fy - 76, 'Opus, build it!', C.clayDark, t), sayW('Opus, build it!'));

// Sonnet (board keeper): puts the card in Todo, carries it to Doing, and to Done once it is live.
// It starts the loop where the last one ended (Done) and strolls back to Todo.
const SNP = 6, sx0 = bx + colW / 2 - 33, sy = 270, scx = sx0 + 33;
const tDoing = 14, tDone = 52.5;
const sWalks = [[0.7, 2.7], [13.3, tDoing], [51.8, tDone]];
const sPath = track([
  [0, 2 * colW, 0], [0.7, 2 * colW, 0], [2.7, 0, 0, walkEase(0.2)],
  [13.3, 0, 0], [tDoing, colW, 0, walkEase(0.25)], [51.8, colW, 0], [tDone, 2 * colW, 0, walkEase(0.25)], [T, 2 * colW, 0],
], SNP);
function sBubble(txt, col, a, b, colour) {
  const w = sayW(txt), centre = scx + col * colW, x = Math.min(W - 8 - w, centre - w / 2);
  return sayP([a, b], x, sy - 72, txt, colour, centre - 3 - x);
}
let sonnet = `<g class="${sPath}">${miniCrab(sx0, sy, SNP, { walk: sWalks, breath: [3.3, -1.4], stepDur: 0.2 })}${tag(scx, sy - 30, 'Sonnet', ROLE.sonnet)}</g>`;
sonnet += sBubble('+ Todo', 0, 12, 13.3) + sBubble('→ Doing', 1, tDoing, 16.5) + sBubble('→ Done ✓', 2, tDone, 55.6, GREEN);
// the card pops onto Todo, then lifts, arcs across and settles (with a little overshoot) in each column
const cardPath = track([
  [0, 0, 0], [13.4, 0, 0], [tDoing, colW, -68, EASE.back, [colW * 0.35, -100]],
  [51.85, colW, -68], [tDone, 2 * colW, 0, EASE.back, [colW * 1.6, -96]], [T, 2 * colW, 0],
], 2);
const taskCard = popG([12, 55.6], 38, 13, `<g class="${cardPath}">${card(0, 2, C.clay)}</g>`);

// Haiku: appears by the cabinet, crouches and jumps on top (gravity arc, squash on landing), opens
// the top drawer, takes the papers, hops down, carries them to the Opus desk and walks back.
const HP = 5, hx = cab.x + cab.w + 10, hy = 440;           // spot on the floor next to the cabinet
const topDX = cab.x + 4 - hx, topDY = cab.top - 30 - hy;   // offset when standing on the cabinet
const reach = mainX + 20 - hx;
const hWalks = [[24.92, 27.1], [27.72, 29.9]];
const hCrouch = [[22.0, 22.14], [22.5, 22.62], [24.2, 24.34], [24.74, 24.86], [27.12, 27.28]];
const hWalk = track([
  [0, 0, 0], [22.14, 0, 0], [22.5, topDX, topDY, 'lin', [topDX * 0.3, topDY - 62]],
  [24.34, topDX, topDY], [24.74, 0, 0, 'lin', [topDX * 0.6, topDY - 46]],
  [24.92, 0, 0], [27.1, reach, 0, walkEase(0.2)], [27.72, reach, 0], [29.9, 0, 0, walkEase(0.2)], [T, 0, 0],
], HP);
const hShow = (...r) => show(r.map(([a, b]) => [hp(a), hp(b)]));
// arm reaching down from the crab on the cabinet to the top drawer handle (local coords)
const ax = cab.x + cab.w - 14 - topDX, ay = cab.top - 6 - topDY;
const arm = `<g class="${on([22.66, hs(61)])}">${R(ax, ay, 5, 30, C.clay)}${R(ax - 6, ay + 26, 11, 6, C.clayDark)}</g>`;
// the papers ride on its head and sink with it when it squats
const paperOnHead = `<g class="${hShow([58, 72])}"><g class="${cyc(T, [[0, ty(0)], ...hCrouch.flatMap(([a, b]) => [[a + 0.03, ty(HP)], [b + 0.03, ty(0)]])])}">`
  + `${R(hx + 12, hy - 12, 30, 12, C.ivory)}${R(hx + 12, hy - 12, 30, 2, C.cloud)}${R(hx + 16, hy - 6, 20, 2, C.stone)}</g></g>`;
let haiku = `<g class="${hShow([50, 53], [82, 85])}">${spinner(hx + 14, hy + 2, 4, C.clay)}</g>`;
haiku += `<g class="${hShow([53, 82])}"><g class="${hWalk}">${miniCrab(hx, hy, HP, { walk: hWalks, crouch: hCrouch, stepDur: 0.26 })}`
  + `${arm}${paperOnHead}${tag(hx + 27, hy - 38, 'Haiku', ROLE.haiku)}</g></g>`;
const d0 = drawerY(0);
haiku += `<g class="${hShow([56, 60])}">${R(cab.x + 5, d0, cab.w - 10, 38, C.ink)}${R(cab.x + 33, d0, cab.w - 10, 38, C.cloud)}${R(cab.x + 54, d0 + 16, 16, 4, C.ink2)}`
  + `<g class="${hShow([56, 58])}">${R(cab.x + 38, d0 - 8, 40, 10, C.ivory)}${R(cab.x + 42, d0 - 4, 26, 2, C.stone)}</g></g>`;
haiku += `<g class="${show([[hp(72), 99]])}">${R(mainX + 76, DESK_TOP - 7, 24, 7, C.ivory)}${R(mainX + 78, DESK_TOP - 9, 22, 2, C.manilla)}${R(mainX + 80, DESK_TOP - 4, 14, 2, C.stone)}</g>`;

// Mert: home by the board, walks to Fable, gives the task, walks back, sips coffee, reviews the PR
const MP = 3, mertY = 470 - MERT_WALK_ROWS * MP, home = 1110, stop = 880;
// Walk cycle: 4 frames in 0.8 s (70 cycles per loop, so the phase never jumps); the move speeds up,
// cruises at the stride speed (~2 steps of 12 sprite px per cycle) and slows down. He stands a beat
// before setting off, and turns around only after a short pause.
const WALK_DUR = 0.8, WALKS = [[0.2, 2.95], [7.2, 9.95]];
const mPath = track([[0, 0, 0], [0.2, 0, 0], [2.95, stop - home, 0, walkEase(0.11)], [7.2, stop - home, 0], [9.95, 0, 0, walkEase(0.11)], [T, 0, 0]], MP);
const FLIP = 'transform: matrix(-1, 0, 0, 1, 66, 0);', UNFLIP = 'transform: matrix(1, 0, 0, 1, 0, 0);';
const mFlip = cyc(T, [[0, FLIP], [7.0, UNFLIP], [10.4, FLIP]], 0, 'transform-origin: 0 0; ');
const blink = `<g class="blink">${sprite(MERT_BLINK, 0, 0, MP)}</g>`;
const mugDown = sprite(MERT_MUG_DOWN, 0, 0, MP);
const walker = mertWalker('mw', MP, WALK_DUR, mugDown + blink);
css += walker.css;
// standing: the passing frame, upper body rising a pixel as he breathes; the mug goes up through a
// middle pose instead of jumping to his mouth
const SIPS = [[17, 21], [32, 36], [48, 51.5]].map(([a, b]) => [pc(a), pc(b)]);
const sip = sipPhases(SIPS, pc(0.32));
const mug = `<g class="${hide(sip.down)}">${mugDown}</g>`
  + `<g class="${show(sip.mid)}">${sprite(MERT_SIP_SLEEVE, 0, 0, MP)}${sprite(MERT_SIP_MID, 0, 0, MP)}</g>`
  + `<g class="${show(sip.up)}">${sprite(MERT_SIP_SLEEVE, 0, 0, MP)}${sprite(MERT_SIP, 0, 0, MP)}</g>`;
const STAND = MERT_WALK4[1], SPLIT = MERT_WALK_ROWS - 9;
const upper = STAND.map((r, i) => (i < SPLIT ? r : ''));
const lower = STAND.map((r, i) => (i >= SPLIT ? r : i === SPLIT - 1 ? '......OPPPPPPPPO......' : ''));
const mBreath = cyc(3.8, [[0, ty(0)], [1.5, ty(-MP)], [3.2, ty(0)]], -0.6);
const standing = `${sprite(lower, 0, 0, MP)}<g class="${mBreath}">${sprite(upper, 0, 0, MP)}${mug}${blink}</g>`;
const mTask = sayP([3, 7], -110, -40, 'Add dark mode', C.ink, 140);
const mOk = sayP([tReview, tMerge], -40, -40, 'LGTM ✓', C.ink, 60);
const mert = `<g transform="translate(${home} ${mertY})"><g class="${mPath}"><g class="${mFlip}">`
  + `<g class="${offW(WALKS)}">${standing}</g><g class="${onW(WALKS)}">${walker.svg}</g></g>${mTask}${mOk}</g></g>`;

// ---------- process strip ----------
const steps = [
  ['You', 'task', C.clay, [0, 7]],
  ['Fable', 'assigns', C.clayDark, [7, 15]],
  ['Opus', 'codes', C.slate, [15, tWrite]],
  ['Tester', 'tests', ROLE.tester, [tWrite, 37]],
  ['Mythos', 'scans', ROLE.mythos, [37, 42]],
  ['Review', 'LGTM', C.clay, [42, tMerge]],
  ['Merge', 'PR', MERGED, [tMerge, tCI]],
  ['CI/CD', 'builds', C.sky, [tCI, tLive]],
  ['Live', 'prod', GREEN, [tLive, T]],
];
const SY = FLOOR_END + 10, SH = 62, arrowW = 24;
const chipW = ([n, v]) => Math.max(pwidth(n, 2), pwidth(v, 2)) + 40;
const totalW = steps.reduce((a, st) => a + chipW(st), 0) + arrowW * (steps.length - 1);
let strip = R(0, FLOOR_END, W, H - FLOOR_END, C.ink);
let sxp = Math.round((W - totalW) / 2);
steps.forEach((st, i) => {
  const [name, verb, colour, range] = st, w = chipW(st);
  strip += R(sxp, SY, w, SH, C.ink2);
  strip += `<g class="${on(range)}">${R(sxp, SY, w, SH, colour)}${R(sxp, SY + SH - 4, w, 4, C.ivory)}</g>`;
  strip += ptext(String(i + 1), sxp + 8, SY + 10, 2, C.stone).svg;
  strip += ptext(name, sxp + 26, SY + 10, 2, C.ivory).svg;
  strip += ptext(verb, sxp + 26, SY + 34, 2, C.cloud).svg;
  sxp += w;
  if (i < steps.length - 1) { strip += ptext('→', sxp + (arrowW - pwidth('→', 2)) / 2, SY + 22, 2, C.slate).svg; sxp += arrowW; }
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" role="img" aria-label="Projects: how a task travels through my agents, as a delivery pipeline. 1 I give a task: add dark mode. 2 Fable, the lead agent, assigns it to Opus while Sonnet puts the card on the kanban board. 3 Opus writes the code; Haiku climbs the file cabinet and brings it the docs; Opus commits +4,250 −500 and opens a pull request. 4 Tester writes and runs the tests: 12 passed. 5 Mythos runs a security scan: secure. 6 I review the pull request: LGTM. 7 The pull request is merged. 8 CI/CD builds, tests and deploys. 9 The change goes live in production and Sonnet moves the card to Done.">
  <style>
    .ln { animation: line 4.8s steps(6) infinite both; transform-box: fill-box; transform-origin: left; }
    @keyframes line { 0% { transform: scaleX(0); } 20%, 100% { transform: scaleX(1); } }
    .scan { animation: scan 2.4s steps(11) infinite; }
    @keyframes scan { from { transform: translateY(0); } to { transform: translateY(44px); } }
    .live { animation: live 1s steps(1) infinite; }
    @keyframes live { 0% { opacity: 1; } 50% { opacity: 0; } }
    ${BLINK_CSS}
    ${SPINNER_CSS}
    ${css}
  </style>
  ${room}
  ${wall}
  ${taskCard}
  ${back}
  ${haiku}
  ${fable}
  ${sonnet}
  ${badges}
  ${bubbles}
  ${mert}
  ${strip}
</svg>
`;
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, svg);
console.log(`wrote ${OUT} (${(svg.length / 1024).toFixed(1)} KB), strip ${Math.round(totalW)}px`);
