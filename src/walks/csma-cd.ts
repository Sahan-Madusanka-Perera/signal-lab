import { app, eth, pack, type Move, type Walk, type WalkStep } from "./types.ts";

const ids = ["a", "b", "c", "d"];
const between = (from: string, to: string) => {
  const i = ids.indexOf(from), j = ids.indexOf(to), step = j > i ? 1 : -1;
  const taps: string[] = [];
  for (let k = i; k !== j + step; k += step) taps.push(`t${ids[k]}`);
  return [from, ...taps, to];
};
const f = (from: string, to: string) => pack(eth(`MAC of ${from}`, `MAC of ${to}`), app("Data", { Message: `For ${to}` }));
const onBus = (from: string, to: string, then = false): Move[] =>
  ids.filter((x) => x !== from).map((x, i) => ({ path: between(from, x), label: `To ${to}`, packet: f(from.toUpperCase(), to), then: then && i === 0 }));

const listen: WalkStep = {
  title: "Listen before you talk",
  layer: "link",
  plain: "All four PCs share one cable, so only one can speak at a time. PC A listens first. The cable is quiet.",
  exam: "Carrier sense: a station checks whether the medium is idle before transmitting. If it is busy, the station waits.",
  deep: "In the name CSMA/CD, CS stands for carrier sense and MA for multiple access: many stations share one medium.",
  focus: ["a"],
  say: { at: "a", text: "Quiet? Good. My turn." },
};

export const walk: Walk = {
  id: "csma-cd",
  nodes: [
    ...ids.map((x, i) => ({ id: `t${x}`, kind: "tap" as const, name: "", wide: [i * 0.95, 0] as [number, number], tall: [i * 0.86, i * 0.86] as [number, number], pass: true })),
    { id: "a", kind: "pc", name: "PC A", wide: [0, -0.95], tall: [0.75, -0.75] },
    { id: "b", kind: "pc", name: "PC B", wide: [0.95, 0.95], tall: [0.11, 1.61] },
    { id: "c", kind: "pc", name: "PC C", wide: [1.9, -0.95], tall: [2.47, 0.97] },
    { id: "d", kind: "pc", name: "PC D", wide: [2.85, 0.95], tall: [1.83, 3.33] },
  ],
  links: [
    { id: "ab", a: "ta", b: "tb" },
    { id: "bc", a: "tb", b: "tc" },
    { id: "cd", a: "tc", b: "td" },
    ...ids.map((x) => ({ id: `d${x}`, a: x, b: `t${x}` })),
  ],
  scenarios: [
    {
      id: "free", label: "One at a time", what: "Only one PC wants to send, so all goes well.",
      steps: [
        listen,
        {
          title: "The message reaches everyone",
          layer: "link",
          plain: "A sends a message to C. On a shared cable it reaches every PC, but only C keeps it.",
          exam: "The frame travels along the whole bus. Every station receives it, and only the one whose MAC address matches the destination accepts it.",
          deep: "A terminator at each end of the cable absorbs the signal. Without one it would bounce back and collide with itself.",
          moves: onBus("a", "C"),
          say: { at: "c", text: "That one is mine.", when: "end" },
        },
      ],
    },
    {
      id: "crash", label: "Two start together", what: "A and D both find the cable quiet at the same moment.",
      steps: [
        {
          ...listen,
          title: "Both hear silence",
          plain: "A and D both want to send. Both listen, and both hear nothing. So both decide to go.",
          exam: "Two stations sense that the medium is idle at almost the same time, and both begin to transmit.",
          deep: "Listening cannot prevent this. A signal takes time to travel, so D cannot yet hear that A has just started.",
          focus: ["a", "d"],
        },
        {
          title: "The signals crash",
          layer: "link",
          plain: "The two messages meet in the middle of the cable and spoil each other. Now nobody can read either one.",
          exam: "A collision occurs. The two signals combine and both frames are destroyed.",
          deep: "On coaxial cable the voltage rises above anything one station could produce, and that is how the collision is recognised.",
          moves: [
            { path: between("a", "c"), label: "To C", packet: f("A", "C"), lost: 0.66, lostWord: "crash" },
            { path: between("d", "b"), label: "To B", packet: f("D", "B"), lost: 0.66, lostWord: "crash" },
          ],
          ask: {
            prompt: "A and D transmit at the same time on one cable. What happens?",
            options: ["Both messages arrive, one after the other", "The stronger signal wins", "The signals mix, and both messages are ruined"],
            answer: 2,
            why: "There is only one cable. Two signals on it at once add together, and neither can be recovered.",
          },
        },
        {
          title: "Stop, and wait a random time",
          layer: "link",
          plain: "Both PCs notice the crash and stop at once. Each picks its own random waiting time, so they do not start together again.",
          exam: "Collision detection: each station stops, sends a jam signal so that all stations know, and then waits for a random back-off time.",
          deep: "The range of possible waits doubles after every collision in a row. This is called binary exponential back-off.",
          focus: ["a", "d"],
          set: { a: "waits 3 slots", d: "waits 1 slot" },
          say: { at: "d", text: "I will wait for 1." },
        },
        {
          title: "D goes first",
          layer: "link",
          plain: "D has the shorter wait. It listens, hears nothing, and sends. This time the cable is all its own.",
          exam: "The station whose back-off ends first senses that the medium is idle and retransmits successfully.",
          deep: "Slotted ALOHA has no listening step at all. That is the main reason why Ethernet performs so much better.",
          moves: onBus("d", "B"),
          set: { d: "sent" },
        },
        {
          title: "Then A",
          layer: "link",
          plain: "A finishes waiting, listens, and sends. Both messages have now arrived.",
          exam: "The other station waits until the medium is idle, then retransmits its frame.",
          deep: "Modern Ethernet uses switches and full duplex cables, so nothing is shared and CSMA/CD is no longer needed in practice.",
          moves: onBus("a", "C"),
          set: { a: "sent" },
        },
      ],
    },
  ],
  remember: [
    "Carrier sense: listen first. Multiple access: many share one medium. Collision detection: notice a crash and stop.",
    "After a collision, each station waits a random time before trying again.",
    "A message on a bus reaches every device, but only the addressed one accepts it.",
  ],
};
