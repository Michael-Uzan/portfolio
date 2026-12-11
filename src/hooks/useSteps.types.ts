export interface StepsOptions {
  /** Called once when the run finishes. Should be stable (a state setter). */
  onDone?: () => void;
  /** Report 0 before the first tick, when `play` is on at mount. */
  startAtZero?: boolean;
  /** Go back to rest when the run is interrupted. */
  resetOnStop?: boolean;
  /** A new value starts the run over. */
  restartKey?: unknown;
}
