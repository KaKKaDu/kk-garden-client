import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AppError } from '@kk-garden/shared/errors';
import { OwnershipCheckRepository } from '@/services/ownership-check/ownership-check.repository';
import { jsonResponse, verifyResponse } from './ownership-fixtures';

type UrlResult = { success: boolean; data?: string; errors?: AppError[] };
const getUrl = jest.fn<(path: string) => UrlResult>((path) => ({
  success: true,
  data: `https://api.garden.test${path}`,
}));
const fetchMock = jest.fn<typeof fetch>();
const repository = new OwnershipCheckRepository({ getUrl } as never);
const messageOf = (result: { success: boolean; errors?: Error[] }) =>
  result.success ? null : result.errors?.[0].message;

describe('OwnershipCheckRepository', () => {
  const realFetch = globalThis.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    globalThis.fetch = fetchMock;
  });

  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  it('posts to /verify with the session cookie and no body', async () => {
    fetchMock.mockResolvedValue(jsonResponse(verifyResponse('success')));

    expect(await repository.checkOwnership()).toEqual({
      success: true,
      data: verifyResponse('success'),
    });
    expect(fetchMock).toHaveBeenCalledWith('https://api.garden.test/verify', {
      method: 'POST',
      credentials: 'include',
      cache: 'no-store',
    });
  });

  it('returns a check without a garden as a success', async () => {
    fetchMock.mockResolvedValue(jsonResponse(verifyResponse('failed')));

    expect((await repository.checkOwnership()).success).toBe(true);
  });

  it('fails on an error status without reading the server message', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ statusCode: 401, message: 'Sign in first' }, 401));

    expect(messageOf(await repository.checkOwnership())).toBe('Ownership check failed (401).');
  });

  it('fails when the answer is not JSON or does not match the schema', async () => {
    fetchMock.mockResolvedValueOnce(new Response('oops', { status: 200 }));
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ ...verifyResponse('success'), percentage: 101 }),
    );

    expect((await repository.checkOwnership()).success).toBe(false);
    expect((await repository.checkOwnership()).success).toBe(false);
  });

  it('fails without a request when the URL cannot be built', async () => {
    getUrl.mockReturnValueOnce({
      success: false,
      errors: [new AppError({ status: 500, message: 'No base URL' })],
    });
    getUrl.mockReturnValueOnce({ success: true });

    expect(messageOf(await repository.checkOwnership())).toBe('No base URL');
    expect(messageOf(await repository.checkOwnership())).toBe(
      'Ownership check URL resolution returned no data.',
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
