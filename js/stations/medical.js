// Medical assessment station: the 42 scored steps, the critical criteria,
// the order they belong in, and every action a candidate can take.
// Source: CT DPH OEMS "2020 EMR and EMT Psychomotor Skill Sheets", medical sheet.
// Step names are paraphrased. Point values and margins are the sheet's.

export const META = {
  id: 'medical',
  name: 'Medical assessment',
  short: 'Medical',
  blurb: 'Interview the patient, take real vital signs, treat, and give a report.',
  total: 42,
  pass: 33,
  limit: 900, // seconds
  toPass: 'earn at least 33 of 42 points, call for transport within 15 minutes, and finish with an accurate verbal report. Some mistakes fail you at once, whatever your score, such as skipping PPE or leaving out the report.',
  codes: {
    late: 'F1', ppe: 'F2', safe: 'F3', oxygen: 'F4', must: 'F5', priority: 'F6', first: 'F7', danger: 'F8', report: 'F9', points: 'F12',
  },
};

// Read by the examiner before the clock starts. Paraphrased from the candidate
// instructions in the CT DPH OEMS psychomotor exam manual.
export const INSTRUCTIONS = [
  'This is the medical assessment station. You have 15 minutes to assess and interview this patient, and to voice-treat every condition you find.',
  'Work as you would in the field, and talk to your patient. Tell me everything you are assessing.',
  'You must actually take the blood pressure, pulse and respirations, and tell me what you get. I will then give you the numbers for this patient. You have two partners trained to your level. They do what you tell them to do.',
];
export const READY = 'Do you have any questions? Then you may begin.';

export const PHASES = [
  { id: 'scene', name: 'Scene size-up', short: 'Scene' },
  { id: 'primary', name: 'Primary survey', short: 'Primary' },
  { id: 'transport', name: 'Transport decision', short: 'Transport' },
  { id: 'history', name: 'History', short: 'History' },
  { id: 'exam', name: 'Focused exam and vitals', short: 'Exam' },
  { id: 'treat', name: 'Treat, reassess, report', short: 'Treat' },
];

const focusWhy = 'Five points for examining what the complaint involves. Check the affected system, not the whole body.';
const clarWhy = 'Two points for asking about related symptoms. They are easy to skip after OPQRST.';

export const STEPS = [
  { id: 'ppe', phase: 'scene', title: 'Take PPE precautions', why: 'First words, every station. Missing it is an automatic fail.', crit: 'F2' },
  { id: 'safe', phase: 'scene', title: 'Determine the scene is safe', why: 'Ask before you walk in. Approaching first is an automatic fail.', crit: 'F3' },
  { id: 'noi', phase: 'scene', title: 'Determine the nature of illness', why: 'Why were you called? It tells you which system to think about.' },
  { id: 'patients', phase: 'scene', title: 'Determine the number of patients', why: 'Ask every time. Gas or food can make a whole household sick.' },
  { id: 'ems', phase: 'scene', title: 'Request additional EMS if needed', why: 'Advanced providers carry drugs you do not. Ask early.' },
  { id: 'spine', phase: 'scene', title: 'Consider spinal stabilization', why: 'No fall, no injury: say that it is not indicated. It is a free point.' },

  { id: 'impression', phase: 'primary', title: 'State your general impression', why: 'Sick or not sick, at first glance. It sets your pace.' },
  { id: 'loc', phase: 'primary', title: 'Determine responsiveness (AVPU)', why: 'Confusion is a finding. It also tells you who can give the history.' },
  { id: 'complaint', phase: 'primary', title: 'Find the chief complaint and apparent life threats', why: 'The patient\u2019s own words, plus what could kill them in the next minutes.' },
  { id: 'breathing', phase: 'primary', sub: 'A and B', title: 'Assess airway and breathing', why: 'Is it open, is it clear, and how hard is the patient working?', crit: 'F5' },
  { id: 'ventilation', phase: 'primary', sub: 'A and B', title: 'Assure adequate ventilation', why: 'Say it: enough air is moving, or you are helping.', crit: 'F5' },
  { id: 'oxygen', phase: 'primary', sub: 'A and B', title: 'Start appropriate oxygen therapy', why: 'Match it to the saturation, and name the device and the flow. The target is 94% or higher.', crit: 'F4' },
  { id: 'pulse', phase: 'primary', sub: 'C', title: 'Check the pulse', why: 'Present, fast or slow, strong or weak. The exact count comes later.' },
  { id: 'skin', phase: 'primary', sub: 'C', title: 'Check skin color, temperature and condition', why: 'Pale and diaphoretic means sick, whatever the complaint.' },
  { id: 'bleeding', phase: 'primary', sub: 'C', title: 'Assess for major bleeding', why: 'Even in a medical patient. Say it and move on.' },

  { id: 'transport', phase: 'transport', title: 'Set priority and make the transport decision', why: 'Say "transport" out loud before minute 15, or you fail.', crit: 'F1' },

  { id: 'onset', phase: 'history', sub: 'OPQRST', letter: 'O', title: 'Onset', why: 'What were you doing when it started? Sudden or gradual?' },
  { id: 'provocation', phase: 'history', sub: 'OPQRST', letter: 'P', title: 'Provocation', why: 'What makes it better or worse?' },
  { id: 'quality', phase: 'history', sub: 'OPQRST', letter: 'Q', title: 'Quality', why: 'Let the patient find the words. Do not offer them.' },
  { id: 'radiation', phase: 'history', sub: 'OPQRST', letter: 'R', title: 'Radiation', why: 'Does it stay in one place or go somewhere?' },
  { id: 'severity', phase: 'history', sub: 'OPQRST', letter: 'S', title: 'Severity', why: 'Zero to ten, so you can compare after treatment.' },
  { id: 'time', phase: 'history', sub: 'OPQRST', letter: 'T', title: 'Time', why: 'How long, and is it constant or does it come and go?' },
  { id: 'clar1', phase: 'history', sub: 'OPQRST', letter: '+', title: 'First question about related symptoms', why: clarWhy },
  { id: 'clar2', phase: 'history', sub: 'OPQRST', letter: '+', title: 'Second question about related symptoms', why: clarWhy },
  { id: 'allergies', phase: 'history', sub: 'AMPLE', letter: 'A', title: 'Allergies', why: 'Ask before you give anything.' },
  { id: 'meds', phase: 'history', sub: 'AMPLE', letter: 'M', title: 'Medications', why: 'The list tells you the history, and what you can assist with.' },
  { id: 'pmh', phase: 'history', sub: 'AMPLE', letter: 'P', title: 'Past pertinent history', why: 'Has this happened before?' },
  { id: 'lastoral', phase: 'history', sub: 'AMPLE', letter: 'L', title: 'Last oral intake', why: 'Matters for blood sugar, and for the hospital.' },
  { id: 'events', phase: 'history', sub: 'AMPLE', letter: 'E', title: 'Events leading to the illness', why: 'What was going on just before?' },

  { id: 'focus1', phase: 'exam', sub: 'Focused exam', title: 'Focused exam, first check', why: focusWhy },
  { id: 'focus2', phase: 'exam', sub: 'Focused exam', title: 'Focused exam, second check', why: focusWhy },
  { id: 'focus3', phase: 'exam', sub: 'Focused exam', title: 'Focused exam, third check', why: focusWhy },
  { id: 'focus4', phase: 'exam', sub: 'Focused exam', title: 'Focused exam, fourth check', why: focusWhy },
  { id: 'focus5', phase: 'exam', sub: 'Focused exam', title: 'Focused exam, fifth check', why: focusWhy },
  { id: 'vbp', phase: 'exam', sub: 'Vital signs', title: 'Take the blood pressure, within 10', why: 'You take it yourself. Both numbers have to be within 10 of the examiner\u2019s.' },
  { id: 'vpulse', phase: 'exam', sub: 'Vital signs', title: 'Count the pulse, within 10', why: 'Count for 15 seconds and multiply by 4, or 30 seconds and double it.' },
  { id: 'vresp', phase: 'exam', sub: 'Vital signs', title: 'Count respirations, within 5', why: 'Count for 30 seconds and double it. Do not announce that you are counting.' },
  { id: 'vqual', phase: 'exam', sub: 'Vital signs', title: 'State the quality of breathing', why: 'Rate and quality are two separate points.' },

  { id: 'fieldimp', phase: 'treat', title: 'State your field impression', why: 'Say what you think is wrong. It has to match what you found.' },
  { id: 'treat', phase: 'treat', title: 'Give the right treatment', why: 'Name the drug, the dose and the route. Check first that it is safe for this patient.' },
  { id: 'reassess', phase: 'treat', title: 'Show how and when to reassess', why: 'Say what you repeat and how often.' },
  { id: 'report', phase: 'treat', title: 'Give an accurate verbal report', why: 'It earns a point, and leaving it out fails the station.', crit: 'F9' },
];

export const STEP = Object.fromEntries(STEPS.map((s, i) => [s.id, { ...s, n: i + 1 }]));

// Steps earned by any fitting action, one point each. Scenarios list what fits.
export const POOLS = { clar: ['clar1', 'clar2'], focus: ['focus1', 'focus2', 'focus3', 'focus4', 'focus5'] };

export const CRITICALS = {
  F1: 'Did not call for transport within 15 minutes',
  F2: 'Did not take or verbalize PPE precautions',
  F3: 'Did not determine scene safety before approaching',
  F4: 'Did not provide oxygen in line with AHA guidelines',
  F5: 'Did not find or manage an airway, breathing, bleeding or shock problem',
  F6: 'Did not separate immediate transport from continued care on scene',
  F7: 'Gave other care before managing airway, breathing, bleeding or shock',
  F8: 'Ordered a dangerous or inappropriate intervention',
  F9: 'Did not give an accurate verbal report',
  F10: 'Did not manage the patient as a competent EMT',
  F11: 'Showed unacceptable affect toward the patient or others',
  F12: 'Earned fewer than 33 points',
};
export const HUMAN_ONLY = ['F10', 'F11'];
export const AFTER_ABC = ['history', 'exam'];
export const MOVES = { '@approach': 'primary' };
export const RECALL = { scene: 'scene', transport: 'primary', history: 'opqrst' };

// Groups that share a zone can be done in any order among themselves: the state
// manual allows history, focused exam and vitals in any acceptable order.
export const SEQUENCE = [
  { steps: ['ppe'], ask: 'What protects you before you do anything else?', tell: 'PPE comes first. Open the kit.' },
  { steps: ['safe'], ask: 'You are protected. Do you know you can walk in?', tell: 'Ask the examiner if the scene is safe.' },
  { steps: ['noi', 'patients', 'ems', 'spine'], ask: 'Size-up is not finished. Why were you called, how many are sick, who else do you need, could the spine be injured?', tell: 'Four things finish the size-up: nature of illness, number of patients, extra EMS, spine.' },
  { steps: ['@approach'], ask: 'Size-up is done. Where do you go now?', tell: 'Go to the patient.' },
  { steps: ['impression'], ask: 'You just arrived. What do you see at first glance?', tell: 'Look the patient over and state your general impression.' },
  { steps: ['loc', 'complaint'], ask: 'Is the patient awake, and what is the main problem?', tell: 'Talk to the patient: responsiveness, then chief complaint and life threats.' },
  { steps: ['breathing'], ask: 'A and B. Is the airway clear, and how is the patient breathing?', tell: 'Two checks: look in the mouth, then watch the chest.' },
  { steps: ['ventilation', 'oxygen'], ask: 'Still on B. Enough air? Enough oxygen?', tell: 'Say if the breaths are deep enough. Check the saturation, then decide on oxygen.' },
  { steps: ['pulse', 'skin', 'bleeding'], ask: 'Now C. Pulse, skin, major bleeding: which is left?', tell: 'C needs a pulse check, a skin check and a look for major bleeding.' },
  { steps: ['transport'], ask: 'ABCs are done. What does the clock demand?', tell: 'Get on the radio: set the priority and call for transport.' },
  { zone: 'open', steps: ['onset', 'provocation', 'quality', 'radiation', 'severity', 'time', 'clar1', 'clar2'], ask: 'Tell me more about the problem. Which letters of OPQRST are left?', tell: 'Ask the patient: finish OPQRST, then ask two questions about related symptoms.' },
  { zone: 'open', steps: ['allergies', 'meds', 'pmh', 'lastoral', 'events'], ask: 'Now the background. Which letters of AMPLE are left?', tell: 'Ask the patient: allergies, medications, past history, last oral intake, events.' },
  { zone: 'open', steps: ['focus1', 'focus2', 'focus3', 'focus4', 'focus5'], ask: 'Which body system does this complaint point to? Examine it.', tell: 'Examine the parts that go with the complaint. You need five checks.' },
  { zone: 'open', steps: ['vbp', 'vpulse', 'vresp', 'vqual'], ask: 'What does the hospital always want to hear in numbers?', tell: 'Blood pressure and pulse on the arm. Rate and quality of breathing on the chest.' },
  { steps: ['fieldimp'], ask: 'You have the story, the exam and the vitals. What do you think it is?', tell: 'Look the patient over and state your field impression.' },
  { steps: ['treat'], ask: 'What can an EMT do for that?', tell: 'Open the kit and give the treatment that fits.' },
  { steps: ['reassess'], ask: 'You treated. What do you repeat, and how often?', tell: 'Look the patient over and choose how often to reassess.' },
  { steps: ['report'], ask: 'Someone is waiting to take over. What do they need?', tell: 'Get on the radio and give your verbal report.' },
];

export const TARGETS = {
  examiner: { name: 'Examiner', view: 'scene' },
  victim: { name: 'Patient', view: 'scene' },
  look: { name: 'Look over', view: 'patient' },
  talk: { name: 'Patient', view: 'patient' },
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
};

export const BAGS = ['', 'First contact', 'About this problem', 'Background', 'First glance', 'Field impression', 'Reassess', 'Airway and oxygen', 'Tests', 'Medications', 'Position'];

const A = (id, target, verb, label, extra = {}) => ({ id, target, verb, label, cost: 3, in: 'patient', ...extra });
// asks: 'patient' means only the patient can answer; 'history' can come from a relative.
const Q = (id, label, extra = {}) => A(id, 'talk', 'say', label, { bag: 'About this problem', asks: 'history', say: label, ...extra });
// soft: fair to check on anyone. It scores only when it fits the complaint.
const E = (id, target, verb, label, say, reply, extra = {}) => A(id, target, verb, label, { soft: true, say, reply, ...extra });

export const ACTIONS = [
  // Before you approach
  A('ppe', 'kit', 'treat', 'Put on PPE (gloves, eye protection, etc.)', { in: 'both', say: 'BSI. My PPE is on.', reply: 'Noted.' }),
  A('safe', 'examiner', 'say', 'Ask if the scene is safe', { in: 'scene', say: 'Is my scene safe?', reply: 'Your scene is safe.' }),
  A('assumesafe', 'examiner', 'say', 'Say nothing, the room is obviously safe', { in: 'scene', no: 'It scores only if you ask. Walking up without asking fails the station.' }),
  A('noi', 'examiner', 'say', 'Ask for the nature of illness', { in: 'scene', say: 'What is the nature of illness?' }),
  A('patients', 'examiner', 'say', 'Ask how many patients there are', { in: 'scene', say: 'How many patients do I have?', reply: 'You have one patient.' }),
  A('askdiag', 'examiner', 'say', 'Ask what is wrong with the patient', { in: 'scene', no: 'The examiner will not name the problem. You ask for the nature of illness and find out the rest yourself.' }),
  A('approach', 'victim', 'move', 'Approach the patient', { in: 'scene', say: 'I am approaching the patient.', reply: 'You are at the patient\u2019s side.' }),

  // Radio
  A('ems', 'radio', 'say', 'Request additional EMS help', { in: 'both', say: 'I am requesting an advanced life support unit.', reply: 'An advanced unit is on the way.' }),
  A('emsno', 'radio', 'say', 'Say that no extra help is needed', { in: 'scene', no: 'You do not know that yet. Ask early, you can always cancel.' }),
  A('transport', 'radio', 'say', 'Set high priority and call for transport now', { in: 'both', say: 'This patient is high priority. I am calling for transport and will continue my assessment on the way.', reply: 'Transport has been called. Continue your assessment.' }),
  A('stay', 'radio', 'say', 'Finish the full interview here before transport', { no: 'This patient is seriously ill. Call now, and do the interview while transport is arranged.', crit: 'F6' }),
  A('strokealert', 'radio', 'say', 'Call a stroke alert with the time last normal', { say: 'Stroke alert.', no: 'Nothing here points to a stroke.' }),
  A('report', 'radio', 'say', 'Give your verbal report', { form: 'report', cost: 20, reply: 'Thank you. We are ready for your patient.' }),

  // Partner
  A('spineno', 'partner', 'say', 'Say that spinal precautions are not indicated', { in: 'both', say: 'There is no fall or injury. I considered the spine, and precautions are not indicated.', reply: 'Agreed.' }),
  A('spinehold', 'partner', 'say', 'Hold manual stabilization of the head and neck', { in: 'both', no: 'There is no fall and no injury. Say that you considered the spine and that it is not indicated.' }),
  A('partnervitals', 'partner', 'say', 'Have your partner take the vital signs', { no: 'Not at this station. You take the vital signs yourself, and they are scored.' }),

  // Look over
  A('impression', 'look', 'look', 'State your general impression', { bag: 'First glance' }),
  A('bleeding', 'look', 'look', 'Look for major bleeding', { bag: 'First glance', say: 'I see no major bleeding.', reply: 'Correct. No bleeding.' }),
  A('reassess5', 'look', 'look', 'Reassess every 5 minutes', { bag: 'Reassess', say: 'I will repeat the primary survey, vital signs and the effect of my treatment every 5 minutes, and any time something changes.', reply: 'Correct for a high-priority patient.' }),
  A('reassess15', 'look', 'look', 'Reassess every 15 minutes', { bag: 'Reassess', no: 'Fifteen minutes is for stable patients. This one is high priority: every 5.' }),
  ...[
    ['cardiac', 'Heart attack or other acute coronary syndrome', 'a heart attack or other acute coronary syndrome'],
    ['asthma', 'Asthma attack', 'an asthma attack'],
    ['allergic', 'Severe allergic reaction (anaphylaxis)', 'a severe allergic reaction, anaphylaxis'],
    ['sugar', 'Low blood sugar', 'low blood sugar'],
    ['stroke', 'Stroke', 'a stroke'],
    ['copd', 'COPD flare-up', 'a COPD flare-up'],
    ['heartfail', 'Heart failure with fluid in the lungs', 'heart failure with fluid in the lungs'],
  ].map(([id, label, said]) => A(`imp_${id}`, 'look', 'say', label, { bag: 'Field impression', once: 'fieldimp', say: `My field impression is ${said}.`, reply: 'Noted.', no: 'Go back over what you found. It points somewhere else.' })),

  // Talk
  A('loc', 'talk', 'say', 'Check responsiveness (AVPU)', { bag: 'First contact', asks: 'patient', say: 'Hello, I am an EMT. What is your name? Do you know where you are and what day it is?' }),
  A('complaint', 'talk', 'say', 'Ask why they called today', { bag: 'First contact', asks: 'history', say: 'Why did you call us today?' }),
  A('reassure', 'talk', 'say', 'Explain what you are doing', { bag: 'First contact', cost: 2, free: true, say: 'I am going to ask you some questions and check you over. Is that all right?', reply: 'Good. The examiner is also watching how you treat people.' }),
  Q('onset', 'What were you doing when it started? Was it sudden?', { done: 'Onset' }),
  Q('provocation', 'Does anything make it better or worse?'),
  Q('quality', 'Can you describe what it feels like?'),
  Q('radiation', 'Does it stay in one place or go anywhere else?'),
  Q('severity', 'How bad is it from 0 to 10?'),
  Q('time', 'How long has it lasted? Is it constant?'),
  Q('qbreath', 'Are you having any trouble breathing?', { soft: true, reply: '\u201cNo.\u201d' }),
  Q('qnausea', 'Any nausea or vomiting?', { soft: true, reply: '\u201cNo.\u201d' }),
  Q('qdizzy', 'Do you feel dizzy or faint?', { soft: true, reply: '\u201cNo.\u201d' }),
  Q('qfever', 'Any fever or cough lately?', { soft: true, reply: '\u201cNo.\u201d' }),
  Q('qthroat', 'Does your throat feel tight? Can you swallow?', { soft: true, reply: '\u201cMy throat is fine.\u201d' }),
  Q('qtaken', 'Have you taken anything for it yet?', { soft: true, reply: '\u201cNo, nothing.\u201d' }),
  Q('qed', 'Any medicine for erectile dysfunction in the last 48 hours?', { soft: true, reply: '\u201cNo.\u201d' }),
  Q('qlastwell', 'When were you last completely normal?', { soft: true, reply: '\u201cThis morning.\u201d' }),
  Q('qpillows', 'Do you sleep propped up, or wake up short of breath?', { soft: true, reply: '\u201cNo.\u201d' }),
  Q('qfall', 'Did you fall or hit your head?', { soft: true, reply: '\u201cNo.\u201d' }),
  Q('allergies', 'Are you allergic to anything?', { bag: 'Background' }),
  Q('meds', 'What medications do you take?', { bag: 'Background' }),
  Q('pmh', 'Do you have any medical conditions? Has this happened before?', { bag: 'Background' }),
  Q('lastoral', 'When did you last eat or drink, and what was it?', { bag: 'Background' }),
  Q('events', 'What was going on before this started?', { bag: 'Background' }),

  // Head
  A('airwaycheck', 'head', 'look', 'Look in the mouth, listen for air movement', { say: 'I am checking that the airway is open and clear.' }),
  E('lips', 'head', 'look', 'Check lips and tongue for color and swelling', 'I am looking at the lips and tongue for color and swelling.', 'Lips are pink. No swelling.'),
  E('pupils', 'head', 'look', 'Check the pupils', 'Pupils: are they equal, round and reactive to light?', 'Equal, round and reactive.'),
  E('facedroop', 'head', 'look', 'Ask the patient to smile', 'Please smile for me. Is the face even on both sides?', 'The smile is even on both sides.'),
  E('speech', 'head', 'listen', 'Ask the patient to repeat a sentence', 'Please repeat after me: the sky is blue in Connecticut.', 'The words are clear.'),
  // Neck
  E('jvd', 'neck', 'look', 'Check the jugular veins', 'Any jugular vein distention?', 'Veins are flat.'),
  E('accessory', 'neck', 'look', 'Look for neck muscles pulling to breathe', 'Is the patient using neck muscles to breathe?', 'No extra effort in the neck.'),
  // Chest
  A('breathing', 'chest', 'look', 'Watch the breathing: rate, depth, effort', { say: 'I am watching the chest. How fast, how deep, and how hard is the patient working?' }),
  A('ventok', 'chest', 'say', 'Say that breaths are deep enough, no assist needed', { say: 'I see equal, bilateral chest rise with adequate volume. No assistance needed now. I will keep watching it.', reply: 'Agreed. Chest rise is adequate for now.' }),
  E('chestlisten', 'chest', 'listen', 'Listen to breath sounds', 'I am listening to both sides. Are breath sounds present, equal and clear?', 'Clear and equal on both sides.'),
  E('chestlook', 'chest', 'look', 'Inspect the chest for scars, rash, pulling-in', 'I am inspecting the chest for surgical scars, rash and skin pulling in between the ribs.', 'No scars, no rash, no pulling-in.'),
  E('chestfeel', 'chest', 'feel', 'Press on the chest: does it change the pain?', 'Does it hurt more when I press here?', '\u201cNo, that does not change anything.\u201d', { asks: 'patient' }),
  A('vresp', 'chest', 'look', 'Count respirations (vital sign)', { measure: 'rr', say: 'I am counting respirations.' }),
  A('vqual', 'chest', 'look', 'State the quality of breathing (vital sign)', { say: 'What is the quality of the breathing? Regular, labored, noisy?' }),
  // Abdomen, pelvis
  E('abdomen', 'belly', 'feel', 'Palpate all four quadrants', 'I am palpating all four quadrants of the abdomen.', 'Soft, no tenderness.'),
  A('pelvis', 'hips', 'feel', 'Press on the pelvis', { no: 'There is no injury. Leave the pelvis alone in a medical patient.' }),
  // Arms
  A('pulse', 'armL', 'feel', 'Feel for a radial pulse', { say: 'Is there a radial pulse? Is it fast or slow, strong or weak?' }),
  A('pulseR', 'armR', 'feel', 'Feel for a radial pulse', { same: 'pulse' }),
  A('skin', 'armL', 'look', 'Check skin color, temperature and condition', { say: 'What are the skin color, temperature and condition?' }),
  A('skinR', 'armR', 'look', 'Check skin color, temperature and condition', { same: 'skin' }),
  A('vbp', 'armL', 'listen', 'Take the blood pressure (vital sign)', { measure: 'bp', say: 'I am taking the blood pressure.' }),
  A('vbpR', 'armR', 'listen', 'Take the blood pressure (vital sign)', { same: 'vbp', measure: 'bp' }),
  A('vpulse', 'armL', 'feel', 'Count the pulse (vital sign)', { measure: 'hr', say: 'I am counting the pulse.' }),
  A('vpulseR', 'armR', 'feel', 'Count the pulse (vital sign)', { same: 'vpulse', measure: 'hr' }),
  E('armdrift', 'armL', 'look', 'Check arm drift and grip', 'Close your eyes and hold both arms out. Now squeeze my hands.', 'Both arms stay up. Grips are equal.'),
  E('armdriftR', 'armR', 'look', 'Check arm drift and grip', undefined, undefined, { same: 'armdrift' }),
  E('hives', 'armR', 'look', 'Look at the skin for hives or swelling', 'I am looking for hives, swelling or a sting.', 'No hives, no swelling.'),
  E('hivesL', 'armL', 'look', 'Look at the skin for hives or swelling', undefined, undefined, { same: 'hives' }),
  E('medtag', 'armR', 'look', 'Look for a medical alert tag', 'Is there a medical alert bracelet?', 'No tag.'),
  // Legs
  E('edema', 'legL', 'feel', 'Press on the ankles for swelling', 'I am checking both ankles for swelling.', 'No swelling.'),
  E('edemaR', 'legR', 'feel', 'Press on the ankles for swelling', undefined, undefined, { same: 'edema' }),

  // Kit
  A('spo2', 'kit', 'treat', 'Pulse oximeter', { bag: 'Tests', say: 'I am checking the oxygen saturation.' }),
  E('bgl', 'kit', 'treat', 'Blood glucose test', 'I am checking the blood glucose.', 'Glucose is 104.', { bag: 'Tests', cost: 8 }),
  A('nc', 'kit', 'treat', 'Nasal cannula, 4 L/min', { bag: 'Airway and oxygen', say: 'Oxygen by nasal cannula at 4 liters per minute, to keep the saturation at 94 or above.', reply: 'Oxygen is flowing.', no: 'A cannula is not enough for this patient. Use a non-rebreather at 15 liters.' }),
  A('nrb', 'kit', 'treat', 'Non-rebreather mask, 15 L/min', { bag: 'Airway and oxygen', say: 'Oxygen by non-rebreather at 15 liters per minute.', reply: 'Oxygen is flowing. The reservoir bag stays full.' }),
  A('noox', 'kit', 'say', 'Say that oxygen is not indicated', { bag: 'Airway and oxygen', say: 'Saturation is above 94 and breathing is easy. Oxygen is not indicated. I will keep monitoring.', reply: 'Agreed.', no: 'The saturation is below 94. This patient needs oxygen.' }),
  A('bvm', 'kit', 'treat', 'Bag-valve mask, 15 L/min', { bag: 'Airway and oxygen', no: 'This patient is awake and moving enough air alone.' }),
  A('aspirin', 'kit', 'treat', 'Aspirin, 324 mg chewed', { bag: 'Medications', say: 'Aspirin, 324 milligrams, chewed.', no: 'Aspirin is for suspected heart attack. Nothing here points to one.', crit: 'F8' }),
  A('nitro', 'kit', 'treat', 'Assist with nitroglycerin, 0.4 mg under the tongue', { bag: 'Medications', say: 'I am helping the patient take their own nitroglycerin, 0.4 milligrams under the tongue. I can repeat it every 3 to 5 minutes, up to 3 doses, while systolic stays above 100.', no: 'Nitroglycerin is for heart-related chest pain. Here it would only drop the pressure.', crit: 'F8' }),
  A('mdi', 'kit', 'treat', 'Assist with the patient\u2019s inhaler, 4 to 6 puffs', { bag: 'Medications', say: 'I am helping the patient use their own rescue inhaler, 4 to 6 puffs. I can repeat it every 5 minutes.', no: 'This patient has no inhaler of their own.' }),
  A('epi', 'kit', 'treat', 'Epinephrine auto-injector, 0.3 mg in the thigh', { bag: 'Medications', say: 'Epinephrine auto-injector, 0.3 milligrams, into the outer thigh.', no: 'Epinephrine is for anaphylaxis. This patient does not have it.', crit: 'F8' }),
  A('glucose', 'kit', 'treat', 'Oral glucose gel, one tube', { bag: 'Medications', say: 'The patient is awake and can swallow. Oral glucose, one tube.', no: 'The blood sugar is not low. Glucose does nothing here.' }),
  A('narcan', 'kit', 'treat', 'Naloxone, 4 mg in the nose', { bag: 'Medications', no: 'Naloxone is for opioid overdose with slow breathing. Nothing here fits.' }),
  A('headup', 'kit', 'treat', 'Raise the head 15 to 30 degrees', { bag: 'Position', say: 'I am raising the head of the stretcher 15 to 30 degrees and keeping the head and neck straight.', no: 'This patient does not need that position.' }),
  A('position', 'kit', 'treat', 'Position the patient', { bag: 'Position', cost: 2, free: true, say: 'I am helping the patient into a position of comfort.', reply: 'The patient settles.' }),
];

export const ACTION = Object.fromEntries(ACTIONS.map((a) => [a.id, a]));

export const ACCEPT = Object.fromEntries(STEPS.map((s) => [s.id, [[s.id]]]));
Object.assign(ACCEPT, {
  spine: [['spineno']],
  breathing: [['airwaycheck', 'breathing']],
  ventilation: [['ventok']],
  oxygen: [['nrb']],
  reassess: [['reassess5']],
  '@approach': [['approach']],
});
// Scenarios always say how these are earned.
for (const s of ['fieldimp', 'treat', ...POOLS.clar, ...POOLS.focus]) delete ACCEPT[s];
// Useful while that step is open, even though it scores nothing alone.
export const INFO = { spo2: 'oxygen' };

// Numbers shown on the monitor once you have them.
export const monitor = (run) => {
  const v = run.sc.vitals;
  const out = [];
  if (run.done('spo2')) out.push(['SpO\u2082', `${v.spo2}%`]);
  if (run.done('vbp')) out.push(['BP', v.bp]);
  if (run.done('vpulse')) out.push(['Pulse', v.hr]);
  if (run.done('vresp')) out.push(['Resp', v.rr]);
  if (run.done('bgl')) out.push(['Glucose', v.bgl]);
  return out;
};

export const ORDER_SETS = [
  { id: 'big', name: 'The big picture', hint: 'Six phases, start to finish.', items: PHASES.map((p) => p.name) },
  { id: 'scene', name: 'Scene size-up', hint: 'Everything before you go to the patient.', items: ['PPE', 'Scene safety', 'Nature of illness', 'Number of patients', 'Additional EMS', 'Spinal stabilization'] },
  { id: 'primary', name: 'Primary survey', hint: 'From first glance to the transport call.', items: ['General impression', 'Responsiveness', 'Chief complaint and life threats', 'Airway and breathing', 'Adequate ventilation', 'Oxygen', 'Pulse, skin, bleeding', 'Transport decision'] },
  { id: 'opqrst', name: 'OPQRST', hint: 'The story of the problem, then two more questions.', items: ['Onset', 'Provocation', 'Quality', 'Radiation', 'Severity', 'Time', 'Related symptoms'] },
  { id: 'ample', name: 'AMPLE', hint: 'The background, five points.', items: ['Allergies', 'Medications', 'Past history', 'Last oral intake', 'Events'] },
  { id: 'finish', name: 'The finish', hint: 'From the exam to the handoff.', items: ['Focused exam', 'Vital signs', 'Field impression', 'Treatment', 'Reassess', 'Verbal report'] },
];
