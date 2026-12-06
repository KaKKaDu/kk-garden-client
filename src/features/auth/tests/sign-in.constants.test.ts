import { describe, expect, it } from '@jest/globals';
import { signInOtpLength } from '../constants/sign-in.constants';

describe('signInOtpLength', () => {
  it('asks for six digit codes', () => {
    expect(signInOtpLength).toBe(6);
  });
});
