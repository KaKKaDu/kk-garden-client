import { describe, expect, it, jest } from '@jest/globals';
import { OwnershipCheckService } from '@/services/ownership-check/ownership-check.service';
import { fail, ok, verifyResponse } from './ownership-fixtures';

describe('OwnershipCheckService', () => {
  it('returns the check from the repository', async () => {
    const result = ok(verifyResponse('success'));
    const repository = { checkOwnership: jest.fn(async () => result) };

    expect(await new OwnershipCheckService(repository as never).checkOwnership()).toBe(result);
  });

  it('returns a failure from the repository', async () => {
    const failure = fail('Unauthorized', 401);
    const repository = { checkOwnership: jest.fn(async () => failure) };

    expect(await new OwnershipCheckService(repository as never).checkOwnership()).toBe(failure);
  });
});
