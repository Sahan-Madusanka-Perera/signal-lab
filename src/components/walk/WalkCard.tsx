import { Link } from "react-router-dom";
import clsx from "clsx";
import { CastArt } from "../../iso/scenes";
import { lessonById } from "../../lib/curriculum";
import type { WalkMeta } from "../../walks/types";
import { TickIcon } from "../icons";

export function WalkCard({ meta, seen, wide = false }: { meta: WalkMeta; seen: boolean; wide?: boolean }) {
  return (
    <Link
      to={`/watch/${meta.id}`}
      className={clsx(
        "group flex h-full flex-col overflow-hidden rounded-2xl bg-surface outline-offset-4 transition-shadow duration-200 hover:shadow-[0_0_0_2px_var(--ink)]",
        wide && "sm:flex-row",
      )}
    >
      <div className={clsx("grid place-items-center bg-stage px-4 py-3", wide ? "h-[190px] sm:h-[220px] sm:w-[46%]" : "h-[168px]")}>
        <CastArt cast={meta.cast} className="h-full w-full transition-transform duration-300 ease-[var(--ease-out-quart)] group-hover:scale-[1.04]" />
      </div>
      <div className={clsx("flex flex-1 flex-col px-4 pt-3.5 pb-4", wide && "sm:justify-center sm:px-7")}>
        <h3 className={clsx("leading-snug font-extrabold text-ink", wide ? "text-2xl" : "text-lg")}>{meta.title}</h3>
        <p className={clsx("mt-1 text-ink-2", wide ? "text-lg" : "text-sm")}>{meta.question}</p>
        <p className={clsx("flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-2", wide ? "mt-4" : "mt-auto pt-3")}>
          <span className="tnum">Lesson {lessonById(meta.lessonId)?.code}</span>
          {meta.scenarios.length > 1 && <span>{meta.scenarios.length} versions</span>}
          {meta.extra && <span>Beyond the syllabus</span>}
          {seen && (
            <span className="inline-flex items-center gap-1 font-bold text-ok">
              <TickIcon /> Watched
            </span>
          )}
        </p>
      </div>
    </Link>
  );
}
