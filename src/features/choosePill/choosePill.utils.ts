import QRCode from 'qrcode';
import { RAIN_GLYPHS } from '@/config/matrixRain.config';
import { RAIN_SIDE } from '@/consts/rain.consts';
import type { RainSide } from '@/types/rain.types';
import { copyText } from '@/utils/clipboard.utils';
import { createSeededRandom, randomGlyphs } from '@/utils/random.utils';
import { PILL, PILL_STATUS, SHARE_RESULT } from './choosePill.consts';
import type { Pill, PillStatus, ShareInput, ShareResult } from './choosePill.types';

/** `mailto:` link with a pre-filled subject and body. Percent-encoded: `+` would show up as a plus. */
export function buildMailto(email: string, subject: string, body: string): string {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** The message as it is pasted anywhere: text, then the link. */
export function shareText(message: string, url: string): string {
  return `${message} ${url}`;
}

/** True where the browser has a native share sheet (phones, Safari, Chrome on Mac/Windows). */
export function canNativeShare(): boolean {
  // The DOM types say always present; most desktop browsers lack it.
  return typeof (navigator.share as Navigator['share'] | undefined) === 'function';
}

function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

/** Native share sheet when there is one, else copies the text with its link. A closed sheet is not a failure. */
export async function shareOrCopy(data: ShareInput): Promise<ShareResult> {
  if (canNativeShare()) {
    try {
      await navigator.share(data);

      return SHARE_RESULT.shared;
    } catch (error) {
      if (isAbort(error)) {
        return SHARE_RESULT.cancelled;
      }
    }
  }
  const copied = await copyText(shareText(data.text, data.url));

  return copied ? SHARE_RESULT.copied : SHARE_RESULT.failed;
}

/** The red pill sits on the left, so picking it fades the right half of the rain, and the other way round. */
export function dimSideFor(pill: Pill | null): RainSide | null {
  if (pill === null) {
    return null;
  }

  return pill === PILL.red ? RAIN_SIDE.right : RAIN_SIDE.left;
}

/** QR code as one SVG path (a unit square per dark module) and its side length in modules. */
export function qrPath(text: string): { size: number; d: string } {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: 'M' });
  const squares: string[] = [];
  for (let row = 0; row < modules.size; row++) {
    for (let col = 0; col < modules.size; col++) {
      if (modules.get(row, col)) {
        squares.push(`M${col} ${row}h1v1h-1z`);
      }
    }
  }

  return { size: modules.size, d: squares.join('') };
}

/** Stable random glyph columns for the code inside a pill. */
export function pillCodeColumns(seed: number, columns: number, rows: number): string[][] {
  const random = createSeededRandom(seed);

  return Array.from({ length: columns }, () => randomGlyphs(rows, RAIN_GLYPHS, random));
}

/** What each share outcome prints; a closed share sheet prints nothing. */
export function shareStatus(result: ShareResult): PillStatus | null {
  const statuses = {
    [SHARE_RESULT.shared]: PILL_STATUS.shared,
    [SHARE_RESULT.copied]: PILL_STATUS.messageCopied,
    [SHARE_RESULT.failed]: PILL_STATUS.failed,
    [SHARE_RESULT.cancelled]: null,
  };

  return statuses[result];
}
