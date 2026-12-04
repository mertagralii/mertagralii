// Character sprites. Each is an array of rows; letters map to colours through FILL.
// Mert is drawn in a "hotel game" style: dark outline, dithered shading.
import { C, bitmap } from './pixel.mjs';

export const FILL = {
  O: '#1B1A1F',                         // outline
  H: '#2B211C', h: '#4A3A30',           // hair, hair highlight
  S: '#F2C49B', s: '#D9A07A',           // skin, skin shade
  W: '#FFFFFF', E: '#1B1A1F',           // eye white, pupil
  B: '#2E241E', M: '#7A3E30',           // beard, mouth
  T: '#26304F', t: '#1A2238',           // navy t-shirt, shade
  P: '#34343C', p: '#25252B',           // trousers
  K: C.clay, k: C.clayDark, X: C.ink,   // Claw'd
  L: C.ink2, l: C.clayLight,            // laptop body, screen glow
  c: '#FFFFFF', r: C.clay,              // coffee mug, mug band
};
// dithered tones: chequerboard of two colours
const DITHER = { d: ['B', 'S'], u: ['t', 'T'], q: ['p', 'P'], g: ['s', 'S'] };

// Render a sprite with per-pixel dithering. Runs of solid colour are merged.
export function sprite(rows, x, y, p, flip = false) {
  let out = '';
  const w = Math.max(...rows.map(r => r.length));
  rows.forEach((row, r) => {
    const cells = [...row.padEnd(w, '.')];
    if (flip) cells.reverse();
    let c = 0;
    const colourAt = i => {
      const ch = cells[i];
      if (ch === '.') return null;
      if (DITHER[ch]) return FILL[DITHER[ch][(i + r) % 2]];
      return FILL[ch];
    };
    while (c < w) {
      const col = colourAt(c);
      if (!col) { c++; continue; }
      let e = c + 1;
      while (e < w && colourAt(e) === col) e++;
      out += `<rect x="${x + c * p}" y="${y + r * p}" width="${(e - c) * p}" height="${p}" fill="${col}"/>`;
      c = e;
    }
  });
  return out;
}

// head (14 x 16): oval face, short full beard, thick brows, dark voluminous hair
const HEAD = [
  '...OOOOOOO....',
  '.OOHHHhHHHOO..',
  'OHHHHHHHHhHHO.',
  'OHHhHHHHHHHHHO',
  'OHHHHHHHHHHHHO',
  'OHHHSSSSSSSSHO',
  'OHHSSSSSSSSSSO',
  'OHSOOOSSSOOOSO',
  'OsSSWESSSSWESO',
  'OsSSSSSSSsSSSO',
  '.OSdSSSSsSSSdO',
  '.OSBBBMMMBBBO.',
  '.OBBBBBBBBBBO.',
  '..OBBBBBBBBO..',
  '...OOBBBBOO...',
  '.....OOOO.....',
];
const pad = (rows, n) => rows.map(r => '.'.repeat(n) + r);

// sitting behind a desk: head + torso, right forearm reaching the keyboard. The last
// DESK_ARM_ROWS rows hold the hand and are animated separately.
export const mertDesk = [
  ...pad(HEAD, 4),
  '.........OSSO',
  '......OOOTggTOOO',
  '...OOOTTTTTTTTTTOOO',
  '..OTTTTTTTTTTTTTTTTO',
  '.OTuTTTTTTTTTTTTTTTTO',
  '.OTTuTTTTTTTTTTTTTTTO',
  '.OTuTTTTTTTTTTTTTTTTTOOO',
  '.OTTuTTTTTTTTTTTTTTTTTTTO',
  '.OTuTTTTTTTTTTOOOOOOOOTTSO',
  '.OTTuTTTTTTTTTO.......OOSSSO',
  '.OTuTTTTTTTTTTO........OSSSO',
];
export const DESK_ARM_ROWS = 3;

// walking, full body, two leg frames (22 wide)
const BODY = [
  '.........OSSO.........',
  '......OOOTggTOOO......',
  '...OOOTTTTTTTTTTOOO...',
  '..OTTTTTTTTTTTTTTTTO..',
  '.OTuTOTTTTTTTTTTOTTTO.',
  '.OTTuOTTTTTTTTTTOTuTO.',
  '.OTuTOTTTTTTTTTTOTTTO.',
  '.OTTuOTTTTTTTTTTOTuTO.',
  '.OTuTOTTTTTTTTTTOTTTO.',
  '.OTTuOTTTTTTTTTTOTTTO.',
  '.OSSSOTTTTTTTTTTOSSSO.',
  '.OSSSOTTTTTTTTTTOSSSO.',
  '..OOO.OPPPPPPPPO.OOO..',
];
export const mertWalk = [
  [...pad(HEAD, 4), ...BODY,
    '......OPPPPPPPPO......',
    '......OPPPOOPPPO......',
    '.....OPPPO..OPPPO.....',
    '.....OPPqO..OPPPO.....',
    '....OPPqO....OPPPO....',
    '....OPPPO....OPPPO....',
    '....OPPPO.....OPPPO...',
    '....OPPPO.....OPPPO...',
    '...OOOOOO.....OOOOOO..'],
  [...pad(HEAD, 4), ...BODY,
    '......OPPPPPPPPO......',
    '......OPPPOOPPPO......',
    '......OPPqOOPPPO......',
    '......OPPqOOPPPO......',
    '......OPPPOOPPPO......',
    '......OPPPOOPPPO......',
    '......OPPPOOPPPO......',
    '......OPPPOOPPPO......',
    '.....OOOOOOOOOOOO.....'],
];
export const MERT_WALK_ROWS = mertWalk[0].length;

// ---- coffee: overlays drawn on top of mertDesk / mertWalk / mertSit at the same origin ----
const overlay = (rows) => { const out = []; for (const [r, str] of Object.entries(rows)) out[+r] = str; return Array.from(out, x => x || ''); };
// left forearm raised, mug at the mouth (also paints the hanging hand back to a sleeve end)
export const MERT_SIP = overlay({
  9: '.........OOOOO',
  10: '.........OcccO',
  11: '.........OrrrO',
  12: '.......OSOcccO',
  13: '......OSSOcccO',
  14: '.....OTSSOOOOO',
  15: '....OTTTO',
  16: '...OTTTO',
  17: '..OTTTO',
  18: '.OTTTO',
  19: '.OTTO',
  20: '.OTO',
});
// walking/sitting only: the sleeve end that hides the hanging hand while sipping
export const MERT_SIP_SLEEVE = overlay({ 26: '.OTTTO', 27: '..OOO' });
// mug hanging from the left hand
export const MERT_MUG_DOWN = overlay({ 28: '.OOOO', 29: '.OccO', 30: '.OrrO', 31: '.OOOO' });

// sitting on a ledge, legs over the front (24 wide); the ledge is at the bottom of row 30
export const mertSit = [
  ...pad(HEAD, 4), ...BODY.slice(0, 12),
  '..OOO.OPPPPPPPPPPPPPPPO.',
  '......OPPPPPPPPPPqPPPPO.',
  '......OOOOOOOOOOOOOPPPO.',
  '..................OPPPO.',
  '..................OPPPO.',
  '..................OPqPO.',
  '..................OPPPO.',
  '.................OOOOOO.',
  '.................OOOOOOO',
];
export const MERT_SIT_LEDGE = 31; // rows above the ledge line

// ---- Claude Code spinner: · ✢ ✶ ✻ ✽ cycling (7x7 frames) ----
const SPIN = [
  ['.......', '.......', '...#...', '..###..', '...#...', '.......', '.......'],
  ['...#...', '...#...', '.......', '##.#.##', '.......', '...#...', '...#...'],
  ['...#...', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '...#...'],
  ['#..#..#', '.#.#.#.', '..###..', '###.###', '..###..', '.#.#.#.', '#..#..#'],
];
// Frames play 0,1,2,3,2,1 — six slots of one sixth each.
export function spinner(x, y, p, color, delay = 0) {
  const order = [0, 1, 2, 3, 2, 1];
  return order.map((f, i) => `<g class="spf" style="animation-delay:${(delay - (6 - i) * 0.14).toFixed(2)}s">${bitmap(SPIN[f], x, y, p, color)}</g>`).join('');
}
export const SPINNER_CSS = `
  .spf { opacity: 0; animation: spf .84s steps(1) infinite; }
  @keyframes spf { 0% { opacity: 1; } 16.6% { opacity: 0; } }
`;

// --- Claw'd ---
export const crabBig = [ // 15 x 9, front view
  '..KKKKKKKKKKK..',
  '..KKKXKKKKKXK..',
  'KKKKKKKKKKKKKKK',
  'KKKKKKKKKKKKKKK',
  '..KKKKKKKKKKK..',
  '..kkkkkkkkkkk..',
  '..K.K.....K.K..',
  '..K.K.....K.K..',
  '..K.K.....K.K..',
];
export const crabMini = [ // 11 x 6
  '.KKKKKKKKK.',
  '.KKXKKKXKK.',
  'KKKKKKKKKKK',
  '.kkkkkkkkk.',
  '.K.K...K.K.',
  '.K.K...K.K.',
];

// Claw'd typing on a small laptop (side view), 18 x 7. Arm is a separate group so it can tap.
export function crabLaptop(x, y, p, cls = 'tap') {
  const body = [
    '.KKKKKKKKK........',
    '.KKKKKKXKK.....Ll.',
    'KKKKKKKKKK.....Ll.',
    '.kkkkkkkkk.....Ll.',
    '.K.K...K.K.LLLLLL.',
    '.K.K...K.K........',
  ];
  return bitmap(body, x, y, p, FILL) + `<g class="${cls}">${bitmap(['..........KK'], x, y + 3 * p, p, FILL)}</g>`;
}

// Claw'd holding a sparkler. Sparks come in two frames (.spA / .spB) that the page toggles.
export function crabSparkler(x, y, p) {
  let s = bitmap(crabBig, x, y + 6 * p, p, FILL);
  s += bitmap(['...L', '..L.', '.L..', 'L...'], x + 14 * p, y + 4 * p, p, FILL); // stick from the right claw
  const tipX = x + 18 * p, tipY = y + 3 * p;
  const A = [[0, -2], [2, -1], [3, 1], [-2, 0], [1, 2], [-1, -3], [4, -3]];
  const B = [[1, -3], [3, 0], [-1, 1], [2, 2], [-3, -1], [0, -1], [4, 1]];
  const spark = (pts, cls) => `<g class="${cls}">${pts.map(([dx, dy], i) => `<rect x="${tipX + dx * p}" y="${tipY + dy * p}" width="${p}" height="${p}" fill="${i % 2 ? '#F2C94C' : C.clayLight}"/>`).join('')}</g>`;
  return s + spark(A, 'spA') + spark(B, 'spB');
}

export const SPRITE_CSS = `
  .tap { animation: tap .3s steps(1) infinite; }
  @keyframes tap { 50% { transform: translateY(-3px); } }
  .spA { animation: tog .24s steps(1) infinite; } .spB { animation: tog .24s steps(1) infinite reverse; }
  @keyframes tog { 0% { opacity: 1; } 50% { opacity: 0; } }
`;

// ======================================================================
// Smooth-animation kit (shared by every banner)
// ======================================================================

// Frame-by-frame cycle: n groups, exactly one visible at a time, looping every `dur` seconds.
// Returns { svg, css }. `name` must be unique within one SVG.
export function cycle(name, frames, dur) {
  const n = frames.length;
  const svg = frames.map((f, k) => `<g class="${name}" style="animation-delay:${(k * dur / n - dur).toFixed(3)}s">${f}</g>`).join('');
  const css = `.${name} { opacity: 0; animation: ${name} ${dur}s steps(1) infinite; }
  @keyframes ${name} { 0% { opacity: 1; } ${(100 / n).toFixed(3)}% { opacity: 0; } }\n`;
  return { svg, css };
}

// Four-frame walk: contact, passing, contact (other leg forward), passing.
const LEGS_A = [
  '......OPPPPPPPPO......',
  '......OPPPOOPPPO......',
  '.....OPPPO..OPPPO.....',
  '.....OPPqO..OPPPO.....',
  '....OPPqO....OPPPO....',
  '....OPPPO....OPPPO....',
  '....OPPPO.....OPPPO...',
  '....OPPPO.....OPPPO...',
  '...OOOOOO.....OOOOOO..',
];
const LEGS_PASS = [
  '......OPPPPPPPPO......',
  '......OPPPOOPPPO......',
  '......OPPqOOPPPO......',
  '......OPPqOOPPPO......',
  '......OPPPOOPPPO......',
  '......OPPPOOPPPO......',
  '......OPPPOOPPPO......',
  '......OPPPOOPPPO......',
  '.....OOOOOOOOOOOO.....',
];
const mirrorRow = r => [...r].reverse().join('');
const LEGS_B = LEGS_A.map(mirrorRow).map(r => r.replace(/q/g, 'P').replace(/OPPP(O\.*)$/, 'OPqP$1'));
const LEGS_PASS_B = LEGS_PASS.map(r => r.replace(/q/g, 'P').replace(/OOPPPO/, 'OOPqPO'));
export const MERT_WALK4 = [LEGS_A, LEGS_PASS, LEGS_B, LEGS_PASS_B].map(l => [...pad(HEAD, 4), ...BODY, ...l]);

// Mert walking in place (wrap it in a translate). Body bobs up one sprite pixel on the passing frames.
// Put overlays (mug, blink) inside `wrap` so they bob with the body.
export function mertWalker(name, p, dur = 0.64, overlays = '') {
  const c = cycle(`${name}f`, MERT_WALK4.map(f => sprite(f, 0, 0, p)), dur);
  const css = c.css + `.${name}b { animation: ${name}b ${dur}s steps(1) infinite; }
  @keyframes ${name}b { 0% { transform: translateY(0); } 25% { transform: translateY(-${p}px); } 50% { transform: translateY(0); } 75% { transform: translateY(-${p}px); } }\n`;
  return { svg: `<g class="${name}b">${c.svg}${overlays}</g>`, css };
}

// Eyes closed (drawn over the open eyes). Same origin as every Mert sprite.
export const MERT_BLINK = overlay({ 8: '........OO....OO' });
// Natural blink: a single blink, a pause, sometimes a double blink. Use with class "blink".
export const BLINK_CSS = `
  .blink { opacity: 0; animation: blink 5.3s steps(1) infinite; }
  @keyframes blink { 0% { opacity: 0; } 46% { opacity: 1; } 48% { opacity: 0; } 92% { opacity: 1; } 94% { opacity: 0; } 95.5% { opacity: 1; } 97.5% { opacity: 0; } }
`;

// Mug half way between the hand and the mouth (forearm bent), for a smooth lift.
export const MERT_SIP_MID = overlay({
  16: '......OOOOO',
  17: '......OcccO',
  18: '....OSOrrrO',
  19: '...OSSOcccO',
  20: '..OTSSOOOOO',
  21: '.OTTO',
  22: '.OTO',
});
// For sip windows [[a, b], ...] in %, returns show-ranges for the three poses:
// down (mug at the hip / on the desk), mid (lifting, lowering), up (at the mouth).
export function sipPhases(windows, m = 1.5) {
  const mid = [], up = [];
  for (const [a, b] of windows) { mid.push([a, a + m], [b - m, b]); up.push([a + m, b - m]); }
  return { down: windows, mid, up };
}

// Claw'd mini, second walking frame (legs swapped)
export const crabMiniStep = [
  '.KKKKKKKKK.',
  '.KKXKKKXKK.',
  'KKKKKKKKKKK',
  '.kkkkkkkkk.',
  '..K.K.K.K..',
  '.K...K...K.',
];
