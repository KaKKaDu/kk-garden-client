/** @jest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react';
import { AppError } from '@kk-garden/shared/errors';

type AnyResult = { success: boolean; data?: unknown; errors?: AppError[] };
const listPasskeys = jest.fn<() => Promise<AnyResult>>();
const addPasskey = jest.fn<() => Promise<AnyResult>>();
const renamePasskey = jest.fn<(id: string, name: string) => Promise<AnyResult>>();
const deletePasskey = jest.fn<(id: string) => Promise<AnyResult>>();
const signOut = jest.fn<() => Promise<AnyResult>>();
const report = jest.fn<(scope: string, result: unknown) => void>();
jest.unstable_mockModule('@/services/auth/auth.container', () => ({
  getAuthService: () => ({ listPasskeys, addPasskey, renamePasskey, deletePasskey }),
}));
jest.unstable_mockModule('@/features/auth/hooks/use-auth', () => ({
  useAuth: () => ({ signOut }),
}));
jest.unstable_mockModule('@/services/logger/logger.container', () => ({
  getLoggerService: () => ({ report }),
}));

const { usePasskeys } =
  await import('@/components/settings/PasskeySettings/use-passkeys/use-passkeys');

const passkey = { id: 'pk-1', name: 'Laptop', createdAt: new Date('2026-12-09T10:00:00Z') };
const ok = (data: unknown): AnyResult => ({ success: true, data });
const fail = (status: number, message: string, code?: string): AnyResult => ({
  success: false,
  errors: [new AppError({ status, message, context: code === undefined ? undefined : { code } })],
});

const renderLoaded = async () => {
  const hook = renderHook(() => usePasskeys());
  await waitFor(() => expect(hook.result.current.isLoading).toBe(false));
  return hook;
};

let consoleError: ReturnType<typeof jest.spyOn>;

describe('usePasskeys', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    listPasskeys.mockResolvedValue(ok([passkey]));
    addPasskey.mockResolvedValue(ok({ id: 'pk-2' }));
    renamePasskey.mockResolvedValue(ok({ passkey }));
    deletePasskey.mockResolvedValue(ok({ status: true }));
    signOut.mockResolvedValue(ok({}));
  });

  afterEach(() => {
    consoleError.mockRestore();
  });

  it('loads the passkeys on mount', async () => {
    const { result } = await renderLoaded();

    expect(result.current.passkeys).toEqual([passkey]);
    expect(result.current.feedback).toBeNull();
    expect(result.current.isBusy).toBe(false);
  });

  it('shows a load error', async () => {
    listPasskeys.mockResolvedValue(fail(500, 'down'));

    const { result } = await renderLoaded();

    expect(result.current.passkeys).toEqual([]);
    expect(result.current.feedback).toEqual({
      kind: 'error',
      message: 'Could not load your passkeys.',
    });
    expect(report).toHaveBeenCalledWith('auth.listPasskeys', expect.anything());
  });

  it('adds a passkey and reloads the list', async () => {
    const { result } = await renderLoaded();

    await act(() => result.current.addPasskey());

    expect(addPasskey).toHaveBeenCalledTimes(1);
    expect(listPasskeys).toHaveBeenCalledTimes(2);
    expect(result.current.feedback).toEqual({ kind: 'success', message: 'Passkey added.' });
    expect(result.current.isAdding).toBe(false);
  });

  it('shows a short message instead of the browser error when creation is cancelled', async () => {
    addPasskey.mockResolvedValue(
      fail(
        400,
        'The operation either timed out or was not allowed. See: https://www.w3.org/TR/webauthn-2/',
        'ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY',
      ),
    );
    const { result } = await renderLoaded();

    await act(() => result.current.addPasskey());

    expect(result.current.feedback).toEqual({
      kind: 'error',
      message: 'Passkey creation was cancelled.',
    });
    expect(listPasskeys).toHaveBeenCalledTimes(1);
  });

  it('says when the passkey is already added', async () => {
    addPasskey.mockResolvedValue(
      fail(400, 'Previously registered', 'ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED'),
    );
    const { result } = await renderLoaded();

    await act(() => result.current.addPasskey());

    expect(result.current.feedback?.message).toBe('This passkey is already added.');
  });

  it('hides other library errors behind a general message', async () => {
    addPasskey.mockResolvedValue(fail(500, 'Something long and technical'));
    const { result } = await renderLoaded();

    await act(() => result.current.addPasskey());

    expect(result.current.feedback?.message).toBe('Could not add a passkey.');
  });

  it('renames a passkey and reports success', async () => {
    const { result } = await renderLoaded();
    let isRenamed: boolean = false;

    await act(async () => {
      isRenamed = await result.current.renamePasskey('pk-1', 'Phone');
    });

    expect(renamePasskey).toHaveBeenCalledWith('pk-1', 'Phone');
    expect(isRenamed).toBe(true);
    expect(result.current.busyPasskeyId).toBeNull();
    expect(result.current.feedback?.message).toBe('Passkey renamed.');
  });

  it('asks for a fresh sign-in when removal is refused with 403', async () => {
    deletePasskey.mockResolvedValue(fail(403, 'Session is not fresh'));
    const { result } = await renderLoaded();

    await act(() => result.current.deletePasskey('pk-1'));

    expect(result.current.requiresFreshSignIn).toBe(true);
    expect(result.current.feedback).toBeNull();
    expect(result.current.passkeys).toEqual([passkey]);
  });

  it('shows a generic error when removal fails otherwise', async () => {
    deletePasskey.mockResolvedValue(fail(500, 'down'));
    const { result } = await renderLoaded();

    await act(() => result.current.deletePasskey('pk-1'));

    expect(result.current.requiresFreshSignIn).toBe(false);
    expect(result.current.feedback).toEqual({
      kind: 'error',
      message: 'Could not remove the passkey.',
    });
  });

  it('shows an error when signing out for a fresh sign-in fails', async () => {
    signOut.mockResolvedValue(fail(500, 'down'));
    const { result } = await renderLoaded();

    await act(() => result.current.signInAgain());

    expect(result.current.isSigningOut).toBe(false);
    expect(result.current.feedback?.message).toBe('Could not sign out. Please try again.');
  });
});
