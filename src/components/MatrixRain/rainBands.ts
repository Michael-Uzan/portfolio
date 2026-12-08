import { MATRIX_RAIN, RAIN_GLYPHS } from '@/config/matrixRain.config';
import { RAIN_SIDE } from '@/consts/rain.consts';
import type { Random } from '@/types/random.types';
import { between, randomGlyphs } from '@/utils/random.utils';
import type { RainBand, RainColumn, RainState } from './MatrixRain.types';
import { layoutColumns, pickEvenly, sortByDepth } from './rain';

/** Trail colour and opacity multiplier for a glyph at page `pageY`: tinted by side inside a band, green outside. */
export function trailStyle(
  x: number,
  pageY: number,
  width: number,
  bands: readonly RainBand[],
): { color: string; alpha: number } {
  const band = bands.find((candidate) => pageY >= candidate.top && pageY < candidate.bottom);
  if (!band) {
    return { color: MATRIX_RAIN.trailColor, alpha: 1 };
  }
  const side = x < width / 2 ? RAIN_SIDE.left : RAIN_SIDE.right;

  return {
    color: MATRIX_RAIN.band.palette[side],
    alpha: band.dim === side ? MATRIX_RAIN.band.dimAlpha : 1,
  };
}

/** Extra short columns that fall only through one band, spread evenly across the width. */
export function createBandColumns(
  width: number,
  band: RainBand,
  index: number,
  random: Random = Math.random,
): RainColumn[] {
  const layout = layoutColumns(width, random);
  const picks = pickEvenly(layout.length, MATRIX_RAIN.band.ratio, 1, random);
  const height = band.bottom - band.top;

  return layout
    .filter((_, layoutIndex) => picks.has(layoutIndex))
    .map(({ x, depth }) => {
      const preset = MATRIX_RAIN.depths[depth];

      return {
        x,
        depth,
        fontSize: preset.fontSize,
        y: (band.top + random() * height) / preset.fontSize,
        bound: band.bottom,
        top: band.top,
        band: index,
        long: false,
        period: 0,
        seed: Math.floor(random() * 2 ** 31),
        wraps: 0,
        laneFrom: 0,
        laneWidth: 0,
        trail: MATRIX_RAIN.trailLength,
        glyphs: randomGlyphs(MATRIX_RAIN.trailLength, RAIN_GLYPHS, random),
        speed: between(preset.speed, random),
        alpha: between(preset.alpha, random) * MATRIX_RAIN.band.alpha,
      };
    });
}

/** A band column moved with its band: same drop, shifted by how far the band top moved. */
function retarget(
  column: RainColumn,
  previous: readonly RainBand[],
  bands: readonly RainBand[],
): RainColumn {
  const band = bands[column.band];
  const old = previous[column.band];
  if (column.band < 0 || !band || !old) {
    return column;
  }

  return {
    ...column,
    top: band.top,
    bound: band.bottom,
    y: column.y + (band.top - old.top) / column.fontSize,
  };
}

/**
 * Brings the rain's bands up to date. Same number of bands: the drops keep falling where they were,
 * moved along with their band (a pill pick resizes the section). Otherwise the band columns are rebuilt.
 */
export function applyBands(
  rain: RainState,
  bands: readonly RainBand[],
  width: number,
  random: Random = Math.random,
): RainState {
  const previous = rain.bands ?? [];
  // A fresh rain (new width) has no band columns yet, even when it remembers the bands.
  const built = rain.columns.some((column) => column.band >= 0) === bands.length > 0;
  if (built && previous.length === bands.length) {
    return {
      ...rain,
      columns: rain.columns.map((column) => retarget(column, previous, bands)),
      bands,
    };
  }
  const kept = rain.columns.filter((column) => column.band < 0);
  const added = bands.flatMap((band, index) => createBandColumns(width, band, index, random));

  return { columns: sortByDepth([...kept, ...added]), bands };
}
