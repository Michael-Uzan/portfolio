/** `https://www.linkedin.com/in/name/` → `in/name`. */
export function linkedinHandle(href: string): string {
  return href.replace(/^https?:\/\/(www\.)?linkedin\.com\//, '').replace(/\/$/, '');
}
