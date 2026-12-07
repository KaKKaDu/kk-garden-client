/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import { VerificationActions } from '@/components/verification/VerificationActions/VerificationActions';

type Props = Parameters<typeof VerificationActions>[0];
const renderActions = (props: Partial<Props> = {}) => {
  const onRunCheck = jest.fn();
  render(
    <VerificationActions
      canRunCheck
      error={null}
      isAuthPending={false}
      isChecking={false}
      isRunCheckDisabled={false}
      onRunCheck={onRunCheck}
      runButtonText="Check"
      {...props}
    />,
  );
  return onRunCheck;
};

describe('VerificationActions', () => {
  it('runs a check from the button', () => {
    const onRunCheck = renderActions();

    fireEvent.click(screen.getByRole('button', { name: 'Check' }));

    expect(onRunCheck).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('shows the given button text and disabled state', () => {
    renderActions({ isChecking: true, isRunCheckDisabled: true, runButtonText: 'Checking...' });

    expect(screen.getByRole('button', { name: 'Checking...' }).hasAttribute('disabled')).toBe(true);
  });

  it('says the account is loading', () => {
    renderActions({ canRunCheck: false, isAuthPending: true });

    expect(screen.getByRole('status').textContent).toBe('Loading your account...');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('says the account is unavailable once loading ended', () => {
    renderActions({ canRunCheck: false });

    expect(screen.getByRole('alert').textContent).toBe(
      'Your signed-in account is not available. Refresh the page to try again.',
    );
  });

  it('shows a request error', () => {
    renderActions({ error: 'Could not check the garden integrity. Please try again.' });

    expect(screen.getByRole('alert').textContent).toBe(
      'Could not check the garden integrity. Please try again.',
    );
  });
});
