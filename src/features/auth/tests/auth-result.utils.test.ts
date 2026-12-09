import { describe, expect, it } from '@jest/globals';
import {
  getAuthOperationErrorCode,
  getAuthOperationErrorMessage,
} from '../utils/auth-result.utils';
import { AppError } from '@kk-garden/shared/errors';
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

  it('reads the error code from the failure context', () => {
    const failure = {
      success: false as const,
      errors: [new AppError({ status: 400, message: 'x', context: { code: 'AUTH_CANCELLED' } })],
    };

    expect(getAuthOperationErrorCode(failure)).toBe('AUTH_CANCELLED');
  });

  it('returns no code for a success or a failure without one', () => {
    expect(getAuthOperationErrorCode(ok())).toBeNull();
    expect(getAuthOperationErrorCode(fail('x'))).toBeNull();
  });
});
