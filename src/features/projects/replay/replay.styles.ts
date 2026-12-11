import { LINE_TONE } from '../projects.consts';

export const TONE_CLASS = {
  [LINE_TONE.command]: 'text-white',
  [LINE_TONE.ok]: 'text-matrix',
  [LINE_TONE.output]: 'text-matrix/60',
} as const;
