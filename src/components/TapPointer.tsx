import { Pointer } from 'lucide-react';
import { TAP_POINTER } from '@/config/tapHint.config';

/** Fills its positioned parent with a pulsing ring and a tapping finger. Decorative. */
export const TapPointer = () => {
  return (
    <>
      <span className="tap-hint-ring absolute inset-0 rounded-full border-2 border-matrix shadow-[0_0_16px_rgb(74_222_128/0.7)]" />
      <Pointer
        aria-hidden="true"
        size={TAP_POINTER.iconSizePx}
        className="tap-hint-finger absolute right-[6%] bottom-[6%] text-matrix drop-shadow-[0_0_6px_rgb(74_222_128)]"
      />
    </>
  );
};
