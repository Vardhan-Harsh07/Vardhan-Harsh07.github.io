// Chapter II instrument: the receipt spool. Every attempt prints a receipt; a spending limit cuts the tape.
import RUN from '../runs/chapter-2.js';
import { createPlayer, bindControls } from '../core/player.js';
import { createRuler } from '../core/ruler.js';
import { fmt, flip } from '../core/readouts.js';
import { hashStep, followHash } from '../core/hash.js';

const { steps, defaultLimit, finalTotal: FINAL } = RUN;
const N = steps.length;
const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const usd = (x, d = 2) => '$' + x.toFixed(d);
const maxIn = Math.max(...steps.map((s) => s.tokensIn));
const WINDOW = 6;
let limit = defaultLimit;

const cutAt = () => { const i = steps.findIndex((s) => s.total >= limit); return i < 0 ? null : i + 1; };

function receipt(s, cls) {
  const title = `Receipt ${s.n}: ${fmt(s.tokensIn)} in at $${RUN.prices.inPerMTok} per million is ${usd(s.costIn, 4)}; ${fmt(s.tokensOut)} out at $${RUN.prices.outPerMTok} per million is ${usd(s.costOut, 4)}`;
  return `<div class="rc ${cls}" title="${esc(title)}"><span class="no">№ ${String(s.n).padStart(2, '0')}</span><span class="what">${esc(s.label)}</span>` +
    `<span class="num">in ${fmt(s.tokensIn)} · out ${fmt(s.tokensOut)}</span><span class="amt">${usd(s.cost, 3)}</span>` +
    `<i class="bar" style="width:${(s.tokensIn / maxIn * 100).toFixed(1)}%"></i></div>`;
}

function draw(step, { animate }) {
  const s = steps[step - 1], k = cutAt();
  $('total').textContent = usd(s.total);
  $('exact').textContent = `${usd(s.total, 3)} after ${step} receipt${step > 1 ? 's' : ''}`;
  const lo = Math.max(1, step - WINDOW + 1);
  let html = '';
  for (let n = step; n >= lo; n--) {
    if (k === n) html += `<div class="cut-line">Your limit, ${usd(limit)}. A budget stops the run here.</div>`;
    const cls = [n === step && animate ? 'new' : '', k && n > k ? 'void' : '', k === n ? 'key' : ''].join(' ');
    html += receipt(steps[n - 1], cls);
  }
  if (lo > 1) html += `<div class="more">${lo - 1} earlier receipt${lo > 2 ? 's' : ''}${k && k < lo ? `, and the cut line at № ${String(k).padStart(2, '0')}` : ''}</div>`;
  $('tape').innerHTML = html;

  flip($('r1'), `${fmt(s.tokensIn)} tokens`);
  flip($('r1s'), step === 1 ? 'The first attempt' : `${(s.tokensIn / steps[0].tokensIn).toFixed(1)} times attempt 1`);
  flip($('r2'), `${usd(s.cost, 3)}`);
  flip($('r2s'), step === 1 ? 'The first attempt' : `${(s.cost / steps[0].cost).toFixed(1)} times attempt 1`);
  readLimit();
  $('kicker').textContent = `Attempt ${step} of ${N}`;
  $('scrub').setAttribute('aria-valuetext', `Attempt ${step} of ${N}, running total ${usd(s.total)}`);
  $('ending').hidden = step < N;
  ruler.set(step);
}

function readLimit() {
  const k = cutAt();
  $('limitv').textContent = usd(limit);
  $('limit').setAttribute('aria-valuetext', usd(limit));
  if (k) flip($('r3'), `Stops at № ${String(k).padStart(2, '0')}, saves ${usd(FINAL - steps[k - 1].total)}`);
  else flip($('r3'), `Never stops it. Saves nothing`);
  flip($('r3s'), k ? `${usd(steps[k - 1].total, 3)} spent, instead of ${usd(FINAL)}` : `The run ends at ${usd(FINAL)}`);
}

const ruler = createRuler($('ticks'), { count: N, marks: { [cutAt()]: 'key' } });
const player = createPlayer({
  count: N, start: RUN.startStep, loopTo: 1,
  delay: (s) => (s === cutAt() ? 2600 : s === N ? 5000 : 1000),
  onStep: draw,
  onState: () => controls && controls.sync(),
});
const controls = bindControls(player, document);

$('limit').min = RUN.minLimit; $('limit').max = RUN.maxLimit; $('limit').value = limit;
$('limit').addEventListener('input', (e) => {
  limit = +e.target.value;
  const k = cutAt();
  ruler.setMarks(k ? { [k]: 'key' } : {});
  player.pause();
  if (k) player.seek(k); else draw(player.step, { animate: false });
  controls.sync();
});

document.documentElement.classList.replace('no-js', 'js');
document.fonts.ready.then(() => { player.begin(hashStep(N)); controls.sync(); followHash(player, controls); });
