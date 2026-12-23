import { app, eth, ip, pack, tcp, udp, type Walk, type WalkStep } from "./types.ts";

const PC = "192.168.1.10";
const DNS = "198.51.100.53";
const WEB = "93.184.216.34";
const lan = eth("laptop", "home router");

const typeIt: WalkStep = {
  title: "You type a name",
  layer: "app",
  plain: "You type www.example.com and press Enter. The laptop knows the name of the site, but computers find each other by number, and it does not have the number yet.",
  exam: "The browser is given a URL. To send anything it needs the IP address of the host named in that URL, so the name must be translated first.",
  deep: "The browser checks its own cache, then the operating system's cache, before it sends anything onto the network.",
  say: { at: "laptop", text: "www.example.com? Where is that?" },
};

const lookup: WalkStep[] = [
  {
    title: "Ask for the address",
    layer: "app",
    plain: "The laptop asks a DNS server, which works like the contacts list on a phone: give it a name and it gives you back a number.",
    exam: "The client sends a DNS query to its configured DNS server. The query is carried in a UDP datagram to port 53.",
    deep: "UDP suits this job because the question and the answer each fit in one datagram. If no answer arrives, the client simply asks again.",
    moves: [{
      path: ["laptop", "router", "net", "dns"], label: "DNS query",
      packet: pack(lan, ip(PC, DNS), udp("50412", "53"), app("DNS query", { Name: "www.example.com", Type: "A (IPv4 address)" })),
    }],
    ask: {
      prompt: "The laptop has a name but no number. What must it do first?",
      options: ["Send the page request to every computer on the Internet", "Ask a DNS server for the IP address", "Ask the home router to guess"],
      answer: 1,
      why: "Packets can only be addressed to an IP address, so the name has to be looked up before anything can be sent to the web server.",
    },
  },
  {
    title: "The number comes back",
    layer: "app",
    plain: "The DNS server replies with the number. The laptop now knows exactly where to send its request, and it keeps a copy for next time.",
    exam: "The DNS server returns the IP address mapped to that domain name. The client caches it, so later requests skip the lookup.",
    deep: "Each record carries a time to live. When that runs out, the cached copy is thrown away and the name is looked up again.",
    moves: [{
      path: ["dns", "net", "router", "laptop"], label: "DNS reply",
      packet: pack(eth("home router", "laptop"), ip(DNS, PC), udp("53", "50412"), app("DNS reply", { Name: "www.example.com", Address: `${WEB}+` })),
    }],
    say: { at: "laptop", text: "It is 93.184.216.34!", when: "end" },
  },
];

const cachedLookup: WalkStep = {
  title: "The number is already known",
  layer: "app",
  plain: "You visited this site earlier today, so the laptop kept its number. There is no need to ask anyone.",
  exam: "The IP address is found in the local DNS cache, so no DNS query is sent. This removes a full round trip from the page load.",
  deep: "Caching happens in the browser, the operating system, the router and the ISP's resolver. That is why most lookups never reach the root servers.",
  focus: ["laptop"],
  say: { at: "laptop", text: "I remember this one: 93.184.216.34" },
};

const connect: WalkStep = {
  title: "Agree to talk",
  layer: "transport",
  plain: "Before asking for the page, the two computers check that they can hear each other. Three short messages: hello, hello back, great.",
  exam: "TCP sets up a connection with a three-way handshake: SYN, SYN-ACK, ACK. Data can be sent reliably only once this is complete.",
  deep: "Each side also announces a starting sequence number here. Every later byte is counted from it, which is how gaps are noticed.",
  moves: [
    { path: ["laptop", "router", "net", "web"], label: "SYN", packet: pack(lan, ip(PC, WEB), tcp("51800", "80", { Flags: "SYN" })) },
    { path: ["web", "net", "router", "laptop"], label: "SYN-ACK", then: true, packet: pack(eth("home router", "laptop"), ip(WEB, PC), tcp("80", "51800", { Flags: "SYN, ACK" })) },
    { path: ["laptop", "router", "net", "web"], label: "ACK", then: true, packet: pack(lan, ip(PC, WEB), tcp("51800", "80", { Flags: "ACK" })) },
  ],
};

const request = (path: string): WalkStep => ({
  title: "Ask for the page",
  layer: "app",
  plain: "Now the browser asks its real question: please send me this page. The request is only a few lines of text.",
  exam: `The browser sends an HTTP GET request naming the resource, ${path}, to port 80 of the web server.`,
  deep: "The Host line matters because one server at one IP address may hold hundreds of different websites.",
  moves: [{
    path: ["laptop", "router", "net", "web"], label: `GET ${path}`,
    packet: pack(lan, ip(PC, WEB), tcp("51800", "80"), app("HTTP request", { Request: `GET ${path} HTTP/1.1`, Host: "www.example.com" })),
  }],
});

const response: WalkStep = {
  title: "The server sends it",
  layer: "app",
  plain: "The web server finds the page and sends it back. The number 200 at the top means: found it, here you are.",
  exam: "The server replies with an HTTP response. The status line 200 OK shows the request succeeded, and the body holds the HTML document.",
  deep: "A page larger than about 1460 bytes is split over several TCP segments, and the browser's machine puts them back in order.",
  moves: [{
    path: ["web", "net", "router", "laptop"], label: "200 OK",
    packet: pack(eth("home router", "laptop"), ip(WEB, PC), tcp("80", "51800"), app("HTTP response", { Status: "200 OK", "Content-Type": "text/html", Body: "<html>...</html>" })),
  }],
  ask: {
    prompt: "The request has reached the server. What comes back?",
    options: ["Only the IP address of the page", "A status code, followed by the page itself", "The whole website, every page at once"],
    answer: 1,
    why: "Every HTTP response begins with a status code that says how the request went. When it is 200, the page follows.",
  },
};

const draw: WalkStep = {
  title: "The page appears",
  layer: "app",
  plain: "The browser reads the HTML and draws the page. All of that usually takes less than a second.",
  exam: "The browser interprets the HTML and displays the page. Images and style sheets named in it are fetched with further GET requests.",
  deep: "Those further requests normally reuse the TCP connection that is already open, so the handshake is not repeated for each image.",
  focus: ["laptop"],
  say: { at: "laptop", text: "Here is your page." },
};

export const walk: Walk = {
  id: "web-page",
  nodes: [
    { id: "laptop", kind: "laptop", name: "Your laptop", addr: PC, wide: [0, 0], tall: [-0.1, 0.5] },
    { id: "router", kind: "router", name: "Home router", addr: "192.168.1.1", wide: [1, 0], tall: [1.05, 0.05], pass: true },
    { id: "net", kind: "cloud", name: "Internet", wide: [2, 0], tall: [1.55, 1.55], pass: true },
    { id: "dns", kind: "dns", name: "DNS server", addr: DNS, wide: [2, -1.25], tall: [2.6, 1.65] },
    { id: "web", kind: "server", name: "Web server", addr: WEB, wide: [3.15, 0], tall: [1.6, 2.65] },
  ],
  links: [
    { id: "l1", a: "laptop", b: "router", kind: "wifi" },
    { id: "l2", a: "router", b: "net" },
    { id: "l3", a: "net", b: "dns" },
    { id: "l4", a: "net", b: "web" },
  ],
  scenarios: [
    { id: "first", label: "First visit", what: "Nothing is remembered yet, so every step has to happen.", steps: [typeIt, ...lookup, connect, request("/index.html"), response, draw] },
    { id: "again", label: "Second visit", what: "The laptop remembers the number from last time. Watch which steps disappear.", steps: [typeIt, cachedLookup, connect, request("/index.html"), response, draw] },
    {
      id: "missing", label: "Page not found", what: "The site exists but the page does not. See where the 404 comes from.",
      steps: [
        cachedLookup, connect, request("/hoem.html"),
        {
          title: "The server says no such page",
          layer: "app",
          plain: "The server is working perfectly. It looked for the page, could not find one with that name, and says so with the number 404.",
          exam: "The server returns status code 404 Not Found. The network and the server are both working; only the requested resource does not exist.",
          deep: "Codes in the 400s mean the client asked for something wrong. Codes in the 500s mean the server itself failed.",
          moves: [{
            path: ["web", "net", "router", "laptop"], label: "404 Not Found",
            packet: pack(eth("home router", "laptop"), ip(WEB, PC), tcp("80", "51800"), app("HTTP response", { Status: "404 Not Found" })),
          }],
          say: { at: "web", text: "I have no page with that name." },
          ask: {
            prompt: "The address was mistyped as /hoem.html. Which machine notices?",
            options: ["The DNS server", "The home router", "The web server"],
            answer: 2,
            why: "DNS only handles the site's name, and routers only look at IP addresses. The web server is the first machine that reads the page name.",
          },
        },
      ],
    },
  ],
  remember: [
    "Order: DNS lookup, TCP handshake, HTTP request, HTTP response, display.",
    "DNS gives an IP address. HTTP fetches the page.",
    "404 means the server was reached but the page does not exist.",
  ],
};
