import { memo, useId, useMemo } from "react";
import clsx from "clsx";
import { DEVICE_HEIGHT, Device, PacketBricks, Tile, type LayerKey } from "../../iso/kit";
import type { WalkLink, WalkStep } from "../../walks/types";
import { linkTrack, packetAt, toPath, type Journey, type Scene, type Schedule } from "./geometry";
import { useClock, type StepClock } from "./clock";

export const LAYER_VAR: Record<LayerKey, string> = {
  app: "var(--l-app)",
  transport: "var(--l-transport)",
  network: "var(--l-network)",
  link: "var(--l-link)",
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Which bricks a move draws: its packet's headers, or whatever it says explicitly. */
const bricksOf = (j: Journey): LayerKey[] => j.move.bricks ?? j.move.packet?.layers.map((l) => l.layer) ?? ["app"];

type Props = {
  scene: Scene;
  links: WalkLink[];
  step: WalkStep;
  plan: Schedule;
  clock: StepClock;
  done: boolean;
  /** Waiting for the reader to answer a question, so nothing may give it away. */
  held: boolean;
  addrs: Record<string, string>;
  fresh: string[];
  down: string[];
};

export function Stage(p: Props) {
  const { scene } = p;
  return (
    <div className="relative mx-auto" style={{ width: scene.w, height: scene.h }}>
      <Ground {...p} />
      <Labels {...p} />
      {!p.held && <Traffic scene={scene} plan={p.plan} clock={p.clock} step={p.step} done={p.done} />}
      {!p.held && p.step.say && <Bubble scene={scene} say={p.step.say} done={p.done} />}
    </div>
  );
}

const Ground = memo(function Ground({ scene, links, step, plan, done, held, down }: Props) {
  const id = useId().replace(/:/g, "");
  const cell = 48 * scene.k;
  const gw = cell * 2 * 0.866;
  const gh = cell;

  const busy = useMemo(() => {
    const s = new Set<string>();
    if (held) return s;
    step.focus?.forEach((f) => s.add(f));
    step.moves?.forEach((m) => {
      s.add(m.path[0]);
      if (m.lost == null) s.add(m.path[m.path.length - 1]);
    });
    if (step.say) s.add(step.say.at);
    return s;
  }, [step, held]);

  const order = [...scene.nodes].sort((a, b) => a.world[2] - b.world[2] || a.world[0] + a.world[1] - (b.world[0] + b.world[1]));

  return (
    <svg width={scene.w} height={scene.h} className="absolute inset-0 overflow-visible" aria-hidden>
      <defs>
        <pattern id={id} width={gw} height={gh} patternUnits="userSpaceOnUse" x={scene.origin[0]} y={scene.origin[1]}>
          <path d={`M0 ${gh / 2}L${gw / 2} 0L${gw} ${gh / 2}L${gw / 2} ${gh}Z`} fill="none" stroke="var(--stage-grid)" strokeWidth={1} />
        </pattern>
      </defs>
      <rect x={-2000} y={-1000} width={scene.w + 4000} height={scene.h + 2000} fill={`url(#${id})`} />

      {links.map((l) => {
        const d = toPath(scene, linkTrack(scene, l));
        const cut = down.includes(l.id) && !held;
        if (l.kind === "wifi")
          return <path key={l.id} d={d} fill="none" stroke="var(--p-line)" strokeWidth={3.2} strokeLinecap="round" strokeDasharray="0.1 9" />;
        return (
          <g key={l.id} fill="none" strokeLinejoin="round" strokeLinecap="round">
            <path d={d} stroke="var(--p-line)" strokeWidth={6.5} strokeDasharray={cut ? "9 13" : undefined} />
            <path
              d={d}
              stroke={cut ? "var(--bad)" : l.kind === "phone" ? "var(--p-grey)" : "var(--p-cable)"}
              strokeWidth={3.8}
              strokeDasharray={cut ? "9 13" : undefined}
            />
          </g>
        );
      })}

      {/* The route taken, left behind once the packet has gone. */}
      {done &&
        !held &&
        plan.journeys
          .filter((j) => j.move.lost == null)
          .map((j, i) => (
            <path
              key={i}
              d={toPath(scene, j.track)}
              fill="none"
              stroke={LAYER_VAR[step.layer ?? "link"]}
              strokeWidth={3.8}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}

      {order.map((n) => (
        <g key={n.id} transform={`translate(${n.sx.toFixed(1)} ${n.sy.toFixed(1)}) scale(${scene.ds.toFixed(3)})`}>
          {n.kind !== "tap" && !n.kind.startsWith("slab") && n.kind !== "cloud" && <Tile active={busy.has(n.id)} />}
          <g opacity={n.kind.startsWith("slab") && !busy.has(n.id) ? 0.55 : 1} style={{ transition: "opacity 200ms" }}>
            <Device kind={n.kind} />
          </g>
        </g>
      ))}
    </svg>
  );
});

const Labels = memo(function Labels({ scene, addrs, fresh, held }: Props) {
  return (
    <>
      {scene.nodes
        .filter((n) => n.name)
        .map((n) => {
          const isFresh = fresh.includes(n.id) && !held;
          const addr = addrs[n.id];
          const side = scene.narrow ? "below" : (n.label ?? "below");
          // Close enough to the real width to keep the label inside the frame.
          const half = Math.min(76, Math.max(n.name.length * 3.9, (addr?.length ?? 0) * 4.1) + 14);
          const style =
            side === "below"
              ? { left: clamp(n.sx, half, scene.w - half), top: n.sy + 31 * scene.ds, transform: "translateX(-50%)" }
              : side === "left"
                ? { right: scene.w - n.sx + 58 * scene.ds, top: n.sy - 4, transform: "translateY(-50%)" }
                : { left: n.sx + 58 * scene.ds, top: n.sy - 4, transform: "translateY(-50%)" };
          return (
            <div key={n.id} className="walk-label" style={style}>
              <span className="block leading-tight font-bold">{n.name}</span>
              {addr && (
                <span
                  key={addr}
                  className={clsx("tnum block leading-tight", /\d/.test(addr) && "font-mono", isFresh && "walk-fresh")}
                >
                  {addr}
                </span>
              )}
            </div>
          );
        })}
    </>
  );
});

/** The only part that redraws every frame. */
function Traffic({ scene, plan, clock, step, done }: { scene: Scene; plan: Schedule; clock: StepClock; step: WalkStep; done: boolean }) {
  const t = useClock(clock);
  const seen = new Set<string>();
  const hideAt = step.say?.when === "end" && done ? step.say.at : null;

  const items = plan.journeys.map((j, i) => {
    const at = packetAt(scene, j, t);
    const target = j.move.path[j.move.path.length - 1];
    const lost = j.move.lost != null && at.finished;
    // A later move in the same step takes over the story from an earlier one.
    const superseded = at.finished && plan.journeys.some((o) => o !== j && o.start > j.end && t >= o.start) && !lost;
    const visible = at.begun && !superseded && !(hideAt === target && at.finished);
    const crash = lost && j.move.lostWord === "crash";
    const key = crash ? "crash" : `${j.move.label}|${j.start}`;
    const first = !seen.has(key);
    seen.add(key);
    const leaving = t - j.start < 260 && step.say != null && step.say.when !== "end" && step.say.at === j.move.path[0];
    return { j, i, at, lost, crash, visible, showLabel: first && !leaving };
  });

  return (
    <>
      <svg width={scene.w} height={scene.h} className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden>
        {items.map(({ j, i, at, visible, lost }) =>
          !visible ? null : lost ? (
            <g key={i} transform={`translate(${at.x} ${at.y})`} stroke="var(--p-line)" strokeLinecap="round">
              <path d="M-11-11L11 11M11-11L-11 11" strokeWidth={9} />
              <path d="M-11-11L11 11M11-11L-11 11" strokeWidth={5} stroke="var(--bad-solid)" />
            </g>
          ) : (
            <g key={i}>
              <ellipse cx={at.ground[0]} cy={at.ground[1]} rx={13 * scene.ds} ry={6.5 * scene.ds} fill="var(--p-line)" opacity={0.22} />
              <g transform={`translate(${at.x} ${at.y}) scale(${scene.ds})`}>
                <PacketBricks layers={bricksOf(j)} shape={j.move.shape} />
              </g>
            </g>
          ),
        )}
      </svg>
      {items.map(({ j, i, at, visible, lost, crash, showLabel }) =>
        visible && showLabel ? (
          <span
            key={i}
            className={clsx("walk-tag", lost && "walk-tag-lost")}
            style={{ left: clamp(at.x, 62, scene.w - 62), top: at.y - 21 * scene.ds, transform: "translate(-50%, -100%)" }}
          >
            {crash ? "Crash!" : lost ? `${j.move.label}: ${j.move.lostWord ?? "lost"}` : j.move.label}
          </span>
        ) : null,
      )}
    </>
  );
}

function Bubble({ scene, say, done }: { scene: Scene; say: NonNullable<WalkStep["say"]>; done: boolean }) {
  const n = scene.byId[say.at];
  if (!n || (say.when === "end" && !done)) return null;
  const half = 82;
  const x = clamp(n.sx, half + 6, scene.w - half - 6);
  return (
    <div
      className="walk-bubble"
      style={{
        left: x,
        bottom: scene.h - (n.sy - DEVICE_HEIGHT[n.kind] * scene.ds) + 12,
        ["--tail" as string]: `${clamp(n.sx - x, -58, 58)}px`,
      }}
    >
      {say.text}
    </div>
  );
}
