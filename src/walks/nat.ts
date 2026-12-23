import { app, ip, pack, tcp, type Walk, type WalkStep } from "./types.ts";

const PUB = "203.0.113.24";
const WEB = "93.184.216.34";
const cols = ["Inside", "Outside"];
const T = "The router's NAT table";
const r1 = ["192.168.1.10:51800", `${PUB}:51000`];
const r2 = ["192.168.1.11:51800", `${PUB}:51001`];

const get = (src: string, port: string) => pack(ip(src, WEB), tcp(port, "80"), app("HTTP request", { Request: "GET /" }));
const res = (dst: string, port: string) => pack(ip(WEB, dst), tcp("80", port), app("HTTP response", { Status: "200 OK" }));

const steps: WalkStep[] = [
  {
    title: "A private address leaves home",
    layer: "network",
    plain: "Your laptop asks for a web page. Its address, 192.168.1.10, only means something inside this house. Millions of other homes use the same one.",
    exam: "The packet has a private source IP address. Private addresses are not routed on the Internet, so a reply could never find its way back.",
    deep: "The private ranges are 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16, set aside in RFC 1918.",
    moves: [{ path: ["laptop", "router"], label: "Page please", packet: get("192.168.1.10", "51800") }],
  },
  {
    title: "The router swaps the address",
    layer: "network",
    plain: "The router replaces the laptop's address with its own public one, and makes a note so that it can undo the swap later.",
    exam: "NAT replaces the private source IP address and port with the router's public IP address and an unused port, and records the mapping.",
    deep: "Changing the port as well as the address is called PAT, or NAT overload. It is what lets a whole house share one public address.",
    moves: [{ path: ["router", "net", "web"], label: "Page please", packet: get(`${PUB}*`, "51000*") }],
    table: { title: T, cols, rows: [r1], fresh: [0] },
    say: { at: "router", text: "I will put my own address on it." },
    ask: {
      prompt: "A private address will not work outside the house. What does the router do?",
      options: ["Asks the ISP for a second address", "Puts its own public address on the packet", "Refuses to send it"],
      answer: 1,
      why: "The reply must come back to an address that is unique on the Internet. The router has one, so it lends it.",
    },
  },
  {
    title: "The phone does the same",
    layer: "network",
    plain: "The phone wants a page too. It leaves with the same public address, but the router gives it a different port number.",
    exam: "A second device shares the same public IP address. Its connection is told apart by a different public port.",
    deep: "Both devices happened to pick port 51800. That is fine: the pair of address and port is still unique on each side.",
    moves: [
      { path: ["phone", "router"], label: "Page please", packet: get("192.168.1.11", "51800") },
      { path: ["router", "net", "web"], label: "Page please", then: true, packet: get(`${PUB}*`, "51001*") },
    ],
    table: { title: T, cols, rows: [r1, r2], fresh: [1] },
  },
  {
    title: "A reply comes back",
    layer: "network",
    plain: "The web server replies to the router, because that is the only address it ever saw. The port number is 51000.",
    exam: "The server addresses its reply to the public IP address and public port. It has no knowledge of the private network behind it.",
    deep: "This hides the inside of the network, but it is not a security feature by design. That is a firewall's job.",
    moves: [{ path: ["web", "net", "router"], label: "The page", packet: res(PUB, "51000") }],
    table: { title: T, cols, rows: [r1, r2] },
  },
  {
    title: "The router swaps it back",
    layer: "network",
    plain: "The router looks up 51000 in its notes. That was the laptop. It puts the laptop's address back and delivers the page.",
    exam: "The router finds the destination port in the NAT table, restores the private IP address and port, and forwards the packet to the correct host.",
    deep: "The checksums in the IP and TCP headers depend on these fields, so the router has to recalculate them too.",
    moves: [{ path: ["router", "laptop"], label: "The page", packet: res("192.168.1.10*", "51800*") }],
    table: { title: T, cols, rows: [r1, r2], fresh: [0] },
    ask: {
      prompt: "The page arrives at the router with port 51000. Who is it for?",
      options: ["The laptop", "The phone", "Both of them"],
      answer: 0,
      why: "The NAT table says that port 51000 belongs to 192.168.1.10, which is the laptop.",
    },
  },
];

export const walk: Walk = {
  id: "nat",
  nodes: [
    { id: "laptop", kind: "laptop", name: "Laptop", addr: "192.168.1.10", wide: [0, 0], tall: [-0.5, 0.5] },
    { id: "phone", kind: "phone", name: "Phone", addr: "192.168.1.11", wide: [1.05, 1.05], tall: [0.5, -0.5] },
    { id: "router", kind: "router", name: "Home router", addr: PUB, wide: [1.05, 0], tall: [0.7, 0.7] },
    { id: "net", kind: "cloud", name: "Internet", wide: [1.05, -1.2], tall: [1.875, 0.925], pass: true },
    { id: "web", kind: "server", name: "Web server", addr: WEB, wide: [2.35, -1.2], tall: [1.3, 2.2] },
  ],
  links: [
    { id: "l1", a: "laptop", b: "router", kind: "wifi" },
    { id: "l2", a: "phone", b: "router", kind: "wifi" },
    { id: "l3", a: "router", b: "net" },
    { id: "l4", a: "net", b: "web" },
  ],
  scenarios: [
    { id: "share", label: "Two devices, one address", what: "A laptop and a phone share the one public address this house was given.", steps },
    {
      id: "knock", label: "A stranger knocks", what: "Someone on the Internet sends a packet that nobody asked for.",
      nodes: [
        { id: "laptop", kind: "laptop", name: "Laptop", addr: "192.168.1.10", wide: [0, 0], tall: [-0.5, 0.5] },
        { id: "phone", kind: "phone", name: "Phone", addr: "192.168.1.11", wide: [1.05, 1.05], tall: [0.5, -0.5] },
        { id: "router", kind: "router", name: "Home router", addr: PUB, wide: [1.05, 0], tall: [0.7, 0.7] },
        { id: "net", kind: "cloud", name: "Internet", wide: [1.05, -1.2], tall: [1.875, 0.925], pass: true },
        { id: "web", kind: "attacker", name: "A stranger", addr: "198.51.100.9", wide: [2.35, -1.2], tall: [1.3, 2.2] },
      ],
      steps: [
        {
          title: "An uninvited packet",
          layer: "network",
          plain: "A packet arrives at the router from a stranger. It is for port 445. Nobody in the house asked for it.",
          exam: "An unsolicited packet reaches the router's public address with a destination port that is not in the NAT table.",
          deep: "Automated scanners try common ports on every public address, all day. This is ordinary background noise.",
          moves: [{ path: ["web", "net", "router"], label: "Port 445?", packet: pack(ip("198.51.100.9", PUB), tcp("40000", "445", { Flags: "SYN" })) }],
          table: { title: T, cols, rows: [r1, r2] },
        },
        {
          title: "No note, no delivery",
          layer: "network",
          plain: "The router checks its notes. There is nothing about port 445, so it has no idea which device it could be for. It throws the packet away.",
          exam: "No mapping exists for that port, so the router cannot translate the address and discards the packet.",
          deep: "To run a server at home you add a fixed entry by hand, called port forwarding. That is also why doing so carries a risk.",
          focus: ["router"],
          say: { at: "router", text: "Nobody here asked for that." },
          table: { title: T, cols, rows: [r1, r2] },
          ask: {
            prompt: "Port 445 is not in the NAT table. What happens to the packet?",
            options: ["It goes to every device in the house", "It goes to the laptop, which is first in the list", "It is thrown away"],
            answer: 2,
            why: "Without a table entry the router has no private address to send it to.",
          },
        },
      ],
    },
  ],
  remember: [
    "NAT lets many private addresses share one public address.",
    "The router tells connections apart by port number, using its NAT table.",
    "It eases the shortage of IPv4 addresses.",
    "Traffic that nobody inside asked for has no entry, so it is dropped.",
  ],
};
