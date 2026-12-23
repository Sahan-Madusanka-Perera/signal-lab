import { app, ip, pack, udp, type Walk, type WalkStep } from "./types.ts";

const A = "192.168.1.11";
const B = "203.0.113.60";
const d = (n: number) => pack(ip(A, B), udp("40000", "40002"), app("Voice", { Moment: `${n} of 3` }));
const up = ["phone", "net", "friend"];

const start: WalkStep = {
  title: "No knock, just talk",
  layer: "transport",
  plain: "This is a voice call. UDP does not say hello first. The moment there is sound to send, it is sent.",
  exam: "UDP is connectionless. No handshake takes place, so the first datagram can carry data immediately.",
  deep: "Call apps do set up the call itself, but that is done by the application. UDP takes no part in it.",
  moves: [{ path: up, label: "Sound 1", packet: d(1) }],
  ask: {
    prompt: "A voice call is starting. What does UDP send first?",
    options: ["A request to connect", "The sound itself", "A test message to measure the speed"],
    answer: 1,
    why: "UDP has no connection to set up. That saves time, which matters when two people are talking.",
  },
};

export const walk: Walk = {
  id: "udp",
  nodes: [
    { id: "phone", kind: "phone", name: "Your phone", addr: "talking", wide: [0, 0], tall: [0, 0] },
    { id: "net", kind: "cloud", name: "Internet", wide: [1.45, 0], tall: [1.15, 0.25], pass: true },
    { id: "friend", kind: "phone", name: "Friend's phone", addr: "listening", wide: [1.45, -1.45], tall: [1.4, 1.5] },
  ],
  links: [
    { id: "l1", a: "phone", b: "net" },
    { id: "l2", a: "net", b: "friend" },
  ],
  scenarios: [
    {
      id: "good", label: "Everything arrives", what: "A voice call on a healthy network.",
      steps: [
        start,
        {
          title: "Keep going, no receipts",
          layer: "transport",
          plain: "More sound follows straight away. Nobody sends receipts, and your phone does not wait for any.",
          exam: "Datagrams are sent one after another with no acknowledgements, no ordering and no flow control.",
          deep: "The UDP header is 8 bytes long. A TCP header is at least 20.",
          moves: [
            { path: up, label: "Sound 2", packet: d(2) },
            { path: up, label: "Sound 3", then: true, packet: d(3) },
          ],
          say: { at: "friend", text: "I can hear you clearly.", when: "end" },
        },
      ],
    },
    {
      id: "lost", label: "Some sound is lost", what: "The network drops one piece of the call.",
      steps: [
        { ...start, ask: undefined },
        {
          title: "Sound 2 disappears",
          layer: "transport",
          plain: "One small piece of sound is lost. Your phone never finds out, because UDP does not check.",
          exam: "The datagram is dropped by the network. UDP has no acknowledgements, so the loss is not detected by the protocol.",
          deep: "The application may notice a gap, because voice data usually carries its own time stamps. UDP itself does not.",
          moves: [{ path: up, label: "Sound 2", lost: 0.55, packet: d(2) }],
        },
        {
          title: "Carry on regardless",
          layer: "transport",
          plain: "Sound 3 is sent as normal. Your friend hears a tiny click, and the talk goes on. Sending sound 2 again would be useless: that moment has passed.",
          exam: "Transmission continues without retransmission. For real-time traffic a late packet is worthless, so speed is preferred to reliability.",
          deep: "Voice apps hide a short gap by stretching the sound on either side of it.",
          moves: [{ path: up, label: "Sound 3", packet: d(3) }],
          say: { at: "friend", text: "You clicked for a moment. Go on!", when: "end" },
          ask: {
            prompt: "Sound 2 was lost. Should it be sent again?",
            options: ["Yes, every byte matters", "No, it would arrive too late to be useful", "Yes, but only after the call ends"],
            answer: 1,
            why: "In live speech, old sound is no use. This is exactly why calls, live video and games choose UDP.",
          },
        },
      ],
    },
  ],
  remember: [
    "UDP has no handshake, no acknowledgement and no retransmission.",
    "It is faster and lighter than TCP, but not reliable.",
    "Used by voice, live video, games, DNS and DHCP.",
  ],
};
