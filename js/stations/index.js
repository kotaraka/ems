import * as trauma from './trauma.js';
import * as traumaSc from './trauma-scenarios.js';
import * as medical from './medical.js';
import * as medicalSc from './medical-scenarios.js';
import * as bvm from './bvm.js';
import * as cardiac from './cardiac.js';

const TOOLS = { scene: ['examiner', 'partner', 'radio', 'kit'], patient: ['look', 'talk', 'partner', 'radio', 'kit'] };
const EXTRA = 'Fair to check, but it scores nothing for this complaint.';
const make = (...parts) => ({ TOOLS, EXTRA, ...Object.assign({}, ...parts) });
export const STATIONS = { trauma: make(trauma, traumaSc), medical: make(medical, medicalSc), bvm: make(bvm), cardiac: make(cardiac) };
