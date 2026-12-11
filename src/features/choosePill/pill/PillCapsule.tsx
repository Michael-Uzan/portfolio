import { useId, useMemo } from 'react';
import { PILL_CODE, PILL_DRAWING, PILL_VIEWBOX } from '@/config/choosePill.config';
import { PILL_TONE } from '../choosePill.styles';
import type { Pill } from '../choosePill.types';
import { pillCodeColumns } from '../choosePill.utils';

interface PillCapsuleProps {
  pill: Pill;
}

/** A glossy capsule with its own colour of digital rain falling inside it (like the Resurrections poster). */
export const PillCapsule = ({ pill }: PillCapsuleProps) => {
  const id = useId();
  const tone = PILL_TONE[pill];
  const { width, height } = PILL_VIEWBOX;
  const { highlight } = PILL_DRAWING;
  const radius = height / 2;
  const rowHeight = height / (PILL_CODE.rows - 1);
  const columns = useMemo(
    () => pillCodeColumns(PILL_CODE.seeds[pill], PILL_CODE.columns, PILL_CODE.rows),
    [pill],
  );

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="block size-full overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tone.light} />
          <stop offset={PILL_DRAWING.baseStop} stopColor={tone.base} />
          <stop offset="1" stopColor={tone.dark} />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <rect width={width} height={height} rx={radius} />
        </clipPath>
      </defs>
      <rect width={width} height={height} rx={radius} fill={`url(#${id}-body)`} />
      <g
        clipPath={`url(#${id}-clip)`}
        fill={tone.glyph}
        fontFamily="ui-monospace, monospace"
        fontSize={rowHeight}
      >
        {columns.map((glyphs, column) => (
          <g
            key={column}
            className="pill-code-column"
            style={{
              ['--pill-fall' as string]: `${PILL_CODE.fallS + column * PILL_CODE.fallStepS}s`,
            }}
            opacity={PILL_DRAWING.codeOpacity}
          >
            {[...glyphs, ...glyphs].map((glyph, row) => (
              <text
                key={row}
                x={((column + 0.5) * width) / PILL_CODE.columns}
                y={row * rowHeight}
                textAnchor="middle"
              >
                {glyph}
              </text>
            ))}
          </g>
        ))}
      </g>
      <line
        x1={width / 2}
        y1={height * PILL_DRAWING.seamInset}
        x2={width / 2}
        y2={height * (1 - PILL_DRAWING.seamInset)}
        stroke={tone.dark}
        strokeOpacity={PILL_DRAWING.seamOpacity}
        strokeWidth={PILL_DRAWING.seamWidth}
      />
      <rect
        x={width * highlight.x}
        y={height * highlight.y}
        width={width * highlight.width}
        height={height * highlight.height}
        rx={(height * highlight.height) / 2}
        fill="white"
        fillOpacity={highlight.opacity}
      />
    </svg>
  );
};
