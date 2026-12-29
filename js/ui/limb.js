// Hands-on screens for one limb: tourniquet, splint, ties, position, sling, swathe.
// Each collects what you did. js/grade.js decides if it was right.
import { useRef, useState } from '../../vendor/preact-htm.js';
import { html } from './common.js';
import { thump } from './live.js';
import { FIT, REST, SLING, TIES, INCH, tqSpot } from '../grade.js';
import { limbAt, manikinSvg, shoulderSvg } from '../art/body.js';

const f = (v) => v.toFixed(1);
const limb = (sc, y) => limbAt(sc.limb, sc.side, y, sc.female);

// A piece of the manikin that you tap. Gives back manikin coordinates.
function Board({ view, art, label, onTap, children }) {
  const svg = useRef(null);
  const [body] = useState(art);
  const tap = (e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current.getScreenCTM().inverse());
    onTap?.([p.x, p.y]);
  };
  return html`<svg ref=${svg} class="padboard limbboard manikin" viewBox=${view.join(' ')} onClick=${tap} role="img" aria-label=${label}>
    <g dangerouslySetInnerHTML=${{ __html: body }}></g>${children}</svg>`;
}
const VIEW = {
  arm: { L: [232, 178, 210, 340], R: [-22, 178, 210, 340] },
  leg: { L: [148, 432, 210, 446], R: [62, 432, 210, 446] },
};
const THIGH = { L: [148, 440, 210, 300], R: [62, 440, 210, 300] };

const across = (sc, y, over = 1.12) => {
  const { x, y: v, w, n } = limb(sc, y);
  const r = w * over + 2;
  return [x - n[0] * r, v - n[1] * r, x + n[0] * r, v + n[1] * r];
};
const Band = ({ sc, y, cls }) => { const [a, b, c, d] = across(sc, y); return html`<path class=${cls} d=${`M${f(a)} ${f(b)}L${f(c)} ${f(d)}`} />`; };

// The injury, with its name beside the limb.
function Spot({ sc, y, name }) {
  const { x, w } = limb(sc, y);
  const out = sc.side === 'L' ? 1 : -1;
  return html`<g class="spot"><circle cx=${x} cy=${y} r="7" /><path d=${`M${x + out * 7} ${y}H${x + out * (w + 14)}`} />
    <text x=${x + out * (w + 19)} y=${y} text-anchor=${out > 0 ? 'start' : 'end'}>${name}</text></g>`;
}
const JointName = ({ sc, y, name }) => {
  const { x, w } = limb(sc, y);
  const out = sc.side === 'L' ? -1 : 1;
  return html`<text class="jointname" x=${x + out * (w + 10)} y=${y} text-anchor=${out > 0 ? 'start' : 'end'}>${name}</text>`;
};
const NAMES = { arm: [['Elbow', 315], ['Wrist', 416]], leg: [['Knee', 622], ['Ankle', 808]] };
const Joints = ({ sc }) => NAMES[sc.limb].map(([name, y]) => html`<${JointName} key=${name} sc=${sc} y=${y} name=${name} />`);

// ---- place it, turn the rod until the bleeding stops, lock it ----
function Tourniquet({ run, mode, onDone }) {
  const { sc } = run;
  const [y, setY] = useState(null);
  const [turns, setTurns] = useState(0);
  const need = 3 + (run.seed % 2) + (sc.extraTurns ?? 0);
  const spot = y === null ? null : tqSpot(y, sc).at;
  // A tourniquet in the wrong place never closes the artery.
  const most = { below: 0, joint: 0.45 }[spot] ?? 1;
  const flow = y === null ? 1 : 1 - most * Math.min(1, turns / need);
  const stopped = flow <= 0.001;
  const ideal = sc.id === 'shin' ? 582 : sc.wound - 2.5 * INCH;
  const at = y === null ? null : limb(sc, y);
  const tilt = at ? (Math.atan2(at.n[1], at.n[0]) * 180) / Math.PI : 0;
  const text = y === null ? (mode === 'learn' ? 'Tap the yellow band: 2 to 3 inches above the wound, toward the heart, never on a joint.' : 'Tap where the tourniquet goes.')
    : turns === 0 ? 'The strap is pulled tight. Turn the rod. To move the tourniquet, tap another place.'
      : mode === 'exam' ? 'Watch the wound.' : stopped ? 'The bleeding stopped. Lock the rod.' : 'Keep turning and watch the bleeding.';
  return html`<p>${text}</p>
    <${Board} view=${(sc.limb === 'leg' ? THIGH : VIEW.arm)[sc.side]} art=${() => manikinSvg({ female: sc.female })} label="The injured limb" onTap=${([, v]) => { setY(v); setTurns(0); thump(180, 0.06, 0.2); }}>
      ${mode !== 'exam' && html`<${Joints} sc=${{ ...sc }} />`}
      <${Spot} sc=${sc} y=${sc.wound} name="Wound" />
      ${mode === 'learn' && y === null && html`<${Band} sc=${sc} y=${ideal} cls="band ghostband" />`}
      ${at && html`<${Band} sc=${sc} y=${y} cls="band tq" />
        <g class="rod" style=${`transform:translate(${f(at.x)}px,${f(at.y)}px) rotate(${f(tilt + turns * 180)}deg)`}><path d="M-17 0H17" /><circle cx="17" cy="0" r="3.500" /></g>`}
    </${Board}>
    <div class="bleed" role="img" aria-label=${stopped ? 'The bleeding has stopped' : 'The wound is bleeding'}><span>Bleeding</span><i><b style=${`width:${Math.round(flow * 100)}%`}></b></i></div>
    <div class="duo">
      <button class=${`btn ${mode === 'learn' && y !== null && !stopped ? 'next' : ''}`} disabled=${y === null || turns > 11} onClick=${() => { setTurns(turns + 1); thump(120, 0.05, 0.25); }}>Turn the rod</button>
      <button class=${`btn ${mode === 'learn' && stopped ? 'next' : ''}`} disabled=${!turns} onClick=${() => onDone({ y, stopped })}>Lock it, note the time</button>
    </div>`;
}

// A straight board beside the limb, from one height to another.
function Splint({ sc, from, to, cls = 'board' }) {
  const [a, b] = [limb(sc, from), limb(sc, to)];
  const out = sc.side === 'L' ? 1 : -1;
  const wide = sc.limb === 'leg' ? 40 : 24;
  const p = (q) => `${f(q.x + out * wide)} ${f(q.y)}`;
  // Outside the limb, parallel to it.
  return html`<g class=${cls}><path class="b1" d=${`M${p(a)}L${p(b)}`} /><path class="b2" d=${`M${p(a)}L${p(b)}`} /></g>`;
}

function SplintEnds({ run, mode, onDone }) {
  const { sc } = run;
  const [ends, setEnds] = useState([]);
  const tap = ([, v]) => {
    if (ends.length < 2) { setEnds([...ends, v]); return; }
    // Move the end that is closer to the tap.
    const i = Math.abs(ends[0] - v) < Math.abs(ends[1] - v) ? 0 : 1;
    setEnds(ends.map((e, j) => (j === i ? v : e)));
  };
  const [top, bottom] = [...ends].sort((a, b) => a - b);
  const F = FIT[sc.limb];
  return html`<p>${mode === 'learn' ? `Tap where the splint starts and where it ends. ${sc.limb === 'arm' ? 'It runs from the elbow past the fingertips.' : 'It runs from well above the knee past the heel.'}`
    : 'Tap where the splint should start, then where it should end. Tap again to move an end.'}</p>
    <${Board} view=${VIEW[sc.limb][sc.side]} art=${() => manikinSvg({ female: sc.female })} label="The limb you measure against" onTap=${tap}>
      ${mode !== 'exam' && html`<${Joints} sc=${sc} />`}
      <${Spot} sc=${sc} y=${sc.injury} name="Break" />
      ${mode === 'learn' && ends.length < 2 && html`<${Splint} sc=${sc} from=${F.ideal[0]} to=${F.ideal[1]} cls="board ghostboard" />`}
      ${ends.length === 1 && html`<${Band} sc=${sc} y=${top} cls="edge" />`}
      ${ends.length === 2 && html`<${Splint} sc=${sc} from=${top} to=${bottom} />`}
    </${Board}>
    <div class="row"><button class="btn primary" disabled=${ends.length < 2} onClick=${() => onDone({ top, bottom })}>Take this length</button></div>`;
}

const MOST = 6; // cravats in the room
function Ties({ run, mode, onDone }) {
  const { sc } = run;
  const [ys, setYs] = useState([]);
  const tap = ([, v]) => {
    const near = ys.findIndex((t) => Math.abs(t - v) < INCH);
    if (near >= 0) setYs(ys.filter((_, i) => i !== near)); else if (ys.length < MOST) setYs([...ys, v]);
  };
  const F = FIT[sc.limb];
  return html`<p>Tap where each tie goes. Tap a tie to take it off.${mode === 'learn' ? ' Hold the ends of the splint, and stay off the break.' : ''}</p>
    <${Board} view=${VIEW[sc.limb][sc.side]} art=${() => manikinSvg({ female: sc.female })} label="The splinted limb" onTap=${tap}>
      ${mode !== 'exam' && html`<${Joints} sc=${sc} />`}
      <${Splint} sc=${sc} from=${F.ideal[0]} to=${F.ideal[1]} />
      <${Spot} sc=${sc} y=${sc.injury} name="Break" />
      ${mode === 'learn' && TIES[sc.limb].filter((t) => !ys.some((v) => Math.abs(v - t) < INCH * 1.6)).map((t) => html`<${Strap} key=${t} sc=${sc} y=${t} cls="ghostband" />`)}
      ${ys.map((t) => html`<${Strap} key=${t} sc=${sc} y=${t} cls="tie" />`)}
    </${Board}>
    <div class="row"><button class="btn primary" disabled=${!ys.length} onClick=${() => onDone({ ys })}>Done tying</button></div>`;
}
// A tie goes around the limb and the splint.
function Strap({ sc, y, cls }) {
  const { x, w } = limb(sc, y);
  const out = sc.side === 'L' ? 1 : -1;
  const far = (sc.limb === 'leg' ? 40 : 24) + 9;
  const d = `M${f(x - out * (w + 3))} ${f(y)}H${f(x + out * far)}`;
  return html`<g class=${`strap ${cls}`}><path class="s1" d=${d} /><path class="s2" d=${d} /></g>`;
}

// ---- the hand or foot, from the side ----
const rad = (d) => (d * Math.PI) / 180;
const step = ([x, y], deg, len) => [x + Math.cos(rad(deg)) * len, y + Math.sin(rad(deg)) * len];
function Limbs({ parts }) {
  const line = ([a, b]) => `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`;
  return html`<g class="sideview">${parts.map((p, i) => html`<path key=${`o${i}`} class="o" d=${line(p)} style=${`stroke-width:${p[2] + 7}`} />`)}
    ${parts.map((p, i) => html`<path key=${`i${i}`} class="i" d=${line(p)} style=${`stroke-width:${p[2]}`} />`)}</g>`;
}
function Position({ run, mode, onDone }) {
  const foot = run.sc.limb === 'leg';
  const [wrist, setWrist] = useState(-35);
  const [curl, setCurl] = useState(0);
  const [ankle, setAnkle] = useState(135);
  const inside = (k, v) => v >= REST[k][0] && v <= REST[k][1];
  const tip = (k, v, low, high) => mode === 'learn' && html`<em class=${inside(k, v) ? 'good' : ''}>${inside(k, v) ? 'Good' : v < REST[k][0] ? low : high}</em>`;
  let parts; let roll;
  if (foot) {
    const a = [120, 118];
    const heel = step(a, ankle + 48, 26);
    parts = [[[120, -20], a, 44], [heel, step(heel, ankle - 90, 98), 30], [a, heel, 34]];
  } else {
    const w = [118, 92];
    const palm = step(w, -wrist, 54);
    const bend = 8 + curl * 72;
    const p1 = step(palm, -wrist + bend, 32);
    const p2 = step(p1, -wrist + bend * 2, 25);
    const p3 = step(p2, -wrist + bend * 3, 17);
    const t0 = step(w, -wrist, 20);
    const t1 = step(t0, -wrist + 38, 30);
    parts = [[[-20, 92], w, 38], [w, palm, 34], [palm, p1, 19], [p1, p2, 18], [p2, p3, 16], [t0, t1, 17], [t1, step(t1, -wrist + 18, 20), 15]];
    const c = step(step(palm, -wrist + 90, 36), -wrist, -3);
    roll = html`<g class="roll"><circle cx=${f(c[0])} cy=${f(c[1])} r="14" /><path d=${`M${f(c[0] - 5)} ${f(c[1])}a5 5 0 1 1 5 5a9 9 0 0 1 -9 -9`} /></g>`;
  }
  return html`<p>${foot ? 'Set the foot the way it rests when you stand.' : 'Set the wrist and fingers the way a relaxed hand rests around a roll of gauze.'}</p>
    <svg class="padboard side" viewBox=${foot ? '0 0 300 214' : '0 0 300 190'} role="img" aria-label=${foot ? 'The foot from the side' : 'The hand from the side, palm down'}>
      <${Limbs} parts=${parts} />${roll}</svg>
    ${foot
    ? html`<label class="slide"><span>Foot ${tip('ankle', ankle, 'Too far up', 'Toes point down')}</span><input type="range" min="60" max="150" value=${ankle} onInput=${(e) => setAnkle(+e.target.value)} /><small><i>Toes up</i><i>Toes down</i></small></label>`
    : html`<label class="slide"><span>Wrist ${tip('wrist', wrist, 'Bend it back', 'Too far back')}</span><input type="range" min="-60" max="70" value=${wrist} onInput=${(e) => setWrist(+e.target.value)} /><small><i>Toward the palm</i><i>Back</i></small></label>
      <label class="slide"><span>Fingers ${tip('curl', curl * 1, 'Curl them', 'Too tight')}</span><input type="range" min="0" max="100" value=${Math.round(curl * 100)} onInput=${(e) => setCurl(e.target.value / 100)} /><small><i>Straight</i><i>Fist</i></small></label>`}
    <div class="row"><button class="btn primary" onClick=${() => onDone(foot ? { ankle } : { wrist, curl })}>${foot ? 'Support the foot here' : 'Secure the hand here'}</button></div>`;
}

// ---- a triangular bandage ----
const CHEST = [72, 118, 286, 262];
const Cloth = ({ knot, point }) => html`<path class="cloth" d=${`M${f(420 - knot[0])} 152L154 262L154 292L${f(point[0] - 4)} ${f(point[1] + 18)}L${f(point[0] + 13)} ${f(point[1] + 2)}L296 186L${f(knot[0])} ${f(knot[1])}`} />`;
function Sling({ mode, onDone }) {
  const [at, setAt] = useState([]);
  const [point, knot] = at;
  const say = point ? knot ? 'Tie it, or tap the picture to start over.' : 'Now tap where you tie the knot.' : 'The bandage is under the forearm. Tap where the point of the triangle goes.';
  const ghosts = mode === 'learn' && !knot ? point ? SLING.knots : [SLING.elbow] : [];
  return html`<p>${say}</p>
    <${Board} view=${CHEST} art=${shoulderSvg} label="The chest, with the left forearm across it" onTap=${(p) => setAt(at.length < 2 ? [...at, p] : [p])}>
      ${knot && html`<${Cloth} knot=${knot} point=${point} />`}
      ${ghosts.map(([x, y]) => html`<circle key=${x} class="ghost" cx=${x} cy=${y} r="17" />`)}
      ${at.map(([x, y], i) => html`<g key=${i} class="dot"><circle cx=${x} cy=${y} r="8" /></g>`)}
    </${Board}>
    <p class="sidesline"><span>Patient\u2019s right</span><span>Patient\u2019s left, injured</span></p>
    <div class="row"><button class="btn primary" disabled=${!knot} onClick=${() => onDone({ point, knot })}>Tie the sling</button></div>`;
}

function Swathe({ mode, onDone }) {
  const [y, setY] = useState(null);
  const [under, setUnder] = useState(null);
  const strip = (v, u) => `M334 ${f(v)}Q210 ${f(v + 9)} ${u ? 128 : 92} ${f(v)}`;
  return html`<p>${y === null ? 'Tap the injured arm where the swathe crosses it.' : 'Does it go under or over the good arm?'}</p>
    <${Board} view=${CHEST} art=${shoulderSvg} label="The chest, with the arm in a sling" onTap=${([, v]) => setY(Math.max(170, Math.min(330, v)))}>
      <${Cloth} knot=${SLING.knots[1]} point=${SLING.elbow} />
      ${mode === 'learn' && y === null && html`<path class="band ghostband" d="M293 248H331" />`}
      ${y !== null && html`<g class="strap tie"><path class="s1" d=${strip(y, under !== false)} /><path class="s2" d=${strip(y, under !== false)} /></g>`}
    </${Board}>
    <p class="sidesline"><span>Patient\u2019s right</span><span>Patient\u2019s left, injured</span></p>
    <div class="duo">${[[true, 'Under the good arm'], [false, 'Over the good arm']].map(([v, l]) => html`<button key=${l} class=${`btn ${under === v ? 'picked' : ''} ${mode === 'learn' && y !== null && under === null && v ? 'next' : ''}`} aria-pressed=${under === v} disabled=${y === null} onClick=${() => setUnder(v)}>${l}</button>`)}</div>
    <div class="row"><button class="btn primary" disabled=${y === null || under === null} onClick=${() => onDone({ y, under })}>Tie the swathe</button></div>`;
}

export const LIMB_TITLES = { tourniquet: 'Tourniquet', splintends: 'Measure the splint', ties: 'Tie the splint on', position: 'Position of function', sling: 'Sling', swathe: 'Swathe' };
export const LIMB_SKILLS = { tourniquet: Tourniquet, splintends: SplintEnds, ties: Ties, position: Position, sling: Sling, swathe: Swathe };
