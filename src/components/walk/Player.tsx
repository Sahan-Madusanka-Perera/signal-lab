import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import clsx from "clsx";
import type { Walk, WalkMeta, WalkStep } from "../../walks/types";
import { WALKS } from "../../walks";
import { useDepth } from "../../lib/depth";
import { useProgress } from "../../lib/progress";
import { useReducedMotion } from "../../lib/theme";
import { Button, DepthSwitch, Extra, Segmented } from "../ui";
import { BackIcon, NextIcon, PauseIcon, PlayIcon, ReplayIcon } from "../icons";
import { Inspector } from "./Inspector";
import { LAYER_VAR, Stage } from "./Stage";
import { Timeline } from "./Timeline";
import { layout, schedule } from "./geometry";
import { useStepClock } from "./clock";

const LAYER_LABEL = {
  app: "Application layer",
  transport: "Transport layer",
  network: "Network layer",
  link: "Data link layer",
} as const;

/** Rough reading time, so playing through never outruns the text. */
const readingTime = (text: string) => Math.max(2600, text.split(/\s+/).length * 270);

type Props = {
  walk: Walk;
  meta: WalkMeta;
  /** "full" has everything. "hero" is the picture, one line of text and the controls. */
  variant?: "full" | "hero";
  /** Start by itself, once on screen. */
  auto?: boolean;
  /** Listen for the arrow keys anywhere on the page, not only inside the player. */
  pageKeys?: boolean;
};

export function Player({ walk, meta, variant = "full", auto = false, pageKeys = false }: Props) {
  const hero = variant === "hero";
  const { depth } = useDepth();
  const { markWatched } = useProgress();
  const reduced = useReducedMotion();

  // A link can open a particular version of the story: /watch/routing?version=cut
  const [params] = useSearchParams();
  const asked = pageKeys ? params.get("version") : null;
  const [scenarioId, setScenarioId] = useState(asked ?? walk.scenarios[0].id);
  const scenario = walk.scenarios.find((s) => s.id === scenarioId) ?? walk.scenarios[0];
  const steps = scenario.steps;
  const nodes = scenario.nodes ?? walk.nodes;
  const links = scenario.links ?? walk.links;

  const [index, setIndex] = useState(0);
  const [replay, setReplay] = useState(0);
  const [playing, setPlaying] = useState(auto && !reduced);
  const [view, setView] = useState<"map" | "timeline">("map");
  const [slow, setSlow] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [released, setReleased] = useState<Record<string, true>>({});

  const step = steps[index];
  const last = index === steps.length - 1;
  const key = `${scenario.id}:${index}`;
  const held = !hero && step.ask != null && !released[key];

  /* ---- fitting the picture to its box ---- */
  const root = useRef<HTMLDivElement>(null);
  const stageBox = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0, wide: false });
  useLayoutEffect(() => {
    const el = stageBox.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const wide = getComputedStyle(el).getPropertyValue("--fixed").trim() === "1";
      const h = wide ? el.clientHeight : 0;
      setBox((b) => (b.w === w && b.h === h && b.wide === wide ? b : { w, h, wide }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const narrow = box.w < 520;
  const scene = useMemo(
    () => (box.w ? layout(nodes, box.w, box.wide ? box.h : Infinity, narrow, links) : null),
    [nodes, links, box, narrow],
  );
  const plan = useMemo(
    () => (scene ? schedule(scene, links, step) : { journeys: [], total: 500, think: 200 }),
    [scene, links, step],
  );

  /* ---- only run while someone can see it ---- */
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const { clock, done } = useStepClock({
    total: plan.total,
    run: `${key}:${replay}`,
    paused: held || !visible || !scene,
    speed: slow ? 0.45 : 1,
    instant: reduced,
  });

  const go = useCallback(
    (i: number) => {
      setIndex(Math.min(steps.length - 1, Math.max(0, i)));
      setReplay((r) => r + 1);
      // On a phone, bring the picture and its text on screen together.
      const el = root.current;
      if (el && !hero && !box.wide && el.getBoundingClientRect().top > 130) {
        el.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
      }
    },
    [steps.length, hero, box.wide, reduced],
  );

  const pickScenario = (id: string) => {
    setScenarioId(id);
    setIndex(0);
    setReplay((r) => r + 1);
  };

  useEffect(() => {
    if (last && done && !hero) markWatched(meta.id);
  }, [last, done, hero, markWatched, meta.id]);

  /* ---- playing through ---- */
  const text = hero || depth === "simple" ? step.plain : step.exam;
  useEffect(() => {
    if (!playing || !done || held || !visible) return;
    if (last && !hero) {
      setPlaying(false);
      return;
    }
    const id = setTimeout(() => go(last ? 0 : index + 1), readingTime(text) * (hero ? 0.62 : 0.8) + (last ? 1500 : 0));
    return () => clearTimeout(id);
  }, [playing, done, held, visible, last, hero, go, index, text]);

  /* ---- what each device has learned so far ---- */
  const { addrs, fresh } = useMemo(() => {
    const out: Record<string, string> = {};
    for (const n of nodes) if (n.addr) out[n.id] = n.addr;
    // A change shows once the step that causes it has played out, not before.
    const upto = done && !held ? index : index - 1;
    for (let i = 0; i <= upto; i++) Object.assign(out, steps[i].set);
    return { addrs: out, fresh: done ? Object.keys(step.set ?? {}) : [] };
  }, [nodes, steps, index, done, held, step]);

  const down = useMemo(() => {
    for (let i = index; i >= 0; i--) if (steps[i].down) return steps[i].down!;
    return [];
  }, [steps, index]);

  /* ---- keys ---- */
  const next = () => (held ? setReleased((r) => ({ ...r, [key]: true })) : last ? go(0) : go(index + 1));
  const onKey = (e: KeyboardEvent | globalThis.KeyboardEvent) => {
    const t = e.target as HTMLElement;
    if (e.altKey || e.metaKey || e.ctrlKey || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.getAttribute("role") === "radio") return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setPlaying(false);
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPlaying(false);
      go(index - 1);
    }
  };
  const keyRef = useRef(onKey);
  keyRef.current = onKey;
  useEffect(() => {
    if (!pageKeys) return;
    const fn = (e: globalThis.KeyboardEvent) => keyRef.current(e);
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [pageKeys]);

  const controls = (
    <div className={clsx("flex items-center gap-2 border-t border-line bg-surface px-3 py-2.5 sm:gap-3 sm:px-4", !hero && "sticky bottom-0 z-10 rounded-b-[14px] @4xl:static @4xl:col-start-1 @4xl:row-start-2 @4xl:rounded-br-none")}>
      <button
        type="button"
        className="walk-btn"
        onClick={() => {
          setPlaying(false);
          go(index - 1);
        }}
        disabled={index === 0}
        aria-label="Previous step"
        title="Previous step"
      >
        <BackIcon />
      </button>
      <button
        type="button"
        className="walk-btn"
        onClick={() => {
          if (last && done && !playing) go(0);
          setPlaying((p) => !p);
        }}
        aria-label={playing ? "Pause" : "Play all steps"}
        title={playing ? "Pause" : "Play all steps"}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>

      <ol className="flex min-w-0 flex-1 items-center gap-1" aria-label="Steps">
        {steps.map((s, i) => (
          <li key={i} className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                go(i);
              }}
              aria-label={i <= index && !(held && i === index) ? `Step ${i + 1}: ${s.title}` : `Step ${i + 1}`}
              aria-current={i === index ? "step" : undefined}
              title={i < index || (i === index && !held) ? `${i + 1}. ${s.title}` : `Step ${i + 1}`}
              className="group block w-full py-3"
            >
              <span
                className={clsx(
                  "block rounded-full transition-[height,background-color] duration-200",
                  i === index ? "h-2.5 bg-sun ring-[1.5px] ring-ink" : i < index ? "h-1.5 bg-ink" : "h-1.5 bg-surface-3 group-hover:bg-line-strong",
                )}
              />
            </button>
          </li>
        ))}
      </ol>

      {!hero && (
        <>
          <button
            type="button"
            className="walk-btn hidden sm:grid"
            onClick={() => setReplay((r) => r + 1)}
            disabled={held}
            aria-label="Replay this step"
            title="Replay this step"
          >
            <ReplayIcon />
          </button>
          <button
            type="button"
            className={clsx("walk-btn hidden px-2.5 text-xs font-bold sm:grid", slow && "bg-surface-3")}
            onClick={() => setSlow((s) => !s)}
            aria-pressed={slow}
            title="Slow the packets down"
          >
            Slow
          </button>
        </>
      )}
      <Button
        variant="primary"
        onClick={() => {
          setPlaying(false);
          next();
        }}
        className="shrink-0"
      >
        {held ? "Show me" : last ? "Start again" : "Next"}
        {!last && !held && <NextIcon />}
      </Button>
    </div>
  );

  const picture = (
    <div ref={stageBox} className={clsx("relative min-h-0 min-w-0 overflow-hidden", !hero && "@4xl:col-start-1 @4xl:row-start-1 @4xl:[--fixed:1]")} style={{ background: "var(--stage)" }}>
      {view === "map" ? (
        scene ? (
          <Stage
            scene={scene}
            links={links}
            step={step}
            plan={plan}
            clock={clock}
            done={done}
            held={held}
            addrs={addrs}
            fresh={fresh}
            down={down}
          />
        ) : (
          <div className="h-[420px]" />
        )
      ) : (
        <div className="h-[420px] @4xl:h-full">
          <Timeline nodes={nodes} steps={steps} index={index} held={held} onPick={(i) => go(i)} />
        </div>
      )}
    </div>
  );

  if (hero) {
    return (
      <div ref={root} onKeyDown={pageKeys ? undefined : onKey} className="@container overflow-hidden rounded-2xl border-2 border-ink bg-surface">
        {picture}
        <div className="flex min-h-[104px] items-start gap-4 border-t border-line px-4 pt-3.5 pb-3 sm:px-5">
          <StepNumber n={index + 1} />
          <div className="min-w-0" aria-live={playing ? "off" : "polite"}>
            <p className="font-bold text-ink">{step.title}</p>
            <p className="mt-0.5 max-w-[72ch] text-sm text-ink-2">{step.plain}</p>
          </div>
        </div>
        {controls}
      </div>
    );
  }

  return (
    <div ref={root} onKeyDown={pageKeys ? undefined : onKey} className="@container scroll-mt-28 lg:scroll-mt-16">
      {/* clip, not hidden: the controls below have to be able to stick. */}
      <div className="overflow-clip rounded-2xl border-2 border-ink bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-3 py-2.5 sm:px-4">
          {walk.scenarios.length > 1 ? (
            <Segmented
              label="Version of the story"
              size={narrow ? "sm" : "md"}
              value={scenario.id}
              onChange={pickScenario}
              options={walk.scenarios.map((s) => ({ value: s.id, label: s.label, title: s.what }))}
            />
          ) : (
            <p className="text-sm text-ink-2">{scenario.what}</p>
          )}
          <Segmented
            label="View"
            size={narrow ? "sm" : "md"}
            value={view}
            onChange={setView}
            options={[
              { value: "map", label: "Map" },
              { value: "timeline", label: "Timeline" },
            ]}
          />
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] @4xl:h-[600px] @4xl:grid-cols-[minmax(0,1fr)_minmax(320px,35%)] @4xl:grid-rows-[minmax(0,1fr)_auto]">
          {picture}

          <aside className="min-h-0 border-t border-line px-4 py-4 sm:px-5 @4xl:col-start-2 @4xl:row-span-2 @4xl:row-start-1 @4xl:overflow-y-auto @4xl:border-t-0 @4xl:border-l">
            {walk.scenarios.length > 1 && index === 0 && <p className="mb-3 text-sm text-ink-2">{scenario.what}</p>}
            <div aria-live={playing ? "off" : "polite"}>
              {held ? (
                <Question
                  step={step}
                  n={index + 1}
                  picked={answers[key]}
                  onPick={(i) => setAnswers((a) => ({ ...a, [key]: i }))}
                  onContinue={() => setReleased((r) => ({ ...r, [key]: true }))}
                />
              ) : (
                <Narration step={step} n={index + 1} of={steps.length} />
              )}
            </div>
            {!held && <Details step={step} key={key} />}
            {last && done && !held && <Ending walk={walk} meta={meta} scenarioId={scenario.id} onScenario={pickScenario} />}
          </aside>
          {controls}
        </div>
      </div>
      <Legend />
    </div>
  );
}

function StepNumber({ n }: { n: number }) {
  return (
    <span aria-hidden className="tnum grid h-11 min-w-11 shrink-0 place-items-center rounded-lg border-2 border-ink bg-sun px-1 text-2xl leading-none font-extrabold text-on-sun">
      {n}
    </span>
  );
}

function Narration({ step, n, of }: { step: WalkStep; n: number; of: number }) {
  const { depth } = useDepth();
  return (
    <div>
      <div className="flex items-start gap-3">
        <StepNumber n={n} />
        <div className="min-w-0">
          <h3 className="text-lg leading-snug font-extrabold">
            <span className="sr-only">
              Step {n} of {of}:{" "}
            </span>
            {step.title}
          </h3>
          {step.layer && (
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-2">
              <span aria-hidden className="h-2.5 w-2.5 rounded-[3px] border border-ink" style={{ background: LAYER_VAR[step.layer] }} />
              {LAYER_LABEL[step.layer]}
            </p>
          )}
        </div>
      </div>
      <p className="mt-3 text-base text-ink">{depth === "simple" ? step.plain : step.exam}</p>
      {depth === "deep" && step.deep && (
        <div className="mt-3 rounded-lg bg-surface-2 px-3.5 py-3">
          <Extra />
          <p className="mt-1.5 text-sm text-ink-2">{step.deep}</p>
        </div>
      )}
      <DepthSwitch className="mt-4" />
    </div>
  );
}

function Question({
  step,
  n,
  picked,
  onPick,
  onContinue,
}: {
  step: WalkStep;
  n: number;
  picked?: number;
  onPick: (i: number) => void;
  onContinue: () => void;
}) {
  const ask = step.ask!;
  const answered = picked != null;
  return (
    <div>
      <div className="flex items-start gap-3">
        <StepNumber n={n} />
        <h3 className="text-lg leading-snug font-extrabold">{ask.prompt}</h3>
      </div>
      <p className="mt-2 text-sm text-ink-2">Have a guess before you look. A wrong guess still helps you remember.</p>
      <div className="mt-3 grid gap-2">
        {ask.options.map((o, i) => {
          const right = answered && i === ask.answer;
          const wrong = picked === i && i !== ask.answer;
          return (
            <button
              key={o}
              type="button"
              disabled={answered}
              onClick={() => onPick(i)}
              className={clsx(
                "rounded-lg border-[1.5px] px-3.5 py-2.5 text-left text-sm transition-colors",
                right ? "border-ok bg-ok-wash font-bold text-ink" : wrong ? "border-bad bg-bad-wash text-ink" : "border-line-strong bg-surface text-ink",
                !answered && "hover:border-ink hover:bg-surface-2",
                answered && !right && !wrong && "opacity-60",
              )}
            >
              {o}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className="mt-3">
          <p className="text-sm text-ink">
            <strong className={picked === ask.answer ? "text-ok" : "text-bad"}>{picked === ask.answer ? "Yes. " : "Not this time. "}</strong>
            {ask.why}
          </p>
          <Button variant="primary" className="mt-3" onClick={onContinue}>
            Watch it happen <NextIcon />
          </Button>
        </div>
      )}
    </div>
  );
}

function Details({ step }: { step: WalkStep }) {
  const { depth } = useDepth();
  const packets = (step.moves ?? []).filter((m) => m.packet);
  // Steps with an exchange show the first packet out; the rest are one tap away.
  const [which, setWhich] = useState(0);
  const cur = packets[which];
  const distinct = packets.filter((m, i) => packets.findIndex((o) => o.label === m.label && o.packet === m.packet) === i);

  return (
    <>
      {step.table && (
        <div className="mt-5">
          <h4 className="text-sm font-bold text-ink">{step.table.title}</h4>
          <div className="mt-1.5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr>
                  {step.table.cols.map((c) => (
                    <th key={c} scope="col" className="border-b-2 border-ink py-1 pr-3 font-bold text-ink">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {step.table.rows.map((r, i) => (
                  <tr key={r.join()} className={clsx("border-b border-line", step.table!.fresh?.includes(i) && "bg-sun-wash")}>
                    {r.map((c, j) => (
                      <td key={j} className="tnum py-1.5 pr-3 pl-1 font-mono text-ink">
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
                {!step.table.rows.length && (
                  <tr>
                    <td colSpan={step.table.cols.length} className="py-1.5 text-ink-3">
                      Empty so far
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {cur?.packet && (
        <details className="group mt-5" open={depth !== "simple"}>
          <summary className="flex cursor-pointer list-none items-center gap-2 rounded text-sm font-bold text-ink [&::-webkit-details-marker]:hidden">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden className="transition-transform duration-150 group-open:rotate-90">
              <path d="M4.5 2.5L8 6l-3.5 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Open the packet
          </summary>
          {distinct.length > 1 && (
            <div className="mt-2">
              <Segmented
                label="Which packet"
                value={String(which)}
                onChange={(v) => setWhich(Number(v))}
                options={distinct.map((m) => ({ value: String(packets.indexOf(m)), label: m.label }))}
              />
            </div>
          )}
          <div className="mt-2">
            <Inspector packet={cur.packet} />
          </div>
        </details>
      )}
    </>
  );
}

function Ending({ walk, meta, scenarioId, onScenario }: { walk: Walk; meta: WalkMeta; scenarioId: string; onScenario: (id: string) => void }) {
  const i = walk.scenarios.findIndex((s) => s.id === scenarioId);
  const other = walk.scenarios[i + 1];
  const nextWalk = WALKS[(WALKS.findIndex((w) => w.id === meta.id) + 1) % WALKS.length];
  return (
    <div className="mt-6 border-t-2 border-ink pt-4">
      <h4 className="font-extrabold text-ink">Remember this</h4>
      <ul className="mt-2 grid list-disc gap-1.5 pl-4.5 text-sm text-ink marker:text-brand">
        {walk.remember.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        {other && (
          <Button onClick={() => onScenario(other.id)}>
            Now try: {other.label} <NextIcon />
          </Button>
        )}
        {!other && (
          <Link to={`/watch/${nextWalk.id}`} className="text-sm font-bold text-brand underline underline-offset-3">
            Next walkthrough: {nextWalk.title}
          </Link>
        )}
      </div>
    </div>
  );
}

/** The four brick colours mean the same thing everywhere on the site. */
export function Legend({ className }: { className?: string }) {
  return (
    <ul className={clsx("mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-2", className)}>
      <li>A packet&rsquo;s bricks:</li>
      {(
        [
          ["app", "data"],
          ["transport", "ports (TCP or UDP)"],
          ["network", "IP addresses"],
          ["link", "MAC addresses"],
        ] as const
      ).map(([l, t]) => (
        <li key={l} className="flex items-center gap-1.5">
          <span aria-hidden className="h-3 w-3 rounded-[3px] border border-ink" style={{ background: LAYER_VAR[l] }} />
          {t}
        </li>
      ))}
    </ul>
  );
}
