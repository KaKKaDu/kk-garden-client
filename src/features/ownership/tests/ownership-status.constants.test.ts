import { describe, expect, it } from '@jest/globals';
import { ownershipStatuses } from '@/features/ownership/constants/ownership-status.constants';

describe('ownershipStatuses', () => {
  it('lists the check states in order', () => {
    expect(ownershipStatuses).toEqual(['idle', 'loading', 'assigned', 'not-assigned', 'error']);
  });
});
