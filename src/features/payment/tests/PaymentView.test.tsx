/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { CurrentGardenPaymentResponse } from '@kk-garden/shared/schemas';
import { current, summary } from './payment-fixtures';

type PaymentState = {
  currentPayment: CurrentGardenPaymentResponse | null;
  error: string | null;
  isConfirming: boolean;
  isLoading: boolean;
  isStarting: boolean;
  confirmPayment: () => Promise<void>;
  refreshPayment: () => Promise<void>;
  startPayment: () => Promise<void>;
};
let payment: PaymentState;

jest.unstable_mockModule('@/features/payment/hooks/use-payment/use-payment', () => ({
  usePayment: () => payment,
}));
jest.unstable_mockModule('@/components/navigation/GoHomeButton/GoHomeButton', () => ({
  GoHomeButton: () => <span>home button</span>,
}));

const { PaymentView } = await import('@/components/payment/PaymentView/PaymentView');

const statusTexts = (): string[] =>
  screen.queryAllByRole('status').map((node) => node.textContent ?? '');

describe('PaymentView', () => {
  beforeEach(() => {
    payment = {
      currentPayment: current(null),
      error: null,
      isConfirming: false,
      isLoading: false,
      isStarting: false,
      confirmPayment: jest.fn(async () => undefined),
      refreshPayment: jest.fn(async () => undefined),
      startPayment: jest.fn(async () => undefined),
    };
  });

  it('shows only the loading state while loading', () => {
    payment.isLoading = true;

    render(<PaymentView />);

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Payment');
    expect(statusTexts()).toEqual(['Checking payment status...']);
    expect(screen.queryByRole('heading', { level: 2 })).toBeNull();
  });

  it('starts a mock payment when there is none', async () => {
    render(<PaymentView />);

    await act(async () =>
      fireEvent.click(screen.getByRole('button', { name: 'Start mock payment' })),
    );

    expect(payment.startPayment).toHaveBeenCalledTimes(1);
  });

  it('says payment is unavailable without mock confirmation', () => {
    payment.currentPayment = current(null, false);

    render(<PaymentView />);

    expect(statusTexts()).toEqual(['Payment is not available right now. Please try again later.']);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('confirms a pending own payment', async () => {
    payment.currentPayment = current(summary());
    render(<PaymentView />);

    await act(async () =>
      fireEvent.click(screen.getByRole('button', { name: 'Confirm mock payment' })),
    );

    expect(screen.getByRole('status').textContent).toContain(
      'Your payment is pending confirmation.',
    );
    expect(payment.confirmPayment).toHaveBeenCalledTimes(1);
  });

  it('does not offer confirmation for a pending gift', () => {
    payment.currentPayment = current(summary({ isGift: true }));

    render(<PaymentView />);

    expect(statusTexts()).toEqual(['A gift payment is pending. The payer must complete it.']);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('shows a paid gift with the payer email', () => {
    payment.currentPayment = current(
      summary({ state: 'paid', isGift: true, payerEmail: 'friend@example.com' }),
    );

    render(<PaymentView />);

    expect(
      screen.getByRole('heading', { name: 'Your garden payment is taken care of.' }),
    ).toBeTruthy();
    expect(screen.getByRole('link', { name: 'friend@example.com' }).getAttribute('href')).toBe(
      'mailto:friend@example.com',
    );
    expect(screen.getByText('home button')).toBeTruthy();
  });

  it('shows an own paid payment', () => {
    payment.currentPayment = current(summary({ state: 'paid' }));

    render(<PaymentView />);

    expect(statusTexts()).toEqual(['Payment has already been completed for this account.']);
    expect(screen.queryByRole('link', { name: /@/ })).toBeNull();
  });

  it('shows an error with a retry that is blocked while busy', async () => {
    payment = { ...payment, currentPayment: null, error: 'Could not load payment status.' };
    const { rerender } = render(<PaymentView />);

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Try again' })));
    expect(screen.getByRole('alert').textContent).toContain('Could not load payment status.');
    expect(payment.refreshPayment).toHaveBeenCalledTimes(1);

    payment = { ...payment, isStarting: true };
    rerender(<PaymentView />);
    expect(screen.getByRole('button', { name: 'Try again' }).hasAttribute('disabled')).toBe(true);
  });
});
