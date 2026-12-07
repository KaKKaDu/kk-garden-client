import { describe, expect, it } from '@jest/globals';
import { approvalRoutePaths } from '@/features/approvals/constants/approval-route.constants';

describe('approvalRoutePaths', () => {
  it('has the approvals page', () => {
    expect(approvalRoutePaths).toEqual({ page: '/approvals' });
  });
});
