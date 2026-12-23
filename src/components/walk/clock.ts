import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * The time inside one step, in milliseconds.
 *
 * It lives outside React state so that sixty updates a second redraw the
 * packets and nothing else: the text, the timeline and the devices only render
 * when a step begins or ends.
 */
export class StepClock {
  now = 0;
  private listeners = new Set<() => void>();
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  get = () => this.now;
  set(t: number) {
    this.now = t;
    this.listeners.forEach((l) => l());
  }
}

export const useClock = (c: StepClock) => useSyncExternalStore(c.subscribe, c.get, () => 0);

export function useStepClock(opts: { total: number; run: string; paused: boolean; speed: number; instant: boolean }) {
  const { total, run, paused, speed, instant } = opts;
  const [clock] = useState(() => new StepClock());
  const [doneRun, setDoneRun] = useState<string | null>(null);
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const totalRef = useRef(total);
  totalRef.current = total;

  useEffect(() => {
    clock.set(0);
    setDoneRun(null);
  }, [run, clock]);

  useEffect(() => {
    if (paused) return;
    if (instant) {
      clock.set(totalRef.current);
      setDoneRun(run);
      return;
    }
    let raf = 0;
    let last = 0;
    const tick = (ts: number) => {
      if (last) clock.set(Math.min(totalRef.current, clock.now + Math.min(ts - last, 64) * speedRef.current));
      last = ts;
      if (clock.now >= totalRef.current) setDoneRun(run);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, paused, instant, clock]);

  return { clock, done: doneRun === run };
}
