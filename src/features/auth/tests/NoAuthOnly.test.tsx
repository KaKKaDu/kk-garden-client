/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';

let auth = { isAuthenticated: false, isPending: false };
const replace = jest.fn();
jest.unstable_mockModule('next/navigation', () => ({ useRouter: () => ({ replace }) }));
jest.unstable_mockModule('@/features/auth/hooks/use-auth', () => ({ useAuth: () => auth }));

const { NoAuthOnly } = await import('@/components/auth/NoAuthOnly/NoAuthOnly');

const renderGuard = (strict?: boolean) =>
  render(
    <NoAuthOnly strict={strict}>
      <p>protected content</p>
    </NoAuthOnly>,
  );

describe('NoAuthOnly', () => {
  beforeEach(() => {
    replace.mockClear();
    auth = { isAuthenticated: false, isPending: false };
  });

  it('shows a spinner while the session loads', () => {
    auth.isPending = true;

    renderGuard(true);

    expect(screen.getByRole('status', { name: 'Loading' })).toBeTruthy();
    expect(screen.queryByText('protected content')).toBeNull();
    expect(replace).not.toHaveBeenCalled();
  });

  it('shows the content to a signed-out visitor', () => {
    auth.isAuthenticated = false;

    renderGuard(true);

    expect(screen.getByText('protected content')).toBeTruthy();
    expect(replace).not.toHaveBeenCalled();
  });

  it('hides the content from a signed-in visitor', () => {
    auth.isAuthenticated = !false;

    const { container } = renderGuard();

    expect(container.innerHTML).toBe('');
  });

  it('sends a signed-in visitor to / in strict mode', () => {
    auth.isAuthenticated = !false;

    renderGuard(true);

    expect(replace).toHaveBeenCalledWith('/');
  });

  it('does not redirect without strict mode', () => {
    auth.isAuthenticated = !false;

    renderGuard(false);

    expect(replace).not.toHaveBeenCalled();
  });

  it('redirects once the session finishes loading', () => {
    auth = { isAuthenticated: !false, isPending: true };
    const { rerender } = renderGuard(true);
    expect(replace).not.toHaveBeenCalled();

    auth = { ...auth, isPending: false };
    rerender(
      <NoAuthOnly strict>
        <p>protected content</p>
      </NoAuthOnly>,
    );

    expect(replace).toHaveBeenCalledTimes(1);
  });

  it('keeps the content mounted while the session is checked again', () => {
    auth = { isAuthenticated: false, isPending: false };
    const { rerender } = renderGuard();

    auth = { isAuthenticated: false, isPending: true };
    rerender(
      <NoAuthOnly>
        <p>protected content</p>
      </NoAuthOnly>,
    );

    expect(screen.getByText('protected content')).toBeTruthy();
    expect(screen.queryByRole('status', { name: 'Loading' })).toBeNull();
  });
});
