/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import { GiftHistoryError } from '@/components/gift-payment/HallOfGloryView/GiftHistoryError/GiftHistoryError';

describe('GiftHistoryError', () => {
  it('shows the error as an alert', () => {
    render(<GiftHistoryError error="Server down" onRetry={jest.fn()} showRetry={false} />);

    expect(screen.getByRole('alert').textContent).toBe('Server down');
  });

  it('hides the retry button when asked', () => {
    render(<GiftHistoryError error="Server down" onRetry={jest.fn()} showRetry={false} />);

    expect(screen.queryByRole('button')).toBeNull();
  });

  it('retries from the button', () => {
    const onRetry = jest.fn();
    render(<GiftHistoryError error="Server down" onRetry={onRetry} showRetry />);

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
