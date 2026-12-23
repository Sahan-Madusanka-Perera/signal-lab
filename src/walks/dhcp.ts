import { app, eth, ip, pack, udp, type Walk, type WalkNode, type WalkStep } from "./types.ts";

const NEW = "3C:52:82:1A:9F:04";
const ALL = "FF:FF:FF:FF:FF:FF";
const msg = (from: "client" | "server", what: string, more: Record<string, string>, toIp = "255.255.255.255") =>
  from === "client"
    ? pack(eth(NEW, ALL), ip("0.0.0.0", "255.255.255.255"), udp("68", "67"), app(`DHCP ${what}`, more))
    : pack(eth("70:4F:57:20:11:01", what === "Acknowledge" ? NEW : ALL), ip("192.168.1.1", toIp), udp("67", "68"), app(`DHCP ${what}`, more));

const shout = (label: string, packet: ReturnType<typeof msg>, other: string) => [
  { path: ["laptop", "switch", "dhcp"], label, packet },
  { path: ["laptop", "switch", other], label, packet },
];

const join: WalkStep = {
  title: "A laptop with no address",
  layer: "network",
  plain: "A new laptop joins the network. It has no IP address, and it does not know who gives them out.",
  exam: "A host configured for dynamic addressing joins the LAN. It has a MAC address but no IP address, subnet mask or gateway.",
  deep: "Until it has an address of its own, it uses 0.0.0.0 as the source, which means 'this host, address unknown'.",
  focus: ["laptop"],
  say: { at: "laptop", text: "I am new here. What is my address?" },
};
const use: WalkStep = {
  title: "Ready to use the network",
  layer: "network",
  plain: "The laptop now has an address of its own, and knows where to send things. Nobody had to type any numbers in.",
  exam: "The client configures itself with the leased IP address, subnet mask, default gateway and DNS server. The address returns to the pool when the lease ends.",
  deep: "Half way through the lease the client asks to renew it, by messaging the server directly. Most devices therefore keep the same address for weeks.",
  focus: ["laptop"],
  table: { title: "What the laptop was given", cols: ["Setting", "Value"], rows: [["IP address", "192.168.1.42"], ["Subnet mask", "255.255.255.0"], ["Gateway", "192.168.1.1"], ["DNS server", "192.168.1.1"]] },
};
const ack: WalkStep = {
  title: "Acknowledge: it is yours",
  layer: "network",
  plain: "The server writes it down and confirms. The laptop may use the address for a fixed time, called a lease.",
  exam: "The server sends DHCP Acknowledge, confirming the address and the lease time. Only now may the client use it.",
  deep: "Before using it, many systems send one ARP request for their own new address, to be certain that nobody else already has it.",
  moves: [{ path: ["dhcp", "switch", "laptop"], label: "Acknowledge", packet: msg("server", "Acknowledge", { "Your IP": "192.168.1.42", "Lease time": "24 hours+" }, "192.168.1.42") }],
  set: { laptop: "192.168.1.42" },
  table: { title: "The DHCP server's leases", cols: ["Address", "Given to"], rows: [["192.168.1.40", "Printer"], ["192.168.1.42", "New laptop"]], fresh: [1] },
};

const nodes = (other: WalkNode): WalkNode[] => [
  { id: "laptop", kind: "laptop", name: "New laptop", addr: "no address", wide: [0, 0], tall: [-0.5, 0.5] },
  { id: "switch", kind: "switch", name: "Switch", wide: [1.35, 0], tall: [0.6, 0.6], pass: true },
  { id: "dhcp", kind: "router", name: "DHCP server", addr: "192.168.1.1", wide: [1.35, -1.4], tall: [0.5, -0.5] },
  other,
];

export const walk: Walk = {
  id: "dhcp",
  nodes: nodes({ id: "pc", kind: "pc", name: "Another PC", addr: "192.168.1.20", wide: [2.7, 0], tall: [1.6, 1.6] }),
  links: [
    { id: "l1", a: "laptop", b: "switch" },
    { id: "l2", a: "switch", b: "dhcp" },
    { id: "l3", a: "switch", b: "pc" },
  ],
  scenarios: [
    {
      id: "one", label: "Joining the network", what: "Four messages, known by their first letters: DORA.",
      steps: [
        join,
        {
          title: "Discover: is anyone there?",
          layer: "network",
          plain: "The laptop shouts to everyone: is there a server that gives out addresses? The other PC hears it too, but it is not a server, so it stays silent.",
          exam: "The client broadcasts DHCP Discover to 255.255.255.255, because it does not yet know the address of any server.",
          deep: "A broadcast uses the MAC address FF:FF:FF:FF:FF:FF, so every switch port passes it on. Routers do not, so it stays inside the LAN.",
          moves: shout("Discover", msg("client", "Discover", { "My MAC": NEW, "My IP": "none" }), "pc"),
          ask: {
            prompt: "The laptop does not know the server's address. How can it reach it?",
            options: ["Send the message to everyone on the network", "Wait for the server to notice it", "Pick an address and hope"],
            answer: 0,
            why: "A broadcast needs no knowledge of who is there. Every device on the LAN receives it, and only the DHCP server replies.",
          },
        },
        {
          title: "Offer: you could have this one",
          layer: "network",
          plain: "The server picks a free address and offers it. Nothing is final yet.",
          exam: "The DHCP server sends an Offer containing an available IP address, with the subnet mask, default gateway, DNS server and lease time.",
          deep: "The offer is shown as a broadcast, because the client has no address to send it to. Many clients can also accept a direct reply to their MAC address.",
          moves: [
            { path: ["dhcp", "switch", "laptop"], label: "Offer", packet: msg("server", "Offer", { "Your IP could be": "192.168.1.42+", "Subnet mask": "255.255.255.0", Gateway: "192.168.1.1", "DNS server": "192.168.1.1" }) },
          ],
          say: { at: "dhcp", text: "192.168.1.42 is free." },
        },
        {
          title: "Request: yes please",
          layer: "network",
          plain: "The laptop says yes, out loud, so that everyone hears which offer it took.",
          exam: "The client broadcasts DHCP Request, naming the address and the server it has chosen.",
          deep: "It is still a broadcast because the client may not use the new address yet, and because any other server must hear that its offer was declined.",
          moves: shout("Request", msg("client", "Request", { "I would like": "192.168.1.42", "From server": "192.168.1.1" }), "pc"),
        },
        ack,
        use,
      ],
    },
    {
      id: "two", label: "Two servers answer", what: "Here is why the laptop sends its Request to everyone, not only to one server.",
      nodes: nodes({ id: "dhcp2", kind: "proxy", name: "Second DHCP server", addr: "192.168.1.2", wide: [2.7, 0], tall: [1.6, 1.6] }),
      links: [
        { id: "l1", a: "laptop", b: "switch" },
        { id: "l2", a: "switch", b: "dhcp" },
        { id: "l3", a: "switch", b: "dhcp2" },
      ],
      steps: [
        {
          title: "Discover reaches both servers",
          layer: "network",
          plain: "This network has two servers that give out addresses. The shout reaches both.",
          exam: "The broadcast Discover is received by every DHCP server on the LAN.",
          deep: "Large networks run two on purpose, each with its own range of addresses, so that one can fail without stopping everyone.",
          moves: shout("Discover", msg("client", "Discover", { "My MAC": NEW, "My IP": "none" }), "dhcp2"),
        },
        {
          title: "Two offers arrive",
          layer: "network",
          plain: "Each server sets one address aside for the laptop and offers it.",
          exam: "Each server replies with its own Offer and reserves that address while it waits.",
          deep: "The client usually accepts whichever offer arrives first.",
          moves: [
            { path: ["dhcp", "switch", "laptop"], label: "Offer .42", packet: msg("server", "Offer", { "Your IP could be": "192.168.1.42+", "From server": "192.168.1.1" }) },
            { path: ["dhcp2", "switch", "laptop"], label: "Offer .150", then: true, packet: pack(eth("8C:16:45:0B:77:02", ALL), ip("192.168.1.2", "255.255.255.255"), udp("67", "68"), app("DHCP Offer", { "Your IP could be": "192.168.1.150+", "From server": "192.168.1.2" })) },
          ],
          set: { dhcp: "holding .42", dhcp2: "holding .150" },
        },
        {
          title: "One Request, heard by both",
          layer: "network",
          plain: "The laptop chooses the first offer and says so to everyone. The second server hears that it was not chosen, and puts its address back.",
          exam: "The Request is broadcast and names the chosen server. The other server sees that its offer was not accepted and returns the address to its pool.",
          deep: "Had the Request been sent to one server only, the other would hold its address in reserve until a timer ran out.",
          moves: shout("Request", msg("client", "Request", { "I would like": "192.168.1.42", "From server": "192.168.1.1" }), "dhcp2"),
          say: { at: "dhcp2", text: "Not me? Then .150 is free again.", when: "end" },
          set: { dhcp2: ".150 released" },
          ask: {
            prompt: "The laptop already knows which server it wants. Why does it still shout?",
            options: ["It has forgotten the server's address", "So that the server it did not choose can release its offer", "Broadcasts travel faster"],
            answer: 1,
            why: "One message does two jobs: it accepts one offer and declines all the others.",
          },
        },
        { ...ack, table: undefined },
      ],
    },
  ],
  remember: [
    "DORA: Discover, Offer, Request, Acknowledge.",
    "Discover and Request are broadcasts from 0.0.0.0 to 255.255.255.255.",
    "The client receives an IP address, subnet mask, default gateway and DNS server.",
    "The address is leased, not owned.",
  ],
};
