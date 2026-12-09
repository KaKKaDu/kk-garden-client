/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';

type PasskeysState = {
  passkeys: { id: string; name?: string; createdAt: Date }[];
  feedback: { kind: 'error' | 'success'; message: string } | null;
  isLoading: boolean;
  isAdding: boolean;
  isSigningOut: boolean;
  isBusy: boolean;
  busyPasskeyId: string | null;
  requiresFreshSignIn: boolean;
  addPasskey: () => Promise<void>;
  renamePasskey: (id: string, name: string) => Promise<boolean>;
  deletePasskey: (id: string) => Promise<void>;
  signInAgain: () => Promise<void>;
};
let state: PasskeysState;
jest.unstable_mockModule('@/components/settings/PasskeySettings/use-passkeys/use-passkeys', () => ({
  usePasskeys: () => state,
}));

const { PasskeySettings } = await import('@/components/settings/PasskeySettings/PasskeySettings');

describe('PasskeySettings', () => {
  beforeEach(() => {
    state = {
      passkeys: [],
      feedback: null,
      isLoading: false,
      isAdding: false,
      isSigningOut: false,
      isBusy: false,
      busyPasskeyId: null,
      requiresFreshSignIn: false,
      addPasskey: jest.fn(async () => undefined),
      renamePasskey: jest.fn(async () => true),
      deletePasskey: jest.fn(async () => undefined),
      signInAgain: jest.fn(async () => undefined),
    };
  });

  it('shows the privacy section with an empty state and an add button', () => {
    render(<PasskeySettings />);

    expect(screen.getByRole('region', { name: 'Privacy and security' })).toBeTruthy();
    expect(screen.getByText('No passkeys yet.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Add passkey' })).toBeTruthy();
  });

  it('shows a spinner instead of the list while loading', () => {
    state.isLoading = true;
    state.isBusy = true;

    render(<PasskeySettings />);

    expect(screen.getByLabelText('Loading passkeys')).toBeTruthy();
    expect(screen.queryByText('No passkeys yet.')).toBeNull();
    expect(
      (screen.getByRole('button', { name: 'Add passkey' }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it('lists the passkeys', () => {
    state.passkeys = [
      { id: 'a', name: 'Laptop', createdAt: new Date('2026-12-01T00:00:00Z') },
      { id: 'b', createdAt: new Date('2026-12-09T00:00:00Z') },
    ];

    render(<PasskeySettings />);

    const list = screen.getByRole('list', { name: 'Your passkeys' });
    expect(list.querySelectorAll('li')).toHaveLength(2);
    expect(screen.getByText('Laptop')).toBeTruthy();
    expect(screen.getByText('Passkey from 9 Dec 2026')).toBeTruthy();
  });

  it('starts adding a passkey', () => {
    render(<PasskeySettings />);

    fireEvent.click(screen.getByRole('button', { name: 'Add passkey' }));

    expect(state.addPasskey).toHaveBeenCalledTimes(1);
  });

  it('shows the waiting state while adding', () => {
    state.isAdding = true;
    state.isBusy = true;

    render(<PasskeySettings />);

    expect(screen.getByRole('button', { name: 'Waiting for your device...' })).toBeTruthy();
  });

  it('announces errors as alerts and successes as status', () => {
    state.feedback = { kind: 'error', message: 'Could not add a passkey.' };
    const { rerender } = render(<PasskeySettings />);

    expect(screen.getByRole('alert').textContent).toBe('Could not add a passkey.');

    state = { ...state, feedback: { kind: 'success', message: 'Passkey added.' } };
    rerender(<PasskeySettings />);

    expect(screen.getByText('Passkey added.').getAttribute('role')).toBe('status');
  });

  it('asks for a fresh sign-in', () => {
    state.requiresFreshSignIn = true;

    render(<PasskeySettings />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign in again' }));

    expect(screen.getByRole('alert').textContent).toContain('last 5 minutes');
    expect(state.signInAgain).toHaveBeenCalledTimes(1);
  });
});
