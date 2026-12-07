import { ROUTES } from '@/routes/routes.consts';

/** `https://www.linkedin.com/in/name/` → `in/name`. */
export function linkedinHandle(href: string): string {
  return href.replace(/^https?:\/\/(www\.)?linkedin\.com\//, '').replace(/\/$/, '');
}

/** Home page + section hash, so the link still works from pages without the section (404). */
export function sectionLocation(id: string): { pathname: string; hash: string } {
  return { pathname: ROUTES.home, hash: id };
}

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
