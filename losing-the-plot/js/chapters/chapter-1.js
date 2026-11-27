// Chapter I instrument: the context window. Every slip is drawn at true size: one token, one unit of width.
import RUN from '../runs/chapter-1.js';
import { createPlayer, bindControls } from '../core/player.js';
import { createRuler } from '../core/ruler.js';
import { fmt, flip, meter } from '../core/readouts.js';
import { hashStep, followHash } from '../core/hash.js';

const { steps, capacity: CAP, goneStep: GONE, keyStep: KEY, startStep: START } = RUN;
const N = steps.length;
const $ = (id) => document.getElementById(id);
const root = document.documentElement;
const instrument = $('instrument'), stage = $('stage'), strip = $('strip'), ghost = $('ghost'), mark = $('goalmark');
let scale = 1, frameL = 0, frameW = 0;

// Cumulative tokens after each step, so any step can be drawn without summing again.
const total = []; steps.reduce((a, s, i) => (total[i] = a + s.tokens), 0);

const KIND = { u: 'You', t: 'The agent thinks', c: 'The agent calls a tool', o: 'A tool answers' };
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function slip(s, i) {
  const w = s.tokens * scale;
  const title = `Step ${s.n}. ${s.label}. ${fmt(s.tokens)} tokens`;
  return `<div class="slip ${s.type}" style="width:${w}px" title="${esc(title)}">${w > 84 ? `<span class="lab">${s.n} ${esc(s.label)}</span>` : ''}</div>`;
}
function build() { const html = steps.map(slip).join(''); strip.innerHTML = html; ghost.innerHTML = html; }

function layout() {
  const w = stage.clientWidth;
  frameL = Math.round(Math.min(260, w * .2));
  frameW = w - frameL - 12;
  scale = frameW / CAP;
  instrument.style.setProperty('--frameL', frameL + 'px');
  instrument.style.setProperty('--frameW', frameW + 'px');
  build();
  draw(player.step, false);
}

function draw(step, animate) {
  [strip, ghost].forEach((s) => [...s.children].forEach((el, i) => { el.style.display = i < step ? '' : 'none'; }));
  const shown = total[step - 1];
  const x = frameL + frameW - shown * scale;
  strip.style.transition = ghost.style.transition = mark.style.transition = animate ? '' : 'none';
  strip.style.transform = ghost.style.transform = `translateX(${x}px)`;
  if (animate) { const el = strip.children[step - 1]; el.classList.remove('new'); void el.offsetWidth; el.classList.add('new'); }

  const used = Math.min(shown, CAP);
  const goalIn = shown <= CAP;
  mark.style.transform = `translateX(${x - 4}px)`;
  mark.style.opacity = goalIn ? 1 : .3;

  const s = steps[step - 1];
  $('latest').innerHTML = `Step ${step}, just in. ${fmt(s.tokens)} tokens<b>${KIND[s.type]}: ${esc(s.label)}</b>`;
  $('used').textContent = `${fmt(used)} of ${fmt(CAP)} tokens`;
  meter($('meter'), used / CAP);
  $('req').textContent = goalIn ? 'In view' : `Out of view since step ${GONE}`;
  $('ask').classList.toggle('gone', !goalIn);
  let g = ''; for (let i = 0; i < step; i++) if (steps[i].goal) g = steps[i].goal;
  flip($('goal'), `“${esc(g)}”`);
  $('kicker').textContent = `Step ${step} of ${N}`;
  $('scrub').setAttribute('aria-valuetext', `Step ${step} of ${N}. ${KIND[s.type]}: ${s.label}`);
  $('ending').hidden = step < N;
  ruler.set(step);
}

const ruler = createRuler($('ticks'), { count: N, marks: { [GONE]: 'mark', [KEY]: 'key' } });
const player = createPlayer({
  count: N, start: START, loopTo: START,
  delay: (s) => (s === KEY || s === GONE ? 2600 : s === N ? 5000 : 1100),
  onStep: draw,
  onState: () => controls && controls.sync(),
});
const controls = bindControls(player, document);

root.classList.replace('no-js', 'js');
addEventListener('resize', layout);
document.fonts.ready.then(() => { layout(); player.begin(hashStep(N)); controls.sync(); followHash(player, controls); });
layout();
