import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import clsx from "clsx";
import { LessonArt } from "../iso/scenes";
import { LESSONS, UNITS, lessonById, lessonIndex, type LessonMeta } from "../lib/curriculum";
import { useDepth } from "../lib/depth";
import { overallProgress, useProgress } from "../lib/progress";
import { PLAIN, RECAP } from "../lib/study";
import { useDocumentTitle } from "../lib/title";
import { BackIcon, CrossIcon, MenuIcon, NextIcon, TickIcon } from "./icons";
import { Chevron, DepthSwitch } from "./ui";

const LessonContext = createContext<string>("");

/**
 * Shared chrome for a competency level: where you are in the course, what the
 * level is about, its sections, a recap, and the way to the next one.
 */
export function LessonPage({ meta, children }: { meta: LessonMeta; children: ReactNode }) {
  const { markVisited } = useProgress();
  useDocumentTitle(`${meta.code} ${meta.title}`);
  const active = useSectionSpy(meta.sections.map((s) => s.id));

  useEffect(() => markVisited(meta.id), [meta.id, markVisited]);

  const i = lessonIndex(meta.id);
  const prev = LESSONS[i - 1];
  const next = LESSONS[i + 1];

  return (
    <LessonContext value={meta.id}>
      <LessonBar meta={meta} active={active} />
      <div className="mx-auto flex w-full max-w-[1480px] px-4 lg:gap-8 lg:px-8 xl:gap-12">
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-[264px] shrink-0 self-start overflow-y-auto py-8 pr-2 lg:block">
          <Contents meta={meta} active={active} />
        </aside>

        <div className="min-w-0 flex-1 pb-20">
          <header className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-10 gap-y-6 pt-8 pb-10 md:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
            <div>
              <h1 className="text-3xl font-extrabold sm:text-4xl">
                <span className="tnum mr-3 inline-block rounded-xl border-2 border-ink bg-sun px-2.5 align-[0.08em] text-[0.62em] leading-[1.6] text-on-sun">{meta.code}</span>
                {meta.title}
              </h1>
              <p className="mt-4 max-w-[52ch] text-lg text-ink-2">{meta.tagline}</p>
              <DepthSwitch className="mt-5 lg:hidden" />
              <details className="group mt-5">
                <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-md text-sm font-bold text-ink [&::-webkit-details-marker]:hidden">
                  <Chevron />
                  What the syllabus asks for
                  <span className="font-normal text-ink-2">({meta.periods} periods)</span>
                </summary>
                <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-5 rounded-2xl bg-surface p-5 sm:grid-cols-2">
                  <Points title="You should be able to" items={meta.outcomes} />
                  <Points title="It covers" items={meta.contents} />
                </div>
              </details>
            </div>
            <LessonArt id={meta.id} className="hidden h-[210px] md:block" />
          </header>

          {/* minmax(0,1fr): an auto grid track floors at min-content, which lets a
              wide scrollable table inside a section push the whole page sideways. */}
          <div className="grid grid-cols-[minmax(0,1fr)] gap-20">{children}</div>

          <section aria-labelledby="recap" className="mt-16 rounded-2xl bg-sun-wash px-5 py-5 sm:px-7 sm:py-6">
            <h2 id="recap" className="text-xl font-extrabold">
              Remember from {meta.code}
            </h2>
            <ul className="mt-3 grid max-w-[74ch] list-disc gap-2 pl-5 text-ink marker:text-ink">
              {RECAP[meta.id]?.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </section>

          <nav aria-label="Next lesson" className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
            {prev ? (
              <Link to={`/lesson/${prev.id}`} className="inline-flex items-center gap-2 font-bold text-brand">
                <BackIcon /> {prev.code} {prev.title}
              </Link>
            ) : (
              <span />
            )}
            <Link
              to={next ? `/lesson/${next.id}` : "/watch"}
              className="ml-auto inline-flex min-h-12 items-center gap-2.5 rounded-xl border-2 border-ink bg-sun px-5 py-2 font-extrabold text-on-sun transition-colors hover:bg-sun-strong"
            >
              {next ? `Next: ${next.code} ${next.title}` : "That was the last one. Watch the protocols"} <NextIcon />
            </Link>
          </nav>
        </div>
      </div>
    </LessonContext>
  );
}

function Points({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="font-bold text-ink">{title}</p>
      <ul className="mt-1.5 grid list-disc gap-1.5 pl-4.5 text-sm text-ink-2 marker:text-brand">
        {items.map((o) => (
          <li key={o}>{o}</li>
        ))}
      </ul>
    </div>
  );
}

/** The whole course as a list, with the open lesson's sections unfolded in place. */
function Contents({ meta, active }: { meta: LessonMeta; active: string }) {
  const { progress, totalQuestions, lessonScore } = useProgress();
  const pct = Math.round(overallProgress(progress, totalQuestions) * 100);
  return (
    <nav aria-label="Lessons">
      {UNITS.map((u) => (
        <div key={u.title} className="mb-6">
          <p className="px-2.5 text-sm font-extrabold text-ink">{u.title}</p>
          <ul className="mt-1.5 grid gap-0.5">
            {u.ids.map((id) => {
              const l = lessonById(id)!;
              const here = id === meta.id;
              const { done, total } = lessonScore(id);
              return (
                <li key={id}>
                  <Link
                    to={`/lesson/${id}`}
                    aria-current={here ? "page" : undefined}
                    className={clsx(
                      "flex items-start gap-2.5 rounded-lg px-2.5 py-1.5 text-sm transition-colors",
                      here ? "bg-surface font-bold text-ink" : "text-ink-2 hover:bg-surface hover:text-ink",
                    )}
                  >
                    <span className="tnum w-8 shrink-0">{l.code}</span>
                    <span className="min-w-0 flex-1 leading-snug">{l.title}</span>
                    {total > 0 && done >= total && (
                      <span className="mt-0.5 text-ok">
                        <TickIcon />
                        <span className="sr-only">All questions answered</span>
                      </span>
                    )}
                  </Link>
                  {here && (
                    <ul className="mt-1 mb-2 ml-[2.6rem] grid border-l-2 border-line-strong">
                      {l.sections.map((s) => (
                        <li key={s.id}>
                          <a
                            href={`#${s.id}`}
                            aria-current={active === s.id ? "location" : undefined}
                            className={clsx(
                              "-ml-0.5 block border-l-2 py-1 pl-3 text-sm leading-snug transition-colors",
                              active === s.id ? "border-ink font-bold text-ink" : "border-transparent text-ink-2 hover:text-ink",
                            )}
                          >
                            {s.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <div className="px-2.5 text-sm text-ink-2">
        <p className="tnum">
          <strong className="text-ink">{pct}%</strong> of questions answered
        </p>
        <div className="mt-1.5 h-2.5 overflow-hidden rounded-full border-[1.5px] border-ink bg-surface">
          <div className="h-full bg-sun transition-[width] duration-300" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </nav>
  );
}

/** On small screens: which section you are in, and one tap to anywhere else. */
function LessonBar({ meta, active }: { meta: LessonMeta; active: string }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const label = meta.sections.find((s) => s.id === active)?.label ?? meta.title;

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={box} className="sticky top-14 z-[var(--z-sticky)] border-b border-line-strong bg-surface lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex h-12 w-full items-center gap-2.5 px-4 text-left text-sm text-ink"
      >
        {open ? <CrossIcon /> : <MenuIcon />}
        <span className="tnum font-bold">{meta.code}</span>
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <span className="tnum text-xs text-ink-2">
          {meta.sections.findIndex((s) => s.id === active) + 1} of {meta.sections.length}
        </span>
      </button>
      {open && (
        <div
          className="absolute inset-x-0 top-full h-[calc(100dvh-6.5rem)] overflow-y-auto border-t border-line bg-bg px-3 py-5"
          onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}
        >
          <Contents meta={meta} active={active} />
        </div>
      )}
    </div>
  );
}

/** A titled block within a lesson. */
export function Section({ id, title, lead, children }: { id: string; title: string; lead?: ReactNode; children: ReactNode }) {
  const lessonId = useContext(LessonContext);
  const { depth } = useDepth();
  const plain = PLAIN[lessonId]?.[id];
  return (
    <section id={id} className="min-w-0 scroll-mt-32 lg:scroll-mt-20">
      <h2 className="max-w-[28ch] text-2xl font-extrabold text-ink">{title}</h2>
      {plain && depth === "simple" && <p className="mt-3 max-w-[58ch] text-lg text-ink">{plain}</p>}
      {lead &&
        (plain && depth === "simple" ? (
          <details className="group mt-3 max-w-[72ch]">
            <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-md text-sm font-bold text-brand [&::-webkit-details-marker]:hidden">
              <Chevron />
              Read the full explanation
            </summary>
            <p className="mt-2 text-ink-2">{lead}</p>
          </details>
        ) : (
          <p className="mt-3 max-w-[72ch] text-ink-2">{lead}</p>
        ))}
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-5">{children}</div>
    </section>
  );
}

function useSectionSpy(ids: string[]) {
  const [active, setActive] = useState(ids[0] ?? "");
  const key = ids.join("|");

  useEffect(() => {
    // The lesson body arrives in its own chunk, so the sections may not exist yet.
    let io: IntersectionObserver | undefined;
    let frame = 0;
    const start = () => {
      const sections = key
        .split("|")
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => Boolean(el));
      if (!sections.length) {
        frame = requestAnimationFrame(start);
        return;
      }
      const inView = new Set<string>();
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) inView.add(e.target.id);
            else inView.delete(e.target.id);
          }
          const first = key.split("|").find((id) => inView.has(id));
          if (first) setActive(first);
        },
        { rootMargin: "-140px 0px -55% 0px", threshold: 0 },
      );
      sections.forEach((s) => io!.observe(s));
    };
    start();
    return () => {
      cancelAnimationFrame(frame);
      io?.disconnect();
    };
  }, [key]);

  return active;
}
