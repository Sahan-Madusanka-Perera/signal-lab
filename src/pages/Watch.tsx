import { Link, Navigate, useParams } from "react-router-dom";
import { Player } from "../components/walk/Player";
import { Placeholder, useWalk } from "../components/walk/Walkthrough";
import { WalkCard } from "../components/walk/WalkCard";
import { BackIcon, NextIcon } from "../components/icons";
import { Extra } from "../components/ui";
import { LESSONS, lessonById } from "../lib/curriculum";
import { useProgress } from "../lib/progress";
import { useDocumentTitle } from "../lib/title";
import { WALKS, walkMeta } from "../walks";

const GROUPS: { title: string; lead: string; ids: string[] }[] = [
  { title: "Start here", lead: "One everyday action that uses almost everything else on this page.", ids: ["web-page"] },
  { title: "On one cable", lead: "Getting bits across safely, and taking turns.", ids: ["parity", "modem", "csma-cd"] },
  { title: "Inside one network", lead: "How devices in the same building find each other.", ids: ["switch", "arp", "dhcp"] },
  { title: "Across the Internet", lead: "Finding the way, and making sure things arrive.", ids: ["routing", "nat", "tcp", "udp", "layers"] },
  { title: "Using it, safely", lead: "Names, go-betweens, secrets and guards.", ids: ["dns", "proxy", "encrypt", "firewall"] },
];

export function Watch() {
  useDocumentTitle("Watch it happen");
  const { progress } = useProgress();
  const seen = WALKS.filter((w) => progress.watched.includes(w.id)).length;

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pt-10 pb-20 sm:pt-14 lg:px-8">
      <h1 className="text-4xl font-extrabold">Watch it happen</h1>
      <p className="mt-3 max-w-[60ch] text-lg text-ink-2">
        Every protocol, one step at a time. You press Next, so it only goes as fast as you do. Then change something and see what breaks.
      </p>
      {seen > 0 && (
        <p className="tnum mt-3 text-sm text-ink-2">
          You have finished {seen} of {WALKS.length}.
        </p>
      )}
      {GROUPS.map((g) => (
        <section key={g.title} className="mt-12">
          <h2 className="text-2xl font-extrabold">{g.title}</h2>
          <p className="mt-1 text-ink-2">{g.lead}</p>
          <ul className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4">
            {g.ids.map((id) => (
              <li key={id} className={g.ids.length === 1 ? "col-span-full" : undefined}>
                <WalkCard meta={walkMeta(id)!} seen={progress.watched.includes(id)} wide={g.ids.length === 1} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function WatchOne() {
  const { id = "" } = useParams();
  const meta = walkMeta(id);
  const { walk, failed, retry } = useWalk(meta ? id : "web-page", Boolean(meta));
  useDocumentTitle(meta?.title ?? null);
  if (!meta) return <Navigate to="/watch" replace />;

  const i = WALKS.indexOf(meta);
  const prev = WALKS[i - 1];
  const next = WALKS[i + 1];
  const lesson = lessonById(meta.lessonId) ?? LESSONS[0];

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 pt-6 pb-16 lg:px-8">
      <Link to="/watch" className="inline-flex items-center gap-1 text-sm font-bold text-brand">
        <BackIcon /> All walkthroughs
      </Link>
      <div className="mt-2 mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <h1 className="flex flex-wrap items-center gap-x-4 gap-y-1 text-3xl font-extrabold">
            {meta.title}
            {meta.extra && <Extra />}
          </h1>
          <p className="mt-1 text-lg text-ink-2">{meta.question}</p>
        </div>
        <Link to={`/lesson/${lesson.id}#${meta.sectionId}`} className="text-sm font-bold text-brand underline underline-offset-3">
          Read the lesson: {lesson.code} {lesson.title}
        </Link>
      </div>

      {walk ? <Player key={id} walk={walk} meta={meta} pageKeys /> : <Placeholder failed={failed} retry={retry} />}
      <p className="mt-2 hidden text-xs text-ink-2 md:block">On a keyboard, the left and right arrow keys move between steps.</p>

      <nav aria-label="Other walkthroughs" className="mt-10 flex flex-wrap justify-between gap-4 border-t border-line-strong pt-5">
        {prev ? (
          <Link to={`/watch/${prev.id}`} className="inline-flex items-center gap-2 font-bold text-brand">
            <BackIcon /> {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={`/watch/${next.id}`} className="ml-auto inline-flex items-center gap-2 font-bold text-brand">
            {next.title} <NextIcon />
          </Link>
        )}
      </nav>
    </div>
  );
}
