import { useEffect, useRef } from "react";
import clsx from "clsx";
import type { WalkNode, WalkStep } from "../../walks/types";
import { LAYER_VAR } from "./Stage";

/**
 * The same steps as a message sequence diagram, which is the form an exam
 * question asks for. Only what has happened so far is drawn, so looking here
 * never gives away the answer to a "what happens next?" question.
 */
export function Timeline({
  nodes,
  steps,
  index,
  held,
  onPick,
}: {
  nodes: WalkNode[];
  steps: WalkStep[];
  index: number;
  held: boolean;
  onPick: (i: number) => void;
}) {
  const cols = nodes.filter((n) => !n.pass && n.kind !== "tap");
  const at = (id: string) => ((cols.findIndex((c) => c.id === id) + 0.5) / cols.length) * 100;
  const upto = held ? index - 1 : index;
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    const row = el?.querySelector<HTMLElement>('[data-now="true"]');
    if (el && row) el.scrollTo({ top: row.offsetTop - el.clientHeight / 2, behavior: "smooth" });
  }, [index, held]);

  return (
    <div ref={box} className="relative h-full overflow-y-auto bg-surface px-1 sm:px-4" tabIndex={0} aria-label="Message timeline">
      <div className="sticky top-0 z-10 flex bg-surface pt-3 pb-2">
        {cols.map((c) => (
          <div key={c.id} className="min-w-0 flex-1 px-0.5 text-center text-xs leading-tight font-bold break-words text-ink">
            {c.name}
          </div>
        ))}
      </div>
      <div className="relative pb-6">
        {cols.map((c) => (
          <span key={c.id} aria-hidden className="absolute inset-y-0 w-0.5 -translate-x-1/2 rounded bg-line" style={{ left: `${at(c.id)}%` }} />
        ))}
        <ol className="relative grid">
          {steps.slice(0, upto + 1).map((s, i) => (
            <li key={i}>
              <button
                type="button"
                data-now={i === index}
                onClick={() => onPick(i)}
                aria-label={`Step ${i + 1}: ${s.title}`}
                aria-current={i === index ? "step" : undefined}
                className={clsx(
                  "relative block w-full rounded-lg py-1.5 text-left transition-colors",
                  i === index ? "bg-sun-wash" : "hover:bg-surface-2",
                )}
              >
                {(s.moves ?? []).filter((m) => at(m.path[0]) !== at(m.path[m.path.length - 1])).length ? (
                  <Rows step={s} at={at} known={(id) => cols.some((c) => c.id === id)} />
                ) : (
                  <span className="mx-auto my-1 block w-fit max-w-[80%] rounded-md bg-surface-2 px-2.5 py-1 text-center text-xs text-ink-2">
                    {s.title}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function Rows({ step, at, known }: { step: WalkStep; at: (id: string) => number; known: (id: string) => boolean }) {
  // A broadcast is one message with several arrowheads, so it gets one row.
  const rows: { from: string; label: string; to: { id: string; lost?: number; word?: string }[] }[] = [];
  for (const m of step.moves ?? []) {
    const from = m.path[0];
    const to = m.path[m.path.length - 1];
    if (!known(from) || !known(to)) continue;
    const prev = rows[rows.length - 1];
    if (prev && prev.from === from && prev.label === m.label && !m.then) prev.to.push({ id: to, lost: m.lost, word: m.lostWord });
    else rows.push({ from, label: m.label, to: [{ id: to, lost: m.lost, word: m.lostWord }] });
  }
  const colour = LAYER_VAR[step.layer ?? "link"];
  return (
    <span className="grid gap-1">
      {rows.map((r, i) => {
        const x0 = at(r.from);
        const ends = r.to.map((t) => ({ ...t, x: t.lost != null ? x0 + (at(t.id) - x0) * t.lost : at(t.id) }));
        const lo = Math.min(x0, ...ends.map((e) => e.x));
        const hi = Math.max(x0, ...ends.map((e) => e.x));
        const lost = r.to.find((t) => t.lost != null);
        return (
          <span key={i} className="relative block h-11">
            <span
              className="absolute top-0 -translate-x-1/2 rounded bg-[inherit] px-1 text-xs font-bold whitespace-nowrap text-ink"
              style={{ left: `clamp(70px, ${(lo + hi) / 2}%, calc(100% - 70px))` }}
            >
              {r.label}
              {lost && <span className="text-bad"> ({lost.word ?? "lost"})</span>}
            </span>
            <span className="absolute top-[26px] h-[3px] rounded" style={{ left: `${lo}%`, width: `${hi - lo}%`, background: colour }} />
            <span className="absolute top-[22.5px] h-2.5 w-2.5 -translate-x-1/2 rounded-full" style={{ left: `${x0}%`, background: colour }} />
            {ends.map((e) =>
              e.lost != null ? (
                <svg key={e.id} width="16" height="16" viewBox="0 0 16 16" className="absolute top-[19.5px] -translate-x-1/2" style={{ left: `${e.x}%` }} aria-hidden>
                  <path d="M3 3l10 10M13 3L3 13" stroke="var(--bad)" strokeWidth="3" strokeLinecap="round" />
                </svg>
              ) : (
                <svg
                  key={e.id}
                  width="14"
                  height="16"
                  viewBox="0 0 14 16"
                  className="absolute top-[19.5px]"
                  style={{ left: `${e.x}%`, transform: e.x > x0 ? "translateX(-100%)" : "scaleX(-1)" }}
                  aria-hidden
                >
                  <path d="M2 2l10 6-10 6z" fill={colour} />
                </svg>
              ),
            )}
          </span>
        );
      })}
    </span>
  );
}
