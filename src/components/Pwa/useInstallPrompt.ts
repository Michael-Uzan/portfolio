import { useEffect, useRef, useState } from 'react';
import type { BeforeInstallPromptEvent, InstallPrompt } from '@/types/pwa.types';

/**
 * Keeps the browser's install prompt for a button. `canInstall` is true only in browsers that offer one
 * (not iPhone, Safari, Firefox) and only until it is used or the site is installed.
 */
export function useInstallPrompt(): InstallPrompt {
  const saved = useRef<BeforeInstallPromptEvent | null>(null);
  const [canInstall, setCanInstall] = useState(false);

  useEffect(() => {
    const onOffer = (event: Event) => {
      // Stops the browser's own mini-infobar; the footer button is the only entry point.
      event.preventDefault();
      saved.current = event as BeforeInstallPromptEvent;
      setCanInstall(true);
    };
    const onInstalled = () => {
      saved.current = null;
      setCanInstall(false);
    };
    window.addEventListener('beforeinstallprompt', onOffer);
    window.addEventListener('appinstalled', onInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', onOffer);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = () => {
    const offer = saved.current;
    if (!offer) {
      return;
    }
    // A prompt can be shown once, whatever the visitor answers.
    saved.current = null;
    void offer.prompt();
    void offer.userChoice.then(() => {
      setCanInstall(false);
    });
  };

  return { canInstall, install };
}
