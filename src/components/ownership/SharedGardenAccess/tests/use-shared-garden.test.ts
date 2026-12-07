/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react';
import { fail, ok, sharedGarden } from './shared-garden-fixtures';

type AnyResult = { success: boolean; data?: unknown; errors?: Error[] };
const getGardenViewByGrantId = jest.fn<(grantId: string) => Promise<AnyResult>>();
const report = jest.fn<(scope: string, result: unknown) => void>();
jest.unstable_mockModule('@/services/garden-sharing/garden-sharing.container', () => ({
  getGardenSharingService: () => ({ getGardenViewByGrantId }),
}));
jest.unstable_mockModule('@/services/logger/logger.container', () => ({
  getLoggerService: () => ({ report }),
}));

const { useSharedGarden } =
  await import('@/components/ownership/SharedGardenAccess/use-shared-garden/use-shared-garden');

const renderSettled = async (grantId = 'grant-1') => {
  const hook = renderHook(({ id }) => useSharedGarden(id), { initialProps: { id: grantId } });
  await waitFor(() => expect(hook.result.current.state.status).not.toBe('loading'));
  return hook;
};

describe('useSharedGarden', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getGardenViewByGrantId.mockResolvedValue(ok(sharedGarden()));
  });

  it('starts loading and then shows the garden', async () => {
    const { result } = renderHook(() => useSharedGarden('grant-1'));
    expect(result.current.state).toEqual({ grantId: 'grant-1', requestId: 0, status: 'loading' });

    await waitFor(() => expect(result.current.state.status).toBe('success'));

    expect(getGardenViewByGrantId).toHaveBeenCalledWith('grant-1');
    expect(result.current.state).toEqual({
      grantId: 'grant-1',
      requestId: 0,
      status: 'success',
      garden: sharedGarden(),
    });
  });

  it('treats 404 and 400 as no access, without a report', async () => {
    getGardenViewByGrantId.mockResolvedValueOnce(fail('Not found', 404));
    const first = await renderSettled();
    expect(first.result.current.state.status).toBe('denied');

    getGardenViewByGrantId.mockResolvedValueOnce(fail('Bad grant', 400));
    const second = await renderSettled('bad');
    expect(second.result.current.state.status).toBe('denied');
    expect(report).not.toHaveBeenCalled();
  });

  it('reports other failures as an error', async () => {
    const failure = fail('Service unavailable', 503);
    getGardenViewByGrantId.mockResolvedValue(failure);

    const { result } = await renderSettled();

    expect(result.current.state.status).toBe('error');
    expect(report).toHaveBeenCalledWith('sharing.loadGardenView', failure);
  });

  it('turns a thrown error or a missing body into an error', async () => {
    getGardenViewByGrantId.mockRejectedValueOnce(new Error('offline'));
    const thrown = await renderSettled();
    expect(thrown.result.current.state.status).toBe('error');

    getGardenViewByGrantId.mockResolvedValueOnce({ success: true });
    const empty = await renderSettled('grant-2');
    expect(empty.result.current.state.status).toBe('error');
    expect(report).toHaveBeenCalledTimes(2);
  });

  it('loads again on retry, showing loading in between', async () => {
    getGardenViewByGrantId.mockResolvedValueOnce(fail('Service unavailable', 503));
    const { result } = await renderSettled();

    act(() => result.current.retry());
    expect(result.current.state).toEqual({ grantId: 'grant-1', requestId: 1, status: 'loading' });
    await waitFor(() => expect(result.current.state.status).toBe('success'));

    expect(getGardenViewByGrantId).toHaveBeenCalledTimes(2);
  });

  it('shows loading right away for a new grant id', async () => {
    const { result, rerender } = await renderSettled();

    rerender({ id: 'grant-2' });
    expect(result.current.state).toEqual({ grantId: 'grant-2', requestId: 0, status: 'loading' });
    await waitFor(() => expect(result.current.state.status).toBe('success'));

    expect(getGardenViewByGrantId).toHaveBeenLastCalledWith('grant-2');
  });

  it('ignores a late answer after unmount', async () => {
    let finish: (value: AnyResult) => void = () => undefined;
    getGardenViewByGrantId.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const { unmount } = renderHook(() => useSharedGarden('grant-1'));

    unmount();
    await act(async () => finish(fail('Service unavailable', 503)));

    expect(report).not.toHaveBeenCalled();
  });
});
