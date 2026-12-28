// Replies with a word that devices read wrong. These are recorded too.
export const SAID = {
  'say-apneic-pulse': 'The patient is unresponsive and apneic, with a weak pulse of 60.',
  'say-apneic-pulseless': 'The patient is unresponsive, apneic and pulseless.',
};
// The recorded openings: file name in audio/ and the text it reads.
export const clips = (stations) => {
  const out = {};
  for (const { META, INSTRUCTIONS, READY, SCENARIOS } of Object.values(stations)) {
    out[META.id] = INSTRUCTIONS;
    for (const sc of SCENARIOS) out[`${META.id}-${sc.id}`] = [sc.setup];
    out.ready = [READY];
  }
  for (const [name, text] of Object.entries(SAID)) out[name] = [text];
  return out;
};
export const openingOf = (station, scenario) => [station, `${station}-${scenario}`, 'ready'];
