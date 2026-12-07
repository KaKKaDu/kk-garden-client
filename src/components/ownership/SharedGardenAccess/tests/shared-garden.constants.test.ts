import { describe, expect, it } from '@jest/globals';
import { sharedGardenViewStatuses } from '@/components/ownership/SharedGardenAccess/use-shared-garden/shared-garden.constants';

describe('sharedGardenViewStatuses', () => {
  it('lists the four view states', () => {
    expect(sharedGardenViewStatuses).toEqual(['loading', 'denied', 'error', 'success']);
  });
});
