/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { renderHook } from '@testing-library/react';

type SessionState = {
  data: { session: object; user: object } | null;
  isPending: boolean;
  isRefetching: boolean;
  error: Error | null;
  refetch: () => void;
};
let sessionState: SessionState;
const useSession = jest.fn(() => sessionState);
const authService = {
  sendSignInOtp: jest.fn(async (...args: unknown[]) => ({ success: true, data: { args } })),
  signInWithEmailOtp: jest.fn(async (...args: unknown[]) => ({ success: true, data: { args } })),
  signInWithSocial: jest.fn(async (...args: unknown[]) => ({ success: true, data: { args } })),
  signInWithPasskey: jest.fn(async () => ({ success: true, data: {} })),
  signOut: jest.fn(async () => ({ success: true, data: {} })),
};
jest.unstable_mockModule('@/services/auth/auth.utils', () => ({
  getBetterAuthClient: () => ({ useSession }),
}));
jest.unstable_mockModule('@/services/auth/auth.container', () => ({
  getAuthService: () => authService,
}));

const { useAuth } = await import('../hooks/use-auth');

const signedIn = () => ({ session: { id: 's-1' }, user: { id: 'u-1', email: 'a@b.c' } });

describe('useAuth', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sessionState = {
      data: null,
      isPending: false,
      isRefetching: false,
      error: null,
      refetch: jest.fn(),
    };
  });

  it('reports a signed-out visitor', () => {
    const { result } = renderHook(() => useAuth());

    expect(result.current).toMatchObject({ session: null, user: null, isAuthenticated: false });
  });

  it('reports the session and user of a signed-in visitor', () => {
    sessionState.data = signedIn();

    const { result } = renderHook(() => useAuth());

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.session).toEqual({ id: 's-1' });
    expect(result.current.user).toEqual({ id: 'u-1', email: 'a@b.c' });
  });

  it('passes the loading, refetching and error state on', () => {
    const error = new Error('session failed');
    sessionState = { ...sessionState, isPending: true, isRefetching: true, error };

    const { result } = renderHook(() => useAuth());

    expect(result.current).toMatchObject({ isPending: true, isRefetching: true, error });
    expect(result.current.refreshSession).toBe(sessionState.refetch);
  });

  it('sends the sign-in calls to the auth service', async () => {
    const { result } = renderHook(() => useAuth());

    await result.current.sendSignInOtp('a@b.c');
    await result.current.signInWithEmailOtp('a@b.c', '123456');
    await result.current.signInWithSocial('google', 'https://garden.test/');
    await result.current.signInWithPasskey();
    await result.current.signOut();

    expect(authService.sendSignInOtp).toHaveBeenCalledWith('a@b.c');
    expect(authService.signInWithEmailOtp).toHaveBeenCalledWith('a@b.c', '123456');
    expect(authService.signInWithSocial).toHaveBeenCalledWith('google', 'https://garden.test/');
    expect(authService.signInWithPasskey).toHaveBeenCalledTimes(1);
    expect(authService.signOut).toHaveBeenCalledTimes(1);
  });

  it('keeps the same result object while nothing changes', () => {
    sessionState.data = signedIn();
    const { result, rerender } = renderHook(() => useAuth());
    const first = result.current;

    rerender();

    expect(result.current).toBe(first);
  });

  it('becomes signed out when the session goes away', () => {
    sessionState.data = signedIn();
    const { result, rerender } = renderHook(() => useAuth());

    sessionState = { ...sessionState, data: null };
    rerender();

    expect(result.current.isAuthenticated).toBe(false);
  });
});
