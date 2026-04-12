import { describe, expect, it } from 'vitest';

import { minutesToLabel, normalizeLocalDateKey } from './dates';

describe('dates', () => {
  it('normalizes Date input into a local YYYY-MM-DD key', () => {
    expect(normalizeLocalDateKey(new Date(2026, 3, 12, 9, 15))).toBe('2026-04-12');
  });

  it('normalizes numeric timestamps into a local YYYY-MM-DD key', () => {
    const timestamp = new Date(2026, 3, 13, 0, 5).getTime();
    expect(normalizeLocalDateKey(timestamp)).toBe('2026-04-13');
  });

  it('formats reminder labels with zero padding', () => {
    expect(minutesToLabel(8, 5)).toBe('08:05');
  });
});
