import { describe, expect, it } from '@jest/globals';
import { authRoutePaths } from '../constants/auth-route.constants';

describe('authRoutePaths', () => {
  it('points home to the site root', () => {
    expect(authRoutePaths.main).toBe('/');
  });

  it('points sign-in to its own page', () => {
    expect(authRoutePaths.signIn).toBe('/sign-in');
  });
});
