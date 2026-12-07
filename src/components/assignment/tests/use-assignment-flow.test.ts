/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react';
import { batch, fail, ok } from './assignment-fixtures';

type AnyResult = { success: boolean; data?: unknown; errors?: Error[] };
const service = {
  generateBatch: jest.fn<(count: number, pendingId: string | null) => Promise<AnyResult>>(),
  assignSelection: jest.fn<(request: object) => Promise<AnyResult>>(),
};
const replace = jest.fn();
const report = jest.fn();
let user: { id: string } | null = { id: 'user-1' };
jest.unstable_mockModule('@/services/assignment/assignment.container', () => ({
  getAssignmentService: () => service,
}));
jest.unstable_mockModule('@/services/logger/logger.container', () => ({
  getLoggerService: () => ({ report }),
}));
jest.unstable_mockModule('next/navigation', () => ({ useRouter: () => ({ replace }) }));
jest.unstable_mockModule('@/features/auth/hooks/use-auth', () => ({ useAuth: () => ({ user }) }));

const { useOwnershipStore } = await import('@/features/ownership/store/ownership.store');
const { useAssignmentFlow } =
  await import('@/components/assignment/AssignmentFlow/use-assignment-flow/use-assignment-flow');

const ids = (result: { current: { visualisations: { visualisationId: string }[] } }) =>
  result.current.visualisations.map((item) => item.visualisationId);
const renderLoaded = async () => {
  const view = renderHook(() => useAssignmentFlow());
  await waitFor(() => expect(view.result.current.isLoading).toBe(false));
  return view;
};

describe('useAssignmentFlow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    user = { id: 'user-1' };
    useOwnershipStore.getState().reset();
    service.generateBatch.mockResolvedValueOnce(ok(batch(['a', 'b', 'c'])));
    service.generateBatch.mockResolvedValue(ok(batch(['d', 'e', 'f'])));
    service.assignSelection.mockResolvedValue(ok({ success: true }));
  });

  it('generates the first three gardens on mount', async () => {
    const { result } = await renderLoaded();

    expect(service.generateBatch).toHaveBeenCalledWith(3, null);
    expect(ids(result)).toEqual(['a', 'b', 'c']);
    expect(result.current.pendingId).toBe('pending-1');
    expect(result.current.currentIndex).toBe(0);
  });

  it('adds three more gardens to the same pending session', async () => {
    const { result } = await renderLoaded();

    await act(() => result.current.loadMore());

    expect(service.generateBatch).toHaveBeenLastCalledWith(3, 'pending-1');
    expect(ids(result)).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
  });

  it.each([
    [
      'a batch of the wrong size',
      ok(batch(['a', 'b'])),
      'The generation request did not return three gardens.',
    ],
    [
      'no pending id',
      ok({ ...batch(['a', 'b', 'c']), pendingId: undefined }),
      'The generation request did not return a pending ID.',
    ],
    ['a failed request', fail('Too many generations', 429), 'Too many generations'],
  ])('refuses %s and offers a retry', async (_case, response, message) => {
    service.generateBatch.mockReset();
    service.generateBatch.mockResolvedValueOnce(response);
    service.generateBatch.mockResolvedValue(ok(batch(['a', 'b', 'c'])));
    const { result } = await renderLoaded();

    expect(result.current.error).toBe(message);
    expect(result.current.retryAction).toBe('initial');
    expect(report).toHaveBeenCalledWith('assignment.generateBatch', expect.anything());

    await act(() => result.current.retry());
    expect(ids(result)).toEqual(['a', 'b', 'c']);
    expect(result.current.error).toBeNull();
  });

  it('refuses a later batch from another pending session and keeps the gardens', async () => {
    service.generateBatch.mockResolvedValue(ok(batch(['d', 'e', 'f'], 'pending-2')));
    const { result } = await renderLoaded();

    await act(() => result.current.loadMore());

    expect(result.current.error).toBe(
      'The new gardens did not match the current selection session.',
    );
    expect(result.current.retryAction).toBe('more');
    expect(ids(result)).toEqual(['a', 'b', 'c']);
  });

  it('assigns the selected garden, marks the account and goes home', async () => {
    const { result } = await renderLoaded();
    act(() => result.current.selectVisualisation('b'));

    await act(() => result.current.assignSelected());

    expect(service.assignSelection).toHaveBeenCalledWith({
      visualisationId: 'b',
      pendingId: 'pending-1',
    });
    expect(useOwnershipStore.getState()).toMatchObject({ status: 'assigned', userId: 'user-1' });
    expect(replace).toHaveBeenCalledWith('/');
  });

  it('asks for a selection, and refuses without a signed-in user', async () => {
    const { result, rerender } = await renderLoaded();
    await act(() => result.current.assignSelected());
    expect(result.current.error).toBe('Select a garden before confirming assignment.');

    user = null;
    rerender();
    act(() => result.current.selectVisualisation('a'));
    await act(() => result.current.assignSelected());

    expect(result.current.error).toBe('Could not assign this garden. Please try again.');
    expect(service.assignSelection).not.toHaveBeenCalled();
  });

  it('shows a failed assignment and retries it', async () => {
    service.assignSelection.mockResolvedValueOnce(fail('Garden already taken', 409));
    const { result } = await renderLoaded();
    act(() => result.current.selectVisualisation('a'));

    await act(() => result.current.assignSelected());
    expect(result.current.error).toBe('Garden already taken');
    expect(result.current.retryAction).toBe('assign');
    expect(replace).not.toHaveBeenCalled();

    await act(() => result.current.retry());
    expect(replace).toHaveBeenCalledWith('/');
  });
});
