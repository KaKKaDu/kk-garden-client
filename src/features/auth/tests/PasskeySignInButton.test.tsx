/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { createAuthState, deferred, fail, ok, type AuthState } from './auth-mocks';

let auth: AuthState;
const onErrorChange = jest.fn<(message: string | null) => void>();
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
    onErrorChange.mockClear();
  });

  it('shows the passkey button', () => {
    render(<PasskeySignInButton onErrorChange={onErrorChange} />);

    expect(screen.getByRole('button', { name: 'Continue with a passkey' })).toBeTruthy();
  });

  it('starts a passkey sign-in on click and shows no message on success', async () => {
    render(<PasskeySignInButton onErrorChange={onErrorChange} />);

    await click();

    expect(auth.signInWithPasskey).toHaveBeenCalledTimes(1);
    expect(onErrorChange).toHaveBeenNthCalledWith(1, null);
    expect(onErrorChange).toHaveBeenLastCalledWith(null);
  });

  it('waits with a disabled button while the passkey prompt is open', async () => {
    const pending = deferred<ReturnType<typeof ok>>();
    auth.signInWithPasskey.mockReturnValue(pending.promise);
    render(<PasskeySignInButton onErrorChange={onErrorChange} />);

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
    render(<PasskeySignInButton onErrorChange={onErrorChange} />);

    await click();

    expect(onErrorChange).toHaveBeenLastCalledWith('The operation was cancelled');
  });

  it('shows a general error when the failure has no message', async () => {
    auth.signInWithPasskey.mockResolvedValue(fail());
    render(<PasskeySignInButton onErrorChange={onErrorChange} />);

    await click();

    expect(onErrorChange).toHaveBeenLastCalledWith('Passkey sign-in failed. Please try again.');
  });
});
