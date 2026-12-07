/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react';
import { fail, historyItem, historyPage, ok } from './gift-fixtures';

type AnyResult = { success: boolean; data?: unknown; errors?: Error[] };
const listGiftHistory =
  jest.fn<(query: { page: number; pageSize: number }) => Promise<AnyResult>>();
const report = jest.fn();
jest.unstable_mockModule('@/services/gift-payment/gift-payment.container', () => ({
  getGiftPaymentService: () => ({ listGiftHistory }),
}));
jest.unstable_mockModule('@/services/logger/logger.container', () => ({
  getLoggerService: () => ({ report }),
}));

const { useGiftHistory } =
  await import('@/components/gift-payment/HallOfGloryView/use-gift-history/use-gift-history');

const first = historyItem();
const second = historyItem({ paymentId: 'gift-2', recipientEmail: 'other@example.com' });
const renderLoaded = async () => {
  const view = renderHook(() => useGiftHistory());
  await waitFor(() => expect(view.result.current.isLoading).toBe(false));
  return view;
};

describe('useGiftHistory', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    listGiftHistory.mockResolvedValue(ok(historyPage([first], 1, true)));
  });

  it('loads the first page of 50 gifts', async () => {
    const { result } = await renderLoaded();

    expect(listGiftHistory).toHaveBeenCalledWith({ page: 1, pageSize: 50 });
    expect(result.current.history?.items).toEqual([first]);
    expect(result.current.error).toBeNull();
  });

  it('shows the error message of a failed result, or a fallback', async () => {
    listGiftHistory.mockResolvedValueOnce(fail('Server down'));
    const { result } = await renderLoaded();
    expect(result.current.error).toBe('Server down');

    listGiftHistory.mockResolvedValueOnce({ success: true });
    await act(() => result.current.loadHistory());
    expect(result.current.error).toBe('Could not load gift history. Please try again.');
  });

  it('logs a thrown error and shows its message', async () => {
    listGiftHistory.mockRejectedValueOnce(new Error('Network down'));

    const { result } = await renderLoaded();

    expect(result.current.error).toBe('Network down');
    expect(report).toHaveBeenCalledWith('gift-payment.listHistory', expect.anything());
  });

  it('appends the next page', async () => {
    const { result } = await renderLoaded();
    listGiftHistory.mockResolvedValueOnce(ok(historyPage([second], 2, false)));

    await act(() => result.current.loadMore());

    expect(listGiftHistory).toHaveBeenLastCalledWith({ page: 2, pageSize: 50 });
    expect(result.current.history).toEqual(historyPage([first, second], 2, false));
  });

  it('does not load more on the last page', async () => {
    listGiftHistory.mockResolvedValue(ok(historyPage([first])));
    const { result } = await renderLoaded();

    await act(() => result.current.loadMore());

    expect(listGiftHistory).toHaveBeenCalledTimes(1);
  });

  it('keeps the loaded gifts when loading more fails', async () => {
    const { result } = await renderLoaded();
    listGiftHistory.mockRejectedValueOnce(new Error('Network down'));

    await act(() => result.current.loadMore());

    expect(result.current.history?.items).toEqual([first]);
    expect(result.current.error).toBe('Network down');
    expect(report).toHaveBeenCalledWith('gift-payment.loadMoreHistory', expect.anything());
  });

  it('ignores a second refresh while one is running', async () => {
    const { result } = await renderLoaded();
    let finish: (value: AnyResult) => void = () => undefined;
    listGiftHistory.mockReturnValueOnce(new Promise((done) => (finish = done)));

    await act(async () => {
      void result.current.loadHistory();
      void result.current.loadHistory();
    });
    await act(async () => finish(ok(historyPage([second]))));

    expect(listGiftHistory).toHaveBeenCalledTimes(2);
    expect(result.current.history?.items).toEqual([second]);
  });

  it('does not load after unmounting before the first request', () => {
    jest.useFakeTimers();
    const { unmount } = renderHook(() => useGiftHistory());

    unmount();
    jest.runAllTimers();
    jest.useRealTimers();

    expect(listGiftHistory).not.toHaveBeenCalled();
  });
});
