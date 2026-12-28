// Bleeding control and shock station: an artery in a limb, then the shock it causes.
// Source: CT DPH OEMS "2020 EMR and EMT Psychomotor Skill Sheets", bleeding
// sheet, and the exam manual of 2018-12-06 for how the station is run.
// Tourniquet placement: Connecticut EMS Protocols v2025.2, 4.10.

import { limbAt } from '../art/body.js';

export const META = {
  id: 'bleeding',
  name: 'Bleeding control and shock',
  short: 'Bleeding control',
  bar: 'Bleeding',
  blurb: 'An artery that will not stop, then the shock that follows.',
  random: true,
  total: 7,
  pass: 5,
  limit: 600,
  toPass: 'earn at least 5 of 7 points. The tourniquet decides this station: when direct pressure does not stop the bleeding, it goes on right away. A delay fails you at once. So does leaving out PPE, oxygen or the call for transport.',
  examRule: 'The clock runs in real time. You place and tighten the tourniquet yourself.',
  codes: { ppe: 'A1', oxygen: 'A2', danger: 'A7', points: 'A8' },
};

export const INSTRUCTIONS = [
  'This is the bleeding control and shock station. The scene is safe, and you have one patient with one injury.',
  'Treat the bleeding, then treat the patient. Tell me each thing you do while you do it.',
  'I will tell you what the wound and the patient are doing. You have ten minutes, and you may use anything in the room.',
];
export const READY = 'Do you have any questions? Then you may begin.';

export const PHASES = [
  { id: 'stop', name: 'Stop the bleeding', short: 'Bleeding' },
  { id: 'shock', name: 'Treat the shock', short: 'Shock' },
];

export const STEPS = [
  { id: 'ppe', phase: 'stop', title: 'Take PPE precautions', why: 'First words, every station. Here there is blood, so it is not a formality. Missing it is an automatic fail.', crit: 'A1' },
  { id: 'pressure', phase: 'stop', title: 'Apply direct pressure to the wound', why: 'Your hand is the fastest tool you have. The examiner then tells you that it is not enough.' },
  { id: 'tourniquet', phase: 'stop', title: 'Apply a tourniquet', why: 'Pressure failed, so go straight to the tourniquet: 2 to 3 inches above the wound, never on a joint, tight until the bleeding stops. Any delay is an automatic fail.', crit: 'A3' },
  { id: 'position', phase: 'shock', title: 'Position the patient', why: 'Flat on the back, so the blood that is left reaches the brain and the heart.' },
  { id: 'oxygen', phase: 'shock', title: 'Give high-concentration oxygen', why: 'Less blood has to carry more oxygen: non-rebreather mask, 15 liters. Missing it is an automatic fail.', crit: 'A2' },
  { id: 'warm', phase: 'shock', title: 'Prevent heat loss', why: 'Cold blood does not clot. Cover the patient, also from below.' },
  { id: 'transport', phase: 'shock', title: 'Call for immediate transport', why: 'The patient needs blood and a surgeon. Say it out loud. Missing it is an automatic fail.', crit: 'A4' },
];
export const STEP = Object.fromEntries(STEPS.map((s, i) => [s.id, { ...s, n: i + 1 }]));

export const CRITICALS = {
  A1: 'Did not take or verbalize PPE precautions',
  A2: 'Did not give high-concentration oxygen',
  A3: 'Did not control the bleeding correctly and without delay',
  A4: 'Did not indicate the need for immediate transport',
  A5: 'Did not manage the patient as a competent EMT',
  A6: 'Showed unacceptable affect toward the patient or others',
  A7: 'Used or ordered a dangerous or inappropriate intervention',
  A8: 'Earned fewer than 5 points',
};
export const HUMAN_ONLY = ['A5', 'A6'];
export const AFTER_ABC = [];
export const MOVES = { '@approach': 'stop' };
export const RECALL = {};
export const EXTRA = 'A good habit, but this sheet has no point for it.';

export const SEQUENCE = [
  { steps: ['ppe'], ask: 'What protects you before you do anything else?', tell: 'Gloves and eye protection come first. Open the kit.' },
  { steps: ['@approach'], ask: 'You are protected. Where do you go?', tell: 'Go to the patient.' },
  { steps: ['pressure'], ask: 'Blood is pumping out. What is the fastest thing you can do?', tell: 'Go to the bleeding limb and press on the wound.' },
  { steps: ['tourniquet'], ask: 'Pressure did not stop it. What does?', tell: 'Open the kit and put on a tourniquet, right now.' },
  { steps: ['position', 'oxygen', 'warm', 'transport'], ask: 'The bleeding stopped, but the patient is in shock. What have you not done yet?', tell: 'Four things treat shock here: lay the patient flat, oxygen, a blanket, and transport.' },
];

export const TOOLS = { scene: ['examiner', 'radio', 'kit'], patient: ['talk', 'radio', 'kit'] };
export const TARGETS = {
  examiner: { name: 'Examiner', view: 'scene' },
  victim: { name: 'Patient', view: 'scene' },
  talk: { name: 'Talk', view: 'patient' },
  radio: { name: 'Radio', view: 'both' },
  kit: { name: 'Kit', view: 'both' },
  armL: { name: 'Left arm', view: 'patient' },
  legL: { name: 'Left leg', view: 'patient' },
  legR: { name: 'Right leg', view: 'patient' },
};
export const BAGS = ['', 'Protection', 'Bleeding', 'Oxygen', 'Position and warmth'];

const A = (id, target, verb, label, extra = {}) => ({ id, target, verb, label, cost: 1, in: 'patient', ...extra });
const STILL = 'The wound continues to bleed.';
const NOT_ENOUGH = 'That does not stop an artery, and every second counts. The next point on the sheet is the tourniquet.';
const OVER = 'The bleeding is already controlled.';

export const ACTIONS = [
  A('ppe', 'kit', 'treat', 'Put on gloves and eye protection', { in: 'both', bag: 'Protection', say: 'BSI. I have gloves and eye protection on.', reply: 'Noted.' }),
  A('safe', 'examiner', 'say', 'Ask if the scene is safe', { in: 'scene', soft: true, say: 'Is my scene safe?', reply: 'Yes. Your scene is safe.' }),
  A('approach', 'victim', 'move', 'Approach the patient', { in: 'scene', say: 'I am approaching the patient.' }),

  A('calm', 'talk', 'say', 'Tell the patient what you are going to do', { soft: true, say: 'I am an EMT. I am going to stop this bleeding, and it will hurt.', reply: '\u201cOkay. Just make it stop.\u201d', voice: 'Patient' }),
  A('history', 'talk', 'say', 'Take a SAMPLE history', { no: 'This sheet has no point for history. The patient needs your hands, not your questions.' }),

  A('pressure', 'armL', 'feel', 'Press on the wound with gauze', { say: 'I am applying direct pressure to the wound.', reply: STILL }),
  A('raise', 'armL', 'move', 'Raise the arm above the heart', { soft: true, before: 'tourniquet', aside: NOT_ENOUGH, no: OVER, say: 'I am raising the arm.', reply: STILL }),
  A('point', 'armL', 'feel', 'Press on the artery above the wound', { soft: true, before: 'tourniquet', aside: NOT_ENOUGH, no: OVER, say: 'I am pressing on the artery above the wound.', reply: STILL }),
  A('loosen', 'armL', 'treat', 'Loosen the tourniquet to check the wound', { seen: 'tourniquet', no: 'Never loosen it once the bleeding has stopped. Clots break loose and the bleeding starts again.', crit: 'A7' }),

  A('tourniquet', 'kit', 'treat', 'Tourniquet', { bag: 'Bleeding', skill: 'tourniquet', say: 'Pressure is not working. I am applying a tourniquet above the wound and turning the rod until the bleeding stops. I am noting the time.', reply: 'The bleeding is controlled. Now the patient is restless, and the skin is cool and clammy. Blood pressure 90 over 60, pulse 118, respirations 30.' }),
  A('dressing', 'kit', 'treat', 'Pressure bandage', { bag: 'Bleeding', soft: true, before: 'tourniquet', aside: NOT_ENOUGH, no: OVER, say: 'I am applying a pressure bandage.', reply: STILL }),
  A('gauze', 'kit', 'treat', 'More gauze on top of the first', { bag: 'Bleeding', soft: true, before: 'tourniquet', aside: NOT_ENOUGH, no: OVER, say: 'I am adding more gauze.', reply: STILL }),

  A('oxygen', 'kit', 'treat', 'Non-rebreather mask, 15 L/min', { bag: 'Oxygen', say: 'I am giving high-concentration oxygen: non-rebreather mask at 15 liters per minute.', reply: 'Oxygen is flowing and the bag is full.' }),
  A('nc', 'kit', 'treat', 'Nasal cannula, 4 L/min', { bag: 'Oxygen', no: 'The sheet asks for high-concentration oxygen. A cannula cannot give that.' }),

  A('position', 'kit', 'treat', 'Lay the patient flat on the back', { bag: 'Position and warmth', say: 'I am laying the patient flat on the back.', reply: 'The patient is lying flat.' }),
  A('sit', 'kit', 'treat', 'Sit the patient up', { bag: 'Position and warmth', no: 'In shock, sitting up takes blood away from the brain. Lay the patient flat.' }),
  A('legsup', 'kit', 'treat', 'Raise the legs', { bag: 'Position and warmth', no: 'Connecticut\u2019s shock protocol asks for flat on the back. Raising the legs is old advice.' }),
  A('warm', 'kit', 'treat', 'Cover the patient with blankets', { bag: 'Position and warmth', say: 'I am covering the patient with blankets, over and under, to prevent heat loss.', reply: 'The patient is covered.' }),
  A('drink', 'kit', 'treat', 'Give water to drink', { bag: 'Position and warmth', no: 'Nothing by mouth. The patient may vomit, and surgery is next.', crit: 'A7' }),

  A('transport', 'radio', 'say', 'Call for immediate transport', { say: 'This patient is in shock and needs immediate transport. The tourniquet is on, and I have the time.', reply: 'Understood. The ambulance is ready.' }),
  A('wait', 'radio', 'say', 'Stay here until the blood pressure is better', { no: 'You cannot fix the pressure here. The patient needs a surgeon, so go now.' }),
];
export const ACTION = Object.fromEntries(ACTIONS.map((a) => [a.id, a]));

export const ACCEPT = Object.fromEntries(STEPS.map((s) => [s.id, [[s.id]]]));
ACCEPT['@approach'] = [['approach']];

// The sheet says "in a timely manner". This number is ours.
export const WINDOWS = [
  { from: 'pressure', step: 'tourniquet', max: 60, code: 'A3', label: 'Stop the bleeding within', what: 'From direct pressure to a working tourniquet' },
];

export const finalCrits = (run) => {
  const out = [];
  if (!run.isEarned('tourniquet')) out.push(['A3', 'The bleeding was never controlled.']);
  if (!run.isEarned('transport')) out.push(['A4', 'You never called for immediate transport.']);
  return out;
};

export const monitor = (run) => (run.isEarned('tourniquet') ? [['BP', '90/60'], ['Pulse', '118'], ['Resp', '30']] : []);

export const ORDER_SETS = [
  { id: 'big', name: 'The whole sheet', hint: 'All seven points, in the order they are printed.', items: ['PPE', 'Direct pressure', 'Tourniquet', 'Lay the patient flat', 'Oxygen', 'Prevent heat loss', 'Immediate transport'] },
];

const LESSON = 'Pressure, then the tourniquet, with nothing in between. ';
export const SCENARIOS = [
  {
    id: 'forearm',
    name: 'Cut forearm',
    setup: 'You are called to a restaurant kitchen for a man who put his arm through a glass door.',
    threat: 'A cut artery in the left forearm',
    lesson: `${LESSON}On a forearm, 2 to 3 inches above the wound comes close to the elbow. Stay below it, or go just above it, but never on it.`,
    limb: 'arm', side: 'L', wound: 386, wear: 'armL',
    reply: { approach: 'You see a man sitting against the wall, awake. Bright red blood is spurting from his left forearm.' },
  },
  {
    id: 'thigh',
    name: 'Cut thigh',
    setup: 'You are called to a body shop for a woman cut by sheet metal.',
    threat: 'A cut artery in the right thigh',
    lesson: `${LESSON}A thigh is thick, so the rod needs more turns than you expect. Do not lock it because it feels tight. Lock it when the bleeding stops.`,
    limb: 'leg', side: 'R', wound: 566, wear: 'legR', extraTurns: 2,
    actions: { pressure: { target: 'legR' }, raise: { target: 'legR', label: 'Raise the leg above the heart', say: 'I am raising the leg.' }, point: { target: 'legR' }, loosen: { target: 'legR' } },
    reply: { approach: 'You see a woman on the floor, awake. Bright red blood is spurting from her right thigh, just above the knee.' },
  },
  {
    id: 'shin',
    name: 'Cut below the knee',
    setup: 'You are called to a back yard for a man hurt by a piece of a lawn mower blade.',
    threat: 'A cut artery just below the left knee',
    lesson: `${LESSON}Two to three inches above this wound is the knee itself. A tourniquet on a joint does not close the artery, so it goes just above the knee.`,
    limb: 'leg', side: 'L', wound: 664, wear: 'legL',
    actions: { pressure: { target: 'legL' }, raise: { target: 'legL', label: 'Raise the leg above the heart', say: 'I am raising the leg.' }, point: { target: 'legL' }, loosen: { target: 'legL' } },
    reply: { approach: 'You see a man on the grass, awake. Bright red blood is spurting from his left leg, just below the knee.' },
  },
].map((sc) => {
  const { x, y } = limbAt(sc.limb, sc.side, sc.wound);
  const here = { region: sc.wear, at: [x, y] };
  return {
    first: [],
    must: [],
    marks: { pressure: { ...here, text: 'Still bleeding' }, tourniquet: { ...here, text: 'Tourniquet on', over: ['pressure'] } },
    ...sc,
  };
});
export const SCENARIO = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));

export const DECIDE = [
  { step: 'ppe', text: 'The examiner says you may begin. You see blood. What is first?', right: 'ppe', wrong: ['pressure', 'tourniquet', 'approach'] },
  { step: 'pressure', text: 'Bright red blood spurts from a forearm. What do you do first?', right: 'pressure', wrong: ['raise', 'warm', 'oxygen'] },
  { step: 'tourniquet', text: 'You press on the wound. The examiner says: \u201cThe wound continues to bleed.\u201d What now?', right: 'tourniquet', wrong: ['gauze', 'raise', 'dressing'] },
  { step: 'tourniquet', text: 'Where does the tourniquet go?', right: '2 to 3 inches above the wound', wrong: ['Right on top of the wound', '2 to 3 inches below the wound', 'Over the nearest joint'] },
  { step: 'tourniquet', text: 'The wound is just below the knee. Where does the tourniquet go?', right: 'Just above the knee', wrong: ['Across the knee', 'Between the wound and the ankle', 'Directly over the wound'] },
  { step: 'tourniquet', text: 'How do you know the tourniquet is tight enough?', right: 'The bleeding stops', wrong: ['The patient says it hurts', 'You turned the rod three times', 'The foot turns pale'] },
  { step: 'position', text: 'The bleeding is controlled. The patient is restless, cool and clammy. Which position?', right: 'position', wrong: ['sit', 'legsup', 'On the left side'] },
  { step: 'oxygen', text: 'Which oxygen does this sheet ask for?', right: 'oxygen', wrong: ['nc', 'None if the patient is awake', 'Bag-valve mask'] },
  { step: 'warm', text: 'Why do you cover a bleeding patient, even in summer?', right: 'Cold blood does not clot well', wrong: ['To hide the wound from the patient', 'To keep the dressing clean', 'To raise the blood pressure'] },
  { step: 'transport', text: 'Bleeding stopped, patient flat, on oxygen and covered. What is still missing?', right: 'transport', wrong: ['history', 'loosen', 'wait'] },
];
