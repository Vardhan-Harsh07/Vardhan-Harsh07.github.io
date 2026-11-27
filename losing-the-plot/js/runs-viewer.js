// Run viewer: shows one chapter's step table at a time. Without JavaScript every table is on the page, one after another.
const runs = [...document.querySelectorAll('.run')];
const tabs = [...document.querySelectorAll('.tabs a')];
document.documentElement.classList.add('js');
function show(id) {
  const target = runs.find((r) => r.id === id) || runs[0];
  runs.forEach((r) => r.classList.toggle('on', r === target));
  tabs.forEach((t) => t.setAttribute('aria-current', String(t.getAttribute('href') === '#' + target.id)));
}
tabs.forEach((t) => t.addEventListener('click', (e) => { e.preventDefault(); history.replaceState(null, '', t.getAttribute('href')); show(t.getAttribute('href').slice(1)); }));
show(location.hash.slice(1));
addEventListener('hashchange', () => show(location.hash.slice(1)));
