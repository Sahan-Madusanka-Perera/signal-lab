import { useEffect, useMemo, useState, type ReactNode } from "react";
import clsx from "clsx";
import { useProgress } from "../lib/progress";
import { CrossIcon, TickIcon } from "./icons";
import { Badge, Button } from "./ui";

export type Question = {
  id: string;
  prompt: ReactNode;
  options: { label: ReactNode; correct?: boolean }[];
  /** Shown after the student answers, right or wrong. */
  explain: ReactNode;
};

/**
 * A checkpoint, not a test. A wrong pick is crossed out and the question stays
 * open, so the student can think again. The answer appears only when they find
 * it or ask for it, and the reasoning always comes with it.
 */
export function Quiz({
  lessonId,
  questions,
  title = "Check yourself",
}: {
  lessonId: string;
  questions: Question[];
  title?: string;
}) {
  const { markQuiz, registerQuestionCount, progress } = useProgress();
  const [tried, setTried] = useState<Record<string, number[]>>({});
  const [shown, setShown] = useState<Record<string, true>>({});

  useEffect(() => {
    registerQuestionCount(lessonId, questions.length);
  }, [lessonId, questions.length, registerQuestionCount]);

  const solved = useMemo(() => new Set(progress.quizzes[lessonId] ?? []), [progress, lessonId]);

  return (
    <div className="rounded-2xl bg-surface">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 pt-4 pb-1 sm:px-6">
        <h3 className="sr-only">{title}</h3>
        <p className="text-sm text-ink-2">A wrong guess costs nothing. Try again as often as you like.</p>
        <Badge tone={solved.size >= questions.length ? "ok" : "neutral"}>
          {solved.size} of {questions.length} correct
        </Badge>
      </header>

      <ol className="divide-y divide-[var(--line)]">
        {questions.map((q, qi) => {
          const wrong = tried[q.id] ?? [];
          const isSolved = solved.has(q.id);
          const open = !isSolved && !shown[q.id];

          return (
            <li key={q.id} className="px-4 py-6 sm:px-6">
              <div className="flex items-start gap-3">
                <span
                  className={clsx(
                    "tnum grid h-8 min-w-8 shrink-0 place-items-center rounded-lg border-2 font-extrabold",
                    isSolved ? "border-ok bg-ok-wash text-ok" : "border-ink bg-surface text-ink",
                  )}
                >
                  {isSolved ? <TickIcon /> : qi + 1}
                </span>
                <p className="max-w-[64ch] min-w-0 pt-0.5 font-bold break-words text-ink">{q.prompt}</p>
              </div>

              <div className="mt-3.5 grid gap-2 sm:ml-11">
                {q.options.map((o, oi) => {
                  const right = !open && o.correct;
                  const crossed = wrong.includes(oi);
                  return (
                    <button
                      key={oi}
                      type="button"
                      disabled={!open || crossed}
                      onClick={() => (o.correct ? markQuiz(lessonId, q.id) : setTried((t) => ({ ...t, [q.id]: [...(t[q.id] ?? []), oi] })))}
                      className={clsx(
                        "flex min-h-11 items-center gap-3 rounded-lg border-[1.5px] px-3.5 py-2 text-left text-sm transition-colors duration-150",
                        right
                          ? "border-ok bg-ok-wash font-bold text-ink"
                          : crossed
                            ? "border-bad bg-bad-wash text-ink"
                            : "border-line-strong bg-surface text-ink enabled:hover:border-ink enabled:hover:bg-surface-2",
                      )}
                    >
                      <span
                        aria-hidden
                        className={clsx(
                          "grid h-6 w-6 shrink-0 place-items-center rounded-md text-xs font-bold",
                          right ? "bg-ok text-surface" : crossed ? "bg-bad text-surface" : "bg-surface-3 text-ink",
                        )}
                      >
                        {right ? <TickIcon /> : crossed ? <CrossIcon /> : String.fromCharCode(65 + oi)}
                      </span>
                      <span className="min-w-0">{o.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="sm:ml-11" aria-live="polite">
                {open && wrong.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink">
                    <p>
                      <strong className="text-bad">Not that one.</strong> Have another go.
                    </p>
                    <Button size="sm" onClick={() => setShown((s) => ({ ...s, [q.id]: true }))}>
                      Show me the answer
                    </Button>
                  </div>
                )}
                {!open && (
                  <div className="mt-3 max-w-[72ch] text-sm text-ink-2">
                    <strong className={isSolved ? "text-ok" : "text-ink"}>{isSolved ? "Correct. " : "The answer is marked above. "}</strong>
                    {q.explain}
                    {!isSolved && (
                      <div className="mt-2">
                        <Button
                          size="sm"
                          onClick={() => {
                            setShown(({ [q.id]: _gone, ...rest }) => rest);
                            setTried((t) => ({ ...t, [q.id]: [] }));
                          }}
                        >
                          Cover it and answer again
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
