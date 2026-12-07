/** Blinking block cursor (blink lives in `.terminal-cursor`, off under reduced motion). */
export const TerminalCursor = () => {
  return (
    <span
      aria-hidden="true"
      className="terminal-cursor ml-1 inline-block h-[0.9em] w-[0.5em] translate-y-[0.125em] bg-matrix align-top"
    />
  );
};
