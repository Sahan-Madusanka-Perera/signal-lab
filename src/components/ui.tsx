import {
  useId,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import clsx from "clsx";
import { DEPTHS, useDepth } from "../lib/depth";

/* ------------------------------------------------------------------ *
 * Button: one shape, one vocabulary, every state defined.
 * ------------------------------------------------------------------ */

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
  icon?: ReactNode;
};

export function Button({
  variant = "secondary",
  size = "md",
  icon,
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-lg font-bold whitespace-nowrap",
        "transition-[background-color,border-color,color,transform,box-shadow] duration-150 ease-[var(--ease-out-quart)]",
        "active:scale-[0.985] disabled:pointer-events-none disabled:opacity-45",
        size === "sm" ? "h-9 px-3 text-xs" : "h-11 px-4 text-sm",
        variant === "primary" &&
          "border-2 border-ink bg-sun text-on-sun hover:bg-sun-strong",
        variant === "secondary" &&
          "border-[1.5px] border-line-strong bg-surface text-ink hover:border-ink hover:bg-surface-2",
        variant === "ghost" && "text-ink-2 hover:bg-surface-2 hover:text-ink",
        variant === "danger" && "border border-transparent bg-bad-wash text-bad hover:brightness-[1.06]",
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}

/**
 * Series colours are tuned for 2px strokes on the plot surface, which is not
 * the same job as small UI text. Anything that paints a hue onto *text* routes
 * through here and gets the matching text-safe step instead.
 */
export function textInk(color?: string): string | undefined {
  if (!color) return undefined;
  const m = color.match(/^var\(--(s[1-5]|l-(?:app|transport|network|link))\)$/);
  return m ? `var(--${m[1]}-ink)` : color;
}

/* ------------------------------------------------------------------ *
 * Slider: the primary control of this app, so it carries its readout.
 * ------------------------------------------------------------------ */

type SliderProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "type"> & {
  label: ReactNode;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  /** Formatted value shown at the right of the label row. */
  readout?: ReactNode;
  /** Tints the track and thumb. Use to bind a control to its trace colour. */
  accent?: string;
  hint?: string;
};

export function Slider({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  readout,
  accent,
  hint,
  className,
  disabled,
  ...rest
}: SliderProps) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  const fill = accent ?? "var(--brand)";

  return (
    <div className={clsx("select-none", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {label}
        </label>
        {readout != null && (
          <span className="tnum font-mono text-sm font-bold text-ink" style={{ color: textInk(accent) }}>
            {readout}
          </span>
        )}
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1.5"
        style={
          {
            "--track": `linear-gradient(to right, ${fill} ${pct}%, var(--surface-3) ${pct}%)`,
            "--thumb": fill,
          } as React.CSSProperties
        }
        {...rest}
      />
      {hint && <p className="mt-1 text-2xs text-ink-3">{hint}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Segmented control, used everywhere a lesson switches mode.
 * ------------------------------------------------------------------ */

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  size = "md",
  className,
}: {
  options: { value: T; label: ReactNode; title?: string }[];
  value: T;
  onChange: (v: T) => void;
  label?: string;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={clsx(
        // Wraps rather than overflowing when a control has many or long options.
        "inline-flex max-w-full flex-wrap items-center gap-1 rounded-[11px] bg-surface-3 p-1",
        className,
      )}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            title={o.title}
            onClick={() => onChange(o.value)}
            className={clsx(
              "rounded-[7px] border-[1.5px] font-bold transition-colors duration-150",
              size === "sm" ? "min-h-8 px-2.5 text-xs" : "min-h-9 px-3 text-sm",
              active
                ? "border-ink bg-surface text-ink"
                : "border-transparent text-ink-2 hover:text-ink",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Toggle
 * ------------------------------------------------------------------ */

export function Toggle({
  checked,
  onChange,
  label,
  accent,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: ReactNode;
  accent?: string;
  hint?: string;
}) {
  // A <label> cannot name a <button>, so the switch points at its own text.
  const labelId = useId();
  return (
    <span className="flex items-start gap-2.5 py-0.5">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        onClick={() => onChange(!checked)}
        className={clsx(
          "relative mt-px h-[24px] w-[42px] shrink-0 cursor-pointer rounded-full border-2 transition-colors duration-150",
          checked ? "border-ink" : "border-line-strong bg-surface-3",
        )}
        style={checked ? { background: accent ?? "var(--brand)" } : undefined}
      >
        <span
          className="absolute top-[2px] h-[16px] w-[16px] rounded-full border-[1.5px] border-ink bg-surface transition-[left] duration-150 ease-[var(--ease-out-quart)]"
          style={{ left: checked ? 20 : 2 }}
        />
      </button>
      <span className="min-w-0">
        <button
          type="button"
          id={labelId}
          onClick={() => onChange(!checked)}
          className="block cursor-pointer text-left text-sm font-medium text-ink"
        >
          {label}
        </button>
        {hint && <span className="block text-2xs text-ink-3">{hint}</span>}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ *
 * Panel: the one container. Never nested inside another panel.
 * ------------------------------------------------------------------ */

export function Panel({
  title,
  subtitle,
  actions,
  extra,
  children,
  className,
  bodyClassName,
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  /** Goes past the syllabus. Folded away unless the reader has asked for everything. */
  extra?: true | string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  const { depth } = useDepth();
  if (extra) {
    return (
      <details key={depth} open={depth === "deep"} className={clsx("group min-w-0 rounded-2xl bg-surface", className)}>
        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl px-4 py-4 text-ink sm:px-5 [&::-webkit-details-marker]:hidden">
          <Chevron />
          <h3 className="text-lg font-bold">{title}</h3>
          <Extra>{extra === true ? undefined : extra}</Extra>
        </summary>
        {subtitle && <p className="max-w-[66ch] px-4 text-sm text-ink-2 sm:px-5">{subtitle}</p>}
        <div className={clsx("p-4 sm:px-5 sm:pb-5", bodyClassName)}>{children}</div>
      </details>
    );
  }
  return (
    <section className={clsx("min-w-0 rounded-2xl bg-surface", className)}>
      {(title || actions) && (
        <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-4 pt-4 pb-1 sm:px-5">
          <div className="min-w-0">
            {title && <h3 className="text-lg font-bold text-ink">{title}</h3>}
            {subtitle && <p className="mt-0.5 max-w-[66ch] text-sm text-ink-2">{subtitle}</p>}
          </div>
          {/* min-w-0 rather than shrink-0: a wide control (a Segmented with six
              options) has to be allowed to shrink before its own flex-wrap can
              do anything, or it pushes the whole page sideways on a phone. */}
          {actions && <div className="flex min-w-0 flex-wrap items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={clsx("p-4 sm:px-5 sm:pb-5", bodyClassName)}>{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ *
 * Legend: identity is never colour alone.
 * ------------------------------------------------------------------ */

export function Legend({
  items,
  className,
}: {
  items: { color: string; label: string; dash?: boolean; muted?: boolean }[];
  className?: string;
}) {
  return (
    <ul className={clsx("flex flex-wrap items-center gap-x-4 gap-y-1.5", className)}>
      {items.map((it) => (
        <li key={it.label} className={clsx("flex items-center gap-1.5", it.muted && "opacity-60")}>
          <span
            aria-hidden
            className="h-1 w-5 shrink-0 rounded-full"
            style={
              it.dash
                ? { backgroundImage: `repeating-linear-gradient(90deg, ${it.color} 0 4px, transparent 4px 7px)` }
                : { background: it.color }
            }
          />
          <span className="text-xs font-medium text-ink-2">{it.label}</span>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ *
 * Readout: a labelled measurement. Deliberately not a "stat hero".
 * ------------------------------------------------------------------ */

export function Readout({
  label,
  value,
  sub,
  tone = "neutral",
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  sub?: ReactNode;
  tone?: "neutral" | "ok" | "warn" | "bad" | "brand";
  className?: string;
}) {
  const toneColor = {
    neutral: "text-ink",
    ok: "text-ok",
    warn: "text-warn",
    bad: "text-bad",
    brand: "text-brand",
  }[tone];

  return (
    <div className={clsx("min-w-0", className)}>
      <div className="text-xs font-medium text-ink-2">{label}</div>
      <div className={clsx("tnum mt-0.5 font-mono text-xl leading-tight font-bold", toneColor)}>{value}</div>
      {sub && <div className="mt-0.5 text-xs text-ink-2">{sub}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Badge
 * ------------------------------------------------------------------ */

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "ok" | "warn" | "bad" | "brand";
  className?: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-2xs font-semibold",
        tone === "neutral" && "bg-surface-2 text-ink-2",
        tone === "ok" && "bg-ok-wash text-ok",
        tone === "warn" && "bg-warn-wash text-warn",
        tone === "bad" && "bg-bad-wash text-bad",
        tone === "brand" && "bg-brand-wash text-brand",
        className,
      )}
    >
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ *
 * Beyond the syllabus: the counterpart to Callout kind="exam".
 *
 * Some of this site goes further than Competency 6 asks for: either the
 * resource book flags the topic as outside the syllabus itself, or it is an
 * extension added here to make a mechanism visible. A student revising for the
 * paper should be able to tell the difference at a glance, so anything extra
 * is marked rather than quietly mixed in.
 * ------------------------------------------------------------------ */

export function Extra({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-md border border-dashed border-line-strong px-1.5 py-0.5 text-xs font-medium text-ink-2",
        className,
      )}
    >
      <svg width="9" height="9" viewBox="0 0 10 10" fill="none" aria-hidden className="shrink-0">
        <path d="M5 1.4v7.2M1.4 5h7.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span className="whitespace-nowrap">Beyond the syllabus</span>
      {children && <span className="font-normal">({children})</span>}
    </span>
  );
}

/* ------------------------------------------------------------------ *
 * Callout: the "remember this for the exam" device.
 * ------------------------------------------------------------------ */

export function Callout({
  kind = "note",
  title,
  children,
}: {
  kind?: "note" | "exam" | "warn";
  title?: ReactNode;
  children: ReactNode;
}) {
  const mark = { note: "Note", exam: "For the exam", warn: "Watch out" }[kind];
  return (
    <aside
      className={clsx(
        "rounded-2xl px-4 py-3.5 text-sm sm:px-5",
        kind === "exam" && "bg-sun-wash",
        kind === "warn" && "bg-bad-wash",
        kind === "note" && "bg-brand-wash",
      )}
    >
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base font-bold text-ink">
        {kind === "exam" && (
          <span className="rounded-md border-[1.5px] border-ink bg-sun px-1.5 text-xs leading-5 font-bold text-on-sun">Exam</span>
        )}
        {title ?? mark}
      </p>
      <div className="mt-1.5 max-w-[72ch] text-ink-2 [&_strong]:font-semibold [&_strong]:text-ink">{children}</div>
    </aside>
  );
}

/* ------------------------------------------------------------------ *
 * Formula: a maths line that stays readable at small sizes.
 * ------------------------------------------------------------------ */

export function Formula({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <div className="rounded-xl bg-surface-2 px-4 py-3">
      <p className="tnum font-mono text-base font-bold text-ink">{children}</p>
      {note && <p className="mt-1 text-xs text-ink-2">{note}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Bit editor: clickable bit train, used by three separate lessons.
 * ------------------------------------------------------------------ */

export function BitTrain({
  bits,
  onToggle,
  highlight,
  flagged,
  label,
  colors,
  size = "md",
}: {
  bits: number[];
  onToggle?: (index: number) => void;
  /** index of a bit to emphasise */
  highlight?: number | null;
  /** indices rendered as errors */
  flagged?: number[];
  label?: string;
  /** per-index colour override, e.g. to mark the parity bit */
  colors?: (i: number) => string | undefined;
  size?: "sm" | "md";
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {label && <span className="mr-1 text-2xs font-medium text-ink-3">{label}</span>}
      {bits.map((b, i) => {
        const isFlagged = flagged?.includes(i);
        const custom = colors?.(i);
        const interactive = Boolean(onToggle);
        return (
          <button
            key={i}
            type="button"
            disabled={!interactive}
            onClick={() => onToggle?.(i)}
            aria-label={`Bit ${i + 1}, currently ${b}${interactive ? ". Activate to flip." : ""}`}
            className={clsx(
              "tnum grid place-items-center rounded-lg border-[1.5px] font-mono font-bold transition-all duration-150 ease-[var(--ease-out-quart)]",
              size === "sm" ? "h-8 w-8 text-sm" : "h-11 w-11 text-base",
              interactive && "cursor-pointer hover:-translate-y-px hover:shadow-sm active:translate-y-0",
              !interactive && "cursor-default",
              isFlagged
                ? "border-bad bg-bad-wash text-bad"
                : highlight === i
                  ? "border-brand bg-brand-wash text-brand"
                  : b
                    ? "border-ink bg-ink text-surface"
                    : "border-line-strong bg-surface text-ink",
            )}
            style={custom ? { borderColor: custom, color: textInk(custom) } : undefined}
          >
            {b}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Reveal: progressive disclosure instead of dumping the answer.
 * ------------------------------------------------------------------ */

export function Reveal({ label = "Show working", children }: { label?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <Button size="sm" variant="ghost" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <Chevron open={open} />
        {open ? "Hide working" : label}
      </Button>
      {open && (
        <div
          className="mt-2 rounded-lg border border-line bg-surface-2 px-3.5 py-3 text-sm text-ink-2"
          style={{ animation: "rise var(--dur) var(--ease-out-quart)" }}
        >
          {children}
        </div>
      )}
    </div>
  );
}

/** With no `open`, it follows the <details className="group"> it sits in. */
export function Chevron({ open }: { open?: boolean }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden
      className={clsx("shrink-0 transition-transform duration-150 ease-[var(--ease-out-quart)]", open === undefined && "group-open:rotate-90")}
      style={open === undefined ? undefined : { transform: open ? "rotate(90deg)" : "none" }}
    >
      <path d="M4.5 2.5L8 6l-3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * Scope frame: the standard instrument surround for a canvas.
 * ------------------------------------------------------------------ */

export function Scope({
  children,
  height = 200,
  className,
  caption,
}: {
  children: ReactNode;
  height?: number | string;
  className?: string;
  caption?: ReactNode;
}) {
  return (
    <figure className={clsx("min-w-0", className)}>
      <div
        className="relative overflow-hidden rounded-xl border border-line"
        style={{ background: "var(--scope-bg)", height }}
      >
        {children}
      </div>
      {caption && <figcaption className="mt-1.5 text-2xs text-ink-3">{caption}</figcaption>}
    </figure>
  );
}

/* ------------------------------------------------------------------ *
 * Explanation level: one choice for the whole site.
 * ------------------------------------------------------------------ */

export function DepthSwitch({ className }: { className?: string }) {
  const { depth, setDepth } = useDepth();
  return (
    <div className={clsx("flex flex-wrap items-center gap-x-3 gap-y-1.5", className)}>
      <span className="text-xs text-ink-2">Explain it</span>
      <Segmented
        label="Explanation level"
        size="sm"
        value={depth}
        onChange={setDepth}
        options={DEPTHS.map((d) => ({ value: d.value, label: d.label, title: d.what }))}
      />
    </div>
  );
}
