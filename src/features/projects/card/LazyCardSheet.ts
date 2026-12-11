import { lazy, type ComponentProps, type ComponentType } from 'react';
import type { CardSheet } from './CardSheet';

function loadCardSheet() {
  return import('./CardSheet');
}

/** Starts the download as the finger goes down, so the sheet is there by the time the tap lands. */
export function preloadCardSheet(): void {
  // A failure is handled by the lazy component below.
  loadCardSheet().catch(() => undefined);
}

/**
 * Only phones open the sheet, so its drawer library stays out of the home page's first load.
 * A failed download (new deploy, bad network) shows no sheet instead of taking the page down;
 * a second tap on the tile still opens the project page.
 */
export const LazyCardSheet = lazy<ComponentType<ComponentProps<typeof CardSheet>>>(() =>
  loadCardSheet()
    .then((module) => ({ default: module.CardSheet }))
    .catch(() => ({ default: () => null })),
);
