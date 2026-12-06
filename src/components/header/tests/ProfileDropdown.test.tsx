/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AppError } from '@kk-garden/shared/errors';
import type { ProfileOwnerResponse } from '@kk-garden/shared/schemas';

type Result = { success: boolean; data?: unknown; errors?: AppError[] };
const getProfile = jest.fn<() => Promise<Result>>();
const signOut = jest.fn<() => Promise<Result>>();
const report = jest.fn();
const copyLookupCode = jest.fn(async () => undefined);
let copyStatus: 'copied' | 'error' | null = null;

jest.unstable_mockModule('@/services/profile/profile.container', () => ({
  getProfileService: () => ({ getProfile }),
}));
jest.unstable_mockModule('@/services/logger/logger.container', () => ({
  getLoggerService: () => ({ report }),
}));
jest.unstable_mockModule('@/features/auth/hooks/use-auth', () => ({
  useAuth: () => ({ signOut }),
}));
jest.unstable_mockModule(
  '@/features/profile/hooks/use-copy-lookup-code/use-copy-lookup-code',
  () => ({
    useCopyLookupCode: () => ({ copyLookupCode, status: copyStatus }),
  }),
);
jest.unstable_mockModule('@/components/header/ProjectStyleMenuIcon/ProjectStyleMenuIcon', () => ({
  ProjectStyleMenuIcon: () => <i />,
}));

const { useProfileStore } = await import('@/features/profile/store/profile.store');
const { ProfileDropdown } = await import('../ProfileDropdown/ProfileDropdown');

const profile = {
  configured: true,
  displayName: 'Rose Gardener',
  accent: { effectiveHex: '#336633' },
  avatar: null,
  lookupCode: 'ABCDEFGHJKMNPQRS',
} as ProfileOwnerResponse;
const fail = (message: string) => ({
  success: false,
  errors: [new AppError({ status: 500, message })],
});

const openMenu = async (): Promise<void> => {
  render(<ProfileDropdown isActive={false} isMenuOpen isMobile={false} />);
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Open profile menu' }));
  });
};

describe('ProfileDropdown', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    copyStatus = null;
    useProfileStore.setState({ profile: null });
    getProfile.mockResolvedValue({ success: true, data: profile });
    signOut.mockResolvedValue({ success: true, data: {} });
  });

  it('loads the profile into the store and shows the name', async () => {
    await openMenu();

    await waitFor(() => expect(screen.getByText('Rose Gardener')).toBeTruthy());
    expect(useProfileStore.getState().profile).toEqual(profile);
  });

  it('shows Account for a profile that is not set up', async () => {
    getProfile.mockResolvedValue({ success: true, data: { ...profile, configured: false } });

    await openMenu();

    await waitFor(() => expect(screen.getByText('Account')).toBeTruthy());
  });

  it('shows the error of a failed profile load', async () => {
    getProfile.mockResolvedValue(fail('Profile service down'));

    await openMenu();

    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('Profile service down'));
  });

  it('offers to copy the lookup code', async () => {
    await openMenu();
    const item = await screen.findByRole('menuitem', { name: 'Copy lookup code' });

    await act(async () => fireEvent.click(item));

    expect(item.textContent).toContain('ABCDEFGHJKMNPQRS');
    expect(copyLookupCode).toHaveBeenCalledTimes(1);
  });

  it('shows the copy result', async () => {
    copyStatus = 'error';

    await openMenu();

    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByRole('alert').textContent).toBe('Could not copy lookup code.');
  });

  it('links to the edit and delete pages', async () => {
    await openMenu();

    expect(screen.getByRole('menuitem', { name: 'Edit profile' }).getAttribute('href')).toBe(
      '/profile',
    );
    expect(screen.getByRole('menuitem', { name: 'Delete account' }).getAttribute('href')).toBe(
      '/profile/delete-account',
    );
  });

  it('clears the profile and goes to sign-in after logging out', async () => {
    const errors = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    await openMenu();
    await waitFor(() => expect(useProfileStore.getState().profile).not.toBeNull());

    await act(async () => fireEvent.click(screen.getByRole('menuitem', { name: 'Log out' })));

    expect(signOut).toHaveBeenCalledTimes(1);
    expect(useProfileStore.getState().profile).toBeNull();
    // jsdom cannot navigate, so it reports the window.location.assign call as not implemented.
    expect(String(errors.mock.calls[0]?.[0])).toContain('navigation');
    errors.mockRestore();
  });

  it('logs a failed log-out and shows the error when the menu is opened again', async () => {
    signOut.mockResolvedValue(fail('session store down'));
    await openMenu();

    await act(async () => fireEvent.click(screen.getByRole('menuitem', { name: 'Log out' })));
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Open profile menu' }));
    });

    expect(screen.getByRole('alert').textContent).toBe('Could not log out. Please try again.');
    expect(report).toHaveBeenCalledWith(
      'auth.signOut',
      expect.objectContaining({ success: false }),
    );
    expect(useProfileStore.getState().profile).not.toBeNull();
  });

  // Issue 1 in ISSUES-tests-modules-31-42.md: the item closes the menu that holds the error.
  it.failing('shows the log-out error without reopening the menu', async () => {
    signOut.mockResolvedValue(fail('session store down'));
    await openMenu();

    await act(async () => fireEvent.click(screen.getByRole('menuitem', { name: 'Log out' })));

    expect(screen.getByRole('alert').textContent).toBe('Could not log out. Please try again.');
  });
});
