import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AppError } from '@kk-garden/shared/errors';
import { ProfileRepository } from '@/services/profile/profile.repository';
import { configuredProfile } from './profile-fixtures';

type UrlResult = { success: boolean; data?: string; errors?: AppError[] };
const getUrl = jest.fn<(path: string) => UrlResult>((path) => ({
  success: true,
  data: `https://api.garden.test${path}`,
}));
const fetchMock = jest.fn<typeof fetch>();
const respond = (body: unknown, status = 200) =>
  fetchMock.mockResolvedValue(new Response(JSON.stringify(body), { status }));
const repository = new ProfileRepository({ getUrl } as never);
const messageOf = (result: { success: boolean; errors?: Error[] }) =>
  result.success ? null : result.errors?.[0].message;

describe('ProfileRepository', () => {
  const realFetch = globalThis.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    globalThis.fetch = fetchMock;
  });

  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  it('reads the profile with the session cookie and no cache', async () => {
    respond(configuredProfile);

    expect(await repository.getProfile()).toEqual({ success: true, data: configuredProfile });
    expect(fetchMock).toHaveBeenCalledWith('https://api.garden.test/profile', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    });
  });

  it('sends updates as JSON', async () => {
    respond(configuredProfile);

    await repository.updateProfile({ displayName: 'Rose', bio: null });

    expect(fetchMock.mock.calls[0][1]).toMatchObject({
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ displayName: 'Rose', bio: null }),
    });
  });

  it('asks for an upload slot and finalizes it', async () => {
    const slot = {
      uploadId: 'upload-1',
      uploadUrl: 'https://upload.test/put',
      expiresAt: '2026-12-07T10:00:00.000Z',
    };
    respond(slot);
    expect(
      await repository.requestAvatarUpload({ contentType: 'image/png', byteSize: 10 }),
    ).toEqual({ success: true, data: slot });

    respond({ avatar: configuredProfile.avatar });
    await repository.finalizeAvatar('upload-1');

    expect(getUrl.mock.calls.map(([path]) => path)).toEqual([
      '/profile/avatar/upload',
      '/profile/avatar/finalize',
    ]);
    expect(fetchMock.mock.calls[1][1]?.body).toBe(JSON.stringify({ uploadId: 'upload-1' }));
  });

  it('fails on an error status', async () => {
    respond({ message: 'nope' }, 401);

    expect(messageOf(await repository.getProfile())).toBe('The profile request failed (401).');
  });

  it('fails when the answer does not match the schema', async () => {
    respond({ configured: true });

    expect((await repository.getProfile()).success).toBe(false);
  });

  it('fails when the API URL cannot be built', async () => {
    getUrl.mockReturnValueOnce({
      success: false,
      errors: [new AppError({ status: 500, message: 'No base URL' })],
    });
    getUrl.mockReturnValueOnce({ success: false, errors: [] });
    getUrl.mockReturnValueOnce({ success: true });

    expect(messageOf(await repository.getProfile())).toBe('No base URL');
    expect(messageOf(await repository.getProfile())).toBe('Profile URL resolution failed.');
    expect(messageOf(await repository.getProfile())).toBe(
      'Profile URL resolution returned no data.',
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('puts the avatar file to the upload URL with its type', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 200 }));
    const file = new File(['png'], 'avatar.png', { type: 'image/png' });

    expect(await repository.uploadAvatar('https://upload.test/put', file)).toEqual({
      success: true,
      data: { uploaded: true },
    });
    expect(fetchMock).toHaveBeenCalledWith('https://upload.test/put', {
      method: 'PUT',
      headers: { 'Content-Type': 'image/png' },
      body: file,
    });
  });

  it('turns a failed or broken avatar upload into a failure', async () => {
    const file = new File(['png'], 'avatar.png', { type: 'image/png' });
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 403 }));
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    expect(messageOf(await repository.uploadAvatar('https://upload.test/put', file))).toBe(
      'The avatar upload failed (403).',
    );
    expect(messageOf(await repository.uploadAvatar('https://upload.test/put', file))).toBe(
      'Failed to fetch',
    );
  });
});
