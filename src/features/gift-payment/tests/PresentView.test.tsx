/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { GardenPaymentResponse } from '@kk-garden/shared/schemas';
import { giftPayment } from './gift-fixtures';

type CheckoutState = {
  error: string | null;
  giftPayment: GardenPaymentResponse | null;
  isConfirming: boolean;
  isCreating: boolean;
  isRetrying: boolean;
  recipientEmail: string | null;
  confirmGiftPayment: () => Promise<void>;
  createGiftPayment: (request: { recipientEmail: string }) => Promise<void>;
  retryGiftInvitation: () => Promise<void>;
};
let checkout: CheckoutState;
type Props = Record<string, unknown>;

jest.unstable_mockModule(
  '@/components/gift-payment/PresentView/use-gift-checkout/use-gift-checkout',
  () => ({ useGiftCheckout: () => checkout }),
);
jest.unstable_mockModule(
  '@/components/gift-payment/PresentView/HallOfGloryRedirect/HallOfGloryRedirect',
  () => ({ HallOfGloryRedirect: () => <nav>hall link</nav> }),
);
jest.unstable_mockModule(
  '@/components/gift-payment/PresentView/GiftRecipientForm/GiftRecipientForm',
  () => ({
    GiftRecipientForm: (props: Props) => (
      <form data-has-gift={String(props.hasGiftPayment)} data-creating={String(props.isCreating)} />
    ),
  }),
);
jest.unstable_mockModule(
  '@/components/gift-payment/PresentView/GiftCheckoutPanel/GiftCheckoutPanel',
  () => ({
    GiftCheckoutPanel: (props: {
      recipientEmail: string;
      onConfirm: () => void;
      onRetry: () => void;
    }) => (
      <section>
        {props.recipientEmail}
        <button onClick={props.onConfirm} type="button">
          confirm
        </button>
        <button onClick={props.onRetry} type="button">
          retry
        </button>
      </section>
    ),
  }),
);

const { PresentView } = await import('@/components/gift-payment/PresentView/PresentView');

describe('PresentView', () => {
  beforeEach(() => {
    checkout = {
      error: null,
      giftPayment: null,
      isConfirming: false,
      isCreating: false,
      isRetrying: false,
      recipientEmail: null,
      confirmGiftPayment: jest.fn(async () => undefined),
      createGiftPayment: jest.fn(async () => undefined),
      retryGiftInvitation: jest.fn(async () => undefined),
    };
  });

  it('shows the Hall of Glory link and an empty form at first', () => {
    const { container } = render(<PresentView />);

    expect(screen.getByText('hall link')).toBeTruthy();
    expect(container.querySelector('form')?.getAttribute('data-has-gift')).toBe('false');
    expect(screen.queryByText('confirm')).toBeNull();
  });

  it('passes the creating state to the form', () => {
    checkout.isCreating = true;

    const { container } = render(<PresentView />);

    expect(container.querySelector('form')?.getAttribute('data-creating')).toBe('true');
  });

  it('shows an error chip', () => {
    checkout.error = 'Could not create the gift payment. Please try again.';

    render(<PresentView />);

    expect(screen.getByRole('alert').id).toBe('gift-payment-error');
  });

  it('shows the checkout panel for a created gift', () => {
    checkout = { ...checkout, giftPayment: giftPayment(), recipientEmail: 'friend@example.com' };

    const { container } = render(<PresentView />);

    expect(screen.getByText('friend@example.com')).toBeTruthy();
    expect(container.querySelector('form')?.getAttribute('data-has-gift')).toBe('true');
  });

  it('hides the panel when the recipient is unknown', () => {
    checkout.giftPayment = giftPayment();

    render(<PresentView />);

    expect(screen.queryByText('confirm')).toBeNull();
  });

  it('wires the confirm and retry actions', async () => {
    checkout = { ...checkout, giftPayment: giftPayment(), recipientEmail: 'friend@example.com' };
    render(<PresentView />);

    await act(async () => fireEvent.click(screen.getByText('confirm')));
    await act(async () => fireEvent.click(screen.getByText('retry')));

    expect(checkout.confirmGiftPayment).toHaveBeenCalledTimes(1);
    expect(checkout.retryGiftInvitation).toHaveBeenCalledTimes(1);
  });
});
