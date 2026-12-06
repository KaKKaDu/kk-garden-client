/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react';
import { configuredProfile, fail, newProfile, ok } from './profile-fixtures';

type AnyResult = { success: boolean; data?: unknown; errors?: Error[] };
const profileService = {
  getProfile: jest.fn<() => Promise<AnyResult>>(),
  updateProfile: jest.fn<(fields: object) => Promise<AnyResult>>(),
  uploadAvatar: jest.fn<(file: File, metadata: object) => Promise<AnyResult>>(),
};
const report = jest.fn();
jest.unstable_mockModule('@/services/profile/profile.container', () => ({
  getProfileService: () => profileService,
}));
jest.unstable_mockModule('@/services/logger/logger.container', () => ({
  getLoggerService: () => ({ report }),
}));

const { useProfileStore } = await import('@/features/profile/store/profile.store');
const { useEditProfile } =
  await import('@/components/profile/ProfileEditForm/use-edit-profile/use-edit-profile');

const newAvatar = { url: 'https://cdn.garden.test/new.png', expiresAt: '2026-12-08T10:00:00.000Z' };
const png = new File(['png'], 'avatar.png', { type: 'image/png' });

const renderLoaded = async () => {
  const view = renderHook(() => useEditProfile());
  await waitFor(() => expect(view.result.current.hasLoadedProfile).toBe(true));
  return view;
};

describe('useEditProfile', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useProfileStore.setState({ profile: null });
    profileService.getProfile.mockResolvedValue(ok(configuredProfile));
    profileService.updateProfile.mockResolvedValue(ok(configuredProfile));
    profileService.uploadAvatar.mockResolvedValue(ok({ avatar: newAvatar }));
    URL.createObjectURL = jest.fn(() => 'blob:preview');
    URL.revokeObjectURL = jest.fn();
  });

  it('loads the profile into the store', async () => {
    const { result } = await renderLoaded();

    expect(result.current.profile).toEqual(configuredProfile);
    expect(useProfileStore.getState().profile).toEqual(configuredProfile);
    expect(result.current.profileLoadError).toBeNull();
  });

  it('shows a load error and logs it', async () => {
    profileService.getProfile.mockResolvedValue(fail('Server down'));

    const { result } = await renderLoaded();

    expect(result.current.profileLoadError).toBe('Could not load your profile.');
    expect(report).toHaveBeenCalledWith(
      'profile.edit.load',
      expect.objectContaining({ success: false }),
    );
  });

  it('previews a chosen image and frees the preview when it is removed', async () => {
    const { result } = await renderLoaded();

    act(() => result.current.selectAvatarFile(png));
    expect(result.current.previewUrl).toBe('blob:preview');

    act(() => result.current.selectAvatarFile(null));
    expect(result.current.previewUrl).toBeNull();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:preview');
  });

  it('saves the name and a trimmed bio, or null for a blank bio', async () => {
    const { result } = await renderLoaded();

    await act(() => result.current.saveProfile({ displayName: 'Rose', bio: '  Tulips  ' }));
    await act(() => result.current.saveProfile({ displayName: 'Rose', bio: '   ' }));

    expect(profileService.updateProfile.mock.calls).toEqual([
      [{ displayName: 'Rose', bio: 'Tulips' }],
      [{ displayName: 'Rose', bio: null }],
    ]);
    expect(result.current.feedback).toEqual({ kind: 'success', message: 'Profile updated.' });
    expect(profileService.uploadAvatar).not.toHaveBeenCalled();
  });

  it('refuses an image of the wrong type before saving anything', async () => {
    const { result } = await renderLoaded();
    act(() => result.current.selectAvatarFile(new File(['gif'], 'a.gif', { type: 'image/gif' })));

    await act(() => result.current.saveProfile({ displayName: 'Rose', bio: '' }));

    expect(result.current.feedback?.kind).toBe('error');
    expect(result.current.feedback?.message).toMatch(
      /^Choose a JPEG, PNG, or WebP image up to 5 MB/,
    );
    expect(profileService.updateProfile).not.toHaveBeenCalled();
  });

  it('uploads a chosen image after the details and stores the new avatar', async () => {
    const { result } = await renderLoaded();
    act(() => result.current.selectAvatarFile(png));

    await act(() => result.current.saveProfile({ displayName: 'Rose', bio: '' }));

    expect(profileService.uploadAvatar).toHaveBeenCalledWith(png, {
      contentType: 'image/png',
      byteSize: 3,
    });
    expect(useProfileStore.getState().profile?.avatar).toEqual(newAvatar);
    expect(result.current.previewUrl).toBeNull();
  });

  it('says the details were saved when only the image fails', async () => {
    profileService.uploadAvatar.mockResolvedValue(fail('Upload expired', 410));
    const { result } = await renderLoaded();
    act(() => result.current.selectAvatarFile(png));

    await act(() => result.current.saveProfile({ displayName: 'Rose', bio: '' }));

    expect(result.current.feedback?.message).toBe(
      'Your profile details were saved, but the image could not be updated.',
    );
    expect(report).toHaveBeenCalledWith('profile.edit.uploadAvatar', expect.anything());
    expect(result.current.previewUrl).toBe('blob:preview');
  });

  it('reports a failed save and keeps the old profile', async () => {
    profileService.getProfile.mockResolvedValue(ok(newProfile));
    profileService.updateProfile.mockResolvedValue(fail('Server down'));
    const { result } = await renderLoaded();

    await act(() => result.current.saveProfile({ displayName: 'Rose', bio: '' }));

    expect(result.current.feedback).toEqual({
      kind: 'error',
      message: 'Could not save your profile.',
    });
    expect(report).toHaveBeenCalledWith('profile.edit.updateProfile', expect.anything());
    expect(useProfileStore.getState().profile).toEqual(newProfile);
    expect(result.current.isSubmitting).toBe(false);
  });
});
