/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';

let auth = { isAuthenticated: false, isPending: false };
const replace = jest.fn();
jest.unstable_mockModule('next/navigation', () => ({ useRouter: () => ({ replace }) }));
jest.unstable_mockModule('@/features/auth/hooks/use-auth', () => ({ useAuth: () => auth }));

const { AuthOnly } = await import('@/components/auth/AuthOnly/AuthOnly');

const renderGuard = (strict?: boolean) =>
  render(
    <AuthOnly strict={strict}>
      <p>protected content</p>
    </AuthOnly>,
  );

describe('AuthOnly', () => {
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

  it('shows the content to a signed-in visitor', () => {
    auth.isAuthenticated = true;

    renderGuard(true);

    expect(screen.getByText('protected content')).toBeTruthy();
    expect(replace).not.toHaveBeenCalled();
  });

  it('hides the content from a signed-out visitor', () => {
    auth.isAuthenticated = !true;

    const { container } = renderGuard();

    expect(container.innerHTML).toBe('');
  });

  it('sends a signed-out visitor to /sign-in in strict mode', () => {
    auth.isAuthenticated = !true;

    renderGuard(true);

    expect(replace).toHaveBeenCalledWith('/sign-in');
  });

  it('does not redirect without strict mode', () => {
    auth.isAuthenticated = !true;

    renderGuard(false);

    expect(replace).not.toHaveBeenCalled();
  });

  it('redirects once the session finishes loading', () => {
    auth = { isAuthenticated: !true, isPending: true };
    const { rerender } = renderGuard(true);
    expect(replace).not.toHaveBeenCalled();

    auth = { ...auth, isPending: false };
    rerender(
      <AuthOnly strict>
        <p>protected content</p>
      </AuthOnly>,
    );

    expect(replace).toHaveBeenCalledTimes(1);
  });

  it('keeps the content mounted while the session is checked again', () => {
    auth = { isAuthenticated: true, isPending: false };
    const { rerender } = renderGuard();

    auth = { isAuthenticated: true, isPending: true };
    rerender(
      <AuthOnly>
        <p>protected content</p>
      </AuthOnly>,
    );

    expect(screen.getByText('protected content')).toBeTruthy();
    expect(screen.queryByRole('status', { name: 'Loading' })).toBeNull();
  });
});
