/** Runs `callback` after the page has loaded and the browser is idle, so background work never competes with it. */
export function whenPageIdle(callback: () => void): void {
  const onIdle = () => {
    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(callback);

      return;
    }
    // Safari has no requestIdleCallback.
    setTimeout(callback, 1);
  };
  if (document.readyState === 'complete') {
    onIdle();

    return;
  }
  window.addEventListener('load', onIdle, { once: true });
}
