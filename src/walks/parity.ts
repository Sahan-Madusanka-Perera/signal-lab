import type { Walk, WalkStep } from "./types.ts";

const cols = ["", "Data bits", "Parity", "1s"];
const T = "Even parity: the count of 1s must be even";
const sent = ["Sent", "1011001", "0", "4"];
const count: WalkStep = {
  title: "Count the 1s and add one bit",
  layer: "link",
  plain: "The sender wants to send 1011001. It counts the 1s: there are four, which is even. So the extra bit is 0, to keep the count even.",
  exam: "In even parity, a parity bit is added so that the total number of 1s is even. 1011001 has four 1s, so the parity bit is 0.",
  deep: "The parity bit is the exclusive OR of all the data bits, so hardware can calculate it as the bits go past.",
  focus: ["a"],
  say: { at: "a", text: "Four 1s. The extra bit is 0." },
  table: { title: T, cols, rows: [sent] },
};
const send = (label: string, plain: string, exam: string): WalkStep => ({
  title: "Send all eight bits",
  layer: "link", plain, exam,
  deep: "Noise tends to come in bursts, so several bits in a row are often damaged together. Stronger codes such as CRC are designed for that.",
  moves: [{ path: ["a", "b"], label, shape: "digital" }],
  table: { title: T, cols, rows: [sent] },
});

export const walk: Walk = {
  id: "parity",
  nodes: [
    { id: "a", kind: "pc", name: "Sender", wide: [0, 0], tall: [0, 0] },
    { id: "b", kind: "pc", name: "Receiver", wide: [1.3, -1.3], tall: [1.5, 0.35] },
  ],
  links: [{ id: "l", a: "a", b: "b" }],
  scenarios: [
    {
      id: "ok", label: "No errors", what: "Seven bits of data and one parity bit cross a clean cable.",
      steps: [
        count,
        send("1011001 0", "The seven bits and the extra bit cross the cable together.", "The data bits and the parity bit are transmitted together as one unit."),
        {
          title: "Count again",
          layer: "link",
          plain: "The receiver counts the 1s. Four is even, so everything looks fine.",
          exam: "The receiver counts the 1s, including the parity bit. The total is even, so no error is detected.",
          deep: "The receiver never sees the original. It can only check that what arrived obeys the rule.",
          focus: ["b"],
          say: { at: "b", text: "Four. Even. Accepted." },
          table: { title: T, cols, rows: [sent, ["Received", "1011001", "0", "4"]], fresh: [1] },
        },
      ],
    },
    {
      id: "one", label: "One bit flips", what: "Noise on the cable turns one bit upside down.",
      steps: [
        count,
        send("1001001 0", "On the way, noise changes one bit. The third 1 is now a 0.".replace("third 1", "third bit, a 1,"), "Noise corrupts one bit in transit: the third bit changes from 1 to 0."),
        {
          title: "The count is odd",
          layer: "link",
          plain: "The receiver counts three 1s. That is odd, so something must have changed. It asks for the data again.",
          exam: "The total number of 1s is odd, so an error is detected. Parity cannot show which bit is wrong, so the data must be sent again.",
          deep: "To find and correct the wrong bit you need more check bits, as in a Hamming code.",
          focus: ["b"],
          say: { at: "b", text: "Three? That is wrong." },
          table: { title: T, cols, rows: [sent, ["Received", "1001001", "0", "3"]], fresh: [1] },
          ask: {
            prompt: "One bit flipped, so three 1s arrive. What can the receiver tell?",
            options: ["Exactly which bit changed", "That something changed, but not which bit", "Nothing at all"],
            answer: 1,
            why: "An odd total breaks the rule, so there is an error somewhere. The count alone gives no position.",
          },
        },
      ],
    },
    {
      id: "two", label: "Two bits flip", what: "The weak point of parity.",
      steps: [
        count,
        send("1000001 0", "This time noise changes two bits.", "Noise corrupts two bits in transit: the third and fourth bits both change from 1 to 0."),
        {
          title: "It looks fine, but it is not",
          layer: "link",
          plain: "Two 1s arrive. Two is even, so the receiver accepts the data. But it is wrong, and nobody knows.",
          exam: "The total is still even, so the error is not detected. Simple parity detects only an odd number of bit errors.",
          deep: "This is why important links use a checksum or CRC as well. The trailer of every Ethernet frame holds a 32-bit CRC.",
          focus: ["b"],
          say: { at: "b", text: "Even. Accepted. (Oh dear.)" },
          table: { title: T, cols, rows: [sent, ["Received", "1000001", "0", "2"]], fresh: [1] },
          ask: {
            prompt: "Two bits flipped, so two 1s arrive. What does the receiver decide?",
            options: ["There is an error", "Everything is fine", "It cannot decide"],
            answer: 1,
            why: "Two is even, so the rule holds. An even number of errors always slips through.",
          },
        },
      ],
    },
  ],
  remember: [
    "Even parity: the total number of 1s, with the parity bit, is even. Odd parity: it is odd.",
    "Parity detects an odd number of bit errors. It misses an even number.",
    "It detects errors but cannot correct them.",
  ],
};
