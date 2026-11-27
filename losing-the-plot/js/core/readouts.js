// Small helpers for the readouts under an instrument.
export const fmt = (n) => n.toLocaleString('en-US');

/** Replace an element's content and play the short "flip" only when the value changed. */
export function flip(el, html) {
  if (el.dataset.v === html) return;
  el.dataset.v = html;
  el.innerHTML = `<span class="flip">${html}</span>`;
}

/** Set a meter bar (a <b> inside .meter) from a 0..1 ratio. */
export function meter(bar, ratio) { bar.style.width = (Math.max(0, Math.min(1, ratio)) * 100) + '%'; }
