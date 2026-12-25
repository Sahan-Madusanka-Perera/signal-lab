/**
 * Independent checks of the computed content against hand-worked values.
 *
 * The site's premise is that every number on screen is computed rather than
 * typed in, which only helps if the computation is right. These checks work
 * the same problems by hand (subnet boundaries, RSA round-trips, the ALOHA
 * throughput peaks at 1/(2e) and 1/e) and compare.
 *
 *   npm run verify
 */
import { subnetOf, ipToInt, intToIp, prefixToMask, maskToPrefix, classOf, isPrivate,
         prefixForHosts, splitBlock, macThroughput, transferTime, formatDuration } from "../src/lib/network.ts";
import { modPow, makeKeyPair, DEMO_KEYS, shiftCipher, firewallDecide,
         FIREWALL_RULES, TRAFFIC_SAMPLES } from "../src/lib/security.ts";
import { wavelength, frequencyFrom, period, MEDIA_SPEED, C } from "../src/lib/signal.ts";
import { GLOSSARY, searchGlossary } from "../src/lib/glossary.ts";
import { GLOSSARY_SI } from "../src/lib/glossarySi.ts";
import { LESSONS, UNITS } from "../src/lib/curriculum.ts";
import { PLAIN, RECAP } from "../src/lib/study.ts";
import { LOADERS, WALKS } from "../src/walks/index.ts";

let fail = 0, pass = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  if (JSON.stringify(got) === JSON.stringify(want)) {
    pass++;
  } else {
    fail++;
    console.log(`FAIL ${name}\n  got  ${JSON.stringify(got)}\n  want ${JSON.stringify(want)}`);
  }
};
const near = (name: string, got: number, want: number, tol = 1e-6) => {
  if (Math.abs(got - want) <= tol * Math.max(1, Math.abs(want))) {
    pass++;
  } else {
    fail++;
    console.log(`FAIL ${name}: got ${got} want ${want}`);
  }
};

/* ---- IPv4 / subnetting (hand-worked) ---- */
const a = ipToInt("192.168.1.130")!;
const s = subnetOf(a, 26);
eq("192.168.1.130/26 network", intToIp(s.network), "192.168.1.128");
eq("192.168.1.130/26 broadcast", intToIp(s.broadcast), "192.168.1.191");
eq("192.168.1.130/26 first host", intToIp(s.firstHost), "192.168.1.129");
eq("192.168.1.130/26 last host", intToIp(s.lastHost), "192.168.1.190");
eq("192.168.1.130/26 usable hosts", s.usableHosts, 62);
eq("192.168.1.130/26 total addresses", s.totalAddresses, 64);
eq("/31 has no usable hosts", subnetOf(a, 31).usableHosts, 0);
eq("/32 firstHost is null", subnetOf(a, 32).firstHost, null);
eq("/24 mask", intToIp(prefixToMask(24)), "255.255.255.0");
eq("/26 mask", intToIp(prefixToMask(26)), "255.255.255.192");
eq("/30 mask", intToIp(prefixToMask(30)), "255.255.255.252");
eq("mask->prefix 255.255.240.0", maskToPrefix(ipToInt("255.255.240.0")!), 20);
eq("mask->prefix invalid 255.0.255.0", maskToPrefix(ipToInt("255.0.255.0")!), null);
eq("class of 10.0.0.1", classOf(ipToInt("10.0.0.1")!), "A");
eq("class of 128.0.0.1", classOf(ipToInt("128.0.0.1")!), "B");
eq("class of 192.0.0.1", classOf(ipToInt("192.0.0.1")!), "C");
eq("class of 224.0.0.1", classOf(ipToInt("224.0.0.1")!), "D");
eq("class of 240.0.0.1", classOf(ipToInt("240.0.0.1")!), "E");
eq("class of 127.0.0.1 (loopback)", classOf(ipToInt("127.0.0.1")!), null);
eq("private 192.168.0.5", isPrivate(ipToInt("192.168.0.5")!), true);
eq("private 172.16.0.1", isPrivate(ipToInt("172.16.0.1")!), true);
eq("private 172.32.0.1", isPrivate(ipToInt("172.32.0.1")!), false);
eq("private 8.8.8.8", isPrivate(ipToInt("8.8.8.8")!), false);
// hosts -> prefix: 50 hosts needs 6 host bits (62 usable) => /26
eq("prefixForHosts(50)", prefixForHosts(50), 26);
eq("prefixForHosts(2)", prefixForHosts(2), 30);
eq("prefixForHosts(254)", prefixForHosts(254), 24);
eq("prefixForHosts(255)", prefixForHosts(255), 23);
const sp = splitBlock(ipToInt("192.168.1.0")!, 24, 4);
eq("split /24 into 4 -> prefix", sp.prefix ?? (sp as any).newPrefix, 26);

/* ---- v = f x lambda ---- */
near("wavelength 2.4GHz free space", wavelength(C, 2.4e9), 0.1249135, 1e-4);
near("frequency from 200m in copper", frequencyFrom(MEDIA_SPEED.copper, 200), MEDIA_SPEED.copper / 200);
near("period of 1kHz", period(1000), 0.001);

/* ---- RSA (p=5,q=11,e=3) : n=55, phi=40, d=27 ---- */
eq("DEMO_KEYS n", DEMO_KEYS.n, 55);
eq("DEMO_KEYS e", DEMO_KEYS.e, 3);
eq("DEMO_KEYS d", DEMO_KEYS.d, 27);
near("modPow 2^10 mod 1000", modPow(2, 10, 1000), 24);
// round-trip every letter value that fits under n
let rt = true;
for (let m = 1; m < 55; m++) { if (modPow(modPow(m, 3, 55), 27, 55) !== m) rt = false; }
eq("RSA round-trips every m < n", rt, true);
eq("makeKeyPair(5,11,4) rejected (gcd!=1)", makeKeyPair(5, 11, 4), null);

/* ---- Caesar ---- */
eq("shift HELLO by 3", shiftCipher("HELLO", 3), "KHOOR");
eq("shift back", shiftCipher(shiftCipher("HELLO", 3), -3), "HELLO");
eq("wraps Z", shiftCipher("Z", 1), "A");

/* ---- ALOHA throughput: pure = G e^-2G, slotted = G e^-G ---- */
near("pure ALOHA peak at G=0.5", macThroughput("aloha", 0.5), 0.5 * Math.exp(-1), 1e-9);
near("slotted ALOHA peak at G=1", macThroughput("slotted", 1), Math.exp(-1), 1e-9);
near("pure ALOHA max = 1/(2e) = 0.184", macThroughput("aloha", 0.5), 0.18394, 1e-3);
near("slotted ALOHA max = 1/e = 0.368", macThroughput("slotted", 1), 0.36788, 1e-3);

/* ---- transfer time ---- */
near("1 GB over 10 Mbit/s", transferTime(1e9, 10e6), 800);
eq("formatDuration(90)", typeof formatDuration(90), "string");

/* ---- firewall first-match ---- */
for (const t of TRAFFIC_SAMPLES) {
  const v = firewallDecide(FIREWALL_RULES, t);
  if (!v || typeof v !== "object") { fail++; console.log("FAIL firewall verdict shape", t); }
  else pass++;
}

/* ---- every glossary entry points at a section that exists ---- */
const anchors = new Map(LESSONS.map((l) => [l.id, new Set(l.sections.map((x) => x.id))]));
for (const g of GLOSSARY) {
  const secs = anchors.get(g.lessonId);
  if (!secs?.has(g.sectionId)) { fail++; console.log(`FAIL glossary "${g.term}" -> ${g.lessonId}#${g.sectionId}`); }
  else pass++;
}
const names = GLOSSARY.map((g) => g.term.toLowerCase());
eq("glossary has no duplicate terms", names.filter((t, i) => names.indexOf(t) !== i), []);

/* ---- every term has Sinhala, and the Sinhala is well formed ---- */
const okSi = (name: string, cond: boolean) => (cond ? pass++ : (fail++, console.log(`FAIL ${name}`)));
eq("every term has a Sinhala entry, and no entry is left over", Object.keys(GLOSSARY_SI).sort(), GLOSSARY.map((g) => g.term).sort());
for (const [term, si] of Object.entries(GLOSSARY_SI)) {
  const text = `${si.name ?? ""} ${si.meaning}`;
  okSi(`Sinhala for "${term}" is written in Sinhala`, /[\u0d85-\u0dc6]/.test(si.meaning));
  // A vowel sign needs a letter before it, and two in a row is a typing slip.
  okSi(`Sinhala for "${term}" has no stray vowel signs`, !/(^|[^\u0d80-\u0dff\u200d])[\u0dca-\u0ddf]|[\u0dcf-\u0ddf]{2}|\u0dca[\u0dca-\u0ddf]/.test(text));
  // Text copied from the book's old fonts arrives as accented Latin letters.
  okSi(`Sinhala for "${term}" has no old-font letters`, !/[\u00a1-\u00ff]/.test(text));
  if (si.name) okSi(`search finds "${term}" by its Sinhala name`, searchGlossary(si.name.replace(/\u200d/g, "")).some((g) => g.term === term));
}

/* ---- every section has a plain-language line, every lesson a recap and a unit ---- */
const ok = (name: string, cond: boolean) => (cond ? pass++ : (fail++, console.log(`FAIL ${name}`)));
for (const l of LESSONS) {
  ok(`recap for ${l.id}`, (RECAP[l.id]?.length ?? 0) >= 3);
  for (const x of l.sections) if (x.id !== "check") ok(`plain words for ${l.id}#${x.id}`, Boolean(PLAIN[l.id]?.[x.id]));
  for (const k of Object.keys(PLAIN[l.id] ?? {})) ok(`plain words ${l.id}#${k} belong to a real section`, anchors.get(l.id)!.has(k));
}
eq("every lesson is in exactly one unit, in order", UNITS.flatMap((u) => u.ids), LESSONS.map((l) => l.id));

/* ---- walkthroughs: the script matches the picture it is drawn on ---- */
eq("every walkthrough has a loader", Object.keys(LOADERS).sort(), WALKS.map((w) => w.id).sort());
for (const meta of WALKS) {
  const { walk } = await LOADERS[meta.id]();
  ok(`${meta.id} points at a real section`, Boolean(anchors.get(meta.lessonId)?.has(meta.sectionId)));
  eq(`${meta.id} id`, walk.id, meta.id);
  eq(`${meta.id} scenario labels`, walk.scenarios.map((x) => x.label), meta.scenarios);
  for (const sc of walk.scenarios) {
    const nodes = new Set((sc.nodes ?? walk.nodes).map((n) => n.id));
    const links = sc.links ?? walk.links;
    const joined = (a: string, b: string) => links.some((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
    for (const l of links) ok(`${meta.id}/${sc.id} link ${l.id} joins real devices`, nodes.has(l.a) && nodes.has(l.b));
    sc.steps.forEach((st, i) => {
      const at = `${meta.id}/${sc.id} step ${i + 1}`;
      ok(`${at} has both wordings`, st.plain.length > 20 && st.exam.length > 20);
      ok(`${at} has no em dash`, !JSON.stringify(st).includes("\u2014"));
      for (const n of [...(st.focus ?? []), ...Object.keys(st.set ?? {}), ...(st.say ? [st.say.at] : [])]) ok(`${at} names a real device: ${n}`, nodes.has(n));
      for (const d of st.down ?? []) ok(`${at} cuts a real link: ${d}`, links.some((l) => l.id === d));
      for (const m of st.moves ?? []) {
        ok(`${at} path has two ends`, m.path.length > 1);
        m.path.slice(1).forEach((n, k) => ok(`${at} has a cable ${m.path[k]} to ${n}`, joined(m.path[k], n)));
        for (const l of m.packet?.layers ?? []) ok(`${at} headers are filled in`, l.fields.every(([, v]) => v !== ""));
      }
      for (const r of st.table?.rows ?? []) eq(`${at} table row width`, r.length, st.table!.cols.length);
      if (st.ask) {
        ok(`${at} answer is one of the options`, st.ask.answer >= 0 && st.ask.answer < st.ask.options.length);
        eq(`${at} options are distinct`, new Set(st.ask.options).size, st.ask.options.length);
      }
    });
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
