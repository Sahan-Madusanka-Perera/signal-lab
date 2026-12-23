import { app, eth, ip, pack, type Walk, type WalkStep } from "./types.ts";

const PC = "A4:5E:60:11:22:01";
const PR = "00:1B:A9:44:55:03";
const ALL = "FF:FF:FF:FF:FF:FF";

const know: WalkStep = {
  title: "Half of the address is missing",
  layer: "link",
  plain: "Your PC wants to print. It knows the printer's IP address, but on a local network things are delivered by MAC address, and it does not know that one.",
  exam: "The destination IP address is known, but a frame needs a destination MAC address before it can be sent on the LAN.",
  deep: "The Address Resolution Protocol (ARP) exists for exactly this job: given an IP address on this network, find the matching MAC address.",
  say: { at: "pc", text: "I know the IP. What is the MAC?" },
  table: { title: "Your PC's ARP table", cols: ["IP address", "MAC address"], rows: [] },
};
const print: WalkStep = {
  title: "Now it can be delivered",
  layer: "link",
  plain: "The PC writes the MAC address on the frame and sends the page to print. Only the printer gets it.",
  exam: "The frame is sent as a unicast, addressed to the printer's MAC address.",
  deep: "Entries are forgotten after a few minutes, in case the device leaves or its address is given to another one.",
  moves: [{ path: ["pc", "switch", "printer"], label: "Print job", packet: pack(eth(PC, `${PR}+`), ip("192.168.1.20", "192.168.1.40"), app("Document", { File: "essay.pdf" })) }],
};
const known = { title: "Your PC's ARP table", cols: ["IP address", "MAC address"], rows: [["192.168.1.40", PR]] };

export const walk: Walk = {
  id: "arp",
  nodes: [
    { id: "pc", kind: "pc", name: "Your PC", addr: "192.168.1.20", wide: [0, 0], tall: [-0.5, 0.5] },
    { id: "switch", kind: "switch", name: "Switch", wide: [1.35, 0], tall: [0.6, 0.6], pass: true },
    { id: "laptop", kind: "laptop", name: "A laptop", addr: "192.168.1.10", wide: [1.35, -1.4], tall: [0.5, -0.5] },
    { id: "printer", kind: "printer", name: "Printer", addr: "192.168.1.40", wide: [2.7, 0], tall: [1.6, 1.6] },
  ],
  links: [
    { id: "l1", a: "pc", b: "switch" },
    { id: "l2", a: "switch", b: "laptop" },
    { id: "l3", a: "switch", b: "printer" },
  ],
  scenarios: [
    {
      id: "ask", label: "First time", what: "The PC has never spoken to this printer before.",
      steps: [
        know,
        {
          title: "Ask everyone",
          layer: "link",
          plain: "The PC shouts: who has 192.168.1.40? Everyone hears it.",
          exam: "The PC broadcasts an ARP request to FF:FF:FF:FF:FF:FF, containing the IP address it is looking for.",
          deep: "ARP is carried directly in a frame. There is no IP header in front of it.",
          moves: ["laptop", "printer"].map((t) => ({ path: ["pc", "switch", t], label: "Who has .40?", packet: pack(eth(PC, ALL), app("ARP request", { "Who has": "192.168.1.40?", Tell: "192.168.1.20" })) })),
          ask: {
            prompt: "The PC knows the IP address but not the MAC. How does it find out?",
            options: ["It asks the DNS server", "It broadcasts the question to the whole LAN", "It works the MAC out from the IP"],
            answer: 1,
            why: "There is no way to calculate a MAC address from an IP address, and DNS only deals in names. So the PC asks everybody at once.",
          },
        },
        {
          title: "Only the owner answers",
          layer: "link",
          plain: "The laptop ignores the question, because that is not its address. The printer replies with its MAC address.",
          exam: "The host that owns the IP address sends a unicast ARP reply containing its MAC address. The sender stores it in its ARP table.",
          deep: "Nothing checks that the reply is honest. An attacker who answers first can receive traffic meant for someone else, which is called ARP spoofing.",
          moves: [{ path: ["printer", "switch", "pc"], label: "That is me", packet: pack(eth(PR, PC), app("ARP reply", { "192.168.1.40 is at": `${PR}+` })) }],
          say: { at: "pc", text: "Written down.", when: "end" },
          table: { ...known, fresh: [0] },
        },
        print,
      ],
    },
    {
      id: "again", label: "Second time", what: "You print another page a minute later.",
      steps: [
        { ...know, title: "Look in the table first", plain: "The PC checks what it wrote down last time. The printer is there, so there is no need to shout.", exam: "The MAC address is found in the ARP table, so no broadcast is needed.", say: { at: "pc", text: "I have that one already." }, table: known },
        print,
      ],
    },
  ],
  remember: [
    "ARP finds the MAC address that belongs to an IP address on the same network.",
    "The request is a broadcast. The reply is a unicast.",
    "Results are kept in the ARP table for a short time.",
  ],
};
