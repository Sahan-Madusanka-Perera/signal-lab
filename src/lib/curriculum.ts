/**
 * Competency 6 of the GCE A/L ICT syllabus, split into its twelve competency
 * levels. `outcomes` are quoted from the syllabus so students can check their
 * own coverage against the paper.
 */

export type LessonMeta = {
  id: string;
  code: string;
  title: string;
  tagline: string;
  periods: number;
  /** Number of checkpoint questions, so overall progress is out of the true
      total rather than only the lessons the student has opened. */
  questions: number;
  outcomes: string[];
  contents: string[];
  /** Section anchors, in page order. */
  sections: { id: string; label: string }[];
};

export const LESSONS: LessonMeta[] = [
  {
    id: "signals",
    code: "6.1",
    title: "Signals and their properties",
    tagline: "What a signal is, the four properties that describe it, and how fast it travels.",
    periods: 4,
    questions: 6,
    outcomes: [
      "Graphically represents digital and analog signals and their properties",
      "Solves problems related to the relationship between signal properties",
    ],
    contents: [
      "Signal types: digital, analog",
      "Properties: amplitude, frequency, wavelength, phase",
      "Propagation speed in a medium",
    ],
    sections: [
      { id: "what", label: "What is a signal" },
      { id: "lab", label: "Wave lab" },
      { id: "phase", label: "Phase" },
      { id: "compare", label: "Analog vs digital" },
      { id: "speed", label: "Propagation speed" },
      { id: "check", label: "Check yourself" },
    ],
  },
  {
    id: "media",
    code: "6.2",
    title: "Signal transmission media",
    tagline: "Guided and unguided media, the problems that weaken or change a signal, and how one medium carries many conversations.",
    periods: 4,
    questions: 8,
    outcomes: [
      "Classifies media as guided and unguided media",
      "Describes how latency, bandwidth, noise, attenuation and distortion affect signal transmission",
    ],
    contents: [
      "Guided media: twisted pair, coaxial cable, fibre optics",
      "Unguided media: free space",
      "Properties: latency, bandwidth, throughput, noise, attenuation, distortion",
      "Simple topology: point-to-point connection",
      "Transmission modes: simplex, half duplex, full duplex",
      "Multiplexing: TDM, FDM, WDM and CDM",
    ],
    sections: [
      { id: "guided", label: "Guided vs unguided" },
      { id: "cables", label: "The media" },
      { id: "sort", label: "Sorting drill" },
      { id: "impair", label: "Impairment lab" },
      { id: "p2p", label: "Point-to-point" },
      { id: "modes", label: "Direction of flow" },
      { id: "mux", label: "Multiplexing" },
      { id: "check", label: "Check yourself" },
    ],
  },
  {
    id: "encoding",
    code: "6.3",
    title: "Encoding digital data",
    tagline: "Turning bits into signal elements, keeping the sender and receiver in time, and finding a bit that changed by mistake.",
    periods: 4,
    questions: 6,
    outcomes: [
      "Graphically represents encoding of digital data using two voltage levels as well as Manchester encoding",
      "Describes the possibility of using changes in frequency and phase as signal elements",
      "Explains the need for synchronisation and the problems that arise when transmitter and receiver are not synchronised",
      "Compares the relationship between signal element rate and bit rate in two-voltage and Manchester encoding",
      "Describes how the parity bit enables detecting a bit error",
    ],
    contents: [
      "Agreeing on signal elements to represent data (a protocol)",
      "Two voltage levels; frequency and phase as alternatives",
      "Speed of signal elements; the need for synchronisation",
      "Manchester encoding",
      "Handling errors: parity",
    ],
    sections: [
      { id: "protocol", label: "Agreeing on elements" },
      { id: "encoder", label: "Encoding lab" },
      { id: "rate", label: "Baud vs bit rate" },
      { id: "sync", label: "Synchronisation" },
      { id: "keying", label: "Frequency and phase" },
      { id: "parity", label: "Parity" },
      { id: "check", label: "Check yourself" },
    ],
  },
  {
    id: "pstn",
    code: "6.4",
    title: "PSTN and modems",
    tagline: "Sending data along a telephone line that was made for the human voice.",
    periods: 4,
    questions: 6,
    outcomes: [
      "Describes a PSTN as an analog voice carrying line",
      "Describes how modems modulate analog signals so that they can be sent along a PSTN line",
      "Draws a schematic diagram depicting two computers connected using modems via a PSTN line",
    ],
    contents: [
      "PSTN: a circuit between two points that carries analog voice",
      "Modulation, demodulation and modems",
      "Encoding data using analog signal elements",
      "Connecting two devices using modems",
    ],
    sections: [
      { id: "pstn", label: "The telephone network" },
      { id: "link", label: "End-to-end link" },
      { id: "modulation", label: "Modulation lab" },
      { id: "pcm", label: "PCM sampling" },
      { id: "check", label: "Check yourself" },
    ],
  },
  {
    id: "topologies",
    code: "6.5",
    title: "Connecting many devices",
    tagline: "Why connecting every device to every other device does not work, the problems with a bus, and what a switch does.",
    periods: 4,
    questions: 7,
    outcomes: [
      "Demonstrates the impracticality of connecting a large number of devices in an all-to-all topology",
      "Demonstrates the simplicity of a bus",
      "Draws diagrams of different topologies",
      "Describes the use of hubs and switches to simplify wiring, and compares their functionality",
    ],
    contents: [
      "All-to-all connections are impractical",
      "Bus topology and the media access problem",
      "Star, ring and mesh topologies",
      "Tree and hybrid topologies",
      "Simplifying wiring: hubs and switches",
    ],
    sections: [
      { id: "growth", label: "The all-to-all problem" },
      { id: "topologies", label: "Topology explorer" },
      { id: "collision", label: "Sharing the bus" },
      { id: "hubswitch", label: "Hub vs switch" },
      { id: "check", label: "Check yourself" },
    ],
  },
  {
    id: "mac",
    code: "6.6",
    title: "Media Access Control",
    tagline: "Giving every device an address, putting data into frames, and taking turns on a shared cable.",
    periods: 4,
    questions: 6,
    outcomes: [
      "Describes the need to uniquely name devices (addresses) so that the sender and the receiver can be identified",
      "Explains the role of frames as the unit of transmission",
      "Describes the need of a protocol to ensure orderly access to media with respect to a bus",
      "Briefly describes the evolution of MAC protocols from ALOHA to Ethernet",
    ],
    contents: [
      "Local Area Network (LAN)",
      "Identifying devices: MAC addresses",
      "Frames",
      "Orderly access to the media: ALOHA, and the improvements to Ethernet",
      "Unicasting, multicasting and broadcasting messages",
    ],
    sections: [
      { id: "lan", label: "The LAN" },
      { id: "mac", label: "MAC addresses" },
      { id: "frame", label: "Frames" },
      { id: "access", label: "Taking turns" },
      { id: "delivery", label: "Who it is addressed to" },
      { id: "check", label: "Check yourself" },
    ],
  },
  {
    id: "internet",
    code: "6.7",
    title: "Joining networks into the Internet",
    tagline: "Network sizes, IP addresses, subnet masks, DHCP, and how a packet finds its way across the world.",
    periods: 5,
    questions: 10,
    outcomes: [
      "Explains the role of a gateway device in interconnecting two LANs",
      "Explains the need for a uniform, MAC protocol independent addressing scheme and how IP addresses play that role",
      "Describes the role of subnet masks",
      "Calculates subnet masks and IP address ranges given a block of IP addresses and network sizes",
      "Describes how DHCP is used to dynamically assign IP addresses",
      "Describes the role of routers in finding a suitable path from the sender to the receiver",
      "Explains packet switching and best effort delivery in IP networks",
    ],
    contents: [
      "A device connected to two or more networks: the gateway",
      "Types of network: PAN, LAN, CAN, MAN and WAN",
      "IPv4 addresses and dotted decimal notation; classes A, B and C",
      "Sub-netting, subnet masks and CIDR notation",
      "Private IP addresses; static and dynamic addressing; DHCP",
      "Virtual Private Networks",
      "Scarcity of IPv4 addresses and IPv6 as a solution",
      "Routing, routers and packet switching; best effort delivery",
    ],
    sections: [
      { id: "gateway", label: "Gateways" },
      { id: "scale", label: "Network sizes" },
      { id: "address", label: "IPv4 addresses" },
      { id: "classes", label: "Classes" },
      { id: "subnet", label: "Subnet calculator" },
      { id: "split", label: "Splitting a block" },
      { id: "private", label: "Private IPs and DHCP" },
      { id: "routing", label: "Routing and packet switching" },
      { id: "check", label: "Check yourself" },
    ],
  },
  {
    id: "transport",
    code: "6.8",
    title: "Transport protocols",
    tagline: "Getting data to the right program on a computer, either reliably (TCP) or quickly (UDP).",
    periods: 3,
    questions: 6,
    outcomes: [
      "Explains that it is not sufficient to deliver a message from one IP address to another by demonstrating that the communication is from process to process",
      "Explains the need for multiplexing messages and how port numbers identify the end points",
      "Briefly describes the functionality of TCP and lists applications that use it",
    ],
    contents: [
      "Delivering data from an application process to another application process",
      "Multiple applications at a host identified by one IP; multiplexing",
      "Ports and port numbers",
      "UDP: properties and applications",
      "TCP: properties and applications",
    ],
    sections: [
      { id: "why", label: "Why an IP is not enough" },
      { id: "ports", label: "Ports and multiplexing" },
      { id: "compare", label: "TCP vs UDP" },
      { id: "race", label: "Delivery race" },
      { id: "check", label: "Check yourself" },
    ],
  },
  {
    id: "applications",
    code: "6.9",
    title: "Applications on the Internet",
    tagline: "Names that people can remember, the request that gets a web page, and the client server model.",
    periods: 4,
    questions: 8,
    outcomes: [
      "Describes the need for human friendly names instead of IP addresses",
      "Explains the role of DNS in translating names to IP addresses",
      "Graphically represents the hierarchical and distributed structure of the DNS",
      "Describes a simple GET request and its response in HTTP",
      "Describes the client server model using DNS and HTTP",
    ],
    contents: [
      "Domain Name System: IP addresses are hard to remember",
      "Hierarchical name space; each domain manages the names under it",
      "Top level domains",
      "HTTP, URLs and FTP",
      "The client server model, and peer-to-peer",
    ],
    sections: [
      { id: "names", label: "Why names" },
      { id: "tree", label: "The DNS hierarchy" },
      { id: "resolve", label: "Resolving a name" },
      { id: "http", label: "HTTP" },
      { id: "journey", label: "The whole journey" },
      { id: "check", label: "Check yourself" },
    ],
  },
  {
    id: "models",
    code: "6.10",
    title: "Reference models",
    tagline: "All the layers: seven in OSI or four in TCP/IP, what each layer adds, and which layer each device works at.",
    periods: 4,
    questions: 9,
    outcomes: [
      "Describes the functions of layers of TCP/IP and OSI models",
      "Describes the data units in different layers (packet, frame and bit)",
      "Describes the data flow in a network using TCP/IP and OSI models",
    ],
    contents: [
      "TCP/IP model: application, transport, Internet, host to network",
      "OSI model: application, presentation, session, transport, network, data link, physical",
      "The function of each layer",
      "Data units: segment, packet, frame and bit",
      "Data flow between two hosts through the layers",
      "Networking devices and the layer each works at",
    ],
    sections: [
      { id: "why", label: "Why layers" },
      { id: "stack", label: "The two models" },
      { id: "units", label: "Data units" },
      { id: "flow", label: "Data flow" },
      { id: "devices", label: "Devices by layer" },
      { id: "check", label: "Check yourself" },
    ],
  },
  {
    id: "security",
    code: "6.11",
    title: "Security of communication",
    tagline: "Keeping a message private, proving who sent it, and the threats that try to break in.",
    periods: 4,
    questions: 6,
    outcomes: [
      "Identifies the need for confidentiality and authentication of messages and notes that the Internet does not provide",
      "Briefly explains the use of the public and private keys to encrypt and sign messages",
      "Describes different threats faced by networked systems and protection against them",
    ],
    contents: [
      "Encryption and digital signature: the basic idea",
      "Public key, private key and signing",
      "Threats: viruses, trojans, malware, phishing",
      "Protection: firewalls, antivirus software",
      "Education, better awareness and good practices",
    ],
    sections: [
      { id: "need", label: "What is missing" },
      { id: "keys", label: "Keys" },
      { id: "sign", label: "Signing" },
      { id: "threats", label: "Threats" },
      { id: "protect", label: "Protection" },
      { id: "check", label: "Check yourself" },
    ],
  },
  {
    id: "isp",
    code: "6.12",
    title: "ISPs and home networks",
    tagline: "Connecting a home to the Internet: modems, ADSL, and one public IP address shared by every device in the house.",
    periods: 4,
    questions: 6,
    outcomes: [
      "Describes the role of an ISP",
      "Explains the use of modems and dialup lines to connect a home machine to an ISP's network",
      "Explains the advantages of DSL/ADSL lines",
      "Explains the roles of NATs and Proxies in a LAN that uses private IPs",
    ],
    contents: [
      "Internet Service Providers",
      "Connecting to an ISP: modems and dial-up lines",
      "DSL and ADSL",
      "A home LAN that uses private IPs",
      "Network Address Translation and proxies",
    ],
    sections: [
      { id: "isp", label: "The ISP" },
      { id: "access", label: "Reaching the ISP" },
      { id: "home", label: "The home LAN" },
      { id: "nat", label: "NAT" },
      { id: "proxy", label: "Proxies" },
      { id: "check", label: "Check yourself" },
    ],
  },
];

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id);
export const lessonIndex = (id: string) => LESSONS.findIndex((l) => l.id === id);

/** The same twelve levels, gathered into the four ideas they build up to. */
export const UNITS: { title: string; lead: string; ids: string[] }[] = [
  { title: "Sending a signal", lead: "How a 1 or a 0 gets from one end of a cable to the other.", ids: ["signals", "media", "encoding", "pstn"] },
  { title: "Building one network", lead: "How many devices share a cable without shouting over each other.", ids: ["topologies", "mac"] },
  { title: "Joining the world", lead: "How networks become the Internet, and how data finds its way.", ids: ["internet", "transport", "applications"] },
  { title: "Seeing the whole picture", lead: "Every layer together, kept safe, and brought into your home.", ids: ["models", "security", "isp"] },
];
