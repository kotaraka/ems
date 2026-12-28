// The manikin: one clean outline, front and back. Center line x = 210.
// It faces you, so its left is on your right.
const C = 210;
const f = (v) => Math.round(v * 10) / 10;

// Smooth closed curve through points (Catmull-Rom to Bezier).
function curve(pts, k = 1) {
  const n = pts.length;
  const at = (i) => pts[(i + n) % n];
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i += 1) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${f(p1[0] + ((p2[0] - p0[0]) * k) / 6)} ${f(p1[1] + ((p2[1] - p0[1]) * k) / 6)} ${f(p2[0] - ((p3[0] - p1[0]) * k) / 6)} ${f(p2[1] - ((p3[1] - p1[1]) * k) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d}Z`;
}
const R = (pts) => pts.map(([x, y]) => [C + x, y]);
const L = (pts) => pts.map(([x, y]) => [C - x, y]).reverse();
const both = (half, k = 1) => curve([...R(half), ...L(half)], k);

const HEAD = [[8, 22], [24, 29], [35, 46], [37, 66], [35, 88], [29, 107], [18, 121], [7, 127]];
const TORSO = [[20, 112], [21, 138], [27, 152], [48, 163], [74, 171], [88, 186], [86, 214], [80, 244], [75, 276], [68, 306], [65, 332], [69, 356], [76, 384], [81, 412], [83, 440], [60, 454], [20, 450]];
const LEG = [[80, 426], [84, 450], [83, 480], [77, 526], [67, 574], [61, 606], [62, 636], [66, 668], [63, 706], [54, 748], [46, 786], [44, 806], [50, 826], [55, 844], [47, 856], [32, 857], [22, 848], [22, 822], [22, 800], [19, 770], [13, 724], [10, 680], [14, 640], [14, 608], [10, 570], [6, 516], [4, 474], [5, 446], [40, 428]];
const ARM = [[72, 172], [91, 177], [106, 192], [112, 220], [114, 256], [119, 292], [129, 330], [138, 366], [144, 398], [150, 416], [158, 438], [160, 462], [155, 484], [147, 497], [139, 496], [133, 480], [129, 458], [127, 436], [126, 416], [118, 390], [107, 354], [98, 318], [91, 284], [86, 250], [82, 222], [74, 200]];
const THUMB = [[150, 420], [162, 428], [171, 444], [174, 458], [168, 462], [160, 452], [153, 440]];
const side = (pts, s) => curve(s === 'L' ? R(pts) : L(pts));

const PARTS = [side(LEG, 'R'), side(LEG, 'L'), side(THUMB, 'R'), side(THUMB, 'L'), side(ARM, 'R'), side(ARM, 'L'), both(TORSO), both(HEAD)];

// Regions, front. Each is one place you can work on.
const FRONT = {
  legR: side(LEG, 'R'),
  legL: side(LEG, 'L'),
  armR: side(ARM, 'R'),
  armL: side(ARM, 'L'),
  chest: both([[28, 158], [58, 168], [82, 180], [85, 214], [79, 246], [73, 290], [30, 297]], 0.5),
  belly: both([[30, 298], [72, 292], [66, 326], [71, 366], [30, 372]], 0.5),
  hips: both([[30, 374], [73, 369], [82, 402], [83, 440], [40, 456]], 0.5),
  neck: both([[18, 122], [21, 138], [28, 153], [12, 157]], 0.6),
  head: both(HEAD),
};
const BACK = {
  upperback: both([[24, 156], [58, 167], [84, 182], [85, 214], [79, 246], [73, 296], [30, 300]], 0.5),
  lowerback: both([[30, 303], [71, 299], [66, 330], [71, 364], [83, 410], [82, 440], [44, 456]], 0.5),
};

export const ZOOM = {
  all: [0, 0, 420, 880],
  head: [50, -10, 320, 330],
  neck: [50, 0, 320, 330],
  chest: [50, 90, 320, 330],
  belly: [50, 180, 320, 330],
  hips: [50, 260, 320, 330],
  armL: [130, 150, 320, 380],
  armR: [-30, 150, 320, 380],
  legL: [60, 440, 340, 440],
  legR: [20, 440, 340, 440],
  upperback: [30, 90, 360, 420],
  lowerback: [30, 130, 360, 420],
};
// Where a finding is pinned.
export const ANCHOR = {
  head: [210, 48], neck: [210, 142], chest: [176, 226], belly: [210, 338], hips: [210, 412],
  armL: [326, 330], armR: [94, 330], legL: [250, 580], legR: [170, 580], upperback: [210, 226], lowerback: [210, 380],
};

// Down the middle of each limb: distance from the center line, height, half the width.
const AXIS = {
  arm: [[91, 190, 14], [97, 220, 15], [100, 256, 14], [106, 292, 13], [115, 330, 14], [124, 366, 13.5], [132, 398, 11.5], [138, 416, 12], [142, 438, 15.5], [145, 462, 15], [145, 484, 11], [146, 497, 8], [148, 550, 8]],
  leg: [[44, 440, 39], [43, 480, 39], [42, 526, 35], [38, 574, 28], [37, 606, 23.5], [38, 636, 24], [38, 668, 27.5], [37, 706, 25.5], [35, 748, 18.5], [33, 786, 12.5], [33, 806, 11], [36, 826, 14], [38, 857, 16], [38, 900, 16]],
};
// The middle of a limb at a height, half its width there, and the direction across it.
export function limbAt(limb, side, y) {
  const ax = AXIS[limb];
  const s = side === 'L' ? 1 : -1;
  const v = Math.max(ax[0][1], Math.min(ax.at(-1)[1], y));
  const i = Math.max(1, ax.findIndex((p) => p[1] >= v));
  const [a, b] = [ax[i - 1], ax[i]];
  const k = (v - a[1]) / (b[1] - a[1]);
  const d = [s * (b[0] - a[0]), b[1] - a[1]];
  const len = Math.hypot(...d);
  return { x: C + s * (a[0] + (b[0] - a[0]) * k), y: v, w: a[2] + (b[2] - a[2]) * k, n: [(s * d[1]) / len, (-s * d[0]) / len] };
}

const DETAIL_FRONT = `
  <path d="M188 73h14M218 73h14"/><path d="M210 78v13q-3 4 -6 3"/><path d="M199 108h22"/>
  <path d="M150 172q32 -4 53 5M270 172q-32 -4 -53 5"/>
  <path d="M141 232q16 20 43 17q18 -2 26 -10q8 8 26 10q27 3 43 -17"/>
  <path d="M154 298q18 -17 56 -14q38 -3 56 14"/><path d="M210 336q-3 5 0 9q3 -4 0 -9Z"/>
  <path d="M160 378q22 26 50 58q28 -32 50 -58"/>
  <path d="M162 606q11 -8 23 0M163 633q10 8 21 0M258 606q-11 -8 -23 0M257 633q-10 8 -21 0"/>
  <path d="M70 492l1 -28M62 491l3 -30M55 482l4 -25M350 492l-1 -28M358 491l-3 -30M365 482l-4 -25"/>`;
const DETAIL_BACK = `
  <path d="M210 164V398"/><path d="M152 194q36 6 34 38q-8 30 -34 24M268 194q-36 6 -34 38q8 30 34 24"/>
  <path d="M154 338q28 14 42 44M266 338q-28 14 -42 44"/><path d="M146 446q34 18 62 -4M274 446q-34 18 -62 -4"/>
  <path d="M154 612q18 8 38 0M266 612q-18 8 -38 0"/>`;

// Every part is stroked first and filled on top, which leaves a single outline.
export function manikinSvg({ back = false } = {}) {
  const all = PARTS.map((d) => `<path d="${d}"/>`).join('');
  const regions = Object.entries(back ? BACK : FRONT)
    .map(([id, d]) => `<path class="region" data-region="${id}" d="${d}"/>`).join('');
  return `<g class="mk-line">${all}</g><g class="mk-fill">${all}</g>
    <g class="mk-detail">${back ? DETAIL_BACK : DETAIL_FRONT}</g>${regions}`;
}

// The same outline from the waist up, with the left forearm across the chest.
const BENT = [['M298 197L311 262L315 306', 30], ['M315 306L250 292L196 283', 26], ['M196 283L166 277', 21]];
export function shoulderSvg() {
  const parts = [side(ARM, 'R'), side(THUMB, 'R'), both(TORSO), both(HEAD)].map((d) => `<path d="${d}"/>`).join('');
  const arm = (cls, extra) => `<g class="${cls}">${BENT.map(([d, w]) => `<path d="${d}" style="stroke-width:${w + extra}"/>`).join('')}</g>`;
  return `<g class="mk-line">${parts}</g><g class="mk-fill">${parts}</g>
    <g class="mk-detail"><path d="M188 73h14M218 73h14"/><path d="M210 78v13q-3 4 -6 3"/><path d="M199 108h22"/><path d="M150 172q32 -4 53 5M270 172q-32 -4 -53 5"/><path d="M141 232q16 20 43 17q18 -2 26 -10q8 8 26 10"/></g>
    ${arm('bent-line', 6)}${arm('bent-fill', 0)}`;
}
