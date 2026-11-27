// Chapter V instrument: two lanes and one shared file whose lines change as you scrub.
import RUN, { BASE, A_LINE, VERSIONS } from '../runs/chapter-5.js';
import { createPlayer, bindControls } from '../core/player.js';
import { createRuler } from '../core/ruler.js';
import { flip } from '../core/readouts.js';
import { hashStep, followHash } from '../core/hash.js';

const { steps } = RUN;
const N = steps.length;
const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const VERB = { r: 'read', w: 'write', t: 'think', e: 'edit', x: 'test', d: 'report', c: 'check' };
const x = (n) => ((n - 0.5) / N * 100).toFixed(2) + '%';
const versionAt = (step) => VERSIONS.reduce((cur, v) => (step >= v.step && v.step > 0 ? v : cur), VERSIONS[0]);

function lane(who, step) {
  let h = `<div class="who">Agent ${who}<small>${who === 'A' ? 'fixes the rounding' : 'fixes the total format'}</small></div>`;
  steps.forEach((s) => {
    if (s.who !== who || s.n > step) return;
    const shape = s.kind === 'r' ? 'r' : s.kind === 'w' ? 'w' : 'o';
    const cls = `m ${shape}${s.n === step ? ' cur' : ''}${s.n === RUN.keyStep ? ' key' : ''}`;
    h += `<i class="${cls}" style="left:${x(s.n)}" title="${esc(`Step ${s.n}. ${s.label}`)}"></i><span class="tx" style="left:${x(s.n)}">${VERB[s.kind]}</span>`;
  });
  const cur = steps[step - 1];
  if (cur.who === who && (cur.kind === 'r' || cur.kind === 'w')) h += `<i class="wire" style="left:${x(step)}"></i>`;
  return h;
}

function code(step) {
  const v = versionAt(step), prev = VERSIONS[VERSIONS.indexOf(v) - 1];
  const reverted = step >= RUN.keyStep;
  let h = '';
  v.lines.forEach((t, i) => {
    const n = i + 1, chg = prev && prev.lines[i] !== t;
    const rev = reverted && n === RUN.lostLine;
    h += `<div class="ln${chg && !rev ? ' chg' : ''}${rev ? ' rev chg' : ''}"><span class="no">${n}</span><span class="txt">${esc(t) || ' '}</span></div>`;
    if (rev) h += `<div class="lostrow"><span></span><span>A wrote <s>${esc(A_LINE.trim())}</s></span></div>`;
  });
  return h;
}

function draw(step) {
  const s = steps[step - 1], v = versionAt(step);
  $('laneA').innerHTML = lane('A', step);
  $('laneB').innerHTML = lane('B', step);
  $('code').innerHTML = code(step);
  $('vers').innerHTML = VERSIONS.map((q) => {
    const txt = q.by === 'start' ? 'the start' : `${q.by}, step ${q.step}` + (q.by === 'B' ? '. Built from its copy of v1' : '');
    return `<div class="${q.v === v.v ? 'on' : q.step > step ? 'off' : ''}"><b>v${q.v}</b>${txt}</div>`;
  }).join('');
  $('cap5').innerHTML = `Step ${step}. ${s.who === 'file' ? 'The file' : 'Agent ' + s.who}<b>${esc(s.label)}</b>`;

  const a = step >= 7 ? 'v2' : 'v1', b = step < 2 ? 'not read yet' : step >= 11 ? 'v2' : 'v1';
  flip($('r1'), `A: ${a}. B: ${b}`);
  flip($('r1s'), step >= 11 ? 'Each thinks it left the file at v2' : 'Each is working from what it read');
  flip($('r2'), `v${v.v}`);
  flip($('r2s'), v.by === 'start' ? 'Nobody has written yet' : `Last written by ${v.by}, step ${v.step}`);
  flip($('r3'), step >= RUN.keyStep ? '1 of A’s lines' : 'None');
  flip($('r3s'), step >= RUN.keyStep ? `Line ${RUN.lostLine} is the bug again` : 'No write has overwritten another');
  $('kicker').textContent = `Step ${step} of ${N}`;
  $('scrub').setAttribute('aria-valuetext', `Step ${step} of ${N}. ${s.who === 'file' ? 'The file' : 'Agent ' + s.who}: ${s.label}`);
  $('ending').hidden = step < N;
  ruler.set(step);
}

const ruler = createRuler($('ticks'), { count: N, marks: { 7: 'mark', [RUN.keyStep]: 'key' } });
const player = createPlayer({
  count: N, start: RUN.startStep, loopTo: RUN.startStep,
  delay: (s) => (s === RUN.keyStep ? 3200 : s === N ? 5000 : 1200),
  onStep: draw,
  onState: () => controls && controls.sync(),
});
const controls = bindControls(player, document);

document.documentElement.classList.replace('no-js', 'js');
document.fonts.ready.then(() => { player.begin(hashStep(N)); controls.sync(); followHash(player, controls); });
