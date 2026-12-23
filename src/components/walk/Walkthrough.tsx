import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { LOADERS, walkMeta, type Walk } from "../../walks";
import { Button, Extra } from "../ui";
import { Player } from "./Player";

const cache = new Map<string, Walk>();

/** Fetches a walkthrough's script once `when` is true. Kept after that. */
export function useWalk(id: string, when = true) {
  const [state, setState] = useState<{ id: string; walk?: Walk; failed?: boolean }>(() => ({ id, walk: cache.get(id) }));
  const [attempt, setAttempt] = useState(0);
  const cur = state.id === id ? state : { id, walk: cache.get(id) };

  useEffect(() => {
    if (!when || cache.has(id)) {
      if (cache.has(id)) setState({ id, walk: cache.get(id) });
      return;
    }
    let live = true;
    LOADERS[id]?.()
      .then((m) => {
        cache.set(id, m.walk);
        if (live) setState({ id, walk: m.walk });
      })
      .catch(() => live && setState({ id, failed: true }));
    return () => {
      live = false;
    };
  }, [id, when, attempt]);

  return { walk: cur.walk, failed: cur.failed ?? false, retry: () => (setState({ id }), setAttempt((a) => a + 1)) };
}

/** A walkthrough placed inside a lesson. It is fetched when the reader gets near it. */
export function Walkthrough({ id }: { id: string }) {
  const meta = walkMeta(id)!;
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || near) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "700px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  const { walk, failed, retry } = useWalk(id, near);

  return (
    <div ref={box} id={`walk-${id}`} className="min-w-0 scroll-mt-32">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xl font-extrabold">
            {meta.title}
            {meta.extra && <Extra />}
          </h3>
          <p className="text-ink-2">{meta.question}</p>
        </div>
        <Link to={`/watch/${id}`} className="text-sm font-bold text-brand underline underline-offset-3">
          Open full page
        </Link>
      </div>
      {walk ? <Player walk={walk} meta={meta} /> : <Placeholder failed={failed} retry={retry} />}
    </div>
  );
}

export function Placeholder({ failed, retry }: { failed: boolean; retry: () => void }) {
  return (
    <div className="grid min-h-[600px] place-items-center rounded-2xl border-2 border-ink bg-stage p-6" aria-busy={!failed}>
      {failed ? (
        <div className="max-w-[40ch] rounded-xl bg-surface p-5 text-center">
          <p className="font-bold text-ink">This walkthrough did not load.</p>
          <p className="mt-1 text-sm text-ink-2">Check your connection, then try again. The rest of the page still works.</p>
          <Button variant="primary" className="mt-3" onClick={retry}>
            Try again
          </Button>
        </div>
      ) : (
        <p className="text-sm text-ink-2">Setting up the devices...</p>
      )}
    </div>
  );
}
