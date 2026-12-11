/** A code line that is only a comment (`// …` or `# …`), shown dimmed. */
export function isCommentLine(line: string): boolean {
  const trimmed = line.trimStart();

  return trimmed.startsWith('//') || trimmed.startsWith('#');
}

/** The lines of a code excerpt. */
export function codeLines(code: string): string[] {
  return code.split('\n');
}
