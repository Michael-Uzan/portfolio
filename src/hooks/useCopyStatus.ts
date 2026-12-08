import { useEffect, useRef, useState } from 'react';
import { COPY } from '@/config/copy.config';
import { COPY_STATUS } from '@/consts/copy.consts';
import type { CopyStatus } from '@/types/copy.types';
import { copyText } from '@/utils/clipboard.utils';

/**
 * Copies text and keeps a short-lived status: it resets to idle `COPY.copiedMs` after the last copy.
 * `report` sets a status without copying (a native share that already succeeded).
 */
export function useCopyStatus(): {
  status: CopyStatus;
  copy: (text: string) => void;
  report: (status: CopyStatus) => void;
} {
  const [status, setStatus] = useState<CopyStatus>(COPY_STATUS.idle);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    return () => {
      clearTimeout(timer.current);
    };
  }, []);

  const report = (next: CopyStatus) => {
    setStatus(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setStatus(COPY_STATUS.idle);
    }, COPY.copiedMs);
  };

  const copy = (text: string) => {
    void copyText(text).then((copied) => {
      report(copied ? COPY_STATUS.copied : COPY_STATUS.failed);
    });
  };

  return { status, copy, report };
}
