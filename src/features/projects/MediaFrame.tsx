import type { ReactNode } from 'react';

interface MediaFrameProps {
  /** Short address-bar text, e.g. `terminal · npm run demo`. */
  label: string;
  children: ReactNode;
}

/** A small browser/terminal window around a screenshot or a replay. */
export const MediaFrame = ({ label, children }: MediaFrameProps) => {
  return (
    <div className="overflow-hidden rounded-md border border-matrix/30 bg-black/60">
      <div className="flex items-center gap-1.5 border-b border-matrix/20 px-2 py-1">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-matrix/60" />
        <span aria-hidden="true" className="size-1.5 rounded-full bg-matrix/40" />
        <span aria-hidden="true" className="size-1.5 rounded-full bg-matrix/20" />
        <span className="ml-1 truncate font-terminal text-xs text-neutral-400">{label}</span>
      </div>
      {children}
    </div>
  );
};
