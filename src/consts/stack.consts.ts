/** Order here is the order of the groups on the win screen. */
export const STACK_CATEGORY = {
  ai: 'ai',
  frontend: 'frontend',
  backend: 'backend',
  workflow: 'workflow',
  languages: 'languages',
} as const;

export const STACK_CATEGORIES = Object.values(STACK_CATEGORY);
