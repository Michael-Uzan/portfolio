import { Button } from '@/components/ui/button';
import { PWA_TEXT } from '@/consts/pwa.consts';
import { useInstallPrompt } from './useInstallPrompt';
import { useOfflineReady } from './useOfflineReady';

/** Footer note that the site is cached, plus Install where the browser offers it. Silent until true. */
export const OfflineBadge = () => {
  const ready = useOfflineReady();
  const { canInstall, install } = useInstallPrompt();

  if (!ready) {
    return null;
  }

  return (
    <p className="flex items-center gap-3 font-terminal text-lg text-matrix">
      <span>
        <span aria-hidden="true" className="text-red-400">
          {PWA_TEXT.badgeDot}{' '}
        </span>
        {PWA_TEXT.badge}
      </span>
      {canInstall ? (
        <Button
          variant="ghost"
          size="none"
          onClick={install}
          className="rounded-sm px-2 font-terminal text-lg text-matrix underline underline-offset-4 hover:bg-matrix/15 hover:text-matrix dark:hover:bg-matrix/15"
        >
          {PWA_TEXT.install}
        </Button>
      ) : null}
    </p>
  );
};
