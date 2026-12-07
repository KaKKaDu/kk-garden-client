import { describe, expect, it, jest } from '@jest/globals';
import { OwnedGardenService } from '@/services/owned-garden/owned-garden.service';
import { fail, garden, gardenResponse, ok } from './ownership-fixtures';

describe('OwnedGardenService', () => {
  it('returns the garden from the repository', async () => {
    const result = ok(gardenResponse([garden()]));
    const repository = { getOwnedGarden: jest.fn(async () => result) };

    expect(await new OwnedGardenService(repository as never).getOwnedGarden()).toBe(result);
  });

  it('returns a failure from the repository', async () => {
    const failure = fail('Not found', 404);
    const repository = { getOwnedGarden: jest.fn(async () => failure) };

    expect(await new OwnedGardenService(repository as never).getOwnedGarden()).toBe(failure);
  });
});
