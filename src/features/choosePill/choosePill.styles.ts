/**
 * Per-pill colours: SVG gradient stops and the Tailwind classes of its controls. Hover classes repeat
 * under `dark:` because the ghost Button sets its own `dark:hover:` background, which wins otherwise.
 */
export const PILL_TONE = {
  red: {
    light: '#fecaca',
    base: '#ef4444',
    dark: '#7f1d1d',
    glyph: '#fee2e2',
    glow: 'drop-shadow-[0_0_10px_rgb(239_68_68/0.85)]',
    glowStrong: 'drop-shadow-[0_0_22px_rgb(239_68_68/1)]',
    glowHover: 'group-hover:drop-shadow-[0_0_22px_rgb(239_68_68/1)]',
    word: 'text-red-400 [text-shadow:0_0_8px_rgb(239_68_68/0.7)]',
    flash:
      'bg-[radial-gradient(circle,rgb(255_255_255/0.95)_0%,rgb(248_113_113/0.85)_25%,rgb(239_68_68/0.35)_45%,transparent_70%)]',
    burstGlyph: 'text-red-300 [text-shadow:0_0_6px_rgb(239_68_68)]',
    terminal:
      'border-pill-red/60 text-red-300 shadow-[0_0_0_1px_rgb(239_68_68/0.5),0_0_24px_rgb(239_68_68/0.5),0_0_64px_rgb(239_68_68/0.3)]',
    primary:
      'bg-red-600 text-white shadow-[0_0_18px_rgb(239_68_68/0.6)] hover:bg-red-500 hover:text-white dark:hover:bg-red-500 hover:shadow-[0_0_26px_rgb(239_68_68/0.8)] focus-visible:ring-pill-red/60',
    quiet:
      'text-red-300 hover:bg-transparent hover:text-red-200 dark:hover:bg-transparent focus-visible:ring-pill-red/60',
    toggle:
      'border-pill-red/50 text-red-300 hover:bg-pill-red/15 hover:text-red-200 dark:hover:bg-pill-red/15 aria-pressed:bg-pill-red/25 aria-pressed:text-white focus-visible:ring-pill-red/60',
    control:
      'border-pill-red/70 text-red-300 hover:bg-pill-red/15 hover:text-red-200 dark:hover:bg-pill-red/15 hover:shadow-[0_0_18px_rgb(239_68_68/0.6)] aria-expanded:bg-pill-red/20 aria-expanded:shadow-[0_0_24px_rgb(239_68_68/0.7)] focus-visible:ring-pill-red/60',
  },
  blue: {
    light: '#bfdbfe',
    base: '#3b82f6',
    dark: '#1e3a8a',
    glyph: '#dbeafe',
    glow: 'drop-shadow-[0_0_10px_rgb(59_130_246/0.85)]',
    glowStrong: 'drop-shadow-[0_0_22px_rgb(59_130_246/1)]',
    glowHover: 'group-hover:drop-shadow-[0_0_22px_rgb(59_130_246/1)]',
    word: 'text-blue-400 [text-shadow:0_0_8px_rgb(59_130_246/0.7)]',
    flash:
      'bg-[radial-gradient(circle,rgb(255_255_255/0.95)_0%,rgb(96_165_250/0.85)_25%,rgb(59_130_246/0.35)_45%,transparent_70%)]',
    burstGlyph: 'text-blue-300 [text-shadow:0_0_6px_rgb(59_130_246)]',
    terminal:
      'border-pill-blue/60 text-blue-300 shadow-[0_0_0_1px_rgb(59_130_246/0.5),0_0_24px_rgb(59_130_246/0.5),0_0_64px_rgb(59_130_246/0.3)]',
    primary:
      'bg-blue-600 text-white shadow-[0_0_18px_rgb(59_130_246/0.6)] hover:bg-blue-500 hover:text-white dark:hover:bg-blue-500 hover:shadow-[0_0_26px_rgb(59_130_246/0.8)] focus-visible:ring-pill-blue/60',
    bubble: 'border-pill-blue/40 bg-pill-blue/10',
    quiet:
      'text-blue-300 hover:bg-transparent hover:text-blue-200 dark:hover:bg-transparent focus-visible:ring-pill-blue/60',
    toggle:
      'border-pill-blue/50 text-blue-300 hover:bg-pill-blue/15 hover:text-blue-200 dark:hover:bg-pill-blue/15 aria-pressed:bg-pill-blue/25 aria-pressed:text-white focus-visible:ring-pill-blue/60',
    control:
      'border-pill-blue/70 text-blue-300 hover:bg-pill-blue/15 hover:text-blue-200 dark:hover:bg-pill-blue/15 hover:shadow-[0_0_18px_rgb(59_130_246/0.6)] aria-expanded:bg-pill-blue/20 aria-expanded:shadow-[0_0_24px_rgb(59_130_246/0.7)] focus-visible:ring-pill-blue/60',
  },
} as const;

/** Shapes of the panel's buttons; colours come from `PILL_TONE`. */
export const PANEL_BUTTON = {
  /** The one main action of a panel. */
  primary: 'min-h-11 rounded-md px-5 py-2 font-terminal text-xl',
  /** The second action, as a plain underlined link. */
  quiet: 'min-h-11 px-1 font-terminal text-lg underline underline-offset-4',
  toggle: 'min-h-10 rounded-sm border px-3 py-1 font-terminal text-lg',
} as const;
