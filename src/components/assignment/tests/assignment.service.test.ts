import { describe, expect, it, jest } from '@jest/globals';
import { AssignmentService } from '@/services/assignment/assignment.service';
import { batch, fail, ok } from './assignment-fixtures';

type AnyResult = { success: boolean; data?: unknown; errors?: Error[] };
const repository = {
  generateBatch: jest.fn(async (count: number, pendingId: string | null) => ({
    ...ok(batch(['a'])),
    count,
    pendingId,
  })),
  assignSelection: jest.fn<(request: object) => Promise<AnyResult>>(),
};
const service = new AssignmentService(repository as never);
const request = { visualisationId: 'a', pendingId: 'pending-1' };
const messageOf = (result: { success: boolean; errors?: Error[] }) =>
  result.success ? null : result.errors?.[0].message;

describe('AssignmentService', () => {
  it('passes batch requests to the repository', async () => {
    expect(await service.generateBatch(3, 'pending-1')).toMatchObject({
      count: 3,
      pendingId: 'pending-1',
    });
  });

  it('returns a confirmed assignment', async () => {
    repository.assignSelection.mockResolvedValue(ok({ success: true }));

    expect(await service.assignSelection(request)).toEqual(ok({ success: true }));
    expect(repository.assignSelection).toHaveBeenCalledWith(request);
  });

  it('returns a failed request unchanged', async () => {
    const failure = fail('Garden already assigned', 409);
    repository.assignSelection.mockResolvedValue(failure);

    expect(await service.assignSelection(request)).toBe(failure);
  });

  it('fails without data', async () => {
    repository.assignSelection.mockResolvedValue({ success: true });

    expect(messageOf(await service.assignSelection(request))).toBe(
      'Assignment confirmation returned no data.',
    );
  });

  it('fails when the server did not confirm', async () => {
    repository.assignSelection.mockResolvedValue(ok({ success: false }));

    expect(messageOf(await service.assignSelection(request))).toBe(
      'The assignment was not confirmed.',
    );
  });
});
