import { app, ip, pack, tcp, type Walk } from "./types.ts";

const P = "192.168.1.5";
const get = (from: string, to: string, page: string) => pack(ip(from, to), tcp("51800", to === P ? "8080" : "80"), app("HTTP request", { Request: `GET ${page}` }));
const page = (from: string, to: string, note: Record<string, string> = {}) => pack(ip(from, to), tcp(from === P ? "8080" : "80", "51800"), app("HTTP response", { Status: "200 OK", ...note }));
const T = "Pages saved by the proxy";

export const walk: Walk = {
  id: "proxy",
  nodes: [
    { id: "a", kind: "pc", name: "Lab PC 1", addr: "192.168.1.21", wide: [0, 0], tall: [-0.5, 0.5] },
    { id: "b", kind: "pc", name: "Lab PC 2", addr: "192.168.1.22", wide: [1.15, 1.15], tall: [0.5, -0.5] },
    { id: "proxy", kind: "proxy", name: "Proxy server", addr: P, wide: [1.15, 0], tall: [0.7, 0.7] },
    { id: "net", kind: "cloud", name: "Internet", wide: [1.15, -1.25], tall: [1.875, 0.925], pass: true },
    { id: "web", kind: "server", name: "Web server", addr: "203.0.113.70", wide: [2.45, -1.25], tall: [1.3, 2.2] },
  ],
  links: [
    { id: "l1", a: "a", b: "proxy" },
    { id: "l2", a: "b", b: "proxy" },
    { id: "l3", a: "proxy", b: "net" },
    { id: "l4", a: "net", b: "web" },
  ],
  scenarios: [
    {
      id: "cache", label: "Same page twice", what: "Two students in a school lab open the same page, one after the other.",
      steps: [
        {
          title: "PC 1 asks the proxy",
          layer: "app",
          plain: "In this lab, no PC talks to the Internet directly. PC 1 asks the proxy to fetch the page for it.",
          exam: "The client sends its HTTP request to the proxy server, which acts on behalf of the clients in the LAN.",
          deep: "The browser has to be told about the proxy, in its settings or by the network. A proxy that nobody has to configure is called transparent.",
          moves: [{ path: ["a", "proxy"], label: "GET news.lk", packet: get("192.168.1.21", P, "news.lk/headlines") }],
          table: { title: T, cols: ["Page", "Size"], rows: [] },
        },
        {
          title: "Not saved yet, so go and fetch it",
          layer: "app",
          plain: "The proxy does not have the page. It goes out to the Internet and gets it, using its own address.",
          exam: "A cache miss. The proxy requests the page from the web server itself, so the server sees only the proxy's address.",
          deep: "This is different from NAT. A proxy ends one connection and starts another. NAT only edits the addresses on packets as they pass.",
          moves: [
            { path: ["proxy", "net", "web"], label: "GET news.lk", packet: get(`${P}*`, "203.0.113.70", "news.lk/headlines") },
            { path: ["web", "net", "proxy"], label: "The page", then: true, packet: page("203.0.113.70", P) },
          ],
          table: { title: T, cols: ["Page", "Size"], rows: [["news.lk/headlines", "310 kB"]], fresh: [0] },
        },
        {
          title: "Pass it on, keep a copy",
          layer: "app",
          plain: "The proxy hands the page to PC 1, and keeps a copy for later.",
          exam: "The proxy returns the page to the client and stores it in its cache.",
          deep: "The web server says how long a page may be kept, using a Cache-Control header.",
          moves: [{ path: ["proxy", "a"], label: "The page", packet: page(P, "192.168.1.21") }],
          table: { title: T, cols: ["Page", "Size"], rows: [["news.lk/headlines", "310 kB"]] },
        },
        {
          title: "PC 2 asks for the same page",
          layer: "app",
          plain: "Another student wants the same page. The proxy already has it, so the answer comes straight back. The Internet line is not used at all.",
          exam: "A cache hit. The page is served from the proxy, which reduces both response time and the bandwidth used on the ISP link.",
          deep: "Most sites now use HTTPS, which an ordinary proxy cannot read. Proxies today are used more for control than for caching.",
          moves: [
            { path: ["b", "proxy"], label: "GET news.lk", packet: get("192.168.1.22", P, "news.lk/headlines") },
            { path: ["proxy", "b"], label: "Saved copy", then: true, packet: page(P, "192.168.1.22", { Source: "proxy cache+" }) },
          ],
          table: { title: T, cols: ["Page", "Size"], rows: [["news.lk/headlines", "310 kB"]], fresh: [0] },
          ask: {
            prompt: "PC 2 asks for a page that the proxy has just saved. Where does it come from?",
            options: ["The web server again", "PC 1", "The proxy's saved copy"],
            answer: 2,
            why: "Caching is one of the main reasons to have a proxy: the second request never leaves the school.",
          },
        },
      ],
    },
    {
      id: "block", label: "A blocked site", what: "The school has decided that some sites are not allowed.",
      steps: [
        {
          title: "PC 2 asks for a blocked site",
          layer: "app",
          plain: "A student tries to open a site that the school does not allow.",
          exam: "The request reaches the proxy, which compares the address with its access rules.",
          deep: "Because every request passes through it, the proxy can also keep a log of who asked for what.",
          moves: [{ path: ["b", "proxy"], label: "GET games.example", packet: get("192.168.1.22", P, "games.example/") }],
        },
        {
          title: "The proxy says no",
          layer: "app",
          plain: "The proxy does not pass the request on. It sends back a page that explains why.",
          exam: "The proxy refuses the request and returns an error page. The web server is never contacted.",
          deep: "The usual status code is 403 Forbidden.",
          moves: [{ path: ["proxy", "b"], label: "403 Forbidden", packet: pack(ip(P, "192.168.1.22"), tcp("8080", "51800"), app("HTTP response", { Status: "403 Forbidden" })) }],
          say: { at: "proxy", text: "That site is not allowed here." },
        },
      ],
    },
  ],
  remember: [
    "A proxy makes requests on behalf of the clients behind it.",
    "It can cache pages, filter sites and keep a log.",
    "A cache hit saves time and Internet bandwidth.",
  ],
};
