import { render, useEffect, useState } from '../vendor/preact-htm.js';
import { html } from './ui/common.js';
import { Home } from './ui/home.js';
import { Station } from './ui/station.js';
import { RunScreen, Resume } from './ui/run.js';
import { openOf } from './store.js';
import { Review, OrderDrills } from './ui/review.js';
import { watchUpdates } from './version.js';
import { STATIONS } from './stations/index.js';

const read = () => location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
const go = (path) => { location.hash = `#${path}`; };

function App() {
  const [path, setPath] = useState(read);
  useEffect(() => {
    const on = () => { setPath(read()); scrollTo(0, 0); };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  const [station, page, arg] = path;
  const st = Object.hasOwn(STATIONS, station) ? STATIONS[station] : null;
  if (!st) return html`<${Home} />`;
  const toStation = () => go(`/${station}`);
  if (['learn', 'practice', 'exam'].includes(page)) {
    return html`<${RunScreen} key=${path.join('/')} st=${st} mode=${page} scenario=${st.SCENARIO[arg] ? arg : 'any'} leave=${toStation} go=${go} />`;
  }
  if (page === 'continue' && st.SCENARIO[openOf(station)?.sc]) return html`<${Resume} key=${path.join('/')} st=${st} leave=${toStation} go=${go} />`;
  if (page === 'review') return html`<${Review} key=${station} st=${st} leave=${toStation} />`;
  if (page === 'order') return html`<${OrderDrills} st=${st} leave=${toStation} id=${arg} go=${go} />`;
  return html`<${Station} key=${station} st=${st} go=${go} />`;
}

render(html`<${App} />`, document.getElementById('app'));
watchUpdates();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
