import type { Walk, WalkMeta } from "./types.ts";

export type { Walk, WalkMeta } from "./types.ts";

/** In the order a newcomer should meet them: one link, one network, many networks, applications, safety. */
export const WALKS: WalkMeta[] = [
  { id: "web-page", title: "Opening a web page", question: "You press Enter. What happens before the page appears?", lessonId: "applications", sectionId: "journey", layer: "app", scenarios: ["First visit", "Second visit", "Page not found"], cast: ["laptop", "router", "server"] },
  { id: "parity", title: "Catching a wrong bit", question: "How can one extra bit show that something went wrong?", lessonId: "encoding", sectionId: "parity", layer: "link", scenarios: ["No errors", "One bit flips", "Two bits flip"], cast: ["pc", "pc"] },
  { id: "modem", title: "Data down a phone line", question: "How does a line built for voices carry bits?", lessonId: "pstn", sectionId: "link", layer: "link", scenarios: ["One byte, end to end"], cast: ["pc", "modem", "exchange"] },
  { id: "csma-cd", title: "Sharing one cable", question: "What if two computers talk at the same time?", lessonId: "mac", sectionId: "access", layer: "link", scenarios: ["One at a time", "Two start together"], cast: ["pc", "tap", "pc"] },
  { id: "switch", title: "Switch or hub", question: "How does a switch know where to send things?", lessonId: "topologies", sectionId: "hubswitch", layer: "link", scenarios: ["With a switch", "With a hub"], cast: ["switch", "hub"] },
  { id: "arp", title: "Finding a MAC address", question: "You know the IP address. How do you find the device?", lessonId: "mac", sectionId: "mac", layer: "link", extra: true, scenarios: ["First time", "Second time"], cast: ["pc", "switch", "printer"] },
  { id: "dhcp", title: "Getting an IP address", question: "Who tells a new laptop what its address is?", lessonId: "internet", sectionId: "private", layer: "network", scenarios: ["Joining the network", "Two servers answer"], cast: ["laptop", "router"] },
  { id: "routing", title: "Crossing many networks", question: "How does a packet find its way, and what if the road is closed?", lessonId: "internet", sectionId: "routing", layer: "network", scenarios: ["All links working", "A cable is cut"], cast: ["router", "router", "server"] },
  { id: "tcp", title: "TCP: nothing gets lost", question: "How do you send a file safely over a network that loses things?", lessonId: "transport", sectionId: "compare", layer: "transport", scenarios: ["Everything arrives", "A part goes missing"], cast: ["laptop", "cloud", "server"] },
  { id: "udp", title: "UDP: just keep talking", question: "Why would anyone choose the unreliable one?", lessonId: "transport", sectionId: "compare", layer: "transport", scenarios: ["Everything arrives", "Some sound is lost"], cast: ["phone", "cloud", "phone"] },
  { id: "dns", title: "Turning a name into a number", question: "Who knows the address of every website?", lessonId: "applications", sectionId: "resolve", layer: "app", scenarios: ["Nobody knows yet", "Already cached"], cast: ["laptop", "proxy", "dns"] },
  { id: "layers", title: "Building a packet, brick by brick", question: "What does each layer actually add?", lessonId: "models", sectionId: "units", layer: "network", scenarios: ["Down, across and up"], cast: ["slab-app", "slab-transport", "slab-network"] },
  { id: "encrypt", title: "Secrets and signatures", question: "Which key do you use, and when?", lessonId: "security", sectionId: "keys", layer: "app", scenarios: ["No protection", "Keep it secret", "Prove who sent it", "Someone changes it"], cast: ["laptop", "attacker", "laptop"] },
  { id: "firewall", title: "The guard at the gate", question: "How does a firewall decide who may come in?", lessonId: "security", sectionId: "protect", layer: "network", scenarios: ["Three visitors"], cast: ["cloud", "firewall", "server"] },
  { id: "nat", title: "One address for a whole house", question: "How can every device at home share one public address?", lessonId: "isp", sectionId: "nat", layer: "network", scenarios: ["Two devices, one address", "A stranger knocks"], cast: ["phone", "router", "cloud"] },
  { id: "proxy", title: "The go-between", question: "Why is the second visit to a page so much faster?", lessonId: "isp", sectionId: "proxy", layer: "app", scenarios: ["Same page twice", "A blocked site"], cast: ["pc", "proxy", "cloud"] },
];

export const walkMeta = (id: string) => WALKS.find((w) => w.id === id);

/** Each one is its own small chunk, fetched when it is opened. */
export const LOADERS: Record<string, () => Promise<{ walk: Walk }>> = {
  "web-page": () => import("./web-page.ts"),
  parity: () => import("./parity.ts"),
  modem: () => import("./modem.ts"),
  "csma-cd": () => import("./csma-cd.ts"),
  switch: () => import("./switch.ts"),
  arp: () => import("./arp.ts"),
  dhcp: () => import("./dhcp.ts"),
  routing: () => import("./routing.ts"),
  tcp: () => import("./tcp.ts"),
  udp: () => import("./udp.ts"),
  dns: () => import("./dns.ts"),
  layers: () => import("./layers.ts"),
  encrypt: () => import("./encrypt.ts"),
  firewall: () => import("./firewall.ts"),
  nat: () => import("./nat.ts"),
  proxy: () => import("./proxy.ts"),
};
