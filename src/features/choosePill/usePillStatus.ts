import { useState } from 'react';
import { choosePill } from '@/content/choosePill';
import { COPY_STATUS } from '@/consts/copy.consts';
import { useCopyStatus } from '@/hooks/useCopyStatus';
import { PILL_STATUS } from './choosePill.consts';
import type { PillStatus } from './choosePill.types';

/**
 * The panel's one status line. `copy` copies text and, on success, prints `done`; `show` prints a
 * line without copying. Either clears after `COPY.copiedMs`; a failed copy prints `> copy failed`.
 */
export function usePillStatus(): {
  line: string;
  copy: (text: string, done: PillStatus) => void;
  show: (done: PillStatus) => void;
} {
  const { status, copy: copyText, report } = useCopyStatus();
  const [done, setDone] = useState<PillStatus>(PILL_STATUS.linkCopied);

  const copy = (text: string, next: PillStatus) => {
    setDone(next);
    copyText(text);
  };

  const show = (next: PillStatus) => {
    setDone(next);
    report(next === PILL_STATUS.failed ? COPY_STATUS.failed : COPY_STATUS.copied);
  };

  const lines = {
    [COPY_STATUS.idle]: '',
    [COPY_STATUS.copied]: choosePill.status[done],
    [COPY_STATUS.failed]: choosePill.status.failed,
  };

  return { line: lines[status], copy, show };
}
