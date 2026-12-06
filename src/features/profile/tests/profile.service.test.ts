import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { ProfileService } from '@/services/profile/profile.service';
import { configuredProfile, fail, ok } from './profile-fixtures';

type AnyResult = { success: boolean; data?: unknown; errors?: Error[] };
const createRepository = () => ({
  getProfile: jest.fn<() => Promise<AnyResult>>(async () => ok(configuredProfile)),
  updateProfile: jest.fn<(fields: object) => Promise<AnyResult>>(async () => ok(configuredProfile)),
  requestAvatarUpload: jest.fn<(metadata: object) => Promise<AnyResult>>(async () =>
    ok({ uploadId: 'upload-1', uploadUrl: 'https://upload.test/put', expiresAt: 'soon' }),
  ),
  uploadAvatar: jest.fn<(url: string, file: File) => Promise<AnyResult>>(async () =>
    ok({ uploaded: true }),
  ),
  finalizeAvatar: jest.fn<(uploadId: string) => Promise<AnyResult>>(async () =>
    ok({ avatar: configuredProfile.avatar }),
  ),
});

const file = new File(['png'], 'avatar.png', { type: 'image/png' });
const metadata = { contentType: 'image/png' as const, byteSize: 3 };

describe('ProfileService', () => {
  let repository: ReturnType<typeof createRepository>;
  let service: ProfileService;

  beforeEach(() => {
    repository = createRepository();
    service = new ProfileService(repository as never);
  });

  it('passes profile reads and updates to the repository', async () => {
    expect(await service.getProfile()).toEqual(ok(configuredProfile));
    await service.updateProfile({ bio: null });

    expect(repository.updateProfile).toHaveBeenCalledWith({ bio: null });
  });

  it('uploads an avatar in three steps', async () => {
    const result = await service.uploadAvatar(file, metadata);

    expect(repository.requestAvatarUpload).toHaveBeenCalledWith(metadata);
    expect(repository.uploadAvatar).toHaveBeenCalledWith('https://upload.test/put', file);
    expect(repository.finalizeAvatar).toHaveBeenCalledWith('upload-1');
    expect(result).toEqual(ok({ avatar: configuredProfile.avatar }));
  });

  it('stops when the upload cannot be requested', async () => {
    const failure = fail('Too many uploads', 429);
    repository.requestAvatarUpload.mockResolvedValue(failure);

    expect(await service.uploadAvatar(file, metadata)).toEqual(failure);
    expect(repository.uploadAvatar).not.toHaveBeenCalled();
  });

  it('fails when the upload request returns no data', async () => {
    repository.requestAvatarUpload.mockResolvedValue({ success: true });

    const result = await service.uploadAvatar(file, metadata);

    expect(result.success).toBe(false);
    expect(result.success ? null : result.errors[0].message).toBe(
      'Avatar upload request returned no data.',
    );
  });

  it('does not finalize when the file upload fails', async () => {
    const failure = fail('The avatar upload failed (403).');
    repository.uploadAvatar.mockResolvedValue(failure);

    expect(await service.uploadAvatar(file, metadata)).toEqual(failure);
    expect(repository.finalizeAvatar).not.toHaveBeenCalled();
  });

  it('returns the finalize failure', async () => {
    const failure = fail('Upload expired', 410);
    repository.finalizeAvatar.mockResolvedValue(failure);

    expect(await service.uploadAvatar(file, metadata)).toEqual(failure);
  });
});
