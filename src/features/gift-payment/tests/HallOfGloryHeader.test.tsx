/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import { HallOfGloryHeader } from '@/components/gift-payment/HallOfGloryView/HallOfGloryHeader/HallOfGloryHeader';

describe('HallOfGloryHeader', () => {
  it('links back to sending a gift', () => {
    const { container } = render(
      <HallOfGloryHeader isLoading={false} isLoadingMore={false} onRefresh={jest.fn()} />,
    );

    const back = container.querySelector('a');
    expect(back?.getAttribute('href')).toBe('/present');
    expect(back?.getAttribute('aria-label')).toBe('Back to sending a gift');
  });

  it('refreshes from the refresh button', () => {
    const onRefresh = jest.fn();
    render(<HallOfGloryHeader isLoading={false} isLoadingMore={false} onRefresh={onRefresh} />);

    fireEvent.click(screen.getByRole('button', { name: 'Refresh gift history' }));

    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it('blocks refreshing while loading or loading more', () => {
    const { rerender } = render(
      <HallOfGloryHeader isLoading isLoadingMore={false} onRefresh={jest.fn()} />,
    );
    expect(
      screen.getByRole('button', { name: 'Refresh gift history' }).hasAttribute('disabled'),
    ).toBe(true);

    rerender(<HallOfGloryHeader isLoading={false} isLoadingMore onRefresh={jest.fn()} />);
    expect(
      screen.getByRole('button', { name: 'Refresh gift history' }).hasAttribute('disabled'),
    ).toBe(true);
  });

  it('shows a spinner instead of the refresh icon while loading', () => {
    const { rerender } = render(
      <HallOfGloryHeader isLoading={false} isLoadingMore={false} onRefresh={jest.fn()} />,
    );
    const idleIcon = screen.getByRole('button', { name: 'Refresh gift history' }).innerHTML;

    rerender(<HallOfGloryHeader isLoading isLoadingMore={false} onRefresh={jest.fn()} />);

    expect(screen.getByRole('button', { name: 'Refresh gift history' }).innerHTML).not.toBe(
      idleIcon,
    );
  });
});
