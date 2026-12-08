import { TapPointer } from '@/components/TapPointer';

/** Sits inside a cluster, so it drifts with it. */
export const TapHint = ({ label }: { label: string }) => {
  return (
    <span aria-hidden="true" data-tap-hint className="pointer-events-none absolute inset-0">
      <TapPointer />
      <span className="absolute top-full left-1/2 mt-1 -translate-x-1/2 font-terminal text-lg whitespace-nowrap text-matrix">
        {label}
      </span>
    </span>
  );
};
