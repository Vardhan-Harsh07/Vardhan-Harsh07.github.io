// Chapter IV instrument: concentric rings of access, and a ledger of how long each prompt was read.
import RUN from '../runs/chapter-4.js';
import { createPlayer, bindControls } from '../core/player.js';
import { createRuler } from '../core/ruler.js';
import { flip } from '../core/readouts.js';
import { hashStep, followHash } from '../core/hash.js';

const { steps, rings } = RUN;
const N = steps.length;
const PROMPTS = steps.filter((s) => s.prompt);
const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const WHAT = ['files in this repo', 'one branch and its pull request', 'the CI workflow and its secrets', 'the production environment'];
const CX = 260, CY = 260, R = [66, 126, 186, 246], MAXS = 12;

// Radius after each approval: it fills the distance to the next boundary in equal steps.
const radius = {};
rings.forEach((_, i) => {
  const mine = PROMPTS.filter((s) => s.ring === i + 1), from = i ? R[i - 1] : 18;
  mine.forEach((s, k) => { radius[s.n] = from + (R[i] - from) * (k + 1) / mine.length; });
});

const svg = $('svg');
function drawSvg(step) {
  const cur = Math.min(step, PROMPTS.length), ringNow = steps[step - 1].ring;
  let h = '';
  R.forEach((r, i) => {
    h += `<circle class="gr${i < ringNow ? ' on' : ''}" cx="${CX}" cy="${CY}" r="${r}"/>`;
    h += `<text class="${i < ringNow ? 'on' : ''}" x="${CX}" y="${CY - r - 7}" text-anchor="middle">${i + 1}  ${rings[i]}</text>`;
  });
  for (let n = 1; n <= cur; n++) {
    h += `<circle class="ap${n === cur ? ' cur' : ''}${n === RUN.keyStep ? ' key' : ''}" cx="${CX}" cy="${CY}" r="${radius[n].toFixed(1)}"/>`;
  }
  h += `<text class="mk" x="${CX}" y="${CY + 8}">✱</text>`;
  svg.innerHTML = h;
}

function drawLedger(step) {
  const cur = Math.min(step, PROMPTS.length);
  let h = '';
  for (let n = 1; n <= cur; n++) {
    const s = steps[n - 1];
    h += `<div class="ap-row${n === cur ? ' cur' : ''}${n === RUN.keyStep ? ' key' : ''}"><span class="n">${n}</span><span class="p">${esc(s.prompt)}</span><span class="s">${s.seconds.toFixed(1)} s</span>` +
      `<span class="b"><i style="width:${(s.seconds / MAXS * 100).toFixed(1)}%"></i></span>` +
      (s.hidden && step >= n ? `<span class="hid">${esc(s.hidden)}</span>` : '') + `</div>`;
  }
  $('ledger').innerHTML = h || '<div class="ap-empty">No prompts yet.</div>';
}

function draw(step) {
  const s = steps[step - 1], cur = Math.min(step, PROMPTS.length);
  drawSvg(step); drawLedger(step);
  const done = PROMPTS.slice(0, cur), avg = done.reduce((a, p) => a + p.seconds, 0) / done.length;
  flip($('r1'), `${rings[s.ring - 1]}. Ring ${s.ring} of ${rings.length}`);
  flip($('r1s'), `The agent can touch ${WHAT[s.ring - 1]}`);
  flip($('r2'), String(cur));
  flip($('r2s'), `of ${PROMPTS.length} the agent asked for`);
  flip($('r3'), `${avg.toFixed(1)} seconds`);
  flip($('r3s'), `Longest ${Math.max(...done.map((p) => p.seconds)).toFixed(1)} s, latest ${done[done.length - 1].seconds.toFixed(1)} s`);
  $('kicker').textContent = `Approval ${cur} of ${PROMPTS.length}` + (step === N ? ', then the run' : '');
  $('scrub').setAttribute('aria-valuetext', s.prompt ? `Approval ${step}. ${s.prompt} Read for ${s.seconds} seconds.` : `Step ${step}. ${s.outcome}`);
  $('ending').hidden = step < N;
  ruler.set(step);
}

const ruler = createRuler($('ticks'), { count: N, marks: { [RUN.keyStep]: 'key' } });
const player = createPlayer({
  count: N, start: RUN.startStep, loopTo: RUN.startStep,
  delay: (s) => (s === RUN.keyStep ? 3200 : s === N ? 5000 : 1300),
  onStep: draw,
  onState: () => controls && controls.sync(),
});
const controls = bindControls(player, document);

document.documentElement.classList.replace('no-js', 'js');
document.fonts.ready.then(() => { player.begin(hashStep(N)); controls.sync(); followHash(player, controls); });
