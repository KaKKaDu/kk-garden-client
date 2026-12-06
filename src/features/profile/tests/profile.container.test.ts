import { describe, expect, it } from '@jest/globals';
import { getProfileService } from '@/services/profile/profile.container';
import { ProfileService } from '@/services/profile/profile.service';

describe('getProfileService', () => {
  it('returns a ProfileService', () => {
    expect(getProfileService()).toBeInstanceOf(ProfileService);
  });

  it('returns the same instance every time', () => {
    expect(getProfileService()).toBe(getProfileService());
  });
});
