import { describe, expect, it } from '@jest/globals';
import {
  formatPasskeyCreatedAt,
  getPasskeyDisplayName,
} from '@/features/auth/utils/passkey-display.utils';

const fallback = (createdAt: string): string => `Passkey ${createdAt}`;

describe('passkey display helpers', () => {
  it('formats the creation date as dd.mm.yyyy', () => {
    expect(formatPasskeyCreatedAt(new Date('2026-12-09T12:00:00Z'))).toBe('09.12.2026');
  });

  it('accepts an ISO string', () => {
    expect(formatPasskeyCreatedAt('2026-01-31T12:00:00Z')).toBe('31.01.2026');
  });

  it('returns an empty string for an invalid date', () => {
    expect(formatPasskeyCreatedAt('not a date')).toBe('');
  });

  it('uses the trimmed passkey name', () => {
    expect(getPasskeyDisplayName({ name: '  Laptop ', createdAt: new Date() }, fallback)).toBe(
      'Laptop',
    );
  });

  it('falls back to the creation date when the name is missing or blank', () => {
    const createdAt: Date = new Date('2026-12-09T12:00:00Z');

    expect(getPasskeyDisplayName({ createdAt }, fallback)).toBe('Passkey 09.12.2026');
    expect(getPasskeyDisplayName({ name: '   ', createdAt }, fallback)).toBe('Passkey 09.12.2026');
  });
});
