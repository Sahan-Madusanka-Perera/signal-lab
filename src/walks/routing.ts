import { app, eth, ip, pack, type Walk, type WalkStep } from "./types.ts";

const A = "192.168.1.10";
const B = "203.0.113.80";
const hop = (from: string, to: string, ttl: string, first = false) =>
  pack(eth(from + (first ? "" : "*"), to + (first ? "" : "*")), ip(A, B, { "Hops left (TTL)": ttl + (first ? "" : "*") }), app("Data", { Message: "Hello from Kandy" }));

const table = (viaTop: boolean, fresh = false) => ({
  title: "Router 1's routing table",
  cols: ["Network", "Send to"],
  rows: [["192.168.1.0/24", "directly connected"], ["203.0.113.0/24", viaTop ? "Router 2" : "Router 3"]],
  fresh: fresh ? [1] : undefined,
});

const leave: WalkStep = {
  title: "Not on my network",
  layer: "network",
  plain: "The laptop wants to reach a server in another network. It cannot do that itself, so it hands the packet to its router.",
  exam: "The destination IP address is outside the local subnet, so the host sends the packet to its default gateway.",
  deep: "The host decides by applying its subnet mask to both addresses. If the network parts differ, the packet goes to the gateway.",
  moves: [{ path: ["laptop", "r1"], label: "To 203.0.113.80", packet: hop("laptop", "Router 1", "64", true) }],
};
const arrive = (from: string, ttl: string): WalkStep => ({
  title: "Delivered",
  layer: "network",
  plain: "The last router is connected to the server's own network, so it delivers the packet straight to it.",
  exam: "Router 4 is directly connected to the destination network, so it delivers the packet to the destination host.",
  deep: "Compare the packet with the first step. The IP addresses never changed. The MAC addresses changed on every link.",
  moves: [{ path: ["r4", "server"], label: "To 203.0.113.80", packet: hop("Router 4", "Server", ttl) }],
  say: { at: "server", text: `Got it. ${from}`, when: "end" },
});

export const walk: Walk = {
  id: "routing",
  nodes: [
    { id: "laptop", kind: "laptop", name: "Laptop", addr: A, wide: [0, 0], tall: [-0.5, 0.5] },
    { id: "r1", kind: "router", name: "Router 1", wide: [1, 0], tall: [0.55, 0.35] },
    { id: "r2", kind: "router", name: "Router 2", wide: [1, -1.3], tall: [1.65, 0.65] },
    { id: "r3", kind: "router", name: "Router 3", wide: [2.3, 0], tall: [0.65, 1.65] },
    { id: "r4", kind: "router", name: "Router 4", wide: [2.3, -1.3], tall: [1.75, 1.75] },
    { id: "server", kind: "server", name: "Server", addr: B, wide: [3.3, -1.3], tall: [2.7, 1.7] },
  ],
  links: [
    { id: "a", a: "laptop", b: "r1" },
    { id: "b", a: "r1", b: "r2" },
    { id: "c", a: "r1", b: "r3" },
    { id: "d", a: "r2", b: "r4" },
    { id: "e", a: "r3", b: "r4" },
    { id: "f", a: "r4", b: "server" },
  ],
  scenarios: [
    {
      id: "up", label: "All links working", what: "One packet crosses four routers. Watch which addresses change and which do not.",
      steps: [
        leave,
        {
          title: "Router 1 checks its table",
          layer: "network",
          plain: "A router keeps a list that says: for this network, go that way. It is a road sign, not a map of the whole world.",
          exam: "The router compares the destination IP address with its routing table and selects the next hop, which is Router 2.",
          deep: "If several entries match, the one with the longest prefix wins, because it describes the destination most exactly.",
          focus: ["r1"],
          say: { at: "r1", text: "For 203.0.113, go by Router 2." },
          table: table(true),
        },
        {
          title: "Router 1 to Router 2",
          layer: "network",
          plain: "The packet gets a new envelope for this part of the trip. The letter inside is not touched.",
          exam: "The router removes the old frame and builds a new one. The source and destination MAC addresses change; the IP addresses do not.",
          deep: "Each router also takes one off the TTL. A packet that is going round in circles is thrown away when the count reaches zero.",
          moves: [{ path: ["r1", "r2"], label: "To 203.0.113.80", packet: hop("Router 1", "Router 2", "63") }],
          ask: {
            prompt: "The packet moves from one router to the next. Which addresses change?",
            options: ["The IP addresses", "The MAC addresses", "Both", "Neither"],
            answer: 1,
            why: "The IP addresses name the two ends of the whole journey. The MAC addresses only name the two ends of the current link, so they are rewritten at every hop.",
          },
        },
        {
          title: "Router 2 to Router 4",
          layer: "network",
          plain: "Router 2 does exactly the same thing with its own list. No router knows the whole route, only the next step.",
          exam: "Each router makes an independent forwarding decision for each packet. This is packet switching.",
          deep: "Two packets of the same file can take different routes, so they can arrive out of order. TCP puts them right.",
          moves: [{ path: ["r2", "r4"], label: "To 203.0.113.80", packet: hop("Router 2", "Router 4", "62") }],
        },
        arrive("From 192.168.1.10.", "61"),
      ],
    },
    {
      id: "cut", label: "A cable is cut", what: "The link between Router 2 and Router 4 fails. Does the message still get through?",
      steps: [
        { ...leave, down: ["d"] },
        {
          title: "The packet meets a dead end",
          layer: "network",
          plain: "Router 1 has not heard the news yet. It sends the packet by Router 2 as usual, and it cannot go any further.",
          exam: "The next link has failed. IP provides best effort delivery, so the packet may be dropped with no guarantee and no retry at this layer.",
          deep: "Router 2 can send back an ICMP message saying the destination is unreachable, but it does not have to.",
          moves: [{ path: ["r1", "r2", "r4"], label: "To 203.0.113.80", lost: 0.72, packet: hop("Router 1", "Router 2", "63") }],
          table: table(true),
        },
        {
          title: "The routers tell each other",
          layer: "network",
          plain: "Router 2 tells its neighbour that the road is closed. Router 1 changes its list to use the other way round.",
          exam: "Routers exchange information about link failures and update their routing tables. Router 1's next hop becomes Router 3.",
          deep: "They do this with a routing protocol such as OSPF or RIP. The time taken for all of them to agree is called convergence.",
          moves: [{ path: ["r2", "r1"], label: "Link is down", bricks: ["link", "network"] }],
          table: table(false, true),
          say: { at: "r1", text: "Then I will use Router 3.", when: "end" },
        },
        {
          title: "Round the other way",
          layer: "network",
          plain: "The message is sent again, and this time it goes by Router 3. The Internet was designed to survive exactly this.",
          exam: "The packet is forwarded along an alternative path. Packet switching needs no fixed circuit, so traffic can be routed around a failure.",
          deep: "IP does not resend the lost packet. TCP on the laptop noticed the missing acknowledgement and did.",
          moves: [
            { path: ["laptop", "r1"], label: "Sent again", packet: hop("laptop", "Router 1", "64", true) },
            { path: ["r1", "r3", "r4"], label: "To 203.0.113.80", then: true, packet: hop("Router 1", "Router 3", "63") },
          ],
          ask: {
            prompt: "The usual road is closed. What happens to the next packet?",
            options: ["It waits until the cable is repaired", "It takes the other route, through Router 3", "It is sent back to the laptop for good"],
            answer: 1,
            why: "Each packet is routed on its own using the current table, so a new route can be used straight away.",
          },
        },
        arrive("By another road.", "61"),
      ],
    },
  ],
  remember: [
    "A router reads the destination IP address and picks the next hop from its routing table.",
    "IP addresses stay the same from end to end. MAC addresses change at every hop.",
    "In packet switching each packet is routed independently, so traffic can go around a failure.",
    "IP is best effort: it does not promise delivery.",
  ],
};
