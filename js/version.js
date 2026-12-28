// Which published commit this tab is running, and a reload when a newer one is out.
// GitHub Pages writes the commit into version.txt; a local copy has only the template.
const read = () => fetch('version.txt', { cache: 'no-store' }).then((r) => r.text()).then((t) => t.trim().match(/^[0-9a-f]{7}$/)?.[0] ?? '').catch(() => '');
export const running = read();

// A run is never interrupted: only the start page and the station pages reload.
const RUNS = ['learn', 'practice', 'exam', 'continue', 'review', 'order'];
export const mayReload = (hash) => !RUNS.includes(hash.replace(/^#\/?/, '').split('/')[1]);

let last = 0;
export async function update() {
  if (!mayReload(location.hash) || Date.now() - last < 5000) return;
  last = Date.now();
  const [mine, newest] = await Promise.all([running, read()]);
  if (mine && newest && mine !== newest && mayReload(location.hash)) location.reload();
}
export function watchUpdates() {
  addEventListener('hashchange', update);
  addEventListener('focus', update);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
}
