/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import { GiftHistoryList } from '@/components/gift-payment/HallOfGloryView/GiftHistoryList/GiftHistoryList';
import { historyItem, historyPage } from './gift-fixtures';

const twoGifts = historyPage([
  historyItem(),
  historyItem({ paymentId: 'gift-2', recipientEmail: 'other@example.com' }),
]);

describe('GiftHistoryList', () => {
  it('lists the gifts in order', () => {
    render(
      <GiftHistoryList
        history={twoGifts}
        isLoading={false}
        isLoadingMore={false}
        onLoadMore={jest.fn()}
      />,
    );

    expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual([
      'friend@example.com',
      'other@example.com',
    ]);
  });

  it('shows a message when there are no gifts', () => {
    render(
      <GiftHistoryList
        history={historyPage([])}
        isLoading={false}
        isLoadingMore={false}
        onLoadMore={jest.fn()}
      />,
    );

    expect(screen.getByText('Your hall is waiting for its first gift.')).toBeTruthy();
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('has no load more button on the last page', () => {
    render(
      <GiftHistoryList
        history={twoGifts}
        isLoading={false}
        isLoadingMore={false}
        onLoadMore={jest.fn()}
      />,
    );

    expect(screen.queryByRole('button')).toBeNull();
  });

  it('loads more gifts when there is a next page', () => {
    const onLoadMore = jest.fn();
    render(
      <GiftHistoryList
        history={historyPage([historyItem()], 1, true)}
        isLoading={false}
        isLoadingMore={false}
        onLoadMore={onLoadMore}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Load more gifts' }));

    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it('blocks the button while loading', () => {
    const history = historyPage([historyItem()], 1, true);
    const { rerender } = render(
      <GiftHistoryList history={history} isLoading isLoadingMore={false} onLoadMore={jest.fn()} />,
    );
    expect(screen.getByRole('button').hasAttribute('disabled')).toBe(true);

    rerender(
      <GiftHistoryList history={history} isLoading={false} isLoadingMore onLoadMore={jest.fn()} />,
    );
    expect(
      screen.getByRole('button', { name: 'Loading more gifts...' }).hasAttribute('disabled'),
    ).toBe(true);
  });
});
