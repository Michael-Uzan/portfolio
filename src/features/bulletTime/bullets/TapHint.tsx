import { Pointer } from 'lucide-react';
import { useEffect, useState } from 'react';
import { TAP_HINT } from '@/config/bulletTime.config';
import { tapHintLabel } from '@/content/bulletTime';

/** Sits inside a cluster, so it drifts with it. Shows itself after the visitor has idled a moment. */
export const TapHint = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setVisible(true);
    }, TAP_HINT.idleDelayMs);

    return () => {
      window.clearTimeout(id);
    };
  }, []);

  return (
    <span
      aria-hidden="true"
      data-tap-hint
      className="pointer-events-none absolute inset-0 transition-opacity"
      style={{ opacity: visible ? 1 : 0, transitionDuration: `${TAP_HINT.fadeInMs}ms` }}
    >
      <span className="tap-hint-ring absolute inset-0 rounded-full border-2 border-matrix shadow-[0_0_16px_rgb(74_222_128/0.7)]" />
      <Pointer
        size={TAP_HINT.iconSizePx}
        className="tap-hint-finger absolute right-[6%] bottom-[6%] text-matrix drop-shadow-[0_0_6px_rgb(74_222_128)]"
      />
      <span className="absolute top-full left-1/2 mt-1 -translate-x-1/2 font-terminal text-lg whitespace-nowrap text-matrix">
        {tapHintLabel}
      </span>
    </span>
  );
};
