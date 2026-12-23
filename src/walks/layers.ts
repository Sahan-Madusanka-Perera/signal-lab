import { app, eth, ip, pack, tcp, type Layer, type Walk, type WalkNode, type WalkStep } from "./types.ts";

const D = app("Data", { Message: "GET /index.html" });
const S = tcp("51800", "80");
const P = ip("192.168.1.10", "93.184.216.34");
const F = eth("A4:5E:60:11:22:01", "70:4F:57:20:11:01", { Trailer: "checksum" });

const floors: { key: string; kind: WalkNode["kind"]; name: string }[] = [
  { key: "app", kind: "slab-app", name: "Application" },
  { key: "tra", kind: "slab-transport", name: "Transport" },
  { key: "net", kind: "slab-network", name: "Internet" },
  { key: "lnk", kind: "slab-link", name: "Host to network" },
];
const tower = (side: "s" | "r", wide: [number, number], tall: [number, number]): WalkNode[] =>
  floors.map((f, i) => ({
    id: side + f.key, kind: f.kind, name: f.name, addr: i === 0 ? (side === "s" ? "sender" : "receiver") : undefined,
    wide: [...wide, (3 - i) * 1.22] as [number, number, number], tall: [...tall, (3 - i) * 1.3] as [number, number, number], label: side === "s" ? "left" : "right",
  }));

const st = (
  title: string, layer: Layer, plain: string, exam: string, deep: string,
  path: string[], label: string, parts: ReturnType<typeof pack>["layers"], more: Partial<WalkStep> = {},
): WalkStep => ({ title, layer, plain, exam, deep, moves: [{ path, label, packet: pack(...parts) }], ...more });
const fresh = (p: typeof D) => ({ ...p, fields: p.fields.map(([k, v]) => [k, v, "new"] as [string, string, "new"]) });

export const walk: Walk = {
  id: "layers",
  nodes: [...tower("s", [0, 0], [0, 0]), ...tower("r", [1.55, -1.55], [0.85, -0.85])],
  links: [
    ...["s", "r"].flatMap((s) => [
      { id: `${s}1`, a: `${s}app`, b: `${s}tra` },
      { id: `${s}2`, a: `${s}tra`, b: `${s}net` },
      { id: `${s}3`, a: `${s}net`, b: `${s}lnk` },
    ]),
    { id: "wire", a: "slnk", b: "rlnk" },
  ],
  scenarios: [
    {
      id: "down", label: "Down, across and up", what: "Each floor adds one brick on the way down, and removes one on the way up.",
      steps: [
        {
          title: "Start with the data",
          layer: "app",
          plain: "The browser writes its request. This red brick is the only part that a person cares about. Everything added later is there to get it delivered.",
          exam: "The application layer produces the data. HTTP, FTP, DNS and SMTP are application layer protocols.",
          deep: "In the OSI model this single floor is three: application, presentation and session.",
          focus: ["sapp"],
          say: { at: "sapp", text: "Please send me the page." },
        },
        st("Transport adds port numbers", "transport",
          "A yellow brick clips on. It says which program sent this and which program should get it.",
          "The transport layer adds a TCP or UDP header with the source and destination port numbers. The unit is now called a segment.",
          "TCP also cuts long data into segments here, and numbers them.",
          ["sapp", "stra"], "Segment", [fresh(S), D]),
        st("Internet adds IP addresses", "network",
          "A blue brick clips on. It says which computer this is from and which computer it is going to.",
          "The Internet layer adds an IP header with the source and destination IP addresses. The unit is now called a packet.",
          "Routers open the data only as far as this header.",
          ["stra", "snet"], "Packet", [fresh(P), S, D],
          { ask: { prompt: "The segment has port numbers. What is still missing to reach another computer?", options: ["IP addresses", "A file name", "A password"], answer: 0, why: "Ports choose a program. To find the right computer, the Internet layer has to add IP addresses." } }),
        st("Host to network adds MAC addresses", "link",
          "A green brick clips on. It says which device on this cable should pick it up next.",
          "The host to network layer adds a frame header with the source and destination MAC addresses, and a trailer for error checking. The unit is now called a frame.",
          "The OSI model splits this floor into two: data link and physical.",
          ["snet", "slnk"], "Frame", [fresh(F), P, S, D]),
        st("Across the cable as bits", "link",
          "The whole thing crosses the cable as a stream of 1s and 0s. All four bricks travel together.",
          "The frame is transmitted over the medium as bits, in the form of electrical, light or radio signals.",
          "On a longer journey, each router on the way removes the green brick and clips on a new one.",
          ["slnk", "rlnk"], "Bits", [F, P, S, D]),
        st("The frame is checked and opened", "link",
          "The receiver checks that the green brick has its own address on it and that nothing is damaged. Then it takes that brick off.",
          "The receiving host to network layer checks the MAC address and the checksum, then removes the frame header and trailer.",
          "A frame that fails the check is thrown away, and nobody is told. TCP notices later that it is missing.",
          ["rlnk", "rnet"], "Packet", [P, S, D],
          { ask: { prompt: "The frame has arrived. Which brick is removed first?", options: ["Red, the data", "Blue, the IP header", "Green, the frame header"], answer: 2, why: "The last one on is the first one off. Each layer removes exactly what the same layer added at the sender." } }),
        st("The packet is opened", "network",
          "The blue brick says that this is the right computer, so it comes off.",
          "The Internet layer checks the destination IP address and removes the IP header, which leaves the segment.",
          "If the address belonged to someone else and this were a router, the packet would be forwarded instead.",
          ["rnet", "rtra"], "Segment", [S, D]),
        st("The data arrives", "app",
          "The yellow brick says which program is waiting. It comes off, and the web server gets exactly the red brick that the browser made.",
          "The transport layer uses the port number to pass the data to the correct process. The receiving application gets the original data unchanged.",
          "This is why the two applications can behave as if they were connected directly to each other.",
          ["rtra", "rapp"], "Data", [D],
          { say: { at: "rapp", text: "Someone wants a page!", when: "end" } }),
      ],
    },
  ],
  remember: [
    "Encapsulation: each layer adds its own header on the way down. Decapsulation removes them on the way up.",
    "Units: data, segment, packet, frame, bits.",
    "Ports belong to transport, IP addresses to the Internet layer, MAC addresses to host to network.",
    "Each layer reads only the header added by the same layer at the other end.",
  ],
};
