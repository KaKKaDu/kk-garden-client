/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react';
import { fail, ok, verifyResponse } from './verification-fixtures';

type AnyResult = { success: boolean; data?: unknown; errors?: Error[] };
let auth: { isPending: boolean; user: { id: string } | null };
const checkOwnership = jest.fn<() => Promise<AnyResult>>();
const report = jest.fn();
jest.unstable_mockModule('@/features/auth/hooks/use-auth', () => ({ useAuth: () => auth }));
jest.unstable_mockModule('@/services/ownership-check/ownership-check.container', () => ({
  getOwnershipCheckService: () => ({ checkOwnership }),
}));
jest.unstable_mockModule('@/services/logger/logger.container', () => ({
  getLoggerService: () => ({ report }),
}));

const { useOwnershipVerification } =
  await import('@/components/verification/VerificationView/use-ownership-verification/use-ownership-verification');

describe('useOwnershipVerification', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    auth = { isPending: false, user: { id: 'user-1' } };
    checkOwnership.mockResolvedValue(ok(verifyResponse(100)));
  });

  it('runs the check once when the account is known', async () => {
    const { result, rerender } = renderHook(() => useOwnershipVerification());

    await waitFor(() => expect(result.current.response).toEqual(verifyResponse(100)));
    rerender();
    expect(checkOwnership).toHaveBeenCalledTimes(1);
    expect(result.current.canRunCheck).toBe(true);
  });

  it('waits for the session before the first check', async () => {
    auth = { isPending: true, user: null };
    const { result, rerender } = renderHook(() => useOwnershipVerification());
    expect(result.current.canRunCheck).toBe(false);
    expect(checkOwnership).not.toHaveBeenCalled();

    auth = { isPending: false, user: { id: 'user-1' } };
    rerender();

    await waitFor(() => expect(checkOwnership).toHaveBeenCalledTimes(1));
  });

  it('does not check without a user and explains a manual run', async () => {
    auth = { isPending: false, user: null };
    const { result } = renderHook(() => useOwnershipVerification());

    await act(() => result.current.runCheck());

    expect(checkOwnership).not.toHaveBeenCalled();
    expect(result.current.error).toBe('Could not identify your signed-in account.');
  });

  it('shows and logs a failed check', async () => {
    checkOwnership.mockResolvedValue(fail('Server down'));
    const { result } = renderHook(() => useOwnershipVerification());

    await waitFor(() => expect(result.current.error).toBe('Server down'));
    expect(report).toHaveBeenCalledWith('ownership.verifyGarden', expect.anything());
    expect(result.current.response).toBeNull();
  });

  it('clears the old result while checking again', async () => {
    const { result } = renderHook(() => useOwnershipVerification());
    await waitFor(() => expect(result.current.response).not.toBeNull());
    let finish: (value: AnyResult) => void = () => undefined;
    checkOwnership.mockReturnValueOnce(new Promise((done) => (finish = done)));

    act(() => void result.current.runCheck());
    expect(result.current.response).toBeNull();
    expect(result.current.isChecking).toBe(true);

    await act(async () => finish(ok(verifyResponse(86))));
    expect(result.current.response?.percentage).toBe(86);
    expect(result.current.isChecking).toBe(false);
  });
});
