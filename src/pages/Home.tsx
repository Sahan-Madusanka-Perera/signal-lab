import { Link } from "react-router-dom";
import clsx from "clsx";
import { Player } from "../components/walk/Player";
import { useWalk } from "../components/walk/Walkthrough";
import { WalkCard } from "../components/walk/WalkCard";
import { NextIcon, TickIcon } from "../components/icons";
import { LessonArt } from "../iso/scenes";
import { LESSONS, UNITS, lessonById } from "../lib/curriculum";
import { DEPTHS, useDepth, type Depth } from "../lib/depth";
import { overallProgress, useProgress } from "../lib/progress";
import { useDocumentTitle } from "../lib/title";
import { WALKS, walkMeta } from "../walks";

const primary =
  "inline-flex min-h-12 items-center gap-2.5 rounded-xl border-2 border-ink bg-sun px-5 py-2 font-extrabold text-on-sun transition-colors hover:bg-sun-strong";

export function Home() {
  useDocumentTitle(null);
  const { progress, totalQuestions, reset } = useProgress();
  const pct = Math.round(overallProgress(progress, totalQuestions) * 100);
  const started = progress.visited.length > 0;
  const lastSeen = lessonById(progress.visited[progress.visited.length - 1] ?? "");
  const goTo = lastSeen ?? LESSONS[0];
  const { walk } = useWalk("web-page");

  return (
    <div className="mx-auto w-full max-w-[1480px] px-4 pb-24 lg:px-8">
      <section className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-12 gap-y-8 pt-8 sm:pt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <h1 className="max-w-[13ch] text-[clamp(2.4rem,5.2vw,4.25rem)] leading-[1.02] font-extrabold tracking-[-0.025em] text-ink">
            See how the Internet works, step by step.
          </h1>
          <p className="mt-5 max-w-[46ch] text-lg text-ink-2">
            All of A/L ICT Competency 6, drawn as things you can play, pause and break. Start with no knowledge at all, or go as deep as you like.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link to={`/lesson/${goTo.id}`} className={primary}>
              {started ? `Continue ${goTo.code} ${goTo.title}` : "Start from the beginning"} <NextIcon />
            </Link>
            <Link to="/watch" className="font-bold text-brand underline underline-offset-4">
              Watch the protocols
            </Link>
          </div>
        </div>
        {walk ? <Player walk={walk} meta={walkMeta("web-page")!} variant="hero" auto /> : <div className="min-h-[560px] rounded-2xl border-2 border-ink bg-stage" />}
      </section>

      <DepthPicker />

      <section className="mt-20" aria-labelledby="course">
        <h2 id="course" className="text-3xl font-extrabold">
          The course
        </h2>
        <p className="mt-2 max-w-[60ch] text-lg text-ink-2">Twelve lessons in four parts. Each part builds on the one before it, but you can open any of them.</p>
        {UNITS.map((u) => (
          <div key={u.title} className="mt-10">
            <h3 className="text-xl font-extrabold">{u.title}</h3>
            <p className="mt-0.5 text-ink-2">{u.lead}</p>
            <ul className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,270px),1fr))] gap-4">
              {u.ids.map((id) => (
                <li key={id}>
                  <LessonCard id={id} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="mt-20" aria-labelledby="break">
        <h2 id="break" className="text-3xl font-extrabold">
          Now break something
        </h2>
        <p className="mt-2 max-w-[62ch] text-lg text-ink-2">
          You understand a protocol when you know what it does when something goes wrong. {WALKS.filter((w) => w.scenarios.length > 1).length} of the {WALKS.length} walkthroughs have more than one version, so you can choose what happens.
        </p>
        <ul className="mt-6 grid gap-x-10 gap-y-1 sm:grid-cols-2">
          {BREAKS.map((b) => (
            <li key={b.to} className="border-b border-line-strong">
              <Link to={b.to} className="group flex items-center justify-between gap-4 py-3.5 text-lg font-bold text-ink">
                <span className="decoration-2 underline-offset-4 group-hover:underline">{b.text}</span>
                <NextIcon />
              </Link>
            </li>
          ))}
        </ul>
        <ul className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-4">
          {["dhcp", "nat", "encrypt"].map((id) => (
            <li key={id}>
              <WalkCard meta={walkMeta(id)!} seen={progress.watched.includes(id)} />
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-20 grid gap-x-12 gap-y-6 border-t-2 border-ink pt-8 md:grid-cols-2">
        <div>
          <h2 className="text-xl font-extrabold">It follows the syllabus</h2>
          <p className="mt-2 max-w-[56ch] text-ink-2">
            Every lesson lists its learning outcomes in the syllabus&rsquo;s own words, so you can check what you have covered. Anything that goes further is marked &ldquo;Beyond the syllabus&rdquo;.
          </p>
        </div>
        <div>
          <h2 className="text-xl font-extrabold">Your progress stays with you</h2>
          <p className="mt-2 max-w-[56ch] text-ink-2">
            There is no account. Your answers are saved in this browser only.
            {started && ` So far you have answered ${pct}% of the questions.`}
          </p>
          {started && (
            <button
              type="button"
              onClick={() => window.confirm("Clear every answer and finished walkthrough saved in this browser?") && reset()}
              className="mt-2 rounded font-bold text-brand underline underline-offset-4"
            >
              Clear my progress
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

const BREAKS = [
  { text: "Lose part of a file on the way", to: "/watch/tcp?version=lost" },
  { text: "Cut a cable between two routers", to: "/watch/routing?version=cut" },
  { text: "Let two computers talk at once", to: "/watch/csma-cd?version=crash" },
  { text: "Change someone's signed message", to: "/watch/encrypt?version=tamper" },
];

/** The same idea at three depths, so the choice is shown rather than described. */
const SAMPLE: Record<Depth, string> = {
  simple: "Your whole house shares one address. The router remembers who asked for what, so each reply goes to the right phone or laptop.",
  exam: "NAT replaces the private source IP address and port with the router's public IP address and an unused port, and records the mapping.",
  deep: "Changing the port as well as the address is called PAT. The router must also recalculate the IP and TCP checksums, because both depend on those fields.",
};

function DepthPicker() {
  const { depth, setDepth } = useDepth();
  return (
    <section className="mt-20 rounded-2xl bg-surface px-5 py-7 sm:px-8 sm:py-9" aria-labelledby="depth">
      <h2 id="depth" className="text-2xl font-extrabold">
        How should we explain things?
      </h2>
      <p className="mt-1.5 max-w-[64ch] text-ink-2">Here is one idea, address translation, at each level. Your choice applies to the whole site, and you can change it on any page.</p>
      <div role="radiogroup" aria-label="Explanation level" className="mt-5 grid gap-3 md:grid-cols-3">
        {DEPTHS.map((d) => {
          const on = depth === d.value;
          return (
            <button
              key={d.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setDepth(d.value)}
              className={clsx(
                "flex flex-col rounded-xl border-2 px-4 py-4 text-left transition-colors sm:px-5",
                on ? "border-ink bg-sun-wash" : "border-line-strong hover:border-ink",
              )}
            >
              <span className="flex items-center gap-2.5 text-lg font-extrabold text-ink">
                <span aria-hidden className={clsx("grid h-6 w-6 place-items-center rounded-full border-2", on ? "border-ink bg-sun text-on-sun" : "border-line-strong")}>
                  {on && <TickIcon />}
                </span>
                {d.label}
              </span>
              <span className="mt-0.5 text-sm text-ink-2">{d.what}</span>
              <span className="mt-3 text-base text-ink">{SAMPLE[d.value]}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function LessonCard({ id }: { id: string }) {
  const { progress, lessonScore } = useProgress();
  const l = lessonById(id)!;
  const { done, total } = lessonScore(id);
  const complete = total > 0 && done >= total;
  return (
    <Link
      to={`/lesson/${id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-surface outline-offset-4 transition-shadow duration-200 hover:shadow-[0_0_0_2px_var(--ink)]"
    >
      <LessonArt id={id} className="h-[164px] bg-stage px-3 py-3 [&>svg]:transition-transform [&>svg]:duration-300 [&>svg]:ease-[var(--ease-out-quart)] group-hover:[&>svg]:scale-[1.04]" />
      <div className="flex flex-1 flex-col px-4 pt-3.5 pb-4">
        <h4 className="text-lg leading-snug font-extrabold text-ink">
          <span className="tnum mr-1.5">{l.code}</span>
          {l.title}
        </h4>
        <p className="mt-1 text-sm text-ink-2">{l.tagline}</p>
        {(progress.visited.includes(id) || done > 0) && (
          <p className={clsx("tnum mt-auto flex items-center gap-1.5 pt-3 text-xs", complete ? "font-bold text-ok" : "text-ink-2")}>
            {complete && <TickIcon />}
            {complete ? "All questions answered" : `${done} of ${total} questions answered`}
          </p>
        )}
      </div>
    </Link>
  );
}
