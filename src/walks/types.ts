/**
 * A walkthrough is data, not code: a set of devices, the cables between them,
 * and a list of steps. The player turns that into the animated network map, the
 * message timeline and the packet inspector, so all three always agree.
 */

export type NodeKind =
  | "laptop" | "pc" | "phone" | "server" | "dns" | "router" | "switch" | "hub" | "modem" | "cloud"
  | "exchange" | "firewall" | "proxy" | "attacker" | "printer" | "isp" | "house" | "tap"
  | "slab-app" | "slab-transport" | "slab-network" | "slab-link";

/** Ground position in grid squares, plus an optional height for exploded views. */
export type Spot = [u: number, v: number, z?: number];

export type WalkNode = {
  id: string;
  kind: NodeKind;
  name: string;
  /** Address or status shown under the name. A step can change it. */
  addr?: string;
  wide: Spot;
  /** Position on a narrow (phone) stage. */
  tall: Spot;
  /** Leave this node out of the message timeline. */
  pass?: boolean;
  /** Which side of the drawing the label sits on. */
  label?: "below" | "left" | "right";
};

export type WalkLink = {
  id: string;
  a: string;
  b: string;
  kind?: "cable" | "wifi" | "phone";
  /** Which axis the cable follows first when the two ends are not in line. */
  via?: "u" | "v";
};

export type Layer = "app" | "transport" | "network" | "link";

/** [name, value, change?]. The third entry marks a field that this hop altered. */
export type Field = [name: string, value: string, change?: "changed" | "new"];

export type Packet = {
  layers: { layer: Layer; name: string; fields: Field[] }[];
};

export type Move = {
  /** Node ids, in order. */
  path: string[];
  label: string;
  packet?: Packet;
  /** Override which bricks are drawn, when there is no packet to inspect. */
  bricks?: Layer[];
  shape?: "bricks" | "digital" | "analog" | "locked";
  /** Start once the previous move has finished, rather than together with it. */
  then?: boolean;
  /** Fraction of the path at which it is lost. */
  lost?: number;
  /** Word shown where it stopped: "lost", "blocked". */
  lostWord?: string;
};

export type Ask = {
  prompt: string;
  options: string[];
  /** Index of the right answer. */
  answer: number;
  why: string;
};

export type WalkStep = {
  title: string;
  /** The layer doing the work, so the step can be placed on the model. */
  layer?: Layer;
  /** Everyday language. No term is used that has not been explained. */
  plain: string;
  /** The wording that earns marks. */
  exam: string;
  /** What goes further than the paper asks. */
  deep?: string;
  moves?: Move[];
  /** Devices that are working during this step. Senders and receivers are added automatically. */
  focus?: string[];
  say?: { at: string; text: string; when?: "start" | "end" };
  /** Changes to a node's address line that last from here on. */
  set?: Record<string, string>;
  /** What a device has written down. */
  table?: { title: string; cols: string[]; rows: string[][]; fresh?: number[] };
  /** Links that are cut from this step until a later step lists others. */
  down?: string[];
  ask?: Ask;
};

export type Scenario = {
  id: string;
  label: string;
  /** One line on what is different in this version. */
  what: string;
  steps: WalkStep[];
  nodes?: WalkNode[];
  links?: WalkLink[];
};

export type Walk = {
  id: string;
  nodes: WalkNode[];
  links: WalkLink[];
  scenarios: Scenario[];
  /** Shown at the end. Written so they can be copied into revision notes. */
  remember: string[];
};

export type WalkMeta = {
  id: string;
  title: string;
  question: string;
  lessonId: string;
  sectionId: string;
  layer: Layer;
  /** Goes further than the syllabus. */
  extra?: boolean;
  scenarios: string[];
  /** Devices drawn on its card. */
  cast: NodeKind[];
};

/* ------------------------------------------------------------------ *
 * Shorthand for building packets
 * ------------------------------------------------------------------ */

type Part = Packet["layers"][number];
const mark = (k: string, v: string): Field =>
  v.endsWith("*") ? [k, v.slice(0, -1), "changed"] : v.endsWith("+") ? [k, v.slice(0, -1), "new"] : [k, v];
const fields = (o: Record<string, string>): Field[] => Object.entries(o).map(([k, v]) => mark(k, v));

/** End a value with * to mark it as changed at this hop, or + as new. */
export const eth = (from: string, to: string, more: Record<string, string> = {}): Part => ({
  layer: "link", name: "Frame header", fields: fields({ "Source MAC": from, "Destination MAC": to, ...more }),
});
export const ip = (from: string, to: string, more: Record<string, string> = {}): Part => ({
  layer: "network", name: "IP header", fields: fields({ "Source IP": from, "Destination IP": to, ...more }),
});
export const tcp = (from: string, to: string, more: Record<string, string> = {}): Part => ({
  layer: "transport", name: "TCP header", fields: fields({ "Source port": from, "Destination port": to, ...more }),
});
export const udp = (from: string, to: string, more: Record<string, string> = {}): Part => ({
  layer: "transport", name: "UDP header", fields: fields({ "Source port": from, "Destination port": to, ...more }),
});
export const app = (name: string, more: Record<string, string>): Part => ({ layer: "app", name, fields: fields(more) });
export const pack = (...layers: Part[]): Packet => ({ layers });
