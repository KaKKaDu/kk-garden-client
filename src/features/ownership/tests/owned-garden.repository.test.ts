import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AppError } from '@kk-garden/shared/errors';
import { OwnedGardenRepository } from '@/services/owned-garden/owned-garden.repository';
import { gardenResponse, jsonResponse } from './ownership-fixtures';

type UrlResult = { success: boolean; data?: string; errors?: AppError[] };
const getUrl = jest.fn<(path: string) => UrlResult>((path) => ({
  success: true,
  data: `https://api.garden.test${path}`,
}));
const fetchMock = jest.fn<typeof fetch>();
const repository = new OwnedGardenRepository({ getUrl } as never);
const messageOf = (result: { success: boolean; errors?: Error[] }) =>
  result.success ? null : result.errors?.[0].message;

describe('OwnedGardenRepository', () => {
  const realFetch = globalThis.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    globalThis.fetch = fetchMock;
  });

  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  it('reads the owned garden with the session cookie and no cache', async () => {
    fetchMock.mockResolvedValue(jsonResponse(gardenResponse([])));

    expect(await repository.getOwnedGarden()).toEqual({ success: true, data: gardenResponse([]) });
    expect(fetchMock).toHaveBeenCalledWith('https://api.garden.test/garden', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    });
  });

  it('uses the server error message', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ statusCode: 404, message: 'No garden' }, 404));

    expect(messageOf(await repository.getOwnedGarden())).toBe('No garden');
  });

  it('uses a status message without a server error', async () => {
    fetchMock.mockResolvedValue(new Response('down', { status: 503 }));

    expect(messageOf(await repository.getOwnedGarden())).toBe(
      'The owned garden request failed (503).',
    );
  });

  it('fails when the answer does not match the schema', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ generations: [] }));

    expect((await repository.getOwnedGarden()).success).toBe(false);
  });

  it('fails without a request when the URL cannot be built', async () => {
    getUrl.mockReturnValueOnce({ success: false, errors: [] });
    getUrl.mockReturnValueOnce({ success: true });

    expect(messageOf(await repository.getOwnedGarden())).toBe(
      'Owned garden URL resolution failed.',
    );
    expect(messageOf(await repository.getOwnedGarden())).toBe(
      'Owned garden URL resolution returned no data.',
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
