import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AppError } from '@kk-garden/shared/errors';
import { GardenSharingRepository } from '@/services/garden-sharing/garden-sharing.repository';
import { jsonResponse, listPage, lookupCode, profileCard } from './approvals-fixtures';

type UrlResult = { success: boolean; data?: string; errors?: AppError[] };
const getUrl = jest.fn<(path: string) => UrlResult>((path) => ({
  success: true,
  data: `https://api.garden.test${path}`,
}));
const fetchMock = jest.fn<typeof fetch>();
const repository = new GardenSharingRepository({ getUrl } as never);
const firstError = (result: { success: boolean; errors?: AppError[] }) =>
  result.success ? null : result.errors?.[0];

describe('GardenSharingRepository', () => {
  const realFetch = globalThis.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    globalThis.fetch = fetchMock;
  });

  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  it('looks up a profile card by posting the code', async () => {
    fetchMock.mockResolvedValue(jsonResponse(profileCard()));

    expect(await repository.lookupProfileCard(lookupCode)).toEqual({
      success: true,
      data: profileCard(),
    });
    expect(fetchMock).toHaveBeenCalledWith('https://api.garden.test/sharing/lookup', {
      method: 'POST',
      credentials: 'include',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lookupCode }),
    });
  });

  it('creates an access request', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ requestId: 'r-1' }));

    expect(await repository.createRequest(lookupCode)).toEqual({
      success: true,
      data: { requestId: 'r-1' },
    });
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.garden.test/sharing/requests');
  });

  it('lists requests and grants with the query in the URL', async () => {
    fetchMock.mockImplementation(async () => jsonResponse(listPage(['a'])));

    await repository.listRequests({ direction: 'incoming', page: 2, pageSize: 50 });
    await repository.listGrants({ direction: 'outgoing', page: 1, pageSize: 10 });

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      'https://api.garden.test/sharing/requests?direction=incoming&page=2&pageSize=50',
      'https://api.garden.test/sharing/grants?direction=outgoing&page=1&pageSize=10',
    ]);
  });

  it('refuses an invalid list query without a request', async () => {
    const result = await repository.listGrants({
      direction: 'sideways' as never,
      page: 1,
      pageSize: 50,
    });

    expect(result.success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('runs actions on encoded ids', async () => {
    fetchMock.mockImplementation(async () => jsonResponse({ success: true }));

    await repository.acceptRequest('r/1');
    await repository.declineRequest('r/1');
    await repository.cancelRequest('r/1');
    await repository.revokeGrant('g 1');

    expect(fetchMock.mock.calls.map(([url, options]) => [options?.method, url])).toEqual([
      ['POST', 'https://api.garden.test/sharing/requests/r%2F1/accept'],
      ['POST', 'https://api.garden.test/sharing/requests/r%2F1/decline'],
      ['DELETE', 'https://api.garden.test/sharing/requests/r%2F1'],
      ['DELETE', 'https://api.garden.test/sharing/grants/g%201'],
    ]);
  });

  it('keeps the status and server message of a failed request', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ statusCode: 404, message: 'No profile with that code' }, 404),
    );

    const error = firstError(await repository.lookupProfileCard(lookupCode));

    expect(error?.message).toBe('No profile with that code');
    expect(error?.status).toBe(404);
  });

  it('uses a status message without a server error, and fails on schema mismatches', async () => {
    fetchMock.mockResolvedValueOnce(new Response('down', { status: 502 }));
    expect(firstError(await repository.revokeGrant('g-1'))?.message).toBe(
      'The garden sharing request failed (502).',
    );

    fetchMock.mockResolvedValueOnce(jsonResponse({ success: 'yes' }));
    expect((await repository.revokeGrant('g-1')).success).toBe(false);
  });

  it('fails without a request when the URL cannot be built', async () => {
    getUrl.mockReturnValueOnce({ success: false, errors: [] });

    expect(firstError(await repository.revokeGrant('g-1'))?.message).toBe(
      'Garden sharing URL resolution failed.',
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
