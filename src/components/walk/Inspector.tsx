import type { Packet } from "../../walks/types";
import { LAYER_VAR } from "./Stage";

const LAYER_NAME = { link: "Link", network: "Network", transport: "Transport", app: "Application" } as const;

/**
 * The packet, opened up. Headers are indented in the order they are wrapped, so
 * the layout itself shows encapsulation, and a field that this hop altered is
 * marked, because "what changed?" is the question worth asking.
 */
export function Inspector({ packet }: { packet: Packet }) {
  return (
    <ol className="grid gap-1.5">
      {packet.layers.map((l, i) => (
        <li key={l.layer + i} style={{ marginLeft: i * 10 }} className="rounded-lg bg-surface-2 px-3 py-2">
          <p className="flex items-center gap-2 text-xs font-bold text-ink">
            <span aria-hidden className="h-3 w-3 shrink-0 rounded-[3px] border border-ink" style={{ background: LAYER_VAR[l.layer] }} />
            {l.name}
            <span className="ml-auto font-normal text-ink-3">{LAYER_NAME[l.layer]}</span>
          </p>
          <dl className="mt-1 grid gap-0.5">
            {l.fields.map(([k, v, change]) => (
              <div key={k} className="flex flex-wrap items-baseline justify-between gap-x-3 text-xs">
                <dt className="text-ink-2">{k}</dt>
                <dd className="min-w-0 text-right font-mono break-words text-ink">
                  {change && (
                    <span className="mr-1.5 rounded bg-sun px-1 font-sans font-bold text-on-sun">{change}</span>
                  )}
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ol>
  );
}
