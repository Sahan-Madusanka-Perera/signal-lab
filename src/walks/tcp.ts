import { app, ip, pack, tcp, type Walk, type WalkStep } from "./types.ts";

const C = "192.168.1.10";
const S = "203.0.113.80";
const out = (more: Record<string, string>, data?: string) =>
  data ? pack(ip(C, S), tcp("51800", "80", more), app("File", { Part: data })) : pack(ip(C, S), tcp("51800", "80", more));
const back = (more: Record<string, string>) => pack(ip(S, C), tcp("80", "51800", more));
const up = ["laptop", "net", "server"];
const dn = ["server", "net", "laptop"];

const handshake: WalkStep[] = [
  {
    title: "SYN: can you hear me?",
    layer: "transport",
    plain: "Before sending the file, the laptop knocks. It sends a short message with no data in it, only a request to start.",
    exam: "The client sends a segment with the SYN flag set to request a connection.",
    deep: "SYN is short for synchronise. The segment carries the client's first sequence number, here 100.",
    moves: [{ path: up, label: "SYN", packet: out({ Flags: "SYN", Sequence: "100" }) }],
  },
  {
    title: "SYN-ACK: yes, can you hear me?",
    layer: "transport",
    plain: "The server answers yes, and asks the same question back. A conversation needs both directions to work.",
    exam: "The server replies with SYN and ACK set. It acknowledges the client's request and asks for a connection in the other direction.",
    deep: "The acknowledgement number is 101: the server is saying which byte it expects next.",
    moves: [{ path: dn, label: "SYN-ACK", packet: back({ Flags: "SYN, ACK", Sequence: "500", Acknowledge: "101+" }) }],
    ask: {
      prompt: "The server got the knock. What does it send back?",
      options: ["The file", "An acknowledgement, plus its own request to connect", "Nothing, it just waits"],
      answer: 1,
      why: "Data must be able to flow both ways, so the server acknowledges the client and asks to open its own direction in the same message.",
    },
  },
  {
    title: "ACK: we are connected",
    layer: "transport",
    plain: "The laptop confirms. Now both sides know that both directions work, and the file can be sent.",
    exam: "The client sends ACK. The three-way handshake is complete and the connection is established.",
    deep: "Two messages would not be enough, because the server would never learn whether its own reply arrived.",
    moves: [{ path: up, label: "ACK", packet: out({ Flags: "ACK", Sequence: "101", Acknowledge: "501+" }) }],
    set: { laptop: "connected", server: "connected" },
  },
];

const part = (n: 1 | 2): WalkStep => ({
  title: n === 1 ? "Send part 1, wait for a receipt" : "Send part 2 the same way",
  layer: "transport",
  plain: n === 1 ? "The file is cut into numbered parts. Each part that arrives gets a receipt." : "The next part goes out, and its receipt comes back. Nothing is assumed to have arrived until the receipt is in.",
  exam: n === 1 ? "Data is divided into numbered segments. The receiver returns an acknowledgement for what it has received." : "Each acknowledgement names the next byte expected, which confirms that everything before it arrived in order.",
  deep: "Real TCP does not stop after every segment. It keeps a window of several segments in flight, and the size of the window controls the speed.",
  moves: [
    { path: up, label: `Part ${n}`, packet: out({ Sequence: n === 1 ? "101" : "601" }, `${n} of 2`) },
    { path: dn, label: `ACK ${n}`, then: true, packet: back({ Flags: "ACK", Acknowledge: n === 1 ? "601+" : "1101+" }) },
  ],
  set: { server: `has part${n === 1 ? " 1" : "s 1, 2"}` },
});

const close: WalkStep = {
  title: "FIN: say goodbye",
  layer: "transport",
  plain: "Everything has arrived. Both sides say they are finished, so neither is left waiting.",
  exam: "The connection is closed with FIN segments, each of which is acknowledged. Both hosts can then release the resources they were using.",
  deep: "Closing takes one FIN and one ACK in each direction, because each direction is closed separately. They are drawn here as one exchange.",
  moves: [
    { path: up, label: "FIN", packet: out({ Flags: "FIN, ACK" }) },
    { path: dn, label: "FIN-ACK", then: true, packet: back({ Flags: "FIN, ACK" }) },
  ],
  set: { laptop: "closed", server: "file complete" },
};

export const walk: Walk = {
  id: "tcp",
  nodes: [
    { id: "laptop", kind: "laptop", name: "Laptop", addr: "sending a file", wide: [0, 0], tall: [0, 0] },
    { id: "net", kind: "cloud", name: "Internet", wide: [1.45, 0], tall: [1.15, 0.25], pass: true },
    { id: "server", kind: "server", name: "Server", addr: "waiting", wide: [1.45, -1.45], tall: [1.4, 1.5] },
  ],
  links: [
    { id: "l1", a: "laptop", b: "net" },
    { id: "l2", a: "net", b: "server" },
  ],
  scenarios: [
    { id: "good", label: "Everything arrives", what: "A small file is sent in two parts over a healthy network.", steps: [...handshake, part(1), part(2), close] },
    {
      id: "lost", label: "A part goes missing", what: "The network drops part 2. Watch how TCP finds out and repairs it.",
      steps: [
        ...handshake.map(({ ask: _ask, ...s }) => s),
        part(1),
        {
          title: "Part 2 is lost",
          layer: "transport",
          plain: "Part 2 disappears somewhere on the way. Nobody tells the laptop. All it can do is notice that no receipt has come.",
          exam: "A router drops the segment. IP gives no notice of this, because it offers best effort delivery only.",
          deep: "The most common reason is congestion: a router's queue is full, so it throws the packet away.",
          moves: [{ path: up, label: "Part 2", lost: 0.55, packet: out({ Sequence: "601" }, "2 of 2") }],
          set: { laptop: "timer running" },
        },
        {
          title: "Time runs out, so send it again",
          layer: "transport",
          plain: "The laptop waited long enough. No receipt means it did not arrive, so part 2 is sent again.",
          exam: "When the retransmission timer expires without an acknowledgement, TCP retransmits the segment. This is what makes it reliable.",
          deep: "The waiting time is not fixed. TCP measures the usual round trip and waits slightly longer than that.",
          moves: [
            { path: up, label: "Part 2 again", packet: out({ Sequence: "601", Note: "retransmission+" }, "2 of 2") },
            { path: dn, label: "ACK 2", then: true, packet: back({ Flags: "ACK", Acknowledge: "1101+" }) },
          ],
          say: { at: "laptop", text: "No receipt. I will send it again." },
          set: { laptop: "connected", server: "has parts 1, 2" },
          ask: {
            prompt: "No receipt has come back for part 2. What does TCP do?",
            options: ["Carries on without it", "Closes the connection", "Waits a set time, then sends part 2 again"],
            answer: 2,
            why: "Retransmission after a timeout is how TCP turns an unreliable network into a reliable connection.",
          },
        },
        close,
      ],
    },
  ],
  remember: [
    "Three-way handshake: SYN, SYN-ACK, ACK.",
    "Every segment is numbered and acknowledged.",
    "No acknowledgement in time means the segment is sent again.",
    "Used by the web, email and file transfer, where every byte matters.",
  ],
};
