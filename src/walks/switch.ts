import { app, eth, pack, type Walk, type WalkNode, type WalkStep } from "./types.ts";

const f = (from: string, to: string, text: string) => pack(eth(from, to), app("Data", { Message: text }));
const nodes = (kind: "switch" | "hub"): WalkNode[] => [
  { id: "a", kind: "pc", name: "PC A", addr: "port 1", wide: [0, 0], tall: [-0.5, 0.5] },
  { id: "c", kind: "pc", name: "PC C", addr: "port 3", wide: [1.3, -1.3], tall: [0.5, -0.5] },
  { id: "mid", kind, name: kind === "hub" ? "Hub" : "Switch", wide: [1.3, 0], tall: [0.675, 0.675] },
  { id: "b", kind: "pc", name: "PC B", addr: "port 2", wide: [1.3, 1.1], tall: [0.85, 1.85] },
  { id: "d", kind: "pc", name: "PC D", addr: "port 4", wide: [2.6, 0], tall: [1.85, 0.85] },
];
const T = "Switch's MAC address table";
const cols = ["Port", "MAC address"];

const learn: WalkStep[] = [
  {
    title: "The table starts empty",
    layer: "link",
    plain: "A switch has just been turned on. It has four PCs plugged in, but it does not know who is where.",
    exam: "A switch works at the data link layer. It keeps a MAC address table that maps each port to the device connected to it.",
    deep: "Unlike a hub, a switch reads and stores the whole frame before it sends it on, so it can also discard damaged ones.",
    focus: ["mid"],
    table: { title: T, cols, rows: [] },
    say: { at: "mid", text: "Who is on which port?" },
  },
  {
    title: "A sends, and the switch learns",
    layer: "link",
    plain: "PC A sends something to PC C. The switch looks at who sent it and notes: A is on port 1.",
    exam: "The switch reads the source MAC address of the incoming frame and records it against the port it arrived on.",
    deep: "Switches learn from source addresses only. An address that never sends anything is never learned.",
    moves: [{ path: ["a", "mid"], label: "To C", packet: f("MAC of A", "MAC of C", "Hello C") }],
    table: { title: T, cols, rows: [["1", "MAC of A"]], fresh: [0] },
  },
  {
    title: "C is unknown, so try every port",
    layer: "link",
    plain: "The switch does not know where C is yet. So, just this once, it sends the frame out of every other port. B and D ignore it.",
    exam: "The destination MAC address is not in the table, so the switch floods the frame out of every port except the one it arrived on.",
    deep: "Broadcast frames are always flooded in this way, because their destination is everyone.",
    moves: ["c", "b", "d"].map((t) => ({ path: ["mid", t], label: "To C", packet: f("MAC of A", "MAC of C", "Hello C") })),
    table: { title: T, cols, rows: [["1", "MAC of A"]] },
    ask: {
      prompt: "The frame is for C, but C is not in the table. What does the switch do?",
      options: ["Throws the frame away", "Sends it out of every other port", "Sends it back to A"],
      answer: 1,
      why: "It would rather reach too many than reach nobody. The devices it was not meant for ignore it.",
    },
  },
  {
    title: "C answers, and is learned too",
    layer: "link",
    plain: "C replies. Now the switch knows that C is on port 3. It already knows A, so the reply goes to A and nobody else.",
    exam: "C's source address is recorded. The destination, A, is in the table, so the frame is forwarded out of port 1 only.",
    deep: "Entries are removed after about five minutes of silence, so that a PC moved to another port is found again.",
    moves: [{ path: ["c", "mid", "a"], label: "To A", packet: f("MAC of C", "MAC of A", "Hello A") }],
    table: { title: T, cols, rows: [["1", "MAC of A"], ["3", "MAC of C"]], fresh: [1] },
  },
  {
    title: "From now on, straight there",
    layer: "link",
    plain: "The next message from A to C goes only to C. B and D can talk to each other at the same moment without getting in the way.",
    exam: "Frames are forwarded only to the destination port. Several pairs of devices can communicate at once, so there are no collisions between them.",
    deep: "Each port is its own collision domain. With full duplex links, which are now standard, collisions do not happen at all.",
    moves: [
      { path: ["a", "mid", "c"], label: "To C", packet: f("MAC of A", "MAC of C", "Got it") },
      { path: ["b", "mid", "d"], label: "To D", packet: f("MAC of B", "MAC of D", "Hi D") },
    ],
    table: { title: T, cols, rows: [["1", "MAC of A"], ["3", "MAC of C"], ["2", "MAC of B"], ["4", "MAC of D"]] },
  },
];

const hub: WalkStep[] = [
  {
    title: "A hub does not read anything",
    layer: "link",
    plain: "A hub is only a meeting point for cables. It cannot read addresses. Whatever comes in goes out everywhere.",
    exam: "A hub works at the physical layer. It has no MAC address table and simply regenerates the signal.",
    deep: "Because it handles signals and not frames, a hub cannot even tell when a frame has been damaged.",
    focus: ["mid"],
    say: { at: "mid", text: "I just repeat what I hear." },
  },
  {
    title: "A sends to C, and everyone hears",
    layer: "link",
    plain: "The message is for C, but B and D get a copy as well. They have to look at it and throw it away. They could also read it.",
    exam: "The hub repeats the signal out of every other port. This wastes bandwidth and is a security risk, since every device receives all traffic.",
    deep: "A network card normally drops frames that are not addressed to it. In promiscuous mode it keeps them all, which is how packet sniffers work.",
    moves: [
      { path: ["a", "mid"], label: "To C", packet: f("MAC of A", "MAC of C", "Hello C") },
      ...["c", "b", "d"].map((t, i) => ({ path: ["mid", t], label: "To C", then: i === 0, packet: f("MAC of A", "MAC of C", "Hello C") })),
    ],
    ask: {
      prompt: "PC A sends a private message to C through a hub. Who receives it?",
      options: ["Only C", "B, C and D", "Nobody, a hub cannot deliver messages"],
      answer: 1,
      why: "A hub repeats the signal on every port, every time. It never learns.",
    },
  },
  {
    title: "Two at once: a crash",
    layer: "link",
    plain: "A and D send at the same moment. The hub mixes the two signals together, and neither message can be read.",
    exam: "All devices on a hub share one collision domain. If two transmit at the same time, a collision occurs and both frames must be sent again.",
    deep: "A hub is therefore half duplex: at any one moment, one device talks and the rest listen.",
    moves: [
      { path: ["a", "mid"], label: "To C", lost: 0.97, lostWord: "crash", packet: f("MAC of A", "MAC of C", "Hello") },
      { path: ["d", "mid"], label: "To B", lost: 0.97, lostWord: "crash", packet: f("MAC of D", "MAC of B", "Hi") },
    ],
  },
];

const links = ["a", "b", "c", "d"].map((n) => ({ id: `l${n}`, a: n, b: "mid" }));
export const walk: Walk = {
  id: "switch",
  nodes: nodes("switch"),
  links,
  scenarios: [
    { id: "switch", label: "With a switch", what: "A switch learns where everyone is, just by listening.", steps: learn },
    { id: "hub", label: "With a hub", what: "The same four PCs, plugged into a hub instead.", steps: hub, nodes: nodes("hub") },
  ],
  remember: [
    "A hub repeats the signal to every port. A switch sends the frame only where it needs to go.",
    "A switch learns from the source MAC address and forwards by the destination MAC address.",
    "If the destination is unknown, a switch floods the frame.",
    "Hub: physical layer. Switch: data link layer.",
  ],
};
