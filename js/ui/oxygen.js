// Oxygen for the bag: tank, regulator, tubing, reservoir, flow.
// Learn starts with a bare tank. Practice and Exam start as the state manual
// sets up the station: regulator on the tank, tubing not connected.
import { useMemo, useRef, useState } from '../../vendor/preact-htm.js';
import { html, calm } from './common.js';
import { useFrames, thump } from './live.js';
import { shuffle } from '../engine.js';

export const FLOWS = [0, 2, 4, 6, 8, 10, 12, 15, 25];
const OPS = [
  { id: 'crack', name: 'Crack the valve', tell: 'Crack the valve: open and shut it once, pointed away from people. That blows out the dust.' },
  { id: 'reg', name: 'Attach the regulator', tell: 'Attach the regulator. Line up the pins with the holes and tighten it by hand.' },
  { id: 'valve', name: 'Open the tank valve', tell: 'Open the tank valve slowly. The flow is still at zero.' },
  { id: 'check', name: 'Check pressure and leaks', tell: 'Read the gauge and listen for a hiss. A full tank shows about 2,000 psi. At 200 it is time to change it.' },
  { id: 'res', name: 'Reservoir on the bag', tell: 'The bag needs its reservoir. Without it the bag cannot reach the 85 percent the sheet asks for.' },
  { id: 'tubeR', name: 'Tubing on the regulator', tell: 'Push the tubing onto the regulator.' },
  { id: 'tubeB', name: 'Tubing on the bag', tell: 'Push the other end onto the bag.' },
];

function Oxygen({ run, mode, onDone }) {
  const learn = mode === 'learn';
  const list = useMemo(() => (learn ? OPS : shuffle(OPS.slice(2), run.seed)), []);
  const [order, setOrder] = useState(learn ? [] : ['reg']);
  const [k, setK] = useState(0);
  const flow = FLOWS[k];
  const has = (x) => order.includes(x);
  const fill = useRef(0);
  const [, draw] = useState(0);
  const flowing = has('valve') && has('tubeR') && has('tubeB') && has('res') && flow > 0;
  const top = flow >= 15 ? 1 : flow / 25;
  useFrames((dt) => {
    const to = flowing ? top : 0;
    const n = calm() ? to : fill.current + Math.sign(to - fill.current) * Math.min(Math.abs(to - fill.current), dt * 0.7);
    if (n !== fill.current) { fill.current = n; draw((v) => v + 1); }
  });
  const act = (id) => { if (!has(id)) { setOrder([...order, id]); thump(id === 'crack' ? 420 : 190, id === 'crack' ? 0.16 : 0.05, 0.25); } };
  const next = learn ? OPS.find((o) => !has(o.id)) : null;
  const full = fill.current > 0.98;
  const text = learn
    ? next ? next.tell : flow !== 15 ? 'Set the flow to 15 liters per minute.' : full ? 'The reservoir is full. The bag now gives high-concentration oxygen.' : 'The reservoir is filling.'
    : has('check') ? `${has('valve') ? 'The gauge shows 1,800 psi, and nothing hisses.' : 'The gauge shows zero.'}` : order.length === 1 ? 'The regulator is on the tank. Nothing else is connected.' : 'Say each step out loud while you do it.';
  const setFlow = (v) => { setK(v); if (v > 0 && !has('flow')) setOrder([...order, 'flow']); };
  const g = has('valve') ? 1800 : 0;
  const a = ((-120 + (240 * g) / 2200) * Math.PI) / 180;
  const reg = has('reg');
  const s = has('tubeR') ? [94, 92] : [116, 124];
  const e = has('tubeB') ? [246, 154] : [214, 186];
  const tube = `M${s.join(' ')}C${s[0]} 214 ${e[0] - 30} 236 ${e.join(' ')}`;
  const sag = 0.34 + 0.66 * fill.current;
  const names = mode !== 'exam';
  return html`<p>${text}</p>
    <svg class="kitart oxyart" viewBox="4 0 372 224" role="img" aria-label="An oxygen tank with regulator, tubing, and a bag with a reservoir">
      <path class="tank" d="M24 230V118Q24 92 46 86V60H66V86Q88 92 88 118V230" /><text x="56" y="168" text-anchor="middle" class="o2">O\u2082</text>
      <path class="key" style=${`transform:rotate(${has('valve') ? 90 : 0}deg)`} d="M38 47H74" /><path class="thin" d="M56 60V47" />
      <g class="slidein" style=${`transform:translate(${reg ? 0 : 52}px,${reg ? 0 : -8}px)`}>
        <rect class="box" x="38" y="62" width="38" height="20" rx="4" style="fill-opacity:.0" /><rect class="box" x="76" y="60" width="36" height="24" rx="4" /><path class="port" d="M94 84v10" /><circle class="box" cx="94" cy="34" r="22" /><path class="needle fine" d=${`M94 34L${(94 + Math.sin(a) * 15).toFixed(1)} ${(34 - Math.cos(a) * 15).toFixed(1)}`} />
        <circle class="box" cx="132" cy="72" r="19" /><text x="132" y="78" text-anchor="middle" class="flow">${flow}</text>${names && html`<text x="146" y="50">Flow</text>`}</g>
      <path class="t1" d=${tube} /><path class="t2" d=${tube} />
      <g class="slidein" style=${`transform:translate(${has('res') ? 0 : 74}px,${has('res') ? 0 : -72}px)`}><path class="resv" style=${`transform:scaleY(${sag.toFixed(3)})`} d="M238 128Q226 96 196 98Q168 100 166 128Q168 156 196 158Q226 160 238 128Z" /></g>
      <path class="bvm" d="M240 128Q244 92 286 92Q326 92 332 122V134Q326 164 286 164Q244 164 240 128Z" /><path class="bvm" d="M332 120h12v16h-12zM344 118Q352 96 366 92V164Q352 160 344 138Z" /><path class="port" d="M246 154v-8" />
      ${names && html`<text x=${has('res') ? 196 : 276} y=${has('res') ? 88 : 36} text-anchor="middle">Reservoir</text><text x="286" y="133" text-anchor="middle">Bag</text>`}</svg>
    <div class="ways">${list.map((o) => html`<button key=${o.id} class=${`btn ${has(o.id) ? 'ticked' : next?.id === o.id ? 'next' : ''}`} disabled=${has(o.id)} onClick=${() => act(o.id)}>${o.name}</button>`)}</div>
    <label class=${`slide ${learn && !next && flow !== 15 ? 'hot' : ''}`}><span>Flow dial <em>${flow} L/min</em></span><input type="range" min="0" max=${FLOWS.length - 1} value=${k} onInput=${(x) => setFlow(+x.target.value)} /></label>
    <div class="row"><button class=${`btn ${learn && full && flow === 15 ? 'next' : 'primary'}`} onClick=${() => onDone({ order, flow })}>Oxygen is ready</button></div>`;
}

export const OXYGEN_TITLES = { oxyset: 'Oxygen for the bag' };
export const OXYGEN_SKILLS = { oxyset: Oxygen };
