/**
 * Lines of command output: everything after a `$ command` line, up to and including the first
 * blank line, except what the visitor "types" (masked lines). A real terminal prints output at
 * once; only the command, typed input and any closing text after the blank line are typed.
 */
export function outputLineIndexes(lines: readonly string[], prompt: string): ReadonlySet<number> {
  const output = new Set<number>();
  if (!lines[0]?.startsWith(prompt)) {
    return output;
  }
  for (let index = 1; index < lines.length; index += 1) {
    if (!isMaskedLine(lines[index] ?? '')) {
      output.add(index);
    }
    if (lines[index] === '') {
      break;
    }
  }

  return output;
}

/** A password-style line (only asterisks). It is shown on screen but skipped for screen readers. */
export function isMaskedLine(line: string): boolean {
  return /^\*+$/.test(line);
}

/** Lines the visitor "types" in answer to the command (a password): typed slowly, like the command itself. */
export function typedInputLineIndexes(lines: readonly string[]): ReadonlySet<number> {
  const typed = new Set<number>();
  lines.forEach((line, index) => {
    if (isMaskedLine(line)) {
      typed.add(index);
    }
  });

  return typed;
}
