import { lazy } from 'react';

/**
 * The quote sits at the very bottom of the page, but the footer is part of the entry chunk.
 * Loading it separately keeps its code out of what the first paint has to wait for.
 */
export const LazyFooterQuote = lazy(() =>
  import('./FooterQuote').then((module) => ({ default: module.FooterQuote })),
);
