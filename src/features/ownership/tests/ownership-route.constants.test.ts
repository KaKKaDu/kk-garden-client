import { describe, expect, it } from '@jest/globals';
import { ownershipRoutePaths } from '@/features/ownership/constants/ownership-route.constants';

describe('ownershipRoutePaths', () => {
  it('has the assignment and verification pages', () => {
    expect(ownershipRoutePaths).toEqual({ assign: '/assign', verification: '/verification' });
  });
});
