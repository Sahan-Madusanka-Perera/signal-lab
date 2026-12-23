import { app, pack, type Walk, type WalkNode, type WalkStep } from "./types.ts";

const nodes: WalkNode[] = [
  { id: "a", kind: "laptop", name: "Alice", wide: [0, 0], tall: [-0.5, 0.5] },
  { id: "eve", kind: "attacker", name: "Eavesdropper", addr: "can copy anything", wide: [1.35, 0], tall: [1.2, 0.2] },
  { id: "b", kind: "laptop", name: "Bob", wide: [1.35, -1.45], tall: [0.9, 1.9] },
];
const links = [{ id: "l1", a: "a", b: "eve" }, { id: "l2", a: "eve", b: "b" }];
const over = ["a", "eve", "b"];

const alter = (label: string): WalkStep => ({
  title: "Bob checks the signature",
  layer: "app",
  plain: "Anyone can check a signature with Alice's public key. The check only works if Alice signed it, and only if not one letter has changed.",
  exam: "Bob decrypts the signature with Alice's public key to recover the hash, then hashes the message himself. If the two match, the message is authentic and unaltered.",
  deep: "A signature also prevents Alice from later denying that she sent it. This is called non-repudiation.",
  focus: ["b"],
  say: { at: "b", text: label },
});

export const walk: Walk = {
  id: "encrypt",
  nodes, links,
  scenarios: [
    {
      id: "open", label: "No protection", what: "First, what happens when a message is simply sent.",
      steps: [
        {
          title: "Everyone on the way can read it",
          layer: "app",
          plain: "Alice sends Bob her exam results. It is like a postcard: everyone who carries it can read it.",
          exam: "Data sent in plain text gives no confidentiality. Any device on the path can read, copy or alter it.",
          deep: "The path often crosses networks owned by several companies, in several countries.",
          moves: [{ path: over, label: "My results: A, B, A", packet: pack(app("Message", { Text: "My results: A, B, A" })) }],
          say: { at: "eve", text: "Interesting. A, B, A.", when: "end" },
        },
      ],
    },
    {
      id: "secret", label: "Keep it secret", what: "Alice uses Bob's public key, so that only Bob can read the message.",
      steps: [
        {
          title: "Bob gives out his public key",
          layer: "app",
          plain: "Bob has two keys that work as a pair. The public one is like an open padlock that he gives to anyone. The private one is the only thing that opens it, and he never shares it.",
          exam: "Bob generates a key pair. The public key is distributed freely. The private key is kept secret by its owner.",
          deep: "It is easy to make the public key from the private one, but not practical to go the other way, because that would mean factoring a huge number.",
          moves: [{ path: ["b", "eve", "a"], label: "Bob's public key", packet: pack(app("Key", { Type: "public", Owner: "Bob" })) }],
          set: { a: "has Bob's padlock" },
          say: { at: "eve", text: "I copied it, but it only locks.", when: "end" },
        },
        {
          title: "Alice locks the message",
          layer: "app",
          plain: "Alice closes Bob's padlock on her message. Even she cannot open it now. The eavesdropper can copy it, but sees only nonsense.",
          exam: "Alice encrypts the message with Bob's public key. The ciphertext can be decrypted only with Bob's private key, which provides confidentiality.",
          deep: "Public key encryption is slow. In practice it protects a short symmetric key, and that key encrypts the message itself.",
          moves: [{ path: over, label: "x7#Qm!2...", shape: "locked", packet: pack(app("Encrypted message", { Text: "x7#Qm!2vK9@..+", "Locked with": "Bob's public key" })) }],
          say: { at: "eve", text: "x7#Qm!2? Useless." , when: "end" },
          ask: {
            prompt: "Alice wants only Bob to be able to read it. Which key should she use?",
            options: ["Her own private key", "Her own public key", "Bob's public key", "Bob's private key"],
            answer: 2,
            why: "What the public key locks, only the matching private key can open, and only Bob has that. She could never use Bob's private key, because he never gives it out.",
          },
        },
        {
          title: "Bob unlocks it",
          layer: "app",
          plain: "Bob uses his private key. Nobody else in the world has it, so nobody else could read this.",
          exam: "Bob decrypts the ciphertext with his private key and recovers the original message.",
          deep: "Bob still cannot be certain who sent it, because everyone has his public key. That problem needs a signature.",
          focus: ["b"],
          say: { at: "b", text: "My results: A, B, A" },
        },
      ],
    },
    {
      id: "sign", label: "Prove who sent it", what: "Alice signs with her own private key, so that Bob can be sure it came from her.",
      steps: [
        {
          title: "Alice signs the message",
          layer: "app",
          plain: "Now the message is not secret, but Bob must be sure it really came from Alice. She adds a signature made with her private key.",
          exam: "Alice hashes the message and encrypts the hash with her private key. The result is the digital signature, sent along with the message.",
          deep: "Signing the short hash is much faster than signing the whole message, and any change to the message changes the hash.",
          moves: [{ path: over, label: "Message + signature", packet: pack(app("Message", { Text: "Meet at 3 pm", Signature: "9f2c..+", "Signed with": "Alice's private key" })) }],
          ask: {
            prompt: "Alice wants to prove that the message is hers. Which key makes the signature?",
            options: ["Alice's private key", "Alice's public key", "Bob's public key"],
            answer: 0,
            why: "Only Alice has her private key, so only Alice could have made the signature. Everyone can check it with her public key.",
          },
        },
        alter("It matches. This is from Alice."),
      ],
    },
    {
      id: "tamper", label: "Someone changes it", what: "The message is signed, but it is altered on the way.",
      steps: [
        {
          title: "The time is changed on the way",
          layer: "app",
          plain: "The eavesdropper changes 3 pm to 5 pm and passes it on. They cannot make a new signature, because they do not have Alice's private key.",
          exam: "The message is altered in transit. The original signature no longer matches the content.",
          deep: "They could sign it with a key of their own, but then the check with Alice's public key would fail.",
          moves: [
            { path: ["a", "eve"], label: "Meet at 3 pm", packet: pack(app("Message", { Text: "Meet at 3 pm", Signature: "9f2c.." })) },
            { path: ["eve", "b"], label: "Meet at 5 pm", then: true, packet: pack(app("Message", { Text: "Meet at 5 pm*", Signature: "9f2c.." })) },
          ],
        },
        {
          ...alter("It does not match. I cannot trust this."),
          title: "The check fails",
          plain: "Bob checks the signature against the words he received. They do not match, so he knows that something was changed.",
          exam: "The hash Bob calculates differs from the hash recovered from the signature. The message fails verification and is rejected.",
          deep: "The check says that something changed. It cannot say what, or who did it.",
          ask: {
            prompt: "The words changed but the signature did not. What does Bob find?",
            options: ["Everything looks normal", "The check fails", "He can read the original time"],
            answer: 1,
            why: "The signature was calculated from the original words. Change one letter and it no longer fits.",
          },
        },
      ],
    },
  ],
  remember: [
    "For secrecy: encrypt with the receiver's public key, decrypt with the receiver's private key.",
    "For proof of sender: sign with the sender's private key, verify with the sender's public key.",
    "The private key is never shared with anyone.",
  ],
};
