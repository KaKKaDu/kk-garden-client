/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';

const { SignInErrorBlock } = await import('@/components/sign-in/SignInErrorBlock/SignInErrorBlock');

describe('SignInErrorBlock', () => {
  it('renders nothing without a message', () => {
    const { container } = render(<SignInErrorBlock message={null} />);

    expect(container.innerHTML).toBe('');
  });

  it('shows the message as an alert', () => {
    render(<SignInErrorBlock message="Invalid OTP" />);

    expect(screen.getByRole('alert').textContent).toBe('Invalid OTP');
  });
});
