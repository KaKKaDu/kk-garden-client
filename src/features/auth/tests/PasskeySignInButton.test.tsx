/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { createAuthState, deferred, fail, ok, type AuthState } from './auth-mocks';

let auth: AuthState;
jest.unstable_mockModule('@/features/auth/hooks/use-auth', () => ({ useAuth: () => auth }));

const { PasskeySignInButton } =
  await import('@/components/sign-in/PasskeySignInButton/PasskeySignInButton');

const click = async (): Promise<void> => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button'));
  });
};

describe('PasskeySignInButton', () => {
  beforeEach(() => {
    auth = createAuthState();
  });

  it('shows the passkey button', () => {
    render(<PasskeySignInButton />);

    expect(screen.getByRole('button', { name: 'Continue with a passkey' })).toBeTruthy();
  });

  it('starts a passkey sign-in on click and shows no message on success', async () => {
    render(<PasskeySignInButton />);

    await click();

    expect(auth.signInWithPasskey).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('waits with a disabled button while the passkey prompt is open', async () => {
    const pending = deferred<ReturnType<typeof ok>>();
    auth.signInWithPasskey.mockReturnValue(pending.promise);
    render(<PasskeySignInButton />);

    await click();
    const button = screen.getByRole('button', {
      name: 'Waiting for passkey...',
    }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);

    await act(async () => pending.resolve(ok()));
    expect(screen.getByRole('button', { name: 'Continue with a passkey' })).toBeTruthy();
  });

  it('shows the error message of a failed sign-in', async () => {
    auth.signInWithPasskey.mockResolvedValue(fail('The operation was cancelled'));
    render(<PasskeySignInButton />);

    await click();

    expect(screen.getByRole('alert').textContent).toBe('The operation was cancelled');
  });

  it('shows a general error when the failure has no message', async () => {
    auth.signInWithPasskey.mockResolvedValue(fail());
    render(<PasskeySignInButton />);

    await click();

    expect(screen.getByRole('alert').textContent).toBe('Passkey sign-in failed. Please try again.');
  });
});
