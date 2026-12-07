import { describe, expect, it } from '@jest/globals';
import { getGardenSharingService } from '@/services/garden-sharing/garden-sharing.container';
import { GardenSharingService } from '@/services/garden-sharing/garden-sharing.service';

describe('getGardenSharingService', () => {
  it('returns one GardenSharingService', () => {
    expect(getGardenSharingService()).toBeInstanceOf(GardenSharingService);
    expect(getGardenSharingService()).toBe(getGardenSharingService());
  });
});
