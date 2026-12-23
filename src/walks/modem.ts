import type { Walk } from "./types.ts";

export const walk: Walk = {
  id: "modem",
  nodes: [
    { id: "pca", kind: "pc", name: "Computer A", wide: [0, 0], tall: [0, 0] },
    { id: "ma", kind: "modem", name: "Modem A", wide: [1, 0], tall: [1.05, 0.15] },
    { id: "ex", kind: "exchange", name: "Telephone network", addr: "PSTN", wide: [1, -1.25], tall: [1.2, 1.3] },
    { id: "mb", kind: "modem", name: "Modem B", wide: [2.25, -1.25], tall: [2.4, 1.3] },
    { id: "pcb", kind: "pc", name: "Computer B", wide: [2.25, -2.25], tall: [2.5, 2.5] },
  ],
  links: [
    { id: "l1", a: "pca", b: "ma" },
    { id: "l2", a: "ma", b: "ex", kind: "phone" },
    { id: "l3", a: "ex", b: "mb", kind: "phone" },
    { id: "l4", a: "mb", b: "pcb" },
  ],
  scenarios: [
    {
      id: "byte", label: "One byte, end to end", what: "Follow the same data as it changes shape, from bits to sound and back to bits.",
      steps: [
        {
          title: "Dial the number",
          layer: "link",
          plain: "Modem A makes a phone call to modem B, exactly as a person would. The telephone network joins the two lines and keeps them joined.",
          exam: "The PSTN is circuit switched. Dialling sets up a dedicated circuit between the two ends for the length of the call.",
          deep: "Once connected, the modems exchange test tones to agree on the fastest speed this line can manage. That is the famous dial-up noise.",
          moves: [{ path: ["ma", "ex", "mb"], label: "Ring ring", shape: "analog" }],
          set: { ma: "connected", mb: "connected" },
        },
        {
          title: "The computer sends bits",
          layer: "link",
          plain: "Computer A sends its data as bits: a sharp up and down between two levels.",
          exam: "The computer outputs a digital signal, which has two discrete voltage levels.",
          deep: "A sharp edge contains very high frequencies. That is exactly what a telephone line cannot carry.",
          moves: [{ path: ["pca", "ma"], label: "Digital: 1 0 1 1 0", shape: "digital" }],
        },
        {
          title: "Modem A turns bits into sound",
          layer: "link",
          plain: "A phone line was built for voices. It would ruin square bits. So the modem turns them into tones that the line can carry.",
          exam: "Modulation: the modem varies a property of a carrier wave (amplitude, frequency or phase) to represent the digital data as an analog signal.",
          deep: "The line passes about 300 Hz to 3400 Hz. The carrier must sit inside that voice band.",
          moves: [{ path: ["ma", "ex", "mb"], label: "Analog tones", shape: "analog" }],
          say: { at: "ma", text: "1 becomes a high note, 0 a low one." },
          ask: {
            prompt: "A telephone line only carries sound. How can the modem send bits along it?",
            options: ["By sending the bits more slowly", "By turning the bits into tones", "By using a second cable"],
            answer: 1,
            why: "This is modulation: the bits are used to shape a tone that fits inside the voice band.",
          },
        },
        {
          title: "Modem B turns sound into bits",
          layer: "link",
          plain: "Modem B listens to the tones and works out the bits. Computer B receives the same 1 0 1 1 0 that was sent.",
          exam: "Demodulation: the receiving modem recovers the original digital data from the analog signal and passes it to the computer.",
          deep: "Noise on the line can make a tone hard to recognise. This is why error checks such as parity are added.",
          moves: [{ path: ["mb", "pcb"], label: "Digital: 1 0 1 1 0", shape: "digital" }],
          say: { at: "pcb", text: "1 0 1 1 0. Perfect.", when: "end" },
        },
      ],
    },
  ],
  remember: [
    "Modem is short for modulator and demodulator.",
    "Modulation: digital to analog, at the sender. Demodulation: analog to digital, at the receiver.",
    "Each end needs its own modem, and each modem does both jobs.",
    "Draw it as: computer, modem, PSTN, modem, computer.",
  ],
};
