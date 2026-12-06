/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ProfileOwnerResponse } from '@kk-garden/shared/schemas';
import { configuredProfile, newProfile } from './profile-fixtures';

type EditState = {
  feedback: { kind: 'error' | 'success'; message: string } | null;
  hasLoadedProfile: boolean;
  isSubmitting: boolean;
  profileLoadError: string | null;
  profile: ProfileOwnerResponse | null;
  previewUrl: string | null;
  saveProfile: (values: { displayName: string; bio: string }, event?: unknown) => Promise<void>;
  selectAvatarFile: (file: File | null) => void;
};
let edit: EditState;
let copyStatus: 'copied' | 'error' | null = null;
const copyLookupCode = jest.fn(async () => undefined);

jest.unstable_mockModule(
  '@/components/profile/ProfileEditForm/use-edit-profile/use-edit-profile',
  () => ({ useEditProfile: () => edit }),
);
jest.unstable_mockModule(
  '@/features/profile/hooks/use-copy-lookup-code/use-copy-lookup-code',
  () => ({
    useCopyLookupCode: () => ({ copyLookupCode, status: copyStatus }),
  }),
);

const { ProfileEditForm } = await import('@/components/profile/ProfileEditForm/ProfileEditForm');

const field = (name: string) => screen.getByLabelText(name) as HTMLInputElement;

describe('ProfileEditForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    copyStatus = null;
    edit = {
      feedback: null,
      hasLoadedProfile: true,
      isSubmitting: false,
      profileLoadError: null,
      profile: configuredProfile,
      previewUrl: null,
      saveProfile: jest.fn(async () => undefined),
      selectAvatarFile: jest.fn(),
    };
  });

  it('shows a loading state, then a load error', () => {
    edit.hasLoadedProfile = false;
    const { rerender } = render(<ProfileEditForm />);
    expect(screen.getByRole('status').textContent).toBe('Loading profile...');

    edit = { ...edit, hasLoadedProfile: true, profileLoadError: 'Could not load your profile.' };
    rerender(<ProfileEditForm />);

    expect(screen.getByRole('alert').textContent).toBe('Could not load your profile.');
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('fills the fields from a set-up profile', async () => {
    render(<ProfileEditForm />);

    await waitFor(() => expect(field('Name').value).toBe('Rose Gardener'));
    expect(field('Bio').value).toBe('Grows tulips.');
    expect(document.querySelector('img')?.getAttribute('src')).toBe(configuredProfile.avatar.url);
  });

  it('leaves the fields empty for a new profile and shows the lookup code', () => {
    edit.profile = newProfile;

    render(<ProfileEditForm />);

    expect(field('Name').value).toBe('');
    expect(screen.getByText(newProfile.lookupCode)).toBeTruthy();
    expect(document.querySelector('img')).toBeNull();
  });

  it('saves valid values', async () => {
    render(<ProfileEditForm />);
    await waitFor(() => expect(field('Name').value).toBe('Rose Gardener'));

    fireEvent.input(field('Name'), { target: { value: 'Rose' } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Save changes' })));

    expect(edit.saveProfile).toHaveBeenCalledWith(
      { displayName: 'Rose', bio: 'Grows tulips.' },
      expect.anything(),
    );
  });

  it('shows field errors and does not save invalid values', async () => {
    render(<ProfileEditForm />);
    await waitFor(() => expect(field('Name').value).toBe('Rose Gardener'));

    fireEvent.input(field('Name'), { target: { value: ' ' } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Save changes' })));

    expect(screen.getByRole('alert').textContent).toBe(
      'Display name must contain 1 to 40 Unicode code points',
    );
    expect(field('Name').getAttribute('aria-invalid')).toBe('true');
    expect(edit.saveProfile).not.toHaveBeenCalled();
  });

  it('passes a chosen image on and shows its preview', () => {
    edit.previewUrl = 'blob:preview';
    render(<ProfileEditForm />);

    fireEvent.change(field('Profile image'), { target: { files: [new File(['x'], 'a.png')] } });

    expect(edit.selectAvatarFile).toHaveBeenCalledWith(expect.any(File));
    expect(document.querySelector('img')?.getAttribute('src')).toBe('blob:preview');
  });

  it('shows feedback as status for success and alert for errors', () => {
    edit.feedback = { kind: 'success', message: 'Profile updated.' };
    const { rerender } = render(<ProfileEditForm />);
    expect(screen.getByRole('status').textContent).toBe('Profile updated.');

    edit = { ...edit, feedback: { kind: 'error', message: 'Could not save your profile.' } };
    rerender(<ProfileEditForm />);
    expect(screen.getByRole('alert').textContent).toBe('Could not save your profile.');
  });

  it('locks the form while saving', () => {
    edit.isSubmitting = true;

    render(<ProfileEditForm />);

    expect(screen.getByRole('button', { name: 'Saving...' }).hasAttribute('disabled')).toBe(true);
    expect(field('Name').disabled).toBe(true);
  });

  it('copies the lookup code and shows the copy result', async () => {
    const { rerender } = render(<ProfileEditForm />);
    await act(async () =>
      fireEvent.click(screen.getByRole('button', { name: 'Copy lookup code' })),
    );
    expect(copyLookupCode).toHaveBeenCalledTimes(1);

    copyStatus = 'copied';
    rerender(<ProfileEditForm />);
    expect(screen.getByRole('button', { name: 'Lookup code copied.' })).toBeTruthy();

    copyStatus = 'error';
    rerender(<ProfileEditForm />);
    expect(screen.getByRole('alert').textContent).toBe('Could not copy lookup code.');
  });
});
