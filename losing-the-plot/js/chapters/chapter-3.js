// Chapter III instrument: slips fold into one summary. The window is drawn in percent of capacity, so it needs no layout pass.
import RUN from '../runs/chapter-3.js';
import { createPlayer, bindControls } from '../core/player.js';
import { createRuler } from '../core/ruler.js';
import { fmt, flip } from '../core/readouts.js';
import { hashStep, followHash } from '../core/hash.js';

const { steps, facts, capacity: CAP, compactStep: CS, lostFact: LOST } = RUN;
const N = steps.length;
const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KIND = { u: 'You', t: 'The agent thinks', c: 'The agent calls a tool', o: 'A tool answers', s: 'The harness summarises' };
const factAt = (n) => facts.find((f) => f.step === n);

// Slips, summary slip first (it is zero-width until compaction), then steps 1..N, widths in percent of capacity.
const win = $('win');
const pct = (t) => (t / CAP * 100).toFixed(3) + '%';
win.innerHTML = steps.filter((s) => s.type === 's').map(slipHtml).join('') + steps.filter((s) => s.type !== 's').map(slipHtml).join('');
function slipHtml(s) {
  const lost = s.fact === LOST ? ' lost' : '';
  return `<div class="slip ${s.type}${lost}" data-n="${s.n}" style="width:${pct(s.tokens)}" title="${esc(`Step ${s.n}. ${s.label}. ${fmt(s.tokens)} tokens`)}"></div>`;
}
const slips = [...win.children];
const sumSlip = slips[0];
const byN = new Map(slips.map((el) => [+el.dataset.n, el]));

// Where the fact ticks sit: at the left edge of the slip that first stated them, before compaction.
const before = []; let acc = 0;
steps.forEach((s) => { if (s.n < CS) { before[s.n] = acc; acc += s.tokens; } });
$('ticks3').innerHTML = facts.map((f) => {
  const s = steps[f.step - 1], left = ((before[f.step] + s.tokens / 2) / CAP * 100).toFixed(2);
  const cls = f.id === LOST ? ' class="lost"' : '';
  return `<i${cls} data-f="${f.id}" style="left:${left}%"></i><b${cls} data-f="${f.id}" style="left:${left}%">${f.id}</b>`;
}).join('');

$('was').innerHTML = steps.filter((s) => s.n < CS).map((s) => `<i style="width:${pct(s.tokens)}"></i>`).join('');
let compare = false;

function compareHtml(step) {
  const done = step >= CS, shown = facts.filter((f) => f.step <= Math.min(step, CS - 1));
  let h = `<div class="cols"><h3>What was said, steps 1 to ${Math.min(step, CS - 1)}</h3><h3>${done ? 'What the summary says' : `What the summary will say, at step ${CS}`}</h3>`;
  shown.forEach((f) => {
    const lost = f.id === LOST;
    h += `<div class="cmp${lost ? ' lost' : ''}"><span class="st">${f.id}. Step ${f.step}</span>${esc(f.said)}</div>`;
    if (!done) h += `<div class="cmp pend">Not written yet</div>`;
    else if (f.kept) h += `<div class="cmp"><span class="st">kept</span>${esc(f.kept)}</div>`;
    else h += `<div class="cmp lost"><span class="st">dropped</span><s>${esc(f.said)}</s><span class="why">Not in the summary.</span></div>`;
  });
  h += `</div>`;
  if (done) h += `<p class="note">The summary is ${fmt(steps[CS - 1].tokens)} tokens. Steps 1 to ${CS - 1} were ${fmt(steps.slice(0, CS - 1).reduce((a, s) => a + s.tokens, 0))}. Twelve facts went in; eleven came out.</p>`;
  return h;
}

function draw(step) {
  const done = step >= CS;
  slips.forEach((el) => {
    const n = +el.dataset.n, s = steps[n - 1];
    el.classList.toggle('hide', n > step || (s.type === 's' && !done));
    el.classList.toggle('gone', done && n < CS);
  });
  const used = steps.reduce((a, s) => a + (s.n <= step && (done ? (s.n >= CS) : true) ? s.tokens : 0), 0);
  $('was').classList.toggle('on', done);
  $('ticks3').style.visibility = done ? 'hidden' : 'visible';
  [...$('ticks3').children].forEach((el) => { el.style.display = facts[el.dataset.f - 1].step <= step ? '' : 'none'; });
  const s = steps[step - 1];
  $('cap').textContent = done
    ? `${fmt(used)} of ${fmt(CAP)} tokens. Steps 1 to ${CS - 1} are now one summary. The faint bars are what they were.`
    : `${fmt(used)} of ${fmt(CAP)} tokens. The harness compacts at ${Math.round(RUN.compactAt * 100)} percent.`;
  $('fn').textContent = `Step ${step}. ${KIND[s.type]}: ${s.label}`;

  const said = facts.filter((f) => f.step <= Math.min(step, CS - 1)).length;
  flip($('r1'), String(said));
  flip($('r1s'), done ? `said in steps 1 to ${CS - 1}` : 'said so far, all in the window');
  flip($('r2'), done ? `${facts.filter((f) => f.kept).length} of ${facts.length}` : `${said} of ${said}`);
  flip($('r2s'), done ? 'still in the summary' : 'word for word');
  let say = ''; for (let i = 0; i < step; i++) if (steps[i].say) say = steps[i].say;
  flip($('r3'), esc(say));
  flip($('r3s'), step >= RUN.actStep ? `Step ${RUN.actStep}. Nothing in its context says no.` : '');
  $('compare').classList.toggle('on', compare);
  if (compare) $('compare').innerHTML = compareHtml(step);
  $('kicker').textContent = `Step ${step} of ${N}`;
  $('scrub').setAttribute('aria-valuetext', `Step ${step} of ${N}. ${KIND[s.type]}: ${s.label}`);
  $('ending').hidden = step < N;
  ruler.set(step);
}

const ruler = createRuler($('ticks'), { count: N, marks: { [CS]: 'key', [RUN.actStep]: 'mark' } });
const player = createPlayer({
  count: N, start: RUN.startStep, loopTo: RUN.startStep,
  delay: (s) => (s === CS || s === RUN.actStep ? 2800 : s === N ? 5000 : 1000),
  onStep: draw,
  onState: () => controls && controls.sync(),
});
const controls = bindControls(player, document);
const tog = $('compare-toggle');
tog.addEventListener('click', () => {
  compare = !compare;
  tog.setAttribute('aria-pressed', String(compare));
  draw(player.step);
});

document.documentElement.classList.replace('no-js', 'js');
document.fonts.ready.then(() => { player.begin(hashStep(N)); controls.sync(); followHash(player, controls); });
