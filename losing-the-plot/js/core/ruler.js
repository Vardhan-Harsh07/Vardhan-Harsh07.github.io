// The left ruler: one tick per agent step and a playhead that follows the player.
/**
 * @param {HTMLElement} ticks  the .ticks element (contains .head)
 * @param {{count:number, marks?:Record<number,'mark'|'key'>}} o
 */
export function createRuler(ticks, { count, marks = {} }) {
  let marked = marks;
  const head = ticks.querySelector('.head');
  const y = (i) => (count === 1 ? 0 : (i - 1) / (count - 1) * ticks.clientHeight);
  let current = 1;
  function draw() {
    ticks.querySelectorAll('.tick,.num').forEach((n) => n.remove());
    for (let i = 1; i <= count; i++) {
      const m = marked[i];
      const ten = i % 10 === 0 || i === 1;
      const t = document.createElement('div');
      t.className = 'tick' + (ten ? ' ten' : '') + (m ? ' ' + m : '');
      t.style.top = y(i) + 'px';
      ticks.appendChild(t);
      if (ten || m) {
        const n = document.createElement('div');
        n.className = 'num' + (m === 'key' ? ' key' : '');
        n.textContent = i; n.style.top = y(i) + 'px';
        ticks.appendChild(n);
      }
    }
    set(current);
  }
  function set(step) { current = step; if (head) head.style.top = y(step) + 'px'; }
  addEventListener('resize', draw);
  draw();
  /** Replace the highlighted steps (a chapter whose key moment depends on a control). */
  function setMarks(m) { marked = m; draw(); }
  return { set, draw, setMarks };
}
