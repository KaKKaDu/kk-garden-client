/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { GiftRecipientForm } from '@/components/gift-payment/PresentView/GiftRecipientForm/GiftRecipientForm';

type Submit = (request: { recipientEmail: string }) => Promise<void>;
const renderForm = (props: { hasGiftPayment?: boolean; isCreating?: boolean } = {}) => {
  const onSubmit = jest.fn<Submit>(async () => undefined);
  render(
    <GiftRecipientForm
      hasGiftPayment={props.hasGiftPayment ?? false}
      isCreating={props.isCreating ?? false}
      onSubmit={onSubmit}
    />,
  );
  return { onSubmit, input: screen.getByLabelText('Recipient email') as HTMLInputElement };
};
const submit = async () =>
  act(async () => fireEvent.click(screen.getByRole('button', { name: 'Send a gift' })));

describe('GiftRecipientForm', () => {
  it('sends a cleaned recipient email', async () => {
    const { input, onSubmit } = renderForm();

    fireEvent.input(input, { target: { value: ' Friend@Example.com ' } });
    await submit();

    expect(onSubmit.mock.calls[0][0]).toEqual({ recipientEmail: 'friend@example.com' });
  });

  it('shows an error for an invalid email and does not send', async () => {
    const { input, onSubmit } = renderForm();

    fireEvent.input(input, { target: { value: 'friend' } });
    await submit();

    expect(screen.getByRole('alert')).toBeTruthy();
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('points the field to the notice, and to the error when there is one', async () => {
    const { input } = renderForm();
    expect(input.getAttribute('aria-describedby')).toBe('gift-recipient-email-notice');

    await submit();

    expect(input.getAttribute('aria-describedby')).toBe(
      'gift-recipient-email-notice gift-recipient-email-error',
    );
  });

  it('tells the payer that the recipient sees their email', () => {
    renderForm();

    expect(
      screen.getByText('The recipient will see your email address on their payment page.'),
    ).toBeTruthy();
  });

  it('locks the form while creating', () => {
    const { input } = renderForm({ isCreating: true });

    expect(input.disabled).toBe(true);
    expect(screen.getByRole('button', { name: 'Send a gift' }).hasAttribute('disabled')).toBe(true);
    expect(screen.getByRole('button').closest('form')?.getAttribute('aria-busy')).toBe('true');
  });

  it('hides the button and locks the field once a gift exists', () => {
    const { input } = renderForm({ hasGiftPayment: true });

    expect(input.disabled).toBe(true);
    expect(screen.queryByRole('button')).toBeNull();
  });
});
