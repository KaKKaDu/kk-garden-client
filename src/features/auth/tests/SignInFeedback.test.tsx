/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { SignInFeedback } from '@/components/sign-in/SignInFeedback/SignInFeedback';
import { getSignInFeedbackClassName } from '@/components/sign-in/SignInFeedback/sign-in-feedback.styles';

describe('SignInFeedback', () => {
  it('renders nothing without feedback', () => {
    const { container } = render(<SignInFeedback feedback={null} />);

    expect(container.innerHTML).toBe('');
  });

  it('shows an error as an alert', () => {
    render(<SignInFeedback feedback={{ kind: 'error', message: 'Wrong code' }} />);

    expect(screen.getByRole('alert').textContent).toBe('Wrong code');
    expect(screen.getByRole('alert').className).toBe(getSignInFeedbackClassName(true));
  });

  it('shows a success as a status', () => {
    render(<SignInFeedback feedback={{ kind: 'success', message: 'Code sent' }} />);

    expect(screen.getByRole('status').textContent).toBe('Code sent');
    expect(screen.getByRole('status').className).toBe(getSignInFeedbackClassName(false));
  });

  it('switches role when the feedback changes', () => {
    const { rerender } = render(<SignInFeedback feedback={{ kind: 'success', message: 'Sent' }} />);

    rerender(<SignInFeedback feedback={{ kind: 'error', message: 'Failed' }} />);

    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.getByRole('alert').textContent).toBe('Failed');
  });
});
