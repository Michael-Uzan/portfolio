import { useMemo } from 'react';
import { QR_QUIET_MODULES } from '@/config/choosePill.config';
import { SITE_URL } from '@/consts/links.consts';
import { PILL_TONE } from './choosePill.styles';
import { qrPath } from './choosePill.utils';

interface QrCodeProps {
  label: string;
}

/**
 * The site link as a QR code, for sharing phone to phone. Dark modules on a light tile with a quiet
 * zone: cameras read inverted or low-contrast codes badly.
 */
export const QrCode = ({ label }: QrCodeProps) => {
  const { size, d } = useMemo(() => qrPath(SITE_URL), []);

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`${-QR_QUIET_MODULES} ${-QR_QUIET_MODULES} ${size + 2 * QR_QUIET_MODULES} ${size + 2 * QR_QUIET_MODULES}`}
      shapeRendering="crispEdges"
      className="size-24 rounded-sm bg-blue-100 shadow-[0_0_14px_rgb(59_130_246/0.5)]"
    >
      <path d={d} fill={PILL_TONE.blue.dark} />
    </svg>
  );
};
