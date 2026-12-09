import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import type { ApiUrlResult } from '@/services/api/api.types';

const client = { id: 'auth-client' };
const createAuthClient = jest.fn((options: object) => ({ ...client, options }));
jest.unstable_mockModule('better-auth/react', () => ({ createAuthClient }));
jest.unstable_mockModule('better-auth/client/plugins', () => ({
  emailOTPClient: () => 'email-otp',
}));
jest.unstable_mockModule('@better-auth/passkey/client', () => ({ passkeyClient: () => 'passkey' }));

// The client is cached in the module, so each test loads a fresh copy.
const load = async () => {
  jest.resetModules();
  return import('@/services/auth/auth.utils');
};
const apiService = (result: ApiUrlResult = { success: true, data: 'https://api.test/' }) =>
  ({ getUrl: jest.fn(() => result) }) as never;
const globals = globalThis as { window?: unknown };
const messageOf = (result: { success: boolean; errors?: Error[] }) =>
  result.success ? null : result.errors?.[0].message;

describe('auth utils', () => {
  beforeEach(() => {
    createAuthClient.mockClear();
    globals.window = {};
  });

  afterEach(() => {
    delete globals.window;
  });

  it('creates the Better Auth client for the API origin', async () => {
    const { getBetterAuthClient } = await load();

    getBetterAuthClient(apiService());

    expect(createAuthClient).toHaveBeenCalledWith({
      baseURL: 'https://api.test/',
      basePath: '/api/auth',
      fetchOptions: { credentials: 'include' },
      plugins: ['email-otp', 'passkey'],
    });
  });

  it('creates the client only once', async () => {
    const { getBetterAuthClient } = await load();

    const first = getBetterAuthClient(apiService());
    const second = getBetterAuthClient(apiService());

    expect(second).toBe(first);
    expect(createAuthClient).toHaveBeenCalledTimes(1);
  });

  it('throws when the API URL cannot be built', async () => {
    const { getBetterAuthClient } = await load();

    expect(() =>
      getBetterAuthClient(
        apiService({ success: false, errors: [new Error('No API URL')] as never }),
      ),
    ).toThrow('No API URL');
    expect(() => getBetterAuthClient(apiService({ success: true }))).toThrow(
      'API base URL resolution returned no data.',
    );
  });

  it('returns the data of a successful operation', async () => {
    const { executeAuthOperation } = await load();
    const operation = jest.fn<(client: unknown) => Promise<{ data: object; error: null }>>(
      async () => ({ data: { token: 't' }, error: null }),
    );

    const result = await executeAuthOperation(apiService(), operation);

    expect(result).toEqual({ success: true, data: { token: 't' } });
    expect(operation).toHaveBeenCalledWith(expect.objectContaining({ id: 'auth-client' }));
  });

  it('turns an auth error into a failure with its message or a fallback', async () => {
    const { executeAuthOperation } = await load();

    const withMessage = await executeAuthOperation(apiService(), async () => ({
      data: null,
      error: { message: 'Invalid OTP' },
    }));
    const withoutMessage = await executeAuthOperation(apiService(), async () => ({
      data: null,
      error: {},
    }));

    expect(messageOf(withMessage)).toBe('Invalid OTP');
    expect(messageOf(withoutMessage)).toBe('The authentication request failed.');
  });

  it('keeps the status of an auth error', async () => {
    const { executeAuthOperation } = await load();

    const result = await executeAuthOperation(apiService(), async () => ({
      data: null,
      error: { message: 'Session is not fresh', status: 403, code: 'SESSION_NOT_FRESH' },
    }));

    expect(result.success ? null : result.errors[0].status).toBe(403);
    expect(result.success ? null : result.errors[0].context).toEqual({ code: 'SESSION_NOT_FRESH' });
  });

  it('validates a successful response and passes errors through', async () => {
    const { validateAuthResponse } = await load();
    const { passkeyListSchema } = await import('@/features/auth/schemas/passkey.schemas');
    const error = { message: 'Unauthorized', status: 401 };

    const valid = validateAuthResponse(
      {
        data: [{ id: 'pk-1', createdAt: '2026-12-09T00:00:00Z', publicKey: 'secret' }],
        error: null,
      },
      passkeyListSchema,
    );

    expect(valid.data).toEqual([{ id: 'pk-1', createdAt: new Date('2026-12-09T00:00:00Z') }]);
    expect(validateAuthResponse({ data: null, error }, passkeyListSchema)).toEqual({
      data: null,
      error,
    });
    expect(() => validateAuthResponse({ data: [{}], error: null }, passkeyListSchema)).toThrow();
  });

  it('fails when the operation returns no data', async () => {
    const { executeAuthOperation } = await load();

    const result = await executeAuthOperation(apiService(), async () => ({
      data: null,
      error: null,
    }));

    expect(messageOf(result)).toBe('The authentication request returned no data.');
  });

  it('refuses to run outside the browser', async () => {
    const { executeAuthOperation } = await load();
    delete globals.window;
    const operation = jest.fn(async () => ({ data: {}, error: null }));

    const result = await executeAuthOperation(apiService(), operation);

    expect(messageOf(result)).toBe('Better Auth operations must run in a browser.');
    expect(operation).not.toHaveBeenCalled();
  });

  it('returns a thrown error instead of throwing', async () => {
    const { executeAuthOperation } = await load();

    const result = await executeAuthOperation(apiService(), async () => {
      throw new Error('network down');
    });

    expect(messageOf(result)).toBe('network down');
  });
});
