/** @jest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react';
import { fail, ok } from './account-deletion-fixtures';

type AnyResult = { success: boolean; data?: unknown; errors?: Error[] };
const deleteAccount = jest.fn<(request: { confirmation: string }) => Promise<AnyResult>>();
const signOut = jest.fn<() => Promise<AnyResult>>();
const report = jest.fn<(scope: string, result: unknown) => void>();
jest.unstable_mockModule('@/services/account-deletion/account-deletion.container', () => ({
  getAccountDeletionService: () => ({ deleteAccount }),
}));
jest.unstable_mockModule('@/features/auth/hooks/use-auth', () => ({
  useAuth: () => ({ signOut }),
}));
jest.unstable_mockModule('@/services/logger/logger.container', () => ({
  getLoggerService: () => ({ report }),
}));

const { useAccountDeletion } =
  await import('@/components/profile/AccountDeletionDangerZone/use-account-deletion/use-account-deletion');

let consoleError: ReturnType<typeof jest.spyOn>;
const navigated = () =>
  consoleError.mock.calls.some((call: unknown[]) => String(call[0]).includes('navigation'));

describe('useAccountDeletion', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    deleteAccount.mockResolvedValue(ok({ success: true }));
    signOut.mockResolvedValue(ok({}));
  });

  afterEach(() => {
    consoleError.mockRestore();
  });

  it('starts idle', () => {
    const { result } = renderHook(() => useAccountDeletion());

    expect(result.current).toMatchObject({
      error: null,
      isDeleting: false,
      isSigningOut: false,
      requiresFreshSignIn: false,
    });
  });

  it('deletes the account and goes to the sign-in page', async () => {
    const { result } = renderHook(() => useAccountDeletion());

    await act(() => result.current.deleteAccount('DELETE'));

    expect(deleteAccount).toHaveBeenCalledWith({ confirmation: 'DELETE' });
    expect(navigated()).toBe(true);
    expect(result.current.isDeleting).toBe(false);
    expect(report).not.toHaveBeenCalled();
  });

  it('refuses a wrong confirmation without a request', async () => {
    const { result } = renderHook(() => useAccountDeletion());

    await act(() => result.current.deleteAccount('delete'));

    expect(deleteAccount).not.toHaveBeenCalled();
    expect(result.current.error).toBe('Could not delete the account. Please try again.');
    expect(report).toHaveBeenCalledWith('account-deletion.deleteAccount', expect.anything());
  });

  it('asks for a fresh sign-in on 403', async () => {
    deleteAccount.mockResolvedValue(fail('Sign in again', 403));
    const { result } = renderHook(() => useAccountDeletion());

    await act(() => result.current.deleteAccount('DELETE'));

    expect(result.current).toMatchObject({
      requiresFreshSignIn: true,
      error: null,
      isDeleting: false,
    });
    expect(navigated()).toBe(false);
  });

  it('shows a general error for other failures and unconfirmed answers', async () => {
    deleteAccount.mockResolvedValueOnce(fail('Service unavailable', 503));
    const { result } = renderHook(() => useAccountDeletion());
    await act(() => result.current.deleteAccount('DELETE'));
    expect(result.current.error).toBe('Could not delete the account. Please try again.');

    deleteAccount.mockResolvedValueOnce(ok({ success: false }));
    await act(() => result.current.deleteAccount('DELETE'));

    expect(result.current.error).toBe('Could not delete the account. Please try again.');
    expect(report).toHaveBeenCalledTimes(2);
    expect(navigated()).toBe(false);
  });

  it('ignores a second deletion while one is running', async () => {
    let finish: (value: AnyResult) => void = () => undefined;
    deleteAccount.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const { result } = renderHook(() => useAccountDeletion());

    let running: Promise<void> = Promise.resolve();
    act(() => {
      running = result.current.deleteAccount('DELETE');
    });
    expect(result.current.isDeleting).toBe(true);
    await act(() => result.current.deleteAccount('DELETE'));
    await act(async () => {
      finish(fail('Service unavailable', 503));
      await running;
    });

    expect(deleteAccount).toHaveBeenCalledTimes(1);
  });

  it('signs out and goes to the sign-in page', async () => {
    const { result } = renderHook(() => useAccountDeletion());

    await act(() => result.current.signInAgain());

    expect(signOut).toHaveBeenCalledTimes(1);
    expect(navigated()).toBe(true);
    expect(result.current.isSigningOut).toBe(true);
  });

  it('shows a sign-out failure and lets the user try again', async () => {
    const failure = fail('session store down');
    signOut.mockResolvedValue(failure);
    const { result } = renderHook(() => useAccountDeletion());

    await act(() => result.current.signInAgain());

    expect(result.current).toMatchObject({
      error: 'Could not sign you out. Please try again.',
      isSigningOut: false,
    });
    expect(report).toHaveBeenCalledWith('account-deletion.signOut', failure);
  });
});
