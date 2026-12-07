import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AppError } from '@kk-garden/shared/errors';
import { AccountDeletionRepository } from '@/services/account-deletion/account-deletion.repository';
import { jsonResponse } from './account-deletion-fixtures';

type UrlResult = { success: boolean; data?: string; errors?: AppError[] };
const getUrl = jest.fn<(path: string) => UrlResult>((path) => ({
  success: true,
  data: `https://api.garden.test${path}`,
}));
const fetchMock = jest.fn<typeof fetch>();
const repository = new AccountDeletionRepository({ getUrl } as never);
const request = { confirmation: 'DELETE' as const };
const firstError = (result: { success: boolean; errors?: AppError[] }) =>
  result.success ? null : result.errors?.[0];

describe('AccountDeletionRepository', () => {
  const realFetch = globalThis.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    globalThis.fetch = fetchMock;
  });

  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  it('sends DELETE /account with the confirmation and cookies', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ success: true }));

    expect(await repository.deleteAccount(request)).toEqual({
      success: true,
      data: { success: true },
    });
    expect(fetchMock).toHaveBeenCalledWith('https://api.garden.test/account', {
      method: 'DELETE',
      credentials: 'include',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
  });

  it('keeps the status and server message of a failure', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ statusCode: 403, message: 'Sign in again' }, 403));

    const error = firstError(await repository.deleteAccount(request));

    expect(error).toBeInstanceOf(AppError);
    expect(error).toMatchObject({ status: 403, message: 'Sign in again' });
  });

  it('uses a status message when the error body is not readable', async () => {
    fetchMock.mockResolvedValue(new Response('down', { status: 502 }));

    expect(firstError(await repository.deleteAccount(request))).toMatchObject({
      status: 502,
      message: 'The account deletion request failed (502).',
    });
  });

  it('refuses a success body that does not confirm the deletion', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ success: false }));

    expect((await repository.deleteAccount(request)).success).toBe(false);
  });

  it('fails without a request when the URL cannot be built', async () => {
    getUrl.mockReturnValueOnce({
      success: false,
      errors: [new AppError({ status: 500, message: 'No API URL' })],
    });

    expect(firstError(await repository.deleteAccount(request))?.message).toBe('No API URL');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('turns a network error into a failure', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

    expect(firstError(await repository.deleteAccount(request))?.message).toBe('Failed to fetch');
  });
});
