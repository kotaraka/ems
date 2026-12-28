import * as trauma from './trauma.js';
import * as traumaSc from './trauma-scenarios.js';
import * as medical from './medical.js';
import * as medicalSc from './medical-scenarios.js';

const make = (st, sc) => ({ ...st, SCENARIOS: sc.SCENARIOS, SCENARIO: sc.SCENARIO, DECIDE: sc.DECIDE });
export const STATIONS = { trauma: make(trauma, traumaSc), medical: make(medical, medicalSc) };
