import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

/**
 * How much explanation the reader wants, across the whole site.
 *
 *   simple  everyday language first, extension material folded away
 *   exam    the wording the paper expects
 *   deep    everything, including what goes past the syllabus
 *
 * One choice, made once, because a beginner should not have to find the same
 * switch again on every page.
 */
export type Depth = "simple" | "exam" | "deep";

export const DEPTHS: { value: Depth; label: string; what: string }[] = [
  { value: "simple", label: "Simple", what: "Everyday words. Start here if this is new to you." },
  { value: "exam", label: "Exam", what: "The terms and wording the paper expects." },
  { value: "deep", label: "Deep", what: "Everything, including detail beyond the syllabus." },
];

const KEY = "signallab.depth";
const DepthContext = createContext<{ depth: Depth; setDepth: (d: Depth) => void } | null>(null);

function load(): Depth {
  try {
    const v = localStorage.getItem(KEY);
    return v === "exam" || v === "deep" ? v : "simple";
  } catch {
    return "simple";
  }
}

export function DepthProvider({ children }: { children: ReactNode }) {
  const [depth, set] = useState<Depth>(load);
  const setDepth = useCallback((d: Depth) => {
    set(d);
    try {
      localStorage.setItem(KEY, d);
    } catch {
      // Not being able to remember the choice must not stop it working now.
    }
  }, []);
  useEffect(() => {
    document.documentElement.dataset.depth = depth;
  }, [depth]);
  const value = useMemo(() => ({ depth, setDepth }), [depth, setDepth]);
  return <DepthContext.Provider value={value}>{children}</DepthContext.Provider>;
}

export function useDepth() {
  const ctx = useContext(DepthContext);
  if (!ctx) throw new Error("useDepth must be used inside <DepthProvider>");
  return ctx;
}
