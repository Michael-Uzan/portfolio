/** False when the clipboard is missing (insecure context, old browser) or the write is refused. */
export async function copyText(text: string): Promise<boolean> {
  // The DOM types say always present; it is missing outside secure contexts.
  const clipboard = navigator.clipboard as Clipboard | undefined;
  if (!clipboard) {
    return false;
  }
  try {
    await clipboard.writeText(text);

    return true;
  } catch {
    return false;
  }
}
