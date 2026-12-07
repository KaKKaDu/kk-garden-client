/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, render, screen, waitFor } from '@testing-library/react';
import { fail, ok, verifyResponse } from './ownership-fixtures';

type AnyResult = { success: boolean; data?: unknown; errors?: Error[] };
type Auth = { isAuthenticated: boolean; isPending: boolean; user: { id: string } | null };
let auth: Auth;
const checkOwnership = jest.fn<() => Promise<AnyResult>>();
const report = jest.fn();
jest.unstable_mockModule('@/features/auth/hooks/use-auth', () => ({ useAuth: () => auth }));
jest.unstable_mockModule('@/services/ownership-check/ownership-check.container', () => ({
  getOwnershipCheckService: () => ({ checkOwnership }),
}));
jest.unstable_mockModule('@/services/logger/logger.container', () => ({
  getLoggerService: () => ({ report }),
}));

const { useOwnershipStore } = await import('@/features/ownership/store/ownership.store');
const { OwnershipCheckProvider } =
  await import('@/components/ownership/OwnershipCheckProvider/OwnershipCheckProvider');

const renderProvider = () =>
  render(
    <OwnershipCheckProvider>
      <p>app</p>
    </OwnershipCheckProvider>,
  );
const state = () => useOwnershipStore.getState();

describe('OwnershipCheckProvider', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    auth = { isAuthenticated: true, isPending: false, user: { id: 'user-1' } };
    useOwnershipStore.setState({ status: 'idle', userId: null, error: null, checkRequest: 0 });
    checkOwnership.mockResolvedValue(ok(verifyResponse('success')));
  });

  it('renders its children', () => {
    renderProvider();

    expect(screen.getByText('app')).toBeTruthy();
  });

  it('checks the signed-in user and stores the result', async () => {
    renderProvider();
    expect(state()).toMatchObject({ status: 'loading', userId: 'user-1' });

    await waitFor(() => expect(state().status).toBe('assigned'));
    expect(checkOwnership).toHaveBeenCalledTimes(1);
  });

  it('stores not-assigned for a user without a garden', async () => {
    checkOwnership.mockResolvedValue(ok(verifyResponse('failed')));

    renderProvider();

    await waitFor(() => expect(state().status).toBe('not-assigned'));
  });

  it('stores an error and logs a failed check', async () => {
    checkOwnership.mockResolvedValue(fail('Server down'));

    renderProvider();

    await waitFor(() => expect(state().status).toBe('error'));
    expect(state().error).toBe('Could not check account ownership.');
    expect(report).toHaveBeenCalledWith('ownership.check', expect.anything());
  });

  it('waits while the session is loading', () => {
    auth = { isAuthenticated: false, isPending: true, user: null };

    renderProvider();

    expect(checkOwnership).not.toHaveBeenCalled();
    expect(state().status).toBe('idle');
  });

  it('resets the store for a signed-out visitor', () => {
    auth = { isAuthenticated: false, isPending: false, user: null };
    useOwnershipStore.setState({ status: 'assigned', userId: 'user-1' });

    renderProvider();

    expect(state()).toMatchObject({ status: 'idle', userId: null });
    expect(checkOwnership).not.toHaveBeenCalled();
  });

  it('checks again on a retry request', async () => {
    renderProvider();
    await waitFor(() => expect(state().status).toBe('assigned'));

    await act(async () => state().retryCheck());

    await waitFor(() => expect(checkOwnership).toHaveBeenCalledTimes(2));
  });

  it('ignores a result that arrives after the user changed', async () => {
    let finish: (value: AnyResult) => void = () => undefined;
    checkOwnership.mockReturnValueOnce(new Promise((done) => (finish = done)));
    checkOwnership.mockResolvedValueOnce(ok(verifyResponse('failed')));
    const { rerender } = renderProvider();

    auth = { ...auth, user: { id: 'user-2' } };
    rerender(
      <OwnershipCheckProvider>
        <p>app</p>
      </OwnershipCheckProvider>,
    );
    await waitFor(() => expect(state().status).toBe('not-assigned'));
    await act(async () => finish(ok(verifyResponse('success'))));

    expect(state()).toMatchObject({ status: 'not-assigned', userId: 'user-2' });
  });
});
