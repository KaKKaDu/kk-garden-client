/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import type { GardenPaymentResponse } from '@kk-garden/shared/schemas';
import { GiftCheckoutPanel } from '@/components/gift-payment/PresentView/GiftCheckoutPanel/GiftCheckoutPanel';
import { giftPayment } from './gift-fixtures';

const renderPanel = (
  payment: GardenPaymentResponse,
  busy: { isConfirming?: boolean; isRetrying?: boolean } = {},
) => {
  const onConfirm = jest.fn();
  const onRetry = jest.fn();
  render(
    <GiftCheckoutPanel
      giftPayment={payment}
      isConfirming={busy.isConfirming ?? false}
      isRetrying={busy.isRetrying ?? false}
      onConfirm={onConfirm}
      onRetry={onRetry}
      recipientEmail="friend@example.com"
    />,
  );
  return { onConfirm, onRetry };
};
const statusLabel = (): string | null => screen.getByRole('status').getAttribute('aria-label');

describe('GiftCheckoutPanel', () => {
  it('shows the recipient', () => {
    renderPanel(giftPayment());

    expect(screen.getByText('friend@example.com')).toBeTruthy();
  });

  it('offers confirmation for a pending gift', () => {
    const { onConfirm } = renderPanel(giftPayment());

    fireEvent.click(screen.getByRole('button', { name: 'Confirm mock payment' }));

    expect(statusLabel()).toBe('Gift payment pending confirmation.');
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('says confirmation is unavailable without mock confirmation', () => {
    renderPanel(giftPayment({}, false));

    expect(statusLabel()).toBe('Gift payment confirmation is unavailable.');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('shows a delivered gift without actions', () => {
    renderPanel(giftPayment({ state: 'paid', invitationEmailStatus: 'sent' }));

    expect(statusLabel()).toBe('Gift payment confirmed and invitation sent.');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('offers an invitation retry when delivery failed', () => {
    const { onRetry } = renderPanel(
      giftPayment({ state: 'paid', invitationEmailStatus: 'failed' }),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Retry gift invitation' }));

    expect(statusLabel()).toBe('Gift payment confirmed, but invitation delivery failed.');
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('treats other states as unavailable', () => {
    renderPanel(giftPayment({ state: 'refunded' }));

    expect(statusLabel()).toBe('Gift payment confirmation is unavailable.');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('blocks the action while a request runs', () => {
    renderPanel(giftPayment(), { isRetrying: true });

    expect(
      screen.getByRole('button', { name: 'Confirm mock payment' }).hasAttribute('disabled'),
    ).toBe(true);
  });
});
