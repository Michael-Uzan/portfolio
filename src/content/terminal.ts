import type { TerminalLines } from '@/types/terminal.types';

/** What the home terminal types out. A '' entry is a blank line. */
export const terminalLines: TerminalLines = [
  'Wake up, Visitor...',
  'The Matrix has you... ',
  // 'AI agents are hallucinating...',
  // 'Your AI agents are hallucinating...',
  'Follow the white rabbit.',
  '',
  "Knock, knock, Let's build something.",
  // 'Knock, knock. Got a bug?',
  // '> whoami',
  // 'michael-uzan',
  // '> cat role.txt',
  // 'Full-Stack & Agentic AI Engineer',
  // '> ls skills/',
  // 'react  typescript  node  agents  rag',
  // '> sudo hire michael',
];

/** Phrases shown in white inside the terminal. */
export const terminalHighlights: readonly string[] = ['white rabbit'];
