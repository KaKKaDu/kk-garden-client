/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react';
import { fail, listPage, ok } from './approvals-fixtures';

type Query = { direction: string; page: number; pageSize: number };
type AnyResult = { success: boolean; data?: unknown; errors?: Error[] };
const service = {
  listRequests: jest.fn<(query: Query) => Promise<AnyResult>>(),
  listGrants: jest.fn<(query: Query) => Promise<AnyResult>>(),
};
jest.unstable_mockModule('@/services/garden-sharing/garden-sharing.container', () => ({
  getGardenSharingService: () => service,
}));

const { useSharingListsTab } =
  await import('@/components/approvals/SharingListsTab/use-sharing-lists-tab/use-sharing-lists-tab');

const renderLoaded = async (scope: 'my-viewers' | 'accessible-gardens' = 'my-viewers') => {
  const hook = renderHook(() => useSharingListsTab(scope));
  await waitFor(() => expect(hook.result.current.isRefreshing).toBe(false));
  return hook;
};

describe('useSharingListsTab', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    service.listRequests.mockResolvedValue(ok(listPage(['r-1'], 1, true)));
    service.listGrants.mockResolvedValue(ok(listPage(['g-1'])));
  });

  it('starts refreshing and loads both lists of the viewers scope', async () => {
    const { result } = renderHook(() => useSharingListsTab('my-viewers'));
    expect(result.current).toMatchObject({ isRefreshing: true, requests: null, grants: null });

    await waitFor(() => expect(result.current.isRefreshing).toBe(false));

    expect(service.listRequests).toHaveBeenCalledWith({
      direction: 'incoming',
      page: 1,
      pageSize: 50,
    });
    expect(service.listGrants).toHaveBeenCalledWith({
      direction: 'outgoing',
      page: 1,
      pageSize: 50,
    });
    expect(result.current.requests).toEqual(listPage(['r-1'], 1, true));
    expect(result.current.grants).toEqual(listPage(['g-1']));
  });

  it('uses the reverse directions for accessible gardens', async () => {
    await renderLoaded('accessible-gardens');

    expect(service.listRequests).toHaveBeenCalledWith(
      expect.objectContaining({ direction: 'outgoing' }),
    );
    expect(service.listGrants).toHaveBeenCalledWith(
      expect.objectContaining({ direction: 'incoming' }),
    );
  });

  it('shows the server error when a list fails', async () => {
    service.listGrants.mockResolvedValue(fail('Service unavailable', 503));

    const { result } = await renderLoaded();

    expect(result.current.error).toBe('Service unavailable');
    expect(result.current.requests).toBeNull();
  });

  it('appends the next page', async () => {
    const { result } = await renderLoaded();
    service.listRequests.mockResolvedValue(ok(listPage(['r-2'], 2)));

    await act(() => result.current.loadMore('requests'));

    expect(service.listRequests).toHaveBeenLastCalledWith({
      direction: 'incoming',
      page: 2,
      pageSize: 50,
    });
    expect(result.current.requests?.items.map((item) => item.id)).toEqual(['r-1', 'r-2']);
    expect(result.current.requests?.hasNextPage).toBe(false);
  });

  it('does not load more when there is no next page', async () => {
    const { result } = await renderLoaded();
    service.listGrants.mockClear();

    await act(() => result.current.loadMore('grants'));

    expect(service.listGrants).not.toHaveBeenCalled();
  });

  it('reloads the lists after a successful action', async () => {
    const { result } = await renderLoaded();
    service.listRequests.mockResolvedValue(ok(listPage([])));

    await act(() =>
      result.current.runAction('request:r-1:accept', async () => ok({ success: true })),
    );

    expect(service.listRequests).toHaveBeenCalledTimes(2);
    expect(result.current.requests?.items).toEqual([]);
    expect(result.current.activeActionKey).toBeNull();
  });

  it('shows action errors without reloading', async () => {
    const { result } = await renderLoaded();

    await act(() => result.current.runAction('a', async () => fail('Request not found', 404)));
    expect(result.current.error).toBe('Request not found');

    await act(() => result.current.runAction('b', async () => ok({ success: false })));
    expect(result.current.error).toBe('Could not update garden access.');
    expect(service.listRequests).toHaveBeenCalledTimes(1);
  });

  it('ignores a second action while one is running', async () => {
    const { result } = await renderLoaded();
    let finish: (value: AnyResult) => void = () => undefined;
    const first = jest.fn(
      () =>
        new Promise<{ success: true; data: { success: boolean } }>((resolve) => {
          finish = resolve as (value: AnyResult) => void;
        }),
    );
    const second = jest.fn(async () => ok({ success: true }));

    let running: Promise<void> = Promise.resolve();
    act(() => {
      running = result.current.runAction('first', first);
    });
    await act(() => result.current.runAction('second', second));
    expect(result.current.activeActionKey).toBe('first');
    await act(async () => {
      finish(ok({ success: true }));
      await running;
    });

    expect(second).not.toHaveBeenCalled();
    expect(result.current.activeActionKey).toBeNull();
  });
});
