/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';

type DeletionState = {
  error: string | null;
  isDeleting: boolean;
  isSigningOut: boolean;
  requiresFreshSignIn: boolean;
  deleteAccount: (confirmation: string) => Promise<void>;
  signInAgain: () => Promise<void>;
};
let deletion: DeletionState;
jest.unstable_mockModule(
  '@/components/profile/AccountDeletionDangerZone/use-account-deletion/use-account-deletion',
  () => ({ useAccountDeletion: () => deletion }),
);

const { AccountDeletionDangerZone } =
  await import('@/components/profile/AccountDeletionDangerZone/AccountDeletionDangerZone');

const input = () => screen.getByLabelText('Type DELETE to confirm') as HTMLInputElement;
const deleteButton = () =>
  screen.getByRole('button', { name: 'Delete account permanently' }) as HTMLButtonElement;

describe('AccountDeletionDangerZone', () => {
  beforeEach(() => {
    deletion = {
      error: null,
      isDeleting: false,
      isSigningOut: false,
      requiresFreshSignIn: false,
      deleteAccount: jest.fn(async () => undefined),
      signInAgain: jest.fn(async () => undefined),
    };
  });

  it('shows the danger zone with a disabled delete button', () => {
    render(<AccountDeletionDangerZone />);

    expect(screen.getByRole('region', { name: 'Danger zone' })).toBeTruthy();
    expect(input().value).toBe('');
    expect(deleteButton().disabled).toBe(true);
  });

  it('marks a wrong confirmation as invalid and keeps the button disabled', () => {
    render(<AccountDeletionDangerZone />);

    fireEvent.change(input(), { target: { value: 'delete' } });

    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(deleteButton().disabled).toBe(true);
  });

  it('deletes after DELETE is typed', async () => {
    render(<AccountDeletionDangerZone />);

    fireEvent.change(input(), { target: { value: 'DELETE' } });
    expect(input().getAttribute('aria-invalid')).toBe('false');
    await act(async () => fireEvent.click(deleteButton()));

    expect(deletion.deleteAccount).toHaveBeenCalledWith('DELETE');
  });

  it('shows the deleting state', () => {
    deletion.isDeleting = true;

    const { container } = render(<AccountDeletionDangerZone />);

    const button = screen.getByRole('button', { name: 'Deleting account...' }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(input().disabled).toBe(true);
    expect(container.querySelector('form')?.getAttribute('aria-busy')).toBe('true');
  });

  it('shows a deletion error', () => {
    deletion.error = 'Could not delete the account. Please try again.';

    render(<AccountDeletionDangerZone />);

    expect(screen.getByRole('alert').textContent).toBe(
      'Could not delete the account. Please try again.',
    );
  });

  it('asks for a fresh sign-in instead of the delete button', async () => {
    deletion.requiresFreshSignIn = true;
    render(<AccountDeletionDangerZone />);

    expect(screen.getByRole('alert').textContent).toContain(
      'Your sign-in is older than 5 minutes.',
    );
    expect(screen.queryByRole('button', { name: 'Delete account permanently' })).toBeNull();
    expect(input().disabled).toBe(true);
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Sign in again' })));

    expect(deletion.signInAgain).toHaveBeenCalledTimes(1);
  });

  it('shows the signing-out state', () => {
    deletion = { ...deletion, requiresFreshSignIn: true, isSigningOut: true };

    render(<AccountDeletionDangerZone />);

    expect(
      (screen.getByRole('button', { name: 'Signing out...' }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });
});
