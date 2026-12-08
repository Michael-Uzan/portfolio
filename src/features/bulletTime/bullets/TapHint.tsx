import { useEffect, useState } from 'react';
import { TapPointer } from '@/components/TapPointer';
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
      <TapPointer />
      <span className="absolute top-full left-1/2 mt-1 -translate-x-1/2 font-terminal text-lg whitespace-nowrap text-matrix">
        {tapHintLabel}
      </span>
    </span>
  );
};
