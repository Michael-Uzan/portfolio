import { describe, expect, it } from 'vitest';
import { CONNECTION_STATUS } from '@/consts/pwa.consts';
import { nextConnectionStatus } from './useConnectionMessage.utils';

const { hidden, lost, reconnected } = CONNECTION_STATUS;

describe('nextConnectionStatus', () => {
  it.each([
    [hidden, false, lost],
    [lost, false, lost],
    [lost, true, reconnected],
    [reconnected, true, reconnected],
    [reconnected, false, lost],
    [hidden, true, hidden],
  ])('from %s with online=%s gives %s', (current, online, expected) => {
    expect(nextConnectionStatus(current, online)).toBe(expected);
  });
});
