import { lazy, type ComponentProps, type ComponentType } from 'react';
import type { QrCode } from './QrCode';

/**
 * Only the open blue pill shows the code, so its library stays out of the home page's first load.
 * A failed download (new deploy, bad network) shows no code instead of taking the page down.
 */
export const LazyQrCode = lazy<ComponentType<ComponentProps<typeof QrCode>>>(() =>
  import('./QrCode')
    .then((module) => ({ default: module.QrCode }))
    .catch(() => ({ default: () => null })),
);
