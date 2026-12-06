import { describe, expect, it } from '@jest/globals';
import { AppError } from '@kk-garden/shared/errors';
import { getErrorMessage } from '@/utils/error-message.utils';

describe('getErrorMessage', () => {
  it('returns the message of an Error', () => {
    expect(getErrorMessage(new Error('Clipboard blocked'), 'fallback')).toBe('Clipboard blocked');
  });

  it('returns the message of an Error subclass', () => {
    expect(getErrorMessage(new AppError({ status: 400, message: 'Bad' }), 'fallback')).toBe('Bad');
  });

  it('keeps an empty message of an Error', () => {
    expect(getErrorMessage(new Error(''), 'fallback')).toBe('');
  });

  it('uses the fallback for values that are not errors', () => {
    expect(getErrorMessage('text', 'fallback')).toBe('fallback');
    expect(getErrorMessage({ message: 'look-alike' }, 'fallback')).toBe('fallback');
    expect(getErrorMessage(null, 'fallback')).toBe('fallback');
    expect(getErrorMessage(undefined, 'fallback')).toBe('fallback');
  });
});
