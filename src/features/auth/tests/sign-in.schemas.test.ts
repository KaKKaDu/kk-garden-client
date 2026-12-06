import { describe, expect, it } from '@jest/globals';
import { signInEmailSchema, signInOtpSchema } from '../schemas/sign-in.schemas';

const emailMessage = (email: string) => {
  const result = signInEmailSchema.safeParse({ email });
  return result.success ? null : result.error.issues[0].message;
};
const otpMessage = (otp: string) => {
  const result = signInOtpSchema.safeParse({ otp });
  return result.success ? null : result.error.issues[0].message;
};

describe('sign-in schemas', () => {
  it('accepts a normal email address', () => {
    expect(emailMessage('rose@example.com')).toBeNull();
  });

  it('refuses an empty or broken email address', () => {
    for (const email of ['', 'rose', 'rose@', '@example.com', 'rose @example.com']) {
      expect(emailMessage(email)).toBe('Enter a valid email address.');
    }
  });

  it('accepts a six digit code, including leading zeros', () => {
    expect(otpMessage('012345')).toBeNull();
  });

  it('refuses codes that are too short or too long', () => {
    expect(otpMessage('12345')).toBe('Enter the 6-digit code.');
    expect(otpMessage('1234567')).toBe('Enter the 6-digit code.');
  });

  it('refuses letters, spaces and empty codes', () => {
    for (const otp of ['12a456', '123 45', ' 123456', '']) {
      expect(otpMessage(otp)).toBe('Enter the 6-digit code.');
    }
  });
});
