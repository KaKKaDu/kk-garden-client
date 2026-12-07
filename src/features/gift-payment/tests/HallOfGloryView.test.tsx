/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { GardenGiftHistoryResponse } from '@kk-garden/shared/schemas';
import { historyItem, historyPage } from './gift-fixtures';

type HistoryState = {
  error: string | null;
  history: GardenGiftHistoryResponse | null;
  isLoading: boolean;
  isLoadingMore: boolean;
  loadHistory: () => Promise<void>;
  loadMore: () => Promise<void>;
};
let state: HistoryState;

jest.unstable_mockModule(
  '@/components/gift-payment/HallOfGloryView/use-gift-history/use-gift-history',
  () => ({ useGiftHistory: () => state }),
);

const { HallOfGloryView } =
  await import('@/components/gift-payment/HallOfGloryView/HallOfGloryView');

describe('HallOfGloryView', () => {
  beforeEach(() => {
    state = {
      error: null,
      history: null,
      isLoading: true,
      isLoadingMore: false,
      loadHistory: jest.fn(async () => undefined),
      loadMore: jest.fn(async () => undefined),
    };
  });

  it('shows the loading state on the first load', () => {
    render(<HallOfGloryView />);

    expect(screen.getByRole('region', { name: 'Gift history' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('Loading gift history...');
  });

  it('shows the gifts once loaded', () => {
    state = { ...state, isLoading: false, history: historyPage([historyItem()]) };

    render(<HallOfGloryView />);

    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.getByRole('heading').textContent).toBe('friend@example.com');
  });

  it('keeps the gifts visible during a refresh', () => {
    state = { ...state, isLoading: true, history: historyPage([historyItem()]) };

    render(<HallOfGloryView />);

    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.getByRole('heading')).toBeTruthy();
  });

  it('offers a retry when nothing could be loaded', async () => {
    state = { ...state, isLoading: false, error: 'Server down' };
    render(<HallOfGloryView />);

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Try again' })));

    expect(screen.getByRole('alert').textContent).toContain('Server down');
    expect(state.loadHistory).toHaveBeenCalledTimes(1);
  });

  it('shows an error above loaded gifts without a retry button', () => {
    state = {
      ...state,
      isLoading: false,
      error: 'Server down',
      history: historyPage([historyItem()]),
    };

    render(<HallOfGloryView />);

    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull();
  });

  it('wires the refresh and load more buttons', async () => {
    state = { ...state, isLoading: false, history: historyPage([historyItem()], 1, true) };
    render(<HallOfGloryView />);

    await act(async () =>
      fireEvent.click(screen.getByRole('button', { name: 'Refresh gift history' })),
    );
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Load more gifts' })));

    expect(state.loadHistory).toHaveBeenCalledTimes(1);
    expect(state.loadMore).toHaveBeenCalledTimes(1);
  });
});
