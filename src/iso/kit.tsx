import type { LayerKey } from "../lib/layers";
import type { ReactNode } from "react";

/**
 * The isometric drawing kit.
 *
 * Every device on the site is assembled from the boxes in this file, the way
 * the pictures in an instruction manual are: one projection, one outline
 * weight, one light source. Nothing is an image, so a drawing is a few hundred
 * bytes, stays sharp at any size and follows the theme.
 *
 * World axes: x runs down to the right, y runs down to the left, z is up.
 */

export type P3 = [number, number, number];

const COS = 0.866;

/** World to screen. True isometric: both ground axes fall at 30 degrees. */
export const project = (x: number, y: number, z = 0): [number, number] => [(x - y) * COS, (x + y) * 0.5 - z];

const pts = (list: P3[]) => list.map((p) => project(...p).map((n) => +n.toFixed(2)).join(",")).join(" ");

const LINE = "var(--p-line)";
const tint = (c: string, pct: number) => `color-mix(in oklab, ${c}, white ${pct}%)`;
const shade = (c: string, pct: number) => `color-mix(in oklab, ${c}, black ${pct}%)`;

export type BoxSpec = { x?: number; y?: number; z?: number; w: number; d: number; h: number; c: string; sw?: number };

/** A solid block, seen from above. Top is lit, the right face is in shade. */
export function Box({ x = 0, y = 0, z = 0, w, d, h, c, sw = 1.3 }: BoxSpec) {
  return (
    <g stroke={LINE} strokeWidth={sw} strokeLinejoin="round">
      <polygon points={pts([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]])} fill={c} />
      <polygon points={pts([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]])} fill={shade(c, 20)} />
      <polygon points={pts([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]])} fill={tint(c, 30)} />
    </g>
  );
}

/** A flat rectangle lying on one face of a box, for screens, slots and labels. */
export function Patch({
  on,
  at,
  a0,
  a1,
  z0,
  z1,
  c,
  line = false,
}: {
  /** "front" faces down-left (constant y), "side" faces down-right (constant x), "top" is flat (constant z). */
  on: "front" | "side" | "top";
  at: number;
  a0: number;
  a1: number;
  z0: number;
  z1: number;
  c: string;
  line?: boolean;
}) {
  const p: P3[] =
    on === "front"
      ? [[a0, at, z0], [a1, at, z0], [a1, at, z1], [a0, at, z1]]
      : on === "side"
        ? [[at, a0, z0], [at, a1, z0], [at, a1, z1], [at, a0, z1]]
        : [[a0, z0, at], [a1, z0, at], [a1, z1, at], [a0, z1, at]];
  return <polygon points={pts(p)} fill={c} stroke={line ? LINE : "none"} strokeWidth={0.9} strokeLinejoin="round" />;
}

export function Line3({ from, to, c = LINE, w = 1.3, dash }: { from: P3; to: P3; c?: string; w?: number; dash?: string }) {
  const [x1, y1] = project(...from);
  const [x2, y2] = project(...to);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />;
}

export function Dot3({ at, r = 1.3, c }: { at: P3; r?: number; c: string }) {
  const [x, y] = project(...at);
  return <circle cx={x} cy={y} r={r} fill={c} />;
}

/** The plate each device stands on. Turns yellow while that device is acting. */
export function Tile({ size = 58, active = false, tone }: { size?: number; active?: boolean; tone?: string }) {
  const s = size / 2;
  return (
    <g style={{ transition: "fill 200ms" }}>
      <Box x={-s} y={-s} z={-5} w={size} d={size} h={5} c={active ? "var(--sun)" : (tone ?? "var(--p-plate)")} sw={1.1} />
    </g>
  );
}

/* ------------------------------------------------------------------ *
 * Devices. All stand centred on the origin.
 * ------------------------------------------------------------------ */

export type DeviceKind =
  | "laptop"
  | "pc"
  | "phone"
  | "server"
  | "dns"
  | "router"
  | "switch"
  | "hub"
  | "modem"
  | "cloud"
  | "exchange"
  | "firewall"
  | "proxy"
  | "attacker"
  | "printer"
  | "isp"
  | "house"
  | "tap"
  | "slab-app"
  | "slab-transport"
  | "slab-network"
  | "slab-link";

const BLUE = "var(--p-blue)";
const RED = "var(--p-red)";
const YELLOW = "var(--p-yellow)";
const GREEN = "var(--p-green)";
const WHITE = "var(--p-white)";
const GREY = "var(--p-grey)";
const DARK = "var(--p-dark)";
const GLOW = "var(--p-screen)";

function Laptop({ body = WHITE, screen = GLOW }: { body?: string; screen?: string }) {
  return (
    <g>
      <Box x={-18} y={-13} z={3} w={36} d={2.5} h={24} c={body} />
      <Patch on="front" at={-10.5} a0={-15.5} a1={15.5} z0={6} z1={24.5} c={screen} line />
      <Patch on="front" at={-10.4} a0={-12.5} a1={2} z0={19} z1={21.5} c={WHITE} />
      <Patch on="front" at={-10.4} a0={-12.5} a1={8} z0={14.5} z1={16.5} c={WHITE} />
      <Patch on="front" at={-10.4} a0={-12.5} a1={-3} z0={10} z1={12} c={WHITE} />
      <Box x={-18} y={-13} z={0} w={36} d={27} h={3} c={body} />
      <Patch on="top" at={3} a0={-14} a1={14} z0={-6.5} z1={4} c={DARK} />
      <Patch on="top" at={3} a0={-5} a1={5} z0={6.5} z1={11.5} c={GREY} />
    </g>
  );
}

function Pc() {
  return (
    <g>
      <Box x={6} y={-16} w={12} d={26} h={28} c={BLUE} />
      <Patch on="front" at={10} a0={8.5} a1={15.5} z0={21} z1={23} c={WHITE} />
      <Patch on="front" at={10} a0={8.5} a1={15.5} z0={16.5} z1={18.5} c={WHITE} />
      <Dot3 at={[12, 10, 6]} c={GREEN} r={1.6} />
      <Box x={-11} y={-4} w={8} d={7} h={4} c={WHITE} />
      <Box x={-22} y={-3} z={4} w={26} d={3} h={20} c={WHITE} />
      <Patch on="front" at={0} a0={-19.8} a1={1.8} z0={6.3} z1={21.7} c={GLOW} line />
      <Patch on="front" at={0.1} a0={-17} a1={-6} z0={16} z1={18} c={WHITE} />
      <Patch on="front" at={0.1} a0={-17} a1={-2} z0={12} z1={14} c={WHITE} />
      <Box x={-20} y={8} w={21} d={7} h={2} c={GREY} />
    </g>
  );
}

function Phone() {
  return (
    <g>
      <Box x={-9} y={-2} w={18} d={4} h={33} c={DARK} />
      <Patch on="front" at={2} a0={-7} a1={7} z0={5} z1={30} c={GLOW} line />
      <Patch on="front" at={2.1} a0={-4.5} a1={4.5} z0={22} z1={27} c={YELLOW} />
      <Patch on="front" at={2.1} a0={-4.5} a1={4.5} z0={17} z1={19} c={WHITE} />
      <Patch on="front" at={2.1} a0={-4.5} a1={1} z0={13} z1={15} c={WHITE} />
      <Dot3 at={[0, 2, 2.6]} c={WHITE} r={1.2} />
    </g>
  );
}

function Server({ c = RED, body = WHITE }: { c?: string; body?: string }) {
  return (
    <g>
      <Box x={-13} y={-13} w={26} d={26} h={42} c={body} />
      {[6, 15, 24].map((z) => (
        <g key={z}>
          <Patch on="front" at={13} a0={-10} a1={10} z0={z} z1={z + 5.5} c={DARK} />
          <Dot3 at={[7, 13, z + 2.8]} c={GREEN} r={1.2} />
          <Patch on="front" at={13.1} a0={-8} a1={2} z0={z + 2.2} z1={z + 3.4} c={GREY} />
        </g>
      ))}
      <Box x={-13} y={-13} z={35} w={26} d={26} h={8} c={c} />
    </g>
  );
}

function Router({ c = YELLOW }: { c?: string }) {
  return (
    <g>
      <Line3 from={[-13, -11, 6]} to={[-13, -11, 34]} w={4.6} />
      <Line3 from={[-13, -11, 6]} to={[-13, -11, 34]} w={2.2} c={GREY} />
      <Line3 from={[13, -11, 6]} to={[13, -11, 34]} w={4.6} />
      <Line3 from={[13, -11, 6]} to={[13, -11, 34]} w={2.2} c={GREY} />
      <Box x={-19} y={-13} w={38} d={26} h={11} c={c} />
      {[-13, -7, -1].map((x) => (
        <Patch key={x} on="front" at={13} a0={x} a1={x + 4} z0={3} z1={7} c={DARK} />
      ))}
      <Dot3 at={[9, 13, 5.4]} c={WHITE} r={1.3} />
      <Dot3 at={[13.5, 13, 5.4]} c={GREEN} r={1.3} />
      {/* The four-way arrow printed on the lid, as on every router symbol. */}
      <Line3 from={[-8, 0, 11]} to={[8, 0, 11]} w={1.8} />
      <Line3 from={[0, -8, 11]} to={[0, 8, 11]} w={1.8} />
      <Line3 from={[8, 0, 11]} to={[4.5, -3, 11]} w={1.8} />
      <Line3 from={[8, 0, 11]} to={[4.5, 3, 11]} w={1.8} />
      <Line3 from={[-8, 0, 11]} to={[-4.5, -3, 11]} w={1.8} />
      <Line3 from={[-8, 0, 11]} to={[-4.5, 3, 11]} w={1.8} />
    </g>
  );
}

function Switch({ c = GREEN, hub = false }: { c?: string; hub?: boolean }) {
  return (
    <g>
      <Box x={-22} y={-13} w={44} d={26} h={11} c={c} />
      {[-18, -12, -6, 0, 6, 12].map((x) => (
        <Patch key={x} on="front" at={13} a0={x} a1={x + 4} z0={3} z1={7.5} c={DARK} />
      ))}
      {hub ? (
        <>
          <Dot3 at={[0, 0, 11]} r={3} c={LINE} />
          <Line3 from={[-12, 0, 11]} to={[12, 0, 11]} w={1.8} />
          <Line3 from={[0, -8, 11]} to={[0, 8, 11]} w={1.8} />
        </>
      ) : (
        <>
          <Line3 from={[-12, -3, 11]} to={[10, -3, 11]} w={1.8} />
          <Line3 from={[10, -3, 11]} to={[6, -6.5, 11]} w={1.8} />
          <Line3 from={[12, 4, 11]} to={[-10, 4, 11]} w={1.8} />
          <Line3 from={[-10, 4, 11]} to={[-6, 7.5, 11]} w={1.8} />
        </>
      )}
    </g>
  );
}

function Modem() {
  return (
    <g>
      <Box x={-7} y={-13} w={14} d={26} h={30} c={RED} />
      <Patch on="side" at={7} a0={-9} a1={9} z0={20} z1={25} c={DARK} />
      {[-7, -3, 1, 5].map((y, i) => (
        <Dot3 key={y} at={[7, y + 1, 22.5]} c={i < 3 ? GREEN : YELLOW} r={1.2} />
      ))}
      <Patch on="side" at={7} a0={-9} a1={9} z0={6} z1={8} c={WHITE} />
      <Patch on="side" at={7} a0={-9} a1={9} z0={10.5} z1={12.5} c={WHITE} />
    </g>
  );
}

function Cloud() {
  return (
    <g transform="translate(0 -14)">
      <path
        d="M-27 14c-8 0-13-5.5-13-12 0-6.5 5-11.5 11.5-11.8C-26.5-18-19-23-10.5-23-3.5-23 2.5-19.5 5.5-14c2-1.2 4.5-2 7-2 7 0 12.5 5 13 11.5C33-4 38 .2 38 5.5 38 10.5 33.5 14 28 14z"
        fill={WHITE}
        stroke={LINE}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      <path d="M-24 8c4.5 2.5 9 2.5 13 0M2 8c5 2.5 10 2.5 15 0" fill="none" stroke={GREY} strokeWidth={2.2} strokeLinecap="round" />
    </g>
  );
}

function Exchange() {
  return (
    <g>
      <Box x={-18} y={-15} w={36} d={30} h={24} c={WHITE} />
      {[-13, -3, 7].map((x) => (
        <Patch key={x} on="front" at={15} a0={x} a1={x + 6} z0={10} z1={18} c={BLUE} line />
      ))}
      <Patch on="side" at={18} a0={-4} a1={5} z0={0} z1={14} c={DARK} line />
      <Box x={-20} y={-17} z={24} w={40} d={34} h={4} c={RED} />
      <Line3 from={[-6, -4, 28]} to={[-6, -4, 46]} w={2} />
      <Line3 from={[-12, -4, 40]} to={[0, -4, 40]} w={1.8} />
      <Line3 from={[-10, -4, 45]} to={[-2, -4, 45]} w={1.8} />
    </g>
  );
}

function Firewall() {
  const rows = [0, 8, 16, 24];
  return (
    <g>
      <Box x={-6} y={-22} w={12} d={44} h={32} c={RED} />
      {rows.slice(1).map((z) => (
        <Line3 key={z} from={[6, -22, z]} to={[6, 22, z]} w={1} />
      ))}
      {rows.map((z, i) =>
        (i % 2 ? [-11, 0, 11] : [-16.5, -5.5, 5.5, 16.5]).map((y) => (
          <Line3 key={`${z}${y}`} from={[6, y, z]} to={[6, y, z + 8]} w={1} />
        )),
      )}
      {rows.slice(1).map((z) => (
        <Line3 key={`f${z}`} from={[-6, 22, z]} to={[6, 22, z]} w={1} />
      ))}
    </g>
  );
}

function Printer() {
  return (
    <g>
      <Box x={-10} y={-10} z={16} w={20} d={3} h={16} c={WHITE} />
      <Box x={-17} y={-13} w={34} d={26} h={16} c={GREY} />
      <Patch on="front" at={13} a0={-11} a1={11} z0={5} z1={8} c={DARK} />
      <Patch on="top" at={16} a0={-11} a1={11} z0={1} z1={8} c={DARK} />
      <Dot3 at={[13, 13, 12]} c={GREEN} r={1.3} />
    </g>
  );
}

function House() {
  const roof: P3[] = [[-17, 17, 20], [17, 17, 20], [17, 0, 36], [-17, 0, 36]];
  return (
    <g>
      <Box x={-15} y={-15} w={30} d={30} h={20} c={WHITE} />
      <Patch on="front" at={15} a0={-10} a1={-3} z0={8} z1={15} c={BLUE} line />
      <Patch on="front" at={15} a0={3} a1={10} z0={0} z1={14} c={RED} line />
      <polygon points={pts([[15, -17, 20], [15, 17, 20], [15, 0, 36]])} fill={shade(WHITE, 15)} stroke={LINE} strokeWidth={1.3} strokeLinejoin="round" />
      <polygon points={pts(roof)} fill={YELLOW} stroke={LINE} strokeWidth={1.3} strokeLinejoin="round" />
    </g>
  );
}

function Tap() {
  return (
    <g>
      <Box x={-5} y={-5} w={10} d={10} h={7} c={DARK} />
    </g>
  );
}

function Slab({ c }: { c: string }) {
  return (
    <g>
      <Box x={-30} y={-30} w={60} d={60} h={9} c={c} />
    </g>
  );
}

/** How tall each drawing is, so a packet can ride over it and a bubble can sit above it. */
export const DEVICE_HEIGHT: Record<DeviceKind, number> = {
  laptop: 27,
  pc: 28,
  phone: 33,
  server: 43,
  dns: 43,
  proxy: 43,
  router: 14,
  switch: 11,
  hub: 11,
  modem: 30,
  cloud: 24,
  exchange: 30,
  firewall: 32,
  attacker: 27,
  printer: 24,
  isp: 30,
  house: 34,
  tap: 7,
  "slab-app": 9,
  "slab-transport": 9,
  "slab-network": 9,
  "slab-link": 9,
};

export function Device({ kind }: { kind: DeviceKind }): ReactNode {
  switch (kind) {
    case "laptop":
      return <Laptop />;
    case "attacker":
      return <Laptop body={DARK} screen={RED} />;
    case "pc":
      return <Pc />;
    case "phone":
      return <Phone />;
    case "server":
      return <Server />;
    case "dns":
      return <Server c={BLUE} />;
    case "proxy":
      return <Server c={GREEN} />;
    case "router":
      return <Router />;
    case "switch":
      return <Switch />;
    case "hub":
      return <Switch c={GREY} hub />;
    case "modem":
      return <Modem />;
    case "cloud":
      return <Cloud />;
    case "exchange":
    case "isp":
      return <Exchange />;
    case "firewall":
      return <Firewall />;
    case "printer":
      return <Printer />;
    case "house":
      return <House />;
    case "tap":
      return <Tap />;
    case "slab-app":
      return <Slab c="var(--l-app)" />;
    case "slab-transport":
      return <Slab c="var(--l-transport)" />;
    case "slab-network":
      return <Slab c="var(--l-network)" />;
    case "slab-link":
      return <Slab c="var(--l-link)" />;
  }
}

/* ------------------------------------------------------------------ *
 * Packets: one brick per header, clipped onto the data.
 * ------------------------------------------------------------------ */

export type { LayerKey };
export type PacketShape = "bricks" | "digital" | "analog" | "locked";

const LAYER_COLOUR: Record<LayerKey, string> = {
  app: "var(--l-app)",
  transport: "var(--l-transport)",
  network: "var(--l-network)",
  link: "var(--l-link)",
};

export function PacketBricks({ layers, shape = "bricks" }: { layers: LayerKey[]; shape?: PacketShape }) {
  if (shape === "digital" || shape === "analog") {
    return (
      <g>
        <rect x={-22} y={-13} width={44} height={26} rx={5} fill="var(--p-white)" stroke={LINE} strokeWidth={1.4} />
        <path
          d={
            shape === "digital"
              ? "M-16 5V-6h7V5h7V-6h12V5h6"
              : "M-17 0c2.2-11 4.4-11 6.6 0s4.4 11 6.6 0 4.4-11 6.6 0 4.4 11 6.6 0 4.4-11 6.6 0"
          }
          fill="none"
          stroke={shape === "digital" ? "var(--l-network)" : "var(--l-app)"}
          strokeWidth={2.4}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </g>
    );
  }

  // Outermost header first, data last, exactly as they sit on the wire.
  const order: LayerKey[] = (["link", "network", "transport", "app"] as const).filter((l) => layers.includes(l));
  const widths = order.map((l) => (l === "app" ? 17 : 7));
  const total = widths.reduce((a, b) => a + b, 0);
  let cursor = total / 2;
  const boxes = order.map((l, i) => {
    cursor -= widths[i];
    return { l, x: cursor, w: widths[i] };
  });
  // Painter's order: far end (small x) first.
  return (
    <g>
      {[...boxes].reverse().map((b) => (
        <Box key={b.l} x={b.x} y={-8} w={b.w} d={16} h={12} c={shape === "locked" && b.l === "app" ? DARK : LAYER_COLOUR[b.l]} sw={1.2} />
      ))}
      {shape === "locked" && (
        <g transform={`translate(${project(-total / 2 + 8, 0, 12).join(" ")})`}>
          <path d="M-3.5-1.5v-3a3.5 3.5 0 017 0v3" fill="none" stroke="var(--p-white)" strokeWidth={1.8} />
          <rect x={-5} y={-2} width={10} height={7} rx={1.5} fill="var(--p-yellow)" stroke={LINE} strokeWidth={1} />
        </g>
      )}
    </g>
  );
}
