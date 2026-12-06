import { describe, expect, it } from '@jest/globals';
import { profileRoutePaths } from '@/features/profile/constants/profile-route.constants';

describe('profileRoutePaths', () => {
  it('has the edit and delete account pages under /profile', () => {
    expect(profileRoutePaths).toEqual({
      edit: '/profile',
      deleteAccount: '/profile/delete-account',
    });
  });
});
