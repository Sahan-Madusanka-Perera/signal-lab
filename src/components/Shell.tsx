import { useEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import clsx from "clsx";
import { scrollToHash } from "../lib/scrollToHash";
import { useTheme } from "../lib/theme";
import { MoonIcon, SunIcon } from "./icons";
import { SearchButton } from "./Search";
import { DepthSwitch } from "./ui";

export function Shell() {
  const { pathname, hash } = useLocation();

  // Move focus on navigation only. On the first load it stays at the top, so
  // that the first Tab reaches the skip link.
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    document.getElementById("main")?.focus({ preventScroll: true });
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  useEffect(() => scrollToHash(hash), [pathname, hash]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[var(--z-toast)] focus:rounded-lg focus:border-2 focus:border-ink focus:bg-sun focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-on-sun"
      >
        Skip to content
      </a>
      <TopBar />
      <main id="main" tabIndex={-1} className="min-w-0 flex-1 outline-none">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}

function TopBar() {
  const { pathname } = useLocation();
  const link = (active: boolean) =>
    clsx(
      "rounded-lg px-2 py-2 text-sm font-bold transition-colors sm:px-3",
      active ? "bg-ink text-surface" : "text-ink hover:bg-surface-3",
    );
  return (
    <header className="sticky top-0 z-[var(--z-nav)] h-14 border-b-2 border-ink bg-surface">
      <div className="mx-auto flex h-full w-full max-w-[1480px] items-center gap-2 px-3 sm:gap-4 sm:px-4 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-2.5 rounded-lg" aria-label="SignalLab, home">
          <BrickMark />
          <span className="hidden text-lg font-extrabold tracking-tight text-ink sm:inline">SignalLab</span>
        </Link>
        <nav aria-label="Main" className="flex items-center gap-0.5 sm:gap-1">
          <NavLink to="/" className={link(pathname === "/" || pathname.startsWith("/lesson"))}>
            Learn
          </NavLink>
          <NavLink to="/watch" className={({ isActive }) => link(isActive)}>
            Watch
          </NavLink>
          <NavLink to="/glossary" className={({ isActive }) => link(isActive)}>
            Glossary
          </NavLink>
        </nav>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <DepthSwitch className="hidden lg:flex" />
          <SearchButton />
          <ThemeButton />
        </div>
      </div>
    </header>
  );
}

/** Four bricks: the site's own picture of a packet. */
function BrickMark() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden>
      <g stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round">
        <path d="M4 17h12v10H4z" fill="var(--l-link)" />
        <path d="M16 17h12v10H16z" fill="var(--l-network)" />
        <path d="M4 7h7v10H4z" fill="var(--l-transport)" />
        <path d="M11 7h17v10H11z" fill="var(--l-app)" />
      </g>
    </svg>
  );
}

/** One press flips light and dark. Choosing what the device already uses hands control back to it. */
function ThemeButton() {
  const { resolved, setChoice } = useTheme();
  const next = resolved === "dark" ? "light" : "dark";
  const label = `Switch to ${next} theme`;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => {
        const system = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        setChoice(next === system ? "system" : next);
      }}
      className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-ink transition-colors hover:bg-surface-3"
    >
      {resolved === "dark" ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-line-strong px-4 py-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-[1416px] flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="flex items-center gap-1.5 text-sm text-ink-2">
          Made with
          <HeartMark />
          <span className="sr-only">love</span>
          by <span className="font-medium text-ink">Sahan Perera</span>
          <span className="text-ink-2">·</span>
          <span className="tnum font-mono text-ink-2">2026</span>
        </p>

        <nav aria-label="Elsewhere" className="flex items-center gap-1.5">
          {/* Icon-only for the two secondary profiles; h-9 matches the GitHub pill's height. */}
          <SocialIcon
            href="https://www.linkedin.com/in/sahan-perera-64183b204/"
            label="Sahan Perera on LinkedIn"
          >
            <LinkedInMark />
          </SocialIcon>
          <SocialIcon href="https://www.instagram.com/sahan._perera/" label="Sahan Perera on Instagram">
            <InstagramMark />
          </SocialIcon>

          <a
            href="https://github.com/Sahan-Madusanka-Perera"
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-2.5 py-2 text-xs font-medium text-ink-2 transition-colors hover:bg-surface hover:text-ink"
          >
            <GitHubMark />
            Sahan-Madusanka-Perera
          </a>
        </nav>
      </div>
    </footer>
  );
}

function SocialIcon({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      title={label}
      className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line-strong text-ink-2 transition-colors hover:bg-surface hover:text-ink"
    >
      {children}
      <span className="sr-only">{label}</span>
    </a>
  );
}

function HeartMark() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden className="shrink-0">
      <path
        d="M8 14s-5.5-3.4-5.5-7A3.2 3.2 0 018 5.1 3.2 3.2 0 0113.5 7c0 3.6-5.5 7-5.5 7z"
        fill="var(--l-app)"
      />
    </svg>
  );
}

function LinkedInMark() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <path
        fill="currentColor"
        d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.07 2.07 0 110-4.13 2.07 2.07 0 010 4.13zm1.78 13.02H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"
      />
    </svg>
  );
}

/* Instagram's mark is an outline by design, so it is drawn with strokes like the other UI icons. */
function InstagramMark() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.4" cy="6.6" r="1.3" fill="currentColor" />
    </svg>
  );
}

function GitHubMark() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden className="shrink-0">
      <path
        fill="currentColor"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z"
      />
    </svg>
  );
}
