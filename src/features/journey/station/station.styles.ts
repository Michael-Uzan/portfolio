import type { LabelSide } from './station.types';

/** Lays the node and label out so the node centre (size-14 → 1.75rem radius) sits on the route point. */
export const LABEL_SIDE_CLASSES: Record<LabelSide, string> = {
  below: 'w-44 -translate-x-1/2 -translate-y-7 flex-col items-center text-center',
  right: 'w-48 -translate-x-7 -translate-y-1/2 flex-row items-center text-left',
  left: 'w-48 -translate-x-[calc(100%-1.75rem)] -translate-y-1/2 flex-row-reverse items-center text-right',
};

export const NODE_REACHED = 'border-matrix shadow-[0_0_18px_rgb(74_222_128/0.55)]';
export const NODE_AHEAD = 'border-matrix/40';

export const TERMINAL_CARD_CLASS =
  'z-20 rounded-md border border-matrix/40 bg-black/85 p-4 font-terminal text-matrix shadow-[0_0_24px_rgb(74_222_128/0.25)]';
