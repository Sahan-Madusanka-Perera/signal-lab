import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { SearchIcon } from "../components/icons";
import { Button, Segmented } from "../components/ui";
import { LESSONS, lessonById } from "../lib/curriculum";
import { GLOSSARY, searchGlossary } from "../lib/glossary";
import { GLOSSARY_SI } from "../lib/glossarySi";
import { useDocumentTitle } from "../lib/title";

type Lang = "en" | "si";
const LANG_KEY = "signallab.glossary-lang";

/** The last choice, or Sinhala straight away for a browser that is set to it. */
function loadLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "en" || saved === "si") return saved;
  } catch {
    // Storage can be blocked. The switch still works for this visit.
  }
  return navigator.languages?.some((l) => l.toLowerCase().startsWith("si")) ? "si" : "en";
}

/**
 * The hundred or so definitions the exam asks for. Reading a list of them
 * teaches very little, so the page can also cover the meanings up and let the
 * student say each one before looking.
 *
 * Sinhala is added under the English and never replaces it: the English terms
 * are the ones a student meets in every lesson and most textbooks.
 */
export function Glossary() {
  useDocumentTitle("Glossary");
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("all");
  const [mode, setMode] = useState<"read" | "test">("read");
  const [lang, setLang] = useState<Lang>(loadLang);
  const [shown, setShown] = useState<Record<string, true>>({});

  const list = useMemo(
    () => (q.trim() ? searchGlossary(q.trim().toLowerCase()) : GLOSSARY).filter((e) => level === "all" || e.lessonId === level),
    [q, level],
  );
  const groups = LESSONS.map((l) => ({ l, terms: list.filter((e) => e.lessonId === l.id) })).filter((g) => g.terms.length);

  return (
    <div className="mx-auto w-full max-w-[1000px] px-4 pt-10 pb-20 sm:pt-14 lg:px-8">
      <h1 className="text-4xl font-extrabold">Glossary</h1>
      <p className="mt-3 max-w-[58ch] text-lg text-ink-2">
        {GLOSSARY.length} terms, each in one sentence you could write in the exam. Switch to Test me to cover the meanings and check yourself.
      </p>
      <p lang="si" className="mt-2 max-w-[58ch] text-ink-2">
        සෑම වචනයකම සිංහල තේරුමද බලන්න පුළුවන්.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="flex h-11 min-w-0 flex-1 basis-[240px] items-center gap-2.5 rounded-lg border-[1.5px] border-line-strong bg-surface px-3 text-ink-2 focus-within:border-ink">
          <SearchIcon />
          <span className="sr-only">Find a term</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Find a term"
            className="h-full min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-3"
          />
        </label>
        <label className="contents">
          <span className="sr-only">Lesson</span>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="h-11 max-w-full rounded-lg border-[1.5px] border-line-strong bg-surface px-3 text-sm text-ink"
          >
            <option value="all">All lessons</option>
            {LESSONS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.code} {l.title}
              </option>
            ))}
          </select>
        </label>
        <Segmented
          label="Language of the meanings"
          value={lang}
          onChange={(l) => {
            setLang(l);
            try {
              localStorage.setItem(LANG_KEY, l);
            } catch {
              // Not being able to remember the choice must not stop it working now.
            }
          }}
          options={[
            { value: "en", label: "English" },
            { value: "si", label: <span lang="si">+ සිංහල</span>, title: "English and Sinhala" },
          ]}
        />
        <Segmented
          label="Mode"
          value={mode}
          onChange={(m) => {
            setMode(m);
            setShown({});
          }}
          options={[
            { value: "read", label: "Read" },
            { value: "test", label: "Test me" },
          ]}
        />
      </div>

      {!groups.length && (
        <div className="mt-8 rounded-2xl bg-surface p-6">
          <p className="font-bold text-ink">No term matches that.</p>
          <p className="mt-1 text-sm text-ink-2">Try a shorter word, or look in every lesson.</p>
          <Button
            className="mt-3"
            onClick={() => {
              setQ("");
              setLevel("all");
            }}
          >
            Show every term
          </Button>
        </div>
      )}

      {groups.map(({ l, terms }) => (
        <section key={l.id} className="mt-9">
          <h2 className="text-xl font-extrabold">
            <span className="tnum">{l.code}</span> {l.title}
          </h2>
          <dl className="mt-3 overflow-hidden rounded-2xl bg-surface">
            {terms.map((e) => {
              const hidden = mode === "test" && !shown[e.term];
              const section = lessonById(e.lessonId)?.sections.find((s) => s.id === e.sectionId);
              const si = lang === "si" ? GLOSSARY_SI[e.term] : undefined;
              return (
                <div key={e.term} className="grid gap-x-6 gap-y-1 border-b border-line px-4 py-3.5 last:border-b-0 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] sm:px-5">
                  <dt className="font-bold text-ink">
                    {e.term}
                    {si?.name && (
                      <span lang="si" className="mt-0.5 block font-semibold text-ink-2">
                        {si.name}
                      </span>
                    )}
                  </dt>
                  <dd className="min-w-0 text-ink-2">
                    {hidden ? (
                      <Button size="sm" onClick={() => setShown((s) => ({ ...s, [e.term]: true }))} aria-label={`Show the meaning of ${e.term}`}>
                        Say it, then check
                      </Button>
                    ) : (
                      <>
                        {e.definition}
                        {si && (
                          <span lang="si" className="mt-1.5 block text-ink">
                            {si.meaning}
                          </span>
                        )}{" "}
                        <Link to={`/lesson/${e.lessonId}#${e.sectionId}`} className="text-sm whitespace-nowrap text-brand underline underline-offset-3">
                          {section?.label ?? "Lesson"}
                        </Link>
                      </>
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
      ))}
    </div>
  );
}
