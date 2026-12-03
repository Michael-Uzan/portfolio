import { cn } from '@/lib/utils';

interface HovercraftShipProps {
  className?: string;
}

/** `size-auto` opts out of the Button's `[&_svg]:size-4` rule (the arena is a Button). */
export const HovercraftShip = ({ className }: HovercraftShipProps) => {
  return (
    <svg
      viewBox="0 0 100 124"
      aria-hidden="true"
      className={cn('block size-auto w-full', className)}
    >
      <path
        d="M38 46 L18 40 M62 46 L82 40 M38 58 L14 58 M62 58 L86 58 M40 70 L20 76 M60 70 L80 76"
        stroke="#7d9188"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <rect x="24" y="26" width="52" height="6" rx="2" fill="#3d4a44" />
      <rect x="24" y="90" width="52" height="6" rx="2" fill="#3d4a44" />
      <path d="M50 4 C60 14 66 30 66 60 L64 110 H36 L34 60 C34 30 40 14 50 4 Z" fill="#6a7670" />
      <path d="M50 4 C60 14 66 30 66 60 L64 110 H50 Z" fill="#525d58" />
      <rect x="42" y="46" width="16" height="2" fill="#2b3a33" />
      <rect x="42" y="64" width="16" height="2" fill="#2b3a33" />
      <rect x="42" y="82" width="16" height="2" fill="#2b3a33" />
      <rect x="46" y="18" width="8" height="14" rx="3" className="fill-matrix-neon" />
      <rect x="47" y="19" width="2" height="8" className="fill-matrix-bright" />
      {[
        [24, 29, 8],
        [76, 29, 8],
        [22, 93, 8],
        [78, 93, 8],
        [22, 112, 7],
        [78, 112, 7],
      ].map(([cx = 0, cy = 0, r = 0]) => (
        <g key={`${cx}-${cy}`} className="si-pulse">
          <circle cx={cx} cy={cy} r={r} fill="#2b3a33" stroke="#7fd6e8" strokeWidth="3" />
          <circle cx={cx} cy={cy} r={r * 0.35} fill="#7fd6e8" />
        </g>
      ))}
    </svg>
  );
};
