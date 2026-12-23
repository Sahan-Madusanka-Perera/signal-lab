import { ip, pack, tcp, type Walk, type WalkStep } from "./types.ts";

const T = "Firewall rules, read from the top";
const cols = ["Direction", "Port", "Action"];
const rows = [["Out", "any", "allow"], ["In", "80, 443", "allow"], ["In", "any", "block"]];
const t = (i: number) => ({ title: T, cols, rows, fresh: [i] });

const steps: WalkStep[] = [
  {
    title: "A guard with a list",
    layer: "network",
    plain: "The school has its own web server and lab PCs. Everything going in or out passes a guard, the firewall, who has a list of what is allowed.",
    exam: "A firewall is placed between a trusted network and the Internet. It filters traffic according to a set of rules.",
    deep: "The last rule blocks everything not already allowed. This is called default deny, and it is safer than trying to list everything bad.",
    focus: ["fw"],
    table: { title: T, cols, rows },
  },
  {
    title: "A parent visits the school website",
    layer: "transport",
    plain: "Someone outside opens the school's website. The rules say that web visitors are welcome, so the guard lets them in.",
    exam: "An inbound packet to TCP port 443 matches the second rule and is allowed through to the web server.",
    deep: "The server's replies leave under the first rule.",
    moves: [{ path: ["net", "fw", "web"], label: "Port 443", packet: pack(ip("198.51.100.77", "203.0.113.10"), tcp("52000", "443", { Flags: "SYN" })) }],
    table: t(1),
    say: { at: "fw", text: "Web visitor. Go ahead.", when: "end" },
  },
  {
    title: "A stranger tries the remote login",
    layer: "transport",
    plain: "Someone else tries port 22, which is used to log in and control a computer. The list says nothing about allowing that, so the guard stops it.",
    exam: "An inbound packet to TCP port 22 matches no allow rule. It reaches the final rule, which blocks all other inbound traffic.",
    deep: "Most firewalls drop such a packet silently. Giving no reply tells the attacker nothing, not even that something is there.",
    moves: [{ path: ["net", "fw", "pc"], label: "Port 22", lost: 0.47, lostWord: "blocked", packet: pack(ip("198.51.100.9", "203.0.113.10"), tcp("40000", "22", { Flags: "SYN" })) }],
    table: t(2),
    ask: {
      prompt: "A packet arrives from outside for port 22. What does the firewall do?",
      options: ["Lets it in, because no rule mentions port 22", "Blocks it, because only listed traffic may enter", "Sends it to the web server instead"],
      answer: 1,
      why: "The first two rules do not match, so the last one applies: block everything else coming in.",
    },
  },
  {
    title: "A student browses the web",
    layer: "transport",
    plain: "A lab PC opens a page on the Internet. The request starts from inside, so it is allowed out.",
    exam: "Outbound traffic matches the first rule and is allowed.",
    deep: "A stateful firewall remembers this connection, so the reply is let back in without needing an inbound rule of its own.",
    moves: [{ path: ["pc", "fw", "net"], label: "Port 443", packet: pack(ip("203.0.113.21", "93.184.216.34"), tcp("51800", "443", { Flags: "SYN" })) }],
    table: t(0),
  },
];

export const walk: Walk = {
  id: "firewall",
  nodes: [
    { id: "net", kind: "cloud", name: "Internet", wide: [0, 0], tall: [-0.5, 0.5] },
    { id: "fw", kind: "firewall", name: "Firewall", wide: [1.35, 0], tall: [0.65, 0.65] },
    { id: "web", kind: "server", name: "School web server", addr: "203.0.113.10", wide: [1.35, -1.35], tall: [1.75, 0.75] },
    { id: "pc", kind: "pc", name: "Lab PC", addr: "203.0.113.21", wide: [2.65, 0], tall: [0.85, 1.85] },
  ],
  links: [
    { id: "l1", a: "net", b: "fw" },
    { id: "l2", a: "fw", b: "web" },
    { id: "l3", a: "fw", b: "pc" },
  ],
  scenarios: [{ id: "rules", label: "Three visitors", what: "Three packets meet the same three rules.", steps }],
  remember: [
    "A firewall compares each packet with its rules. The first rule that matches decides.",
    "The usual last rule is to block everything else.",
    "It cannot stop malware that a user lets in, for example by email.",
  ],
};
