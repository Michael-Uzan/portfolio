/** Screenshot path for the five-phone suite; `mobile-check` reads everything in this folder. */
export function shotPath(project: string, name: string): string {
  return `test-results/mobile/${project.replaceAll(/\W+/g, '-')}--${name}.png`;
}
