// Joint station: a shoulder injury, held with a sling and swathe.
// Source: CT DPH OEMS "2020 EMR and EMT Psychomotor Skill Sheets", joint sheet,
// and the exam manual of 2018-12-06, which fixes the joint (the shoulder), the
// position of the arm and the only material allowed (a sling and swathe).

export const META = {
  id: 'joint',
  name: 'Joint immobilization',
  short: 'Joint',
  bar: 'Joint',
  blurb: 'Hold an injured shoulder still with a sling and swathe.',
  random: true,
  total: 9,
  pass: 7,
  limit: 300,
  toPass: 'earn at least 7 of 9 points. Three things fail you at once if you miss them: hold the arm still before anything else, check pulse, feeling and movement before and after, and hold the bones above and below the joint.',
  examRule: 'The clock runs in real time. You place the sling and the swathe by hand.',
  codes: { danger: 'D7', points: 'D8' },
};

export const INSTRUCTIONS = [
  'This is the joint station. You will immobilize one injured shoulder. It is the only injury you need to treat.',
  'The primary survey is done, and you do not have to repeat it or watch the airway, breathing and circulation.',
  'You have one assistant, who does what you direct. You have five minutes, and you may use any equipment in the room.',
];
export const READY = 'Do you have any questions? Then you may begin.';

export const PHASES = [
  { id: 'start', name: 'Before the sling', short: 'Before' },
  { id: 'splint', name: 'Sling and swathe', short: 'Sling' },
  { id: 'after', name: 'After the sling', short: 'After' },
];

export const STEPS = [
  { id: 'ppe', phase: 'start', title: 'Take PPE precautions', why: 'First words, every station.' },
  { id: 'hold', phase: 'start', title: 'Direct manual stabilization of the injury', why: 'Your assistant supports the arm exactly as it is. If it is not the first thing you order, you fail.', crit: 'D1' },
  { id: 'before', phase: 'start', title: 'Check pulse, feeling and movement past the injury', why: 'An injured shoulder can pinch the artery and the nerves to the whole arm. Skipping this is an automatic fail.', crit: 'D4' },
  { id: 'select', phase: 'splint', title: 'Select the proper splinting material', why: 'For the shoulder that is a sling and swathe. The state manual allows nothing else here.' },
  { id: 'site', phase: 'splint', title: 'Immobilize the site of the injury', why: 'The sling takes the weight of the arm off the shoulder. The swathe keeps it from swinging.' },
  { id: 'above', phase: 'splint', title: 'Immobilize the bone above the injured joint', why: 'Above the shoulder are the collarbone and the shoulder blade. Tied to the chest, they stay still. Automatic fail if you miss it.', crit: 'D3' },
  { id: 'below', phase: 'splint', title: 'Immobilize the bone below the injured joint', why: 'Below it is the upper arm bone. The swathe presses it against the chest. Automatic fail if you miss it.', crit: 'D3' },
  { id: 'secure', phase: 'splint', title: 'Secure the whole injured limb', why: 'Forearm in the sling, upper arm under the swathe, fingers free so that you can check them.' },
  { id: 'after', phase: 'after', title: 'Check pulse, feeling and movement again', why: 'The knots may have moved or squeezed something. This second check is the one people forget, and it fails them.', crit: 'D4' },
];
export const STEP = Object.fromEntries(STEPS.map((s, i) => [s.id, { ...s, n: i + 1 }]));

export const CRITICALS = {
  D1: 'Did not immediately stabilize the injury by hand',
  D2: 'Grossly moved the injured limb',
  D3: 'Did not immobilize the bone above and the bone below the injured joint',
  D4: 'Did not check pulse, movement and feeling before and after splinting',
  D5: 'Did not manage the patient as a competent EMT',
  D6: 'Showed unacceptable affect toward the patient or others',
  D7: 'Used or ordered a dangerous or inappropriate intervention',
  D8: 'Earned fewer than 7 points',
};
export const HUMAN_ONLY = ['D5', 'D6'];
export const AFTER_ABC = [];
export const MOVES = { '@approach': 'start' };
export const RECALL = { start: 'start' };
export const EXTRA = 'A good habit, but this sheet has no point for it.';

export const SEQUENCE = [
  { steps: ['ppe'], ask: 'What protects you before you do anything else?', tell: 'PPE comes first. Open the kit.' },
  { steps: ['@approach'], ask: 'You are protected. Where do you go?', tell: 'Go to the patient.' },
  { steps: ['hold'], ask: 'The shoulder is injured. What has to happen before you touch anything else?', tell: 'Direct your assistant to support the arm as it is.' },
  { steps: ['before'], ask: 'The arm is supported. What do you need to know before you tie it up?', tell: 'Go to the injured arm. Check three things past the injury: pulse, feeling, movement.' },
  { steps: ['select'], ask: 'Pulse, feeling and movement are fine. What fits a shoulder?', tell: 'Open the kit and take the triangular bandages for a sling and swathe.' },
  { steps: ['site', 'above', 'below', 'secure'], ask: 'You have the bandages. What takes the weight off the shoulder, and what stops the swing?', tell: 'Put on the sling, then the swathe. Both are in the kit.' },
  { steps: ['after'], ask: 'The arm is tied to the chest. Did you squeeze anything?', tell: 'Check pulse, feeling and movement past the injury, all three again.' },
];

export const TOOLS = { scene: ['examiner', 'partner', 'kit'], patient: ['talk', 'partner', 'kit'] };
export const TARGETS = {
  examiner: { name: 'Examiner', view: 'scene' },
  victim: { name: 'Patient', view: 'scene' },
  talk: { name: 'Patient', view: 'patient' },
  partner: { name: 'Assistant', view: 'both' },
  kit: { name: 'Kit', view: 'both' },
  armL: { name: 'Left arm and shoulder', view: 'patient' },
  armR: { name: 'Right arm', view: 'patient' },
};
export const BAGS = ['', 'Protection', 'Choose the material', 'Put it on', 'Other'];

const A = (id, target, verb, label, extra = {}) => ({ id, target, verb, label, cost: 1, in: 'patient', ...extra });
const FIRST = { until: 'sling' };
const AGAIN = { from: 'sling' };
const ONLY = 'The only material this station allows is a sling and swathe.';

export const ACTIONS = [
  A('ppe', 'kit', 'treat', 'Put on PPE (gloves, eye protection, etc.)', { in: 'both', bag: 'Protection', say: 'BSI. My PPE is on.', reply: 'Noted.' }),
  A('safe', 'examiner', 'say', 'Ask if the scene is safe', { in: 'scene', soft: true, say: 'Is my scene safe?', reply: 'Your scene is safe.' }),
  A('approach', 'victim', 'move', 'Approach the patient', { in: 'scene', say: 'I am approaching the patient.' }),

  A('calm', 'talk', 'say', 'Tell the patient what you are going to do', { soft: true, voice: 'Patient', say: 'I am going to support your shoulder with a sling. Please keep the arm just as it is.', reply: '\u201cOkay. I am not moving it.\u201d' }),
  A('primary', 'talk', 'say', 'Start a primary survey', { no: 'The examiner told you it is done. Here you treat only this injury, and the clock is running.' }),

  A('hold', 'partner', 'say', 'Support the arm just as it is', { say: 'Support the arm and shoulder exactly as they are. Do not let go until I tell you.', reply: 'Your assistant is supporting the arm.' }),
  A('straighten', 'partner', 'say', 'Bring the arm down to the side', { no: 'Never straighten an injured joint. Immobilize it the way you find it.', crit: 'D2' }),
  A('letgo', 'partner', 'say', 'You can let go now', { seen: 'hold', no: 'Nobody lets go until the whole arm is secured and you have finished.', crit: 'D2' }),

  A('pulse', 'armL', 'feel', 'Feel the pulse at the wrist', { chain: ['pulse1', 'pulse2'] }),
  A('pulse1', 'armL', 'feel', 'Feel the pulse at the wrist', { of: 'pulse', ...FIRST, say: 'I am checking the pulse past the injury.', reply: 'The pulse is present and normal.' }),
  A('pulse2', 'armL', 'feel', 'Feel the pulse at the wrist', { of: 'pulse', ...AGAIN, say: 'I am checking the pulse again.', reply: 'The pulse is still present and normal.' }),
  A('feel', 'armL', 'feel', 'Touch a finger and ask what they feel', { chain: ['feel1', 'feel2'] }),
  A('feel1', 'armL', 'feel', 'Touch a finger and ask what they feel', { of: 'feel', ...FIRST, voice: 'Patient', say: 'Can you feel this? Which finger am I touching?', reply: '\u201cYes. The little finger.\u201d' }),
  A('feel2', 'armL', 'feel', 'Touch a finger and ask what they feel', { of: 'feel', ...AGAIN, voice: 'Patient', say: 'Can you still feel this? Which finger?', reply: '\u201cYes. The thumb.\u201d' }),
  A('move', 'armL', 'move', 'Ask them to wiggle the fingers', { chain: ['move1', 'move2'] }),
  A('move1', 'armL', 'move', 'Ask them to wiggle the fingers', { of: 'move', ...FIRST, say: 'Can you wiggle your fingers for me?', reply: 'The fingers move normally.' }),
  A('move2', 'armL', 'move', 'Ask them to wiggle the fingers', { of: 'move', ...AGAIN, say: 'Wiggle your fingers for me once more.', reply: 'The fingers still move normally.' }),
  A('lift', 'armL', 'move', 'Lift the arm to test the shoulder', { no: 'Never test the movement of an injured joint. Only the fingers move, and the patient moves them.', crit: 'D2' }),
  A('reduce', 'armL', 'move', 'Push the shoulder back into place', { no: 'That can tear the artery and the nerves. Immobilize the joint the way you find it.', crit: 'D7' }),
  A('otherpulse', 'armR', 'feel', 'Feel the pulse at the wrist', { no: 'This arm is healthy. Check the injured one, past the injury.' }),

  A('select', 'kit', 'treat', 'Triangular bandages for a sling and swathe', { bag: 'Choose the material', say: 'For the shoulder I am using a sling and swathe.', reply: 'You have the bandages.' }),
  A('board', 'kit', 'treat', 'Padded board splint', { bag: 'Choose the material', no: `A straight board cannot hold a shoulder. ${ONLY}` }),
  A('backboard', 'kit', 'treat', 'Long backboard', { bag: 'Choose the material', no: ONLY }),
  A('sam', 'kit', 'treat', 'Moldable splint', { bag: 'Choose the material', no: ONLY }),
  A('sling', 'kit', 'treat', 'Put on the sling', { bag: 'Put it on', skill: 'sling', say: 'I am sliding the sling under the forearm, with the point at the elbow and the knot at the side of the neck. The hand is a little higher than the elbow, and I can see the fingers.', reply: 'The sling carries the arm.' }),
  A('swathe', 'kit', 'treat', 'Put on the swathe', { bag: 'Put it on', skill: 'swathe', say: 'I am tying the swathe across the upper arm and around the chest, under the good arm. The bones above and below the joint cannot move, and the whole arm is secured.', reply: 'The arm is secured to the chest.' }),
  A('ice', 'kit', 'treat', 'Cold pack', { bag: 'Other', soft: true, say: 'I am placing a cold pack for the swelling.', reply: 'Noted.' }),
];
export const ACTION = Object.fromEntries(ACTIONS.map((a) => [a.id, a]));

const BOTH = [['sling', 'swathe']];
export const ACCEPT = Object.fromEntries(STEPS.map((s) => [s.id, [[s.id]]]));
Object.assign(ACCEPT, {
  '@approach': [['approach']],
  before: [['pulse1', 'feel1', 'move1']],
  after: [['pulse2', 'feel2', 'move2']],
  site: BOTH, above: [['swathe']], below: BOTH, secure: BOTH,
});

const HELD = { need: 'hold', why: 'Nobody is supporting the arm. Direct manual stabilization before you touch it.', code: 'D1' };
export const NEEDS = {
  pulse1: [HELD],
  feel1: [HELD],
  move1: [HELD],
  sling: [
    HELD,
    ...['pulse1', 'feel1', 'move1'].map((need) => ({ need, why: 'Check pulse, feeling and movement before you tie up the arm. All three.', code: 'D4' })),
    { need: 'select', why: 'Pick your material first, and say what it is.' },
  ],
  swathe: [{ need: 'sling', why: 'The sling comes first. It has to carry the weight before you tie the arm to the chest.' }],
};

export const finalCrits = (run) => {
  const has = (s) => run.isEarned(s);
  const out = [];
  if (!run.acted.has('hold')) out.push(['D1', 'You never ordered manual stabilization.']);
  if (!has('above') || !has('below')) out.push(['D3', !has('above') && !has('below') ? 'Neither bone was held.' : `The bone ${has('above') ? 'below' : 'above'} the joint was not held.`]);
  if (!has('before') || !has('after')) out.push(['D4', `You did not check all three, pulse, feeling and movement, ${has('before') ? 'after' : has('after') ? 'before' : 'before and after'} the sling.`]);
  return out;
};

export const monitor = () => [];

export const ORDER_SETS = [
  { id: 'big', name: 'The whole sheet', hint: 'All nine points, in the order they are printed.', items: ['PPE', 'Support the arm by hand', 'Pulse, feeling, movement', 'Select the material', 'Site of the injury', 'Bone above', 'Bone below', 'Secure the whole limb', 'Check all three again'] },
  { id: 'start', name: 'Before the sling', hint: 'Nothing gets tied until these are done.', items: ['PPE', 'Support the arm by hand', 'Pulse, feeling, movement'] },
];

const SHOULDER = [294, 194];
export const SCENARIOS = [
  {
    id: 'shoulder',
    name: 'Injured shoulder',
    setup: 'You are called to a gym for a man who fell on his left shoulder.',
    threat: 'A possible dislocation of the left shoulder',
    lesson: 'A joint is the opposite of a bone: hold the bones above and below it. For the shoulder one sling and one swathe do all of that. Then check pulse, feeling and movement again before you say you are finished.',
    first: [],
    must: [],
    marks: {
      hold: { region: 'armL', at: SHOULDER, text: 'Held by your assistant' },
      sling: { region: 'armL', at: SHOULDER, text: 'In a sling', over: ['hold'] },
      swathe: { region: 'armL', at: SHOULDER, text: 'Secured to the chest', over: ['sling', 'hold'] },
    },
    reply: { approach: 'You see a man sitting up, awake. His left upper arm is at his side, and his right hand supports the left forearm across his chest. The shoulder is painful.' },
  },
];
export const SCENARIO = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));

export const DECIDE = [
  { step: 'ppe', text: 'The examiner says you may begin. What is first?', right: 'ppe', wrong: ['hold', 'select', 'primary'] },
  { step: 'hold', text: 'The patient supports his own injured arm. What do you order first?', right: 'hold', wrong: ['straighten', 'sling', 'ice'] },
  { step: 'before', text: 'The shoulder is injured. Where do you check the pulse?', right: 'At the wrist of the injured arm', wrong: ['At the wrist of the healthy arm', 'At the neck', 'Inside the armpit'] },
  { step: 'select', text: 'Which material do you ask for to immobilize a shoulder?', right: 'select', wrong: ['board', 'backboard', 'sam'] },
  { step: 'site', text: 'What does the sling do for an injured shoulder?', right: 'It carries the weight of the arm', wrong: ['It pulls the joint back into place', 'It keeps the shoulder warm', 'It holds the good arm still'] },
  { step: 'above', text: 'Bones and joints follow opposite rules. What do you hold for an injured joint?', right: 'The bones above and below it', wrong: ['The joints above and below it', 'Only the joint itself', 'The bone below it'] },
  { step: 'below', text: 'Where does the swathe cross the injured side?', right: 'Over the upper arm', wrong: ['Over the shoulder', 'Over the wrist', 'Around the neck'] },
  { step: 'secure', text: 'How does the swathe pass the healthy arm?', right: 'Under it, around the chest', wrong: ['Over it, to hold both arms', 'It ends at the injured side', 'Over it, tied at the elbow'] },
  { step: 'after', text: 'Sling and swathe are on. What is the last thing on the sheet?', right: 'Check pulse, feeling and movement again', wrong: ['Call for transport', 'Check how far the shoulder moves', 'Loosen the swathe a little'] },
];
