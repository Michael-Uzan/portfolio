/** Digital-rain background behind the page. Ranges are [min, max]. */
export const MATRIX_RAIN = {
  /** Frame cap — the effect reads as smooth at 30 fps and halves the work of 60. */
  fps: 30,
  /** Glyphs kept behind each head; they fade out linearly down the trail. */
  trailLength: 18,
  /** Share of columns that keep falling down the whole page instead of stopping at the home section. */
  longRatio: 0.074,
  /** Fewest whole-page columns on any screen, so a phone (≈25 columns) still gets a few. */
  longMin: 3,
  /** Opacity multiplier for whole-page columns so text scrolling over them stays readable. */
  longAlpha: 0.32,
  /** `longAlpha` below the desktop breakpoint: phones get fainter streams. */
  longAlphaMobile: 0.28,
  /** Trail length of whole-page columns in px (rows = this / font size), so one streak reads as a long line. */
  longTrail: 800,
  /** Speed multiplier for whole-page columns, so they cross the page in seconds, not minutes. */
  longSpeed: 2,
  /** Px between one streak's head and the next in the same whole-page column, so any screen of any page has rain. */
  longPeriod: [1000, 1800],
  /** Marks the element whose height the short columns fall through (the home section). */
  homeSelector: '[data-rain-home]',
  /** Sections whose rain may show a rabbit; the attribute value is a `RAIN_RABBIT` mode. */
  rabbitSelector: '[data-rain-rabbit]',
  /**
   * Bands: page regions marked with `selector` get extra short columns falling only through them, and
   * trails tinted by side (left / right of the screen centre). `data-rain-dim` names a side to fade.
   */
  band: {
    selector: '[data-rain-band]',
    /** Attribute naming the side to fade (`RAIN_SIDE`); empty for none. */
    dimAttribute: 'data-rain-dim',
    /** Share of a full layout's columns a band adds, so a band rains clearly but stays behind its text. */
    ratio: 0.35,
    /** Opacity multiplier for band columns, so text over the band stays readable. */
    alpha: 0.6,
    palette: { left: '#ef4444', right: '#3b82f6' },
    /** Trail opacity multiplier on the dimmed side. */
    dimAlpha: 0.15,
  },
  /** Chance per frame that a column past the bottom restarts at the top. */
  resetChance: 0.06,
  /** Characters the rain picks from: digits, half-width Katakana and symbols. */
  glyphs: '0123456789ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ+-=*:<>[]{}|/\\#',
  /** The leading character of each column is white with a soft glow; the trail behind it is green. */
  headColor: '#ffffff',
  /** Blur radius (px) of the leading character's glow; 0 turns it off. */
  headGlow: 8,
  trailColor: '#4ade80',
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  /** Depth layers: far columns are small, slow and dim; near ones big, fast and bright. Speed is rows per frame. */
  depths: {
    far: { fontSize: 10, speed: [0.3, 0.5], alpha: [0.35, 0.6] },
    mid: { fontSize: 16, speed: [0.5, 0.8], alpha: [0.6, 0.9] },
    near: { fontSize: 28, speed: [0.8, 1.1], alpha: [0.8, 1] },
  },
  /** Columns per cluster for each depth, and the gap after each cluster (in mid-size columns). */
  cluster: { far: [2, 4], mid: [2, 4], near: [0, 1], gap: [0, 1] },
} as const;

/** `MATRIX_RAIN.glyphs` split once into single characters (Katakana are multi-byte), for random picks. */
export const RAIN_GLYPHS = Array.from(MATRIX_RAIN.glyphs);
