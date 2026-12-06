/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react';

type Fn = (...args: unknown[]) => unknown;
const setAccentColor = jest.fn<Fn>();
const report = jest.fn<Fn>();
const updateProfile = jest.fn<(...args: unknown[]) => Promise<unknown>>();

jest.unstable_mockModule('@/services/theme/theme.container', () => ({
  getThemeService: () => ({ setAccentColor }),
}));
jest.unstable_mockModule('@/services/logger/logger.container', () => ({
  getLoggerService: () => ({ report }),
}));
jest.unstable_mockModule('@/services/profile/profile.container', () => ({
  getProfileService: () => ({ updateProfile }),
}));

const { useProfileStore } = await import('@/features/profile/store/profile.store');
const { useProfileAccent } =
  await import('@/components/header/AccentColorPickerButton/use-profile-accent/use-profile-accent');
const { configuredProfile, fail, ok, unconfiguredProfile } = await import('./accent-fixtures');

const applied = ok({ applied: true });
const renderAccent = () => renderHook(() => useProfileAccent());

describe('useProfileAccent', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setAccentColor.mockReturnValue(applied);
    useProfileStore.setState({ profile: configuredProfile({ effectiveHex: '#336633' }) });
  });

  it('uses the default accent without a profile', () => {
    useProfileStore.setState({ profile: null });

    const { result } = renderAccent();

    expect(result.current).toMatchObject({
      accentHex: '#7DBE5E',
      hasChanges: false,
      hasCustomAccent: false,
      isConfigured: false,
      isSaving: false,
      feedback: null,
    });
  });

  it('previews a color on the page without saving it', () => {
    const { result } = renderAccent();

    act(() => result.current.previewAccent('#aa0000'));

    expect(result.current.accentHex).toBe('#aa0000');
    expect(result.current.hasChanges).toBe(true);
    expect(setAccentColor).toHaveBeenCalledWith('#aa0000');
    expect(updateProfile).not.toHaveBeenCalled();
  });

  it('counts a case-only change as no change', () => {
    const { result } = renderAccent();

    act(() => result.current.previewAccent('#336633'.toUpperCase()));

    expect(result.current.hasChanges).toBe(false);
  });

  it('shows an error when the preview cannot be applied', () => {
    setAccentColor.mockReturnValue(fail('bad color'));
    const { result } = renderAccent();

    act(() => result.current.previewAccent('#aa0000'));

    expect(result.current.feedback).toEqual({
      kind: 'error',
      message: 'Could not preview this accent colour.',
    });
    expect(report).toHaveBeenCalledWith('profile.accent.preview', fail('bad color'));
  });

  it('goes back to the saved color when the preview is reset', () => {
    const { result } = renderAccent();
    act(() => result.current.previewAccent('#aa0000'));

    act(() => result.current.resetPreview());

    expect(result.current.accentHex).toBe('#336633');
    expect(setAccentColor).toHaveBeenLastCalledWith('#336633');
  });

  it('refuses to save before the profile is set up', async () => {
    useProfileStore.setState({ profile: unconfiguredProfile });
    const { result } = renderAccent();

    let saved = true;
    await act(async () => {
      saved = await result.current.saveAccent();
    });

    expect(saved).toBe(false);
    expect(result.current.feedback?.message).toBe(
      'Set up your profile before choosing an accent colour.',
    );
    expect(updateProfile).not.toHaveBeenCalled();
  });

  it('saves the previewed color and stores the new profile', async () => {
    const updated = configuredProfile({ effectiveHex: '#aa0000', customHex: '#aa0000' });
    updateProfile.mockResolvedValue(ok(updated));
    const { result } = renderAccent();
    act(() => result.current.previewAccent('#aa0000'));

    await act(async () => {
      await result.current.saveAccent();
    });

    expect(updateProfile).toHaveBeenCalledWith({ accentHex: '#aa0000' });
    expect(useProfileStore.getState().profile).toBe(updated);
    expect(result.current).toMatchObject({
      accentHex: '#aa0000',
      hasChanges: false,
      hasCustomAccent: true,
      isSaving: false,
      feedback: { kind: 'success', message: 'Accent colour saved.' },
    });
  });

  it('sends null to reset and shows an error when saving fails or throws', async () => {
    updateProfile.mockResolvedValueOnce(fail('server down'));
    updateProfile.mockRejectedValueOnce(new Error('network'));
    const { result } = renderAccent();

    for (const action of [result.current.resetAccent, result.current.saveAccent]) {
      let saved = true;
      await act(async () => {
        saved = await action();
      });
      expect(saved).toBe(false);
      expect(result.current.feedback?.message).toBe('Could not save your accent colour.');
    }
    expect(updateProfile).toHaveBeenNthCalledWith(1, { accentHex: null });
    expect(report).toHaveBeenCalledTimes(2);
  });
});
