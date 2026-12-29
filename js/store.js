// Progress, kept in this browser only.
const KEY = 'ems.v1';
const DAY = 86400000;
const WAIT = [0, 1, 3, 7, 14].map((d) => d * DAY); // days until a step is due again

const blank = () => ({ steps: {}, runs: [], drills: {}, open: {}, settings: { voice: false, trainee: true, hideWords: false } });
let data = blank();
try {
  const raw = localStorage.getItem(KEY);
  if (raw) data = { ...blank(), ...JSON.parse(raw) };
} catch { /* storage is blocked: keep going without it */ }

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* same */ }
}

export const settings = () => data.settings;
export function setSetting(k, v) { data.settings = { ...data.settings, [k]: v }; save(); }

const slot = (station, id) => data.steps[`${station}:${id}`];

// Right answers push a step further out. A miss brings it back today.
export function recordStep(station, id, ok, now = Date.now()) {
  const old = slot(station, id) ?? { box: 0, due: 0, seen: 0, miss: 0 };
  const next = { ...old, seen: old.seen + 1 };
  if (!ok) { next.box = 0; next.due = now; next.miss = old.miss + 1; } else if (now >= old.due) {
    next.box = Math.min(4, old.box + 1);
    next.due = now + WAIT[next.box];
  }
  data.steps[`${station}:${id}`] = next;
  save();
}

// new | weak | learning | solid
export function level(station, id) {
  const s = slot(station, id);
  if (!s) return 'new';
  if (s.box === 0) return 'weak';
  return s.box >= 3 ? 'solid' : 'learning';
}
export const isDue = (station, id, now = Date.now()) => {
  const s = slot(station, id);
  return !!s && s.due <= now;
};
export const weight = (station, id) => {
  const s = slot(station, id);
  return s ? (isDue(station, id) ? 100 : 0) + (4 - s.box) * 10 + Math.min(9, s.miss) : 5;
};

export function recordRun(entry) { data.runs = [...data.runs, { at: Date.now(), ...entry }].slice(-200); save(); }
export const runs = (station, mode) => data.runs.filter((r) => r.station === station && (!mode || r.mode === mode));

export function recordDrill(id, misses) {
  const best = data.drills[id];
  data.drills[id] = best === undefined ? misses : Math.min(best, misses);
  save();
}
export const drillBest = (id) => data.drills[id];

// One unfinished Learn or Practice run per station.
export const openOf = (station) => data.open[station] ?? null;
export function saveOpen(station, snap) { data.open = { ...data.open, [station]: snap }; save(); }
export function dropOpen(station) {
  if (!data.open[station]) return;
  const { [station]: _, ...rest } = data.open;
  data.open = rest;
  save();
}
const mine = (station) => (k) => k.startsWith(`${station}:`) || (station === 'trauma' && !k.includes(':'));
export const touched = (station) => !!data.open[station] || runs(station).length > 0 || Object.keys(data.steps).some(mine(station)) || Object.keys(data.drills).some(mine(station));
// As if this station had never been opened.
export function resetStation(station) {
  const is = mine(station);
  const without = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => !is(k)));
  data = { ...data, steps: without(data.steps), drills: without(data.drills), runs: data.runs.filter((r) => r.station !== station) };
  dropOpen(station);
  save();
}
