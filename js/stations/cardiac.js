// Cardiac arrest and AED station.
// Source: CT DPH OEMS "2020 EMR and EMT Psychomotor Skill Sheets", cardiac arrest
// sheet, and the exam manual of 2018-12-06 for how the station is run.

export const META = {
  id: 'cardiac',
  name: 'Cardiac arrest and AED',
  short: 'Cardiac arrest',
  bar: 'Cardiac',
  blurb: 'Real-time CPR, then an AED, with no gap between them.',
  total: 17,
  pass: 13,
  limit: 300,
  toPass: 'earn at least 13 of 17 points. All five parts of high-quality CPR have to be right, everyone has to be clear for the analysis and again for the shock, and compressions restart right after it. Missing any of these fails you at once.',
  examRule: 'The clock runs in real time, and so does the CPR: five full cycles.',
  endsWith: 'resume', // the examiner stops you here
  codes: { ppe: 'C1', danger: 'C13', points: 'C14' },
};

export const INSTRUCTIONS = [
  'This is the cardiac arrest station. You will manage a patient outside the hospital: assessment, CPR and an AED.',
  'You arrive first. There is no AED in the room, and nobody has started CPR. You have to physically do one-rescuer CPR, then operate the AED and deliver the shock.',
  'You have one assistant, who does only what you direct. How the patient responds says nothing about how you are doing.',
];
export const READY = 'Do you have any questions? Then you may begin.';

export const PHASES = [
  { id: 'start', name: 'Assess and call', short: 'Assess' },
  { id: 'cpr', name: 'CPR, 2 minutes', short: 'CPR' },
  { id: 'aed', name: 'AED', short: 'AED' },
];

export const STEPS = [
  { id: 'ppe', phase: 'start', title: 'Take PPE precautions', why: 'First words, every station. Missing it is an automatic fail.', crit: 'C1' },
  { id: 'safe', phase: 'start', title: 'Determine the scene is safe', why: 'Ask before you walk in.' },
  { id: 'responsive', phase: 'start', title: 'Check responsiveness', why: 'Always before the pulse. Out of order is an automatic fail.', crit: 'C2' },
  { id: 'ems', phase: 'start', title: 'Request additional EMS', why: 'One sentence, before the pulse check. After it, nothing may delay compressions.' },
  { id: 'aedget', phase: 'start', title: 'Send your assistant for the AED', why: 'A separate point from the EMS call. Say both.' },
  { id: 'check', phase: 'start', title: 'Check breathing and pulse together', why: 'Eyes on the chest, fingers on the neck, 5 to 10 seconds. Over 10 is an automatic fail.', crit: 'C2' },
  { id: 'startcpr', phase: 'cpr', title: 'Start compressions immediately', why: 'The next thing after "pulseless" is your hands on the chest.', crit: 'C3' },
  { id: 'cprrate', phase: 'cpr', title: 'Depth and rate', why: 'At least 2 inches deep, 100 to 120 a minute.', crit: 'C4' },
  { id: 'cprratio', phase: 'cpr', title: 'Ratio, 30 to 2', why: 'Count out loud. Five cycles make two minutes.', crit: 'C4' },
  { id: 'cprrecoil', phase: 'cpr', title: 'Full chest recoil', why: 'The heart fills only when you let the chest come all the way up.', crit: 'C4' },
  { id: 'cprvol', phase: 'cpr', title: 'Adequate volume for each breath', why: 'One second, until the chest rises. No more.', crit: 'C4' },
  { id: 'cprpause', phase: 'cpr', title: 'No pause over 10 seconds', why: 'Two breaths take about 4 seconds. Get straight back on the chest.', crit: 'C5' },
  { id: 'power', phase: 'aed', title: 'Turn on the AED', why: 'Power first. Then it tells you what to do.', crit: 'C7' },
  { id: 'pads', phase: 'aed', title: 'Attach the pads correctly', why: 'Upper right chest and lower left side, on bare, dry skin.', crit: 'C6' },
  { id: 'clearan', phase: 'aed', title: 'Stop CPR and clear everyone for the analysis', why: 'A touch can fool the analysis. Say it, and look head to toe.', crit: 'C9' },
  { id: 'shock', phase: 'aed', title: 'Clear everyone again and deliver the shock', why: 'A second, separate clear. Someone may have moved back in.', crit: 'C9' },
  { id: 'resume', phase: 'aed', title: 'Resume compressions immediately', why: 'No pulse check, no pause. The heart needs the push after a shock.', crit: 'C10' },
];
export const STEP = Object.fromEntries(STEPS.map((s, i) => [s.id, { ...s, n: i + 1 }]));

export const CRITICALS = {
  C1: 'Did not take or verbalize PPE precautions',
  C2: 'Did not check responsiveness first, then breathing and pulse together within 10 seconds',
  C3: 'Did not start compressions immediately after confirming there was no pulse',
  C4: 'Did not give high-quality CPR: fewer than 5 of 5 parts were right',
  C5: 'Interrupted CPR for more than 10 seconds',
  C6: 'Did not attach the AED correctly',
  C7: 'Did not operate the AED properly',
  C8: 'Did not deliver the shock in time',
  C9: 'Did not clear everyone for the analysis and again before the shock',
  C10: 'Did not resume compressions immediately after the shock',
  C11: 'Did not manage the patient as a competent EMT',
  C12: 'Showed unacceptable affect toward the patient or others',
  C13: 'Used or ordered a dangerous or inappropriate intervention',
  C14: 'Earned fewer than 13 points',
};
export const HUMAN_ONLY = ['C11', 'C12'];
export const AFTER_ABC = [];
export const MOVES = { '@approach': 'start', '@swap': 'aed', '@analyze': 'aed' };
export const RECALL = { start: 'start' };
export const EXTRA = 'A good habit, but this sheet has no point for it.';

export const SEQUENCE = [
  { steps: ['ppe'], ask: 'What protects you before you do anything else?', tell: 'PPE comes first. Open the kit.' },
  { steps: ['safe'], ask: 'You are protected. Do you know you can walk in?', tell: 'Ask the examiner if the scene is safe.' },
  { steps: ['@approach'], ask: 'The scene is safe. Where do you go?', tell: 'Go to the patient.' },
  { steps: ['responsive'], ask: 'Is this patient awake?', tell: 'Tap the shoulders and shout. Open Talk.' },
  { steps: ['ems', 'aedget'], ask: 'No response. Two orders to give before you check the pulse. Which is left?', tell: 'Request EMS on the radio, and send your assistant for the AED.' },
  { steps: ['check'], ask: 'Help is coming. Which two things do you check at the same time?', tell: 'Go to the neck: breathing and carotid pulse together, 5 to 10 seconds.' },
  { steps: ['startcpr', 'cprrate', 'cprratio', 'cprrecoil', 'cprvol', 'cprpause'], ask: 'No breathing, no pulse. What cannot wait?', tell: 'Go to the chest and start CPR.' },
  { steps: ['@swap'], ask: 'The AED is here, and nobody is on the chest. What do you order?', tell: 'Have your assistant take over compressions.' },
  { steps: ['power'], ask: 'Your hands are free. What is the first thing you do with the AED?', tell: 'Open the AED and turn it on.' },
  { steps: ['pads'], ask: 'It tells you to attach the pads. Where do they go?', tell: 'Attach the pads: upper right chest, lower left side.' },
  { steps: ['clearan'], ask: 'It is ready to analyze. Who is still touching the patient?', tell: 'Tell your assistant to stop, and clear the patient.' },
  { steps: ['@analyze'], ask: 'Everyone is clear. How does the AED get its reading?', tell: 'Press Analyze on the AED. Many AEDs have no such button and start by themselves once the pads are on.' },
  { steps: ['shock'], ask: 'Shock advised. What has to happen before you press the button?', tell: 'Clear the patient again, then press shock.' },
  { steps: ['resume'], ask: 'The shock is delivered. What does the heart need this second?', tell: 'Go back to the chest and resume CPR, right now.' },
];

export const TOOLS = { scene: ['examiner', 'partner', 'radio', 'kit'], patient: ['talk', 'partner', 'radio', 'aed', 'kit'] };
export const TARGETS = {
  examiner: { name: 'Examiner', view: 'scene' },
  victim: { name: 'Patient', view: 'scene' },
  talk: { name: 'Talk', view: 'patient' },
  partner: { name: 'Assistant', view: 'both' },
  radio: { name: 'Radio', view: 'both' },
  aed: { name: 'AED', view: 'patient' },
  kit: { name: 'Kit', view: 'both' },
  head: { name: 'Head and mouth', view: 'patient' },
  neck: { name: 'Neck', view: 'patient' },
  chest: { name: 'Chest', view: 'patient' },
  armL: { name: 'Left arm', view: 'patient' },
  armR: { name: 'Right arm', view: 'patient' },
};
export const BAGS = [''];

const A = (id, target, verb, label, extra = {}) => ({ id, target, verb, label, cost: 1, in: 'patient', ...extra });
const CLEAR = 'Clear the patient';

export const ACTIONS = [
  A('ppe', 'kit', 'treat', 'Put on PPE (gloves, eye protection, etc.)', { in: 'both', say: 'BSI. My PPE is on.', reply: 'Noted.' }),
  A('safe', 'examiner', 'say', 'Ask if the scene is safe', { in: 'scene', say: 'Is my scene safe?', reply: 'Your scene is safe.' }),
  A('assumesafe', 'examiner', 'say', 'Say nothing, the room is obviously safe', { in: 'scene', no: 'It scores only if you ask.' }),
  A('approach', 'victim', 'move', 'Approach the patient', { in: 'scene', say: 'I am approaching the patient.', reply: 'The patient is on the floor, on the back, not moving.' }),

  A('responsive', 'talk', 'feel', 'Tap the shoulders and shout', { say: 'Hey! Are you alright? Can you hear me?', reply: 'No response.' }),
  A('history', 'talk', 'say', 'Ask bystanders for a history', { no: 'Every minute without CPR costs lives. History waits.' }),

  A('ems', 'radio', 'say', 'Request additional EMS / Call 911', { say: 'I have an unresponsive adult. I need more EMS here. Call 911 now!', reply: 'Additional EMS is on the way.' }),
  A('transport', 'radio', 'say', 'Call for transport now', { no: 'Not yet. This patient needs CPR and an AED here, on the floor.' }),

  A('aedget', 'partner', 'say', 'Go get the AED and bring it back', { say: 'You, go get the AED and bring it back here.', reply: 'The assistant leaves to get the AED.' }),
  A('swap', 'partner', 'say', 'Take over compressions, 30 to 2', { say: 'Take over compressions, 30 to 2, while I set up the AED.', reply: 'The assistant is compressing.' }),
  A('clear', 'partner', 'say', CLEAR, { chain: ['clear1', 'clear2'] }),
  A('clear1', 'partner', 'say', CLEAR, { of: 'clear', until: 'analyze', say: 'Stop CPR! Clear the patient. I am clear!', reply: 'The assistant stops. Nobody is touching the patient.' }),
  A('clear2', 'partner', 'say', CLEAR, { of: 'clear', from: 'analyze', voice: 'AED', say: 'Stay clear! I am clear! Shock!', reply: 'Press the flashing button to deliver the shock.' }),
  A('resumeask', 'partner', 'say', 'Resume compressions now', { say: 'Resume CPR!', reply: 'The assistant is back on the chest. Thank you, that is the end of the station.' }),

  A('check', 'neck', 'feel', 'Check breathing and carotid pulse together', { skill: 'check', crit: 'C2', say: 'I am checking breathing and the carotid pulse together, for no more than 10 seconds.', reply: 'The patient is unresponsive, apneic and pulseless.' }),
  A('pulseafter', 'neck', 'feel', 'Check the pulse to see if the shock worked', { no: 'No pulse check around the shock. Every second off the chest counts.', crit: 'C10' }),
  A('radial', 'armL', 'feel', 'Check the radial pulse', { no: 'In an unresponsive adult, use the carotid.' }),
  A('radialR', 'armR', 'feel', 'Check the radial pulse', { no: 'In an unresponsive adult, use the carotid.' }),

  A('cpr', 'chest', 'feel', 'Start CPR, 30 compressions and 2 breaths', { skill: 'cpr', say: 'No pulse. I am starting compressions. One, two, three, four\u2026', reply: 'Two minutes have passed. Your assistant is back with the AED.' }),
  A('resume', 'chest', 'feel', 'Resume CPR', { skill: 'resume', say: 'Resume CPR!', reply: 'Compressions are running again. Thank you, that is the end of the station.' }),
  A('watch', 'chest', 'look', 'Check breathing alone first', { no: 'Breathing and pulse are one check, done together. Go to the neck and watch the chest from there.' }),

  A('jaw', 'head', 'feel', 'Open the airway and suction first', { no: 'Compressions come first in cardiac arrest. The airway comes with the breaths, after 30.' }),
  A('opa', 'kit', 'treat', 'Insert an oral airway first', { no: 'Nothing comes before compressions once there is no pulse.' }),
  A('nrb', 'kit', 'treat', 'Non-rebreather mask, 15 L/min', { no: 'This patient is not breathing. A mask does nothing.' }),

  A('power', 'aed', 'treat', 'Turn on the AED', { voice: 'AED', say: 'AED is on.', reply: 'Attach pads to the patient\u2019s bare chest.' }),
  A('pads', 'aed', 'treat', 'Attach the pads', { skill: 'pads', sayLast: true, voice: 'AED', say: 'The chest is bare and dry. Pads are on.', reply: 'Pads connected. Push Analyze.' }),
  A('analyze', 'aed', 'treat', 'Press Analyze', { voice: 'AED', say: 'Analyzing.', reply: 'Analyzing heart rhythm. Shock advised. Charging. Stand clear.' }),
  A('padscloth', 'aed', 'treat', 'Attach the pads over the shirt', { no: 'Pads go on bare, dry skin. Cloth blocks the shock.', crit: 'C6' }),
  A('shock', 'aed', 'treat', 'Press the shock button', { voice: 'AED', say: 'Shock delivered.', reply: 'Shock delivered. Begin CPR.' }),
];
export const ACTION = Object.fromEntries(ACTIONS.map((a) => [a.id, a]));

export const ACCEPT = Object.fromEntries(STEPS.map((s) => [s.id, [[s.id]]]));
for (const s of ['startcpr', 'cprrate', 'cprratio', 'cprrecoil', 'cprvol', 'cprpause']) ACCEPT[s] = [['cpr']];
Object.assign(ACCEPT, { clearan: [['clear1']], shock: [['clear2', 'shock']], '@approach': [['approach']], '@swap': [['swap']], '@analyze': [['analyze']], resume: [['resume'], ['resumeask']] });

export const NEEDS = {
  check: [{ need: 'responsive', why: 'Check responsiveness first. Tap and shout, then check breathing and pulse.', code: 'C2' }],
  cpr: [{ need: 'check', why: 'Check for a pulse first. Compressions are only for a patient without one.', code: 'C2' }],
  power: [
    { need: 'cpr', why: 'The AED is not here yet. Your patient needs compressions now.', block: 'The AED is not here yet.' },
    { need: 'swap', why: 'Nobody is on the chest. Have your assistant take over compressions before you touch the AED.', code: 'C5' },
  ],
  pads: [{ need: 'power', why: 'Turn the AED on first. Then follow its prompts.', code: 'C7' }],
  clear1: [{ need: 'pads', why: 'There is nothing to analyze yet. The pads are not on.', block: 'There is nothing to analyze yet.' }],
  analyze: [
    { need: 'pads', why: 'There is nothing to analyze yet. The pads are not on.', block: 'There is nothing to analyze yet.' },
    { need: 'clear1', why: 'Clear the patient first. A touch can fool the analysis.', code: 'C9' },
  ],
  shock: [
    { need: 'pads', why: 'The pads are not on the patient.', code: 'C7', block: 'The button does nothing. The pads are not attached.' },
    { need: 'clear1', why: 'You never cleared everyone for the analysis.', code: 'C9' },
    { need: 'analyze', why: 'The AED has not analyzed the rhythm yet.', block: 'The button does nothing. The AED has not analyzed yet.' },
    { need: 'clear2', why: 'Clear everyone again before you press the button. Someone could be touching the patient.', code: 'C9' },
  ],
};
// The sheet says "immediately" and "in a timely manner". These numbers are ours,
// and they leave room for tapping.
export const WINDOWS = [
  { from: 'check', to: 'cpr', max: 10, code: 'C3', label: 'Hands on the chest within', what: 'From \u201cpulseless\u201d to your first compression' },
  { from: 'cpr', to: 'swap', max: 10, code: 'C5', label: 'Someone back on the chest within', what: 'The break in compressions' },
  { from: 'analyze', to: 'shock', max: 20, code: 'C8', label: 'Shock within', what: 'From \u201cshock advised\u201d to the shock' },
  { from: 'shock', to: 'resume', max: 10, code: 'C10', label: 'Compressions within', what: 'From the shock to compressions' },
  { from: 'shock', to: 'resumeask', max: 10, code: 'C10', label: 'Compressions within', what: 'From the shock to compressions' },
];

export const finalCrits = (run) => {
  const did = (a) => run.acted.has(a);
  const out = [];
  if (!did('responsive') || !did('check')) out.push(['C2', !did('check') ? 'You never checked breathing and pulse.' : 'You never checked responsiveness.']);
  if (!did('cpr')) out.push(['C3', 'You never started compressions.'], ['C4', 'You never gave CPR.']);
  if (!did('pads')) out.push(['C6', 'The pads were never attached.']);
  if (!did('power')) out.push(['C7', 'The AED was never turned on.']);
  if (!did('shock')) out.push(['C8', 'The shock was never delivered.']);
  if (!did('clear1') || !did('clear2')) out.push(['C9', !did('clear1') ? 'You never cleared everyone for the analysis.' : 'You never cleared everyone before the shock.']);
  const again = run.acted.get('resume') ?? run.acted.get('resumeask');
  if (again === undefined) out.push(['C10', 'You never resumed CPR.']);
  else if (did('shock') && again < run.acted.get('shock')) out.push(['C10', 'You resumed CPR before the shock, not after it.']);
  return out;
};

export const monitor = () => [];

export const ORDER_SETS = [
  { id: 'big', name: 'The big picture', hint: 'Eight moves, start to finish.', items: ['Check', 'Call', 'Send', 'Pulse', 'Compress 2 minutes', 'Swap', 'Shock', 'Compress again'] },
  { id: 'start', name: 'Assess and call', hint: 'Everything before your hands are on the chest.', items: ['PPE', 'Scene safety', 'Responsiveness', 'Request EMS', 'Send for the AED', 'Breathing and pulse together', 'Compressions'] },
  { id: 'aed', name: 'The AED', hint: 'From its arrival to the end.', items: ['Assistant takes over compressions', 'Power on', 'Attach pads', 'Clear for analysis', 'Analyze', 'Clear for shock', 'Shock', 'Resume CPR'] },
];

export const SCENARIOS = [
  {
    id: 'arrest',
    name: 'Adult in cardiac arrest',
    setup: 'You are called to an office for an adult who collapsed. Nobody saw it happen.',
    threat: 'No breathing and no pulse',
    lesson: 'Time off the chest is the enemy. The calls come before the pulse check, so nothing sits between "pulseless" and your first compression. Your assistant is on the chest while you set up the AED, and back on it right after the shock.',
    first: [],
    must: [],
    marks: {
      check: { region: 'neck', text: 'No pulse, not breathing' },
      swap: { region: 'chest', text: 'Assistant compressing' },
      pads: { region: 'chest', text: 'Pads on', over: ['swap'] },
      shock: { region: 'chest', at: [238, 234], text: 'Shock delivered', over: ['pads', 'swap'] },
    },
  },
];
export const SCENARIO = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));

export const DECIDE = [
  { step: 'ppe', text: 'The examiner says you may begin. What is first?', right: 'ppe', wrong: ['safe', 'responsive', 'ems'] },
  { step: 'ems', text: 'No response. When do you request EMS?', right: 'Before the pulse check', wrong: ['After two minutes of CPR', 'After the pulse check', 'When the AED arrives'] },
  { step: 'aedget', text: 'You requested EMS. Which separate point is still open before the pulse check?', right: 'aedget', wrong: ['transport', 'swap', 'opa'] },
  { step: 'check', text: 'How long may the breathing and pulse check take?', right: 'No more than 10 seconds', wrong: ['No more than 30 seconds', 'A full minute', 'As long as you need'] },
  { step: 'startcpr', text: 'The examiner says: \u201cThe patient is unresponsive, apneic and pulseless.\u201d What do you do?', right: 'cpr', wrong: ['ems', 'jaw', 'opa'] },
  { step: 'cprrate', text: 'How fast do you compress an adult chest?', right: '100 to 120 a minute', wrong: ['80 to 100 a minute', '120 to 140 a minute', 'As fast as you can'] },
  { step: 'cprratio', text: 'One rescuer, adult. What is the ratio of compressions to breaths?', right: '30 to 2', wrong: ['15 to 2', '30 to 1', '5 to 1'] },
  { step: 'cprrecoil', text: 'Why do you let the chest come all the way up?', right: 'So the heart can fill with blood', wrong: ['So you can rest your arms', 'So the lungs empty', 'So the AED can read the rhythm'] },
  { step: 'cprvol', text: 'How big is a breath during CPR?', right: 'One second, until the chest visibly rises', wrong: ['The whole bag, as fast as you can', 'Two seconds, until the bag is empty', 'Any size, it does not matter'] },
  { step: 'cprpause', text: 'What is the longest you may stop compressions?', right: '10 seconds', wrong: ['5 seconds', '20 seconds', '30 seconds'] },
  { step: 'power', text: 'The AED arrives and your assistant is compressing. What is the first thing you do with it?', right: 'power', wrong: ['pads', 'shock', 'padscloth'] },
  { step: 'pads', text: 'Where do the two pads go?', right: 'Upper right chest and lower left side', wrong: ['Upper left chest and lower right side', 'Both on the upper chest', 'Over the heart and on the stomach'] },
  { step: 'clearan', text: 'How many times do you clear everyone?', right: 'Twice: for the analysis and again for the shock', wrong: ['Once, before the analysis', 'Once, before the shock', 'Only if someone is touching the patient'] },
  { step: 'shock', text: 'The AED says: \u201cShock advised.\u201d What do you do first?', right: 'clear', wrong: ['shock', 'pulseafter', 'resume'] },
  { step: 'resume', text: 'The shock is delivered. What next?', right: 'resume', wrong: ['pulseafter', 'transport', 'power'] },
];
