/** A dying bug: katakana drip at (x, y) % and a name pill flying from `from` (viewport px) to the list. */
export interface Burst {
  id: string;
  name: string;
  color: string;
  x: number;
  y: number;
  from: { left: number; top: number } | null;
}

/** One falling katakana column at the side of the arena. */
export interface Stream {
  text: string;
  head: string;
  durationS: number;
  delayS: number;
  opacity: number;
}
