/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';

type PaymentState = {
  currentPayment: { payment: { state: string } | null } | null;
  isLoading: boolean;
};
let payment: PaymentState;
jest.unstable_mockModule('@/features/payment/hooks/use-payment/use-payment', () => ({
  usePayment: () => payment,
}));

const { NotAssignedAccountBlock } =
  await import('@/components/ownership/NotAssignedAccountBlock/NotAssignedAccountBlock');

const action = () => document.querySelector('a');

describe('NotAssignedAccountBlock', () => {
  beforeEach(() => {
    payment = { currentPayment: { payment: null }, isLoading: false };
  });

  it('says the account has no garden', () => {
    render(<NotAssignedAccountBlock />);

    expect(screen.getByRole('heading').textContent).toBe('This account has no garden assigned.');
  });

  it('waits for the payment status', () => {
    payment.isLoading = true;

    render(<NotAssignedAccountBlock />);

    expect(screen.getByRole('status').textContent).toBe('Checking payment status...');
    expect(action()).toBeNull();
  });

  it('sends an unpaid account to the payment page', () => {
    render(<NotAssignedAccountBlock />);

    expect(action()?.getAttribute('href')).toBe('/payment');
    expect(action()?.textContent).toBe('Continue to payment');
    expect(
      screen.getByText('Complete the payment step before assigning garden ownership.'),
    ).toBeTruthy();
  });

  it('sends a paid account to the assignment page', () => {
    payment.currentPayment = { payment: { state: 'paid' } };

    render(<NotAssignedAccountBlock />);

    expect(action()?.getAttribute('href')).toBe('/assign');
    expect(
      screen.getByText('Payment is complete. Continue to assign garden ownership.'),
    ).toBeTruthy();
  });

  it('treats a pending payment as unpaid', () => {
    payment.currentPayment = { payment: { state: 'pending' } };

    render(<NotAssignedAccountBlock />);

    expect(action()?.getAttribute('href')).toBe('/payment');
  });

  it('treats a missing payment status as unpaid', () => {
    payment.currentPayment = null;

    render(<NotAssignedAccountBlock />);

    expect(action()?.getAttribute('href')).toBe('/payment');
  });
});
