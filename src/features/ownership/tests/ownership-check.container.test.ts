import { describe, expect, it } from '@jest/globals';
import { getOwnershipCheckService } from '@/services/ownership-check/ownership-check.container';
import { OwnershipCheckService } from '@/services/ownership-check/ownership-check.service';

describe('getOwnershipCheckService', () => {
  it('returns one OwnershipCheckService', () => {
    expect(getOwnershipCheckService()).toBeInstanceOf(OwnershipCheckService);
    expect(getOwnershipCheckService()).toBe(getOwnershipCheckService());
  });
});
