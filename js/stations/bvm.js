// Bag-valve mask station: ventilating an adult who is not breathing.
// Source: CT DPH OEMS "2020 EMR and EMT Psychomotor Skill Sheets", BVM sheet,
// and the exam manual of 2018-12-06 for how the station is run.

export const META = {
  id: 'bvm',
  name: 'Bag-valve mask ventilation',
  short: 'Bag-valve mask',
  bar: 'BVM',
  blurb: 'Clear the airway, then breathe for an adult who has a pulse but no breathing.',
  total: 16,
  pass: 12,
  limit: 300,
  toPass: 'earn at least 12 of 16 points. Timing decides this station. The first breath has to come within 30 seconds of suctioning, and you have to give 10 to 12 breaths a minute for one full minute. Missing either one fails you at once.',
  examRule: 'The clock runs in real time. You time the checks and the breaths yourself.',
  endsWith: 'ventminute', // the examiner stops you here
  codes: { ppe: 'B2', oxygen: 'B6', danger: 'B12', points: 'B13' },
};

export const INSTRUCTIONS = [
  'This is the bag-valve mask station. You will ventilate an adult who is not breathing. There are no injuries, so you do not need spinal precautions.',
  'Show me every step in order: simple airway maneuvers, suction, an airway adjunct, then the bag-valve mask. Ventilate for at least one full minute.',
  'I am your trained assistant, and I will do what you tell me to do. You have had two minutes to check your equipment.',
];
export const READY = 'Do you have any questions? Then you may begin.';

export const PHASES = [
  { id: 'start', name: 'Assess and call', short: 'Assess' },
  { id: 'clear', name: 'Clear the airway', short: 'Clear' },
  { id: 'breathe', name: 'Ventilate', short: 'Ventilate' },
];

export const STEPS = [
  { id: 'ppe', phase: 'start', title: 'Take PPE precautions', why: 'First words, every station. Missing it is an automatic fail.', crit: 'B2' },
  { id: 'responsive', phase: 'start', title: 'Check responsiveness', why: 'Always before the pulse. Out of order is an automatic fail.', crit: 'B5' },
  { id: 'ems', phase: 'start', title: 'Request additional EMS', why: 'Call before your hands are busy. They will not be free again.' },
  { id: 'check', phase: 'start', title: 'Check breathing and pulse together', why: 'Eyes on the chest, fingers on the neck, 5 to 10 seconds. Over 10 is an automatic fail.', crit: 'B5' },
  { id: 'open', phase: 'clear', title: 'Open the airway', why: 'No injury here, so a head tilt and chin lift is right.' },
  { id: 'prepcath', phase: 'clear', title: 'Prepare a rigid suction catheter', why: 'Tubing on the pump, rigid catheter on the tubing. Rigid, because vomit blocks a soft one.' },
  { id: 'suctionon', phase: 'clear', title: 'Turn on the suction', why: 'A running pump is not proof that it pulls. The next thing you do is check the vacuum.' },
  { id: 'insertcath', phase: 'clear', title: 'Insert the catheter without suction', why: 'Thumb off the control hole, so nothing pulls on the way in. Go only as far as you can see, to the base of the tongue.' },
  { id: 'suction', phase: 'clear', title: 'Suction the mouth and throat', why: 'Cover the hole and come out in circles. Adult: aim for 15 seconds, and over 30 is an automatic fail. Child: 10 seconds at most. Infant: 5.', crit: 'B3' },
  { id: 'reopen', phase: 'breathe', title: 'Open the airway again', why: 'The head moved while you suctioned. You now have 30 seconds to the first breath.' },
  { id: 'opa', phase: 'breathe', title: 'Insert an oral airway', why: 'It keeps the tongue off the throat. In an adult, go in tip up and turn 180 degrees, sideways and turn 90, or straight in over a tongue depressor.' },
  { id: 'firstvent', phase: 'breathe', title: 'Ventilate right away, without oxygen', why: 'Air now beats oxygen later. Do not stop to connect the tank.', crit: 'B1' },
  { id: 'recheck', phase: 'breathe', title: 'Recheck the pulse', why: 'No more than 10 seconds. If the pulse is gone, you start CPR.' },
  { id: 'oxygen', phase: 'breathe', title: 'Connect oxygen at 15 L/min', why: 'Tank valve first, then pressure and leaks, tubing from the regulator to the bag, reservoir on, flow at 15. Your assistant bags the whole time.', crit: 'B6' },
  { id: 'vol', phase: 'breathe', title: 'Give enough volume: visible chest rise', why: 'Squeeze over one second and watch the chest. Two bad breaths a minute is the most allowed.', crit: 'B8' },
  { id: 'rate', phase: 'breathe', title: 'Give 10 to 12 breaths a minute, for a full minute', why: 'One every 5 to 6 seconds. Faster is harmful: it pushes air into the stomach and slows blood return.', crit: 'B7' },
];
export const STEP = Object.fromEntries(STEPS.map((s, i) => [s.id, { ...s, n: i + 1 }]));

export const CRITICALS = {
  B1: 'Did not start ventilating within 30 seconds of suctioning, or stopped for more than 30 seconds',
  B2: 'Did not take or verbalize PPE precautions',
  B3: 'Did not suction the airway before ventilating',
  B4: 'Suctioned for too long, more than 30 seconds',
  B5: 'Did not check responsiveness first, then breathing and pulse together within 10 seconds',
  B6: 'Did not voice and provide high-concentration oxygen, at least 85 percent',
  B7: 'Did not ventilate at 10 to 12 breaths a minute for at least one minute in a row',
  B8: 'Did not give adequate volumes, with more than 2 errors a minute',
  B9: 'Inserted or used an airway adjunct in a dangerous way',
  B10: 'Did not manage the patient as a competent EMT',
  B11: 'Showed unacceptable affect toward the patient or others',
  B12: 'Used or ordered a dangerous or inappropriate intervention',
  B13: 'Earned fewer than 12 points',
};
export const HUMAN_ONLY = ['B10', 'B11'];
export const AFTER_ABC = [];
export const MOVES = { '@approach': 'start', '@vacuum': 'clear', '@opasize': 'breathe', '@handoff': 'breathe' };
export const RECALL = { start: 'start', clear: 'clear' };
export const EXTRA = 'A good habit, but this sheet has no point for it.';

export const SEQUENCE = [
  { steps: ['ppe'], ask: 'What protects you before you do anything else?', tell: 'PPE comes first. Open the kit.' },
  { steps: ['@approach'], ask: 'You are protected. Where do you go?', tell: 'Go to the patient.' },
  { steps: ['responsive'], ask: 'Is this patient awake?', tell: 'Tap the shoulders and shout. Open Patient.' },
  { steps: ['ems'], ask: 'No response. Who needs to know?', tell: 'Get on the radio and request more help.' },
  { steps: ['check'], ask: 'Unresponsive. Which two things do you check at the same time?', tell: 'Go to the neck: breathing and carotid pulse together, 5 to 10 seconds.' },
  { steps: ['open'], ask: 'A pulse, but no breathing. What is the first airway move?', tell: 'Go to the head and open the airway.' },
  { steps: ['prepcath'], ask: 'The mouth is full. What do you put together?', tell: 'Open the kit and assemble the suction with a rigid catheter.' },
  { steps: ['suctionon'], ask: 'The suction is assembled. What does it need?', tell: 'Turn the pump on. It is in the kit.' },
  { steps: ['@vacuum'], ask: 'The pump is running. How do you know that it pulls?', tell: 'Check the vacuum: pinch the tubing and watch the gauge pass 300 mmHg. It is in the kit.' },
  { steps: ['insertcath'], ask: 'The suction pulls. How does the catheter go in?', tell: 'Go to the head and insert it with the control hole open.' },
  { steps: ['suction'], ask: 'The catheter is in and the hole is open. What starts the suction?', tell: 'Go to the head, cover the hole, and suction in circles on the way out.' },
  { steps: ['reopen'], ask: 'The mouth is clear and the clock is running. What did suctioning undo?', tell: 'The head moved. Open the airway again.' },
  { steps: ['@opasize'], ask: 'The airway is open. Which oral airway will keep it open?', tell: 'Open the kit and measure an oral airway.' },
  { steps: ['opa'], ask: 'You have the right size. How do you get it past the tongue?', tell: 'Open the kit and insert the oral airway.' },
  { steps: ['firstvent'], ask: 'Everything is in place. What does the patient need this second?', tell: 'Breaths, right now, without waiting for oxygen. Use the bag-valve mask.' },
  { steps: ['recheck'], ask: 'Air is going in. What could have changed?', tell: 'Recheck the pulse at the neck, 10 seconds at most.' },
  { steps: ['@handoff'], ask: 'Still a pulse. The bag needs oxygen, and you need your hands. Who bags?', tell: 'Tell your assistant to take over bagging.' },
  { steps: ['oxygen'], ask: 'Your assistant is bagging. What is the bag missing?', tell: 'Open the kit and set up the oxygen: 15 liters, with the reservoir on.' },
  { steps: ['vol', 'rate'], ask: 'Oxygen is on. What does the examiner time now?', tell: 'Take the bag back and ventilate for a full minute.' },
];

export const TOOLS = { scene: ['examiner', 'partner', 'radio', 'kit'], patient: ['talk', 'partner', 'radio', 'kit'] };
export const TARGETS = {
  examiner: { name: 'Examiner', view: 'scene' },
  victim: { name: 'Patient', view: 'scene' },
  talk: { name: 'Patient', view: 'patient' },
  partner: { name: 'Assistant', view: 'both' },
  radio: { name: 'Radio', view: 'both' },
  kit: { name: 'Kit', view: 'both' },
  head: { name: 'Head and mouth', view: 'patient' },
  neck: { name: 'Neck', view: 'patient' },
  chest: { name: 'Chest', view: 'patient' },
  armL: { name: 'Left arm', view: 'patient' },
  armR: { name: 'Right arm', view: 'patient' },
};
export const BAGS = ['', 'Protection', 'Suction', 'Airway adjuncts', 'Ventilation and oxygen'];

const A = (id, target, verb, label, extra = {}) => ({ id, target, verb, label, cost: 1, in: 'patient', ...extra });
const VENT = 'Ventilate with the bag-valve mask';
const TILT = 'Head tilt, chin lift';
const NECK = 'Check breathing and carotid pulse together';

export const ACTIONS = [
  A('ppe', 'kit', 'treat', 'Put on PPE (gloves, eye protection, etc.)', { in: 'both', bag: 'Protection', say: 'BSI. My PPE is on.', reply: 'Noted.' }),
  A('safe', 'examiner', 'say', 'Ask if the scene is safe', { in: 'scene', soft: true, say: 'Is my scene safe?', reply: 'Your scene is safe.' }),
  A('askspine', 'examiner', 'say', 'Ask about injuries', { in: 'scene', soft: true, say: 'Is there any sign of injury?', reply: 'None. You do not need spinal precautions.' }),
  A('approach', 'victim', 'move', 'Approach the patient', { in: 'scene', say: 'I am approaching the patient.', reply: 'The patient is on the floor, on the back, not moving.' }),

  A('responsive', 'talk', 'feel', 'Tap the shoulders and shout', { say: 'Hey! Are you alright? Can you hear me?', reply: 'No response.' }),
  A('history', 'talk', 'say', 'Ask bystanders for a history', { no: 'A patient who is not breathing has minutes. History waits.' }),

  A('ems', 'radio', 'say', 'Request additional EMS help', { say: 'I have an unresponsive adult. I need advanced life support here.', reply: 'Additional EMS is on the way.' }),

  A('assistbag', 'partner', 'say', 'Tell the assistant to do everything', { no: 'You have to show the skill yourself. The assistant helps only while you connect the oxygen.' }),
  A('handoff', 'partner', 'say', 'Take over bagging', { say: 'Take over bagging, one breath every 5 to 6 seconds, while I connect the oxygen.', reply: 'The assistant is bagging.' }),

  A('tilt', 'head', 'feel', TILT, { chain: ['open', 'reopen'] }),
  A('open', 'head', 'feel', TILT, { of: 'tilt', say: 'I am opening the airway with a head tilt and chin lift.', reply: 'The mouth is full of secretions and vomit.' }),
  A('reopen', 'head', 'feel', TILT, { of: 'tilt', say: 'I am opening the airway again.', reply: 'The airway is open.' }),
  A('fingersweep', 'head', 'feel', 'Sweep the mouth with your fingers', { no: 'A blind sweep pushes material deeper. Use suction.', crit: 'B12' }),
  A('insertcath', 'head', 'treat', 'Insert the suction catheter', { skill: 'insertopen', say: 'I am inserting the catheter without suction. The control hole is open, and I go only as far as I can see.', reply: 'The catheter is at the base of the tongue.' }),
  A('suction', 'head', 'treat', 'Suction the mouth and throat', { skill: 'suction', say: 'I am covering the hole and suctioning on the way out, in circles, for no more than 30 seconds. For a child I would stop at 10 seconds, for an infant at 5.', reply: 'The mouth and throat are now clear.' }),

  A('neckcheck', 'neck', 'feel', NECK, { chain: ['check', 'recheck'] }),
  A('check', 'neck', 'feel', NECK, { of: 'neckcheck', skill: 'check', crit: 'B5', say: 'I am checking breathing and the carotid pulse together, for no more than 10 seconds.', reply: 'The patient is unresponsive and apneic, with a weak pulse of 60.' }),
  A('recheck', 'neck', 'feel', NECK, { of: 'neckcheck', skill: 'check', say: 'I am rechecking the pulse, for no more than 10 seconds.', reply: 'The pulse is still 60. The patient is still not breathing. Ventilation is going without difficulty.' }),
  A('radial', 'armL', 'feel', 'Check the radial pulse', { no: 'In an unresponsive adult, use the carotid. A weak pulse may not reach the wrist.' }),
  A('radialR', 'armR', 'feel', 'Check the radial pulse', { no: 'In an unresponsive adult, use the carotid. A weak pulse may not reach the wrist.' }),

  A('compress', 'chest', 'feel', 'Start chest compressions', { no: 'This patient has a pulse. Compressions are for a patient without one.', crit: 'B12' }),
  A('watch', 'chest', 'look', 'Check breathing alone first', { no: 'Breathing and pulse are one check, done together. Go to the neck and watch the chest from there.' }),

  A('prepcath', 'kit', 'treat', 'Assemble the suction, rigid catheter', { bag: 'Suction', skill: 'assemble', say: 'I am connecting the tubing to the pump and a rigid catheter to the tubing.', reply: 'The suction is assembled.' }),
  A('softcath', 'kit', 'treat', 'Assemble the suction, soft catheter', { bag: 'Suction', no: 'A soft catheter clogs with vomit. Take the rigid one.' }),
  A('suctionon', 'kit', 'treat', 'Turn on the pump', { bag: 'Suction', say: 'The suction unit is on.', reply: 'You hear the pump running.' }),
  A('vactest', 'kit', 'treat', 'Check the vacuum', { bag: 'Suction', skill: 'vacuum', sayLast: true, say: 'I am pinching the tubing to check the vacuum. The gauge passes 300 millimeters of mercury.', reply: 'The gauge passes 300. The unit pulls.', note: 'The sheet has no separate point for this check, but do it and say it. Children need less vacuum, often 80 to 120. Follow your protocol.' }),
  A('opasize', 'kit', 'treat', 'Measure an oral airway', { bag: 'Airway adjuncts', skill: 'opasize', say: 'I am measuring the oral airway from the corner of the mouth to the earlobe.', reply: 'You have the airway in your hand.', note: 'From the center of the mouth to the angle of the jaw is also accepted.' }),
  A('opa', 'kit', 'treat', 'Insert the oral airway', { bag: 'Airway adjuncts', skill: 'opainsert', say: 'I am inserting the oral airway until the flange rests on the lips.', reply: 'There is no gag reflex. The patient accepts the airway.', note: 'If the patient gags, take it out at once. In a child, use a tongue depressor, and do not turn it 180 degrees.' }),
  A('npa', 'kit', 'treat', 'Nasal airway', { bag: 'Airway adjuncts', no: 'This station asks for an oral airway. The patient is unresponsive and has no gag reflex.' }),
  A('bag', 'kit', 'treat', VENT, { bag: 'Ventilation and oxygen', chain: ['firstvent', 'ventminute'] }),
  A('firstvent', 'kit', 'treat', VENT, { of: 'bag', skill: 'firstBreaths', sayLast: true, bag: 'Ventilation and oxygen', say: 'I am ventilating with the bag-valve mask, and I see the chest rise.', reply: 'The chest rises with each breath.' }),
  A('ventminute', 'kit', 'treat', VENT, { of: 'bag', skill: 'minute', bag: 'Ventilation and oxygen', say: 'One breath every 5 to 6 seconds. I know the volume is right because the chest rises and falls.', reply: 'Thank you. You may stop.' }),
  A('nrb', 'kit', 'treat', 'Non-rebreather mask, 15 L/min', { bag: 'Ventilation and oxygen', no: 'A mask cannot help a patient who is not breathing. You have to push the air in.' }),
  A('oxygen', 'kit', 'treat', 'Set up the oxygen', { bag: 'Ventilation and oxygen', skill: 'oxyset', sayLast: true, say: 'The tank is open, the pressure is good and there is no leak. The tubing runs from the regulator to the bag, the reservoir is on, and the flow is at 15 liters per minute.', reply: 'Oxygen is flowing and the reservoir is full. You take the bag back.', note: 'On exam day the regulator is already on the tank, but the tubing is not. If the tank is empty, treat it as full.' }),
];
export const ACTION = Object.fromEntries(ACTIONS.map((a) => [a.id, a]));

export const ACCEPT = Object.fromEntries(STEPS.map((s) => [s.id, [[s.id]]]));
Object.assign(ACCEPT, { vol: [['ventminute']], rate: [['ventminute']], '@approach': [['approach']], '@vacuum': [['vactest']], '@opasize': [['opasize']], opa: [['opasize', 'opa']], '@handoff': [['handoff']] });

// Checks that have to come first. code: doing it anyway fails the exam.
export const NEEDS = {
  check: [{ need: 'responsive', why: 'Check responsiveness first. Tap and shout, then check breathing and pulse.', code: 'B5' }],
  vactest: [
    { need: 'prepcath', why: 'Assemble the suction first.', block: 'Test what? Nothing is connected yet.' },
    { need: 'suctionon', why: 'Turn the pump on first.', block: 'The gauge does not move. The pump is off.' },
  ],
  insertcath: [{ need: 'prepcath', why: 'Assemble the suction first.', block: 'You have no catheter in your hand.' }],
  suction: [
    { need: 'insertcath', why: 'Insert the catheter first.', block: 'The catheter is not in the mouth.' },
    { need: 'suctionon', why: 'Turn the pump on first.', block: 'Nothing happens. The pump is off.' },
  ],
  opa: [{ need: 'opasize', why: 'Measure it first. The wrong size can block the airway you just cleared.', block: 'Which size is that, and how do you know?' }],
  firstvent: [{ need: 'suction', why: 'The mouth is full of vomit. Suction first, or you blow it into the lungs.', code: 'B3' }],
  oxygen: [{ need: 'handoff', why: 'Nobody would be breathing for the patient. Have your assistant take over bagging first.' }],
  ventminute: [{ need: 'oxygen', why: 'Connect the oxygen first. The scored minute is with oxygen.' }],
};
export const WINDOWS = [
  { from: 'suction', to: 'firstvent', max: 30, code: 'B1', label: 'First breath within', what: 'From the end of suctioning to the first breath' },
  { from: 'firstvent', to: 'handoff', max: 30, code: 'B1', label: 'Someone has to bag within', what: 'The break in ventilation' },
];

export const finalCrits = (run) => {
  const has = (s) => run.isEarned(s);
  const did = (a) => run.acted.has(a);
  const out = [];
  if (!did('responsive') || !did('check')) out.push(['B5', !did('check') ? 'You never checked breathing and pulse.' : 'You never checked responsiveness.']);
  if (!did('suction')) out.push(['B3', 'You never suctioned the airway.']);
  if (!did('firstvent')) out.push(['B1', 'You never started ventilating.']);
  else if (did('oxygen') && !did('handoff') && run.acted.get('oxygen') - run.acted.get('firstvent') > 30) out.push(['B1', 'Nobody was bagging while you set up the oxygen.']);
  if (!has('rate')) out.push(['B7', 'You never ventilated for a full minute at the right rate.']);
  return out;
};

// Good practice without a point on the sheet.
export const finalNotes = (run) => (run.acted.has('suction') && !run.acted.has('vactest')
  ? ['You did not check the vacuum. It has no point of its own, but a unit that does not pull leaves the vomit in the airway.'] : []);

export const monitor = () => [];

export const ORDER_SETS = [
  { id: 'big', name: 'The big picture', hint: 'Seven moves, start to finish.', items: ['Assess and call', 'Suction', 'Oral airway', 'First breath', 'Recheck pulse', 'Oxygen', 'Ventilate one minute'] },
  { id: 'start', name: 'Assess and call', hint: 'Before you touch the airway.', items: ['PPE', 'Responsiveness', 'Request EMS', 'Breathing and pulse together'] },
  { id: 'clear', name: 'Clear the airway', hint: 'Six moves before any air goes in.', items: ['Open the airway', 'Assemble the rigid catheter', 'Pump on', 'Check the vacuum', 'Insert, hole open', 'Cover the hole, out in circles'] },
  { id: 'breathe', name: 'Ventilate', hint: 'The 30-second window starts here.', items: ['Open the airway again', 'Measure the oral airway', 'Insert the oral airway', 'Breaths without oxygen', 'Recheck pulse', 'Oxygen at 15 L/min', 'One minute at 10 to 12'] },
  { id: 'oxygen', name: 'Oxygen, from a bare tank', hint: 'On exam day the first two are already done.', items: ['Crack the valve', 'Attach the regulator', 'Open the tank valve', 'Check pressure and leaks', 'Tubing on the regulator', 'Tubing on the bag', 'Flow at 15 L/min', 'Reservoir fills'] },
];

export const SCENARIOS = [
  {
    id: 'apneic',
    name: 'Adult not breathing',
    setup: 'You are called to a home for an adult who was found on the floor.',
    threat: 'A pulse, but no breathing',
    lesson: 'This station is won in one stretch: suction ends, open the airway, oral airway, breath, all inside 30 seconds. Then the hard part is patience. One breath every 5 to 6 seconds feels too slow, and it is right.',
    pulse: 60,
    first: [],
    must: [],
    marks: {
      check: { region: 'neck', text: 'Weak pulse, 60' },
      open: { region: 'head', text: 'Mouth full of vomit' },
      suction: { region: 'head', text: 'Mouth clear', over: ['open'] },
      firstvent: { region: 'chest', text: 'Chest rises with each breath' },
    },
  },
];
export const SCENARIO = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));

export const DECIDE = [
  { step: 'ppe', text: 'The examiner says you may begin. What is first?', right: 'ppe', wrong: ['responsive', 'ems', 'approach'] },
  { step: 'check', text: 'How long may the breathing and pulse check take?', right: 'No more than 10 seconds', wrong: ['No more than 30 seconds', 'A full minute', 'As long as you need'] },
  { step: 'open', text: 'Apneic, with a pulse of 60 and no injury. Which move comes first?', right: 'tilt', wrong: ['compress', 'nrb', 'opa'] },
  { step: 'prepcath', text: 'The mouth is full of vomit. What do you pick up?', right: 'prepcath', wrong: ['softcath', 'opa', 'bag'] },
  { step: 'suctionon', text: 'The pump is running. How do you check that it pulls?', right: 'Pinch the tubing and watch the gauge pass 300 mmHg', wrong: ['Listen to the pump for ten seconds', 'Hold the tip against your glove for a minute', 'Watch the canister fill up'] },
  { step: 'insertcath', text: 'How does the suction catheter go in?', right: 'With the control hole open', wrong: ['With your thumb on the control hole', 'With the pump at full power and the hole covered', 'With the tubing pinched the whole time'] },
  { step: 'insertcath', text: 'How deep does the rigid catheter go?', right: 'As far as you can see, to the base of the tongue', wrong: ['Until the patient gags', 'Until you feel resistance', 'Just behind the front teeth'] },
  { step: 'suction', text: 'What is the longest you should suction a child?', right: '10 seconds', wrong: ['5 seconds', '20 seconds', '30 seconds'] },
  { step: 'suction', text: 'What is the longest you should suction an infant?', right: '5 seconds', wrong: ['10 seconds', '15 seconds', '30 seconds'] },
  { step: 'suction', text: 'You suction for 35 seconds. What happens?', right: 'You fail the station', wrong: ['You lose one point', 'Nothing, the mouth has to be clear', 'You repeat the suction'] },
  { step: 'suction', text: 'How do you move the catheter while you suction?', right: 'In circles, while you pull it out', wrong: ['Straight in, with the hole covered', 'Held still at the back of the throat', 'Back and forth across the teeth'] },
  { step: 'reopen', text: 'Suctioning just ended. How long do you have until the first breath?', right: '30 seconds', wrong: ['10 seconds', '60 seconds', 'Until the oxygen is connected'] },
  { step: 'opa', text: 'How do you size an oral airway?', right: 'Corner of the mouth to the earlobe', wrong: ['Nostril to the earlobe', 'Chin to the collarbone', 'Take the largest that fits'] },
  { step: 'opa', text: 'An oral airway goes in tip up. When do you turn it 180 degrees?', right: 'When the tip reaches the soft palate', wrong: ['Before it goes into the mouth', 'When the flange is at the lips', 'You do not turn it at all'] },
  { step: 'opa', text: 'How does an oral airway go into a small child?', right: 'Tip down, over a tongue depressor', wrong: ['Tip up, then turned 180 degrees', 'Tip down, pushed in without holding the tongue', 'Through the nose, with lubricant'] },
  { step: 'opa', text: 'The patient gags on the oral airway. What do you do?', right: 'Take it out at once', wrong: ['Push it in further', 'Turn it 180 degrees back', 'Hold it until the gagging stops'] },
  { step: 'firstvent', text: 'The oral airway is in. What now?', right: 'Ventilate right away, without oxygen', wrong: ['Connect the oxygen first', 'Recheck the pulse', 'Suction once more'] },
  { step: 'oxygen', text: 'Time for oxygen. Who bags while you connect it?', right: 'Your assistant', wrong: ['You, with one hand', 'Nobody, it only takes a minute', 'A bystander'] },
  { step: 'oxygen', text: 'The regulator is on the tank. What comes before you set the flow?', right: 'Open the tank valve and check the pressure', wrong: ['Set the mask on the face', 'Crack the valve with the tubing on', 'Fill the reservoir by hand'] },
  { step: 'oxygen', text: 'You start with a bare tank. What is first?', right: 'Crack the valve, then attach the regulator', wrong: ['Attach the regulator, then crack the valve', 'Set the flow, then attach the regulator', 'Attach the tubing, then the regulator'] },
  { step: 'oxygen', text: 'How high is the flow for a bag-valve mask with a reservoir?', right: '15 liters per minute', wrong: ['6 liters per minute', '10 liters per minute', '25 liters per minute'] },
  { step: 'vol', text: 'The examiner asks how you know your volumes are adequate. What do you say?', right: 'The chest visibly rises and falls with each breath', wrong: ['The bag empties completely', 'The skin turns pink', 'The oxygen flows at 15 liters'] },
  { step: 'rate', text: 'How often do you squeeze the bag for an adult with a pulse?', right: 'Once every 5 to 6 seconds', wrong: ['Once every 3 seconds', 'Once every 10 seconds', 'Twice after every 30 compressions'] },
];
