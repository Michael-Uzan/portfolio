export const HULL_LEVEL = { ok: 'ok', warn: 'warn', danger: 'danger' } as const;

export const HULL_LEVEL_CLASS = {
  ok: 'bg-matrix shadow-[0_0_6px_var(--color-matrix)]',
  warn: 'bg-[#ff9f1a] shadow-[0_0_6px_#ff9f1a]',
  danger: 'bg-[#ff2a2a] shadow-[0_0_6px_#ff2a2a]',
} as const;
