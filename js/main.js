import { render, useEffect, useState } from '../vendor/preact-htm.js';
import { html } from './ui/common.js';
import { Home } from './ui/home.js';
import { Station } from './ui/station.js';
import { RunScreen } from './ui/run.js';
import { Review, OrderDrills } from './ui/review.js';
import { SCENARIO } from './stations/trauma-scenarios.js';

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
  const toStation = () => go('/trauma');
  if (station !== 'trauma') return html`<${Home} />`;
  if (['learn', 'practice', 'exam'].includes(page)) {
    return html`<${RunScreen} key=${path.join('/')} mode=${page} scenario=${SCENARIO[arg] ? arg : 'any'} leave=${toStation} go=${go} />`;
  }
  if (page === 'review') return html`<${Review} leave=${toStation} go=${go} />`;
  if (page === 'order') return html`<${OrderDrills} leave=${toStation} id=${arg} go=${go} />`;
  return html`<${Station} go=${go} />`;
}

render(html`<${App} />`, document.getElementById('app'));
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
