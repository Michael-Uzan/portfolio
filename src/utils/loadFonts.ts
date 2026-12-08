/** Resolves once every family has loaded or failed, so a bad font never blocks the caller. */
export async function loadFonts(families: readonly string[]): Promise<void> {
  await Promise.allSettled(families.map((family) => document.fonts.load(`1em "${family}"`)));
}
