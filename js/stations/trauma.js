// Trauma assessment station: the 42 scored steps, the critical criteria,
// the order they belong in, and every action a candidate can take.
// Source: CT DPH OEMS "2020 EMR and EMT Psychomotor Skill Sheets", trauma sheet
// dated 2020-02-07. Step names are paraphrased. Point values are the sheet's.

export const META = {
  id: 'trauma',
  name: 'Trauma assessment',
  short: 'Trauma',
  blurb: 'From PPE to reassessment, with a hidden life threat to find.',
  total: 42,
  pass: 33,
  limit: 600, // seconds
  toPass: 'earn at least 33 of 42 points and call for transport within 10 minutes. Some mistakes fail you at once, whatever your score, such as skipping PPE or missing a life threat.',
  // which critical criterion covers what (see CRITICALS)
  codes: {
    late: 'G1', ppe: 'G2', safe: 'G3', spine: 'G4', oxygen: 'G5', vent: 'G6', must: 'G7', priority: 'G8', first: 'G9', danger: 'G12', points: 'G13',
  },
};

// Read by the examiner before the clock starts. Paraphrased from the candidate
// instructions in the CT DPH OEMS psychomotor exam manual.
export const INSTRUCTIONS = [
  'This is the trauma assessment station. You have 10 minutes to assess this patient and voice-treat every condition and injury you find.',
  'Work as you would in the field, and talk to your patient. You may remove clothing down to shorts or a swimsuit. Tell me everything you are assessing.',
  'What you cannot see or feel, such as a blood pressure, I will give you when you ask for it. You have two partners trained to your level. They do what you tell them to do.',
];
export const READY = 'Do you have any questions? Then you may begin.';

export const PHASES = [
  { id: 'scene', name: 'Scene size-up', short: 'Scene', cue: 'Protect yourself, then read the scene.' },
  { id: 'primary', name: 'Primary survey', short: 'Primary', cue: 'Find what kills first. Fix it as you find it.' },
  { id: 'transport', name: 'Transport decision', short: 'Transport', cue: 'Say it out loud before minute 10.' },
  { id: 'history', name: 'Vitals and history', short: 'History', cue: 'Baseline numbers, then SAMPLE.' },
  { id: 'secondary', name: 'Head-to-toe', short: 'Head-to-toe', cue: 'Top to bottom, then the back.' },
  { id: 'reassess', name: 'Reassess', short: 'Reassess', cue: 'Unstable means every 5 minutes.' },
];

// One entry per point on the sheet, in sheet order.
export const STEPS = [
  { id: 'ppe', phase: 'scene', title: 'Take PPE precautions', why: 'First words, every station. Missing it is an automatic fail.', crit: 'G2' },
  { id: 'safe', phase: 'scene', title: 'Determine the scene is safe', why: 'Ask before you walk in. Approaching first is an automatic fail.', crit: 'G3' },
  { id: 'moi', phase: 'scene', title: 'Determine the mechanism of injury', why: 'The mechanism tells you which hidden injuries to hunt for.' },
  { id: 'patients', phase: 'scene', title: 'Determine the number of patients', why: 'More patients than crews means you need help now, not later.' },
  { id: 'ems', phase: 'scene', title: 'Request additional EMS if needed', why: 'Help takes time to arrive, so call before you get busy.' },
  { id: 'spine', phase: 'scene', title: 'Consider spinal stabilization', why: 'Decide from the mechanism and say it. Skipping it when it is indicated is an automatic fail.', crit: 'G4' },

  { id: 'impression', phase: 'primary', title: 'State your general impression', why: 'Sick or not sick, at first glance. It sets your pace.' },
  { id: 'loc', phase: 'primary', title: 'Determine responsiveness (AVPU)', why: 'A patient who cannot answer may not be able to protect the airway.' },
  { id: 'complaint', phase: 'primary', title: 'Find the chief complaint and apparent life threats', why: 'What the patient says, plus what could kill them in the next minutes.' },
  { id: 'airway', phase: 'primary', sub: 'A', title: 'Open and assess the airway', why: 'Nothing else works if air cannot get in.', crit: 'G7' },
  { id: 'adjunct', phase: 'primary', sub: 'A', title: 'Insert an adjunct if indicated', why: 'No gag reflex: use one. Talking: say that none is needed.' },
  { id: 'breathing', phase: 'primary', sub: 'B', title: 'Assess breathing', why: 'Rate, depth and effort. Expose the chest, or you will miss the wound.', crit: 'G6' },
  { id: 'oxygen', phase: 'primary', sub: 'B', title: 'Start appropriate oxygen therapy', why: 'Name the device and the flow rate, or the examiner has to ask.', crit: 'G5' },
  { id: 'ventilation', phase: 'primary', sub: 'B', title: 'Assure adequate ventilation', why: 'Oxygen is not enough if the breaths are too slow or too shallow.', crit: 'G6' },
  { id: 'chestinj', phase: 'primary', sub: 'B', title: 'Manage injuries that compromise breathing', why: 'A hole in the chest gets sealed now, not during the head-to-toe.', crit: 'G7' },
  { id: 'pulse', phase: 'primary', sub: 'C', title: 'Check the pulse', why: 'Fast and weak is an early sign of shock.' },
  { id: 'skin', phase: 'primary', sub: 'C', title: 'Check skin color, temperature and condition', why: 'Pale, cool and moist skin shows shock before the blood pressure falls.' },
  { id: 'bleeding', phase: 'primary', sub: 'C', title: 'Assess and control major bleeding', why: 'Look under and behind the patient. Clothing hides blood.', crit: 'G7' },
  { id: 'shock', phase: 'primary', sub: 'C', title: 'Start shock management', why: 'Flat and warm. Cold blood does not clot well.', crit: 'G7' },

  { id: 'transport', phase: 'transport', title: 'Set priority and make the transport decision', why: 'The most common way good candidates fail is never saying "transport."', crit: 'G1' },

  { id: 'vitals', phase: 'history', title: 'Obtain baseline vital signs', why: 'Name all three: blood pressure, pulse, respirations. A partner can take them.' },
  { id: 'sample', phase: 'history', title: 'Attempt a SAMPLE history', why: 'Trying is what scores. If the patient cannot answer, ask a bystander.' },

  { id: 'scalp', phase: 'secondary', sub: 'Head', title: 'Inspect and palpate scalp and ears', why: 'Hair hides cuts. Fluid from an ear suggests a skull fracture.' },
  { id: 'eyes', phase: 'secondary', sub: 'Head', title: 'Assess the eyes', why: 'Unequal pupils suggest pressure on the brain.' },
  { id: 'face', phase: 'secondary', sub: 'Head', title: 'Inspect mouth, nose and face', why: 'Loose teeth and new bleeding threaten the airway you just cleared.' },
  { id: 'trachea', phase: 'secondary', sub: 'Neck', title: 'Check the position of the trachea', why: 'A shifted trachea is a late sign of tension pneumothorax.' },
  { id: 'jvd', phase: 'secondary', sub: 'Neck', title: 'Check the jugular veins', why: 'Bulging veins mean blood cannot get back into the heart.' },
  { id: 'cspine', phase: 'secondary', sub: 'Neck', title: 'Palpate the cervical spine', why: 'Do it before the collar goes on.' },
  { id: 'chestlook', phase: 'secondary', sub: 'Chest', title: 'Inspect the chest', why: 'Look, feel, listen: three separate points.' },
  { id: 'chestfeel', phase: 'secondary', sub: 'Chest', title: 'Palpate the chest', why: 'Your hands find broken ribs and trapped air that your eyes miss.' },
  { id: 'chestlisten', phase: 'secondary', sub: 'Chest', title: 'Auscultate the chest', why: 'The stethoscope point is easy to forget.' },
  { id: 'abdomen', phase: 'secondary', sub: 'Abdomen and pelvis', title: 'Inspect and palpate the abdomen', why: 'Firm or tender can mean bleeding you cannot see.' },
  { id: 'pelvis', phase: 'secondary', sub: 'Abdomen and pelvis', title: 'Assess the pelvis', why: 'Press gently, once. A broken pelvis can hide a fatal bleed.' },
  { id: 'genital', phase: 'secondary', sub: 'Abdomen and pelvis', title: 'Verbalize checking the genitalia', why: 'Say it, do not do it. It is a free point.' },
  { id: 'legL', phase: 'secondary', sub: 'Legs', title: 'Assess the left leg', why: 'Inspect, palpate, then motor, sensation and circulation. One point per leg.' },
  { id: 'legR', phase: 'secondary', sub: 'Legs', title: 'Assess the right leg', why: 'Inspect, palpate, then motor, sensation and circulation. One point per leg.' },
  { id: 'armL', phase: 'secondary', sub: 'Arms', title: 'Assess the left arm', why: 'Inspect, palpate, then motor, sensation and circulation. One point per arm.' },
  { id: 'armR', phase: 'secondary', sub: 'Arms', title: 'Assess the right arm', why: 'Inspect, palpate, then motor, sensation and circulation. One point per arm.' },
  { id: 'backup', phase: 'secondary', sub: 'Back', title: 'Inspect and palpate the upper back', why: 'Half the body is underneath. This is where a second wound hides.' },
  { id: 'backlow', phase: 'secondary', sub: 'Back', title: 'Inspect and palpate the lower back and buttocks', why: 'A separate point from the upper back. Say both.' },
  { id: 'wounds', phase: 'secondary', sub: 'Injuries', title: 'Manage secondary injuries and wounds', why: 'Everything you found and have not fixed yet.' },

  { id: 'reassess', phase: 'reassess', title: 'Show how and when to reassess', why: 'Say what you repeat and how often.' },
];

export const STEP = Object.fromEntries(STEPS.map((s, i) => [s.id, { ...s, n: i + 1 }]));

export const CRITICALS = {
  G1: 'Did not call for transport within 10 minutes',
  G2: 'Did not take or verbalize PPE precautions',
  G3: 'Did not determine scene safety before approaching',
  G4: 'Did not provide spinal protection when it was indicated',
  G5: 'Did not provide oxygen in line with AHA guidelines',
  G6: 'Did not assess or provide adequate ventilation',
  G7: 'Did not find or manage an airway, breathing, bleeding or shock problem',
  G8: 'Did not separate immediate transport from continued care on scene',
  G9: 'Gave other care before managing airway, breathing, bleeding or shock',
  G10: 'Did not manage the patient as a competent EMT',
  G11: 'Showed unacceptable affect toward the patient or others',
  G12: 'Used or ordered a dangerous or inappropriate intervention',
  G13: 'Earned fewer than 33 points',
};
// The app cannot see how you treat people, so these two stay with a human observer.
export const HUMAN_ONLY = ['G10', 'G11'];

// Vitals, history and head-to-toe wait until life threats are managed.
export const AFTER_ABC = ['history', 'secondary'];
// Steps that may be done at any point inside a phase, once there is something to treat.
export const FLOAT = { wounds: 'secondary' };
// Which phase the unscored moves belong to.
export const MOVES = { '@approach': 'primary', '@roll': 'secondary' };
// After these phases Learn asks for them back from memory.
export const RECALL = { scene: 'scene', transport: 'primary', secondary: 'secondary' };
export const monitor = (run) => (run.acted.has('vitals')
  ? [['BP', run.sc.vitals.bp], ['Pulse', run.sc.vitals.hr], ['Resp', run.sc.vitals.rr]] : []);

// Order used by Learn and Practice. Steps inside one group can go in any order.
// '@' entries are moves that score nothing but have to happen.
// ask = first nudge. tell = shown after a second miss.
export const SEQUENCE = [
  { steps: ['ppe'], ask: 'What protects you before you do anything else?', tell: 'Gloves and eye protection come first. Open the kit.' },
  { steps: ['safe'], ask: 'You are protected. Do you know you can walk in?', tell: 'Ask the examiner if the scene is safe.' },
  { steps: ['moi', 'patients', 'ems', 'spine'], ask: 'Size-up is not finished. What happened, how many are hurt, who else do you need, could the spine be injured?', tell: 'Four things finish the size-up: mechanism, number of patients, extra EMS, spine.' },
  { steps: ['@approach'], ask: 'Size-up is done. Where do you go now?', tell: 'Tap the manikin and approach.' },
  { steps: ['impression'], ask: 'You just arrived. What do you see at first glance?', tell: 'Look the patient over and state your general impression.' },
  { steps: ['loc', 'complaint'], ask: 'Is the patient awake, and what is the main problem?', tell: 'Talk to the patient: responsiveness, then chief complaint and life threats.' },
  { steps: ['airway'], ask: 'A comes first. Is air getting in?', tell: 'Go to the head and assess the airway.' },
  { steps: ['adjunct'], ask: 'Still on A. Will this airway stay open without help?', tell: 'Decide on an adjunct: place one, or say that none is needed.' },
  { steps: ['breathing'], ask: 'Now B. How is the patient breathing?', tell: 'Go to the chest and assess rate, depth and effort.' },
  { steps: ['oxygen', 'ventilation', 'chestinj'], ask: 'Still on B. Oxygen, big enough breaths, chest injury: which is left?', tell: 'B has three more points: oxygen, adequate ventilation, and any injury that affects breathing.' },
  { steps: ['pulse', 'skin', 'bleeding'], ask: 'Now C. Pulse, skin, major bleeding: which is left?', tell: 'C needs a pulse check, a skin check and a sweep for major bleeding.' },
  { steps: ['shock'], ask: 'You know the pulse and the skin. What does this body need now?', tell: 'Start shock care: flat and warm. Look in the kit.' },
  { steps: ['transport'], ask: 'ABCs are done. What does the clock demand?', tell: 'Get on the radio: set the priority and call for transport.' },
  { steps: ['vitals', 'sample'], ask: 'Transport is called. What baseline do you need?', tell: 'Have your partner take vitals, and take a SAMPLE history.' },
  { steps: ['scalp', 'eyes', 'face'], ask: 'Head-to-toe. Where does it start?', tell: 'Start with the head: scalp and ears, eyes, then mouth, nose and face.' },
  { steps: ['trachea', 'jvd', 'cspine'], ask: 'Head is done. What is right below it?', tell: 'Neck: trachea, jugular veins, cervical spine.' },
  { steps: ['chestlook', 'chestfeel', 'chestlisten'], ask: 'Neck is done. Three ways to check the next region.', tell: 'Chest: look, feel, listen.' },
  { steps: ['abdomen', 'pelvis', 'genital'], ask: 'Below the chest, three checks.', tell: 'Abdomen, pelvis, and verbalize the genitalia.' },
  { steps: ['legL', 'legR'], ask: 'Which limbs come first on this sheet?', tell: 'Legs before arms. One point for each leg.' },
  { steps: ['armL', 'armR'], ask: 'Legs are done. Which limbs are left?', tell: 'Both arms, one point each.' },
  { steps: ['@roll'], ask: 'Half the patient is still hidden. How do you see it?', tell: 'Look the patient over and choose the log-roll.' },
  { steps: ['backup', 'backlow'], ask: 'The back scores in two parts.', tell: 'Upper back, then lower back and buttocks.' },
  { steps: ['wounds'], ask: 'What did you find that still needs care?', tell: 'Open the kit and treat the injuries you found in the head-to-toe.' },
  { steps: ['reassess'], ask: 'One point left. What do you repeat, and how often?', tell: 'Look the patient over and choose how often to reassess.' },
];

// Where things are. Regions are on the body, tools sit beside it.
export const TARGETS = {
  examiner: { name: 'Examiner', view: 'scene' },
  victim: { name: 'Patient', view: 'scene' },
  look: { name: 'Look over', view: 'patient' },
  talk: { name: 'Talk', view: 'patient' },
  partner: { name: 'Partner', view: 'both' },
  radio: { name: 'Radio', view: 'both' },
  kit: { name: 'Kit', view: 'both' },
  head: { name: 'Head', view: 'patient' },
  neck: { name: 'Neck', view: 'patient' },
  chest: { name: 'Chest', view: 'patient' },
  belly: { name: 'Abdomen', view: 'patient' },
  hips: { name: 'Pelvis', view: 'patient' },
  armL: { name: 'Left arm', view: 'patient' },
  armR: { name: 'Right arm', view: 'patient' },
  legL: { name: 'Left leg', view: 'patient' },
  legR: { name: 'Right leg', view: 'patient' },
  upperback: { name: 'Upper back', view: 'back' },
  lowerback: { name: 'Lower back and buttocks', view: 'back' },
};

// verb picks the icon. in = where it can be used. cost = seconds it takes on a real patient.
// no = what the app says when the action does not fit this patient.
// say and reply can be overridden by a scenario.
const A = (id, target, verb, label, extra = {}) => ({ id, target, verb, label, cost: 3, in: 'patient', ...extra });

export const ACTIONS = [
  // Before you approach
  A('ppe', 'kit', 'treat', 'Put on gloves and eye protection', { in: 'both', say: 'BSI. I have gloves and eye protection on.', reply: 'Noted.' }),
  A('glovesonly', 'kit', 'treat', 'Put on gloves only', { in: 'scene', no: 'Gloves alone are not enough. Blood splashes, so say both: gloves and eye protection.' }),
  A('safe', 'examiner', 'say', 'Ask if the scene is safe', { in: 'scene', say: 'Is my scene safe?', reply: 'The scene is safe.' }),
  A('assumesafe', 'examiner', 'say', 'Say nothing, the room is obviously safe', { in: 'scene', no: 'It scores only if you ask. Walking up without asking fails the station.' }),
  A('moi', 'examiner', 'say', 'Ask for the mechanism of injury', { in: 'scene', say: 'What is the mechanism of injury?' }),
  A('askinjury', 'examiner', 'say', 'Ask what injuries the patient has', { in: 'scene', no: 'The examiner will not tell you. You find the injuries yourself.' }),
  A('patients', 'examiner', 'say', 'Ask how many patients there are', { in: 'scene', say: 'How many patients do I have?', reply: 'You have one patient.' }),
  A('approach', 'victim', 'move', 'Approach the patient', { in: 'scene', say: 'I am approaching the patient.', reply: 'You are at the patient\u2019s side.' }),

  // Radio
  A('ems', 'radio', 'say', 'Request additional EMS help', { in: 'both', say: 'I am requesting additional EMS to the scene.', reply: 'Additional EMS is on the way.' }),
  A('emsno', 'radio', 'say', 'Say that no extra help is needed', { in: 'scene', no: 'This is a serious mechanism. Ask for help early, before you are busy.' }),
  A('transport', 'radio', 'say', 'Set high priority and call for transport now', { in: 'both', say: 'This patient is high priority. I am calling for immediate transport.', reply: 'Your partners are bringing the stretcher. Transport has been called.' }),
  A('stay', 'radio', 'say', 'Finish the full exam here before transport', { no: 'This patient has a life threat. The head-to-toe happens on the way.', crit: 'G8' }),

  // Partner
  A('spinehold', 'partner', 'say', 'Hold manual stabilization of the head and neck', { in: 'both', say: 'Partner, hold manual stabilization of the head and neck.', reply: 'Your partner is holding the head in line.' }),
  A('spineno', 'partner', 'say', 'Say that spinal precautions are not indicated', { in: 'both', no: 'This mechanism can injure the spine. Hold the head and neck until you know more.' }),
  A('collar', 'partner', 'treat', 'Apply a cervical collar', { after: 'cspine', afterWhy: 'Not yet. You cannot examine a neck that is already inside a collar.', afterNote: 'The collar went on before you examined the neck.', say: 'Neck is assessed. Partner, apply the collar and keep holding.', reply: 'The collar is on. Your partner keeps holding the head.' }),
  A('vitals', 'partner', 'say', 'Get blood pressure, pulse and respirations', { cost: 12, say: 'Partner, get me a blood pressure, a pulse and respirations.' }),

  // Look over
  A('impression', 'look', 'look', 'State your general impression', {}),
  A('sweep', 'look', 'feel', 'Sweep head to toe for major bleeding', { cost: 5, say: 'I am checking for major bleeding, including under the patient.' }),
  A('roll', 'look', 'move', 'Log-roll to see the back', { cost: 8, say: 'On my count, we log-roll the patient, keeping the head in line.', reply: 'The patient is on their side. You can see the back.' }),
  A('reassess5', 'look', 'look', 'Reassess every 5 minutes', { say: 'I will repeat the primary survey, vital signs and my treatments every 5 minutes, and any time something changes.', reply: 'Correct for an unstable patient.' }),
  A('reassess15', 'look', 'look', 'Reassess every 15 minutes', { no: 'Fifteen minutes is for stable patients. This one is unstable: every 5.' }),

  // Talk
  A('loc', 'talk', 'say', 'Check responsiveness (AVPU)', { say: 'Hello, I am an EMT. Can you hear me? What is your name?' }),
  A('complaint', 'talk', 'say', 'Find the chief complaint and life threats', { say: 'What is bothering you the most?' }),
  A('sample', 'talk', 'say', 'Take a SAMPLE history', { cost: 15, say: 'Signs and symptoms? Allergies? Medications? Past medical history? Last oral intake? Events leading up to this?' }),
  A('reassure', 'talk', 'say', 'Explain what you are doing', { cost: 2, free: true, say: 'I am going to check you over and take good care of you. Try not to move.', reply: 'Good. The examiner is also watching how you treat people.' }),

  // Head
  A('airwaycheck', 'head', 'look', 'Look in the mouth, listen for air movement', { say: 'I am checking that the airway is open and clear.' }),
  A('jaw', 'head', 'feel', 'Open the airway with a jaw thrust', { say: 'I am opening the airway with a jaw thrust to protect the neck.', no: 'The patient is talking, so the airway is already open. Just check that it is clear.' }),
  A('tilt', 'head', 'feel', 'Open the airway with a head tilt, chin lift', { no: 'The patient is talking, so the airway is already open. Just check that it is clear.' }),
  A('noadjunct', 'head', 'say', 'Say that no airway adjunct is needed', { say: 'The patient is speaking and controls the airway. No adjunct is indicated.', reply: 'Agreed. The airway stays open on its own.' }),
  A('scalp', 'head', 'feel', 'Inspect and palpate scalp and ears', { say: 'I am checking the scalp and ears for bleeding, deformity and fluid.', reply: 'No cuts, swelling or soft spots. Ears are clear.' }),
  A('eyes', 'head', 'look', 'Check the pupils', { say: 'Pupils: are they equal, round and reactive to light?', reply: 'Equal, round and reactive.' }),
  A('face', 'head', 'look', 'Inspect mouth, nose and face', { say: 'I am checking the mouth, nose and face for bleeding, loose teeth and instability.', reply: 'Face is stable. No bleeding, no loose teeth.' }),

  // Neck
  A('trachea', 'neck', 'feel', 'Check the position of the trachea', { say: 'Is the trachea midline?', reply: 'Midline.' }),
  A('jvd', 'neck', 'look', 'Check the jugular veins', { say: 'Any jugular vein distention?', reply: 'Veins are flat.' }),
  A('cspine', 'neck', 'feel', 'Palpate the cervical spine', { say: 'I am feeling the cervical spine for tenderness and deformity.', reply: 'No tenderness, no step-offs.' }),
  A('carotid', 'neck', 'feel', 'Check the carotid pulse', { same: 'pulse', say: 'I am checking the carotid pulse: rate, rhythm and quality.' }),

  // Chest
  A('breathing', 'chest', 'look', 'Expose the chest and assess breathing', { cost: 5, say: 'I am exposing the chest. What are the rate, depth and quality of breathing?' }),
  A('ventok', 'chest', 'say', 'Say that breaths are deep enough, no assist needed', { say: 'Chest rise is adequate. No assistance needed now. I will keep watching it.' , reply: 'Agreed. Chest rise is adequate for now.' }),
  A('chestclear', 'chest', 'say', 'Say that no chest injury affects breathing', { say: 'I see no injury that compromises breathing.', reply: 'Correct.' }),
  A('chestlook', 'chest', 'look', 'Inspect the chest', { say: 'I am inspecting the chest for wounds, bruising and uneven movement.', reply: 'No wounds. Both sides move together.' }),
  A('chestfeel', 'chest', 'feel', 'Palpate the chest', { say: 'I am palpating the ribs and sternum for tenderness, instability and crepitus.', reply: 'Stable. No tenderness or crepitus.' }),
  A('chestlisten', 'chest', 'listen', 'Listen to breath sounds', { say: 'I am listening to both sides. Are breath sounds present and equal?', reply: 'Present and equal on both sides.' }),

  // Abdomen and pelvis
  A('abdomen', 'belly', 'feel', 'Inspect and palpate all four quadrants', { say: 'I am inspecting and palpating all four quadrants of the abdomen.', reply: 'Soft, no tenderness.' }),
  A('abdlisten', 'belly', 'listen', 'Listen for bowel sounds', { cost: 10, no: 'Bowel sounds do not change trauma care, and they burn time. Inspect and palpate.' }),
  A('pelvis', 'hips', 'feel', 'Press on the pelvis gently, once', { say: 'I am checking the pelvis for stability with gentle pressure.', reply: 'Stable, no pain.' }),
  A('pelvisrock', 'hips', 'feel', 'Rock the pelvis back and forth', { no: 'Never rock a pelvis. If it is broken, moving it can restart the bleeding.', crit: 'G12' }),
  A('genital', 'hips', 'say', 'Verbalize checking the genitalia', { say: 'I would check the genitalia and perineum for injury and bleeding.', reply: 'No injury, no bleeding.' }),

  // Limbs
  A('legL', 'legL', 'feel', 'Inspect, palpate, check motor, sensation, circulation', { cost: 5, say: 'Left leg: inspect, palpate, then motor, sensation and circulation.', reply: 'No injury. Moves, feels, pulse present.' }),
  A('legR', 'legR', 'feel', 'Inspect, palpate, check motor, sensation, circulation', { cost: 5, say: 'Right leg: inspect, palpate, then motor, sensation and circulation.', reply: 'No injury. Moves, feels, pulse present.' }),
  A('armL', 'armL', 'feel', 'Inspect, palpate, check motor, sensation, circulation', { cost: 5, say: 'Left arm: inspect, palpate, then motor, sensation and circulation.', reply: 'No injury. Moves, feels, pulse present.' }),
  A('armR', 'armR', 'feel', 'Inspect, palpate, check motor, sensation, circulation', { cost: 5, say: 'Right arm: inspect, palpate, then motor, sensation and circulation.', reply: 'No injury. Moves, feels, pulse present.' }),
  A('pulse', 'armL', 'feel', 'Check the radial pulse', { say: 'I am checking the pulse: rate, rhythm and quality.' }),
  A('radialR', 'armR', 'feel', 'Check the radial pulse', { same: 'pulse', say: 'I am checking the pulse: rate, rhythm and quality.' }),
  A('skin', 'armL', 'look', 'Check skin color, temperature and condition', { say: 'What are the skin color, temperature and condition?' }),
  A('skinR', 'armR', 'look', 'Check skin color, temperature and condition', { same: 'skin', say: 'What are the skin color, temperature and condition?' }),

  // Back
  A('backup', 'upperback', 'feel', 'Inspect and palpate the upper back', { in: 'back', say: 'I am checking the posterior thorax for wounds, tenderness and deformity.', reply: 'No wounds, no deformity.' }),
  A('backlow', 'lowerback', 'feel', 'Inspect and palpate the lower back and buttocks', { in: 'back', say: 'I am checking the lumbar area and buttocks.', reply: 'No wounds, no deformity.' }),

  // Kit
  A('suction', 'kit', 'treat', 'Suction the mouth', { bag: 'Airway', say: 'I am suctioning the mouth, no more than 10 to 15 seconds.', no: 'The mouth is clear. There is nothing to suction.' }),
  A('opa', 'kit', 'treat', 'Oral airway (OPA)', { bag: 'Airway', say: 'No gag reflex. I am measuring and inserting an oral airway.', no: 'This patient has a gag reflex. An oral airway would make them vomit.', crit: 'G12' }),
  A('npa', 'kit', 'treat', 'Nasal airway (NPA)', { bag: 'Airway', no: 'This patient keeps the airway open without help. An adjunct is not indicated.' }),
  A('nrb', 'kit', 'treat', 'Non-rebreather mask, 15 L/min', { bag: 'Breathing', say: 'Oxygen by non-rebreather at 15 liters per minute.', reply: 'Oxygen is flowing. The reservoir bag stays full.' }),
  A('nc', 'kit', 'treat', 'Nasal cannula, 2 L/min', { bag: 'Breathing', no: 'That is too little oxygen for a trauma patient with signs of shock.' }),
  A('bvm', 'kit', 'treat', 'Bag-valve mask, 15 L/min', { bag: 'Breathing', say: 'I am ventilating with a bag-valve mask at 15 liters, one breath every 5 to 6 seconds, watching the chest rise.', no: 'This patient is moving enough air alone. Give oxygen by mask and keep watching.' }),
  A('seal', 'kit', 'treat', 'Occlusive chest dressing', { bag: 'Bleeding and wounds', say: 'I am covering the wound with an occlusive dressing, sealed on three sides.', no: 'There is no open chest wound to seal.' }),
  A('bulky', 'kit', 'treat', 'Tape a bulky dressing over loose ribs', { bag: 'Bleeding and wounds', no: 'There is no loose section of ribs. And Connecticut\u2019s protocol says not to splint the chest.' }),
  A('pressure', 'kit', 'treat', 'Direct pressure with a dressing', { bag: 'Bleeding and wounds', say: 'I am applying firm direct pressure with a dressing.', no: 'You have not found major bleeding that needs pressure.' }),
  A('tourniquet', 'kit', 'treat', 'Tourniquet', { prefer: 'pressure', preferNote: 'You went straight to a tourniquet. Connecticut\u2019s bleeding sheet expects direct pressure first.', bag: 'Bleeding and wounds', say: 'Tourniquet 2 to 3 inches above the wound, not over a joint, tight until the bleeding stops. I am noting the time.', no: 'A tourniquet is for major limb bleeding that you cannot control. There is none here.', crit: 'G12' }),
  A('dress', 'kit', 'treat', 'Dress a minor wound', { bag: 'Bleeding and wounds', say: 'I am dressing and bandaging the minor wound.', no: 'You have not found a minor wound that needs a dressing.' }),
  A('splint', 'kit', 'treat', 'Splint an injured limb', { bag: 'Bones and shock', cost: 8, say: 'I am splinting the injury, and checking pulse, motor and sensation before and after.', no: 'You have not found a limb injury that needs a splint.' }),
  A('binder', 'kit', 'treat', 'Pelvic binder', { bag: 'Bones and shock', cost: 6, say: 'The pelvis is unstable. I am applying a pelvic binder.', no: 'You have not found an unstable pelvis.' }),
  A('blanket', 'kit', 'treat', 'Keep flat and cover with a blanket', { bag: 'Bones and shock', say: 'I am treating for shock: patient flat on the back, covered to keep warm.', reply: 'The patient is flat and covered.' }),
  A('legsup', 'kit', 'treat', 'Raise the legs', { bag: 'Bones and shock', no: 'Raising the legs is not recommended in trauma. Keep the patient flat and warm.' }),
];

export const ACTION = Object.fromEntries(ACTIONS.map((a) => [a.id, a]));

// Default way to earn each step: a list of alternatives, each a list of actions.
export const ACCEPT = Object.fromEntries(STEPS.map((s) => [s.id, [[s.id]]]));
Object.assign(ACCEPT, {
  spine: [['spinehold']],
  airway: [['airwaycheck']],
  adjunct: [['noadjunct']],
  oxygen: [['nrb']],
  ventilation: [['ventok']],
  chestinj: [['chestclear']],
  bleeding: [['sweep']],
  shock: [['blanket']],
  wounds: [['dress']],
  reassess: [['reassess5']],
  '@approach': [['approach']],
  '@roll': [['roll']],
});

// Headings inside a tool's list, in this order.
export const BAGS = ['', 'Airway', 'Breathing', 'Bleeding and wounds', 'Bones and shock'];

// Chunks for the "put it in order" drills.
export const ORDER_SETS = [
  { id: 'big', name: 'The big picture', hint: 'Six phases, start to finish.', items: PHASES.map((p) => p.name) },
  { id: 'scene', name: 'Scene size-up', hint: 'Everything before you touch the patient.', items: ['PPE', 'Scene safety', 'Mechanism of injury', 'Number of patients', 'Additional EMS', 'Spinal stabilization'] },
  { id: 'primary', name: 'Primary survey', hint: 'From first glance to the transport call.', items: ['General impression', 'Responsiveness', 'Chief complaint and life threats', 'Airway', 'Breathing', 'Circulation', 'Transport decision'] },
  { id: 'abc', name: 'Inside A, B and C', hint: 'The ten points that find the life threat.', items: ['Open and assess airway', 'Adjunct if indicated', 'Assess breathing', 'Oxygen', 'Adequate ventilation', 'Chest injuries', 'Pulse', 'Skin', 'Major bleeding', 'Shock management'] },
  { id: 'secondary', name: 'Head-to-toe', hint: 'Eight regions, legs before arms.', items: ['Head', 'Neck', 'Chest', 'Abdomen and pelvis', 'Legs', 'Arms', 'Back', 'Remaining wounds'] },
];
