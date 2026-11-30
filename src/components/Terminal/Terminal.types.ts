/** Typing progress: `lineIndex` is the line being typed, `charIndex` how many of its characters are shown. */
export interface TypewriterState {
  lineIndex: number;
  charIndex: number;
}

export interface TypewriterTiming {
  charDelayMs: number;
  lineDelayMs: number;
  /** Gap between two instant lines; falls back to `lineDelayMs`. */
  outputDelayMs?: number;
  /** Character delay for slow lines; falls back to `charDelayMs`. */
  slowCharDelayMs?: number;
}

/** Lines that are not typed like the rest, by index. */
export interface LineModes {
  /** Appear whole, like command output. */
  instantLines?: ReadonlySet<number>;
  /** Typed slower, like a password. */
  slowLines?: ReadonlySet<number>;
}

export interface TypewriterStep {
  state: TypewriterState;
  /** How long to wait before applying this step. */
  delayMs: number;
}
