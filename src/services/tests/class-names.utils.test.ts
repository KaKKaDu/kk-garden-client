import { describe, expect, it } from '@jest/globals';
import { cn } from '@/utils/class-names.utils';

describe('cn', () => {
  it('joins class names with spaces', () => {
    expect(cn('a', 'b')).toBe('a b');
  });

  it('drops false, null and undefined values', () => {
    expect(cn('a', false, null, undefined, 'b')).toBe('a b');
  });

  it('reads objects and arrays', () => {
    expect(cn({ a: true, b: false }, ['c', ['d']])).toBe('a c d');
  });

  it('lets a later Tailwind class win over a conflicting one', () => {
    expect(cn('p-2 text-red-500', 'p-4')).toBe('text-red-500 p-4');
  });

  it('returns an empty string for nothing', () => {
    expect(cn()).toBe('');
  });
});
