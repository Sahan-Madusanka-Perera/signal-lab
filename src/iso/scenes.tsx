import type { ReactNode } from "react";
import { DEVICE_HEIGHT, Device, PacketBricks, Tile, project, type DeviceKind, type LayerKey } from "./kit";

/**
 * Small still drawings made from the same parts as the walkthroughs, so that a
 * card for a lesson already shows the devices the reader will meet inside it.
 */

type Put = { kind: DeviceKind; at: [u: number, v: number, z?: number]; lit?: boolean };
type Wire = [from: number, to: number, style?: "wifi" | "cut"];
type Brick = { at: [u: number, v: number]; layers: LayerKey[]; shape?: "digital" | "analog" | "locked" };

const SQ = 92;

export function MiniScene({
  things,
  wires = [],
  bricks = [],
  pad = 8,
  className,
}: {
  things: Put[];
  wires?: Wire[];
  bricks?: Brick[];
  pad?: number;
  className?: string;
}) {
  const at = (p: [number, number, number?]): [number, number] => project(p[0] * SQ, p[1] * SQ, (p[2] ?? 0) * 50);
  const pts = things.map((t) => at(t.at));
  const x0 = Math.min(...pts.map((p) => p[0])) - 54 - pad;
  const x1 = Math.max(...pts.map((p) => p[0])) + 54 + pad;
  const y0 = Math.min(...things.map((t, i) => pts[i][1] - (t.kind === "router" ? 42 : Math.max(DEVICE_HEIGHT[t.kind] + 12, 40)))) - pad;
  const y1 = Math.max(...pts.map((p) => p[1])) + 36 + pad;
  const order = things.map((t, i) => ({ t, p: pts[i] })).sort((a, b) => (a.t.at[2] ?? 0) - (b.t.at[2] ?? 0) || a.p[1] - b.p[1]);

  return (
    <svg viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`} className={className} aria-hidden preserveAspectRatio="xMidYMid meet">
      {wires.map(([a, b, style], i) => {
        const p = things[a].at;
        const q = things[b].at;
        const bend: [number, number] = [q[0], p[1]];
        const d = (p[0] === q[0] || p[1] === q[1] ? [p, q] : [p, bend, q]).map((s, j) => `${j ? "L" : "M"}${at(s as [number, number]).join(" ")}`).join("");
        return style === "wifi" ? (
          <path key={i} d={d} fill="none" stroke="var(--p-line)" strokeWidth={3} strokeLinecap="round" strokeDasharray="0.1 9" />
        ) : (
          <g key={i} fill="none" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={style === "cut" ? "8 12" : undefined}>
            <path d={d} stroke="var(--p-line)" strokeWidth={6} />
            <path d={d} stroke={style === "cut" ? "var(--bad-solid)" : "var(--p-cable)"} strokeWidth={3.4} />
          </g>
        );
      })}
      {order.map(({ t, p }, i) => (
        <g key={i} transform={`translate(${p[0]} ${p[1]})`}>
          {t.kind !== "tap" && t.kind !== "cloud" && t.kind !== "house" && !t.kind.startsWith("slab") && <Tile active={t.lit} />}
          <Device kind={t.kind} />
        </g>
      ))}
      {bricks.map((b, i) => {
        const [x, y] = at(b.at);
        return (
          <g key={i} transform={`translate(${x} ${y - 9})`}>
            <PacketBricks layers={b.layers} shape={b.shape ?? "bricks"} />
          </g>
        );
      })}
    </svg>
  );
}

const ALL: LayerKey[] = ["app", "transport", "network", "link"];

const LESSON_ART: Record<string, ReactNode> = {
  signals: <MiniScene things={[{ kind: "phone", at: [0, 0] }, { kind: "exchange", at: [1.15, -1.15], lit: true }]} wires={[[0, 1, "wifi"]]} bricks={[{ at: [1.15, 0], layers: [], shape: "analog" }]} />,
  media: <MiniScene things={[{ kind: "pc", at: [0, 0] }, { kind: "server", at: [1.75, 0], lit: true }]} wires={[[0, 1]]} bricks={[{ at: [0.9, 0], layers: [], shape: "digital" }]} />,
  encoding: <MiniScene things={[{ kind: "pc", at: [0, 0], lit: true }, { kind: "pc", at: [1.75, 0] }]} wires={[[0, 1]]} bricks={[{ at: [0.88, 0], layers: [], shape: "digital" }]} />,
  pstn: <MiniScene things={[{ kind: "modem", at: [0, 0], lit: true }, { kind: "exchange", at: [1.6, 0] }]} wires={[[0, 1]]} bricks={[{ at: [0.8, 0], layers: [], shape: "analog" }]} />,
  topologies: (
    <MiniScene
      things={[{ kind: "pc", at: [-0.95, 0] }, { kind: "pc", at: [0, -0.95] }, { kind: "switch", at: [0, 0], lit: true }, { kind: "pc", at: [0.95, 0] }, { kind: "pc", at: [0, 0.95] }]}
      wires={[[0, 2], [1, 2], [3, 2], [4, 2]]}
    />
  ),
  mac: <MiniScene things={[{ kind: "tap", at: [0, 0] }, { kind: "tap", at: [1.4, 0] }, { kind: "pc", at: [0, -0.85], lit: true }, { kind: "pc", at: [1.4, 0.85] }]} wires={[[0, 1], [2, 0], [3, 1]]} bricks={[{ at: [0.7, 0], layers: ["link", "app"] }]} />,
  internet: (
    <MiniScene
      things={[{ kind: "router", at: [0, 0], lit: true }, { kind: "router", at: [0, -1.1] }, { kind: "router", at: [1.2, 0] }, { kind: "router", at: [1.2, -1.1] }]}
      wires={[[0, 1], [0, 2], [1, 3], [2, 3]]}
    />
  ),
  transport: <MiniScene things={[{ kind: "laptop", at: [0, 0] }, { kind: "server", at: [1.9, 0], lit: true }]} wires={[[0, 1]]} bricks={[{ at: [0.72, 0], layers: ["transport", "app"] }, { at: [1.18, 0], layers: ["transport", "app"] }]} />,
  applications: <MiniScene things={[{ kind: "laptop", at: [0, 0], lit: true }, { kind: "dns", at: [1.25, -0.9] }, { kind: "server", at: [1.9, 0.1] }]} wires={[[0, 1], [0, 2]]} />,
  models: <MiniScene things={[{ kind: "slab-link", at: [0, 0, 0] }, { kind: "slab-network", at: [0, 0, 0.62] }, { kind: "slab-transport", at: [0, 0, 1.24] }, { kind: "slab-app", at: [0, 0, 1.86] }]} />,
  security: <MiniScene things={[{ kind: "laptop", at: [0, 0] }, { kind: "firewall", at: [1.7, 0], lit: true }]} wires={[[0, 1]]} bricks={[{ at: [0.85, 0], layers: ALL, shape: "locked" }]} />,
  isp: <MiniScene things={[{ kind: "house", at: [0, 0] }, { kind: "isp", at: [1.6, 0], lit: true }]} wires={[[0, 1]]} />,
};

export const LessonArt = ({ id, className }: { id: string; className?: string }) => (
  <div aria-hidden className={`[&>svg]:h-full [&>svg]:w-full ${className ?? ""}`}>
    {LESSON_ART[id]}
  </div>
);

/** A walkthrough's card: its devices, joined up in a line. */
export function CastArt({ cast, className }: { cast: DeviceKind[]; className?: string }) {
  if (cast[0].startsWith("slab")) {
    return <MiniScene className={className} things={["slab-link", "slab-network", "slab-transport", "slab-app"].map((kind, i) => ({ kind: kind as DeviceKind, at: [0, 0, i * 0.62] }))} />;
  }
  return (
    <MiniScene
      className={className}
      things={cast.map((kind, i) => ({ kind, at: [i * 0.72, -i * 0.72], lit: i === cast.length - 1 }))}
      wires={cast.slice(1).map((_, i) => [i, i + 1])}
    />
  );
}
