// Reusable run player: a clock over a numbered run of steps.
// It owns time (play, pause, speed, seek); the chapter owns the drawing (onStep).
const live = new Set();

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Pause every player on the page. */
export function pauseAll() { live.forEach((p) => p.pause()); }

/**
 * @param {object} o
 * @param {number} o.count            number of steps (1..count)
 * @param {number} [o.start]          first step shown
 * @param {number} [o.loopTo]         step to return to after the last one
 * @param {(step:number)=>number} [o.delay]  ms to dwell on a step at 1x
 * @param {(step:number, info:{animate:boolean})=>void} o.onStep
 * @param {(state:{playing:boolean, speed:number})=>void} [o.onState]
 */
export function createPlayer({ count, start = 1, loopTo = start, delay = () => 1100, onStep, onState = () => {} }) {
  const reduced = prefersReducedMotion();
  let step = start, playing = false, speed = 1, timer = null;

  const show = (n, animate) => { step = Math.max(1, Math.min(count, n)); onStep(step, { animate: animate && !reduced }); };
  const schedule = () => {
    clearTimeout(timer);
    if (playing) timer = setTimeout(advance, delay(step) / speed);
  };
  function advance() {
    if (step >= count) show(loopTo, false);
    else show(step + 1, true);
    schedule();
  }
  const player = {
    get step() { return step; },
    get playing() { return playing; },
    get speed() { return speed; },
    get count() { return count; },
    seek(n, { pause = true } = {}) { show(n, true); if (pause) player.pause(); else schedule(); },
    next() { player.seek(step + 1); },
    prev() { player.seek(step - 1); },
    play() { playing = true; onState({ playing, speed }); schedule(); },
    pause() { playing = false; clearTimeout(timer); onState({ playing, speed }); },
    toggle() { playing ? player.pause() : player.play(); },
    setSpeed(s) { speed = s; onState({ playing, speed }); schedule(); },
    /** Draw the first frame. Reduced motion means it stays paused; otherwise it autoplays.
     *  Pass a step (from a #step=N link) to open paused on it. */
    begin(at) { show(at || start, false); onState({ playing, speed }); if (!at && !reduced) player.play(); },
  };
  live.add(player);
  return player;
}

/**
 * Wire standard controls to a player. Elements are looked up inside `root`:
 * [data-play] button, [data-scrub] range, [data-speed] buttons, [data-pause-all] anywhere in the document.
 * Arrow keys step through the run. Space is left alone so buttons keep working.
 */
export function bindControls(player, root = document) {
  const play = root.querySelector('[data-play]');
  const scrub = root.querySelector('[data-scrub]');
  const speeds = [...root.querySelectorAll('[data-speed]')];
  const sync = () => {
    if (play) { play.textContent = player.playing ? 'Pause' : 'Play'; play.setAttribute('aria-pressed', String(player.playing)); }
    speeds.forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.speed === player.speed)));
    if (scrub) scrub.value = player.step;
  };
  if (play) {
    play.addEventListener('click', () => { player.toggle(); sync(); });
  }
  if (scrub) {
    scrub.max = player.count;
    scrub.addEventListener('input', () => { player.seek(+scrub.value); sync(); });
  }
  speeds.forEach((b) => b.addEventListener('click', () => { player.setSpeed(+b.dataset.speed); sync(); }));
  document.querySelectorAll('[data-pause-all]').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); pauseAll(); sync(); }));
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight') { e.preventDefault(); player.next(); sync(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); player.prev(); sync(); }
  });
  return { sync };
}
