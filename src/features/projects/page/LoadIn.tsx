import { RainDecode } from '@/components/RainDecode';
import { PAGE_LOAD } from '@/config/projects.config';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { LOAD_PHASE } from '../projects.consts';
import { loadBarText } from './loadIn.utils';
import { useLoadIn } from './useLoadIn';

interface LoadInProps {
  slug: string;
}

/** A black screen that "loads the program", then rain decodes the page underneath. Reduced motion: nothing. */
export const LoadIn = ({ slug }: LoadInProps) => {
  const { phase, filled } = useLoadIn(!usePrefersReducedMotion());
  if (phase === LOAD_PHASE.done) {
    return null;
  }

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-10">
      <RainDecode durationS={PAGE_LOAD.decodeS} delayS={PAGE_LOAD.barS} />
      {phase === LOAD_PHASE.loading ? (
        <p className="absolute top-6 left-1/2 -translate-x-1/2 rounded-md border border-dashed border-matrix/50 bg-black/80 px-3 py-0.5 font-terminal text-lg whitespace-nowrap text-matrix">
          {loadBarText(slug, filled)}
        </p>
      ) : null}
    </div>
  );
};
