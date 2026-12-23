/** One icon set: 16-unit grid, 2-unit round strokes. */
const S = { stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;
const Svg = ({ children, size = 16 }: { children: React.ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden className="shrink-0">
    {children}
  </svg>
);

export const NextIcon = () => <Svg><path d="M3 8h10M9 4l4 4-4 4" {...S} /></Svg>;
export const BackIcon = () => <Svg><path d="M13 8H3M7 4L3 8l4 4" {...S} /></Svg>;
export const PlayIcon = () => <Svg><path d="M4.5 2.8v10.4L13 8z" fill="currentColor" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" /></Svg>;
export const PauseIcon = () => <Svg><path d="M5 3v10M11 3v10" {...S} strokeWidth={3} /></Svg>;
export const ReplayIcon = () => <Svg><path d="M3 8a5 5 0 105-5c-1.8 0-3.3.8-4.3 2M3 2.5V5.5h3" {...S} /></Svg>;
export const TickIcon = () => <Svg size={14}><path d="M3 8.5l3.3 3.3L13 4.8" {...S} strokeWidth={2.4} /></Svg>;
export const CrossIcon = () => <Svg size={14}><path d="M4 4l8 8M12 4l-8 8" {...S} strokeWidth={2.4} /></Svg>;
export const MenuIcon = () => <Svg><path d="M2 4h12M2 8h12M2 12h12" {...S} /></Svg>;
export const SearchIcon = () => <Svg><circle cx="7" cy="7" r="4.5" {...S} /><path d="M10.5 10.5L14 14" {...S} /></Svg>;
export const SunIcon = () => <Svg><circle cx="8" cy="8" r="3" {...S} /><path d="M8 1.2v1M8 13.8v1M1.2 8h1M13.8 8h1M3.2 3.2l.7.7M12.1 12.1l.7.7M12.8 3.2l-.7.7M3.9 12.1l-.7.7" {...S} /></Svg>;
export const MoonIcon = () => <Svg><path d="M13.5 9.6A5.8 5.8 0 016.4 2.5 5.8 5.8 0 1013.5 9.6z" {...S} /></Svg>;
