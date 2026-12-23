import { app, ip, pack, udp, type Walk, type WalkStep } from "./types.ts";

const RES = "198.51.100.53";
const q = (to: string, kind: string) =>
  pack(ip(RES, to), udp("40021", "53"), app("DNS query", { "Who has": "www.example.com?", Asking: kind }));
const a = (from: string, name: string, value: string) =>
  pack(ip(from, RES), udp("53", "40021"), app("DNS answer", { [name]: `${value}+` }));

const ask: WalkStep = {
  title: "Ask the local resolver",
  layer: "app",
  plain: "The laptop does not search the world itself. It asks one helper, called a resolver, and waits.",
  exam: "The client sends its query to the local DNS resolver, usually run by the ISP. The resolver does the rest of the work on the client's behalf.",
  deep: "This first request is a recursive query: the client wants a final answer. The resolver's own questions are iterative: each server may answer with a referral.",
  moves: [{ path: ["laptop", "resolver"], label: "www.example.com?", packet: pack(ip("192.168.1.10", RES), udp("50412", "53"), app("DNS query", { "Who has": "www.example.com?" })) }],
  say: { at: "resolver", text: "Let me find out for you.", when: "end" },
};

const reply: WalkStep = {
  title: "The answer goes home",
  layer: "app",
  plain: "The resolver passes the number to the laptop and writes it down, so the next person who asks gets it at once.",
  exam: "The resolver returns the IP address to the client and caches the record until its lifetime expires.",
  deep: "The lifetime, or TTL, is set by the owner of the domain. A short one lets a site move quickly; a long one means fewer lookups.",
  moves: [{ path: ["resolver", "laptop"], label: "93.184.216.34", packet: pack(ip(RES, "192.168.1.10"), udp("53", "50412"), app("DNS answer", { "www.example.com": "93.184.216.34+" })) }],
  set: { laptop: "knows the address" },
  table: { title: "The resolver's cache", cols: ["Name", "Address"], rows: [["www.example.com", "93.184.216.34"]], fresh: [0] },
};

export const walk: Walk = {
  id: "dns",
  nodes: [
    { id: "laptop", kind: "laptop", name: "Your laptop", addr: "needs an address", wide: [0, 0], tall: [-0.5, 0.5] },
    { id: "resolver", kind: "proxy", name: "Resolver", addr: RES, wide: [1.25, 0], tall: [0.65, 0.55] },
    { id: "root", kind: "dns", name: "Root server", addr: "knows .com, .lk", wide: [1.25, -1.45], tall: [0.45, -0.55] },
    { id: "tld", kind: "dns", name: ".com server", addr: "knows example.com", wide: [2.8, -0.95], tall: [1.7, 0.7] },
    { id: "auth", kind: "dns", name: "example.com server", addr: "knows www", wide: [2.75, 0.55], tall: [0.8, 1.8] },
  ],
  links: [
    { id: "l1", a: "laptop", b: "resolver" },
    { id: "l2", a: "resolver", b: "root" },
    { id: "l3", a: "resolver", b: "tld" },
    { id: "l4", a: "resolver", b: "auth", via: "v" },
  ],
  scenarios: [
    {
      id: "full", label: "Nobody knows yet", what: "No one nearby has asked for this name recently, so the resolver starts at the very top.",
      steps: [
        ask,
        {
          title: "Start at the root",
          layer: "app",
          plain: "The resolver asks a root server. It does not know the full answer, but it knows who looks after every name ending in .com.",
          exam: "The resolver queries a root server, which holds only the top level domains. It refers the resolver to the .com name servers.",
          deep: "There are thirteen root server addresses, each shared by many machines around the world. Every resolver has them built in.",
          moves: [
            { path: ["resolver", "root"], label: "www.example.com?", packet: q("198.41.0.4", "root server") },
            { path: ["root", "resolver"], label: "ask .com", then: true, packet: a("198.41.0.4", "Refer to", ".com name server") },
          ],
          say: { at: "root", text: "Not me. Ask the .com server." , when: "end" },
          ask: {
            prompt: "Who does the resolver ask first?",
            options: ["The web server itself", "A root server, at the top of the tree", "Every DNS server at the same time"],
            answer: 1,
            why: "The name space is a tree. Starting from the root, each server only has to know who is responsible for the next part of the name.",
          },
        },
        {
          title: "Ask the .com server",
          layer: "app",
          plain: "The .com server does not know the number for www either. But it knows which server looks after example.com.",
          exam: "The top level domain server refers the resolver to the authoritative name server for example.com.",
          deep: "This handing over of responsibility is called delegation. It is why no organisation has to keep a list of every name on the Internet.",
          moves: [
            { path: ["resolver", "tld"], label: "www.example.com?", packet: q("192.5.6.30", ".com server") },
            { path: ["tld", "resolver"], label: "ask example.com", then: true, packet: a("192.5.6.30", "Refer to", "example.com name server") },
          ],
          say: { at: "tld", text: "Ask the server for example.com.", when: "end" },
        },
        {
          title: "Ask the one that knows",
          layer: "app",
          plain: "This server belongs to the owners of example.com. It has the real answer, because they wrote it there.",
          exam: "The authoritative name server for example.com returns the IP address of www.example.com.",
          deep: "Only this server can give an authoritative answer. Everyone else is repeating a cached copy of it.",
          moves: [
            { path: ["resolver", "auth"], label: "www.example.com?", packet: q("199.43.135.53", "authoritative server") },
            { path: ["auth", "resolver"], label: "93.184.216.34", then: true, packet: a("199.43.135.53", "www.example.com", "93.184.216.34") },
          ],
          say: { at: "auth", text: "That is mine: 93.184.216.34", when: "end" },
          set: { resolver: "has the answer" },
        },
        reply,
      ],
    },
    {
      id: "cached", label: "Already cached", what: "Someone else asked for this name a minute ago.",
      steps: [
        ask,
        {
          title: "Found in the cache",
          layer: "app",
          plain: "The resolver already has this one written down. It does not need to ask the other servers at all.",
          exam: "The resolver finds a valid record in its cache and answers immediately. The root, .com and authoritative servers are not contacted.",
          deep: "Without caching, the root servers would receive a query for almost every click made anywhere on the Internet.",
          focus: ["resolver"],
          say: { at: "resolver", text: "I looked that up a minute ago." },
          table: { title: "The resolver's cache", cols: ["Name", "Address"], rows: [["www.example.com", "93.184.216.34"]] },
          ask: {
            prompt: "The resolver still has the answer from before. How many other servers must it ask?",
            options: ["None", "One", "Three"],
            answer: 0,
            why: "That is what the cache is for. The saved answer is used until its lifetime runs out.",
          },
        },
        reply,
      ],
    },
  ],
  remember: [
    "The name space is a tree: root, then top level domain, then domain, then host.",
    "It is distributed: each organisation manages only the names below its own.",
    "Caching means the full search is rarely needed.",
  ],
};
