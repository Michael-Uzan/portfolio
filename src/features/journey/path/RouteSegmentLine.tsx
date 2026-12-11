import { BINARY, BINARY_STYLE } from '@/config/binary.config';
import { ROUTE_DASH } from '@/config/journey.config';
import type { RouteSegment } from '../route/route.types';
import { binaryDigits } from '@/utils/binary.utils';
import { dashStart, segmentTextLayout } from '../route/route.utils';

interface RouteSegmentLineProps {
  segment: RouteSegment;
  /** Static full binary (reduced motion). With motion the scroll frame writes digits and dash start. */
  visited: boolean;
}

// The scroll frame rewrites these attributes imperatively: keep props value-stable across
// re-renders (only the route or reduced motion may change them).
export const RouteSegmentLine = ({ segment, visited }: RouteSegmentLineProps) => {
  const shown = visited ? segment.digits : 0;
  const start = dashStart(segment, shown);
  const layout = segmentTextLayout(segment);
  const rotate = `rotate(${layout.rotateDeg} ${segment.from.x} ${segment.from.y})`;
  const textLength = shown > 0 ? shown * BINARY.charPx : undefined;

  return (
    <g>
      <line
        data-dash
        x1={start.x}
        y1={start.y}
        x2={segment.to.x}
        y2={segment.to.y}
        className="stroke-matrix/25"
        strokeWidth={1.5}
        strokeDasharray={ROUTE_DASH}
        strokeLinecap="round"
      />
      <text
        data-binary
        x={segment.from.x}
        y={segment.from.y}
        dx={layout.dx}
        textAnchor={layout.anchor}
        dominantBaseline="central"
        transform={rotate}
        textLength={textLength}
        lengthAdjust="spacing"
        className="fill-matrix font-terminal"
        style={BINARY_STYLE}
      >
        {binaryDigits(shown)}
      </text>
    </g>
  );
};
