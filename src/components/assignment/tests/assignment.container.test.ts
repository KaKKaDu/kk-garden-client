import { describe, expect, it } from '@jest/globals';
import { getAssignmentService } from '@/services/assignment/assignment.container';
import { AssignmentService } from '@/services/assignment/assignment.service';

describe('getAssignmentService', () => {
  it('returns an AssignmentService', () => {
    expect(getAssignmentService()).toBeInstanceOf(AssignmentService);
  });

  it('returns the same instance every time', () => {
    expect(getAssignmentService()).toBe(getAssignmentService());
  });
});
