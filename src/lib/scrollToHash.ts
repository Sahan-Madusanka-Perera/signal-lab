/**
 * Scroll to an anchor that may not be there yet. The lesson chunk may still be
 * loading, so it keeps looking for a while. Walkthroughs above the anchor load
 * later still and push it down, so it holds the anchor in place until the page
 * settles or the reader moves.
 */
export function scrollToHash(hash: string, behavior: ScrollBehavior = "auto") {
  const id = decodeURIComponent(hash.replace(/^#/, ""));
  if (!id) return () => {};
  let frame = 0;
  let tries = 0;
  let timer = 0;
  let watcher: ResizeObserver | undefined;
  const moves = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

  const stop = () => {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    watcher?.disconnect();
    moves.forEach((m) => window.removeEventListener(m, stop));
  };

  const find = () => {
    const el = document.getElementById(id);
    if (!el) {
      if (tries++ < 180) frame = requestAnimationFrame(find);
      return;
    }
    el.scrollIntoView({ behavior, block: "start" });
    let height = document.body.scrollHeight;
    watcher = new ResizeObserver(() => {
      if (document.body.scrollHeight === height) return;
      height = document.body.scrollHeight;
      el.scrollIntoView({ block: "start" });
    });
    watcher.observe(document.body);
    timer = window.setTimeout(stop, 2500);
  };

  moves.forEach((m) => window.addEventListener(m, stop, { passive: true }));
  frame = requestAnimationFrame(find);
  return stop;
}
