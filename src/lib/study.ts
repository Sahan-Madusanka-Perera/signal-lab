/**
 * The plain-language layer of the course: what each section is about, in words
 * that assume nothing, and what is worth remembering from each level.
 *
 * Keyed by lesson and section id, and checked by `npm run verify` so that no
 * section is left without one.
 */

export const PLAIN: Record<string, Record<string, string>> = {
  signals: {
    what: "A signal is something that changes over time so that someone else can read a message from it, like a torch flashing on and off. In a cable, the thing that changes is electricity.",
    lab: "A wave has a height, and it repeats at some speed. Drag the sliders and watch: taller means stronger, closer together means faster.",
    phase: "Two waves can be identical but start at different moments. Phase is how far one is ahead of the other.",
    compare: "An analog signal slides smoothly, like a dimmer. A digital signal jumps between fixed levels, like a light switch. Computers use the switch, because a small wobble does not change whether it is on or off.",
    speed: "Signals are very fast but not instant. How long one takes depends on how far it goes and what it travels through.",
  },
  media: {
    guided: "A signal needs something to travel through. Either it follows a cable, or it spreads out through the air. Guided means there is a cable. Unguided means there is not.",
    cables: "There are only a few common choices: three kinds of cable, and radio waves. Each one trades cost against speed and distance.",
    sort: "A quick game. Is there a cable to follow, or not?",
    impair: "No cable is perfect. On the way, a signal gets weaker, picks up noise, changes shape, or arrives late. Break it yourself and see which is which.",
    p2p: "The simplest network possible: two devices and one link, with nobody else to share it with.",
    modes: "Some links are one-way streets. On some, people take turns. On others, both sides can talk at once.",
    mux: "One cable can carry many conversations, if each gets its own slot of time or its own frequency, as radio stations do.",
  },
  encoding: {
    protocol: "A cable only knows about voltage. Both ends must agree in advance what counts as a 1 and what counts as a 0. An agreement like that is called a protocol.",
    encoder: "There is more than one way to draw a 1 and a 0. Flip some bits and see how each method draws the same message.",
    rate: "How many bits you send in a second, and how often the signal changes in a second, are two different numbers.",
    sync: "The receiver has to look at the signal at the right moments. If its clock runs a little fast or slow, it soon reads the wrong bit.",
    keying: "Bits do not have to be high and low voltages. A wave can also change its pitch, or jump in its rhythm, to stand for a 1 or a 0.",
    parity: "Add one extra bit so that the number of 1s is always even. If it arrives odd, something went wrong on the way.",
  },
  pstn: {
    pstn: "Long before the Internet, a telephone wire already ran to nearly every home. People asked: could computers use it too?",
    link: "Computers speak in bits, but phone lines carry sound. A modem at each end translates between the two.",
    modulation: "Modulation means shaping a sound so that it carries bits. Change its loudness, its pitch or its timing. Try all three.",
    pcm: "This goes the other way: turning a voice into numbers, by measuring it thousands of times every second.",
  },
  topologies: {
    growth: "You could give every pair of computers a cable of its own. It works for three. Add more, and count the cables.",
    topologies: "A topology is the shape of the wiring. Each shape has its own cost, and its own way of failing. Try cutting a cable.",
    collision: "When everyone shares one cable, two people talking at once spoil each other's message.",
    hubswitch: "A hub repeats everything to everyone. A switch learns who is where, and delivers only to the right one.",
  },
  mac: {
    lan: "A LAN is a network in one place, such as a classroom or a house. All its devices can reach each other directly.",
    mac: "Every network card is given a unique name when it is made, a little like a serial number. That is its MAC address.",
    frame: "Data is put into an envelope before it goes onto the cable. The front says who it is for and who sent it. The end carries a check for damage.",
    access: "If everyone talks at once, nobody is understood. These are the rules for taking turns, from the simplest to the best.",
    delivery: "A message can be for one device, for a group, or for everybody. Each device reads the address and decides whether to keep it.",
  },
  internet: {
    gateway: "Two separate networks cannot talk by themselves. A gateway is a door between them, with one foot in each.",
    scale: "Networks are named after how much ground they cover: around one person, in a building, across a city, or around the world.",
    address: "Every device on the Internet needs a number so that others can find it. That is its IP address. The four parts are just an easier way to write one long number.",
    classes: "In the early days, the first number of an address told you how big its network was. This is still asked in the exam.",
    subnet: "An IP address has two parts: which network, and which device on it. The mask shows where one ends and the other begins, like a street name and a house number.",
    split: "You can cut one big block of addresses into smaller equal pieces and give each department its own.",
    private: "Some addresses are only for use inside a home or office, so they can be reused everywhere. A new device is usually given one automatically, by a service called DHCP.",
    routing: "A message is cut into small packets, and each finds its own way across many networks. Routers point the way at every junction.",
  },
  transport: {
    why: "An IP address gets data to the right computer. But a computer runs many programs at once. Which one is it for?",
    ports: "A port number is like a flat number in a big building. The address finds the building. The port finds the door.",
    compare: "There are two ways to deliver. TCP checks that everything arrived. UDP just sends, and does not look back. Watch both.",
    race: "Send the same file both ways over a bad connection, and see what each one gives you at the end.",
  },
  applications: {
    names: "People remember names. Computers use numbers. Something has to translate between them.",
    tree: "Website names are arranged like a family tree. Read them from right to left.",
    resolve: "To find the number for a name, your computer asks around, starting at the top of the tree. Each server points to the next one.",
    http: "Once it has the number, your browser politely asks for a page, in plain text. The server answers with a code and the page.",
    journey: "Here is everything you have learned so far, working together to open one web page.",
  },
  models: {
    why: "Networking is too big for one plan, so it is divided into layers. Each does one job and leaves the rest to the others.",
    stack: "There are two ways to draw those layers: OSI has seven, and TCP/IP has four. They describe the same work.",
    units: "The same data has a different name at each layer, depending on which labels have been added so far.",
    flow: "One real request, followed from your laptop to the web server. Each layer adds a label on the way down, and the same layer at the other end takes it off again.",
    devices: "A hub, a switch and a router differ in how much of the label they can read.",
  },
  security: {
    need: "By default, anything you send can be read, changed or faked by someone in between. Security means fixing each of those.",
    keys: "To lock a message you need a key. Either both people share the same key, or each person has a pair: one to give away, one to keep.",
    sign: "A digital signature proves who sent a message and that nobody has changed it. It uses the same pair of keys, the other way round.",
    threats: "These are the common attacks, and what each one is after.",
    protect: "And these are the defences: a firewall that checks what comes in, software that finds known malware, and good habits.",
  },
  isp: {
    isp: "Nobody plugs straight into the Internet. You connect to a company that is already connected, and it carries your traffic.",
    access: "The last stretch of cable to your home is usually the slowest part. Here is how it was made faster.",
    home: "The box in your living room is several devices in one. It gives every phone and laptop in the house a private address.",
    nat: "Your whole house shares one public address. The router keeps a note of who asked for what, so each reply goes to the right device.",
    proxy: "A proxy is a helper that fetches pages for you. It can keep copies, and it can say no.",
  },
};

export const RECAP: Record<string, string[]> = {
  signals: [
    "Amplitude is strength, frequency is cycles per second, wavelength is the length of one cycle, and phase is the starting point.",
    "Speed = frequency × wavelength.",
    "Analog signals take any value. Digital signals take fixed levels.",
  ],
  media: [
    "Guided: twisted pair, coaxial and fibre optic. Unguided: radio, microwave, infrared and satellite.",
    "Attenuation is loss of strength. Noise is unwanted signal. Distortion is a change of shape. Latency is delay.",
    "Simplex is one way. Half duplex takes turns. Full duplex is both ways at once.",
  ],
  encoding: [
    "A protocol is an agreement between the two ends.",
    "Manchester encoding has a change in the middle of every bit, so it carries its own clock.",
    "Parity detects an odd number of errors, but cannot correct them.",
  ],
  pstn: [
    "Modem = modulator + demodulator.",
    "Digital to analog is modulation. Analog to digital is demodulation.",
    "The three kinds are amplitude, frequency and phase modulation.",
  ],
  topologies: [
    "Connecting n devices all-to-all needs n(n − 1) ÷ 2 links.",
    "In a star, one broken cable affects one device. In a bus, a broken backbone affects everyone.",
    "A hub repeats to every port. A switch sends only to the destination.",
  ],
  mac: [
    "A MAC address is 48 bits, written as six pairs of hexadecimal digits.",
    "A frame has a header, the data and a trailer.",
    "ALOHA, slotted ALOHA, then CSMA/CD: each wastes less than the one before.",
  ],
  internet: [
    "An IPv4 address is 32 bits, split into a network part and a host part by the subnet mask.",
    "Usable hosts = 2ʰ − 2, where h is the number of host bits.",
    "DHCP gives out addresses automatically. Routers forward packets using routing tables.",
    "Packet switching is best effort: delivery is not guaranteed.",
  ],
  transport: [
    "Port numbers identify the program. IP addresses identify the computer.",
    "TCP is reliable and connection-oriented. UDP is fast and connectionless.",
    "Web 80, DNS 53, FTP 20 and 21.",
  ],
  applications: [
    "DNS maps a domain name to an IP address. It is hierarchical and distributed.",
    "HTTP uses GET to fetch and POST to send. 200 is OK and 404 is not found.",
    "In the client-server model, clients ask and servers answer.",
  ],
  models: [
    "OSI: application, presentation, session, transport, network, data link, physical.",
    "TCP/IP: application, transport, Internet, host to network.",
    "Units: data, segment, packet, frame, bits.",
    "Hub at the physical layer, switch at data link, router at network.",
  ],
  security: [
    "For secrecy, encrypt with the receiver's public key.",
    "To sign, use the sender's private key.",
    "Threats: viruses, worms, Trojan horses, phishing, port scanning.",
    "Defences: firewall, antivirus, strong passwords, awareness.",
  ],
  isp: [
    "A modem connects you to the ISP. A router shares that connection.",
    "ADSL uses frequencies above the voice band, so you can phone and browse together.",
    "NAT lets many private addresses share one public address.",
  ],
};
