import { DEVICE_HEIGHT, project, type P3 } from "../../iso/kit";
import type { Move, WalkLink, WalkNode, WalkStep } from "../../walks/types";

/** Side of one grid square, and the gap between floors in an exploded view. */
const SQUARE = 96;
const FLOOR = 50;

export type Placed = WalkNode & { world: P3; sx: number; sy: number; top: number };

export type Scene = {
  w: number;
  h: number;
  /** Scale of the ground plan. */
  k: number;
  /** Scale of the drawings. Kept in a narrower range, so devices stay legible on a phone. */
  ds: number;
  origin: [number, number];
  narrow: boolean;
  nodes: Placed[];
  byId: Record<string, Placed>;
  toScreen: (p: P3) => [number, number];
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Fits a ground plan into the space available, leaving room for labels and bubbles. */
export function layout(nodes: WalkNode[], width: number, maxHeight: number, narrow: boolean, links: WalkLink[] = []): Scene {
  const spots = nodes.map((n) => {
    const [u, v, z = 0] = narrow ? n.tall : n.wide;
    return [u * SQUARE, v * SQUARE, z * FLOOR] as P3;
  });
  const flat = spots.map((p) => project(...p));
  const minX = Math.min(...flat.map((p) => p[0]));
  const maxX = Math.max(...flat.map((p) => p[0]));
  // A cable's bend can hang lower than any device. It needs less room below it than a labelled device does.
  const bends = links.map((l) => {
    const a = spots[nodes.findIndex((n) => n.id === l.a)];
    const b = spots[nodes.findIndex((n) => n.id === l.b)];
    return a[2] === b[2] ? project(...cornerOf(a, b, l))[1] - 46 : -Infinity;
  });
  const minY = Math.min(...flat.map((p) => p[1]));
  const maxY = Math.max(...flat.map((p) => p[1]), ...bends);
  const sides = !narrow && nodes.some((n) => n.label === "left" || n.label === "right");

  const padX = sides ? 206 : narrow ? 64 : 84;
  const padTop = narrow ? 92 : 104;
  const padBottom = 92;
  const bw = Math.max(1, maxX - minX);
  const bh = Math.max(1, maxY - minY);

  let k = Math.min((width - padX * 2) / bw, narrow ? 1.35 : 1.75);
  if (Number.isFinite(maxHeight)) k = Math.min(k, Math.max(0.5, (maxHeight - padTop - padBottom) / bh));
  k = clamp(k, 0.5, 1.75);

  const ds = clamp(k * 0.98, narrow ? 0.78 : 0.95, narrow ? 1.06 : 1.42);
  const h = Math.max(bh * k + padTop + padBottom, 280);
  const fullH = Number.isFinite(maxHeight) ? Math.max(h, maxHeight) : h;
  const ox = width / 2 - ((minX + maxX) / 2) * k;
  const oy = padTop + (fullH - padTop - padBottom - bh * k) / 2 - minY * k;

  const toScreen = (p: P3): [number, number] => {
    const [x, y] = project(...p);
    return [ox + x * k, oy + y * k];
  };
  const placed = nodes.map((n, i) => {
    const [sx, sy] = toScreen(spots[i]);
    return { ...n, world: spots[i], sx, sy, top: sy - DEVICE_HEIGHT[n.kind] * ds };
  });
  return {
    w: width,
    h: fullH,
    k,
    ds,
    origin: [ox, oy],
    narrow,
    nodes: placed,
    byId: Object.fromEntries(placed.map((n) => [n.id, n])),
    toScreen,
  };
}

const cornerOf = (a: P3, b: P3, link: WalkLink): P3 => (link.via === "v" ? [a[0], b[1], a[2]] : [b[0], a[1], a[2]]);

/** The ground track of a cable: straight when the ends line up, one right-angle bend when they do not. */
export function linkTrack(scene: Scene, link: WalkLink): P3[] {
  const a = scene.byId[link.a].world;
  const b = scene.byId[link.b].world;
  if (a[2] !== b[2]) return [a, b];
  if (Math.abs(a[0] - b[0]) < 1 || Math.abs(a[1] - b[1]) < 1) return [a, b];
  return [a, cornerOf(a, b, link), b];
}

export const findLink = (links: WalkLink[], a: string, b: string) =>
  links.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));

/* ------------------------------------------------------------------ *
 * A packet's journey, as a list of timed legs
 * ------------------------------------------------------------------ */

type Leg = { from: P3; to: P3; t0: number; t1: number };
type Stop = { t: number; dwellEnd: number; node: Placed };

export type Journey = {
  move: Move;
  start: number;
  end: number;
  legs: Leg[];
  stops: Stop[];
  track: P3[];
};

const PACE = 0.2; // world units per millisecond
const HOP = 300; // pause while a device in the middle deals with it

function buildJourney(scene: Scene, links: WalkLink[], move: Move, start: number): Journey {
  const legs: Leg[] = [];
  const stops: Stop[] = [];
  const track: P3[] = [];
  let t = start;

  stops.push({ t, dwellEnd: t, node: scene.byId[move.path[0]] });
  for (let i = 0; i < move.path.length - 1; i++) {
    const link = findLink(links, move.path[i], move.path[i + 1]);
    if (!link) throw new Error(`No cable between ${move.path[i]} and ${move.path[i + 1]}`);
    let pts = linkTrack(scene, link);
    if (link.a !== move.path[i]) pts = [...pts].reverse();
    for (let j = 0; j < pts.length - 1; j++) {
      const len = Math.hypot(pts[j + 1][0] - pts[j][0], pts[j + 1][1] - pts[j][1], pts[j + 1][2] - pts[j][2]);
      const dur = Math.max(160, len / PACE);
      legs.push({ from: pts[j], to: pts[j + 1], t0: t, t1: t + dur });
      t += dur;
    }
    track.push(...(track.length ? pts.slice(1) : pts));
    const node = scene.byId[move.path[i + 1]];
    const last = i === move.path.length - 2;
    const dwell = last || node.kind === "tap" ? 0 : HOP;
    stops.push({ t, dwellEnd: t + dwell, node });
    t += dwell;
  }

  const full = t - start;
  const end = move.lost != null ? start + full * move.lost : t;
  return { move, start, end, legs, stops, track };
}

export type Schedule = { journeys: Journey[]; total: number; think: number };

/** Lays a step's moves out in time. A speech bubble gets a beat to be read before anything leaves. */
export function schedule(scene: Scene, links: WalkLink[], step: WalkStep): Schedule {
  const think = step.say && step.say.when !== "end" && step.moves?.length ? 900 : 200;
  const journeys: Journey[] = [];
  let cursor = think;
  let groupStart = think;
  for (const move of step.moves ?? []) {
    if (move.then) groupStart = cursor + 180;
    const j = buildJourney(scene, links, move, groupStart);
    journeys.push(j);
    cursor = Math.max(cursor, j.end);
  }
  return { journeys, total: step.moves?.length ? cursor + 120 : 500, think };
}

const ease = (x: number) => x * x * (3 - 2 * x);

/** Screen position of a packet at a given moment, riding up and over each device it reaches. */
export function packetAt(scene: Scene, j: Journey, time: number) {
  const t = clamp(time, j.start, j.end);
  let at: P3 = j.legs[0].from;
  for (const leg of j.legs) {
    if (t >= leg.t1) at = leg.to;
    else if (t >= leg.t0) {
      const u = (t - leg.t0) / (leg.t1 - leg.t0);
      at = [0, 1, 2].map((i) => leg.from[i] + (leg.to[i] - leg.from[i]) * u) as P3;
      break;
    }
  }
  let lift = 9 * scene.ds;
  for (const s of j.stops) {
    const d = Math.hypot(at[0] - s.node.world[0], at[1] - s.node.world[1], at[2] - s.node.world[2]);
    const near = clamp(1 - (d - 12) / 34, 0, 1);
    lift = Math.max(lift, 9 * scene.ds + ease(near) * (DEVICE_HEIGHT[s.node.kind] * scene.ds - 2));
  }
  const [x, y] = scene.toScreen(at);
  return { x, y: y - lift, ground: [x, y] as [number, number], begun: time >= j.start, finished: time >= j.end };
}

export const toPath = (scene: Scene, track: P3[]) =>
  track.map((p, i) => `${i ? "L" : "M"}${scene.toScreen(p).map((n) => n.toFixed(1)).join(" ")}`).join("");
