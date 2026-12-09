/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { createAuthState, deferred, fail, ok, type AuthState } from './auth-mocks';

let auth: AuthState;
const onErrorChange = jest.fn<(message: string | null) => void>();
jest.unstable_mockModule('@/features/auth/hooks/use-auth', () => ({ useAuth: () => auth }));

const { SocialSignInButtons } =
  await import('@/components/sign-in/SocialSignInButtons/SocialSignInButtons');

const click = async (name: string): Promise<void> => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });
};

describe('SocialSignInButtons', () => {
  beforeEach(() => {
    auth = createAuthState();
    onErrorChange.mockClear();
  });

  it('shows a Google and a GitHub button', () => {
    render(<SocialSignInButtons onErrorChange={onErrorChange} />);

    expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Continue with GitHub' })).toBeTruthy();
  });

  it('starts Google sign-in with the home page of this site as callback', async () => {
    render(<SocialSignInButtons onErrorChange={onErrorChange} />);

    await click('Continue with Google');

    expect(auth.signInWithSocial).toHaveBeenCalledWith('google', `${window.location.origin}/`);
  });

  it('starts GitHub sign-in', async () => {
    render(<SocialSignInButtons onErrorChange={onErrorChange} />);

    await click('Continue with GitHub');

    expect(auth.signInWithSocial.mock.calls[0][0]).toBe('github');
  });

  it('shows which provider is connecting and blocks both buttons', async () => {
    const pending = deferred<ReturnType<typeof ok>>();
    auth.signInWithSocial.mockReturnValue(pending.promise);
    render(<SocialSignInButtons onErrorChange={onErrorChange} />);

    await click('Continue with GitHub');

    expect(screen.getByRole('button', { name: 'Connecting to GitHub...' })).toBeTruthy();
    for (const button of screen.getAllByRole('button')) {
      expect((button as HTMLButtonElement).disabled).toBe(true);
    }
    await act(async () => pending.resolve(ok()));
  });

  it('names the provider in the general error', async () => {
    auth.signInWithSocial.mockResolvedValue(fail());
    render(<SocialSignInButtons onErrorChange={onErrorChange} />);

    await click('Continue with Google');

    expect(onErrorChange).toHaveBeenLastCalledWith(
      'Could not continue with Google. Please try again.',
    );
  });

  it('shows the error message of the failure and enables the buttons again', async () => {
    auth.signInWithSocial.mockResolvedValue(fail('Provider unavailable'));
    render(<SocialSignInButtons onErrorChange={onErrorChange} />);

    await click('Continue with GitHub');

    expect(onErrorChange).toHaveBeenLastCalledWith('Provider unavailable');
    expect(
      (screen.getByRole('button', { name: 'Continue with GitHub' }) as HTMLButtonElement).disabled,
    ).toBe(false);
  });
});
