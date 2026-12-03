export const HULL_LEVEL = { ok: 'ok', warn: 'warn', danger: 'danger' } as const;

export const HULL_LEVEL_CLASS = {
  ok: 'bg-matrix-neon shadow-[0_0_6px_var(--color-matrix-neon)]',
  warn: 'bg-warn shadow-[0_0_6px_var(--color-warn)]',
  danger: 'bg-alert shadow-[0_0_6px_var(--color-alert)]',
} as const;
