// Long bone station: splinting a closed, straight fracture of the forearm or lower leg.
// Source: CT DPH OEMS "2020 EMR and EMT Psychomotor Skill Sheets", long bone
// sheet, and the exam manual of 2018-12-06 for how the station is run.

import { limbAt } from '../art/body.js';

export const META = {
  id: 'longbone',
  name: 'Long bone immobilization',
  short: 'Long bone',
  bar: 'Bone',
  blurb: 'Splint a broken forearm or lower leg without moving it.',
  random: true,
  total: 10,
  pass: 8,
  limit: 300,
  toPass: 'earn at least 8 of 10 points. Four things fail you at once if you miss them: hold the limb still before anything else, check pulse, feeling and movement before and after the splint, hold the joints above and below the break, and rest the hand or foot in its natural position.',
  examRule: 'The clock runs in real time. You measure, tie and position by hand.',
  codes: { danger: 'E8', points: 'E9' },
};

export const INSTRUCTIONS = [
  'This is the long bone station. You will splint one closed, straight fracture. It is the only injury you need to treat.',
  'The primary survey is done, and you do not have to repeat it or watch the airway, breathing and circulation.',
  'You have one assistant, who does what you direct. You have five minutes, and you may use any equipment in the room.',
];
export const READY = 'Do you have any questions? Then you may begin.';

export const PHASES = [
  { id: 'start', name: 'Before the splint', short: 'Before' },
  { id: 'splint', name: 'Splint', short: 'Splint' },
  { id: 'after', name: 'After the splint', short: 'After' },
];

export const STEPS = [
  { id: 'ppe', phase: 'start', title: 'Take PPE precautions', why: 'First words, every station.' },
  { id: 'hold', phase: 'start', title: 'Direct manual stabilization of the injury', why: 'Your assistant holds above and below the break until the whole limb is secured. If it is not the first thing you order, you fail.', crit: 'E1' },
  { id: 'before', phase: 'start', title: 'Check pulse, feeling and movement past the injury', why: 'You need to know what worked before the splint. Skipping it is an automatic fail.', crit: 'E5' },
  { id: 'measure', phase: 'splint', title: 'Measure the splint', why: 'Measure on the healthy side, so that nobody has to move the injured one.' },
  { id: 'apply', phase: 'splint', title: 'Apply the splint', why: 'Slide it into place with padding, while your assistant keeps holding.' },
  { id: 'above', phase: 'splint', title: 'Immobilize the joint above the injury', why: 'If the joint above can bend, the broken ends move with it. Automatic fail if you miss it.', crit: 'E3' },
  { id: 'below', phase: 'splint', title: 'Immobilize the joint below the injury', why: 'The same goes for the joint below. A broken bone needs both joints held.', crit: 'E3' },
  { id: 'secure', phase: 'splint', title: 'Secure the whole injured limb', why: 'The splint holds the bone. Now tie the limb to the body, so that it cannot swing.' },
  { id: 'function', phase: 'splint', title: 'Hand or foot in the position of function', why: 'The way it rests by itself. The sheet lists it ninth, but it is easiest as soon as the splint is on. Automatic fail if you miss it.', crit: 'E4' },
  { id: 'after', phase: 'after', title: 'Check pulse, feeling and movement again', why: 'A tie that is too tight cuts off the blood. This second check is the one people forget, and it fails them.', crit: 'E5' },
];
export const STEP = Object.fromEntries(STEPS.map((s, i) => [s.id, { ...s, n: i + 1 }]));

export const CRITICALS = {
  E1: 'Did not immediately stabilize the injury by hand',
  E2: 'Grossly moved the injured limb',
  E3: 'Did not immobilize the joint above and the joint below the injury',
  E4: 'Did not immobilize the hand or foot in the position of function',
  E5: 'Did not check pulse, movement and feeling before and after splinting',
  E6: 'Did not manage the patient as a competent EMT',
  E7: 'Showed unacceptable affect toward the patient or others',
  E8: 'Used or ordered a dangerous or inappropriate intervention',
  E9: 'Earned fewer than 8 points',
};
export const HUMAN_ONLY = ['E6', 'E7'];
export const AFTER_ABC = [];
export const MOVES = { '@approach': 'start' };
export const RECALL = { start: 'start' };
export const EXTRA = 'A good habit, but this sheet has no point for it.';

export const SEQUENCE = [
  { steps: ['ppe'], ask: 'What protects you before you do anything else?', tell: 'PPE comes first. Open the kit.' },
  { steps: ['@approach'], ask: 'You are protected. Where do you go?', tell: 'Go to the patient.' },
  { steps: ['hold'], ask: 'The bone is broken. What has to happen before you touch anything else?', tell: 'Direct your assistant to hold the limb still.' },
  { steps: ['before'], ask: 'The limb is held. What do you need to know before a splint covers it?', tell: 'Go to the injured limb. Check three things past the injury: pulse, feeling, movement.' },
  { steps: ['measure'], ask: 'Pulse, feeling and movement are fine. How do you know which splint fits?', tell: 'Open the kit and measure a padded board splint.' },
  { steps: ['apply'], ask: 'The splint fits. What now?', tell: 'Put the splint on, with padding.' },
  { steps: ['function', 'below', 'above', 'secure'], ask: 'The splint is on. What can still move?', tell: 'Position the hand or foot, tie the splint on, then secure the whole limb. All of it is in the kit.' },
  { steps: ['after'], ask: 'Everything is tied. Did you make it too tight?', tell: 'Check pulse, feeling and movement past the injury, all three again.' },
];

export const TOOLS = { scene: ['examiner', 'partner', 'kit'], patient: ['talk', 'partner', 'kit'] };
export const TARGETS = {
  examiner: { name: 'Examiner', view: 'scene' },
  victim: { name: 'Patient', view: 'scene' },
  talk: { name: 'Talk', view: 'patient' },
  partner: { name: 'Assistant', view: 'both' },
  kit: { name: 'Kit', view: 'both' },
  armL: { name: 'Left arm', view: 'patient' },
  armR: { name: 'Right arm', view: 'patient' },
  legL: { name: 'Left leg', view: 'patient' },
  legR: { name: 'Right leg', view: 'patient' },
};
export const BAGS = ['', 'Protection', 'Splints', 'Ties and slings', 'Padding'];

const A = (id, target, verb, label, extra = {}) => ({ id, target, verb, label, cost: 1, in: 'patient', ...extra });
const FIRST = { until: 'splint' };
const AGAIN = { from: 'splint' };

export const ACTIONS = [
  A('ppe', 'kit', 'treat', 'Put on PPE (gloves, eye protection, etc.)', { in: 'both', bag: 'Protection', say: 'BSI. My PPE is on.', reply: 'Noted.' }),
  A('safe', 'examiner', 'say', 'Ask if the scene is safe', { in: 'scene', soft: true, say: 'Is my scene safe?', reply: 'Your scene is safe.' }),
  A('approach', 'victim', 'move', 'Approach the patient', { in: 'scene', say: 'I am approaching the patient.' }),

  A('calm', 'talk', 'say', 'Tell the patient what you are going to do', { soft: true, voice: 'Patient', say: 'I am going to splint this. Please do not move it. We will hold it for you.', reply: '\u201cOkay. It really hurts.\u201d' }),
  A('primary', 'talk', 'say', 'Start a primary survey', { no: 'The examiner told you it is done. Here you treat only this injury, and the clock is running.' }),

  A('hold', 'partner', 'say', 'Hold the arm still, above and below the injury', { say: 'Hold the arm still, above and below the injury. Do not let go until I tell you.', reply: 'Your assistant is holding the arm.' }),
  A('pull', 'partner', 'say', 'Pull on the hand to line up the bone', { no: 'This bone is straight. Pulling only moves the broken ends.', crit: 'E2' }),
  A('letgo', 'partner', 'say', 'You can let go now', { seen: 'hold', no: 'Nobody lets go until the whole limb is secured and you have finished.', crit: 'E2' }),

  A('pulse', 'armL', 'feel', 'Feel the pulse at the wrist', { chain: ['pulse1', 'pulse2'] }),
  A('pulse1', 'armL', 'feel', 'Feel the pulse at the wrist', { of: 'pulse', ...FIRST, say: 'I am checking the pulse past the injury.', reply: 'The pulse is present and normal.' }),
  A('pulse2', 'armL', 'feel', 'Feel the pulse at the wrist', { of: 'pulse', ...AGAIN, say: 'I am checking the pulse again after splinting.', reply: 'The pulse is still present and normal.' }),
  A('feel', 'armL', 'feel', 'Touch a finger and ask what they feel', { chain: ['feel1', 'feel2'] }),
  A('feel1', 'armL', 'feel', 'Touch a finger and ask what they feel', { of: 'feel', ...FIRST, voice: 'Patient', say: 'Can you feel this? Which finger am I touching?', reply: '\u201cYes. The ring finger.\u201d' }),
  A('feel2', 'armL', 'feel', 'Touch a finger and ask what they feel', { of: 'feel', ...AGAIN, voice: 'Patient', say: 'Can you still feel this? Which finger?', reply: '\u201cYes. The thumb.\u201d' }),
  A('move', 'armL', 'move', 'Ask them to wiggle the fingers', { chain: ['move1', 'move2'] }),
  A('move1', 'armL', 'move', 'Ask them to wiggle the fingers', { of: 'move', ...FIRST, say: 'Can you wiggle your fingers for me?', reply: 'The fingers move normally.' }),
  A('move2', 'armL', 'move', 'Ask them to wiggle the fingers', { of: 'move', ...AGAIN, say: 'Wiggle your fingers for me once more.', reply: 'The fingers still move normally.' }),
  A('highpulse', 'armL', 'feel', 'Feel the pulse inside the elbow', { no: 'That is above the injury. You need to know if blood gets past it, so feel the wrist.' }),
  A('bend', 'armL', 'move', 'Bend the elbow and wrist to test them', { no: 'Never test the movement of a broken limb. Only the fingers move, and the patient moves them.', crit: 'E2' }),
  A('otherpulse', 'armR', 'feel', 'Feel the pulse at the wrist', { no: 'This arm is healthy. Check the injured one, past the injury.' }),

  A('measure', 'kit', 'treat', 'Measure a padded board splint', { bag: 'Splints', skill: 'splintends', say: 'I am measuring the splint on the healthy arm, from the elbow past the fingertips.', reply: 'The splint fits.' }),
  A('short', 'kit', 'treat', 'Take the short splint that covers the break', { bag: 'Splints', no: 'A splint that covers only the break holds neither joint. Measure one that reaches past both.' }),
  A('traction', 'kit', 'treat', 'Traction splint', { bag: 'Splints', no: 'A traction splint is for a closed break in the middle of the thigh. It is not used in this station.' }),
  A('splint', 'kit', 'treat', 'Put the splint on, with padding', { bag: 'Splints', say: 'I am putting the splint on with padding in the gaps. Keep holding.', reply: 'The splint is in place. Your assistant is still holding.' }),
  A('ties', 'kit', 'treat', 'Tie the splint to the arm', { bag: 'Ties and slings', skill: 'ties', say: 'I am tying the splint on, above and below the break but not on it. The wrist and hand are held.', reply: 'The splint is tied on.' }),
  A('sling', 'kit', 'treat', 'Put the arm in a sling', { bag: 'Ties and slings', say: 'I am putting the arm in a sling, so the elbow cannot move.', reply: 'The sling holds the elbow.' }),
  A('swathe', 'kit', 'treat', 'Tie the arm to the chest with a swathe', { bag: 'Ties and slings', say: 'I am tying the arm to the chest with a swathe. The whole arm is secured.', reply: 'The arm is secured to the body.' }),
  A('legs', 'kit', 'treat', 'Long board between the legs, then tie the legs together', { bag: 'Ties and slings', say: 'I am placing a long board between the legs and tying them together. The whole leg is secured.', reply: 'The legs are secured together.' }),
  A('position', 'kit', 'treat', 'Set the hand with a roll of gauze', { bag: 'Padding', skill: 'position', say: 'I am placing the hand in the position of function, with a roll of gauze in the palm.', reply: 'The hand rests on the roll.' }),
  A('flat', 'kit', 'treat', 'Tape the hand flat, fingers straight', { bag: 'Padding', no: 'A flat hand is not how a hand rests. Give the palm a roll of gauze.', crit: 'E4' }),
  A('ice', 'kit', 'treat', 'Cold pack', { bag: 'Padding', soft: true, say: 'I am placing a cold pack for the swelling.', reply: 'Noted.' }),
];
export const ACTION = Object.fromEntries(ACTIONS.map((a) => [a.id, a]));

export const ACCEPT = Object.fromEntries(STEPS.map((s) => [s.id, [[s.id]]]));
Object.assign(ACCEPT, {
  '@approach': [['approach']],
  before: [['pulse1', 'feel1', 'move1']],
  after: [['pulse2', 'feel2', 'move2']],
  apply: [['splint']],
  function: [['position']],
  below: [['ties']],
  above: [['sling']],
  secure: [['swathe']],
});

const HELD = { need: 'hold', why: 'Nobody is holding the limb. Direct manual stabilization before you touch it.', code: 'E1' };
const TIED = { need: 'ties', why: 'Tie the splint on first.' };
export const NEEDS = {
  pulse1: [HELD],
  feel1: [HELD],
  move1: [HELD],
  measure: [HELD],
  splint: [
    HELD,
    ...['pulse1', 'feel1', 'move1'].map((need) => ({ need, why: 'Check pulse, feeling and movement before a splint covers the limb. All three.', code: 'E5' })),
    { need: 'measure', why: 'Measure the splint before you put it on.' },
  ],
  ties: [{ need: 'splint', why: 'There is no splint on the limb yet.', block: 'What are you tying on?' }],
  position: [{ need: 'splint', why: 'Put the splint on first.' }],
  sling: [TIED],
  swathe: [{ need: 'sling', why: 'Put the arm in the sling first.' }],
  legs: [TIED],
};

export const finalCrits = (run) => {
  const has = (s) => run.isEarned(s);
  const out = [];
  if (!run.acted.has('hold')) out.push(['E1', 'You never ordered manual stabilization.']);
  if (!has('above') || !has('below')) out.push(['E3', !has('above') && !has('below') ? 'Neither joint was held.' : `The joint ${has('above') ? 'below' : 'above'} the injury was not held.`]);
  if (!has('function')) out.push(['E4', 'The hand or foot was not in its position of function.']);
  if (!has('before') || !has('after')) out.push(['E5', `You did not check all three, pulse, feeling and movement, ${has('before') ? 'after' : has('after') ? 'before' : 'before and after'} the splint.`]);
  return out;
};

export const monitor = () => [];

export const ORDER_SETS = [
  { id: 'big', name: 'The whole sheet', hint: 'All ten points, in the order they are printed.', items: ['PPE', 'Hold the limb by hand', 'Pulse, feeling, movement', 'Measure the splint', 'Apply the splint', 'Joint above', 'Joint below', 'Secure the whole limb', 'Position of function', 'Check all three again'] },
  { id: 'start', name: 'Before the splint', hint: 'Nothing gets covered until these are done.', items: ['PPE', 'Hold the limb by hand', 'Pulse, feeling, movement', 'Measure the splint'] },
];

export const SCENARIOS = [
  {
    id: 'forearm',
    name: 'Broken forearm',
    female: true,
    setup: 'You are called to a skating rink for a woman who fell on her arm. She has a closed, straight fracture of the left forearm.',
    threat: 'A break of the left forearm',
    lesson: 'For a broken bone, hold the joint above and the joint below. In the forearm the splint holds the wrist, and the sling holds the elbow. The swathe then ties it all to the chest.',
    limb: 'arm', side: 'L', injury: 366,
    actions: { legs: null },
    first: [],
    must: [],
    marks: {
      hold: { region: 'armL', text: 'Held by your assistant' },
      splint: { region: 'armL', text: 'Splint on, not tied', over: ['hold'] },
      ties: { region: 'armL', text: 'Splint tied on', over: ['splint', 'hold'] },
      sling: { region: 'armL', text: 'In a sling', over: ['ties', 'splint', 'hold'] },
      swathe: { region: 'armL', text: 'Secured to the chest', over: ['sling', 'ties', 'splint', 'hold'] },
    },
    reply: { approach: 'You see a woman on a bench, awake, supporting her left arm. The forearm is swollen. It is straight, and the skin is closed.' },
  },
  {
    id: 'lowerleg',
    name: 'Broken lower leg',
    setup: 'You are called to a soccer field for a man who was kicked. He has a closed, straight fracture of the right lower leg.',
    threat: 'A break of the right lower leg',
    lesson: 'For a broken bone, hold the joint above and the joint below. In the lower leg that means a splint from well above the knee to past the heel, with ties above the knee and at the ankle.',
    limb: 'leg', side: 'R', injury: 702,
    accept: { above: [['ties']], below: [['ties']], secure: [['legs']] },
    actions: {
      sling: null,
      swathe: null,
      hold: { label: 'Hold the leg still, above and below the injury', say: 'Hold the leg still, above and below the injury. Do not let go until I tell you.', reply: 'Your assistant is holding the leg.' },
      pull: { label: 'Pull on the foot to line up the bone' },
      pulse: { target: 'legR', label: 'Feel the pulse on top of the foot' },
      feel: { target: 'legR', label: 'Touch a toe and ask what they feel' },
      feel1: { say: 'Can you feel this? Which toe am I touching?', reply: '\u201cYes. The big toe.\u201d' },
      feel2: { say: 'Can you still feel this? Which toe?', reply: '\u201cYes. The little one.\u201d' },
      move: { target: 'legR', label: 'Ask them to wiggle the toes' },
      move1: { say: 'Can you wiggle your toes for me?', reply: 'The toes move normally.' },
      move2: { say: 'Wiggle your toes for me once more.', reply: 'The toes still move normally.' },
      highpulse: { target: 'legR', label: 'Feel the pulse behind the knee', no: 'That is above the injury. You need to know if blood gets past it, so feel the foot.' },
      bend: { target: 'legR', label: 'Bend the knee and ankle to test them', no: 'Never test the movement of a broken limb. Only the toes move, and the patient moves them.' },
      otherpulse: { target: 'legL', label: 'Feel the pulse on top of the foot', no: 'This leg is healthy. Check the injured one, past the injury.' },
      measure: { say: 'I am measuring the splint on the healthy leg, from above the knee past the heel.' },
      ties: { label: 'Tie the splint to the leg', say: 'I am tying the splint on, above and below the break but not on it. The knee and the ankle are held.' },
      position: { label: 'Set the foot at a right angle', say: 'I am placing the foot in the position of function, at a right angle to the leg.', reply: 'The foot is supported.' },
      flat: { label: 'Tape the foot with the toes pointing down', no: 'Toes pointing down is not how a foot stands. Bring it to a right angle.' },
    },
    first: [],
    must: [],
    marks: {
      hold: { region: 'legR', text: 'Held by your assistant' },
      splint: { region: 'legR', text: 'Splint on, not tied', over: ['hold'] },
      ties: { region: 'legR', text: 'Splint tied on', over: ['splint', 'hold'] },
      legs: { region: 'legR', text: 'Legs secured together', over: ['ties', 'splint', 'hold'] },
    },
    reply: { approach: 'You see a man lying on the grass, awake, holding his right thigh. The lower leg is swollen. It is straight, and the skin is closed.' },
  },
];
// Pin every finding on the break itself.
for (const sc of SCENARIOS) {
  const { x, y } = limbAt(sc.limb, sc.side, sc.injury, sc.female);
  for (const m of Object.values(sc.marks)) m.at = [x, y];
}
export const SCENARIO = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));

export const DECIDE = [
  { step: 'ppe', text: 'The examiner says you may begin. What is first?', right: 'ppe', wrong: ['hold', 'measure', 'primary'] },
  { step: 'hold', text: 'You reach a patient with a broken forearm. What do you order first?', right: 'hold', wrong: ['pull', 'splint', 'ice'] },
  { step: 'hold', text: 'When may your assistant let go of the limb?', right: 'When the whole limb is secured', wrong: ['When the splint is on', 'After the first pulse check', 'When the patient has no pain'] },
  { step: 'before', text: 'Which three things do you check past the injury?', right: 'Pulse, feeling, movement', wrong: ['Pulse, blood pressure, skin color', 'Pain, swelling, bruising', 'Feeling, strength, reflexes'] },
  { step: 'measure', text: 'On which limb do you measure the splint?', right: 'The healthy one', wrong: ['The injured one', 'Your own', 'Either one, it makes no difference'] },
  { step: 'apply', text: 'The splint has the right length. How does it go on?', right: 'splint', wrong: ['flat', 'pull', 'short'] },
  { step: 'above', text: 'The forearm is broken. Which two joints have to be held?', right: 'The elbow and the wrist', wrong: ['The wrist only', 'The shoulder and the elbow', 'The wrist and the knuckles'] },
  { step: 'above', text: 'A straight splint on the forearm holds the wrist. What holds the elbow?', right: 'sling', wrong: ['ice', 'traction', 'The patient\u2019s other hand'] },
  { step: 'below', text: 'The lower leg is broken. Which two joints have to be held?', right: 'The knee and the ankle', wrong: ['The hip and the knee', 'The ankle only', 'The ankle and the toes'] },
  { step: 'below', text: 'Where must no tie go?', right: 'Directly over the break', wrong: ['Above the knee', 'At the wrist', 'Near the end of the splint'] },
  { step: 'secure', text: 'The splint is tied to the forearm and the arm is in a sling. How do you secure the whole arm?', right: 'swathe', wrong: ['flat', 'letgo', 'traction'] },
  { step: 'function', text: 'What is the position of function of the hand?', right: 'Wrist bent back a little, fingers loosely curled', wrong: ['Flat, with the fingers straight', 'A tight fist', 'Wrist bent toward the palm'] },
  { step: 'after', text: 'The limb is splinted and secured. What is the last thing on the sheet?', right: 'Check pulse, feeling and movement again', wrong: ['Call for transport', 'Take the blood pressure', 'Loosen the ties a little'] },
];
