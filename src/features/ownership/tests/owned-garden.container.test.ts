import { describe, expect, it } from '@jest/globals';
import { getOwnedGardenService } from '@/services/owned-garden/owned-garden.container';
import { OwnedGardenService } from '@/services/owned-garden/owned-garden.service';

describe('getOwnedGardenService', () => {
  it('returns one OwnedGardenService', () => {
    expect(getOwnedGardenService()).toBeInstanceOf(OwnedGardenService);
    expect(getOwnedGardenService()).toBe(getOwnedGardenService());
  });
});
