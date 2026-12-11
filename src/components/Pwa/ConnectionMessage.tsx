import type { RefObject } from 'react';
import { CONNECTION_MESSAGE_TEXT, CONNECTION_STATUS } from '@/consts/pwa.consts';
import { useInView } from '@/hooks/useInView';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/utils';
import {
  CONNECTION_MESSAGE_BASE,
  CONNECTION_MESSAGE_SLIDE,
  CONNECTION_MESSAGE_TONE,
} from './ConnectionMessage.styles';
import { useConnectionMessage } from './useConnectionMessage';

interface ConnectionMessageProps {
  /** The footer: the message steps aside there (it would cover the badge), but is still announced. */
  footerRef: RefObject<Element | null>;
}

/** A small terminal line that slides in when the connection drops, and again when it returns. */
export const ConnectionMessage = ({ footerRef }: ConnectionMessageProps) => {
  const status = useConnectionMessage();
  const footerInView = useInView(footerRef);
  const reducedMotion = usePrefersReducedMotion();
  const visible = status !== CONNECTION_STATUS.hidden;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 left-4 z-20 max-w-[calc(100vw-2rem)]"
    >
      {visible ? (
        <p
          className={
            footerInView
              ? 'sr-only'
              : cn(
                  CONNECTION_MESSAGE_BASE,
                  CONNECTION_MESSAGE_TONE[status],
                  reducedMotion ? null : CONNECTION_MESSAGE_SLIDE,
                )
          }
        >
          {CONNECTION_MESSAGE_TEXT[status]}
        </p>
      ) : null}
    </div>
  );
};
