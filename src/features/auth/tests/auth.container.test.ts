import { describe, expect, it } from '@jest/globals';
import { getAuthService } from '@/services/auth/auth.container';
import { AuthService } from '@/services/auth/auth.service';

describe('getAuthService', () => {
  it('returns an AuthService', () => {
    expect(getAuthService()).toBeInstanceOf(AuthService);
  });

  it('returns the same instance every time', () => {
    expect(getAuthService()).toBe(getAuthService());
  });
});
