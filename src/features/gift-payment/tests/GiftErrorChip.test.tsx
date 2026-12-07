/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { GiftErrorChip } from '@/components/gift-payment/PresentView/GiftErrorChip/GiftErrorChip';

describe('GiftErrorChip', () => {
  it('shows the message as an alert', () => {
    render(<GiftErrorChip message="Email is invalid" />);

    expect(screen.getByRole('alert').textContent).toBe('Email is invalid');
  });

  it('uses the given id, so fields can point to it', () => {
    render(<GiftErrorChip id="gift-error" message="Email is invalid" />);

    expect(screen.getByRole('alert').id).toBe('gift-error');
  });

  it('has no id without one', () => {
    render(<GiftErrorChip message="Email is invalid" />);

    expect(screen.getByRole('alert').hasAttribute('id')).toBe(false);
  });

  it('hides the warning icon from screen readers', () => {
    render(<GiftErrorChip message="Email is invalid" />);

    expect(screen.getByRole('alert').querySelector('svg')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
  });
});
