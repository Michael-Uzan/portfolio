/** Typing progress: `lineIndex` is the line being typed, `charIndex` how many of its characters are shown. */
export interface TypewriterState {
  lineIndex: number;
  charIndex: number;
}

export interface TypewriterTiming {
  charDelayMs: number;
  lineDelayMs: number;
}

export interface TypewriterStep {
  state: TypewriterState;
  /** How long to wait before applying this step. */
  delayMs: number;
}

export interface TextSegment {
  text: string;
  highlight: boolean;
}
