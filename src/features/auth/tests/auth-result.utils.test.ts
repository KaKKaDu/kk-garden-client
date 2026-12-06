import { describe, expect, it } from '@jest/globals';
import { getAuthOperationErrorMessage } from '../utils/auth-result.utils';
import { fail, ok } from './auth-mocks';

describe('getAuthOperationErrorMessage', () => {
  it('returns null for a success', () => {
    expect(getAuthOperationErrorMessage(ok(), 'fallback')).toBeNull();
  });

  it('returns the first error message', () => {
    const result = {
      success: false as const,
      errors: [new Error('Invalid code'), new Error('Second')] as never,
    };

    expect(getAuthOperationErrorMessage(result, 'fallback')).toBe('Invalid code');
  });

  it('uses the fallback when the failure has no error', () => {
    expect(getAuthOperationErrorMessage(fail(), 'Please try again.')).toBe('Please try again.');
  });

  it('keeps an empty error message instead of the fallback', () => {
    expect(getAuthOperationErrorMessage(fail(''), 'fallback')).toBe('');
  });
});
