// Deep links: chapter-2.html#step=14 opens that chapter paused on step 14.
export function hashStep(count) {
  const m = /step=(\d+)/.exec(location.hash);
  return m ? Math.max(1, Math.min(count, +m[1])) : null;
}
export function followHash(player, controls) {
  addEventListener('hashchange', () => {
    const n = hashStep(player.count);
    if (n) { player.seek(n); controls.sync(); }
  });
}
