import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AppError } from '@kk-garden/shared/errors';
import type { ApiUrlResult } from '@/services/api/api.types';

jest.unstable_mockModule('server-only', () => ({}), { virtual: true });

const { GardenViewResponseSchema } = await import('@kk-garden/shared/schemas');
const { MetadataRepository } = await import('../metadata.repository');
const { configuredProfile, jsonResponse, profileName, unconfiguredProfile } =
  await import('./metadata-fixtures');

const fetchMock = jest.fn<typeof fetch>();
const savedFetch = global.fetch;
const createRepository = (url: ApiUrlResult = { success: true, data: 'https://api.test/x' }) => {
  const getUrl = jest.fn<(path: string) => ApiUrlResult>(() => url);
  return { repository: new MetadataRepository({ getUrl } as never), getUrl };
};
const messageOf = (result: { success: boolean; errors?: Error[] }) =>
  result.success ? null : result.errors?.[0].message;

describe('MetadataRepository', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock;
  });

  afterEach(() => {
    global.fetch = savedFetch;
    jest.restoreAllMocks();
  });

  it('returns no name without a cookie and makes no request', async () => {
    const { repository } = createRepository();

    for (const cookie of [null, undefined, '']) {
      expect(await repository.getProfileName(cookie)).toEqual({
        success: true,
        data: { name: null },
      });
      expect(await repository.getSharedGardenOwnerName('g-1', cookie)).toEqual({
        success: true,
        data: { name: null },
      });
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reads the display name of a configured profile', async () => {
    const { repository, getUrl } = createRepository();
    fetchMock.mockResolvedValue(jsonResponse(configuredProfile));

    const result = await repository.getProfileName('session=abc');

    expect(result).toEqual({ success: true, data: { name: profileName } });
    expect(getUrl).toHaveBeenCalledWith('/profile');
    expect(fetchMock).toHaveBeenCalledWith('https://api.test/x', {
      headers: { cookie: 'session=abc' },
      cache: 'no-store',
    });
  });

  it('returns no name for a profile that is not set up yet', async () => {
    fetchMock.mockResolvedValue(jsonResponse(unconfiguredProfile));

    const result = await createRepository().repository.getProfileName('session=abc');

    expect(result.data).toEqual({ name: null });
  });

  it('fails on an error status or a body of the wrong shape', async () => {
    const { repository } = createRepository();
    fetchMock.mockResolvedValueOnce(jsonResponse({ message: 'nope' }, 401));
    fetchMock.mockResolvedValueOnce(jsonResponse({ configured: 'yes' }));

    expect(messageOf(await repository.getProfileName('session=abc'))).toBe(
      'The metadata request failed (401).',
    );
    expect((await repository.getProfileName('session=abc')).success).toBe(false);
  });

  it('fails when the API URL cannot be built', async () => {
    const withError = createRepository({
      success: false,
      errors: [new AppError({ status: 500, message: 'No API URL' })],
    }).repository;
    const withoutData = createRepository({ success: true }).repository;

    expect(messageOf(await withError.getProfileName('session=abc'))).toBe('No API URL');
    expect(messageOf(await withoutData.getProfileName('session=abc'))).toBe(
      'Metadata URL resolution returned no data.',
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('fails when the request itself throws', async () => {
    fetchMock.mockRejectedValue(new Error('network down'));

    expect(messageOf(await createRepository().repository.getProfileName('session=abc'))).toBe(
      'network down',
    );
  });

  it('reads the owner name of a shared garden with an encoded grant id', async () => {
    // A full garden view needs a whole generated garden, so only the parse step is stubbed here.
    const parse = jest
      .spyOn(GardenViewResponseSchema, 'parse')
      .mockImplementation((body) => body as never);
    fetchMock.mockResolvedValue(jsonResponse({ profile: { displayName: profileName } }));
    const { repository, getUrl } = createRepository();

    const result = await repository.getSharedGardenOwnerName('a/b', 'session=abc');

    expect(getUrl).toHaveBeenCalledWith('/garden/a%2Fb');
    expect(parse).toHaveBeenCalled();
    expect(result).toEqual({ success: true, data: { name: profileName } });
  });

  it('passes a shared garden failure on', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: 'Garden not found' }, 404));

    const result = await createRepository().repository.getSharedGardenOwnerName('g-1', 'c=1');

    expect(messageOf(result)).toBe('The metadata request failed (404).');
  });
});
