import { describe, expect, it } from '@jest/globals';
import { assignmentRetryActions } from '@/components/assignment/AssignmentFlow/use-assignment-flow/assignment-flow.constants';

describe('assignmentRetryActions', () => {
  it('lists the three steps that can be retried', () => {
    expect(assignmentRetryActions).toEqual(['initial', 'more', 'assign']);
  });
});
