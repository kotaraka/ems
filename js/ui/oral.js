// The oral airway: pick the size against the cheek, then get it past the tongue.
import { useRef, useState } from '../../vendor/preact-htm.js';
import { html, calm } from './common.js';
import { useFrames, thump } from './live.js';
import { OPA_MM } from '../grade.js';

const f = (v) => v.toFixed(1);
// The head from the side, looking to the left. Same line as the manikin.
const HEAD = 'M124 280C124 262 126 250 118 240C104 238 84 240 74 230C64 222 66 212 66 206C58 202 58 196 64 191C67 189 70 188 71 187C66 185 58 181 63 174C68 170 68 166 66 163C56 162 46 158 48 150C54 140 68 124 73 110C68 96 70 72 84 48C104 18 150 8 192 18C236 32 260 76 258 126C256 166 236 184 230 214C226 236 228 260 230 280';
const EAR = 'M184 150C174 132 180 114 194 114C208 114 212 130 204 144C198 154 196 164 189 164C184 163 185 156 184 150Z';
const MOUTH = [92, 186];
const LOBE = [189, 163];

function Head({ children, view, inside = false, label }) {
  return html`<svg class="kitart headart" viewBox=${view} role="img" aria-label=${label}>
    <path class="h-fill" d=${`${HEAD}Z`} />${inside}<path class="h-line" d=${HEAD} />
    <path class="h-soft" d="M94 122q8 5 17 0M86 104q12 -7 26 -1" />${!inside && html`<path class="h-line thinner" d="M71 187Q82 189 92 186" /><path class="h-soft" d="M118 240Q156 226 172 200Q176 190 178 176" />`}
    <path class="h-line thinner" d=${EAR} />${children}</svg>`;
}

// From flange to tip along the x axis, in head units.
const Airway = ({ len }) => { const d = `M0 0Q${f(len * 0.5)} ${f(-len * 0.34)} ${f(len)} 0`; return html`<path class="a1" d=${d} /><path class="a2" d=${d} /><path class="flange" d="M0 -13V13" />`; };

function Size({ run, mode, onDone }) {
  const need = OPA_MM[1 + (run.seed % 2)];
  const [mm, setMm] = useState(null);
  const [dx, dy] = [LOBE[0] - MOUTH[0], LOBE[1] - MOUTH[1]];
  const full = Math.hypot(dx, dy);
  const help = mode !== 'exam';
  const say = mm === null ? 'Hold the airway along the cheek. The flange goes at the corner of the mouth, and the tip has to reach the earlobe.'
    : mm === need ? 'The tip reaches the earlobe. This is the one.' : mm > need ? 'The tip goes past the earlobe. Too long.' : 'The tip does not reach the earlobe. Too short.';
  return html`<p>${mode === 'learn' ? say : 'Try the sizes along the cheek, then take the one that fits.'}</p>
    <${Head} view="-16 70 290 190" label="The head from the side, with an oral airway held along the cheek">
      ${mm && html`<g class="opa" transform=${`translate(${MOUTH.join(' ')}) rotate(${f((Math.atan2(dy, dx) * 180) / Math.PI)})`}><${Airway} len=${(full * mm) / need} /></g>`}
      ${help && html`<g class="mark"><circle cx=${MOUTH[0]} cy=${MOUTH[1]} r="4.500" /><circle cx=${LOBE[0]} cy=${LOBE[1]} r="4.500" /><text x="-10" y="212">Corner of</text><text x="-10" y="228">the mouth</text><path d=${`M34 200L${MOUTH[0] - 6} ${MOUTH[1] + 3}`} /><text x="180" y="190">Earlobe</text></g>`}
    </${Head}>
    <div class="sizes">${OPA_MM.map((s) => html`<button key=${s} class=${`btn ${mm === s ? 'picked' : mode === 'learn' && mm !== need && s === need ? 'next' : ''}`} aria-pressed=${mm === s} onClick=${() => { setMm(s); thump(220, 0.04, 0.2); }}>${s} mm</button>`)}</div>
    <div class="row"><button class="btn primary" disabled=${mm === null} onClick=${() => onDone({ mm, need })}>Take this one</button></div>`;
}

const WAYS = [
  { id: 'up', turn: 180, name: 'Tip up, then turn it 180\u00b0', say: 'The tip goes toward the roof of the mouth. At the soft palate I turn it 180 degrees, and the flange rests on the lips.' },
  { id: 'side', turn: 90, name: 'Sideways, then turn it 90\u00b0', say: 'It goes in sideways. At the soft palate I turn it 90 degrees, and the flange rests on the lips.' },
  { id: 'blade', turn: 0, name: 'Tip down, with a tongue depressor', say: 'I am holding the tongue down with a depressor and sliding the airway straight in, until the flange rests on the lips.' },
  { id: 'down', turn: 0, name: 'Tip down, just push it in', say: 'I am pushing the airway in.' },
];
const DEPTH = [-92, -40, 0];
// How the airway looks from the side: how far the tip drops, and the tilt of the whole piece.
// Upside down the tip runs along the palate, sideways it looks straight, and once it is
// turned it rides over the tongue and drops behind it.
const shape = (angle, depth) => (angle === 180 ? { h: -30, r: 12 } : angle === 90 ? { h: 0, r: 0 } : { h: depth === 1 ? 14 : 42, r: 0 });

function Insert({ mode, onDone }) {
  const [way, setWay] = useState(null);
  const [depth, setDepth] = useState(0);
  const [turned, setTurned] = useState(null); // the depth at which you turned it
  const s = useRef({ x: DEPTH[0], h: 42, r: 0 });
  const [, draw] = useState(0);
  const w = WAYS.find((x) => x.id === way);
  const angle = w && turned === null ? w.turn : 0;
  useFrames((dt) => {
    const c = s.current;
    const k = calm() ? 1 : Math.min(1, dt * 9);
    const to = { x: DEPTH[depth], ...shape(angle, depth) };
    const n = Object.fromEntries(Object.keys(to).map((q) => [q, c[q] + (to[q] - c[q]) * k]));
    if (Object.keys(to).some((q) => Math.abs(n[q] - c[q]) > 0.01)) { s.current = n; draw((v) => v + 1); }
  });
  const pick = (id) => { if (depth) return; setWay(id); setTurned(null); Object.assign(s.current, shape(WAYS.find((x) => x.id === id).turn, 0)); draw((n) => n + 1); };
  const learn = mode === 'learn';
  const seated = depth === 2;
  const text = !w ? 'How does it go in? Three of these are accepted for an adult.'
    : !learn ? seated ? 'The flange is at the lips.' : 'Slide it in and turn it when it is time.'
      : depth === 0 ? 'Slide it in.' : w.turn && turned === null ? `The tip is at the soft palate. Turn it ${w.turn} degrees now.` : !seated ? 'Slide it in until the flange rests on the lips.' : way === 'down' ? 'Without a depressor it pushed the tongue back into the throat.' : 'It is behind the tongue, and the flange rests on the lips.';
  // The tongue: pushed back, held down, or left alone.
  const back = way === 'down' ? depth * 9 : 0;
  const low = way === 'blade' ? 7 : 0;
  const inside = html`<g class="inside"><path class="cavity" d="M68 188C82 168 118 162 148 176C166 186 170 210 168 282L140 282C140 262 142 246 138 232C120 228 88 226 76 208Z" />
    <path class="tongue" style=${`transform:translate(${back}px,${low}px)`} d="M80 206C84 194 104 186 126 188C146 192 152 210 146 240C132 236 92 232 80 206Z" />
    ${way === 'blade' && html`<path class="blade" d="M18 176L112 191" />`}</g>`;
  const body = `M0 0H34Q86 -2 90 ${f(s.current.h)}`;
  const next = learn && w ? (depth === 1 && w.turn && turned === null ? 'turn' : seated ? 'done' : 'slide') : null;
  return html`<p>${text}</p>
    <${Head} view="-34 88 284 176" inside=${inside} label="The head from the side, cut open to show the tongue">
      <g class="opa" transform=${`translate(${f(64 + s.current.x)} 187) rotate(${f(s.current.r)})`}><path class="a1" d=${body} /><path class="a2" d=${body} /><path class="flange" d="M0 -14V14" /></g>
      ${mode !== 'exam' && html`<g class="mark"><text x="98" y="222" class="in">Tongue</text><text x="118" y="156">Soft palate</text><path d="M146 160L150 174" /></g>`}
    </${Head}>
    ${!w || !depth ? html`<div class="ways">${WAYS.map((x) => html`<button key=${x.id} class=${`btn ${way === x.id ? 'picked' : ''} ${learn && !way && x.id === 'up' ? 'next' : ''}`} aria-pressed=${way === x.id} onClick=${() => pick(x.id)}>${x.name}</button>`)}</div>` : ''}
    <div class="duo"><button class=${`btn ${next === 'slide' ? 'next' : ''}`} disabled=${!w || seated} onClick=${() => { setDepth(depth + 1); thump(150, 0.05, 0.2); }}>Slide it in</button>
      <button class=${`btn ${next === 'turn' ? 'next' : ''}`} disabled=${!w || !w.turn || turned !== null} onClick=${() => { setTurned(depth); thump(240, 0.05, 0.2); }}>Turn it</button></div>
    <div class="row"><button class=${`btn ${next === 'done' ? 'next' : 'primary'}`} disabled=${!seated} onClick=${() => onDone({ way, turned, say: w.say })}>It is in place</button>
      ${depth > 0 && html`<button class="btn quiet" onClick=${() => { setDepth(0); setTurned(null); setWay(null); }}>Take it out, start over</button>`}</div>`;
}

export const ORAL_TITLES = { opasize: 'Measure the oral airway', opainsert: 'Insert the oral airway' };
export const ORAL_SKILLS = { opasize: Size, opainsert: Insert };
