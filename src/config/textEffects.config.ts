export const DECODE = {
  /** Each tick settles one more character. */
  stepMs: 45,
  /** Title letters scrambled on each side of the rabbit while it tunnels under the title. */
  tunnelRadius: 2,
  /** Katakana glyphs on a station the rabbit hasn't reached. */
  encryptedLength: 10,
} as const;

export const TYPING = {
  charMs: 19,
} as const;
