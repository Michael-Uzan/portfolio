import { useEffect, useRef, useState } from 'react';
import { CONTACT_EMAIL } from '@/consts/links.consts';
import { FOOTER } from './footer.config';
import { COPY_STATUS } from './footer.consts';
import type { CopyStatus } from './footer.types';
import { copyText } from './footer.utils';

/** Copies the contact email; the status resets to idle `FOOTER.copiedMs` after the last copy. */
export function useCopyEmail(): { status: CopyStatus; copy: () => void } {
  const [status, setStatus] = useState<CopyStatus>(COPY_STATUS.idle);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    return () => {
      clearTimeout(timer.current);
    };
  }, []);

  const copy = () => {
    void copyText(CONTACT_EMAIL).then((copied) => {
      setStatus(copied ? COPY_STATUS.copied : COPY_STATUS.failed);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        setStatus(COPY_STATUS.idle);
      }, FOOTER.copiedMs);
    });
  };

  return { status, copy };
}
