import { jest } from '@jest/globals';
import { AppError, type SuccessDataAny } from '@kk-garden/shared/errors';

type AuthCall = (...args: unknown[]) => Promise<SuccessDataAny<object>>;

export const ok = (data: object = { status: true }) => ({ success: true as const, data });
export const fail = (message?: string) => ({
  success: false as const,
  errors: message === undefined ? [] : [new AppError({ status: 400, message })],
});

// One fake useAuth result that each test can adjust before rendering.
export const createAuthState = () => ({
  isAuthenticated: false,
  isPending: false,
  sendSignInOtp: jest.fn<AuthCall>(async () => ok()),
  signInWithEmailOtp: jest.fn<AuthCall>(async () => ok()),
  signInWithSocial: jest.fn<AuthCall>(async () => ok()),
  signInWithPasskey: jest.fn<AuthCall>(async () => ok()),
});

export type AuthState = ReturnType<typeof createAuthState>;

// Lets a test hold an auth call open to look at the pending state.
export const deferred = <T,>() => {
  let resolve: (value: T) => void = () => undefined;
  const promise = new Promise<T>((done) => (resolve = done));
  return { promise, resolve };
};
