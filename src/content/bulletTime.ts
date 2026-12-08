import { CONTACT_EMAIL } from '@/consts/links.consts';
import type { TerminalBlock } from '@/types/bulletTime.types';

/** The ghost hint labels: before the first stop, then before the second. */
export const tapHintLabels = { first: 'click to stop', again: 'click again' } as const;

export const introBlock: TerminalBlock = {
  id: 'intro',
  lines: [
    'wake up, visitor...',
    'stop the bullets.',
    'learn about me.',
    '',
    'click, click. stop them.',
  ],
};

/** Shown in this order, one per stopped bullet. Lines must fit the terminal (see BULLET_TERMINAL). */
export const terminalBlocks: readonly TerminalBlock[] = [
  {
    id: 'whoami',
    lines: [
      '$ whoami',
      'michael uzan. left the matrix.',
      'team player. very curious.',
      'friendly. up for small talk.',
      'songs and lunch tips? ask me.',
    ],
  },
  {
    id: 'role',
    lines: [
      '$ cat role.txt',
      'full-stack & agentic ai engineer.',
      'multi-agent orchestration.',
      'llm-powered automation.',
      'event-driven microservices.',
      'pixel perfect figma. really.',
    ],
  },
  {
    id: 'skills',
    lines: [
      '$ ls skills/',
      'front/ react ts redux chakra css',
      'back/  node graphql mongodb sql',
      'ai/    claude agents rag mcp',
      'tools/ nx vite vitest git',
      'vibes/ cook music swim meditate',
      '...    (ask nicely)',
    ],
  },
  {
    id: 'education',
    lines: [
      '$ git add education',
      'bsc/ ben-gurion university',
      'fullstack/ coding academy',
      'autodidact/ books youtube docs',
      'claude-code/ daily driver',
    ],
  },
  {
    id: 'experience',
    lines: [
      '$ npm run experience',
      'gaming industry',
      'startup',
      'corporate',
      'fintech',
      'e-commerce',
      '6 years many stacks',
    ],
  },
  {
    id: 'coffee',
    lines: ['$ which coffee', '/usr/bin/espresso', 'required dependency!', 'no coffee, no commit.'],
  },
  {
    id: 'bugs',
    lines: ['$ sudo rm -rf bugs/', 'permission denied!', 'bugs are features.', 'ask product.'],
  },
  {
    id: 'hire',
    lines: [
      '$ sudo hire michael',
      '[sudo] password for visitor:',
      '********',
      CONTACT_EMAIL,
      '',
      'you stopped them all.',
      'you are waking up.',
      'keep following the rabbit.',
    ],
  },
];
